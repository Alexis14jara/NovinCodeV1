import React, { useMemo, useRef } from 'react';
import { Code2, FileUp, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES, guessLanguageFromFilename } from '../../utils/languages.js';
import { getTokenColor } from '../../utils/highlighter.js';

export function CodeEditor({
  className = '',
  code,
  language,
  detectedLanguage,
  editorSettings,
  theme,
  tokenLines,
  onChangeCode,
  onChangeLanguage,
  onUpdateEditor,
  onUpdateFileName
}) {
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);
  const gutterRef = useRef(null);
  const fileInputRef = useRef(null);

  const lines = useMemo(() => String(code ?? '').split('\n'), [code]);

  const handleScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const spaces = ' '.repeat(editorSettings.tabSize || 2);
      const next = code.slice(0, start) + spaces + code.slice(end);
      onChangeCode(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + spaces.length;
        }
      });
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChangeCode(String(reader.result || ''));
      const guessed = guessLanguageFromFilename(file.name);
      if (guessed) onChangeLanguage(guessed);
      onUpdateFileName?.(file.name);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className={`pane pane-left ${className}`}>
      <div className="pane-header">
        <div className="pane-title">
          <Code2 size={15} />
          <span>Editor de Código</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <select
            className="select"
            aria-label="Lenguaje de programación"
            style={{ width: 150, height: 28, fontSize: 12 }}
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}
              </option>
            ))}
          </select>

          <button
            className="btn btn-sm btn-icon"
            title="Importar archivo de código"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp size={13} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.jsx,.ts,.tsx,.py,.html,.css,.json,.java,.c,.cpp,.cs,.php,.rb,.go,.rs,.sql,.sh,.kt,.swift,.dart,.yml,.yaml,.md,.txt"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>
      </div>

      <div
        className="editor-container"
        style={{ background: theme.colors.background }}
      >
        {editorSettings.showLineNumbers && (
          <div
            ref={gutterRef}
            className="editor-gutter"
            style={{
              color: theme.colors.lineNumber,
              lineHeight: editorSettings.lineHeight
            }}
          >
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
        )}

        <div className="editor-stack">
          <pre
            ref={highlightRef}
            className="editor-highlight"
            aria-hidden="true"
            style={{
              fontFamily: editorSettings.fontFamily,
              lineHeight: editorSettings.lineHeight,
              tabSize: editorSettings.tabSize,
              whiteSpace: editorSettings.wordWrap ? 'pre-wrap' : 'pre',
              wordBreak: editorSettings.wordWrap ? 'break-word' : 'normal'
            }}
          >
            {lines.map((_, lineIdx) => {
              const tokens = tokenLines[lineIdx];
              return (
                <div key={lineIdx} style={{ minHeight: '1em' }}>
                  {tokens && tokens.length > 0 ? (
                    tokens.map((tok, tIdx) => (
                      <span
                        key={tIdx}
                        style={{ color: getTokenColor(tok.type, theme.colors) }}
                      >
                        {tok.content}
                      </span>
                    ))
                  ) : (
                    <span>{'\u200B'}</span>
                  )}
                </div>
              );
            })}
          </pre>

          <textarea
            ref={textareaRef}
            className="editor-textarea"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            placeholder="Escribe o pega tu código aquí..."
            style={{
              fontFamily: editorSettings.fontFamily,
              lineHeight: editorSettings.lineHeight,
              tabSize: editorSettings.tabSize,
              caretColor: theme.colors.cursor,
              whiteSpace: editorSettings.wordWrap ? 'pre-wrap' : 'pre'
            }}
          />
        </div>
      </div>

      <div className="editor-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="preview-meta-pill">
            <Sparkles size={11} style={{ color: 'var(--beige)' }} />
            <strong>{detectedLanguage.toUpperCase()}</strong>
          </span>
          <span>
            {lines.length} líneas · {code.length} car.
          </span>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={editorSettings.progressiveTyping}
            onChange={(e) => onUpdateEditor({ progressiveTyping: e.target.checked })}
            style={{ accentColor: 'var(--beige)' }}
          />
          <span>Escritura animada</span>
        </label>
      </div>
    </section>
  );
}
