import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  ShieldAlert,
  X
} from 'lucide-react';
import { checkExportCompatibility } from '../../export/compatibility.js';
import { runVideoExport } from '../../export/exportManager.js';

export function ExportPanel({ config, theme, tokenLines, timeline, onUpdateVideo, onClose }) {
  const [compat, setCompat] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | exporting | done | error | canceled
  const [progress, setProgress] = useState({ percent: 0, stage: '', etaSec: null });
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState('');
  const abortRef = useRef(null);

  useEffect(() => {
    let active = true;
    checkExportCompatibility(config, timeline).then((res) => {
      if (active) setCompat(res);
    });
    return () => {
      active = false;
    };
  }, [config, timeline]);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      abortRef.current?.abort();
    };
  }, [downloadUrl]);

  const startExport = async () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl('');
    }
    setResult(null);
    setErrorMsg('');
    setStatus('exporting');
    setProgress({ percent: 1, stage: 'Iniciando motor de renderizado...', etaSec: null });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const exported = await runVideoExport({
        config,
        theme,
        tokenLines,
        timeline,
        onProgress: (p) => setProgress(p),
        signal: controller.signal
      });
      const url = URL.createObjectURL(exported.blob);
      setDownloadUrl(url);
      setResult(exported);
      setStatus('done');
    } catch (err) {
      if (err?.name === 'AbortError') {
        setStatus('canceled');
      } else {
        setErrorMsg(err?.message || 'Error inesperado durante la exportación.');
        setStatus('error');
      }
    }
  };

  const cancelExport = () => {
    abortRef.current?.abort();
  };

  const triggerDownload = () => {
    if (!downloadUrl || !result) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = result.fileName;
    a.click();
  };

  const durationSec = (timeline.durationMs / 1000).toFixed(1);

  return (
    <div className="modal-backdrop" onClick={status === 'exporting' ? undefined : onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Film size={18} style={{ color: 'var(--beige)' }} />
            <span>Exportar Vídeo Localmente</span>
          </div>
          {status !== 'exporting' && (
            <button className="btn btn-sm btn-icon" onClick={onClose} aria-label="Cerrar">
              <X size={15} />
            </button>
          )}
        </div>

        {/* Summary & Quick format override */}
        <div className="section-card">
          <div className="field-row">
            <div className="field">
              <span className="field-label">Formato</span>
              <select
                className="select"
                disabled={status === 'exporting'}
                value={config.video.exportFormat}
                onChange={(e) => onUpdateVideo({ exportFormat: e.target.value })}
              >
                <option value="mp4">MP4 (H.264 + AAC · WebCodecs)</option>
                <option value="webm">WebM (VP9/VP8 + Opus)</option>
              </select>
            </div>
            <div className="field">
              <span className="field-label">Calidad</span>
              <select
                className="select"
                disabled={status === 'exporting'}
                value={config.video.quality}
                onChange={(e) => onUpdateVideo({ quality: e.target.value })}
              >
                <option value="draft">Borrador (Rápido)</option>
                <option value="medium">Media (Equilibrada)</option>
                <option value="high">Alta (Recomendada)</option>
                <option value="ultra">Ultra (Máxima nitidez)</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--text-secondary)',
              paddingTop: 4
            }}
          >
            <span>
              Resolución: <strong style={{ color: 'var(--white)' }}>{config.video.width}×{config.video.height}</strong>
            </span>
            <span>
              FPS: <strong style={{ color: 'var(--white)' }}>{config.video.fps}</strong>
            </span>
            <span>
              Duración: <strong style={{ color: 'var(--beige)' }}>{durationSec}s</strong>
            </span>
          </div>
        </div>

        {/* Compatibility checks */}
        {compat?.blockers?.map((msg, i) => (
          <div key={`b-${i}`} className="alert-box alert-error">
            <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{msg}</span>
          </div>
        ))}

        {compat?.warnings?.map((msg, i) => (
          <div key={`w-${i}`} className="alert-box alert-warning">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{msg}</span>
          </div>
        ))}

        {/* Progress state */}
        {status === 'exporting' && (
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--white)' }}>
                <Loader2 size={14} className="spin" />
                {progress.stage}
              </span>
              <strong style={{ color: 'var(--beige)' }}>{progress.percent}%</strong>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${progress.percent}%` }} />
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
              {progress.etaSec !== null && progress.etaSec !== undefined
                ? `Tiempo estimado restante: ~${Math.ceil(progress.etaSec)} s`
                : 'Calculando tiempo restante...'}
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="alert-box alert-error">
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {status === 'canceled' && (
          <div className="alert-box alert-warning">
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>Exportación cancelada por el usuario.</span>
          </div>
        )}

        {status === 'done' && result && (
          <div className="section-card" style={{ borderColor: 'rgba(127, 200, 169, 0.4)' }}>
            <div className="alert-box alert-success" style={{ padding: '8px 10px' }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>
                ¡Vídeo generado con éxito! ({(result.blob.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>
            <video
              src={downloadUrl}
              controls
              style={{ width: '100%', maxHeight: 240, borderRadius: 8, background: '#000' }}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          {status === 'exporting' ? (
            <button className="btn btn-danger" onClick={cancelExport}>
              Cancelar exportación
            </button>
          ) : (
            <>
              <button className="btn" onClick={onClose}>
                Cerrar
              </button>
              {status === 'done' && result ? (
                <button className="btn btn-primary" onClick={triggerDownload}>
                  <Download size={15} /> Descargar {result.extension.toUpperCase()}
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  disabled={compat && !compat.ok}
                  onClick={startExport}
                >
                  <Film size={15} /> Iniciar Exportación
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
