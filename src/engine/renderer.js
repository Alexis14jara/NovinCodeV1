import { computeCursorOpacity, computeTitleOverlayState } from './animation.js';
import { getTokenColor } from '../utils/highlighter.js';

const imageCache = new Map();

export function loadBackgroundImage(dataUrl) {
  if (!dataUrl) return null;
  if (imageCache.has(dataUrl)) {
    const entry = imageCache.get(dataUrl);
    return entry.complete ? entry : null;
  }
  const img = new Image();
  img.src = dataUrl;
  imageCache.set(dataUrl, img);
  return img.complete ? img : null;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawBackground(ctx, width, height, bg, theme) {
  // Base solid or gradient
  if (bg.type === 'solid') {
    ctx.fillStyle = bg.color1 || '#0c0c0f';
    ctx.fillRect(0, 0, width, height);
  } else {
    const angleRad = (((bg.angle ?? 135) - 90) * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    const halfDiag = Math.hypot(width, height) / 2;
    const x1 = cx - Math.cos(angleRad) * halfDiag;
    const y1 = cy - Math.sin(angleRad) * halfDiag;
    const x2 = cx + Math.cos(angleRad) * halfDiag;
    const y2 = cy + Math.sin(angleRad) * halfDiag;
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, bg.color1 || '#0c0c0f');
    grad.addColorStop(1, bg.color2 || '#231f1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Optional custom background image
  if (bg.customImageDataUrl) {
    const img = loadBackgroundImage(bg.customImageDataUrl);
    if (img && img.naturalWidth > 0) {
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }
  }

  // Ambient center glow
  const glowIntensity = bg.ambientGlow ?? 0.2;
  if (glowIntensity > 0.01) {
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.04,
      width * 0.5,
      height * 0.48,
      Math.max(width, height) * 0.6
    );
    const accent = theme.isLight ? 'rgba(216, 195, 165,' : 'rgba(216, 195, 165,';
    glow.addColorStop(0, `${accent} ${(glowIntensity * 0.28).toFixed(3)})`);
    glow.addColorStop(0.55, `${accent} ${(glowIntensity * 0.09).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle geometric patterns
  const pIntensity = bg.patternIntensity ?? 0.14;
  if (bg.pattern && bg.pattern !== 'none' && pIntensity > 0.005) {
    const patternStroke = theme.isLight
      ? `rgba(20, 20, 24, ${(pIntensity * 0.55).toFixed(3)})`
      : `rgba(235, 224, 205, ${(pIntensity * 0.55).toFixed(3)})`;

    if (bg.pattern === 'dots') {
      ctx.fillStyle = patternStroke;
      const step = Math.max(26, Math.round(Math.min(width, height) / 34));
      const r = Math.max(1.1, step * 0.055);
      for (let x = step / 2; x < width; x += step) {
        for (let y = step / 2; y < height; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (bg.pattern === 'grid') {
      ctx.strokeStyle = patternStroke;
      ctx.lineWidth = 1;
      const step = Math.max(40, Math.round(Math.min(width, height) / 18));
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    } else if (bg.pattern === 'diagonal') {
      ctx.strokeStyle = patternStroke;
      ctx.lineWidth = 1;
      const step = 36;
      ctx.beginPath();
      for (let x = -height; x < width + height; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height, height);
      }
      ctx.stroke();
    } else if (bg.pattern === 'glow') {
      const g2 = ctx.createRadialGradient(
        width * 0.25,
        height * 0.2,
        10,
        width * 0.25,
        height * 0.2,
        width * 0.55
      );
      g2.addColorStop(0, `rgba(216, 195, 165, ${(pIntensity * 0.38).toFixed(3)})`);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Vignette
  const vignette = bg.vignette ?? 0.3;
  if (vignette > 0.01) {
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.25,
      width / 2,
      height / 2,
      Math.hypot(width, height) * 0.56
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${(vignette * 0.72).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }
}

/**
 * Slices semantic tokens from the full source code up to `visibleText` character counts per line,
 * expanding tabs cleanly and computing wrapped visual lines.
 */
function buildVisualLines(visibleText, tokenLines, themeColors, tabSize, maxCodeWidth, ctx, fontSpec, wordWrap) {
  const rawLines = visibleText.split('\n');
  const spacesForTab = ' '.repeat(Math.max(1, tabSize || 2));
  ctx.font = fontSpec;
  const charWidth = Math.max(6, ctx.measureText('M').width);
  const maxCols = Math.max(12, Math.floor(maxCodeWidth / charWidth));

  const visualLines = [];

  for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx++) {
    const lineStr = rawLines[lineIdx];
    const lineTokens = tokenLines[lineIdx] || [{ content: lineStr, type: 'foreground' }];

    // Build styled segments up to lineStr.length
    let remaining = lineStr.length;
    const styledChars = [];
    for (const tok of lineTokens) {
      if (remaining <= 0) break;
      const slice = tok.content.slice(0, remaining);
      remaining -= slice.length;
      const expanded = slice.replace(/\t/g, spacesForTab);
      const color = getTokenColor(tok.type, themeColors);
      for (let c = 0; c < expanded.length; c++) {
        styledChars.push({ ch: expanded[c], color });
      }
    }

    if (!wordWrap || styledChars.length <= maxCols) {
      visualLines.push({
        sourceLineIndex: lineIdx,
        isFirstWrap: true,
        chars: styledChars,
        isLastLine: lineIdx === rawLines.length - 1
      });
    } else {
      for (let start = 0; start < styledChars.length; start += maxCols) {
        const chunk = styledChars.slice(start, start + maxCols);
        visualLines.push({
          sourceLineIndex: lineIdx,
          isFirstWrap: start === 0,
          chars: chunk,
          isLastLine: lineIdx === rawLines.length - 1 && start + maxCols >= styledChars.length
        });
      }
    }
  }

  if (visualLines.length === 0) {
    visualLines.push({ sourceLineIndex: 0, isFirstWrap: true, chars: [], isLastLine: true });
  }

  return { visualLines, charWidth };
}

function drawWindowHeader(ctx, x, y, w, headerH, win, theme, detectedLanguage) {
  const radius = win.borderRadius ?? 18;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + headerH);
  ctx.lineTo(x, y + headerH);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fillStyle = win.headerColor || theme.colors.background;
  ctx.fill();

  // Subtle divider line
  ctx.strokeStyle = theme.isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + headerH);
  ctx.lineTo(x + w, y + headerH);
  ctx.stroke();

  const btnPos = win.buttonPosition || 'left';
  const showButtons = win.showButtons !== false && win.style !== 'minimal';
  const cy = y + headerH / 2;

  // Window control buttons
  if (showButtons) {
    if (win.style === 'windows' || win.style === 'vscode') {
      const startX = btnPos === 'left' ? x + 22 : x + w - 92;
      ctx.strokeStyle = theme.isLight ? '#4b5563' : '#9ca3af';
      ctx.lineWidth = 1.6;
      // Minimize
      ctx.beginPath();
      ctx.moveTo(startX, cy + 2);
      ctx.lineTo(startX + 12, cy + 2);
      ctx.stroke();
      // Maximize
      ctx.strokeRect(startX + 26, cy - 5, 11, 11);
      // Close
      ctx.beginPath();
      ctx.moveTo(startX + 52, cy - 5);
      ctx.lineTo(startX + 63, cy + 6);
      ctx.moveTo(startX + 63, cy - 5);
      ctx.lineTo(startX + 52, cy + 6);
      ctx.stroke();
    } else {
      // macOS / terminal / browser / custom traffic lights
      const colors = ['#ff5f56', '#ffbd2e', '#27c93f'];
      const r = Math.max(5.5, headerH * 0.13);
      const gap = r * 3.1;
      const baseX = btnPos === 'left' ? x + 22 : x + w - 22 - gap * 2;
      colors.forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(baseX + i * gap, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });
    }
  }

  // Browser URL bar
  if (win.style === 'browser') {
    const barW = Math.min(w * 0.48, 360);
    const barH = headerH * 0.56;
    const barX = x + (w - barW) / 2;
    const barY = cy - barH / 2;
    drawRoundedRectPath(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = theme.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)';
    ctx.fill();

    ctx.fillStyle = theme.isLight ? '#4b5563' : '#c9c4ba';
    ctx.font = `500 ${Math.round(headerH * 0.27)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = win.showFileName ? win.fileName || 'index.js' : win.title || 'novincode.dev';
    ctx.fillText(label, x + w / 2, cy + 0.5);
  } else {
    // Title / project / filename centered or offset
    const parts = [];
    if (win.showIcon) {
      parts.push(win.style === 'terminal' ? '>_' : '◆');
    }
    if (win.showProjectName && win.projectName) {
      parts.push(win.projectName);
    }
    if (win.showFileName && win.fileName) {
      parts.push(win.fileName);
    }
    if (parts.length === 0 && win.title) {
      parts.push(win.title);
    }
    const headerTitle = parts.join('  /  ');
    if (headerTitle) {
      ctx.fillStyle = theme.isLight ? 'rgba(20,20,24,0.75)' : 'rgba(235, 229, 218, 0.78)';
      ctx.font = `500 ${Math.round(headerH * 0.28)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(headerTitle, x + w / 2, cy + 0.5, w * 0.55);
    }
  }

  // Right-side badges (language + status tag)
  const badges = [];
  if (win.showLanguageBadge && detectedLanguage) {
    badges.push(detectedLanguage.toUpperCase());
  }
  if (win.showStatusTag && win.statusTagText) {
    badges.push(win.statusTagText);
  }

  if (badges.length > 0 && !(showButtons && btnPos === 'right')) {
    let cursorX = x + w - 18;
    ctx.font = `600 ${Math.round(headerH * 0.23)}px Inter, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let i = badges.length - 1; i >= 0; i--) {
      const txt = badges[i];
      const tw = ctx.measureText(txt).width + 18;
      const bh = headerH * 0.46;
      const bx = cursorX - tw;
      const by = cy - bh / 2;
      drawRoundedRectPath(ctx, bx, by, tw, bh, 6);
      ctx.fillStyle = i === 0 ? 'rgba(216, 195, 165, 0.16)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      ctx.fillStyle = i === 0 ? '#d8c3a5' : theme.isLight ? '#374151' : '#d1d5db';
      ctx.fillText(txt, bx + tw / 2, cy + 0.5);
      cursorX = bx - 8;
    }
  }

  ctx.restore();
}

function drawTitleOverlay(ctx, width, height, overlays, timeMs, winRect) {
  const anim = computeTitleOverlayState(timeMs, overlays);
  if (!anim.visible) return;

  ctx.save();
  ctx.globalAlpha = anim.opacity;
  const titleSize = Math.round((overlays.titleSize || 42) * Math.min(width, height) / 1080);
  const subSize = Math.round(titleSize * 0.52);
  const pos = overlays.titlePosition || 'top';
  const yBase =
    pos === 'top'
      ? Math.max(titleSize * 1.4, winRect.y * 0.5)
      : Math.min(height - titleSize * 1.2, winRect.y + winRect.h + (height - (winRect.y + winRect.h)) * 0.52);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (overlays.titleText) {
    ctx.font = `700 ${titleSize}px ${overlays.titleFont || 'Inter, system-ui, sans-serif'}`;
    ctx.fillStyle = overlays.titleColor || '#f5f5f7';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.fillText(overlays.titleText, width / 2, yBase + anim.offsetY - (overlays.subtitleText ? subSize * 0.65 : 0), width * 0.88);
  }

  if (overlays.subtitleText) {
    ctx.font = `500 ${subSize}px ${overlays.titleFont || 'Inter, system-ui, sans-serif'}`;
    ctx.fillStyle = overlays.subtitleColor || '#d8c3a5';
    ctx.shadowBlur = 10;
    ctx.fillText(overlays.subtitleText, width / 2, yBase + anim.offsetY + titleSize * 0.62, width * 0.85);
  }

  ctx.restore();
}

function drawWatermark(ctx, width, height, overlays, theme) {
  if (!overlays?.showWatermark || !overlays.watermarkText) return;
  ctx.save();
  const size = Math.round((overlays.watermarkSize || 22) * Math.min(width, height) / 1080);
  ctx.font = `600 ${Math.max(12, size)}px Inter, system-ui, sans-serif`;
  ctx.globalAlpha = overlays.watermarkOpacity ?? 0.55;
  ctx.fillStyle = theme.isLight ? '#1f2937' : '#e6dccb';
  const pad = Math.round(Math.min(width, height) * 0.032);
  const pos = overlays.watermarkPosition || 'bottom-right';
  const isRight = pos.includes('right');
  const isBottom = pos.includes('bottom');
  ctx.textAlign = isRight ? 'right' : 'left';
  ctx.textBaseline = isBottom ? 'bottom' : 'top';
  ctx.fillText(
    overlays.watermarkText,
    isRight ? width - pad : pad,
    isBottom ? height - pad : pad
  );
  ctx.restore();
}

/**
 * Renders a complete video frame at `timeMs` onto `ctx`.
 */
export function renderVideoFrame(ctx, { width, height, config, theme, tokenLines, state, timeMs, timeline }) {
  const { editor, window: win, background: bg, layout, overlays, detectedLanguage } = config;
  const hideDecos = Boolean(win.hideAllDecorations);

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Background
  drawBackground(ctx, width, height, bg, theme);

  // 2. Compute window bounds with auto-fit + manual alignment/scale/offset
  const pad = Math.max(16, (layout.padding ?? 68) * Math.min(width, height) / 1080);
  const titleReserve = overlays.showTitle && !hideDecos ? Math.round(height * 0.11) : 0;
  const availW = Math.max(200, width - pad * 2);
  const availH = Math.max(200, height - pad * 2 - titleReserve);

  // Measure target font size scaled to canvas resolution
  const resScale = Math.min(width, height) / 1080;
  let fontSize = Math.max(11, (editor.fontSize || 22) * resScale);
  const fullLines = timeline.lines || [''];
  const longestLineLen = fullLines.reduce((m, l) => Math.max(m, l.length), 12);

  if (layout.autoFit) {
    // Automatically scale font down slightly for very long lines in narrow portrait canvases
    const targetMaxFont = Math.min(fontSize, (availW * 0.84) / Math.max(22, longestLineLen * 0.6));
    fontSize = Math.max(12, Math.min(fontSize, Math.max(14 * resScale, targetMaxFont)));
  }
  fontSize *= layout.scale || 1;

  const lineHeightPx = fontSize * (editor.lineHeight || 1.58);
  const showHeader = !hideDecos && win.style !== 'minimal' && win.showHeader !== false;
  const headerH = showHeader ? Math.round(Math.max(36, 48 * resScale)) : 0;
  const editorPadX = Math.round(Math.max(18, 30 * resScale));
  const editorPadY = Math.round(Math.max(16, 26 * resScale));

  const winW = Math.min(availW, Math.round(availW * (layout.scale || 1)));
  const estCodeH = fullLines.length * lineHeightPx + editorPadY * 2 + headerH;
  const minWinH = Math.min(availH, Math.max(240 * resScale, estCodeH));
  const winH = Math.min(availH, Math.round(Math.max(minWinH, availH * 0.58)));

  let winX = pad;
  if (layout.alignX === 'center') winX = (width - winW) / 2;
  else if (layout.alignX === 'right') winX = width - pad - winW;

  let winY = pad + (overlays.showTitle && overlays.titlePosition === 'top' && !hideDecos ? titleReserve : 0);
  if (layout.alignY === 'center') {
    const topBias = overlays.showTitle && !hideDecos ? (overlays.titlePosition === 'top' ? titleReserve * 0.45 : -titleReserve * 0.45) : 0;
    winY = (height - winH) / 2 + topBias;
  } else if (layout.alignY === 'bottom') {
    winY = height - pad - winH - (overlays.showTitle && overlays.titlePosition === 'bottom' && !hideDecos ? titleReserve : 0);
  }

  winX += ((layout.offsetX || 0) / 100) * (width * 0.35);
  winY += ((layout.offsetY || 0) / 100) * (height * 0.35);

  const winRect = { x: winX, y: winY, w: winW, h: winH };

  // 3. Window Drop Shadow & Frame
  const radius = win.borderRadius ?? 18;
  ctx.save();
  if ((win.shadowBlur ?? 52) > 0 && (win.shadowOpacity ?? 0.65) > 0) {
    ctx.shadowColor = win.shadowColor || '#000000';
    ctx.shadowBlur = (win.shadowBlur ?? 52) * resScale;
    ctx.shadowOffsetY = Math.round(18 * resScale);
    ctx.globalAlpha = win.shadowOpacity ?? 0.65;
    drawRoundedRectPath(ctx, winX, winY, winW, winH, radius);
    ctx.fillStyle = '#000000';
    ctx.fill();
  }
  ctx.restore();

  // Window body fill
  ctx.save();
  drawRoundedRectPath(ctx, winX, winY, winW, winH, radius);
  ctx.fillStyle = win.style === 'custom' && win.backgroundColor ? win.backgroundColor : theme.colors.background;
  ctx.fill();
  ctx.clip();

  // Header
  if (showHeader) {
    drawWindowHeader(ctx, winX, winY, winW, headerH, win, theme, detectedLanguage);
  }

  // 4. Code Area Rendering
  const codeAreaX = winX + editorPadX;
  const codeAreaY = winY + headerH + editorPadY;
  const codeAreaW = Math.max(100, winW - editorPadX * 2);
  const codeAreaH = Math.max(80, winH - headerH - editorPadY * 2);

  const fontSpec = `500 ${fontSize}px ${editor.fontFamily || 'monospace'}`;
  const gutterWidth = editor.showLineNumbers
    ? Math.max(32 * resScale, String(fullLines.length).length * fontSize * 0.66 + 18 * resScale)
    : 0;
  const textAreaX = codeAreaX + gutterWidth;
  const textAreaW = Math.max(80, codeAreaW - gutterWidth);

  const { visualLines, charWidth } = buildVisualLines(
    state.text,
    tokenLines,
    theme.colors,
    editor.tabSize,
    textAreaW,
    ctx,
    fontSpec,
    editor.wordWrap
  );

  // Auto-scroll to keep the active typing line comfortably visible
  const totalTextHeight = visualLines.length * lineHeightPx;
  let scrollY = 0;
  if (layout.autoScroll !== false && totalTextHeight > codeAreaH) {
    scrollY = totalTextHeight - codeAreaH + lineHeightPx * 0.4;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY + headerH, winW, winH - headerH);
  ctx.clip();

  ctx.font = fontSpec;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const lastVisualIdx = visualLines.length - 1;

  for (let i = 0; i < visualLines.length; i++) {
    const vLine = visualLines[i];
    const ly = codeAreaY + i * lineHeightPx - scrollY;
    if (ly + lineHeightPx < winY + headerH || ly > winY + winH) continue;

    const midY = ly + lineHeightPx / 2;

    // Active line highlight
    if (config.animation.highlightActiveLine && i === lastVisualIdx && theme.colors.activeLine) {
      ctx.fillStyle = theme.colors.activeLine;
      ctx.fillRect(winX, ly, winW, lineHeightPx);
    }

    // Line numbers
    if (editor.showLineNumbers && vLine.isFirstWrap) {
      ctx.fillStyle = theme.colors.lineNumber || '#6b7280';
      ctx.textAlign = 'right';
      ctx.fillText(String(vLine.sourceLineIndex + 1), codeAreaX + gutterWidth - 16 * resScale, midY);
      ctx.textAlign = 'left';
    }

    // Batch consecutive characters of the same color into single fillText calls for crisp subpixel rendering
    let runX = textAreaX;
    let runText = '';
    let runColor = null;

    for (let c = 0; c < vLine.chars.length; c++) {
      const cell = vLine.chars[c];
      if (runColor === null) {
        runColor = cell.color;
        runText = cell.ch;
      } else if (cell.color === runColor) {
        runText += cell.ch;
      } else {
        ctx.fillStyle = runColor;
        ctx.fillText(runText, runX, midY);
        runX += ctx.measureText(runText).width;
        runColor = cell.color;
        runText = cell.ch;
      }
    }
    if (runText.length > 0) {
      ctx.fillStyle = runColor;
      ctx.fillText(runText, runX, midY);
      runX += ctx.measureText(runText).width;
    }

    // Cursor on the last visual line
    if (i === lastVisualIdx) {
      const cursorAlpha = computeCursorOpacity(timeMs, timeline.typingEndMs, editor);
      if (cursorAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = cursorAlpha;
        ctx.fillStyle = theme.colors.cursor || '#d8c3a5';
        const cStyle = editor.cursorStyle || 'line';
        if (cStyle === 'block') {
          ctx.globalAlpha = cursorAlpha * 0.65;
          ctx.fillRect(runX + 1, ly + lineHeightPx * 0.12, charWidth, lineHeightPx * 0.76);
        } else if (cStyle === 'underline') {
          ctx.fillRect(runX + 1, ly + lineHeightPx * 0.82, charWidth, Math.max(2, fontSize * 0.11));
        } else {
          const beamW = Math.max(2, fontSize * 0.1);
          ctx.shadowColor = theme.colors.cursor || '#d8c3a5';
          ctx.shadowBlur = 8;
          ctx.fillRect(runX + 1, ly + lineHeightPx * 0.12, beamW, lineHeightPx * 0.76);
        }
        ctx.restore();
      }
    }
  }

  ctx.restore(); // end code clip
  ctx.restore(); // end window clip

  // Window border stroke
  if ((win.borderWidth ?? 1.5) > 0) {
    ctx.save();
    drawRoundedRectPath(ctx, winX, winY, winW, winH, radius);
    ctx.strokeStyle = win.borderColor || 'rgba(216, 195, 165, 0.22)';
    ctx.lineWidth = win.borderWidth ?? 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // 5. Title & Watermark Overlays
  if (!hideDecos) {
    drawTitleOverlay(ctx, width, height, overlays, timeMs, winRect);
    drawWatermark(ctx, width, height, overlays, theme);
  }

  ctx.restore();
}
