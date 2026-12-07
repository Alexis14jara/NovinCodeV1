import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioEngine } from '../engine/audio.js';

/**
 * Manages real-time playback, timeline scrubbing, loop mode, and synchronized Web Audio triggers.
 */
export function usePlayback(timeline, soundSettings) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [isLooping, setIsLooping] = useState(true);
  const [previewMuted, setPreviewMuted] = useState(false);

  const audioRef = useRef(null);
  const lastSoundIndexRef = useRef(-1);
  const timeRef = useRef(0);
  const rafRef = useRef(0);
  const lastWallRef = useRef(0);

  if (!audioRef.current) {
    audioRef.current = new AudioEngine();
  }

  // Preload audio buffers whenever profile changes
  useEffect(() => {
    if (soundSettings?.profile && soundSettings.profile !== 'none') {
      audioRef.current.prepare(soundSettings.profile).catch(() => {});
    }
  }, [soundSettings?.profile]);

  // Clamp currentTimeMs when timeline shrinks
  useEffect(() => {
    if (timeRef.current > timeline.durationMs) {
      timeRef.current = 0;
      setCurrentTimeMs(0);
      lastSoundIndexRef.current = -1;
    }
  }, [timeline.durationMs]);

  const syncSoundCursorToTime = useCallback(
    (ms) => {
      const events = timeline.soundEvents || [];
      let idx = -1;
      for (let i = 0; i < events.length; i++) {
        if (events[i].timeMs <= ms) idx = i;
        else break;
      }
      lastSoundIndexRef.current = idx;
      audioRef.current.resetRateLimit();
    },
    [timeline.soundEvents]
  );

  const play = useCallback(async () => {
    if (soundSettings?.profile && soundSettings.profile !== 'none' && !previewMuted) {
      await audioRef.current.prepare(soundSettings.profile).catch(() => {});
    }
    if (timeRef.current >= timeline.durationMs - 10) {
      timeRef.current = 0;
      setCurrentTimeMs(0);
      syncSoundCursorToTime(-1);
    } else {
      syncSoundCursorToTime(timeRef.current);
    }
    lastWallRef.current = performance.now();
    setIsPlaying(true);
  }, [timeline.durationMs, soundSettings?.profile, previewMuted, syncSoundCursorToTime]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const stop = useCallback(() => {
    setIsPlaying(false);
    timeRef.current = 0;
    setCurrentTimeMs(0);
    lastSoundIndexRef.current = -1;
    audioRef.current.resetRateLimit();
  }, []);

  const restart = useCallback(async () => {
    timeRef.current = 0;
    setCurrentTimeMs(0);
    lastSoundIndexRef.current = -1;
    audioRef.current.resetRateLimit();
    if (soundSettings?.profile && soundSettings.profile !== 'none' && !previewMuted) {
      await audioRef.current.prepare(soundSettings.profile).catch(() => {});
    }
    lastWallRef.current = performance.now();
    setIsPlaying(true);
  }, [soundSettings?.profile, previewMuted]);

  const seek = useCallback(
    (ms) => {
      const clamped = Math.max(0, Math.min(timeline.durationMs, ms));
      timeRef.current = clamped;
      setCurrentTimeMs(clamped);
      syncSoundCursorToTime(clamped);
    },
    [timeline.durationMs, syncSoundCursorToTime]
  );

  const stepBy = useCallback(
    (deltaMs) => {
      setIsPlaying(false);
      seek(timeRef.current + deltaMs);
    },
    [seek]
  );

  const reloadSound = useCallback(
    async (profileId) => {
      audioRef.current.invalidate();
      if (profileId && profileId !== 'none') {
        await audioRef.current.prepare(profileId, true).catch(() => {});
      }
    },
    []
  );

  const testSound = useCallback(
    async (profileOverride) => {
      const targetProfile = profileOverride || soundSettings?.profile;
      if (!soundSettings || !targetProfile || targetProfile === 'none') return;
      const effectiveSettings =
        profileOverride && profileOverride !== soundSettings.profile
          ? { ...soundSettings, profile: profileOverride }
          : soundSettings;
      await audioRef.current.prepare(targetProfile, true).catch(() => {});
      audioRef.current.triggerSound(
        { kind: 'key', variant: 0, seed: 0.5 },
        effectiveSettings,
        0,
        { ignoreRateLimit: true }
      );
    },
    [soundSettings]
  );

  useEffect(() => {
    if (!isPlaying) return;

    const tick = (now) => {
      const dt = Math.min(100, Math.max(0, now - lastWallRef.current));
      lastWallRef.current = now;

      let nextTime = timeRef.current + dt;
      const events = timeline.soundEvents || [];

      if (nextTime >= timeline.durationMs) {
        // Flush any remaining sound events up to duration
        if (!previewMuted) {
          for (let i = lastSoundIndexRef.current + 1; i < events.length; i++) {
            if (events[i].timeMs <= timeline.durationMs) {
              audioRef.current.triggerSound(events[i], soundSettings, events[i].timeMs);
              lastSoundIndexRef.current = i;
            }
          }
        }
        if (isLooping) {
          nextTime = 0;
          lastSoundIndexRef.current = -1;
          audioRef.current.resetRateLimit();
        } else {
          timeRef.current = timeline.durationMs;
          setCurrentTimeMs(timeline.durationMs);
          setIsPlaying(false);
          return;
        }
      } else if (!previewMuted) {
        for (let i = lastSoundIndexRef.current + 1; i < events.length; i++) {
          if (events[i].timeMs <= nextTime) {
            audioRef.current.triggerSound(events[i], soundSettings, events[i].timeMs);
            lastSoundIndexRef.current = i;
          } else {
            break;
          }
        }
      }

      timeRef.current = nextTime;
      setCurrentTimeMs(nextTime);
      rafRef.current = requestAnimationFrame(tick);
    };

    lastWallRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, isLooping, previewMuted, timeline.durationMs, timeline.soundEvents, soundSettings]);

  return {
    isPlaying,
    currentTimeMs,
    isLooping,
    setIsLooping,
    previewMuted,
    setPreviewMuted,
    play,
    pause,
    stop,
    restart,
    seek,
    stepBy,
    testSound,
    reloadSound
  };
}
