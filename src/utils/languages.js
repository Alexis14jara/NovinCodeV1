export const SUPPORTED_LANGUAGES = [
  { id: 'auto', name: 'Detección automática', ext: '' },
  { id: 'javascript', name: 'JavaScript', ext: 'js' },
  { id: 'typescript', name: 'TypeScript', ext: 'ts' },
  { id: 'tsx', name: 'TypeScript (TSX)', ext: 'tsx' },
  { id: 'jsx', name: 'React (JSX)', ext: 'jsx' },
  { id: 'python', name: 'Python', ext: 'py' },
  { id: 'html', name: 'HTML', ext: 'html' },
  { id: 'css', name: 'CSS', ext: 'css' },
  { id: 'json', name: 'JSON', ext: 'json' },
  { id: 'java', name: 'Java', ext: 'java' },
  { id: 'c', name: 'C', ext: 'c' },
  { id: 'cpp', name: 'C++', ext: 'cpp' },
  { id: 'csharp', name: 'C#', ext: 'cs' },
  { id: 'php', name: 'PHP', ext: 'php' },
  { id: 'ruby', name: 'Ruby', ext: 'rb' },
  { id: 'go', name: 'Go', ext: 'go' },
  { id: 'rust', name: 'Rust', ext: 'rs' },
  { id: 'sql', name: 'SQL', ext: 'sql' },
  { id: 'bash', name: 'Bash / Shell', ext: 'sh' },
  { id: 'kotlin', name: 'Kotlin', ext: 'kt' },
  { id: 'swift', name: 'Swift', ext: 'swift' },
  { id: 'dart', name: 'Dart', ext: 'dart' },
  { id: 'yaml', name: 'YAML', ext: 'yml' },
  { id: 'markdown', name: 'Markdown', ext: 'md' }
];

const EXT_TO_LANG = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  mts: 'typescript',
  tsx: 'tsx',
  py: 'python',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'css',
  json: 'json',
  java: 'java',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  hpp: 'cpp',
  cs: 'csharp',
  php: 'php',
  rb: 'ruby',
  go: 'go',
  rs: 'rust',
  sql: 'sql',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  dart: 'dart',
  yml: 'yaml',
  yaml: 'yaml',
  md: 'markdown',
  markdown: 'markdown'
};

export function guessLanguageFromFilename(filename = '') {
  const parts = filename.toLowerCase().split('.');
  if (parts.length < 2) return null;
  const ext = parts.pop();
  return EXT_TO_LANG[ext] || null;
}

export function getLanguageMeta(langId) {
  return SUPPORTED_LANGUAGES.find((l) => l.id === langId) || SUPPORTED_LANGUAGES[1];
}

/**
 * Lightweight heuristic language detector so auto-detection works offline in <1ms.
 */
export function detectLanguage(code = '') {
  const sample = code.trim();
  if (!sample) return 'javascript';

  // JSON
  if (/^[\[{]/.test(sample) && /[\]}]$/.test(sample)) {
    try {
      JSON.parse(sample);
      return 'json';
    } catch {
      // Not valid JSON
    }
  }

  // HTML
  if (/<!doctype\s+html>/i.test(sample) || /<\/(div|span|html|body|head|section|button|p|h[1-6])>/i.test(sample)) {
    return 'html';
  }

  // PHP
  if (/<\?php/i.test(sample)) return 'php';

  // Bash
  if (/^#!.*\b(bash|sh|zsh)\b/m.test(sample) || /\b(echo|grep|awk|sed|chmod|export|apt-get|npm|git)\b/.test(sample) && !/[{};]/.test(sample)) {
    return 'bash';
  }

  // SQL
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH)\b[\s\S]+\b(FROM|INTO|TABLE|WHERE|JOIN|VALUES)\b/im.test(sample)) {
    return 'sql';
  }

  // Rust
  if (/\bfn\s+\w+\s*\(/.test(sample) && /\b(let\s+mut|println!|impl\b|match\b|pub\s+fn|::|Result<|Option<)/.test(sample)) {
    return 'rust';
  }

  // Go
  if (/\bpackage\s+\w+/.test(sample) && /\bfunc\s+/.test(sample)) {
    return 'go';
  }

  // Python
  if (/^\s*(def|class|async\s+def)\s+\w+.*:/m.test(sample) || (/^\s*(from\s+\w+\s+import|import\s+\w+)/m.test(sample) && !/;\s*$/m.test(sample))) {
    return 'python';
  }

  // Swift
  if (/\b(guard\s+let|if\s+let|struct\s+\w+\s*:\s*\w+|func\s+\w+\s*\([^)]*\)\s*->)/.test(sample)) {
    return 'swift';
  }

  // Kotlin
  if (/\b(fun\s+\w+|val\s+\w+|data\s+class\b|suspend\s+fun)\b/.test(sample)) {
    return 'kotlin';
  }

  // Dart
  if (/\b(Widget\s+build\(|StatelessWidget|StatefulWidget|void\s+main\s*\()/.test(sample)) {
    return 'dart';
  }

  // C#
  if (/\b(namespace\s+[\w.]+|using\s+System|Console\.WriteLine|public\s+class\s+\w+)/.test(sample)) {
    return 'csharp';
  }

  // Java
  if (/\b(public\s+static\s+void\s+main|System\.out\.println|@Override)\b/.test(sample)) {
    return 'java';
  }

  // C++
  if (/#include\s*<\w+>/.test(sample) && /\b(std::|cout|cin|vector<|template\s*<|nullptr)\b/.test(sample)) {
    return 'cpp';
  }

  // C
  if (/#include\s*<[\w.]+\.h>/.test(sample) && /\b(printf|scanf|malloc|sizeof)\b/.test(sample)) {
    return 'c';
  }

  // Ruby
  if (/^\s*(def\s+\w+|class\s+\w+|module\s+\w+|puts\s+)/m.test(sample) && /\bend\b/m.test(sample) && !/[{}]/.test(sample)) {
    return 'ruby';
  }

  // CSS
  if (/[.#]?[\w-]+\s*\{[^}]*:\s*[^;]+;[^}]*\}/.test(sample) && !/\b(const|let|var|function|return)\b/.test(sample)) {
    return 'css';
  }

  // TSX / JSX
  if (/<\w+[^>]*>[\s\S]*<\/\w+>/.test(sample) && /\b(import|export|const|function|return)\b/.test(sample)) {
    if (/:\s*(string|number|boolean|React\.FC|JSX\.Element)\b|\binterface\s+\w+/.test(sample)) {
      return 'tsx';
    }
    return 'jsx';
  }

  // TypeScript
  if (/\b(interface|type|enum|implements|readonly)\s+\w+/.test(sample) || /:\s*(string|number|boolean|unknown|any|void|Promise<)\b/.test(sample)) {
    return 'typescript';
  }

  // YAML
  if (/^[\w-]+:\s*[^\n]+$/m.test(sample) && !/[;{}]/.test(sample) && !/^\s*(def|class)\b/m.test(sample)) {
    return 'yaml';
  }

  // Markdown
  if (/^#{1,6}\s+.+/m.test(sample) || (/```[\s\S]*```/.test(sample) && !/\bconst\b/.test(sample))) {
    return 'markdown';
  }

  return 'javascript';
}
