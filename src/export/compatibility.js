import { canEncodeAudio, canEncodeVideo } from 'mediabunny';

/**
 * Checks browser codec capabilities and validates project constraints
 * (code length, resolution, duration, and estimated memory) before export.
 */
export async function checkExportCompatibility(config, timeline) {
  const { width, height, fps, exportFormat } = config.video;
  const durationSec = (timeline.durationMs || 0) / 1000;
  const linesCount = (timeline.lines || []).length;
  const charCount = (timeline.code || '').length;

  const warnings = [];
  const blockers = [];

  // Code size & duration guards
  if (charCount === 0) {
    blockers.push('El editor está vacío. Escribe o pega algo de código antes de exportar.');
  }
  if (linesCount > 250 || charCount > 10000) {
    warnings.push(
      `El código es muy extenso (${linesCount} líneas). La exportación puede tardar más tiempo y consumir más memoria.`
    );
  }
  if (durationSec > 180) {
    warnings.push(
      `La duración estimada (${Math.round(durationSec)} s) es elevada. Considera aumentar la velocidad de escritura.`
    );
  }

  // Resolution & memory guards
  const pixels = width * height;
  if (width < 240 || height < 240) {
    blockers.push('La resolución mínima permitida es 240×240 px.');
  }
  if (pixels > 8_847_360) {
    // > 4K UHD
    blockers.push(
      `La resolución ${width}×${height} supera 4K y podría agotar la memoria del navegador.`
    );
  } else if (pixels > 2_800_000 && (navigator.deviceMemory || 8) <= 4) {
    warnings.push(
      'Resolución alta detectada en un dispositivo con memoria limitada. Si falla, prueba 1280×720 o 30 FPS.'
    );
  }

  if (fps > 60) {
    warnings.push('Tasa de fotogramas superior a 60 FPS puede no ser soportada por algunos reproductores.');
  }

  // Codec checks
  const hasWebCodecs =
    typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined';

  let canMp4 = false;
  let canAac = false;
  let canWebmWebCodecs = false;

  if (hasWebCodecs) {
    try {
      canMp4 = await canEncodeVideo('avc', { width, height });
    } catch {
      canMp4 = false;
    }
    try {
      canAac = await canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000 });
    } catch {
      canAac = false;
    }
    try {
      const vp9 = await canEncodeVideo('vp9', { width, height });
      const vp8 = vp9 || (await canEncodeVideo('vp8', { width, height }));
      canWebmWebCodecs = vp8;
    } catch {
      canWebmWebCodecs = false;
    }
  }

  const hasMediaRecorder =
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function';

  const supportedWebmMime = hasMediaRecorder
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9',
        'video/webm'
      ].find((m) => MediaRecorder.isTypeSupported(m)) || ''
    : '';

  const canWebm = canWebmWebCodecs || Boolean(supportedWebmMime);

  if (exportFormat === 'mp4' && !canMp4) {
    blockers.push(
      'Tu navegador actual no admite codificación H.264 (MP4) vía WebCodecs. Selecciona WebM o utiliza Chrome/Edge/Safari actualizado.'
    );
  }

  if (exportFormat === 'webm' && !canWebm) {
    blockers.push(
      'Tu navegador no admite la exportación a WebM (ni WebCodecs VP8/VP9 ni MediaRecorder).'
    );
  }

  return {
    ok: blockers.length === 0,
    blockers,
    warnings,
    capabilities: {
      hasWebCodecs,
      canMp4,
      canAac,
      canWebm,
      canWebmWebCodecs,
      supportedWebmMime
    }
  };
}
