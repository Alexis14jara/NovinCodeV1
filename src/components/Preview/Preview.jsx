import React, { useEffect, useRef, useState } from 'react';
import { MonitorPlay, X } from 'lucide-react';
import { renderVideoFrame } from '../../engine/renderer.js';
import { sampleTimelineAt } from '../../engine/timeline.js';
import { Timeline } from '../Timeline/Timeline.jsx';

function LiveCanvas({ config, theme, tokenLines, timeline, currentTimeMs }) {
  const canvasRef = useRef(null);
  const { width, height } = config.video;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d', { alpha: false });
    const state = sampleTimelineAt(timeline, currentTimeMs);
    renderVideoFrame(ctx, {
      width,
      height,
      config,
      theme,
      tokenLines,
      state,
      timeMs: currentTimeMs,
      timeline
    });
  }, [width, height, config, theme, tokenLines, timeline, currentTimeMs]);

  return (
    <div
      className="preview-canvas-wrap"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <canvas ref={canvasRef} className="preview-canvas" />
    </div>
  );
}

export function Preview({
  className = '',
  config,
  theme,
  tokenLines,
  timeline,
  playback
}) {
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <section className={`pane pane-center ${className}`}>
      <div className="pane-header">
        <div className="pane-title">
          <MonitorPlay size={15} />
          <span>Previsualización en Tiempo Real</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="preview-meta-pill">
            <strong>
              {config.video.width}×{config.video.height}
            </strong>
          </span>
          <span className="preview-meta-pill">
            <strong>{config.video.fps}</strong> FPS
          </span>
          <span className="preview-meta-pill">
            <strong>{config.video.exportFormat.toUpperCase()}</strong>
          </span>
        </div>
      </div>

      <div className="preview-stage">
        <LiveCanvas
          config={config}
          theme={theme}
          tokenLines={tokenLines}
          timeline={timeline}
          currentTimeMs={playback.currentTimeMs}
        />
      </div>

      <Timeline
        currentTimeMs={playback.currentTimeMs}
        durationMs={timeline.durationMs}
        typingEndMs={timeline.typingEndMs}
        isPlaying={playback.isPlaying}
        isLooping={playback.isLooping}
        previewMuted={playback.previewMuted}
        onPlay={playback.play}
        onPause={playback.pause}
        onStop={playback.stop}
        onRestart={playback.restart}
        onSeek={playback.seek}
        onStepBy={playback.stepBy}
        onToggleLoop={() => playback.setIsLooping((v) => !v)}
        onToggleMute={() => playback.setPreviewMuted((v) => !v)}
        onOpenFullscreen={() => setFullscreen(true)}
      />

      {fullscreen && (
        <div className="fullscreen-modal">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="brand-title">
              <span className="brand-name">
                Novin<span>Code</span> · Pantalla Completa
              </span>
            </div>
            <button className="btn btn-sm" onClick={() => setFullscreen(false)}>
              <X size={15} /> Cerrar
            </button>
          </div>
          <div className="preview-stage" style={{ borderRadius: 12 }}>
            <LiveCanvas
              config={config}
              theme={theme}
              tokenLines={tokenLines}
              timeline={timeline}
              currentTimeMs={playback.currentTimeMs}
            />
          </div>
          <Timeline
            currentTimeMs={playback.currentTimeMs}
            durationMs={timeline.durationMs}
            typingEndMs={timeline.typingEndMs}
            isPlaying={playback.isPlaying}
            isLooping={playback.isLooping}
            previewMuted={playback.previewMuted}
            onPlay={playback.play}
            onPause={playback.pause}
            onStop={playback.stop}
            onRestart={playback.restart}
            onSeek={playback.seek}
            onStepBy={playback.stepBy}
            onToggleLoop={() => playback.setIsLooping((v) => !v)}
            onToggleMute={() => playback.setPreviewMuted((v) => !v)}
          />
        </div>
      )}
    </section>
  );
}
