/**
 * Built-in syntax and editor themes for NovinCode.
 * Each theme explicitly defines editor surfaces plus token colors for
 * keywords, strings, numbers, comments, functions, variables, operators, types, and punctuation.
 */

export const BUILTIN_THEMES = {
  'novin-beige': {
    id: 'novin-beige',
    name: 'NovinCode Beige',
    isLight: false,
    colors: {
      background: '#111114',
      foreground: '#f2ede4',
      lineNumber: '#6c655b',
      activeLine: 'rgba(216, 195, 165, 0.08)',
      selection: 'rgba(216, 195, 165, 0.24)',
      cursor: '#d8c3a5',
      keyword: '#d8c3a5',
      string: '#a8c69f',
      number: '#e3a87c',
      comment: '#75716b',
      function: '#f5f0e8',
      variable: '#e4ddd2',
      operator: '#c5ae8d',
      type: '#e9d8ba',
      punctuation: '#9c9387'
    }
  },
  dracula: {
    id: 'dracula',
    name: 'Dracula',
    isLight: false,
    colors: {
      background: '#282a36',
      foreground: '#f8f8f2',
      lineNumber: '#6272a4',
      activeLine: 'rgba(68, 71, 90, 0.45)',
      selection: 'rgba(68, 71, 90, 0.7)',
      cursor: '#f8f8f2',
      keyword: '#ff79c6',
      string: '#f1fa8c',
      number: '#bd93f9',
      comment: '#6272a4',
      function: '#50fa7b',
      variable: '#f8f8f2',
      operator: '#ff79c6',
      type: '#8be9fd',
      punctuation: '#f8f8f2'
    }
  },
  monokai: {
    id: 'monokai',
    name: 'Monokai',
    isLight: false,
    colors: {
      background: '#272822',
      foreground: '#f8f8f2',
      lineNumber: '#75715e',
      activeLine: 'rgba(73, 72, 62, 0.45)',
      selection: 'rgba(73, 72, 62, 0.75)',
      cursor: '#f8f8f0',
      keyword: '#f92672',
      string: '#e6db74',
      number: '#ae81ff',
      comment: '#75715e',
      function: '#a6e22e',
      variable: '#f8f8f2',
      operator: '#f92672',
      type: '#66d9ef',
      punctuation: '#cfcfc2'
    }
  },
  'github-dark': {
    id: 'github-dark',
    name: 'GitHub Dark',
    isLight: false,
    colors: {
      background: '#0d1117',
      foreground: '#e6edf3',
      lineNumber: '#6e7681',
      activeLine: 'rgba(110, 118, 129, 0.14)',
      selection: 'rgba(56, 139, 253, 0.25)',
      cursor: '#58a6ff',
      keyword: '#ff7b72',
      string: '#a5d6ff',
      number: '#79c0ff',
      comment: '#8b949e',
      function: '#d2a8ff',
      variable: '#ffa657',
      operator: '#ff7b72',
      type: '#79c0ff',
      punctuation: '#c9d1d9'
    }
  },
  'github-light': {
    id: 'github-light',
    name: 'GitHub Light',
    isLight: true,
    colors: {
      background: '#ffffff',
      foreground: '#24292f',
      lineNumber: '#8c959f',
      activeLine: 'rgba(234, 238, 242, 0.65)',
      selection: 'rgba(9, 105, 218, 0.16)',
      cursor: '#0969da',
      keyword: '#cf222e',
      string: '#0a3069',
      number: '#0550ae',
      comment: '#6e7781',
      function: '#8250df',
      variable: '#953800',
      operator: '#cf222e',
      type: '#0550ae',
      punctuation: '#57606a'
    }
  },
  'one-dark': {
    id: 'one-dark',
    name: 'One Dark',
    isLight: false,
    colors: {
      background: '#282c34',
      foreground: '#abb2bf',
      lineNumber: '#5c6370',
      activeLine: 'rgba(62, 68, 81, 0.45)',
      selection: 'rgba(62, 68, 81, 0.75)',
      cursor: '#528bff',
      keyword: '#c678dd',
      string: '#98c379',
      number: '#d19a66',
      comment: '#5c6370',
      function: '#61afef',
      variable: '#e06c75',
      operator: '#56b6c2',
      type: '#e5c07b',
      punctuation: '#abb2bf'
    }
  },
  nord: {
    id: 'nord',
    name: 'Nord',
    isLight: false,
    colors: {
      background: '#2e3440',
      foreground: '#d8dee9',
      lineNumber: '#616e88',
      activeLine: 'rgba(59, 66, 82, 0.55)',
      selection: 'rgba(67, 76, 94, 0.75)',
      cursor: '#88c0d0',
      keyword: '#81a1c1',
      string: '#a3be8c',
      number: '#b48ead',
      comment: '#616e88',
      function: '#88c0d0',
      variable: '#d8dee9',
      operator: '#81a1c1',
      type: '#8fbcbb',
      punctuation: '#eceff4'
    }
  },
  'tokyo-night': {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    isLight: false,
    colors: {
      background: '#1a1b26',
      foreground: '#c0caf5',
      lineNumber: '#565f89',
      activeLine: 'rgba(41, 46, 66, 0.5)',
      selection: 'rgba(51, 70, 124, 0.55)',
      cursor: '#7aa2f7',
      keyword: '#bb9af7',
      string: '#9ece6a',
      number: '#ff9e64',
      comment: '#565f89',
      function: '#7aa2f7',
      variable: '#c0caf5',
      operator: '#89ddff',
      type: '#2ac3de',
      punctuation: '#a9b1d6'
    }
  },
  catppuccin: {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    isLight: false,
    colors: {
      background: '#1e1e2e',
      foreground: '#cdd6f4',
      lineNumber: '#6c7086',
      activeLine: 'rgba(49, 50, 68, 0.55)',
      selection: 'rgba(88, 91, 112, 0.45)',
      cursor: '#f5e0dc',
      keyword: '#cba6f7',
      string: '#a6e3a1',
      number: '#fab387',
      comment: '#6c7086',
      function: '#89b4fa',
      variable: '#f38ba8',
      operator: '#89dceb',
      type: '#f9e2af',
      punctuation: '#9399b2'
    }
  },
  solarized: {
    id: 'solarized',
    name: 'Solarized Dark',
    isLight: false,
    colors: {
      background: '#002b36',
      foreground: '#93a1a1',
      lineNumber: '#586e75',
      activeLine: 'rgba(7, 54, 66, 0.7)',
      selection: 'rgba(7, 54, 66, 0.95)',
      cursor: '#d33682',
      keyword: '#859900',
      string: '#2aa198',
      number: '#d33682',
      comment: '#586e75',
      function: '#268bd2',
      variable: '#b58900',
      operator: '#cb4b16',
      type: '#b58900',
      punctuation: '#839496'
    }
  },
  'night-owl': {
    id: 'night-owl',
    name: 'Night Owl',
    isLight: false,
    colors: {
      background: '#011627',
      foreground: '#d6deeb',
      lineNumber: '#4b6479',
      activeLine: 'rgba(29, 59, 83, 0.5)',
      selection: 'rgba(29, 59, 83, 0.8)',
      cursor: '#80a4c2',
      keyword: '#c792ea',
      string: '#ecc48d',
      number: '#f78c6c',
      comment: '#637777',
      function: '#82aaff',
      variable: '#addb67',
      operator: '#7fdbca',
      type: '#ffcb8b',
      punctuation: '#c792ea'
    }
  },
  'material-dark': {
    id: 'material-dark',
    name: 'Material Dark',
    isLight: false,
    colors: {
      background: '#212121',
      foreground: '#eeffff',
      lineNumber: '#545454',
      activeLine: 'rgba(0, 0, 0, 0.25)',
      selection: 'rgba(97, 97, 97, 0.4)',
      cursor: '#ffcc00',
      keyword: '#c792ea',
      string: '#c3e88d',
      number: '#f78c6c',
      comment: '#616161',
      function: '#82aaff',
      variable: '#f07178',
      operator: '#89ddff',
      type: '#ffcb6b',
      punctuation: '#89ddff'
    }
  },
  ayu: {
    id: 'ayu',
    name: 'Ayu Dark',
    isLight: false,
    colors: {
      background: '#0b0e14',
      foreground: '#bfbdb6',
      lineNumber: '#475266',
      activeLine: 'rgba(19, 23, 33, 0.8)',
      selection: 'rgba(39, 55, 71, 0.65)',
      cursor: '#e6b450',
      keyword: '#ff8f40',
      string: '#aad94c',
      number: '#d2a6ff',
      comment: '#636a72',
      function: '#ffb454',
      variable: '#bfbdb6',
      operator: '#f29668',
      type: '#59c2ff',
      punctuation: '#95e6cb'
    }
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    isLight: false,
    colors: {
      background: '#090912',
      foreground: '#eef2ff',
      lineNumber: '#5b4b8a',
      activeLine: 'rgba(255, 42, 133, 0.1)',
      selection: 'rgba(0, 245, 212, 0.2)',
      cursor: '#00f5d4',
      keyword: '#ff2a85',
      string: '#00f5d4',
      number: '#fee440',
      comment: '#6e6494',
      function: '#00bbf9',
      variable: '#f15bb5',
      operator: '#fee440',
      type: '#9b5de5',
      punctuation: '#b8b8ff'
    }
  }
};

export const THEME_COLOR_LABELS = [
  { key: 'background', label: 'Fondo del editor' },
  { key: 'foreground', label: 'Texto base' },
  { key: 'lineNumber', label: 'Números de línea' },
  { key: 'cursor', label: 'Cursor' },
  { key: 'keyword', label: 'Palabras reservadas' },
  { key: 'string', label: 'Cadenas' },
  { key: 'number', label: 'Números' },
  { key: 'comment', label: 'Comentarios' },
  { key: 'function', label: 'Funciones' },
  { key: 'variable', label: 'Variables' },
  { key: 'operator', label: 'Operadores' },
  { key: 'type', label: 'Tipos / Clases' },
  { key: 'punctuation', label: 'Puntuación / Etiquetas' }
];

export function resolveTheme(themeId, customThemes = []) {
  const custom = customThemes.find((t) => t.id === themeId);
  if (custom) return custom;
  return BUILTIN_THEMES[themeId] || BUILTIN_THEMES['novin-beige'];
}
