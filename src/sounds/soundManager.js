import { EFFECT_SOUNDS, getSoundProfile } from './soundPresets.js';

/**
 * Loads and caches decoded AudioBuffers for all local WAV assets.
 * Works identically for live AudioContext preview and OfflineAudioContext export.
 */
class SoundManager {
  constructor() {
    this.rawCache = new Map();
    this.decodedCache = new WeakMap();
  }

  async fetchArrayBuffer(url) {
    if (this.rawCache.has(url)) {
      return this.rawCache.get(url);
    }
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`No se pudo cargar el audio local: ${url}`);
    }
    const buf = await res.arrayBuffer();
    this.rawCache.set(url, buf);
    return buf;
  }

  async decodeForContext(audioCtx, url) {
    if (!url) return null;
    let ctxMap = this.decodedCache.get(audioCtx);
    if (!ctxMap) {
      ctxMap = new Map();
      this.decodedCache.set(audioCtx, ctxMap);
    }
    if (ctxMap.has(url)) {
      return ctxMap.get(url);
    }
    try {
      const raw = await this.fetchArrayBuffer(url);
      const decoded = await audioCtx.decodeAudioData(raw.slice(0));
      ctxMap.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  async preloadProfile(audioCtx, profileId) {
    const profile = getSoundProfile(profileId);
    if (!profile || profile.id === 'none') {
      return { keys: [], enter: null, space: null, backspace: null, finish: null };
    }

    const [keys, enter, space, backspace, finish] = await Promise.all([
      Promise.all(profile.keys.map((u) => this.decodeForContext(audioCtx, u))),
      this.decodeForContext(audioCtx, profile.enter),
      this.decodeForContext(audioCtx, profile.space),
      this.decodeForContext(audioCtx, EFFECT_SOUNDS.backspace),
      this.decodeForContext(audioCtx, EFFECT_SOUNDS.finish)
    ]);

    return {
      keys: keys.filter(Boolean),
      enter,
      space,
      backspace,
      finish
    };
  }
}

export const soundManager = new SoundManager();
