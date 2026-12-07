/**
 * Deterministic PRNG + typing cadence profiles for NovinCode.
 */

export const TYPING_MODES = [
  {
    id: 'constant',
    name: 'Escritura constante',
    description: 'Todos los caracteres aparecen a una velocidad uniforme.'
  },
  {
    id: 'natural',
    name: 'Escritura natural',
    description: 'Ritmo variable que simula una persona real programando.'
  },
  {
    id: 'fast',
    name: 'Escritura rápida',
    description: 'Aparición ágil y enérgica ideal para TikTok / Reels.'
  },
  {
    id: 'slow',
    name: 'Escritura lenta',
    description: 'Animación pausada y cinematográfica.'
  },
  {
    id: 'block',
    name: 'Escritura por bloques',
    description: 'Aparecen fragmentos o sentencias completas progresivamente.'
  },
  {
    id: 'custom',
    name: 'Escritura personalizada',
    description: 'Control manual exacto de cadencia y pausas.'
  }
];

export function createSeededRng(seed = 424242) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Computes the delay (in ms) before typing the next character at `index`.
 */
export function computeCharDelay(code, index, animSettings, rng) {
  const ch = code[index];
  const prev = index > 0 ? code[index - 1] : '';
  const mode = animSettings.mode || 'natural';

  let baseDelay = 1000 / Math.max(4, animSettings.charsPerSecond || 25);
  let randomness = animSettings.randomness ?? 0.35;
  let linePause = animSettings.linePauseMs ?? 200;

  if (mode === 'constant') {
    randomness = 0;
    linePause = animSettings.linePauseMs ?? 120;
  } else if (mode === 'fast') {
    baseDelay *= 0.48;
    linePause *= 0.55;
    randomness *= 0.7;
  } else if (mode === 'slow') {
    baseDelay *= 1.85;
    linePause *= 1.55;
    randomness *= 0.8;
  } else if (mode === 'custom') {
    baseDelay = Math.max(6, animSettings.charDelayMs ?? 38);
  }

  // Indentation after newline feels instantaneous (auto-indent in modern IDEs)
  if (prev === '\n' && (ch === ' ' || ch === '\t')) {
    return 12;
  }
  if ((ch === ' ' || ch === '\t') && (prev === ' ' || prev === '\t')) {
    return 10;
  }

  let delay = baseDelay;

  if (mode !== 'constant') {
    const jitter = 1 + (rng() * 2 - 1) * randomness;
    delay *= Math.max(0.35, jitter);
  }

  if (ch === '\n') {
    delay += linePause;
    if (prev === '\n') {
      delay += linePause * 0.45; // extra beat on blank lines
    }
  } else if (animSettings.pauseOnBrackets && (ch === '{' || ch === '}' || ch === ';')) {
    delay += Math.min(220, linePause * 0.45);
  } else if (ch === ' ') {
    delay *= 0.75;
  }

  // Optional smart pause on comment starts
  if (animSettings.pauseOnComments && ch === '/' && code[index + 1] === '/') {
    delay += 110;
  }

  return Math.max(6, Math.round(delay));
}
