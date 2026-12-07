import { soundManager } from '../sounds/soundManager.js';

/**
 * Schedules and plays synchronized keyboard sound effects with strict
 * rate limiting and polyphony capping so high-speed typing stays crisp.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.buffers = null;
    this.loadedProfileId = null;
    this.lastTriggerMs = -Infinity;
    this.activeVoices = 0;
    this.maxVoices = 12;
  }

  async ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  async prepare(profileId, force = false) {
    if (profileId === 'none') {
      this.loadedProfileId = 'none';
      this.buffers = null;
      return;
    }
    const ctx = await this.ensureContext();
    if (!force && this.loadedProfileId === profileId && this.buffers) return;
    this.buffers = await soundManager.preloadProfile(ctx, profileId);
    this.loadedProfileId = profileId;
  }

  invalidate() {
    this.loadedProfileId = null;
    this.buffers = null;
  }

  resetRateLimit() {
    this.lastTriggerMs = -Infinity;
  }

  triggerSound(soundEvent, soundSettings, timelineTimeMs, { ignoreRateLimit = false } = {}) {
    if (!soundSettings || soundSettings.profile === 'none' || soundSettings.volume <= 0) return;
    if (!this.buffers || this.loadedProfileId !== soundSettings.profile) return;
    if (this.activeVoices >= this.maxVoices) return;

    const minGap = Math.max(12, soundSettings.rateLimitMs ?? 30);
    const isCritical =
      ignoreRateLimit ||
      soundEvent.kind === 'enter' ||
      soundEvent.kind === 'finish' ||
      soundEvent.kind === 'backspace';
    if (!isCritical && timelineTimeMs - this.lastTriggerMs < minGap) {
      return;
    }

    let buffer = null;
    let gainScale = soundSettings.volume;

    if (soundEvent.kind === 'enter') {
      if (!soundSettings.enableEnterSound) return;
      buffer = this.buffers.enter || this.buffers.keys[0];
      gainScale *= soundSettings.enterVolume ?? 0.85;
    } else if (soundEvent.kind === 'backspace') {
      if (!soundSettings.enableBackspaceSound) return;
      buffer = this.buffers.backspace || this.buffers.keys[0];
      gainScale *= soundSettings.backspaceVolume ?? 0.65;
    } else if (soundEvent.kind === 'finish') {
      if (!soundSettings.enableFinishSound) return;
      buffer = this.buffers.finish;
      gainScale *= soundSettings.finishVolume ?? 0.6;
    } else if (soundEvent.kind === 'space') {
      buffer = this.buffers.space || this.buffers.keys[0];
      gainScale *= 0.85;
    } else if (this.buffers.keys.length > 0) {
      const idx = soundEvent.variant % this.buffers.keys.length;
      buffer = this.buffers.keys[idx];
    }

    if (!buffer) return;
    if (!isCritical) {
      this.lastTriggerMs = timelineTimeMs;
    }

    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const variation = soundSettings.pitchVariation ?? 0.12;
    const pitchJitter = 1 + ((soundEvent.seed - 0.5) * 2 * variation);
    source.playbackRate.value = Math.max(0.65, Math.min(1.45, pitchJitter));

    const gainNode = ctx.createGain();
    const intensity = soundSettings.intensity ?? 0.85;
    const velocity = 0.78 + soundEvent.seed * 0.28;
    gainNode.gain.value = Math.max(0, Math.min(1.5, gainScale * intensity * velocity));

    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    this.activeVoices += 1;
    source.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    const offsetSec = Math.max(0, (soundSettings.syncOffsetMs || 0) / 1000);
    source.start(ctx.currentTime + offsetSec);
  }
}

/**
 * Renders the complete soundtrack for video export into an AudioBuffer
 * using OfflineAudioContext so video & audio stay sample-accurate.
 */
export async function renderOfflineAudioTrack(timeline, soundSettings, durationSec, sampleRate = 48000) {
  const totalSamples = Math.max(1, Math.ceil(durationSec * sampleRate));
  const offlineCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

  if (!soundSettings || soundSettings.profile === 'none' || soundSettings.volume <= 0) {
    return offlineCtx.startRendering();
  }

  const buffers = await soundManager.preloadProfile(offlineCtx, soundSettings.profile);
  const minGapMs = Math.max(12, soundSettings.rateLimitMs ?? 30);
  let lastTriggerMs = -Infinity;

  for (const ev of timeline.soundEvents) {
    const isCritical = ev.kind === 'enter' || ev.kind === 'finish' || ev.kind === 'backspace';
    if (!isCritical && ev.timeMs - lastTriggerMs < minGapMs) {
      continue;
    }

    let buffer = null;
    let gainScale = soundSettings.volume;

    if (ev.kind === 'enter') {
      if (!soundSettings.enableEnterSound) continue;
      buffer = buffers.enter || buffers.keys[0];
      gainScale *= soundSettings.enterVolume ?? 0.85;
    } else if (ev.kind === 'backspace') {
      if (!soundSettings.enableBackspaceSound) continue;
      buffer = buffers.backspace || buffers.keys[0];
      gainScale *= soundSettings.backspaceVolume ?? 0.65;
    } else if (ev.kind === 'finish') {
      if (!soundSettings.enableFinishSound) continue;
      buffer = buffers.finish;
      gainScale *= soundSettings.finishVolume ?? 0.6;
    } else if (ev.kind === 'space') {
      buffer = buffers.space || buffers.keys[0];
      gainScale *= 0.85;
    } else if (buffers.keys.length > 0) {
      buffer = buffers.keys[ev.variant % buffers.keys.length];
    }

    if (!buffer) continue;
    if (!isCritical) {
      lastTriggerMs = ev.timeMs;
    }

    const startSec = Math.max(0, (ev.timeMs + (soundSettings.syncOffsetMs || 0)) / 1000);
    if (startSec >= durationSec) continue;

    const source = offlineCtx.createBufferSource();
    source.buffer = buffer;
    const variation = soundSettings.pitchVariation ?? 0.12;
    source.playbackRate.value = Math.max(0.65, Math.min(1.45, 1 + (ev.seed - 0.5) * 2 * variation));

    const gainNode = offlineCtx.createGain();
    const intensity = soundSettings.intensity ?? 0.85;
    const velocity = 0.78 + ev.seed * 0.28;
    gainNode.gain.value = Math.max(0, Math.min(1.5, gainScale * intensity * velocity));

    source.connect(gainNode);
    gainNode.connect(offlineCtx.destination);
    source.start(startSec);
  }

  return offlineCtx.startRendering();
}
