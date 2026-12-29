import { PALETTE, TIDEPOOLS, getLevelLayout, VIRTUAL_WIDTH, VIRTUAL_HEIGHT } from './config.js';

export class CoveEnvironment {
  constructor() {
    this.motes = this.createMotes(64);
    this.bubbles = this.createBubbles(36);
    this.mist = this.createMist(10);
    this.stars = this.createStars(42);
    this.pebbles = this.createPebbles(85);
    this.rocks = [
      { x: 315, y: 668, rx: 46, ry: 22, h: 24, shade: '#243540' },
      { x: 540, y: 720, rx: 38, ry: 18, h: 18, shade: '#1e2e38' },
      { x: 685, y: 642, rx: 28, ry: 13, h: 14, shade: '#293c47' },
      { x: 895, y: 665, rx: 34, ry: 16, h: 17, shade: '#1d2d37' },
      { x: 965, y: 765, rx: 42, ry: 18, h: 16, shade: '#23343f' },
      { x: 1245, y: 678, rx: 50, ry: 23, h: 26, shade: '#1c2b34' },
      { x: 245, y: 785, rx: 64, ry: 28, h: 30, shade: '#16232c' },
      { x: 1355, y: 790, rx: 68, ry: 30, h: 32, shade: '#16232c' },
    ];
    this.birds = [
      { x: 420, y: 185, speed: 24, amp: 14, phase: 0.2, scale: 0.9 },
      { x: 510, y: 160, speed: 20, amp: 10, phase: 1.6, scale: 0.72 },
      { x: 1080, y: 210, speed: 18, amp: 12, phase: 3.4, scale: 0.8 },
    ];
  }

  createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * VIRTUAL_WIDTH,
        y: Math.random() * 210,
        r: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return stars;
  }

  createMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      const fromPool = i < count * 0.65;
      const pool = TIDEPOOLS[i % TIDEPOOLS.length];
      motes.push({
        x: fromPool
          ? pool.x + (Math.random() - 0.5) * pool.rx * 1.8
          : Math.random() * VIRTUAL_WIDTH,
        y: fromPool
          ? pool.y + (Math.random() - 0.5) * pool.ry * 1.4
          : 340 + Math.random() * 500,
        r: 1.1 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 15,
        alpha: 0.3 + Math.random() * 0.55,
        warm: Math.random() > 0.78,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return motes;
  }

  createBubbles(count) {
    const bubbles = [];
    for (let i = 0; i < count; i++) {
      const pool = TIDEPOOLS[i % TIDEPOOLS.length];
      bubbles.push({
        pool,
        ox: (Math.random() - 0.5) * pool.rx * 1.35,
        oy: (Math.random() - 0.5) * pool.ry * 0.9,
        r: 1.5 + Math.random() * 2.8,
        speed: 0.25 + Math.random() * 0.45,
        phase: Math.random(),
      });
    }
    return bubbles;
  }

  createMist(count) {
    const mist = [];
    for (let i = 0; i < count; i++) {
      mist.push({
        x: Math.random() * VIRTUAL_WIDTH,
        y: 440 + Math.random() * 220,
        rx: 180 + Math.random() * 220,
        ry: 40 + Math.random() * 45,
        speed: 10 + Math.random() * 12,
        alpha: 0.04 + Math.random() * 0.045,
      });
    }
    return mist;
  }

  createPebbles(count) {
    const pebbles = [];
    for (let i = 0; i < count; i++) {
      pebbles.push({
        x: 110 + Math.random() * 1380,
        y: 590 + Math.random() * 285,
        rx: 4 + Math.random() * 12,
        ry: 2 + Math.random() * 5,
        shade: Math.random() > 0.48
          ? 'rgba(22, 34, 42, 0.4)'
          : 'rgba(218, 210, 192, 0.2)',
      });
    }
    return pebbles;
  }

  update(dt, time) {
    for (const mote of this.motes) {
      mote.x += mote.vx * dt + Math.sin(time * 0.8 + mote.phase) * 7 * dt;
      mote.y += mote.vy * dt;
      if (mote.y < 320) {
        const pool = TIDEPOOLS[Math.floor(Math.random() * TIDEPOOLS.length)];
        mote.y = pool.y + (Math.random() - 0.5) * pool.ry;
        mote.x = pool.x + (Math.random() - 0.5) * pool.rx * 1.5;
      }
      if (mote.x < 0) mote.x += VIRTUAL_WIDTH;
      if (mote.x > VIRTUAL_WIDTH) mote.x -= VIRTUAL_WIDTH;
    }

    for (const m of this.mist) {
      m.x += m.speed * dt;
      if (m.x - m.rx > VIRTUAL_WIDTH) m.x = -m.rx;
    }

    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      if (bird.x > VIRTUAL_WIDTH + 80) bird.x = -80;
    }
  }

  draw(ctx, time, tideLevel, pulseIntensity, interactionState = null) {
    this.drawSkyAndSun(ctx, time);
    this.drawBirds(ctx, time);
    this.drawDistantCliffs(ctx);
    this.drawOcean(ctx, time, tideLevel);
    this.drawMist(ctx);
    this.drawCoveFloor(ctx, time, tideLevel);
    this.drawTidepools(ctx, time, tideLevel, pulseIntensity, interactionState);
    this.drawCoveRocks(ctx, time, pulseIntensity);
    this.drawCables(ctx, interactionState);
    this.drawSideCliffs(ctx);
    this.drawBeam(ctx, time, pulseIntensity, interactionState);
    this.drawEddies(ctx, time, interactionState);
    this.drawTargetApertures(ctx, time, interactionState);
    this.drawMachinery(ctx, time, pulseIntensity, interactionState);
    this.drawInteractionFeedback(ctx, time, interactionState);
    this.drawMotes(ctx, time, pulseIntensity);
    this.drawAtmosphereVignette(ctx);
  }

  drawSkyAndSun(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.52, PALETTE.skyMid);
    sky.addColorStop(0.84, PALETTE.skyHorizon);
    sky.addColorStop(1, PALETTE.skyWarm);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 460);

    // Subtle high-sky stars
    for (const s of this.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.4 + s.phase));
      ctx.fillStyle = `rgba(220, 245, 255, ${(0.45 * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Low golden sun halo through coastal mist
    const sunX = 810;
    const sunY = 270 + Math.sin(time * 0.15) * 3;
    const halo = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 360);
    halo.addColorStop(0, 'rgba(255, 246, 218, 0.95)');
    halo.addColorStop(0.16, 'rgba(255, 224, 168, 0.52)');
    halo.addColorStop(0.52, 'rgba(130, 210, 215, 0.18)');
    halo.addColorStop(1, 'rgba(130, 210, 215, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 360, 0, Math.PI * 2);
    ctx.fill();

    // Volumetric light shafts drifting gently across the cove
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = -2; i <= 2; i++) {
      const drift = Math.sin(time * 0.18 + i) * 24;
      const grad = ctx.createLinearGradient(sunX, sunY, sunX + i * 250 + drift, 780);
      grad.addColorStop(0, 'rgba(255, 236, 192, 0.09)');
      grad.addColorStop(0.65, 'rgba(140, 230, 230, 0.03)');
      grad.addColorStop(1, 'rgba(140, 230, 230, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sunX - 20, sunY);
      ctx.lineTo(sunX + 20, sunY);
      ctx.lineTo(sunX + i * 270 + drift + 125, 780);
      ctx.lineTo(sunX + i * 270 + drift - 125, 780);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawBirds(ctx, time) {
    ctx.strokeStyle = 'rgba(20, 40, 52, 0.58)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const b of this.birds) {
      const y = b.y + Math.sin(time * 1.1 + b.phase) * b.amp;
      const wing = Math.sin(time * 5.2 + b.phase) * 6 * b.scale;
      const s = 12 * b.scale;
      ctx.beginPath();
      ctx.moveTo(b.x - s, y + wing);
      ctx.quadraticCurveTo(b.x - s * 0.45, y - 5 * b.scale, b.x, y);
      ctx.quadraticCurveTo(b.x + s * 0.45, y - 5 * b.scale, b.x + s, y + wing);
      ctx.stroke();
    }
  }

  drawDistantCliffs(ctx) {
    // Far hazy ridges
    ctx.fillStyle = '#1f3f4e';
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(140, 290);
    ctx.lineTo(290, 245);
    ctx.lineTo(440, 315);
    ctx.lineTo(540, 385);
    ctx.lineTo(540, 450);
    ctx.lineTo(0, 450);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1060, 450);
    ctx.lineTo(1140, 330);
    ctx.lineTo(1270, 232);
    ctx.lineTo(1450, 208);
    ctx.lineTo(1600, 290);
    ctx.lineTo(1600, 450);
    ctx.closePath();
    ctx.fill();

    // Sea arch island silhouette in the far cove mouth
    ctx.fillStyle = '#254a57';
    ctx.beginPath();
    ctx.moveTo(635, 412);
    ctx.lineTo(682, 366);
    ctx.lineTo(752, 354);
    ctx.lineTo(796, 412);
    ctx.closePath();
    ctx.fill();
  }

  drawOcean(ctx, time, tideLevel) {
    const horizonY = 408;
    const shoreY = 582 - tideLevel * 28;
    const water = ctx.createLinearGradient(0, horizonY, 0, shoreY + 50);
    water.addColorStop(0, PALETTE.oceanDeep);
    water.addColorStop(0.5, PALETTE.oceanMid);
    water.addColorStop(1, PALETTE.oceanShallow);
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY, VIRTUAL_WIDTH, shoreY - horizonY + 90);

    // Sun shimmer path across water
    ctx.save();
    for (let i = 0; i < 20; i++) {
      const y = horizonY + 10 + i * 9;
      const spread = 24 + i * 12;
      const wave = Math.sin(time * 2.0 + i * 0.85) * 16;
      const alpha = Math.max(0.04, 0.34 - i * 0.013);
      ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
      ctx.fillRect(810 - spread / 2 + wave, y, spread, 2.2);
    }

    // Animated horizontal wave crests
    ctx.strokeStyle = 'rgba(185, 242, 248, 0.2)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      const wy = horizonY + 26 + row * 28;
      ctx.beginPath();
      for (let x = 0; x <= VIRTUAL_WIDTH; x += 36) {
        const y = wy + Math.sin(x * 0.01 + time * (1.2 + row * 0.15) + row) * 3.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Rolling foam shoreline
    ctx.save();
    ctx.strokeStyle = PALETTE.foam;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 22) {
      const y =
        shoreY +
        Math.sin(x * 0.008 + time * 1.6) * 7 +
        Math.cos(x * 0.017 - time * 1.1) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary soft inner wash line
    ctx.strokeStyle = 'rgba(205, 250, 255, 0.28)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 22) {
      const y =
        shoreY +
        14 +
        Math.sin(x * 0.008 + time * 1.6 - 0.8) * 6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawMist(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const m of this.mist) {
      const g = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, m.rx);
      g.addColorStop(0, `rgba(195, 240, 245, ${m.alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(195, 240, 245, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCoveFloor(ctx, time, tideLevel) {
    const shoreY = 582 - tideLevel * 28;
    const sandGrad = ctx.createLinearGradient(0, shoreY, 0, VIRTUAL_HEIGHT);
    sandGrad.addColorStop(0, PALETTE.sandWet);
    sandGrad.addColorStop(0.28, PALETTE.sandMid);
    sandGrad.addColorStop(1, '#31373a');
    ctx.fillStyle = sandGrad;

    ctx.beginPath();
    ctx.moveTo(0, shoreY + 10);
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 32) {
      const y =
        shoreY +
        Math.sin(x * 0.008 + time * 1.6) * 7 +
        Math.cos(x * 0.017 - time * 1.1) * 4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
    ctx.lineTo(0, VIRTUAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    for (const p of this.pebbles) {
      ctx.fillStyle = p.shade;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTidepools(ctx, time, tideLevel, pulseIntensity, interactionState = null) {
    const scaleBoost = 1 + tideLevel * 0.09;
    const calmPools = (interactionState?.level ?? 1) === 1;

    for (const pool of TIDEPOOLS) {
      const rx = pool.rx * scaleBoost;
      const ry = pool.ry * scaleBoost;
      const glowPulse = 0.78 + 0.22 * Math.sin(time * 1.7 + pool.phase) + pulseIntensity * 0.35;

      // Ambient bioluminescent halo cast onto surrounding wet sand
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ambient = ctx.createRadialGradient(pool.x, pool.y, rx * 0.25, pool.x, pool.y, rx * 1.55);
      ambient.addColorStop(0, `rgba(68, 245, 232, ${(0.28 * glowPulse).toFixed(3)})`);
      ambient.addColorStop(0.55, `rgba(40, 190, 200, ${(0.1 * glowPulse).toFixed(3)})`);
      ambient.addColorStop(1, 'rgba(40, 190, 200, 0)');
      ctx.fillStyle = ambient;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rx * 1.55, ry * 1.85, pool.rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(pool.x, pool.y);
      ctx.rotate(pool.rot);

      // Damp dark rock rim
      ctx.fillStyle = 'rgba(20, 30, 36, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 4, rx + 11, ry + 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Luminous pool water gradient
      const waterGrad = ctx.createRadialGradient(0, -ry * 0.15, rx * 0.08, 0, 0, rx);
      waterGrad.addColorStop(0, '#62fff0');
      waterGrad.addColorStop(0.42, PALETTE.poolShallow);
      waterGrad.addColorStop(0.75, PALETTE.poolMid);
      waterGrad.addColorStop(1, PALETTE.poolDeep);
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior for caustics, kelp, and glowing bubbles
      ctx.clip();

      // Animated caustic ripples (calm / eddy-free in Level 1)
      ctx.strokeStyle = PALETTE.caustic;
      ctx.lineWidth = 2.2;
      for (let r = 0; r < (calmPools ? 2 : 4); r++) {
        const t = calmPools
          ? (0.28 + r * 0.34)
          : (time * 0.34 + pool.phase + r * 0.25) % 1;
        const crx = rx * (0.14 + t * 0.84);
        const cry = ry * (0.14 + t * 0.84);
        ctx.globalAlpha = calmPools ? 0.28 : (1 - t) * 0.62;
        ctx.beginPath();
        ctx.ellipse(
          calmPools ? 0 : Math.sin(time * 0.85 + pool.phase + r) * 9,
          calmPools ? 0 : Math.cos(time * 0.7 + pool.phase) * 3,
          crx,
          cry,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Subtle swaying kelp ribbons
      ctx.strokeStyle = 'rgba(20, 88, 74, 0.6)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const kx = k * rx * 0.35;
        const sway = Math.sin(time * 1.4 + pool.phase + k) * 9;
        ctx.beginPath();
        ctx.moveTo(kx, ry * 0.85);
        ctx.quadraticCurveTo(kx + sway, 0, kx - sway * 0.5, -ry * 0.42);
        ctx.stroke();
      }

      // Soft sky glint highlight
      ctx.fillStyle = 'rgba(225, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.22, -ry * 0.34, rx * 0.38, ry * 0.19, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Subtle glowing waterline rim
      ctx.save();
      ctx.translate(pool.x, pool.y);
      ctx.rotate(pool.rot);
      ctx.strokeStyle = `rgba(110, 255, 245, ${(0.35 * glowPulse).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Rising bioluminescent bubbles on tidepools
    ctx.save();
    for (const b of this.bubbles) {
      const cycle = (time * b.speed + b.phase) % 1;
      const x = b.pool.x + b.ox + Math.sin(time * 2 + b.phase * 6) * 4;
      const y = b.pool.y + b.oy - cycle * 18;
      const alpha = Math.sin(cycle * Math.PI) * 0.72;
      ctx.fillStyle = `rgba(190, 255, 252, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, b.r * (0.7 + cycle * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCoveRocks(ctx, time, pulseIntensity) {
    const rimGlow = 0.2 + pulseIntensity * 0.18 + Math.sin(time * 1.5) * 0.04;
    for (const r of this.rocks) {
      // Soft ground shadow
      ctx.fillStyle = 'rgba(10, 18, 24, 0.45)';
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + 6, r.rx * 1.08, r.ry * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main basalt rock dome
      ctx.fillStyle = r.shade;
      ctx.beginPath();
      ctx.moveTo(r.x - r.rx, r.y);
      ctx.quadraticCurveTo(r.x - r.rx * 0.65, r.y - r.h * 1.25, r.x, r.y - r.h);
      ctx.quadraticCurveTo(r.x + r.rx * 0.7, r.y - r.h * 1.15, r.x + r.rx, r.y);
      ctx.quadraticCurveTo(r.x, r.y + r.ry * 0.85, r.x - r.rx, r.y);
      ctx.closePath();
      ctx.fill();

      // Subtle teal bounce-light along the bottom edge facing the glowing tidepools
      ctx.strokeStyle = `rgba(92, 245, 236, ${rimGlow.toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x - r.rx * 0.78, r.y + 2);
      ctx.quadraticCurveTo(r.x, r.y + r.ry * 0.72, r.x + r.rx * 0.78, r.y + 2);
      ctx.stroke();
    }
  }

  drawCables(ctx, interactionState) {
    const { nodes } = getLevelLayout(interactionState?.level ?? 1);
    const routes = interactionState?.routes || [
      ['emitter', 'relayA'],
      ['relayA', 'relayB'],
      ['relayB', 'collector'],
    ];

    ctx.save();
    ctx.strokeStyle = PALETTE.cable;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    const drawSag = (a, b, sag) => {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + 42);
      ctx.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) + sag, b.x, b.y + 42);
      ctx.stroke();
    };

    for (const [fromId, toId] of routes) {
      const a = nodes[fromId];
      const b = nodes[toId];
      if (a && b) drawSag(a, b, 102);
    }
    ctx.restore();
  }

  drawSideCliffs(ctx) {
    // Left basalt shelf supporting the emitter
    ctx.fillStyle = PALETTE.cliffDark;
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(130, 350);
    ctx.lineTo(240, 470);
    ctx.lineTo(355, 520);
    ctx.lineTo(390, 620);
    ctx.lineTo(250, 740);
    ctx.lineTo(0, 820);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.cliffMid;
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(120, 405);
    ctx.lineTo(225, 488);
    ctx.lineTo(338, 535);
    ctx.lineTo(320, 600);
    ctx.lineTo(0, 680);
    ctx.closePath();
    ctx.fill();

    // Rim highlight on left cliff
    ctx.strokeStyle = PALETTE.cliffRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(130, 350);
    ctx.lineTo(240, 470);
    ctx.lineTo(355, 520);
    ctx.stroke();

    // Right basalt outcrop supporting the collector
    ctx.fillStyle = PALETTE.cliffDark;
    ctx.beginPath();
    ctx.moveTo(VIRTUAL_WIDTH, 285);
    ctx.lineTo(1450, 330);
    ctx.lineTo(1330, 455);
    ctx.lineTo(1235, 515);
    ctx.lineTo(1210, 610);
    ctx.lineTo(1380, 745);
    ctx.lineTo(VIRTUAL_WIDTH, 810);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.cliffLight;
    ctx.beginPath();
    ctx.moveTo(VIRTUAL_WIDTH, 355);
    ctx.lineTo(1465, 390);
    ctx.lineTo(1348, 475);
    ctx.lineTo(1252, 528);
    ctx.lineTo(1285, 595);
    ctx.lineTo(VIRTUAL_WIDTH, 665);
    ctx.closePath();
    ctx.fill();

    // Rim highlight on right cliff
    ctx.strokeStyle = PALETTE.cliffRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1450, 330);
    ctx.lineTo(1330, 455);
    ctx.lineTo(1235, 515);
    ctx.stroke();
  }

  drawBeam(ctx, time, pulseIntensity, interactionState) {
    const { nodes } = getLevelLayout(interactionState?.level ?? 1);
    const routes = interactionState?.routes || [
      ['emitter', 'relayA'],
      ['relayA', 'relayB'],
      ['relayB', 'collector'],
    ];
    const widths = interactionState?.widths || {};
    const angles = interactionState?.angles || {};
    const segments = routes
      .map(([fromId, toId]) => ({
        fromId,
        toId,
        a: nodes[fromId],
        b: nodes[toId],
        width: widths[fromId] ?? 1.0,
        angle: angles[fromId] ?? 0,
      }))
      .filter((s) => s.a && s.b);

    if (segments.length === 0) return;

    const shimmer = 0.85 + Math.sin(time * 7.5) * 0.15;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';

    for (const seg of segments) {
      const { a, b, width, angle, fromId } = seg;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const bend = Math.sin(angle) * 28;
      const cx = (a.x + b.x) * 0.5 + nx * bend;
      const cy = (a.y + b.y) * 0.5 + ny * bend;

      const isIncoming = fromId === 'emitter';
      // Aligned nodes produce a narrower, more intensely focused beam
      const nodeAlign = Math.max(0, 1 - Math.abs(angle) / (Math.PI * 0.5));
      const focusTighten = 1 - nodeAlign * 0.42;
      const baseGlow = isIncoming ? 14 : 20;
      const glowWidth = (baseGlow * width * focusTighten + pulseIntensity * 16) * shimmer;
      const coreWidth = (isIncoming ? 2.8 : 3.8) * width * focusTighten + pulseIntensity * 3;
      const glowAlpha = 0.24 + nodeAlign * 0.22 + pulseIntensity * 0.3;

      // Outer luminous glow curve
      ctx.strokeStyle = `rgba(82, 240, 255, ${glowAlpha.toFixed(3)})`;
      ctx.lineWidth = glowWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.stroke();

      // Bright core beam
      ctx.strokeStyle = PALETTE.beamCore;
      ctx.lineWidth = coreWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.stroke();

      // Parallel ray guides flanking the main beam toward the target aperture
      const isBlocked = Boolean(interactionState?.blockedSegments?.[`${seg.fromId}->${seg.toId}`]);
      const isParallelAligned = !isBlocked && Math.abs(angle) <= 0.14;
      const spread = 12 * width * (1.25 - nodeAlign * 0.45);
      const fanOut = Math.sin(angle) * 44;

      ctx.save();
      ctx.strokeStyle = isParallelAligned
        ? 'rgba(77, 255, 158, 0.88)'
        : 'rgba(130, 238, 255, 0.45)';
      ctx.lineWidth = isParallelAligned ? 2.6 : 1.6;
      ctx.setLineDash(isParallelAligned ? [14, 10] : [8, 12]);
      ctx.lineDashOffset = -time * (isParallelAligned ? 110 : 65);
      for (const side of [-1, 1]) {
        const ax = a.x + nx * side * spread;
        const ay = a.y + ny * side * spread;
        const bx = b.x + nx * (side * spread + fanOut);
        const by = b.y + ny * (side * spread + fanOut);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      ctx.restore();

      // Animated glowing 2D beam movement streaks
      ctx.save();
      ctx.strokeStyle = isParallelAligned
        ? 'rgba(150, 255, 200, 0.92)'
        : 'rgba(210, 255, 255, 0.85)';
      ctx.lineWidth = Math.max(1.4, coreWidth * 0.48);
      ctx.setLineDash([18, 28]);
      ctx.lineDashOffset = -time * (120 + nodeAlign * 80 + width * 28);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // Collision impact flares on machinery hit by beams
    const hits = interactionState?.hits || [];
    for (const hit of hits) {
      const r = (hit.isCollector ? 26 : 18) + Math.sin(time * 9) * 3 + pulseIntensity * 10;
      const flare = ctx.createRadialGradient(hit.x, hit.y, 1, hit.x, hit.y, r);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.45, hit.aligned ? 'rgba(77, 255, 158, 0.9)' : 'rgba(255, 214, 128, 0.72)');
      flare.addColorStop(1, 'rgba(82, 240, 255, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(hit.x, hit.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Traveling energy packet along active path
    const t = (time * 0.55) % 1;
    const segIdx = Math.min(segments.length - 1, Math.floor(t * segments.length));
    const localT = t * segments.length - segIdx;
    const seg = segments[segIdx];
    const px = seg.a.x + (seg.b.x - seg.a.x) * localT;
    const py = seg.a.y + (seg.b.y - seg.a.y) * localT;

    const pktR = 26 * seg.width + pulseIntensity * 18;
    const pkt = ctx.createRadialGradient(px, py, 2, px, py, pktR);
    pkt.addColorStop(0, '#ffffff');
    pkt.addColorStop(0.4, PALETTE.beamGlow);
    pkt.addColorStop(1, 'rgba(82, 240, 255, 0)');
    ctx.fillStyle = pkt;
    ctx.beginPath();
    ctx.arc(px, py, pktR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawEddies(ctx, time, interactionState) {
    const eddies = interactionState?.eddies || [];
    for (const eddy of eddies) {
      ctx.save();
      ctx.translate(eddy.x, eddy.y);

      // Moonlit swirling halo
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, eddy.r * 1.45);
      halo.addColorStop(0, 'rgba(195, 225, 255, 0.42)');
      halo.addColorStop(0.55, 'rgba(65, 130, 175, 0.28)');
      halo.addColorStop(1, 'rgba(20, 50, 80, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, eddy.r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Rotating concentric vortex arcs
      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.rotate(time * (1.4 + ring * 0.55) * (ring % 2 === 0 ? 1 : -1) + eddy.phase);
        ctx.strokeStyle = `rgba(180, 232, 255, ${(0.72 - ring * 0.16).toFixed(2)})`;
        ctx.lineWidth = 2.6 - ring * 0.5;
        ctx.setLineDash([14, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, eddy.r * (0.45 + ring * 0.28), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Subtle label
      ctx.font = '600 9px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(210, 238, 255, 0.8)';
      ctx.textAlign = 'center';
      ctx.fillText('EDDY', 0, eddy.r + 12);

      ctx.restore();
    }
  }

  drawTargetApertures(ctx, time, interactionState) {
    const { apertures } = getLevelLayout(interactionState?.level ?? 1);
    const activeMap = interactionState?.activeApertures || {};
    for (const ap of apertures) {
      const active = Boolean(activeMap[ap.id]);
      const pulse = 0.8 + 0.2 * Math.sin(time * 3.2 + ap.phase);
      const r = ap.r + (active ? 3 : 0);

      ctx.save();
      ctx.translate(ap.x, ap.y);

      // Ambient halo
      ctx.globalCompositeOperation = 'screen';
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
      if (active) {
        halo.addColorStop(0, `rgba(120, 255, 185, ${(0.55 * pulse).toFixed(3)})`);
        halo.addColorStop(0.5, `rgba(77, 255, 158, ${(0.24 * pulse).toFixed(3)})`);
      } else {
        halo.addColorStop(0, `rgba(100, 240, 255, ${(0.35 * pulse).toFixed(3)})`);
        halo.addColorStop(0.5, `rgba(60, 190, 220, ${(0.12 * pulse).toFixed(3)})`);
      }
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Outer aperture ring
      ctx.strokeStyle = active ? '#4dff9e' : 'rgba(130, 240, 255, 0.72)';
      ctx.lineWidth = active ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Inner rotating target ticks
      ctx.save();
      ctx.rotate(time * (active ? 1.4 : 0.45) + ap.phase);
      ctx.strokeStyle = active ? '#b8ffd6' : 'rgba(200, 248, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Subtle label underneath
      ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = active ? '#9dffcb' : 'rgba(195, 240, 250, 0.72)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(active ? `${ap.label} OK` : ap.label, 0, r + 6);

      ctx.restore();
    }
  }

  drawMachinery(ctx, time, pulseIntensity, interactionState) {
    const { nodes } = getLevelLayout(interactionState?.level ?? 1);
    const angles = interactionState?.angles || {};
    this.drawEmitter(ctx, nodes.emitter, time, pulseIntensity, angles.emitter || 0);
    this.drawRelay(ctx, nodes.relayA, time, pulseIntensity, 0.0, angles.relayA || 0);
    this.drawRelay(ctx, nodes.relayB, time, pulseIntensity, 1.8, angles.relayB || 0);
    this.drawCollector(ctx, nodes.collector, time, pulseIntensity);
  }

  drawInteractionFeedback(ctx, time, interactionState) {
    if (!interactionState) return;
    const { nodes } = getLevelLayout(interactionState?.level ?? 1);
    const { selectedId, hoveredId, units, ripples, floatingTexts, draggingFrom, pointer } = interactionState;

    // Animated bonus-time & combo popups
    if (floatingTexts) {
      for (const ft of floatingTexts) {
        const alpha = Math.max(0, 1 - ft.t);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0b1e28';
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = '#5effa8';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    // Expanding feedback ripples on click / select / route
    for (const r of ripples) {
      const alpha = Math.max(0, 1 - r.t);
      ctx.save();
      ctx.strokeStyle = r.color.replace('ALPHA', (alpha * 0.85).toFixed(3));
      ctx.lineWidth = 3 * alpha + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 26 + r.t * 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Active drag-routing preview line
    if (draggingFrom && pointer && nodes[draggingFrom]) {
      const start = nodes[draggingFrom];
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
      ctx.restore();
    }

    // Hover & selection rings + compact status label
    for (const unit of units) {
      const pos = nodes[unit.id];
      if (!pos) continue;
      const isSelected = unit.id === selectedId;
      const isHovered = unit.id === hoveredId;
      if (!isSelected && !isHovered) continue;

      ctx.save();
      ctx.translate(pos.x, pos.y);

      const radius = unit.radius + (isSelected ? 10 : 6);
      ctx.strokeStyle = isSelected ? '#7ff8ff' : 'rgba(255, 232, 168, 0.78)';
      ctx.lineWidth = isSelected ? 3 : 2;
      if (isSelected) {
        ctx.setLineDash([10, 7]);
        ctx.lineDashOffset = -time * 28;
      }
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Floating unit label badge
      const deg = Math.round(((unit.angle || 0) * 180) / Math.PI);
      const wLabel = (unit.width ?? 1).toFixed(1);
      const label = unit.adjustable
        ? `${unit.label} · ${deg >= 0 ? '+' : ''}${deg}° · W ${wLabel}`
        : unit.label;
      ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = tw + 20;
      const bh = 26;
      const by = -radius - 36;

      ctx.fillStyle = 'rgba(10, 24, 34, 0.82)';
      ctx.strokeStyle = isSelected ? 'rgba(127, 248, 255, 0.65)' : 'rgba(255, 232, 168, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, by, bw, bh, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelected ? '#d8ffff' : '#fff3d1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, by + bh / 2 + 0.5);

      ctx.restore();
    }
  }

  drawEmitter(ctx, pos, time, pulseIntensity, userAngle = 0) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.moveTo(-48, 86);
    ctx.lineTo(-30, 12);
    ctx.lineTo(30, 12);
    ctx.lineTo(48, 86);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, 62);
    ctx.lineTo(-52, 92);
    ctx.moveTo(26, 62);
    ctx.lineTo(52, 92);
    ctx.stroke();

    ctx.fillStyle = PALETTE.hullLight;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(time * 0.45 + userAngle);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const r = 18 + pulseIntensity * 10;
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.0);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.45, PALETTE.beamGlow);
    core.addColorStop(1, 'rgba(82, 240, 255, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawRelay(ctx, pos, time, pulseIntensity, phase, userAngle = 0) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    ctx.strokeStyle = PALETTE.hullDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(-34, 86);
    ctx.moveTo(0, 12);
    ctx.lineTo(34, 86);
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 92);
    ctx.stroke();

    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(Math.sin(time * 0.7 + phase) * 0.08 + userAngle);
    ctx.strokeStyle = PALETTE.hullLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 29, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(110, 245, 255, ${(0.45 + pulseIntensity * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  drawCollector(ctx, pos, time, pulseIntensity) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.moveTo(-42, 92);
    ctx.lineTo(-26, 10);
    ctx.lineTo(26, 10);
    ctx.lineTo(42, 92);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.rotate(-0.18);
    ctx.fillStyle = PALETTE.hullLight;
    ctx.beginPath();
    ctx.arc(10, 0, 48, Math.PI * 0.52, Math.PI * 1.48);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(10, 0, 48, Math.PI * 0.52, Math.PI * 1.48);
    ctx.stroke();
    ctx.restore();

    const glowR = 14 + Math.sin(time * 4) * 2 + pulseIntensity * 12;
    const glow = ctx.createRadialGradient(-22, 0, 2, -22, 0, glowR * 2.1);
    glow.addColorStop(0, '#fff7dc');
    glow.addColorStop(0.5, PALETTE.beamWarm);
    glow.addColorStop(1, 'rgba(255, 202, 114, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-22, 0, glowR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const lit = i < 2 || pulseIntensity > 0.25 || Math.sin(time * 2 + i) > 0;
      ctx.fillStyle = lit ? '#5ef2ff' : '#25424d';
      ctx.fillRect(-16 + i * 12, 34, 8, 22);
    }

    ctx.restore();
  }

  drawMotes(ctx, time, pulseIntensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const m of this.motes) {
      const twinkle = 0.45 + 0.55 * Math.sin(time * 2.4 + m.phase);
      const a = m.alpha * twinkle * (0.8 + pulseIntensity * 0.45);
      ctx.fillStyle = m.warm
        ? `rgba(255, 224, 152, ${a.toFixed(3)})`
        : `rgba(145, 255, 248, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawAtmosphereVignette(ctx) {
    const vig = ctx.createRadialGradient(
      VIRTUAL_WIDTH * 0.5,
      VIRTUAL_HEIGHT * 0.48,
      VIRTUAL_WIDTH * 0.26,
      VIRTUAL_WIDTH * 0.5,
      VIRTUAL_HEIGHT * 0.5,
      VIRTUAL_WIDTH * 0.65
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(6, 16, 24, 0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
  }
}
