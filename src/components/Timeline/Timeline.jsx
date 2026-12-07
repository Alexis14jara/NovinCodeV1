import React, { useRef } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX
} from 'lucide-react';

function formatMs(ms) {
  const totalSec = Math.max(0, ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
  return `${String(mins).padStart(2, '0')}:${secs}`;
}

export function Timeline({
  currentTimeMs,
  durationMs,
  typingEndMs,
  isPlaying,
  isLooping,
  previewMuted,
  onPlay,
  onPause,
  onStop,
  onRestart,
  onSeek,
  onStepBy,
  onToggleLoop,
  onToggleMute,
  onOpenFullscreen
}) {
  const trackRef = useRef(null);

  const progressPct = durationMs > 0 ? Math.min(100, Math.max(0, (currentTimeMs / durationMs) * 100)) : 0;
  const typingEndPct = durationMs > 0 ? Math.min(100, Math.max(0, (typingEndMs / durationMs) * 100)) : 100;

  const seekFromClientX = (clientX) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * durationMs);
  };

  const handlePointerDown = (e) => {
    seekFromClientX(e.clientX);
    const onMove = (moveEv) => seekFromClientX(moveEv.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="timeline-panel">
      <div className="timeline-track-wrap">
        <span className="timeline-time">{formatMs(currentTimeMs)}</span>
        <div
          ref={trackRef}
          className="timeline-scrubber"
          onPointerDown={handlePointerDown}
          role="slider"
          aria-label="Línea de tiempo del vídeo"
          aria-valuemin={0}
          aria-valuemax={Math.round(durationMs)}
          aria-valuenow={Math.round(currentTimeMs)}
        >
          <div className="timeline-rail">
            <div className="timeline-fill" style={{ width: `${progressPct}%` }} />
            <div
              className="timeline-typing-marker"
              style={{ left: `${typingEndPct}%` }}
              title="Fin de escritura"
            />
            <div className="timeline-thumb" style={{ left: `${progressPct}%` }} />
          </div>
        </div>
        <span className="timeline-time end">{formatMs(durationMs)}</span>
      </div>

      <div className="playback-controls">
        <div className="playback-group">
          <button
            className="btn btn-sm btn-icon"
            onClick={onRestart}
            title="Reproducir desde el principio"
          >
            <RotateCcw size={14} />
          </button>

          <button
            className="btn btn-sm btn-icon"
            onClick={() => onStepBy(-500)}
            title="Retroceder 0.5s"
          >
            <SkipBack size={14} />
          </button>

          <button
            className="btn btn-primary btn-sm"
            style={{ minWidth: 96 }}
            onClick={isPlaying ? onPause : onPlay}
          >
            {isPlaying ? (
              <>
                <Pause size={14} /> Pausar
              </>
            ) : (
              <>
                <Play size={14} /> Reproducir
              </>
            )}
          </button>

          <button className="btn btn-sm btn-icon" onClick={onStop} title="Detener">
            <Square size={13} />
          </button>

          <button
            className="btn btn-sm btn-icon"
            onClick={() => onStepBy(500)}
            title="Avanzar 0.5s"
          >
            <SkipForward size={14} />
          </button>
        </div>

        <div className="playback-group">
          <button
            className={`btn btn-sm ${isLooping ? 'btn-active' : ''}`}
            onClick={onToggleLoop}
            title="Reproducir en bucle"
          >
            <Repeat size={13} /> Bucle
          </button>

          <button
            className={`btn btn-sm btn-icon ${previewMuted ? 'btn-danger' : ''}`}
            onClick={onToggleMute}
            title={previewMuted ? 'Activar audio en vista previa' : 'Silenciar vista previa'}
          >
            {previewMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          {onOpenFullscreen && (
            <button
              className="btn btn-sm btn-icon"
              onClick={onOpenFullscreen}
              title="Vista previa en pantalla completa"
            >
              <Maximize2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
