import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

const SEMANTIC_THEME = {
  name: 'novin-semantic',
  type: 'dark',
  fg: '#010000',
  bg: '#000000',
  settings: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'comment.block.documentation'],
      settings: { foreground: '#010004' }
    },
    {
      scope: ['string', 'string.quoted', 'string.template', 'constant.other.symbol'],
      settings: { foreground: '#010002' }
    },
    {
      scope: ['constant.numeric', 'constant.language.boolean', 'constant.language.null', 'constant.language'],
      settings: { foreground: '#010003' }
    },
    {
      scope: [
        'keyword',
        'storage.type',
        'storage.modifier',
        'keyword.control',
        'keyword.other',
        'entity.name.tag'
      ],
      settings: { foreground: '#010001' }
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'],
      settings: { foreground: '#010005' }
    },
    {
      scope: ['keyword.operator', 'punctuation.accessor'],
      settings: { foreground: '#010007' }
    },
    {
      scope: ['entity.name.type', 'support.type', 'entity.name.class', 'support.class', 'entity.other.attribute-name'],
      settings: { foreground: '#010008' }
    },
    {
      scope: ['variable', 'identifier', 'variable.parameter', 'variable.other.property'],
      settings: { foreground: '#010006' }
    },
    {
      scope: ['punctuation', 'meta.brace', 'punctuation.definition.tag'],
      settings: { foreground: '#010009' }
    }
  ]
};

const SENTINEL_TO_TOKEN_TYPE = {
  '#010000': 'foreground',
  '#010001': 'keyword',
  '#010002': 'string',
  '#010003': 'number',
  '#010004': 'comment',
  '#010005': 'function',
  '#010006': 'variable',
  '#010007': 'operator',
  '#010008': 'type',
  '#010009': 'punctuation'
};

const LANG_LOADERS = {
  javascript: () => import('shiki/langs/javascript.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
  csharp: () => import('shiki/langs/csharp.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  kotlin: () => import('shiki/langs/kotlin.mjs'),
  swift: () => import('shiki/langs/swift.mjs'),
  dart: () => import('shiki/langs/dart.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs')
};

let highlighterPromise = null;
const loadedLangs = new Set();

async function getHighlighter() {
  if (!highlighterPromise) {
    const jsLang = (await LANG_LOADERS.javascript()).default;
    highlighterPromise = createHighlighterCore({
      themes: [SEMANTIC_THEME],
      langs: [jsLang],
      engine: createJavaScriptRegexEngine()
    }).then((h) => {
      loadedLangs.add('javascript');
      return h;
    });
  }
  return highlighterPromise;
}

/**
 * Synchronous lightweight fallback tokenizer used instantaneously while a Shiki grammar loads.
 */
export function tokenizeFallback(code = '') {
  const lines = code.split('\n');
  const kw =
    /\b(const|let|var|function|async|await|return|if|else|for|while|switch|case|break|import|export|from|default|class|extends|new|try|catch|throw|def|fn|pub|struct|enum|impl|match|package|func|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|true|false|null|None|self|this)\b/;

  return lines.map((line) => {
    const tokens = [];
    const regex = /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*|[+\-*/%=!<>&|^~?:]+|[{}()[\].,;])/gm;
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ content: line.slice(lastIndex, match.index), type: 'foreground' });
      }
      const text = match[0];
      let type = 'foreground';
      if (text.startsWith('//') || text.startsWith('#') || text.startsWith('/*')) {
        type = 'comment';
      } else if (text.startsWith('"') || text.startsWith("'") || text.startsWith('`')) {
        type = 'string';
      } else if (/^\d/.test(text)) {
        type = 'number';
      } else if (kw.test(text)) {
        type = 'keyword';
      } else if (/^[A-Za-z_]\w*$/.test(text)) {
        const after = line[regex.lastIndex];
        type = after === '(' ? 'function' : /^[A-Z]/.test(text) ? 'type' : 'variable';
      } else if (/^[{}()[\].,;]$/.test(text)) {
        type = 'punctuation';
      } else {
        type = 'operator';
      }
      tokens.push({ content: text, type });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) {
      tokens.push({ content: line.slice(lastIndex), type: 'foreground' });
    }
    return tokens;
  });
}

/**
 * Tokenizes code into semantic tokens per line using Shiki.
 * Each token has `{ content: string, type: string }` so themes can swap in O(1).
 */
export async function tokenizeCode(code = '', lang = 'javascript') {
  const targetLang = lang === 'auto' ? 'javascript' : lang;
  try {
    const highlighter = await getHighlighter();
    if (!loadedLangs.has(targetLang) && LANG_LOADERS[targetLang]) {
      const mod = await LANG_LOADERS[targetLang]();
      await highlighter.loadLanguage(mod.default);
      loadedLangs.add(targetLang);
    }
    const activeLang = loadedLangs.has(targetLang) ? targetLang : 'javascript';
    const result = highlighter.codeToTokens(code, {
      lang: activeLang,
      theme: 'novin-semantic'
    });
    return result.tokens.map((line) =>
      line.map((t) => ({
        content: t.content,
        type: SENTINEL_TO_TOKEN_TYPE[(t.color || '').toLowerCase()] || 'foreground'
      }))
    );
  } catch {
    return tokenizeFallback(code);
  }
}

export function getTokenColor(tokenType, themeColors) {
  return themeColors[tokenType] || themeColors.foreground || '#f5f5f7';
}
