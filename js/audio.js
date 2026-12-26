// The telegraph tone.
import { CFG } from './config.js';

export const Tone = {
  ctx: null, gain: null, active: 0,
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = CFG.TONE_HZ;
        this.gain = this.ctx.createGain();
        this.gain.gain.value = 0;
        osc.connect(this.gain).connect(this.ctx.destination);
        osc.start();
      }
      this.wake();
    } catch (e) { console.warn('Audio unavailable', e); }
  },
  // Phones can pause sound after a while without it (iPhone calls this 'interrupted')
  wake() { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); },
  ramp(on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? 0.35 : 0, t + 0.005); // 5 ms ramp, no clicks
  },
  start() { this.wake(); if (++this.active === 1) this.ramp(true); },
  stop() { this.active = Math.max(0, this.active - 1); if (this.active === 0) this.ramp(false); },
};
