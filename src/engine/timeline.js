import { computeCharDelay, createSeededRng } from './typing.js';

/**
 * Precomputes a deterministic timeline from source code + editor/animation settings.
 * Both real-time Preview and offline Video Export query this timeline by `timeMs`.
 */
export function buildTimeline(code = '', editorSettings = {}, animSettings = {}) {
  const normalizedCode = String(code ?? '').replace(/\r\n/g, '\n');
  const lines = normalizedCode.split('\n');
  const totalChars = normalizedCode.length;

  const preLinesCount = Math.max(
    0,
    Math.min(lines.length - 1, Number(editorSettings.preWrittenLines) || 0)
  );

  let initialText = '';
  let startIndex = 0;
  if (preLinesCount > 0) {
    initialText = lines.slice(0, preLinesCount).join('\n') + '\n';
    startIndex = initialText.length;
  }

  const states = [];
  const soundEvents = [];

  if (!editorSettings.progressiveTyping) {
    const endHoldMs = Math.max(800, Number(animSettings.endHoldMs) || 1400);
    states.push({ timeMs: 0, text: normalizedCode, line: lines.length - 1, col: lines[lines.length - 1].length });
    return {
      code: normalizedCode,
      lines,
      states,
      soundEvents,
      typingEndMs: 0,
      durationMs: endHoldMs
    };
  }

  const startDelayMs = Math.max(0, Number(animSettings.startDelayMs ?? 400) || 0);
  const endHoldMs = Math.max(300, Number(animSettings.endHoldMs ?? 1400) || 1400);
  const rng = createSeededRng(1337 + normalizedCode.length * 31);

  let currentTimeMs = startDelayMs;
  let currentText = initialText;

  // Initial state at t = 0
  states.push({
    timeMs: 0,
    text: currentText,
    ...computeCursorLineCol(currentText)
  });

  const mode = animSettings.mode || 'natural';

  if (mode === 'block') {
    const blockSize = Math.max(4, Number(animSettings.blockSize) || 18);
    const blockPause = Math.max(40, Number(animSettings.blockPauseMs) || 320);

    let i = startIndex;
    let stepCount = 0;
    while (i < totalChars) {
      let nextEnd = Math.min(totalChars, i + blockSize);
      // Try snapping block boundary to newline or space for clean visual chunks
      const newlineIdx = normalizedCode.indexOf('\n', i);
      if (newlineIdx !== -1 && newlineIdx < nextEnd + 10) {
        nextEnd = newlineIdx + 1;
      }
      const chunk = normalizedCode.slice(i, nextEnd);
      currentText += chunk;
      currentTimeMs += blockPause;

      states.push({
        timeMs: currentTimeMs,
        text: currentText,
        ...computeCursorLineCol(currentText)
      });

      soundEvents.push({
        timeMs: currentTimeMs,
        kind: chunk.endsWith('\n') ? 'enter' : 'key',
        variant: stepCount,
        seed: rng()
      });

      i = nextEnd;
      stepCount += 1;
    }
  } else {
    let i = startIndex;
    let variantCounter = 0;

    while (i < totalChars) {
      const ch = normalizedCode[i];
      const delay = computeCharDelay(normalizedCode, i, animSettings, rng);
      currentTimeMs += delay;

      // Optional simulated typo + backspace correction (architectural feature)
      if (
        animSettings.simulateErrors &&
        /[a-zA-Z]/.test(ch) &&
        i > startIndex + 4 &&
        i < totalChars - 3 &&
        rng() < 0.025
      ) {
        const wrongChar = ch === 'a' ? 's' : ch === 'e' ? 'r' : 'x';
        currentText += wrongChar;
        states.push({
          timeMs: currentTimeMs,
          text: currentText,
          ...computeCursorLineCol(currentText)
        });
        soundEvents.push({
          timeMs: currentTimeMs,
          kind: 'key',
          variant: variantCounter++,
          seed: rng()
        });

        currentTimeMs += Math.round(delay * 2.1);
        currentText = currentText.slice(0, -1);
        states.push({
          timeMs: currentTimeMs,
          text: currentText,
          ...computeCursorLineCol(currentText)
        });
        soundEvents.push({
          timeMs: currentTimeMs,
          kind: 'backspace',
          variant: 0,
          seed: rng()
        });
        currentTimeMs += Math.round(delay * 1.1);
      }

      currentText += ch;
      states.push({
        timeMs: currentTimeMs,
        text: currentText,
        ...computeCursorLineCol(currentText)
      });

      const isLeadingIndent =
        (ch === ' ' || ch === '\t') &&
        (i === 0 || normalizedCode[i - 1] === '\n' || normalizedCode[i - 1] === ' ' || normalizedCode[i - 1] === '\t');

      if (!isLeadingIndent) {
        soundEvents.push({
          timeMs: currentTimeMs,
          kind: ch === '\n' ? 'enter' : ch === ' ' ? 'space' : 'key',
          variant: variantCounter++,
          seed: rng()
        });
      }

      i += 1;
    }
  }

  const typingEndMs = currentTimeMs;
  soundEvents.push({
    timeMs: typingEndMs + 120,
    kind: 'finish',
    variant: 0,
    seed: 0.5
  });

  const durationMs = typingEndMs + endHoldMs;

  return {
    code: normalizedCode,
    lines,
    states,
    soundEvents,
    typingEndMs,
    durationMs
  };
}

function computeCursorLineCol(text) {
  const lastNewline = text.lastIndexOf('\n');
  if (lastNewline === -1) {
    return { line: 0, col: text.length };
  }
  let line = 0;
  for (let i = 0; i <= lastNewline; i++) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return {
    line,
    col: text.length - lastNewline - 1
  };
}

/**
 * Binary-searches the precomputed states for the active visible text at `timeMs`.
 */
export function sampleTimelineAt(timeline, timeMs) {
  const { states } = timeline;
  if (!states || states.length === 0) {
    return { text: '', line: 0, col: 0, stateIndex: 0 };
  }
  if (timeMs <= 0) {
    return { ...states[0], stateIndex: 0 };
  }
  const lastIdx = states.length - 1;
  if (timeMs >= states[lastIdx].timeMs) {
    return { ...states[lastIdx], stateIndex: lastIdx };
  }

  let lo = 0;
  let hi = lastIdx;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (states[mid].timeMs <= timeMs) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  const idx = Math.max(0, lo - 1);
  return { ...states[idx], stateIndex: idx };
}
