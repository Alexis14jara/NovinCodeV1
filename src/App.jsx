import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, MonitorPlay, Sliders } from 'lucide-react';
import { Header } from './components/Header/Header.jsx';
import { CodeEditor } from './components/CodeEditor/CodeEditor.jsx';
import { Preview } from './components/Preview/Preview.jsx';
import { SettingsPanel } from './components/SettingsPanel/SettingsPanel.jsx';
import { PresetSelector } from './components/PresetSelector/PresetSelector.jsx';
import { ExportPanel } from './components/ExportPanel/ExportPanel.jsx';
import { createBaseConfig, mergeConfigPatch } from './presets/defaultPresets.js';
import { resolveTheme } from './themes/themes.js';
import { loadCustomThemes, saveCustomThemes } from './themes/customThemes.js';
import {
  exportProjectJson,
  loadActiveProjectId,
  loadProjects,
  parseImportedProjectJson,
  saveActiveProjectId,
  saveProjects
} from './storage/projectStorage.js';
import { loadActiveConfig, saveActiveConfig } from './storage/settingsStorage.js';
import { buildTimeline } from './engine/timeline.js';
import { useTokenizer } from './hooks/useTokenizer.js';
import { usePlayback } from './hooks/usePlayback.js';

function hydrateConfig(raw) {
  const base = createBaseConfig();
  if (!raw || typeof raw !== 'object') return base;
  return mergeConfigPatch(base, raw);
}

export default function App() {
  const [config, setConfig] = useState(() => hydrateConfig(loadActiveConfig()));
  const [customThemes, setCustomThemes] = useState(() => loadCustomThemes());
  const [projects, setProjects] = useState(() => loadProjects());
  const [activeProjectId, setActiveProjectId] = useState(() => loadActiveProjectId());
  const [activePresetId, setActivePresetId] = useState('preset-macbook');

  const [mobilePane, setMobilePane] = useState('preview');
  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [saveFlash, setSaveFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Persist active config automatically
  useEffect(() => {
    saveActiveConfig(config);
  }, [config]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  const { tokenLines, detectedLanguage } = useTokenizer(config.code, config.language);

  const effectiveConfig = useMemo(
    () => ({ ...config, detectedLanguage }),
    [config, detectedLanguage]
  );

  const theme = useMemo(
    () => resolveTheme(config.theme.id, customThemes),
    [config.theme.id, customThemes]
  );

  const timeline = useMemo(
    () => buildTimeline(config.code, config.editor, config.animation),
    [config.code, config.editor, config.animation]
  );

  const playback = usePlayback(timeline, config.sound);

  const updateConfig = useCallback((patch) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateSection = useCallback((section, patch) => {
    setConfig((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...patch }
    }));
  }, []);

  const handleSaveCustomThemes = useCallback((nextThemes) => {
    setCustomThemes(nextThemes);
    saveCustomThemes(nextThemes);
  }, []);

  const handleApplyPreset = useCallback(
    (preset) => {
      setConfig((prev) => mergeConfigPatch(prev, preset.patch));
      setActivePresetId(preset.id);
      showToast(`Preset "${preset.name}" aplicado`);
    },
    [showToast]
  );

  const handleNewProject = useCallback(() => {
    setActiveProjectId('');
    saveActiveProjectId('');
    setConfig(createBaseConfig());
    playback.stop();
    showToast('Nuevo borrador creado');
  }, [playback, showToast]);

  const handleSaveProject = useCallback(() => {
    if (activeProjectId) {
      const next = projects.map((p) =>
        p.id === activeProjectId
          ? { ...p, config, updatedAt: new Date().toISOString() }
          : p
      );
      setProjects(next);
      saveProjects(next);
    } else {
      const defaultName = config.window.fileName || `Proyecto ${projects.length + 1}`;
      const name = window.prompt('Nombre del proyecto:', defaultName);
      if (!name) return;
      const newProj = {
        id: `proj-${Date.now().toString(36)}`,
        name: name.trim(),
        updatedAt: new Date().toISOString(),
        config
      };
      const next = [newProj, ...projects];
      setProjects(next);
      saveProjects(next);
      setActiveProjectId(newProj.id);
      saveActiveProjectId(newProj.id);
    }
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 1200);
    showToast('Proyecto guardado localmente');
  }, [activeProjectId, projects, config, showToast]);

  const handleSelectProject = useCallback(
    (id) => {
      setActiveProjectId(id);
      saveActiveProjectId(id);
      if (!id) return;
      const found = projects.find((p) => p.id === id);
      if (found) {
        setConfig(hydrateConfig(found.config));
        playback.stop();
        showToast(`Proyecto "${found.name}" cargado`);
      }
    },
    [projects, playback, showToast]
  );

  const handleDeleteProject = useCallback(
    (id) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      if (!window.confirm(`¿Eliminar el proyecto "${target.name}"?`)) return;
      const next = projects.filter((p) => p.id !== id);
      setProjects(next);
      saveProjects(next);
      setActiveProjectId('');
      saveActiveProjectId('');
      showToast('Proyecto eliminado');
    },
    [projects, showToast]
  );

  const handleExportProjectJson = useCallback(() => {
    const active = projects.find((p) => p.id === activeProjectId);
    const payload = exportProjectJson({
      name: active?.name || config.window.projectName || 'novincode-project',
      config
    });
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(active?.name || 'novincode-project').replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Configuración exportada en JSON');
  }, [projects, activeProjectId, config, showToast]);

  const handleImportProjectJson = useCallback(
    (rawText) => {
      try {
        const imported = parseImportedProjectJson(rawText);
        const next = [imported, ...projects];
        setProjects(next);
        saveProjects(next);
        setActiveProjectId(imported.id);
        saveActiveProjectId(imported.id);
        setConfig(hydrateConfig(imported.config));
        playback.stop();
        showToast(`Proyecto "${imported.name}" importado`);
      } catch (err) {
        window.alert(err?.message || 'No se pudo importar el archivo JSON.');
      }
    },
    [projects, playback, showToast]
  );

  return (
    <div className="app-shell">
      <Header
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleSelectProject}
        onNewProject={handleNewProject}
        onSaveProject={handleSaveProject}
        onDeleteProject={handleDeleteProject}
        onExportProjectJson={handleExportProjectJson}
        onImportProjectJson={handleImportProjectJson}
        onOpenPresets={() => setShowPresetsModal(true)}
        onOpenExport={() => {
          playback.pause();
          setShowExportModal(true);
        }}
        saveFlash={saveFlash}
      />

      {/* Responsive view switcher for small viewports */}
      <div className="mobile-tabs">
        <button
          className={`mobile-tab-btn ${mobilePane === 'editor' ? 'active' : ''}`}
          onClick={() => setMobilePane('editor')}
        >
          <Code2 size={14} /> Código
        </button>
        <button
          className={`mobile-tab-btn ${mobilePane === 'preview' ? 'active' : ''}`}
          onClick={() => setMobilePane('preview')}
        >
          <MonitorPlay size={14} /> Vista Previa
        </button>
        <button
          className={`mobile-tab-btn ${mobilePane === 'settings' ? 'active' : ''}`}
          onClick={() => setMobilePane('settings')}
        >
          <Sliders size={14} /> Ajustes
        </button>
      </div>

      <main className="workspace-grid">
        <CodeEditor
          className={mobilePane !== 'editor' ? 'mobile-hidden' : ''}
          code={config.code}
          language={config.language}
          detectedLanguage={detectedLanguage}
          editorSettings={config.editor}
          theme={theme}
          tokenLines={tokenLines}
          onChangeCode={(code) => updateConfig({ code })}
          onChangeLanguage={(language) => updateConfig({ language })}
          onUpdateEditor={(patch) => updateSection('editor', patch)}
          onUpdateFileName={(fileName) => updateSection('window', { fileName })}
        />

        <Preview
          className={mobilePane !== 'preview' ? 'mobile-hidden' : ''}
          config={effectiveConfig}
          theme={theme}
          tokenLines={tokenLines}
          timeline={timeline}
          playback={playback}
        />

        <SettingsPanel
          className={mobilePane !== 'settings' ? 'mobile-hidden' : ''}
          config={effectiveConfig}
          customThemes={customThemes}
          onUpdateConfig={updateConfig}
          onUpdateSection={updateSection}
          onSaveCustomThemes={handleSaveCustomThemes}
          onTestSound={playback.testSound}
        />
      </main>

      {showPresetsModal && (
        <PresetSelector
          activePresetId={activePresetId}
          onSelectPreset={handleApplyPreset}
          onClose={() => setShowPresetsModal(false)}
        />
      )}

      {showExportModal && (
        <ExportPanel
          config={effectiveConfig}
          theme={theme}
          tokenLines={tokenLines}
          timeline={timeline}
          onUpdateVideo={(patch) => updateSection('video', patch)}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--beige-border)',
            color: 'var(--beige-bright)',
            padding: '8px 16px',
            borderRadius: 999,
            fontSize: 12.5,
            fontWeight: 600,
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            zIndex: 90
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
