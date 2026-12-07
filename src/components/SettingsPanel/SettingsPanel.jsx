import React, { useRef, useState } from 'react';
import {
  AppWindow,
  Code,
  Film,
  Palette,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
  Zap
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../utils/languages.js';
import { TYPING_MODES } from '../../engine/typing.js';
import { BUILTIN_THEMES, THEME_COLOR_LABELS } from '../../themes/themes.js';
import { createCustomThemeDraft } from '../../themes/customThemes.js';
import { SOUND_PROFILES } from '../../sounds/soundPresets.js';
import { BACKGROUND_PRESETS, VIDEO_FORMAT_PRESETS } from '../../presets/defaultPresets.js';

const TABS = [
  { id: 'code', label: 'Código', icon: Code },
  { id: 'animation', label: 'Animación', icon: Zap },
  { id: 'theme', label: 'Tema', icon: Palette },
  { id: 'window', label: 'Ventana', icon: AppWindow },
  { id: 'sound', label: 'Sonido', icon: Volume2 },
  { id: 'video', label: 'Vídeo', icon: Film },
  { id: 'custom', label: 'Diseño', icon: Sliders }
];

const FONT_OPTIONS = [
  { label: 'JetBrains Mono', value: '"JetBrains Mono", "Fira Code", Consolas, monospace' },
  { label: 'Fira Code', value: '"Fira Code", "Cascadia Code", monospace' },
  { label: 'Cascadia Code', value: '"Cascadia Code", Consolas, monospace' },
  { label: 'Source Code Pro', value: '"Source Code Pro", monospace' },
  { label: 'IBM Plex Mono', value: '"IBM Plex Mono", monospace' },
  { label: 'Consolas / Menlo', value: 'Menlo, Consolas, "Courier New", monospace' }
];

const WINDOW_STYLES = [
  { id: 'macos', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
  { id: 'vscode', label: 'VS Code' },
  { id: 'minimal', label: 'Minimalista' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'browser', label: 'Navegador' },
  { id: 'custom', label: 'Personalizada' }
];

function SwitchRow({ label, checked, onChange }) {
  return (
    <div className="toggle-row" onClick={() => onChange(!checked)} role="switch" aria-checked={checked} tabIndex={0}>
      <span>{label}</span>
      <div className={`switch ${checked ? 'on' : ''}`} />
    </div>
  );
}

function RangeField({ label, value, min, max, step = 1, unit = '', onChange }) {
  return (
    <div className="field">
      <div className="field-label">
        <span>{label}</span>
        <span className="field-value">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function SettingsPanel({
  className = '',
  config,
  customThemes,
  onUpdateConfig,
  onUpdateSection,
  onSaveCustomThemes,
  onTestSound
}) {
  const [activeTab, setActiveTab] = useState('code');
  const [editingCustomThemeId, setEditingCustomThemeId] = useState(null);
  const bgImageInputRef = useRef(null);

  const allThemes = [...Object.values(BUILTIN_THEMES), ...customThemes];
  const editingTheme = customThemes.find((t) => t.id === editingCustomThemeId) || null;

  const handleCreateCustomTheme = () => {
    const draft = createCustomThemeDraft(config.theme.id, customThemes);
    const next = [...customThemes, draft];
    onSaveCustomThemes(next);
    onUpdateSection('theme', { id: draft.id });
    setEditingCustomThemeId(draft.id);
  };

  const handleUpdateCustomTheme = (themeId, patch) => {
    const next = customThemes.map((t) =>
      t.id === themeId
        ? {
            ...t,
            ...patch,
            colors: patch.colors ? { ...t.colors, ...patch.colors } : t.colors
          }
        : t
    );
    onSaveCustomThemes(next);
  };

  const handleDeleteCustomTheme = (themeId) => {
    const next = customThemes.filter((t) => t.id !== themeId);
    onSaveCustomThemes(next);
    if (config.theme.id === themeId) {
      onUpdateSection('theme', { id: 'novin-beige' });
    }
    if (editingCustomThemeId === themeId) {
      setEditingCustomThemeId(null);
    }
  };

  const handleBgImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateSection('background', { customImageDataUrl: String(reader.result || '') });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <aside className={`pane pane-right ${className}`}>
      <div className="pane-header">
        <div className="pane-title">
          <Sparkles size={15} />
          <span>Personalización</span>
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          {TABS.find((t) => t.id === activeTab)?.label}
        </span>
      </div>

      <nav className="settings-tabs" aria-label="Categorías de personalización">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`settings-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="settings-scroll">
        {/* 1. CÓDIGO */}
        {activeTab === 'code' && (
          <>
            <div className="section-card">
              <div className="section-heading">Lenguaje y Tipografía</div>

              <div className="field">
                <span className="field-label">Lenguaje</span>
                <select
                  className="select"
                  value={config.language}
                  onChange={(e) => onUpdateConfig({ language: e.target.value })}
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <span className="field-label">Fuente tipográfica</span>
                <select
                  className="select"
                  value={config.editor.fontFamily}
                  onChange={(e) => onUpdateSection('editor', { fontFamily: e.target.value })}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <RangeField
                label="Tamaño de fuente"
                value={config.editor.fontSize}
                min={12}
                max={40}
                unit="px"
                onChange={(v) => onUpdateSection('editor', { fontSize: v })}
              />

              <RangeField
                label="Interlineado"
                value={config.editor.lineHeight}
                min={1.1}
                max={2.2}
                step={0.05}
                onChange={(v) => onUpdateSection('editor', { lineHeight: v })}
              />

              <div className="field">
                <span className="field-label">Espacios de indentación</span>
                <div className="pill-grid pill-grid-3">
                  {[2, 4, 8].map((sp) => (
                    <button
                      key={sp}
                      className={`choice-pill ${config.editor.tabSize === sp ? 'active' : ''}`}
                      onClick={() => onUpdateSection('editor', { tabSize: sp })}
                    >
                      {sp} espacios
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Comportamiento del Editor</div>
              <SwitchRow
                label="Mostrar números de línea"
                checked={config.editor.showLineNumbers}
                onChange={(v) => onUpdateSection('editor', { showLineNumbers: v })}
              />
              <SwitchRow
                label="Ajuste automático de línea"
                checked={config.editor.wordWrap}
                onChange={(v) => onUpdateSection('editor', { wordWrap: v })}
              />
              <SwitchRow
                label="Mostrar cursor"
                checked={config.editor.showCursor}
                onChange={(v) => onUpdateSection('editor', { showCursor: v })}
              />
              {config.editor.showCursor && (
                <>
                  <div className="field">
                    <span className="field-label">Estilo del cursor</span>
                    <div className="pill-grid pill-grid-3">
                      {[
                        { id: 'line', label: 'Línea' },
                        { id: 'block', label: 'Bloque' },
                        { id: 'underline', label: 'Subrayado' }
                      ].map((c) => (
                        <button
                          key={c.id}
                          className={`choice-pill ${config.editor.cursorStyle === c.id ? 'active' : ''}`}
                          onClick={() => onUpdateSection('editor', { cursorStyle: c.id })}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <SwitchRow
                    label="Parpadeo del cursor"
                    checked={config.editor.cursorBlink}
                    onChange={(v) => onUpdateSection('editor', { cursorBlink: v })}
                  />
                </>
              )}
              <SwitchRow
                label="Aparición progresiva del código"
                checked={config.editor.progressiveTyping}
                onChange={(v) => onUpdateSection('editor', { progressiveTyping: v })}
              />
              <RangeField
                label="Líneas iniciales ya escritas"
                value={config.editor.preWrittenLines}
                min={0}
                max={20}
                onChange={(v) => onUpdateSection('editor', { preWrittenLines: v })}
              />
            </div>
          </>
        )}

        {/* 2. ANIMACIÓN */}
        {activeTab === 'animation' && (
          <>
            <div className="section-card">
              <div className="section-heading">Modo de Escritura</div>
              <div className="pill-grid">
                {TYPING_MODES.map((m) => (
                  <button
                    key={m.id}
                    className={`choice-pill ${config.animation.mode === m.id ? 'active' : ''}`}
                    onClick={() => onUpdateSection('animation', { mode: m.id })}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--white)' }}>{m.name}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {m.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Velocidad y Pausas</div>

              {config.animation.mode === 'custom' ? (
                <RangeField
                  label="Retraso por carácter"
                  value={config.animation.charDelayMs}
                  min={8}
                  max={180}
                  step={2}
                  unit=" ms"
                  onChange={(v) => onUpdateSection('animation', { charDelayMs: v })}
                />
              ) : config.animation.mode !== 'block' ? (
                <RangeField
                  label="Velocidad base"
                  value={config.animation.charsPerSecond}
                  min={5}
                  max={80}
                  unit=" car/s"
                  onChange={(v) => onUpdateSection('animation', { charsPerSecond: v })}
                />
              ) : (
                <>
                  <RangeField
                    label="Tamaño del bloque"
                    value={config.animation.blockSize}
                    min={4}
                    max={60}
                    unit=" car."
                    onChange={(v) => onUpdateSection('animation', { blockSize: v })}
                  />
                  <RangeField
                    label="Pausa entre bloques"
                    value={config.animation.blockPauseMs}
                    min={60}
                    max={1200}
                    step={20}
                    unit=" ms"
                    onChange={(v) => onUpdateSection('animation', { blockPauseMs: v })}
                  />
                </>
              )}

              <RangeField
                label="Pausa entre líneas"
                value={config.animation.linePauseMs}
                min={0}
                max={900}
                step={20}
                unit=" ms"
                onChange={(v) => onUpdateSection('animation', { linePauseMs: v })}
              />

              {config.animation.mode !== 'constant' && config.animation.mode !== 'block' && (
                <RangeField
                  label="Variación humana"
                  value={Math.round(config.animation.randomness * 100)}
                  min={0}
                  max={80}
                  unit="%"
                  onChange={(v) => onUpdateSection('animation', { randomness: v / 100 })}
                />
              )}

              <RangeField
                label="Pausa inicial"
                value={config.animation.startDelayMs}
                min={0}
                max={2000}
                step={50}
                unit=" ms"
                onChange={(v) => onUpdateSection('animation', { startDelayMs: v })}
              />

              <RangeField
                label="Pausa final"
                value={config.animation.endHoldMs}
                min={300}
                max={5000}
                step={100}
                unit=" ms"
                onChange={(v) => onUpdateSection('animation', { endHoldMs: v })}
              />
            </div>

            <div className="section-card">
              <div className="section-heading">Detalles de Animación</div>
              <SwitchRow
                label="Resaltar línea activa"
                checked={config.animation.highlightActiveLine}
                onChange={(v) => onUpdateSection('animation', { highlightActiveLine: v })}
              />
              <SwitchRow
                label="Pausa inteligente en llaves y ;"
                checked={config.animation.pauseOnBrackets}
                onChange={(v) => onUpdateSection('animation', { pauseOnBrackets: v })}
              />
              <SwitchRow
                label="Pausa sutil al iniciar comentarios"
                checked={config.animation.pauseOnComments}
                onChange={(v) => onUpdateSection('animation', { pauseOnComments: v })}
              />
              <SwitchRow
                label="Simular errores y correcciones"
                checked={config.animation.simulateErrors}
                onChange={(v) => onUpdateSection('animation', { simulateErrors: v })}
              />
            </div>
          </>
        )}

        {/* 3. TEMA */}
        {activeTab === 'theme' && (
          <>
            <div className="section-card">
              <div className="section-heading">
                <span>Temas de Sintaxis</span>
                <button className="btn btn-sm" onClick={handleCreateCustomTheme}>
                  <Plus size={12} /> Crear Tema
                </button>
              </div>

              <div className="theme-swatch-grid">
                {allThemes.map((t) => {
                  const isActive = config.theme.id === t.id;
                  return (
                    <div
                      key={t.id}
                      className={`theme-card ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        onUpdateSection('theme', { id: t.id });
                        if (t.isCustom) setEditingCustomThemeId(t.id);
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--white)' }}>
                          {t.name}
                        </span>
                        {t.isCustom && (
                          <button
                            className="btn btn-ghost btn-icon"
                            style={{ width: 20, height: 20 }}
                            title="Eliminar tema personalizado"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCustomTheme(t.id);
                            }}
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                      <div className="theme-dots">
                        <span className="theme-dot" style={{ background: t.colors.background }} />
                        <span className="theme-dot" style={{ background: t.colors.keyword }} />
                        <span className="theme-dot" style={{ background: t.colors.string }} />
                        <span className="theme-dot" style={{ background: t.colors.function }} />
                        <span className="theme-dot" style={{ background: t.colors.number }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {editingTheme && (
              <div className="section-card">
                <div className="section-heading">Editor de Tema Personalizado</div>
                <div className="field">
                  <span className="field-label">Nombre del tema</span>
                  <input
                    className="input"
                    value={editingTheme.name}
                    onChange={(e) => handleUpdateCustomTheme(editingTheme.id, { name: e.target.value })}
                  />
                </div>
                <SwitchRow
                  label="Tema claro (Light mode)"
                  checked={Boolean(editingTheme.isLight)}
                  onChange={(v) => handleUpdateCustomTheme(editingTheme.id, { isLight: v })}
                />
                {THEME_COLOR_LABELS.map((item) => (
                  <div className="color-row" key={item.key}>
                    <span>{item.label}</span>
                    <div className="color-picker-wrap">
                      <span className="field-value">{editingTheme.colors[item.key]}</span>
                      <input
                        type="color"
                        className="color-input"
                        value={
                          /^#[0-9a-f]{6}$/i.test(editingTheme.colors[item.key] || '')
                            ? editingTheme.colors[item.key]
                            : '#d8c3a5'
                        }
                        onChange={(e) =>
                          handleUpdateCustomTheme(editingTheme.id, {
                            colors: { [item.key]: e.target.value }
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* 4. VENTANA */}
        {activeTab === 'window' && (
          <>
            <div className="section-card">
              <div className="section-heading">Estilo de Ventana</div>
              <div className="pill-grid">
                {WINDOW_STYLES.map((w) => (
                  <button
                    key={w.id}
                    className={`choice-pill ${config.window.style === w.id ? 'active' : ''}`}
                    onClick={() => onUpdateSection('window', { style: w.id })}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
              <SwitchRow
                label="Solo código (ocultar decoración)"
                checked={config.window.hideAllDecorations}
                onChange={(v) => onUpdateSection('window', { hideAllDecorations: v })}
              />
            </div>

            <div className="section-card">
              <div className="section-heading">Textos y Elementos Decorativos</div>
              <div className="field-row">
                <div className="field">
                  <span className="field-label">Proyecto</span>
                  <input
                    className="input"
                    value={config.window.projectName}
                    onChange={(e) => onUpdateSection('window', { projectName: e.target.value })}
                  />
                </div>
                <div className="field">
                  <span className="field-label">Archivo</span>
                  <input
                    className="input"
                    value={config.window.fileName}
                    onChange={(e) => onUpdateSection('window', { fileName: e.target.value })}
                  />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <span className="field-label">Título ventana</span>
                  <input
                    className="input"
                    value={config.window.title}
                    onChange={(e) => onUpdateSection('window', { title: e.target.value })}
                  />
                </div>
                <div className="field">
                  <span className="field-label">Etiqueta</span>
                  <input
                    className="input"
                    value={config.window.statusTagText}
                    onChange={(e) => onUpdateSection('window', { statusTagText: e.target.value })}
                  />
                </div>
              </div>

              <SwitchRow
                label="Mostrar barra superior"
                checked={config.window.showHeader}
                onChange={(v) => onUpdateSection('window', { showHeader: v })}
              />
              <SwitchRow
                label="Mostrar botones de ventana"
                checked={config.window.showButtons}
                onChange={(v) => onUpdateSection('window', { showButtons: v })}
              />
              <div className="field">
                <span className="field-label">Posición de botones</span>
                <div className="pill-grid">
                  {['left', 'right'].map((pos) => (
                    <button
                      key={pos}
                      className={`choice-pill ${config.window.buttonPosition === pos ? 'active' : ''}`}
                      onClick={() => onUpdateSection('window', { buttonPosition: pos })}
                    >
                      {pos === 'left' ? 'Izquierda' : 'Derecha'}
                    </button>
                  ))}
                </div>
              </div>
              <SwitchRow
                label="Mostrar nombre del proyecto"
                checked={config.window.showProjectName}
                onChange={(v) => onUpdateSection('window', { showProjectName: v })}
              />
              <SwitchRow
                label="Mostrar nombre del archivo"
                checked={config.window.showFileName}
                onChange={(v) => onUpdateSection('window', { showFileName: v })}
              />
              <SwitchRow
                label="Indicador de lenguaje"
                checked={config.window.showLanguageBadge}
                onChange={(v) => onUpdateSection('window', { showLanguageBadge: v })}
              />
              <SwitchRow
                label="Mostrar icono"
                checked={config.window.showIcon}
                onChange={(v) => onUpdateSection('window', { showIcon: v })}
              />
              <SwitchRow
                label="Mostrar etiqueta de estado"
                checked={config.window.showStatusTag}
                onChange={(v) => onUpdateSection('window', { showStatusTag: v })}
              />
            </div>

            <div className="section-card">
              <div className="section-heading">Bordes, Sombras y Colores</div>
              <RangeField
                label="Esquinas redondeadas"
                value={config.window.borderRadius}
                min={0}
                max={36}
                unit="px"
                onChange={(v) => onUpdateSection('window', { borderRadius: v })}
              />
              <RangeField
                label="Grosor del borde"
                value={config.window.borderWidth}
                min={0}
                max={6}
                step={0.5}
                unit="px"
                onChange={(v) => onUpdateSection('window', { borderWidth: v })}
              />
              <RangeField
                label="Desenfoque de sombra"
                value={config.window.shadowBlur}
                min={0}
                max={100}
                unit="px"
                onChange={(v) => onUpdateSection('window', { shadowBlur: v })}
              />
              <RangeField
                label="Intensidad de sombra"
                value={Math.round(config.window.shadowOpacity * 100)}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateSection('window', { shadowOpacity: v / 100 })}
              />
              <div className="color-row">
                <span>Color de barra superior</span>
                <input
                  type="color"
                  className="color-input"
                  value={config.window.headerColor}
                  onChange={(e) => onUpdateSection('window', { headerColor: e.target.value })}
                />
              </div>
              <div className="color-row">
                <span>Color de borde</span>
                <input
                  type="color"
                  className="color-input"
                  value={
                    /^#[0-9a-f]{6}$/i.test(config.window.borderColor || '')
                      ? config.window.borderColor
                      : '#d8c3a5'
                  }
                  onChange={(e) => onUpdateSection('window', { borderColor: e.target.value })}
                />
              </div>
              {config.window.style === 'custom' && (
                <div className="color-row">
                  <span>Fondo personalizado de ventana</span>
                  <input
                    type="color"
                    className="color-input"
                    value={config.window.backgroundColor}
                    onChange={(e) => onUpdateSection('window', { backgroundColor: e.target.value })}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {/* 5. SONIDO */}
        {activeTab === 'sound' && (
          <>
            <div className="section-card">
              <div className="section-heading">
                <span>Teclados Mecánicos</span>
                <button className="btn btn-sm" onClick={() => onTestSound()}>
                  Probar
                </button>
              </div>
              <div className="pill-grid">
                {SOUND_PROFILES.filter((sp) => sp.category === 'mechanical').map((sp) => (
                  <button
                    key={sp.id}
                    className={`choice-pill ${config.sound.profile === sp.id ? 'active' : ''}`}
                    onClick={() => {
                      onUpdateSection('sound', { profile: sp.id });
                      onTestSound(sp.id);
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--white)' }}>{sp.name}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {sp.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">
                <span>Otros Teclados y Modos</span>
                <button className="btn btn-sm" onClick={() => onTestSound()}>
                  Probar
                </button>
              </div>
              <div className="pill-grid">
                {SOUND_PROFILES.filter((sp) => sp.category !== 'mechanical').map((sp) => (
                  <button
                    key={sp.id}
                    className={`choice-pill ${config.sound.profile === sp.id ? 'active' : ''}`}
                    onClick={() => {
                      onUpdateSection('sound', { profile: sp.id });
                      if (sp.id !== 'none') onTestSound(sp.id);
                    }}
                  >
                    <div style={{ fontWeight: 600, color: 'var(--white)' }}>{sp.name}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {sp.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Mezcla y Sincronización</div>
              <RangeField
                label="Volumen general"
                value={Math.round(config.sound.volume * 100)}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateSection('sound', { volume: v / 100 })}
              />
              <RangeField
                label="Intensidad / ganancia"
                value={Math.round(config.sound.intensity * 100)}
                min={20}
                max={130}
                unit="%"
                onChange={(v) => onUpdateSection('sound', { intensity: v / 100 })}
              />
              <RangeField
                label="Limitador de frecuencia"
                value={config.sound.rateLimitMs}
                min={15}
                max={120}
                unit=" ms"
                onChange={(v) => onUpdateSection('sound', { rateLimitMs: v })}
              />
              <RangeField
                label="Variación aleatoria de tono"
                value={Math.round(config.sound.pitchVariation * 100)}
                min={0}
                max={30}
                unit="%"
                onChange={(v) => onUpdateSection('sound', { pitchVariation: v / 100 })}
              />
              <RangeField
                label="Ajuste de sincronización"
                value={config.sound.syncOffsetMs}
                min={0}
                max={100}
                unit=" ms"
                onChange={(v) => onUpdateSection('sound', { syncOffsetMs: v })}
              />
            </div>

            <div className="section-card">
              <div className="section-heading">Efectos Adicionales</div>
              <SwitchRow
                label="Sonido especial al presionar Enter"
                checked={config.sound.enableEnterSound}
                onChange={(v) => onUpdateSection('sound', { enableEnterSound: v })}
              />
              {config.sound.enableEnterSound && (
                <RangeField
                  label="Volumen de Enter"
                  value={Math.round(config.sound.enterVolume * 100)}
                  min={10}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateSection('sound', { enterVolume: v / 100 })}
                />
              )}
              <SwitchRow
                label="Sonido al borrar (Backspace)"
                checked={config.sound.enableBackspaceSound}
                onChange={(v) => onUpdateSection('sound', { enableBackspaceSound: v })}
              />
              {config.sound.enableBackspaceSound && (
                <RangeField
                  label="Volumen de borrado"
                  value={Math.round(config.sound.backspaceVolume * 100)}
                  min={10}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateSection('sound', { backspaceVolume: v / 100 })}
                />
              )}
              <SwitchRow
                label="Acorde sutil al finalizar"
                checked={config.sound.enableFinishSound}
                onChange={(v) => onUpdateSection('sound', { enableFinishSound: v })}
              />
              {config.sound.enableFinishSound && (
                <RangeField
                  label="Volumen de finalización"
                  value={Math.round(config.sound.finishVolume * 100)}
                  min={10}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateSection('sound', { finishVolume: v / 100 })}
                />
              )}
            </div>
          </>
        )}

        {/* 6. VÍDEO */}
        {activeTab === 'video' && (
          <>
            <div className="section-card">
              <div className="section-heading">Formato y Relación de Aspecto</div>
              <div className="field">
                <span className="field-label">Plantilla de pantalla</span>
                <select
                  className="select"
                  value={config.video.formatId}
                  onChange={(e) => {
                    const fmt = VIDEO_FORMAT_PRESETS.find((f) => f.id === e.target.value);
                    if (!fmt) return;
                    onUpdateSection('video', {
                      formatId: fmt.id,
                      width: fmt.id === 'custom' ? config.video.width : fmt.width,
                      height: fmt.id === 'custom' ? config.video.height : fmt.height
                    });
                  }}
                >
                  {VIDEO_FORMAT_PRESETS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label} ({f.width}×{f.height})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-row">
                <div className="field">
                  <span className="field-label">Ancho (px)</span>
                  <input
                    type="number"
                    className="input"
                    min={240}
                    max={3840}
                    step={2}
                    value={config.video.width}
                    onChange={(e) =>
                      onUpdateSection('video', {
                        formatId: 'custom',
                        width: Math.max(240, Math.min(3840, Number(e.target.value) || 1080))
                      })
                    }
                  />
                </div>
                <div className="field">
                  <span className="field-label">Alto (px)</span>
                  <input
                    type="number"
                    className="input"
                    min={240}
                    max={3840}
                    step={2}
                    value={config.video.height}
                    onChange={(e) =>
                      onUpdateSection('video', {
                        formatId: 'custom',
                        height: Math.max(240, Math.min(3840, Number(e.target.value) || 1920))
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Fotogramas y Codificación</div>
              <div className="field">
                <span className="field-label">Tasa de fotogramas (FPS)</span>
                <div className="pill-grid pill-grid-3">
                  {[24, 30, 60].map((fps) => (
                    <button
                      key={fps}
                      className={`choice-pill ${config.video.fps === fps ? 'active' : ''}`}
                      onClick={() => onUpdateSection('video', { fps })}
                    >
                      {fps} FPS
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field-label">Formato de salida</span>
                <div className="pill-grid">
                  {[
                    { id: 'mp4', label: 'MP4 (H.264)' },
                    { id: 'webm', label: 'WebM (VP9/VP8)' }
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      className={`choice-pill ${config.video.exportFormat === fmt.id ? 'active' : ''}`}
                      onClick={() => onUpdateSection('video', { exportFormat: fmt.id })}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              <RangeField
                label="Bitrate objetivo"
                value={config.video.bitrateMbps}
                min={2}
                max={30}
                unit=" Mbps"
                onChange={(v) => onUpdateSection('video', { bitrateMbps: v })}
              />
            </div>
          </>
        )}

        {/* 7. DISEÑO / PERSONALIZACIÓN */}
        {activeTab === 'custom' && (
          <>
            <div className="section-card">
              <div className="section-heading">Fondo del Vídeo</div>
              <div className="pill-grid">
                {BACKGROUND_PRESETS.map((bp) => (
                  <button
                    key={bp.id}
                    className={`choice-pill ${config.background.presetId === bp.id ? 'active' : ''}`}
                    onClick={() =>
                      onUpdateSection('background', {
                        presetId: bp.id,
                        type: bp.type,
                        color1: bp.color1,
                        color2: bp.color2,
                        angle: bp.angle,
                        pattern: bp.pattern,
                        patternIntensity: bp.patternIntensity
                      })
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 4,
                          background: `linear-gradient(${bp.angle}deg, ${bp.color1}, ${bp.color2})`,
                          border: '1px solid rgba(255,255,255,0.2)',
                          flexShrink: 0
                        }}
                      />
                      <span>{bp.name}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="field-row">
                <div className="color-row">
                  <span>Color 1</span>
                  <input
                    type="color"
                    className="color-input"
                    value={config.background.color1}
                    onChange={(e) => onUpdateSection('background', { presetId: 'custom', color1: e.target.value })}
                  />
                </div>
                <div className="color-row">
                  <span>Color 2</span>
                  <input
                    type="color"
                    className="color-input"
                    value={config.background.color2}
                    onChange={(e) => onUpdateSection('background', { presetId: 'custom', color2: e.target.value })}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <span className="field-label">Patrón</span>
                  <select
                    className="select"
                    value={config.background.pattern}
                    onChange={(e) => onUpdateSection('background', { pattern: e.target.value })}
                  >
                    <option value="none">Ninguno</option>
                    <option value="dots">Puntos sutiles</option>
                    <option value="grid">Cuadrícula</option>
                    <option value="diagonal">Líneas diagonales</option>
                    <option value="glow">Brillo ambiental</option>
                  </select>
                </div>
                <div className="field">
                  <span className="field-label">Tipo</span>
                  <select
                    className="select"
                    value={config.background.type}
                    onChange={(e) => onUpdateSection('background', { type: e.target.value })}
                  >
                    <option value="gradient">Degradado</option>
                    <option value="solid">Sólido</option>
                  </select>
                </div>
              </div>

              <RangeField
                label="Intensidad del patrón"
                value={Math.round(config.background.patternIntensity * 100)}
                min={0}
                max={60}
                unit="%"
                onChange={(v) => onUpdateSection('background', { patternIntensity: v / 100 })}
              />
              <RangeField
                label="Viñeta cinematográfica"
                value={Math.round(config.background.vignette * 100)}
                min={0}
                max={80}
                unit="%"
                onChange={(v) => onUpdateSection('background', { vignette: v / 100 })}
              />

              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-sm" style={{ flex: 1 }} onClick={() => bgImageInputRef.current?.click()}>
                  Imagen de fondo
                </button>
                {config.background.customImageDataUrl && (
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => onUpdateSection('background', { customImageDataUrl: '' })}
                  >
                    Quitar
                  </button>
                )}
                <input
                  ref={bgImageInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleBgImageUpload}
                />
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Posición y Escala del Editor</div>
              <SwitchRow
                label="Ajuste automático a pantalla"
                checked={config.layout.autoFit}
                onChange={(v) => onUpdateSection('layout', { autoFit: v })}
              />
              <SwitchRow
                label="Auto-scroll en código largo"
                checked={config.layout.autoScroll}
                onChange={(v) => onUpdateSection('layout', { autoScroll: v })}
              />
              <RangeField
                label="Escala"
                value={Math.round(config.layout.scale * 100)}
                min={60}
                max={120}
                unit="%"
                onChange={(v) => onUpdateSection('layout', { scale: v / 100 })}
              />
              <RangeField
                label="Margen exterior"
                value={config.layout.padding}
                min={16}
                max={160}
                unit="px"
                onChange={(v) => onUpdateSection('layout', { padding: v })}
              />
              <div className="field-row">
                <RangeField
                  label="Posición X"
                  value={config.layout.offsetX}
                  min={-40}
                  max={40}
                  unit="%"
                  onChange={(v) => onUpdateSection('layout', { offsetX: v })}
                />
                <RangeField
                  label="Posición Y"
                  value={config.layout.offsetY}
                  min={-40}
                  max={40}
                  unit="%"
                  onChange={(v) => onUpdateSection('layout', { offsetY: v })}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <span className="field-label">Alineación H</span>
                  <select
                    className="select"
                    value={config.layout.alignX}
                    onChange={(e) => onUpdateSection('layout', { alignX: e.target.value })}
                  >
                    <option value="left">Izquierda</option>
                    <option value="center">Centro</option>
                    <option value="right">Derecha</option>
                  </select>
                </div>
                <div className="field">
                  <span className="field-label">Alineación V</span>
                  <select
                    className="select"
                    value={config.layout.alignY}
                    onChange={(e) => onUpdateSection('layout', { alignY: e.target.value })}
                  >
                    <option value="top">Arriba</option>
                    <option value="center">Centro</option>
                    <option value="bottom">Abajo</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading">Título, Subtítulo y Marca de Agua</div>
              <SwitchRow
                label="Mostrar título animado"
                checked={config.overlays.showTitle}
                onChange={(v) => onUpdateSection('overlays', { showTitle: v })}
              />
              {config.overlays.showTitle && (
                <>
                  <div className="field">
                    <span className="field-label">Título principal</span>
                    <input
                      className="input"
                      value={config.overlays.titleText}
                      onChange={(e) => onUpdateSection('overlays', { titleText: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <span className="field-label">Subtítulo</span>
                    <input
                      className="input"
                      value={config.overlays.subtitleText}
                      onChange={(e) => onUpdateSection('overlays', { subtitleText: e.target.value })}
                    />
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <span className="field-label">Posición</span>
                      <select
                        className="select"
                        value={config.overlays.titlePosition}
                        onChange={(e) => onUpdateSection('overlays', { titlePosition: e.target.value })}
                      >
                        <option value="top">Arriba</option>
                        <option value="bottom">Abajo</option>
                      </select>
                    </div>
                    <div className="field">
                      <span className="field-label">Animación</span>
                      <select
                        className="select"
                        value={config.overlays.titleAnimation}
                        onChange={(e) => onUpdateSection('overlays', { titleAnimation: e.target.value })}
                      >
                        <option value="slide-up">Deslizar</option>
                        <option value="fade">Desvanecer</option>
                        <option value="none">Estático</option>
                      </select>
                    </div>
                  </div>
                  <RangeField
                    label="Duración en pantalla"
                    value={config.overlays.titleDurationSec}
                    min={1.5}
                    max={15}
                    step={0.5}
                    unit=" s"
                    onChange={(v) => onUpdateSection('overlays', { titleDurationSec: v })}
                  />
                </>
              )}

              <SwitchRow
                label="Mostrar marca de agua"
                checked={config.overlays.showWatermark}
                onChange={(v) => onUpdateSection('overlays', { showWatermark: v })}
              />
              {config.overlays.showWatermark && (
                <>
                  <div className="field-row">
                    <div className="field">
                      <span className="field-label">Texto / @cuenta</span>
                      <input
                        className="input"
                        value={config.overlays.watermarkText}
                        onChange={(e) => onUpdateSection('overlays', { watermarkText: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <span className="field-label">Esquina</span>
                      <select
                        className="select"
                        value={config.overlays.watermarkPosition}
                        onChange={(e) => onUpdateSection('overlays', { watermarkPosition: e.target.value })}
                      >
                        <option value="bottom-right">Inf. derecha</option>
                        <option value="bottom-left">Inf. izquierda</option>
                        <option value="top-right">Sup. derecha</option>
                        <option value="top-left">Sup. izquierda</option>
                      </select>
                    </div>
                  </div>
                  <RangeField
                    label="Opacidad marca de agua"
                    value={Math.round(config.overlays.watermarkOpacity * 100)}
                    min={15}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateSection('overlays', { watermarkOpacity: v / 100 })}
                  />
                </>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
