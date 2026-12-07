import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { DEFAULT_PRESETS } from '../../presets/defaultPresets.js';

export function PresetSelector({ activePresetId, onSelectPreset, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Sparkles size={18} style={{ color: 'var(--beige)' }} />
            <span>Presets Visuales de NovinCode</span>
          </div>
          <button className="btn btn-sm btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={15} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
          Elige un punto de partida profesional. Puedes modificar libremente cualquier ajuste
          después sin alterar el preset original.
        </p>

        <div className="pill-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {DEFAULT_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                className={`choice-pill ${isActive ? 'active' : ''}`}
                style={{
                  padding: '12px 13px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <strong style={{ fontSize: 13.5, color: 'var(--white)' }}>{preset.name}</strong>
                  <span className="brand-badge">{isActive ? <Check size={11} /> : preset.badge}</span>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
