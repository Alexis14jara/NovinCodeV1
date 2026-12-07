import { checkExportCompatibility } from './compatibility.js';
import { exportMp4 } from './mp4.js';
import { exportWebm } from './webm.js';

export async function runVideoExport({
  config,
  theme,
  tokenLines,
  timeline,
  onProgress,
  signal
}) {
  const compat = await checkExportCompatibility(config, timeline);
  if (!compat.ok) {
    const err = new Error(compat.blockers.join(' '));
    err.compatibility = compat;
    throw err;
  }

  const format = config.video.exportFormat || 'mp4';
  const runner = format === 'webm' ? exportWebm : exportMp4;
  const result = await runner({
    config,
    theme,
    tokenLines,
    timeline,
    capabilities: compat.capabilities,
    onProgress,
    signal
  });

  const baseName = (config.window.fileName || 'novincode-video')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-');

  return {
    ...result,
    fileName: `${baseName || 'novincode'}-${config.video.width}x${config.video.height}.${result.extension}`
  };
}
