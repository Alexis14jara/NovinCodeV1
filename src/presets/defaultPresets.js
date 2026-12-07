/**
 * Default presets and comprehensive factory defaults for NovinCode projects.
 * Modifying settings on a preset never mutates the preset definition itself.
 */

export const DEFAULT_SAMPLE_CODE = `// NovinCode — Renderiza tus snippets como vídeo profesional
import { createTimeline } from './engine/timeline';

async function generateReel(sourceCode, options = {}) {
  const timeline = createTimeline(sourceCode, {
    mode: 'natural',
    speed: 1.15,
    pauseOnNewline: 220
  });

  for (const frame of timeline.frames()) {
    await frame.draw({ glow: true, cursor: 'beam' });
  }

  return {
    fps: options.fps ?? 60,
    format: 'mp4',
    status: 'ready'
  };
}`;

export const VIDEO_FORMAT_PRESETS = [
  { id: '16:9-1080', ratio: '16:9', label: '16:9 Full HD (YouTube)', width: 1920, height: 1080 },
  { id: '16:9-720', ratio: '16:9', label: '16:9 HD', width: 1280, height: 720 },
  { id: '9:16-1080', ratio: '9:16', label: '9:16 Vertical (TikTok / Reels / Shorts)', width: 1080, height: 1920 },
  { id: '9:16-720', ratio: '9:16', label: '9:16 Vertical HD', width: 720, height: 1280 },
  { id: '1:1-1080', ratio: '1:1', label: '1:1 Cuadrado (Instagram)', width: 1080, height: 1080 },
  { id: '4:5-1080', ratio: '4:5', label: '4:5 Retrato (Feed IG)', width: 1080, height: 1350 },
  { id: '4:3-1080', ratio: '4:3', label: '4:3 Clásico', width: 1440, height: 1080 },
  { id: '21:9-1080', ratio: '21:9', label: '21:9 Ultrawide', width: 2560, height: 1080 },
  { id: 'custom', ratio: 'Personalizado', label: 'Resolución personalizada', width: 1920, height: 1080 }
];

export const BACKGROUND_PRESETS = [
  {
    id: 'obsidian-beige',
    name: 'Obsidian & Beige',
    type: 'gradient',
    color1: '#0c0c0f',
    color2: '#231f1a',
    angle: 135,
    pattern: 'dots',
    patternIntensity: 0.14
  },
  {
    id: 'midnight-studio',
    name: 'Midnight Studio',
    type: 'gradient',
    color1: '#09090b',
    color2: '#18181f',
    angle: 160,
    pattern: 'grid',
    patternIntensity: 0.12
  },
  {
    id: 'warm-sand',
    name: 'Warm Sand Glow',
    type: 'gradient',
    color1: '#1a1714',
    color2: '#3a3026',
    angle: 125,
    pattern: 'glow',
    patternIntensity: 0.25
  },
  {
    id: 'pure-black',
    name: 'Negro Puro',
    type: 'solid',
    color1: '#050506',
    color2: '#050506',
    angle: 135,
    pattern: 'none',
    patternIntensity: 0
  },
  {
    id: 'cyber-grid',
    name: 'Neon Cyber',
    type: 'gradient',
    color1: '#070614',
    color2: '#1d1035',
    angle: 140,
    pattern: 'grid',
    patternIntensity: 0.22
  },
  {
    id: 'clean-alabaster',
    name: 'Alabaster Light',
    type: 'gradient',
    color1: '#ebe5dc',
    color2: '#dcd2c2',
    angle: 135,
    pattern: 'dots',
    patternIntensity: 0.1
  },
  {
    id: 'ocean-slate',
    name: 'Deep Slate',
    type: 'gradient',
    color1: '#0b131e',
    color2: '#182b3a',
    angle: 145,
    pattern: 'diagonal',
    patternIntensity: 0.12
  }
];

export function createBaseConfig() {
  return {
    code: DEFAULT_SAMPLE_CODE,
    language: 'auto',
    detectedLanguage: 'javascript',
    editor: {
      fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace',
      fontSize: 22,
      lineHeight: 1.58,
      tabSize: 2,
      showLineNumbers: true,
      wordWrap: true,
      showCursor: true,
      cursorStyle: 'line', // line | block | underline
      cursorBlink: true,
      progressiveTyping: true,
      preWrittenLines: 0
    },
    animation: {
      mode: 'natural', // constant | natural | fast | slow | block | custom
      charsPerSecond: 26,
      charDelayMs: 38,
      linePauseMs: 210,
      blockPauseMs: 360,
      blockSize: 18,
      randomness: 0.35,
      pauseOnComments: true,
      pauseOnBrackets: true,
      startDelayMs: 450,
      endHoldMs: 1400,
      simulateErrors: false,
      highlightActiveLine: true
    },
    theme: {
      id: 'novin-beige'
    },
    window: {
      style: 'macos', // macos | windows | vscode | minimal | terminal | browser | custom
      title: 'NovinCode Studio',
      fileName: 'reel-generator.js',
      projectName: 'novincode',
      showHeader: true,
      showButtons: true,
      buttonPosition: 'left', // left | right
      showProjectName: true,
      showFileName: true,
      showLanguageBadge: true,
      showIcon: true,
      showStatusTag: true,
      statusTagText: 'LIVE',
      hideAllDecorations: false,
      backgroundColor: '#111114',
      headerColor: '#19181d',
      borderColor: 'rgba(216, 195, 165, 0.22)',
      borderWidth: 1.5,
      borderRadius: 18,
      shadowBlur: 52,
      shadowOpacity: 0.65,
      shadowColor: '#000000'
    },
    background: {
      presetId: 'obsidian-beige',
      type: 'gradient', // solid | gradient
      color1: '#0c0c0f',
      color2: '#231f1a',
      angle: 135,
      pattern: 'dots', // none | dots | grid | diagonal | glow | noise
      patternIntensity: 0.16,
      vignette: 0.35,
      ambientGlow: 0.25,
      customImageDataUrl: ''
    },
    sound: {
      profile: 'mecanico-1', // mecanico-1 | mecanico-2 | mecanico-3 | silent | laptop | retro | futuristic | none
      volume: 0.75,
      intensity: 0.85,
      rateLimitMs: 32,
      pitchVariation: 0.12,
      syncOffsetMs: 0,
      enableEnterSound: true,
      enterVolume: 0.85,
      enableBackspaceSound: true,
      backspaceVolume: 0.65,
      enableFinishSound: true,
      finishVolume: 0.6
    },
    video: {
      formatId: '9:16-1080',
      width: 1080,
      height: 1920,
      fps: 60,
      quality: 'high', // draft | medium | high | ultra
      bitrateMbps: 12,
      exportFormat: 'mp4' // mp4 | webm
    },
    layout: {
      autoFit: true,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      padding: 68,
      alignX: 'center', // left | center | right
      alignY: 'center', // top | center | bottom
      autoScroll: true
    },
    overlays: {
      showTitle: false,
      titleText: 'Cómo animar código en 60 FPS',
      subtitleText: '100% en el navegador · NovinCode',
      titleFont: '"Inter", system-ui, sans-serif',
      titleSize: 42,
      titleColor: '#f5f5f7',
      subtitleColor: '#d8c3a5',
      titlePosition: 'top', // top | bottom
      titleDurationSec: 4.5,
      titleAnimation: 'slide-up', // none | fade | slide-up
      showWatermark: true,
      watermarkText: '@novincode',
      watermarkPosition: 'bottom-right', // bottom-right | bottom-left | top-right | top-left
      watermarkOpacity: 0.55,
      watermarkSize: 22
    }
  };
}

export const DEFAULT_PRESETS = [
  {
    id: 'preset-minimal-dark',
    name: 'Minimal Dark',
    description: 'Fondo negro profundo, editor minimalista sin marco y tipografía nítida.',
    badge: 'Minimal',
    patch: {
      theme: { id: 'novin-beige' },
      window: {
        style: 'minimal',
        showHeader: false,
        showButtons: false,
        hideAllDecorations: true,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        shadowBlur: 40
      },
      background: {
        presetId: 'pure-black',
        type: 'solid',
        color1: '#050506',
        color2: '#050506',
        pattern: 'none',
        patternIntensity: 0,
        vignette: 0.2,
        ambientGlow: 0.1
      },
      animation: { mode: 'natural', charsPerSecond: 28 },
      sound: { profile: 'silent', volume: 0.65 }
    }
  },
  {
    id: 'preset-developer',
    name: 'Developer',
    description: 'Ventana estilo VS Code con tema One Dark y sonidos mecánicos suaves.',
    badge: 'Pro',
    patch: {
      theme: { id: 'one-dark' },
      window: {
        style: 'vscode',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'right',
        hideAllDecorations: false,
        showProjectName: true,
        showFileName: true,
        showLanguageBadge: true,
        showStatusTag: true,
        statusTagText: 'UTF-8',
        borderRadius: 14,
        borderColor: 'rgba(171, 178, 191, 0.2)',
        headerColor: '#21252b',
        backgroundColor: '#282c34'
      },
      background: {
        presetId: 'midnight-studio',
        type: 'gradient',
        color1: '#0b0d12',
        color2: '#1b202b',
        angle: 145,
        pattern: 'grid',
        patternIntensity: 0.12
      },
      animation: { mode: 'natural', charsPerSecond: 26 },
      sound: { profile: 'mecanico-2', volume: 0.75 }
    }
  },
  {
    id: 'preset-macbook',
    name: 'MacBook',
    description: 'Ventana estilo macOS con botones superiores y estética cálida beige.',
    badge: 'Reels',
    patch: {
      theme: { id: 'novin-beige' },
      window: {
        style: 'macos',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'left',
        hideAllDecorations: false,
        showProjectName: true,
        showFileName: true,
        showLanguageBadge: true,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(216, 195, 165, 0.25)',
        headerColor: '#19181d',
        backgroundColor: '#111114',
        shadowBlur: 56
      },
      background: {
        presetId: 'obsidian-beige',
        type: 'gradient',
        color1: '#0c0c0f',
        color2: '#231f1a',
        angle: 135,
        pattern: 'dots',
        patternIntensity: 0.15
      },
      animation: { mode: 'natural', charsPerSecond: 25 },
      sound: { profile: 'laptop', volume: 0.75 }
    }
  },
  {
    id: 'preset-terminal',
    name: 'Terminal',
    description: 'Presentación de terminal clásica con sonido retro y alto contraste.',
    badge: 'CLI',
    patch: {
      theme: { id: 'ayu' },
      window: {
        style: 'terminal',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'left',
        hideAllDecorations: false,
        fileName: 'zsh — ~/novincode',
        projectName: 'shell',
        showLanguageBadge: false,
        showStatusTag: true,
        statusTagText: 'TTY1',
        borderRadius: 12,
        headerColor: '#131720',
        backgroundColor: '#0b0e14',
        borderColor: 'rgba(230, 180, 80, 0.28)'
      },
      background: {
        presetId: 'ocean-slate',
        type: 'gradient',
        color1: '#080c11',
        color2: '#131b24',
        angle: 150,
        pattern: 'diagonal',
        patternIntensity: 0.1
      },
      animation: { mode: 'fast', charsPerSecond: 38 },
      sound: { profile: 'retro', volume: 0.7 }
    }
  },
  {
    id: 'preset-cyberpunk',
    name: 'Cyberpunk',
    description: 'Colores neón vibrantes sobre fondo oscuro futurista y audio synth.',
    badge: 'Neón',
    patch: {
      theme: { id: 'cyberpunk' },
      window: {
        style: 'custom',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'left',
        hideAllDecorations: false,
        statusTagText: 'CYBER-OS',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: 'rgba(0, 245, 212, 0.45)',
        headerColor: '#120f24',
        backgroundColor: '#090912',
        shadowBlur: 65,
        shadowColor: '#ff2a85',
        shadowOpacity: 0.35
      },
      background: {
        presetId: 'cyber-grid',
        type: 'gradient',
        color1: '#070614',
        color2: '#1d1035',
        angle: 140,
        pattern: 'grid',
        patternIntensity: 0.24,
        ambientGlow: 0.4
      },
      animation: { mode: 'fast', charsPerSecond: 34 },
      sound: { profile: 'futuristic', volume: 0.72 }
    }
  },
  {
    id: 'preset-clean-code',
    name: 'Clean Code',
    description: 'Diseño limpio, tema claro GitHub Light y fondo arena cálido.',
    badge: 'Claro',
    patch: {
      theme: { id: 'github-light' },
      window: {
        style: 'macos',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'left',
        hideAllDecorations: false,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 0, 0, 0.08)',
        headerColor: '#f6f8fa',
        backgroundColor: '#ffffff',
        shadowBlur: 48,
        shadowOpacity: 0.22
      },
      background: {
        presetId: 'clean-alabaster',
        type: 'gradient',
        color1: '#ebe5dc',
        color2: '#dcd2c2',
        angle: 135,
        pattern: 'dots',
        patternIntensity: 0.1,
        vignette: 0.12
      },
      animation: { mode: 'natural', charsPerSecond: 24 },
      sound: { profile: 'mecanico-3', volume: 0.7 }
    }
  },
  {
    id: 'preset-cinematic',
    name: 'Cinematic',
    description: 'Editor centrado con sombras profundas, escritura pausada y título.',
    badge: 'Cine',
    patch: {
      theme: { id: 'tokyo-night' },
      window: {
        style: 'macos',
        showHeader: true,
        showButtons: true,
        buttonPosition: 'left',
        hideAllDecorations: false,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: 'rgba(122, 162, 247, 0.28)',
        headerColor: '#161722',
        backgroundColor: '#1a1b26',
        shadowBlur: 72,
        shadowOpacity: 0.78
      },
      background: {
        presetId: 'warm-sand',
        type: 'gradient',
        color1: '#0d0d12',
        color2: '#221d18',
        angle: 130,
        pattern: 'glow',
        patternIntensity: 0.26,
        vignette: 0.45,
        ambientGlow: 0.32
      },
      animation: { mode: 'slow', charsPerSecond: 16, linePauseMs: 320 },
      sound: { profile: 'mecanico-1', volume: 0.65 },
      overlays: { showTitle: true }
    }
  }
];

export function mergeConfigPatch(base, patch) {
  const next = structuredClone(base);
  for (const [section, value] of Object.entries(patch || {})) {
    if (value && typeof value === 'object' && !Array.isArray(value) && typeof next[section] === 'object') {
      next[section] = { ...next[section], ...value };
    } else {
      next[section] = value;
    }
  }
  return next;
}
