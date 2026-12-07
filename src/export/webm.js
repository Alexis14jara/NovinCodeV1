import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Output,
  QUALITY_HIGH,
  QUALITY_LOW,
  QUALITY_MEDIUM,
  QUALITY_VERY_HIGH,
  WebMOutputFormat,
  canEncodeAudio,
  canEncodeVideo
} from 'mediabunny';
import { renderVideoFrame } from '../engine/renderer.js';
import { sampleTimelineAt } from '../engine/timeline.js';
import { renderOfflineAudioTrack } from '../engine/audio.js';

function mapQuality(qualityName) {
  switch (qualityName) {
    case 'draft':
      return QUALITY_LOW;
    case 'medium':
      return QUALITY_MEDIUM;
    case 'ultra':
      return QUALITY_VERY_HIGH;
    case 'high':
    default:
      return QUALITY_HIGH;
  }
}

/**
 * Exports WebM via WebCodecs + Mediabunny when available (offline frame-exact),
 * falling back seamlessly to MediaRecorder + Canvas captureStream + Web Audio API.
 */
export async function exportWebm({
  config,
  theme,
  tokenLines,
  timeline,
  capabilities,
  onProgress,
  signal
}) {
  if (capabilities?.canWebmWebCodecs) {
    try {
      return await exportWebmViaWebCodecs({ config, theme, tokenLines, timeline, onProgress, signal });
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // Fall back to MediaRecorder if WebCodecs VP8/VP9 fails on this device
    }
  }

  return exportWebmViaMediaRecorder({
    config,
    theme,
    tokenLines,
    timeline,
    mimeType: capabilities?.supportedWebmMime || 'video/webm',
    onProgress,
    signal
  });
}

async function exportWebmViaWebCodecs({ config, theme, tokenLines, timeline, onProgress, signal }) {
  const { width, height, fps = 60, bitrateMbps = 10, quality = 'high' } = config.video;
  const durationSec = Math.max(0.5, timeline.durationMs / 1000);
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const frameDurationSec = 1 / fps;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });

  const useVp9 = await canEncodeVideo('vp9', { width, height }).catch(() => false);
  const videoCodec = useVp9 ? 'vp9' : 'vp8';
  const canOpus = await canEncodeAudio('opus', { numberOfChannels: 2, sampleRate: 48000 }).catch(() => false);

  const output = new Output({
    format: new WebMOutputFormat(),
    target: new BufferTarget()
  });

  const videoSource = new CanvasSource(canvas, {
    codec: videoCodec,
    bitrate: bitrateMbps ? bitrateMbps * 1_000_000 : mapQuality(quality),
    keyFrameInterval: 2
  });
  output.addVideoTrack(videoSource, { frameRate: fps });

  const hasSound = config.sound.profile !== 'none' && config.sound.volume > 0;
  let audioSource = null;
  let audioBuffer = null;
  if (hasSound && canOpus) {
    audioSource = new AudioBufferSource({ codec: 'opus', bitrate: 128_000 });
    output.addAudioTrack(audioSource);
  }

  const handleAbort = () => output.cancel().catch(() => {});
  signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    onProgress?.({ percent: 2, stage: 'Generando audio WebM...', etaSec: null });
    if (audioSource) {
      audioBuffer = await renderOfflineAudioTrack(timeline, config.sound, durationSec, 48000);
    }

    if (signal?.aborted) throw new DOMException('Exportación cancelada', 'AbortError');
    await output.start();

    const startWall = performance.now();
    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (signal?.aborted) {
        await output.cancel().catch(() => {});
        throw new DOMException('Exportación cancelada', 'AbortError');
      }

      const timestampSec = frameIdx * frameDurationSec;
      const timeMs = timestampSec * 1000;
      const state = sampleTimelineAt(timeline, timeMs);

      renderVideoFrame(ctx, { width, height, config, theme, tokenLines, state, timeMs, timeline });
      await videoSource.add(timestampSec, frameDurationSec);

      if (frameIdx % 4 === 0 || frameIdx === totalFrames - 1) {
        const ratio = (frameIdx + 1) / totalFrames;
        const elapsedSec = (performance.now() - startWall) / 1000;
        const etaSec = ratio > 0.04 ? Math.max(0, (elapsedSec / ratio) * (1 - ratio)) : null;
        onProgress?.({
          percent: Math.min(92, Math.round(5 + ratio * 87)),
          stage: `Codificando WebM (${videoCodec.toUpperCase()}) ${frameIdx + 1} / ${totalFrames}`,
          etaSec
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    if (audioSource && audioBuffer) {
      onProgress?.({ percent: 95, stage: 'Multiplexando audio Opus...', etaSec: 1 });
      await audioSource.add(audioBuffer);
    }

    onProgress?.({ percent: 98, stage: 'Finalizando archivo WebM...', etaSec: 0 });
    await output.finalize();

    return {
      blob: new Blob([output.target.buffer], { type: 'video/webm' }),
      mimeType: 'video/webm',
      extension: 'webm',
      durationSec
    };
  } finally {
    signal?.removeEventListener('abort', handleAbort);
  }
}

async function exportWebmViaMediaRecorder({
  config,
  theme,
  tokenLines,
  timeline,
  mimeType,
  onProgress,
  signal
}) {
  const { width, height, fps = 30, bitrateMbps = 10 } = config.video;
  const durationSec = Math.max(0.5, timeline.durationMs / 1000);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });

  // Render first frame before captureStream starts
  renderVideoFrame(ctx, {
    width,
    height,
    config,
    theme,
    tokenLines,
    state: sampleTimelineAt(timeline, 0),
    timeMs: 0,
    timeline
  });

  const canvasStream = canvas.captureStream(fps);
  const combinedTracks = [...canvasStream.getVideoTracks()];

  let audioCtx = null;
  let audioSourceNode = null;
  const hasSound = config.sound.profile !== 'none' && config.sound.volume > 0;
  if (hasSound) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx();
    const audioBuf = await renderOfflineAudioTrack(timeline, config.sound, durationSec, audioCtx.sampleRate);
    const dest = audioCtx.createMediaStreamDestination();
    audioSourceNode = audioCtx.createBufferSource();
    audioSourceNode.buffer = audioBuf;
    audioSourceNode.connect(dest);
    combinedTracks.push(...dest.stream.getAudioTracks());
  }

  const stream = new MediaStream(combinedTracks);
  const chunks = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: mimeType || undefined,
    videoBitsPerSecond: (bitrateMbps || 10) * 1_000_000
  });

  return new Promise((resolve, reject) => {
    let rafId = 0;
    let finished = false;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      stream.getTracks().forEach((t) => t.stop());
      if (audioSourceNode) {
        try {
          audioSourceNode.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    };

    const onAbort = () => {
      if (finished) return;
      finished = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Exportación cancelada', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error('Error en MediaRecorder al generar WebM.'));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      cleanup();
      signal?.removeEventListener('abort', onAbort);
      resolve({
        blob: new Blob(chunks, { type: mimeType || 'video/webm' }),
        mimeType: mimeType || 'video/webm',
        extension: 'webm',
        durationSec
      });
    };

    recorder.start(250);
    if (audioSourceNode) {
      audioSourceNode.start();
    }

    const startWall = performance.now();
    const tick = () => {
      if (signal?.aborted || finished) return;
      const elapsedMs = performance.now() - startWall;
      const clampedMs = Math.min(timeline.durationMs, elapsedMs);
      const state = sampleTimelineAt(timeline, clampedMs);

      renderVideoFrame(ctx, {
        width,
        height,
        config,
        theme,
        tokenLines,
        state,
        timeMs: clampedMs,
        timeline
      });

      const pct = Math.min(99, Math.round((clampedMs / timeline.durationMs) * 100));
      const etaSec = Math.max(0, (timeline.durationMs - clampedMs) / 1000);
      onProgress?.({
        percent: pct,
        stage: `Grabando flujo WebM (${Math.round(clampedMs / 1000)}s / ${Math.round(durationSec)}s)...`,
        etaSec
      });

      if (elapsedMs >= timeline.durationMs) {
        if (recorder.state !== 'inactive') recorder.stop();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
  });
}
