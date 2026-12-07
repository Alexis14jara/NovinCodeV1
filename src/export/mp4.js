import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  QUALITY_LOW,
  QUALITY_MEDIUM,
  QUALITY_VERY_HIGH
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
 * Exports the animation to MP4 (H.264 + AAC) using WebCodecs and Mediabunny
 * on an isolated offscreen canvas (never uses screen recording).
 */
export async function exportMp4({
  config,
  theme,
  tokenLines,
  timeline,
  capabilities,
  onProgress,
  signal
}) {
  // H.264 requires even dimensions
  const width = config.video.width % 2 === 0 ? config.video.width : config.video.width + 1;
  const height = config.video.height % 2 === 0 ? config.video.height : config.video.height + 1;
  const fps = config.video.fps || 60;
  const durationSec = Math.max(0.5, timeline.durationMs / 1000);
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const frameDurationSec = 1 / fps;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });

  const bitrateBps = (config.video.bitrateMbps || 12) * 1_000_000;
  const qualityOpt = config.video.bitrateMbps ? bitrateBps : mapQuality(config.video.quality);

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget()
  });

  const videoSource = new CanvasSource(canvas, {
    codec: 'avc',
    bitrate: qualityOpt,
    keyFrameInterval: 2
  });
  output.addVideoTrack(videoSource, { frameRate: fps });

  let audioSource = null;
  let audioBuffer = null;
  const hasSound = config.sound.profile !== 'none' && config.sound.volume > 0;
  if (hasSound && capabilities?.canAac !== false) {
    audioSource = new AudioBufferSource({
      codec: 'aac',
      bitrate: 160_000
    });
    output.addAudioTrack(audioSource);
  }

  const handleAbort = () => {
    output.cancel().catch(() => {});
  };
  signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    onProgress?.({ percent: 2, stage: 'Preparando pista de audio...', etaSec: null });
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

      renderVideoFrame(ctx, {
        width,
        height,
        config,
        theme,
        tokenLines,
        state,
        timeMs,
        timeline
      });

      await videoSource.add(timestampSec, frameDurationSec);

      if (frameIdx % 4 === 0 || frameIdx === totalFrames - 1) {
        const ratio = (frameIdx + 1) / totalFrames;
        const elapsedSec = (performance.now() - startWall) / 1000;
        const etaSec = ratio > 0.04 ? Math.max(0, (elapsedSec / ratio) * (1 - ratio)) : null;
        onProgress?.({
          percent: Math.min(92, Math.round(5 + ratio * 87)),
          stage: `Codificando fotograma ${frameIdx + 1} / ${totalFrames}`,
          etaSec
        });
        // Yield briefly so UI remains responsive for progress & cancel button
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    if (audioSource && audioBuffer) {
      onProgress?.({ percent: 94, stage: 'Multiplexando audio AAC...', etaSec: 1 });
      await audioSource.add(audioBuffer);
    }

    onProgress?.({ percent: 97, stage: 'Finalizando archivo MP4...', etaSec: 0 });
    await output.finalize();

    const buffer = output.target.buffer;
    const blob = new Blob([buffer], { type: 'video/mp4' });
    return {
      blob,
      mimeType: 'video/mp4',
      extension: 'mp4',
      durationSec
    };
  } finally {
    signal?.removeEventListener('abort', handleAbort);
  }
}
