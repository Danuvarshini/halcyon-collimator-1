// Lightweight procedural Web Audio engine for Halcyon Collimator.
// Zero external assets required; unlocks automatically on first user gesture.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambienceEnabled = true;
    this.ambienceGain = null;
    this.ambienceStarted = false;
  }

  setAmbienceEnabled(enabled) {
    this.ambienceEnabled = enabled;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(enabled ? 0.08 : 0.0, this.ctx.currentTime, 0.08);
    }
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ambienceStarted && this.ctx) {
      this.startWaterAmbience();
    }
  }

  startWaterAmbience() {
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;

    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.18;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = this.ctx.createGain();
    gain.gain.value = this.ambienceEnabled ? 0.08 : 0.0;
    this.ambienceGain = gain;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playTone(freq, duration, type = 'sine', volume = 0.06, slideTo = null) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.unlock();
    this.playTone(520, 0.09, 'sine', 0.045, 660);
  }

  playRotate() {
    this.unlock();
    this.playTone(300, 0.06, 'triangle', 0.03, 340);
  }

  playPulse() {
    this.unlock();
    this.playTone(220, 0.22, 'sine', 0.05, 440);
  }

  playSuccess(combo = 1) {
    this.unlock();
    const base = 440 + Math.min(combo, 6) * 55;
    this.playTone(base, 0.16, 'sine', 0.06, base * 1.25);
    setTimeout(() => this.playTone(base * 1.5, 0.22, 'sine', 0.05), 70);
  }
}
