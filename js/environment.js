import { PALETTE, TIDEPOOLS, MACHINERY_NODES, VIRTUAL_WIDTH, VIRTUAL_HEIGHT } from './config.js';

export class CoveEnvironment {
  constructor() {
    this.motes = this.createMotes(48);
    this.birds = [
      { x: 420, y: 185, speed: 24, amp: 14, phase: 0.2, scale: 0.9 },
      { x: 510, y: 160, speed: 20, amp: 10, phase: 1.6, scale: 0.72 },
      { x: 1080, y: 210, speed: 18, amp: 12, phase: 3.4, scale: 0.8 },
    ];
    this.pebbles = this.createPebbles(70);
  }

  createMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * VIRTUAL_WIDTH,
        y: 340 + Math.random() * 500,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 12,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return motes;
  }

  createPebbles(count) {
    const pebbles = [];
    for (let i = 0; i < count; i++) {
      pebbles.push({
        x: 120 + Math.random() * 1360,
        y: 590 + Math.random() * 280,
        rx: 4 + Math.random() * 12,
        ry: 2 + Math.random() * 5,
        shade: Math.random() > 0.5 ? 'rgba(30, 44, 52, 0.35)' : 'rgba(218, 206, 184, 0.25)',
      });
    }
    return pebbles;
  }

  update(dt, time) {
    for (const mote of this.motes) {
      mote.x += mote.vx * dt + Math.sin(time * 0.7 + mote.phase) * 6 * dt;
      mote.y += mote.vy * dt;
      if (mote.y < 300) {
        mote.y = 850;
        mote.x = Math.random() * VIRTUAL_WIDTH;
      }
      if (mote.x < 0) mote.x += VIRTUAL_WIDTH;
      if (mote.x > VIRTUAL_WIDTH) mote.x -= VIRTUAL_WIDTH;
    }

    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      if (bird.x > VIRTUAL_WIDTH + 80) bird.x = -80;
    }
  }

  draw(ctx, time, tideLevel, pulseIntensity) {
    this.drawSkyAndSun(ctx, time);
    this.drawBirds(ctx, time);
    this.drawDistantCliffs(ctx);
    this.drawOcean(ctx, time, tideLevel);
    this.drawCoveFloor(ctx, time, tideLevel);
    this.drawTidepools(ctx, time, tideLevel);
    this.drawCables(ctx);
    this.drawSideCliffs(ctx);
    this.drawBeam(ctx, time, pulseIntensity);
    this.drawMachinery(ctx, time, pulseIntensity);
    this.drawMotes(ctx, time, pulseIntensity);
  }

  drawSkyAndSun(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.58, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 460);

    // Low golden sun halo through coastal mist
    const sunX = 810;
    const sunY = 265 + Math.sin(time * 0.15) * 4;
    const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 320);
    halo.addColorStop(0, 'rgba(255, 244, 214, 0.92)');
    halo.addColorStop(0.18, 'rgba(255, 224, 168, 0.48)');
    halo.addColorStop(0.55, 'rgba(130, 200, 205, 0.16)');
    halo.addColorStop(1, 'rgba(130, 200, 205, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 320, 0, Math.PI * 2);
    ctx.fill();

    // Soft light shafts
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = -2; i <= 2; i++) {
      const grad = ctx.createLinearGradient(sunX, sunY, sunX + i * 240, 760);
      grad.addColorStop(0, 'rgba(255, 238, 198, 0.08)');
      grad.addColorStop(1, 'rgba(255, 238, 198, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sunX - 18, sunY);
      ctx.lineTo(sunX + 18, sunY);
      ctx.lineTo(sunX + i * 260 + 110, 760);
      ctx.lineTo(sunX + i * 260 - 110, 760);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawBirds(ctx, time) {
    ctx.strokeStyle = 'rgba(24, 48, 60, 0.55)';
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
    // Back sea stacks framing the sheltered cove opening
    ctx.fillStyle = '#244654';
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(140, 290);
    ctx.lineTo(290, 250);
    ctx.lineTo(440, 315);
    ctx.lineTo(540, 385);
    ctx.lineTo(540, 450);
    ctx.lineTo(0, 450);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1060, 450);
    ctx.lineTo(1140, 330);
    ctx.lineTo(1270, 235);
    ctx.lineTo(1450, 210);
    ctx.lineTo(1600, 290);
    ctx.lineTo(1600, 450);
    ctx.closePath();
    ctx.fill();

    // Small silhouette arch island in the far cove mouth
    ctx.fillStyle = '#2c5563';
    ctx.beginPath();
    ctx.moveTo(640, 412);
    ctx.lineTo(685, 368);
    ctx.lineTo(750, 358);
    ctx.lineTo(790, 412);
    ctx.closePath();
    ctx.fill();
  }

  drawOcean(ctx, time, tideLevel) {
    const horizonY = 408;
    const shoreY = 582 - tideLevel * 28;
    const water = ctx.createLinearGradient(0, horizonY, 0, shoreY + 40);
    water.addColorStop(0, PALETTE.oceanDeep);
    water.addColorStop(0.55, PALETTE.oceanMid);
    water.addColorStop(1, PALETTE.oceanShallow);
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY, VIRTUAL_WIDTH, shoreY - horizonY + 80);

    // Sun shimmer path across water
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const y = horizonY + 12 + i * 9.5;
      const spread = 24 + i * 11;
      const wave = Math.sin(time * 2.1 + i * 0.9) * 14;
      const alpha = Math.max(0.04, 0.28 - i * 0.012);
      ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
      ctx.fillRect(810 - spread / 2 + wave, y, spread, 2.2);
    }
    ctx.restore();

    // Gentle rolling foam line at the shoreline
    ctx.save();
    ctx.strokeStyle = PALETTE.foam;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 24) {
      const y =
        shoreY +
        Math.sin(x * 0.008 + time * 1.6) * 7 +
        Math.cos(x * 0.017 - time * 1.1) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary soft inner wash line
    ctx.strokeStyle = 'rgba(225, 248, 252, 0.28)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 24) {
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

  drawCoveFloor(ctx, time, tideLevel) {
    const shoreY = 582 - tideLevel * 28;
    const sandGrad = ctx.createLinearGradient(0, shoreY, 0, VIRTUAL_HEIGHT);
    sandGrad.addColorStop(0, PALETTE.sandWet);
    sandGrad.addColorStop(0.28, PALETTE.sandMid);
    sandGrad.addColorStop(1, '#4b4b48');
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

    // Subtle scattered pebbles
    for (const p of this.pebbles) {
      ctx.fillStyle = p.shade;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTidepools(ctx, time, tideLevel) {
    const scaleBoost = 1 + tideLevel * 0.09;

    for (const pool of TIDEPOOLS) {
      const rx = pool.rx * scaleBoost;
      const ry = pool.ry * scaleBoost;

      ctx.save();
      ctx.translate(pool.x, pool.y);
      ctx.rotate(pool.rot);

      // Damp dark rock rim
      ctx.fillStyle = 'rgba(28, 36, 40, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 4, rx + 10, ry + 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pool water gradient
      const waterGrad = ctx.createRadialGradient(0, -ry * 0.25, rx * 0.1, 0, 0, rx);
      waterGrad.addColorStop(0, PALETTE.poolShallow);
      waterGrad.addColorStop(0.55, PALETTE.poolMid);
      waterGrad.addColorStop(1, PALETTE.poolDeep);
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior for caustics and swaying kelp
      ctx.clip();

      // Animated caustic rings
      ctx.strokeStyle = PALETTE.caustic;
      ctx.lineWidth = 2;
      for (let r = 0; r < 3; r++) {
        const t = ((time * 0.35 + pool.phase + r * 0.33) % 1);
        const crx = rx * (0.18 + t * 0.78);
        const cry = ry * (0.18 + t * 0.78);
        ctx.globalAlpha = (1 - t) * 0.55;
        ctx.beginPath();
        ctx.ellipse(
          Math.sin(time * 0.8 + pool.phase + r) * 8,
          Math.cos(time * 0.7 + pool.phase) * 3,
          crx,
          cry,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Subtle swaying kelp ribbons inside the pool
      ctx.strokeStyle = 'rgba(28, 92, 74, 0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const kx = k * rx * 0.35;
        const sway = Math.sin(time * 1.4 + pool.phase + k) * 9;
        ctx.beginPath();
        ctx.moveTo(kx, ry * 0.85);
        ctx.quadraticCurveTo(kx + sway, 0, kx - sway * 0.5, -ry * 0.4);
        ctx.stroke();
      }

      // Soft sky glint highlight
      ctx.fillStyle = 'rgba(218, 252, 255, 0.16)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.22, -ry * 0.34, rx * 0.36, ry * 0.18, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawCables(ctx) {
    const { emitter, relayA, relayB, collector } = MACHINERY_NODES;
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

    drawSag(emitter, relayA, 110);
    drawSag(relayA, relayB, 95);
    drawSag(relayB, collector, 105);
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
  }

  drawBeam(ctx, time, pulseIntensity) {
    const { emitter, relayA, relayB, collector } = MACHINERY_NODES;
    const segments = [
      [emitter, relayA],
      [relayA, relayB],
      [relayB, collector],
    ];

    const shimmer = 0.85 + Math.sin(time * 7.5) * 0.15;
    const glowWidth = (18 + pulseIntensity * 22) * shimmer;
    const coreWidth = 4 + pulseIntensity * 5;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';

    for (const [a, b] of segments) {
      // Outer cyan glow
      ctx.strokeStyle = `rgba(82, 240, 255, ${(0.28 + pulseIntensity * 0.35).toFixed(3)})`;
      ctx.lineWidth = glowWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Inner bright core
      ctx.strokeStyle = PALETTE.beamCore;
      ctx.lineWidth = coreWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Traveling pulse packet
    const t = (time * 0.55) % 1;
    const segIdx = Math.min(2, Math.floor(t * 3));
    const localT = (t * 3) - segIdx;
    const [pA, pB] = segments[segIdx];
    const px = pA.x + (pB.x - pA.x) * localT;
    const py = pA.y + (pB.y - pA.y) * localT;

    const pkt = ctx.createRadialGradient(px, py, 2, px, py, 28 + pulseIntensity * 18);
    pkt.addColorStop(0, '#ffffff');
    pkt.addColorStop(0.4, PALETTE.beamGlow);
    pkt.addColorStop(1, 'rgba(82, 240, 255, 0)');
    ctx.fillStyle = pkt;
    ctx.beginPath();
    ctx.arc(px, py, 28 + pulseIntensity * 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawMachinery(ctx, time, pulseIntensity) {
    this.drawEmitter(ctx, MACHINERY_NODES.emitter, time, pulseIntensity);
    this.drawRelay(ctx, MACHINERY_NODES.relayA, time, pulseIntensity, 0.0);
    this.drawRelay(ctx, MACHINERY_NODES.relayB, time, pulseIntensity, 1.8);
    this.drawCollector(ctx, MACHINERY_NODES.collector, time, pulseIntensity);
  }

  drawEmitter(ctx, pos, time, pulseIntensity) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Pedestal base
    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.moveTo(-48, 86);
    ctx.lineTo(-30, 12);
    ctx.lineTo(30, 12);
    ctx.lineTo(48, 86);
    ctx.closePath();
    ctx.fill();

    // Brass stabilizer struts
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, 62);
    ctx.lineTo(-52, 92);
    ctx.moveTo(26, 62);
    ctx.lineTo(52, 92);
    ctx.stroke();

    // Outer ceramic/steel collimator ring
    ctx.fillStyle = PALETTE.hullLight;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();

    // Rotating brass aperture ring
    ctx.save();
    ctx.rotate(time * 0.45);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Glowing core
    const r = 18 + pulseIntensity * 10;
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.9);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.45, PALETTE.beamGlow);
    core.addColorStop(1, 'rgba(82, 240, 255, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawRelay(ctx, pos, time, pulseIntensity, phase) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Tripod legs anchored in cove sand/water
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

    // Lens cradle
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // Rotating lens frame
    ctx.save();
    ctx.rotate(Math.sin(time * 0.7 + phase) * 0.14);
    ctx.strokeStyle = PALETTE.hullLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 29, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Translucent cyan focusing lens
    ctx.fillStyle = `rgba(110, 245, 255, ${(0.42 + pulseIntensity * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  drawCollector(ctx, pos, time, pulseIntensity) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Heavy tower base
    ctx.fillStyle = PALETTE.hullDark;
    ctx.beginPath();
    ctx.moveTo(-42, 92);
    ctx.lineTo(-26, 10);
    ctx.lineTo(26, 10);
    ctx.lineTo(42, 92);
    ctx.closePath();
    ctx.fill();

    // Dish facing left toward relayB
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

    // Glowing receiver node
    const glowR = 14 + Math.sin(time * 4) * 2 + pulseIntensity * 12;
    const glow = ctx.createRadialGradient(-22, 0, 2, -22, 0, glowR * 2);
    glow.addColorStop(0, '#fff7dc');
    glow.addColorStop(0.5, PALETTE.beamWarm);
    glow.addColorStop(1, 'rgba(255, 202, 114, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-22, 0, glowR * 2, 0, Math.PI * 2);
    ctx.fill();

    // Capacitor bars on base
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
      const twinkle = 0.5 + 0.5 * Math.sin(time * 2.2 + m.phase);
      const a = m.alpha * twinkle * (0.75 + pulseIntensity * 0.45);
      ctx.fillStyle = `rgba(190, 250, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
