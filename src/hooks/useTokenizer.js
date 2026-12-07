import { useEffect, useState } from 'react';
import { detectLanguage } from '../utils/languages.js';
import { tokenizeCode, tokenizeFallback } from '../utils/highlighter.js';

export function useTokenizer(code, language) {
  const resolvedLang = language === 'auto' ? detectLanguage(code) : language;
  const [tokenLines, setTokenLines] = useState(() => tokenizeFallback(code));

  useEffect(() => {
    let cancelled = false;
    // Instant fallback update while Shiki grammar loads asynchronously
    setTokenLines(tokenizeFallback(code));

    tokenizeCode(code, resolvedLang).then((tokens) => {
      if (!cancelled) {
        setTokenLines(tokens);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [code, resolvedLang]);

  return { tokenLines, detectedLanguage: resolvedLang };
}
