import React, { useRef } from 'react';
import {
  Download,
  FolderOpen,
  Layers,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';

export function Header({
  projects,
  activeProjectId,
  onSelectProject,
  onNewProject,
  onSaveProject,
  onDeleteProject,
  onExportProjectJson,
  onImportProjectJson,
  onOpenPresets,
  onOpenExport,
  saveFlash
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportProjectJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="top-header">
      <div className="brand-group">
        <img src="./icons/novincode-logo.svg" alt="NovinCode" className="brand-logo" />
        <div className="brand-title">
          <span className="brand-name">
            Novin<span>Code</span>
          </span>
          <span className="brand-badge">Local · Offline</span>
        </div>
      </div>

      <div className="header-center">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FolderOpen size={14} style={{ color: 'var(--beige)' }} />
          <select
            className="select"
            aria-label="Selector de proyectos"
            style={{ width: 175, height: 32 }}
            value={activeProjectId}
            onChange={(e) => onSelectProject(e.target.value)}
          >
            <option value="">Borrador actual</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-sm" onClick={onNewProject} title="Nuevo proyecto">
          <Plus size={14} /> Nuevo
        </button>

        <button
          className={`btn btn-sm ${saveFlash ? 'btn-active' : ''}`}
          onClick={onSaveProject}
          title="Guardar proyecto localmente"
        >
          <Save size={14} /> {saveFlash ? 'Guardado' : 'Guardar'}
        </button>

        {activeProjectId && (
          <button
            className="btn btn-sm btn-icon btn-danger"
            onClick={() => onDeleteProject(activeProjectId)}
            title="Eliminar proyecto seleccionado"
          >
            <Trash2 size={13} />
          </button>
        )}

        <button className="btn btn-sm" onClick={onOpenPresets} title="Explorar presets visuales">
          <Sparkles size={14} style={{ color: 'var(--beige)' }} /> Presets
        </button>

        <button
          className="btn btn-sm btn-icon"
          onClick={onExportProjectJson}
          title="Exportar proyecto como JSON"
        >
          <Download size={13} />
        </button>

        <button
          className="btn btn-sm btn-icon"
          onClick={() => fileInputRef.current?.click()}
          title="Importar proyecto desde JSON"
        >
          <Upload size={13} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      <div className="header-actions">
        <button className="btn btn-primary" onClick={onOpenExport}>
          <Layers size={15} /> Exportar Vídeo
        </button>
      </div>
    </header>
  );
}
