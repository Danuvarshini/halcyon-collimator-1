import { getLevelLayout, VIRTUAL_WIDTH, VIRTUAL_HEIGHT } from './config.js';
import { CoveEnvironment } from './environment.js';
import { SoundEngine } from './audio.js';

const DEFAULT_ROUTES = [
  ['emitter', 'relayA'],
  ['relayA', 'relayB'],
  ['relayB', 'collector'],
];

const SELECTABLE_ORDER = ['emitter', 'relayA', 'relayB', 'collector'];
const ROUND_DURATION = 45;

export class Game {
  constructor(canvas, hud) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hud = hud;

    this.environment = new CoveEnvironment();
    this.sound = new SoundEngine();

    this.running = false;
    this.started = false;
    this.paused = false;
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.timeRemaining = ROUND_DURATION;
    this.combo = 0;
    this.maxCombo = 0;
    this.successfulPasses = 0;
    this.score = 0;
    this.highScore = Number(localStorage.getItem('hc_high_score') || 0);
    this.level = 1;
    this.unlockedLevel = 1;
    this.completedLevels = { 1: false, 2: false };
    this.roundStatus = 'active'; // 'active' | 'complete' | 'expired'
    this.pulseIntensity = 0;
    this.rafId = null;

    this.units = [
      { id: 'emitter', label: 'EMITTER', radius: 54, adjustable: true, angle: 0, width: 0.7 },
      { id: 'relayA', label: 'NODE A', radius: 36, adjustable: true, angle: -0.28, width: 1.4 },
      { id: 'relayB', label: 'NODE B', radius: 36, adjustable: true, angle: 0.28, width: 1.4 },
      { id: 'collector', label: 'COLLECTOR', radius: 52, adjustable: false, angle: 0, width: 1.0 },
    ];
    this.selectedId = 'relayA';
    this.hoveredId = null;
    this.draggingFrom = null;
    this.pointer = null;
    this.routes = DEFAULT_ROUTES.map(([a, b]) => [a, b]);
    this.ripples = [];
    this.floatingTexts = [];
    this.eddies = [
      { x: 520, y: 450, r: 30, baseX: 520, baseY: 455, ampX: 34, ampY: 110, speed: 0.58, phase: 0.0 },
      { x: 890, y: 520, r: 34, baseX: 890, baseY: 515, ampX: 40, ampY: 120, speed: 0.48, phase: 2.1 },
      { x: 1190, y: 515, r: 28, baseX: 1190, baseY: 520, ampX: 28, ampY: 95, speed: 0.64, phase: 4.2 },
    ];
    this.apertureHits = {};
    this.apertureCooldown = {};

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
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleWheel = this.handleWheel.bind(this);
    this.loop = this.loop.bind(this);
  }

  start() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });

    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
  }

  handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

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

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.viewport.offsetX) / this.viewport.scale;
    const y = (clientY - rect.top - this.viewport.offsetY) / this.viewport.scale;
    return { x, y };
  }

  getLayout() {
    return getLevelLayout(this.level);
  }

  findUnitAt(wx, wy) {
    const { nodes } = this.getLayout();
    for (const unit of this.units) {
      const pos = nodes[unit.id];
      const dx = wx - pos.x;
      const dy = wy - pos.y;
      if (dx * dx + dy * dy <= (unit.radius + 14) * (unit.radius + 14)) {
        return unit;
      }
    }
    return null;
  }

  spawnRipple(x, y, color = 'rgba(120, 250, 255, ALPHA)') {
    this.ripples.push({ x, y, t: 0, color });
  }

  selectUnit(id) {
    this.selectedId = id;
    this.sound.playSelect();
    const pos = this.getLayout().nodes[id];
    if (pos) this.spawnRipple(pos.x, pos.y, 'rgba(127, 248, 255, ALPHA)');
  }

  rotateSelected(deltaRad) {
    const unit = this.units.find((u) => u.id === this.selectedId);
    if (!unit || !unit.adjustable) return;
    unit.angle = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, unit.angle + deltaRad));
    this.sound.playRotate();
    const pos = this.getLayout().nodes[unit.id];
    if (pos) this.spawnRipple(pos.x, pos.y, 'rgba(255, 224, 140, ALPHA)');
  }

  adjustSelectedWidth(delta) {
    const unit = this.units.find((u) => u.id === this.selectedId);
    if (!unit || !unit.adjustable) return;
    unit.width = Math.max(0.4, Math.min(2.4, +(unit.width + delta).toFixed(2)));
    const pos = this.getLayout().nodes[unit.id];
    if (pos) this.spawnRipple(pos.x, pos.y, 'rgba(112, 250, 240, ALPHA)');
  }

  routeBetween(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    if (fromId === 'collector') return;

    const existing = this.routes.findIndex(([a]) => a === fromId);
    if (existing >= 0) {
      this.routes[existing] = [fromId, toId];
    } else {
      this.routes.push([fromId, toId]);
    }
    const pos = this.getLayout().nodes[toId];
    if (pos) this.spawnRipple(pos.x, pos.y, 'rgba(255, 214, 118, ALPHA)');
    this.triggerPulse();
  }

  resetRoutesAndAngles() {
    this.routes = DEFAULT_ROUTES.map(([a, b]) => [a, b]);
    for (const unit of this.units) {
      if (unit.id === 'relayA') {
        unit.angle = -0.28;
        unit.width = 1.4;
      } else if (unit.id === 'relayB') {
        unit.angle = 0.28;
        unit.width = 1.4;
      } else {
        unit.angle = 0;
        unit.width = unit.id === 'emitter' ? 0.7 : 1.0;
      }
    }
    this.timeRemaining = ROUND_DURATION;
    this.combo = 0;
    this.maxCombo = 0;
    this.successfulPasses = 0;
    this.score = 0;
    this.highScore = Number(localStorage.getItem('hc_high_score') || 0);
    this.level = 1;
    this.floatingTexts = [];
    this.roundStatus = 'active';
    if (this.hud.completeOverlay) this.hud.completeOverlay.classList.remove('visible');
    if (this.hud.gameOverOverlay) this.hud.gameOverOverlay.classList.remove('visible');
    this.triggerPulse();
  }

  restartCurrentLevel() {
    this.routes = DEFAULT_ROUTES.map(([a, b]) => [a, b]);
    const tilt = Math.min(0.62, 0.28 + (this.level - 1) * 0.14);
    const width = this.level >= 2 ? 1.6 : 1.4;
    for (const unit of this.units) {
      if (unit.id === 'relayA') {
        unit.angle = -tilt;
        unit.width = width;
      } else if (unit.id === 'relayB') {
        unit.angle = tilt;
        unit.width = width;
      } else {
        unit.angle = 0;
        unit.width = unit.id === 'emitter' ? 0.7 : 1.0;
      }
    }
    this.timeRemaining = Math.max(30, ROUND_DURATION - (this.level - 1) * 5);
    this.combo = 0;
    this.apertureHits = {};
    this.apertureCooldown = {};
    this.floatingTexts = [];
    this.roundStatus = 'active';
    if (this.hud.completeOverlay) this.hud.completeOverlay.classList.remove('visible');
    if (this.hud.gameOverOverlay) this.hud.gameOverOverlay.classList.remove('visible');
    this.triggerPulse();
  }

  nextLevel() {
    this.level += 1;
    this.routes = DEFAULT_ROUTES.map(([a, b]) => [a, b]);
    const tilt = Math.min(0.62, 0.28 + (this.level - 1) * 0.14);
    for (const unit of this.units) {
      if (unit.id === 'relayA') {
        unit.angle = -tilt;
        unit.width = 1.6;
      } else if (unit.id === 'relayB') {
        unit.angle = tilt;
        unit.width = 1.6;
      } else {
        unit.angle = 0;
        unit.width = unit.id === 'emitter' ? 0.7 : 1.0;
      }
    }
    this.timeRemaining = Math.max(30, ROUND_DURATION - (this.level - 1) * 5);
    this.apertureHits = {};
    this.apertureCooldown = {};
    this.floatingTexts = [];
    this.roundStatus = 'active';
    if (this.hud.completeOverlay) this.hud.completeOverlay.classList.remove('visible');
    this.triggerPulse();
  }

  // Shortest distance from point P to segment AB for beam-vs-machinery collision
  pointToSegmentDistance(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  computeBeamPhysics() {
    const { nodes, apertures } = this.getLayout();
    const unitMap = {};
    for (const u of this.units) unitMap[u.id] = u;

    const hits = [];
    let focusSum = 0;
    let segCount = 0;
    let alignedCount = 0;

    // Active moon-tide eddies on Level 2+
    const activeEddies = this.level >= 2 ? this.eddies : [];
    const blockedSegments = {};

    for (const [fromId, toId] of this.routes) {
      const a = nodes[fromId];
      const b = nodes[toId];
      const fromUnit = unitMap[fromId];
      if (!a || !b || !fromUnit) continue;

      // Check if any moving moon-tide eddy temporarily blocks this beam route
      let isBlocked = false;
      for (const eddy of activeEddies) {
        const eddyDist = this.pointToSegmentDistance(eddy.x, eddy.y, a.x, a.y, b.x, b.y);
        if (eddyDist <= eddy.r + 6) {
          isBlocked = true;
          break;
        }
      }
      blockedSegments[`${fromId}->${toId}`] = isBlocked;

      // Alignment factor: tighter tolerance on Level 2+ for strategic precision
      const tol = this.level >= 2 ? 0.11 : 0.14;
      const alignment = Math.max(0, 1 - Math.abs(fromUnit.angle) / (Math.PI * 0.5));
      const isParallelAligned = !isBlocked && Math.abs(fromUnit.angle) <= tol;
      if (isParallelAligned) alignedCount += 1;
      focusSum += alignment;
      segCount += 1;

      // Detect collision with every machinery node along the beam segment
      for (const target of this.units) {
        if (target.id === fromId) continue;
        const pos = nodes[target.id];
        if (!pos) continue;
        const dist = this.pointToSegmentDistance(pos.x, pos.y, a.x, a.y, b.x, b.y);
        if (dist <= target.radius + 6) {
          hits.push({
            id: target.id,
            x: pos.x,
            y: pos.y,
            aligned: isParallelAligned,
            isCollector: target.id === 'collector',
          });
        }
      }
    }

    const focusFactor = segCount > 0 ? focusSum / segCount : 0;
    const allAligned = segCount > 0 && alignedCount === segCount;

    // Detect clean parallel-ray passes through target apertures
    const activeApertures = {};
    for (const ap of apertures) {
      let passed = false;
      for (const [fromId, toId] of this.routes) {
        const a = nodes[fromId];
        const b = nodes[toId];
        const fromUnit = unitMap[fromId];
        if (!a || !b || !fromUnit) continue;
        const tol = this.level >= 2 ? 0.11 : 0.14;
        const isParallelAligned =
          !blockedSegments[`${fromId}->${toId}`] && Math.abs(fromUnit.angle) <= tol;
        if (!isParallelAligned) continue;
        const dist = this.pointToSegmentDistance(ap.x, ap.y, a.x, a.y, b.x, b.y);
        if (dist <= ap.r + 8) {
          passed = true;
          break;
        }
      }
      activeApertures[ap.id] = passed;
      if (passed && !this.apertureHits[ap.id] && (this.apertureCooldown[ap.id] || 0) <= 0) {
        this.combo += 1;
        this.successfulPasses += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 100 * this.combo;
        if (this.score > this.highScore) {
          this.highScore = this.score;
          localStorage.setItem('hc_high_score', String(this.highScore));
        }
        const bonus = 2 + Math.min(this.combo, 3);
        this.timeRemaining = Math.min(99, this.timeRemaining + bonus);
        this.sound.playSuccess(this.combo);
        this.spawnRipple(ap.x, ap.y, 'rgba(77, 255, 158, ALPHA)');
        this.floatingTexts.push({
          x: ap.x,
          y: ap.y - 28,
          text: `+${bonus}s · ${this.combo}x`,
          t: 0,
        });
        this.apertureCooldown[ap.id] = 0.8;
      }
      this.apertureHits[ap.id] = passed;
    }

    return { focusFactor, hits, alignedCount, allAligned, activeApertures, blockedSegments };
  }

  handlePointerMove(e) {
    const pt = this.screenToWorld(e.clientX, e.clientY);
    this.pointer = pt;
    const hit = this.findUnitAt(pt.x, pt.y);
    this.hoveredId = hit ? hit.id : null;
    this.canvas.style.cursor = hit ? 'pointer' : this.draggingFrom ? 'grabbing' : 'crosshair';
  }

  handlePointerDown(e) {
    if (this.paused) return;
    const pt = this.screenToWorld(e.clientX, e.clientY);
    this.pointer = pt;
    const hit = this.findUnitAt(pt.x, pt.y);

    if (hit) {
      if (e.shiftKey && this.selectedId && this.selectedId !== hit.id) {
        this.routeBetween(this.selectedId, hit.id);
      } else {
        this.selectUnit(hit.id);
        if (hit.adjustable) this.draggingFrom = hit.id;
      }
    } else {
      this.spawnRipple(pt.x, pt.y, 'rgba(94, 242, 255, ALPHA)');
      this.triggerPulse();
    }
  }

  handlePointerUp(e) {
    if (!this.draggingFrom) return;
    const pt = this.screenToWorld(e.clientX, e.clientY);
    const hit = this.findUnitAt(pt.x, pt.y);
    if (hit && hit.id !== this.draggingFrom) {
      this.routeBetween(this.draggingFrom, hit.id);
      this.selectedId = hit.id;
    }
    this.draggingFrom = null;
  }

  handleWheel(e) {
    if (this.paused) return;
    e.preventDefault();
    const step = e.deltaY > 0 ? 0.12 : -0.12;
    this.rotateSelected(step);
  }

  handleKeyDown(e) {
    const key = e.key.toLowerCase();
    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerPulse();
    } else if (key === 'p') {
      this.togglePause();
    } else if (key === 'tab') {
      e.preventDefault();
      const idx = SELECTABLE_ORDER.indexOf(this.selectedId);
      const next = SELECTABLE_ORDER[(idx + 1) % SELECTABLE_ORDER.length];
      this.selectUnit(next);
    } else if (key === '1') {
      this.selectUnit('emitter');
    } else if (key === '2') {
      this.selectUnit('relayA');
    } else if (key === '3') {
      this.selectUnit('relayB');
    } else if (key === '4') {
      this.selectUnit('collector');
    } else if (key === 'q' || key === 'arrowleft') {
      this.rotateSelected(-0.14);
    } else if (key === 'e' || key === 'arrowright') {
      this.rotateSelected(0.14);
    } else if (key === 'w' || key === 'arrowup') {
      e.preventDefault();
      this.adjustSelectedWidth(0.2);
    } else if (key === 's' || key === 'arrowdown') {
      e.preventDefault();
      this.adjustSelectedWidth(-0.2);
    } else if (key === 'r') {
      this.resetRoutesAndAngles();
    }
  }

  triggerPulse() {
    this.sound.playPulse();
    this.pulseIntensity = 1.0;
  }

  startFromMenu() {
    this.startLevel(1);
  }

  startLevel(levelNum) {
    this.started = true;
    this.paused = false;
    this.level = levelNum;
    this.sound.unlock();
    if (this.hud.startOverlay) this.hud.startOverlay.classList.remove('visible');
    if (this.hud.levelSelectOverlay) this.hud.levelSelectOverlay.classList.remove('visible');
    if (this.hud.pauseOverlay) this.hud.pauseOverlay.classList.remove('visible');
    this.restartCurrentLevel();
  }

  refreshLevelSelectUI() {
    if (this.hud.level1Status) {
      this.hud.level1Status.textContent = this.completedLevels[1] ? 'COMPLETED' : 'READY';
      this.hud.level1Status.classList.toggle('level-status-done', this.completedLevels[1]);
    }
    if (this.hud.level2Btn && this.hud.level2Status) {
      const unlocked = this.unlockedLevel >= 2;
      this.hud.level2Btn.disabled = !unlocked;
      this.hud.level2Status.textContent = this.completedLevels[2]
        ? 'COMPLETED'
        : unlocked
          ? 'READY'
          : 'LOCKED';
      this.hud.level2Status.classList.toggle('level-status-locked', !unlocked);
      this.hud.level2Status.classList.toggle('level-status-done', this.completedLevels[2]);
    }
  }

  returnToMenu() {
    this.started = false;
    this.paused = false;
    if (this.hud.pauseOverlay) this.hud.pauseOverlay.classList.remove('visible');
    if (this.hud.completeOverlay) this.hud.completeOverlay.classList.remove('visible');
    if (this.hud.gameOverOverlay) this.hud.gameOverOverlay.classList.remove('visible');
    if (this.hud.startOverlay) this.hud.startOverlay.classList.add('visible');
  }

  togglePause() {
    if (!this.started) return;
    this.paused = !this.paused;
    if (this.hud.pauseOverlay) {
      this.hud.pauseOverlay.classList.toggle('visible', this.paused);
    }
    if (this.hud.state) {
      this.hud.state.textContent = this.paused ? 'PAUSED' : 'ACTIVE';
      this.hud.state.classList.toggle('paused', this.paused);
    }
  }

  loop(now) {
    if (!this.running) return;

    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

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

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].t += dt * 1.9;
      if (this.ripples[i].t >= 1) this.ripples.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].t += dt * 0.9;
      this.floatingTexts[i].y -= dt * 36;
      if (this.floatingTexts[i].t >= 1) this.floatingTexts.splice(i, 1);
    }

    if (this.level >= 2) {
      for (const eddy of this.eddies) {
        eddy.x = eddy.baseX + Math.sin(this.elapsedTime * eddy.speed * 0.7 + eddy.phase) * eddy.ampX;
        eddy.y = eddy.baseY + Math.cos(this.elapsedTime * eddy.speed + eddy.phase) * eddy.ampY;
      }
    }

    for (const key of Object.keys(this.apertureCooldown)) {
      if (this.apertureCooldown[key] > 0) {
        this.apertureCooldown[key] = Math.max(0, this.apertureCooldown[key] - dt);
      }
    }

    if (this.started && this.roundStatus === 'active') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.roundStatus = 'expired';
        if (this.hud.overLevel) this.hud.overLevel.textContent = `${this.level}`;
        if (this.hud.overScore) this.hud.overScore.textContent = `${this.score}`;
        if (this.hud.overCombo) this.hud.overCombo.textContent = `${this.maxCombo}x`;
        if (this.hud.gameOverOverlay) this.hud.gameOverOverlay.classList.add('visible');
      }
    }

    if (this.hud.time) {
      const secs = Math.ceil(this.timeRemaining);
      this.hud.time.textContent = `${secs}s`;
      this.hud.time.classList.toggle('warning', secs <= 15 && secs > 7);
      this.hud.time.classList.toggle('danger', secs <= 7);
    }
    if (this.hud.combo) {
      this.hud.combo.textContent = `${this.combo}x`;
    }
    if (this.hud.score) {
      this.hud.score.textContent = `${this.score}`;
    }
    if (this.hud.best) {
      this.hud.best.textContent = `${this.highScore}`;
    }
    if (this.hud.level) {
      this.hud.level.textContent = `${this.level}`;
    }

    const tideLevel = 0.5 + 0.5 * Math.sin(this.elapsedTime * 0.22 - Math.PI / 2);
    if (this.hud.tide) {
      this.hud.tide.textContent = tideLevel < 0.35 ? 'LOW' : tideLevel < 0.72 ? 'MID' : 'HIGH';
    }
    if (this.hud.beam) {
      const reachesCollector = this.routes.some(([, toId]) => toId === 'collector');
      const anglePenalty = this.units.reduce((sum, u) => sum + Math.abs(u.angle), 0) * 6;
      const base = reachesCollector ? 98 - anglePenalty : 62 - anglePenalty;
      const coherence = Math.max(12, Math.min(100, Math.round(base + this.pulseIntensity * 4)));
      this.hud.beam.textContent = `${coherence}%`;
    }
  }

  render() {
    const { ctx, viewport } = this;
    const tideLevel = 0.5 + 0.5 * Math.sin(this.elapsedTime * 0.22 - Math.PI / 2);

    const angles = {};
    const widths = {};
    for (const u of this.units) {
      angles[u.id] = u.angle;
      widths[u.id] = u.width;
    }

    const { focusFactor, hits, allAligned, activeApertures, blockedSegments } = this.computeBeamPhysics();

    const { apertures } = this.getLayout();
    const hitCount = apertures.filter((ap) => activeApertures[ap.id]).length;
    const allAperturesHit = hitCount === apertures.length;
    const nodeA = this.units.find((u) => u.id === 'relayA');
    const nodeB = this.units.find((u) => u.id === 'relayB');
    const beamsNarrowed = (nodeA?.width ?? 1) <= 1.0 && (nodeB?.width ?? 1) <= 1.0;

    const anyBlocked = Object.values(blockedSegments).some(Boolean);
    if (this.hud.objective) {
      if (allAperturesHit && allAligned) {
        this.hud.objective.textContent = `OBJ: Level ${this.level} Complete!`;
      } else if (anyBlocked) {
        this.hud.objective.textContent = 'OBJ: Route blocked by eddy — re-align when clear!';
      } else if (this.level === 1 && !beamsNarrowed) {
        this.hud.objective.textContent = 'OBJ: 1/3 Narrow beam (W/S on Node A & B)';
      } else if (this.level === 1 && !allAligned) {
        this.hud.objective.textContent = 'OBJ: 2/3 Align parallel rays (Q/E)';
      } else {
        this.hud.objective.textContent = `OBJ: Align & activate apertures (${hitCount}/${apertures.length})`;
      }
    }
    if (this.roundStatus === 'active' && allAligned && allAperturesHit) {
      this.roundStatus = 'complete';
      this.completedLevels[this.level] = true;
      if (this.level === 1) this.unlockedLevel = Math.max(this.unlockedLevel, 2);
      this.refreshLevelSelectUI();
      const isFinalLevel = this.level >= 2;
      if (this.hud.completeEyebrow) {
        this.hud.completeEyebrow.textContent = isFinalLevel
          ? 'VICTORY · ALL LEVELS COMPLETE'
          : `LEVEL ${this.level} COMPLETE`;
      }
      if (this.hud.completeScore) this.hud.completeScore.textContent = `${this.score}`;
      if (this.hud.completeBest) this.hud.completeBest.textContent = `${this.highScore}`;
      if (this.hud.completePasses) this.hud.completePasses.textContent = `${this.successfulPasses}`;
      if (this.hud.completeCombo) this.hud.completeCombo.textContent = `${this.maxCombo}x`;
      if (this.hud.completeObj) this.hud.completeObj.textContent = `${hitCount}/${apertures.length}`;
      if (this.hud.completeTime) this.hud.completeTime.textContent = `${Math.ceil(this.timeRemaining)}s`;
      if (this.hud.nextLevelBtn) {
        this.hud.nextLevelBtn.textContent = isFinalLevel ? 'Play Again' : 'Proceed to Level 2 →';
      }
      if (this.hud.completeOverlay) this.hud.completeOverlay.classList.add('visible');
    }

    if (this.hud.state && !this.paused) {
      if (this.roundStatus === 'expired') {
        this.hud.state.textContent = 'TIME UP';
        this.hud.state.classList.remove('aligned');
        this.hud.state.classList.add('paused');
      } else if (this.roundStatus === 'complete' || allAligned) {
        this.hud.state.textContent = this.roundStatus === 'complete' ? 'COMPLETE' : 'ALIGNED';
        this.hud.state.classList.remove('paused');
        this.hud.state.classList.add('aligned');
      } else {
        this.hud.state.textContent = 'ACTIVE';
        this.hud.state.classList.remove('aligned', 'paused');
      }
    }

    const interactionState = {
      level: this.level,
      selectedId: this.selectedId,
      hoveredId: this.hoveredId,
      units: this.units,
      routes: this.routes,
      angles,
      widths,
      focusFactor,
      allAligned,
      hits,
      activeApertures,
      blockedSegments,
      eddies: this.level >= 2 ? this.eddies : [],
      ripples: this.ripples,
      floatingTexts: this.floatingTexts,
      draggingFrom: this.draggingFrom,
      pointer: this.pointer,
    };

    ctx.save();
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    ctx.clearRect(0, 0, viewport.width, viewport.height);

    ctx.translate(viewport.offsetX, viewport.offsetY);
    ctx.scale(viewport.scale, viewport.scale);

    this.environment.draw(ctx, this.elapsedTime, tideLevel, this.pulseIntensity, interactionState);
    ctx.restore();
  }
}
