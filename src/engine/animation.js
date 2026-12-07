/**
 * Easing and animation helpers shared between live preview and offline canvas rendering.
 */

export function easeOutCubic(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function computeCursorOpacity(timeMs, typingEndMs, editorSettings) {
  if (!editorSettings.showCursor) return 0;
  if (!editorSettings.cursorBlink) return 1;

  // Keep cursor solid while actively typing; blink smoothly before typing & during end hold
  const activelyTyping = timeMs > 250 && timeMs < typingEndMs;
  if (activelyTyping) return 1;

  const phase = (timeMs % 900) / 900;
  return phase < 0.55 ? 1 : 0.12;
}

export function computeTitleOverlayState(timeMs, overlays) {
  if (!overlays?.showTitle) {
    return { visible: false, opacity: 0, offsetY: 0 };
  }

  const durationMs = Math.max(1000, (overlays.titleDurationSec ?? 4.5) * 1000);
  if (timeMs > durationMs) {
    return { visible: false, opacity: 0, offsetY: 0 };
  }

  const anim = overlays.titleAnimation || 'slide-up';
  const enterMs = 550;
  const exitMs = 450;

  let alpha = 1;
  let offsetY = 0;

  if (anim !== 'none') {
    if (timeMs < enterMs) {
      const p = easeOutCubic(timeMs / enterMs);
      alpha = p;
      offsetY = anim === 'slide-up' ? (1 - p) * 26 : 0;
    } else if (timeMs > durationMs - exitMs) {
      const p = easeOutCubic((durationMs - timeMs) / exitMs);
      alpha = p;
      offsetY = anim === 'slide-up' ? (1 - p) * -14 : 0;
    }
  }

  return { visible: alpha > 0.01, opacity: alpha, offsetY };
}
