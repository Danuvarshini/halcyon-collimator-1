import { VIRTUAL_WIDTH, VIRTUAL_HEIGHT } from './config.js';
import { CoveEnvironment } from './environment.js';

export class Game {
  constructor(canvas, hud) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hud = hud;

    this.environment = new CoveEnvironment();

    this.running = false;
    this.paused = false;
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.pulseIntensity = 0;
    this.rafId = null;

    this.viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };

    this.handleResize = this.handleResize.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.loop = this.loop.bind(this);
  }

  start() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);

    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }

  handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    // Cover-style scaling keeps the full sheltered cove visible and responsive
    const scaleX = width / VIRTUAL_WIDTH;
    const scaleY = height / VIRTUAL_HEIGHT;
    const scale = Math.max(scaleX, scaleY);

    this.viewport = {
      width,
      height,
      dpr,
      scale,
      offsetX: (width - VIRTUAL_WIDTH * scale) * 0.5,
      offsetY: (height - VIRTUAL_HEIGHT * scale) * 0.5,
    };
  }

  handleKeyDown(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerPulse();
    } else if (e.key.toLowerCase() === 'p') {
      this.togglePause();
    }
  }

  handlePointerDown() {
    if (!this.paused) {
      this.triggerPulse();
    }
  }

  triggerPulse() {
    this.pulseIntensity = 1.0;
  }

  togglePause() {
    this.paused = !this.paused;
    if (this.hud.state) {
      this.hud.state.textContent = this.paused ? 'PAUSED' : 'ACTIVE';
      this.hud.state.classList.toggle('paused', this.paused);
    }
  }

  loop(now) {
    if (!this.running) return;

    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05); // clamp dt for tab switches

    if (!this.paused) {
      this.update(dt);
    }
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.elapsedTime += dt;
    this.pulseIntensity = Math.max(0, this.pulseIntensity - dt * 1.45);
    this.environment.update(dt, this.elapsedTime);

    // Slow oscillating tide cycle (0..1)
    const tideLevel = 0.5 + 0.5 * Math.sin(this.elapsedTime * 0.22 - Math.PI / 2);
    if (this.hud.tide) {
      this.hud.tide.textContent = tideLevel < 0.35 ? 'LOW' : tideLevel < 0.72 ? 'MID' : 'HIGH';
    }
    if (this.hud.beam) {
      const coherence = Math.min(100, Math.round(96 + Math.sin(this.elapsedTime * 1.8) * 2 + this.pulseIntensity * 4));
      this.hud.beam.textContent = `${coherence}%`;
    }
  }

  render() {
    const { ctx, viewport } = this;
    const tideLevel = 0.5 + 0.5 * Math.sin(this.elapsedTime * 0.22 - Math.PI / 2);

    ctx.save();
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    ctx.clearRect(0, 0, viewport.width, viewport.height);

    // Transform into virtual 1600x900 cove coordinate space
    ctx.translate(viewport.offsetX, viewport.offsetY);
    ctx.scale(viewport.scale, viewport.scale);

    this.environment.draw(ctx, this.elapsedTime, tideLevel, this.pulseIntensity);
    ctx.restore();
  }
}
