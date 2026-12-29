(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  const SPECTRUM_RAYS = [
    { name: "Red", hue: 0 },
    { name: "Orange", hue: 28 },
    { name: "Yellow", hue: 54 },
    { name: "Green", hue: 125 },
    { name: "Blue", hue: 215 },
    { name: "Violet", hue: 278 },
  ];

  const PALETTES = [
    { name: "Prism", hues: [170, 210, 265, 315, 35, 55] },
    { name: "Aurora", hues: [145, 165, 185, 220, 260, 285] },
    { name: "Solar", hues: [12, 28, 44, 58, 345, 330] },
    { name: "Neon", hues: [185, 295, 325, 155, 250, 50] },
  ];

  const SYMMETRY_MODES = [6, 8, 12, 16];

  class SpectralShard {
    constructor(x, y, vx, vy, radius, hue, life) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = radius;
      this.hue = hue;
      this.life = life;
      this.maxLife = life;
      this.spin = (Math.random() - 0.5) * 3;
      this.angle = Math.random() * Math.PI * 2;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= Math.pow(0.92, dt * 60);
      this.vy *= Math.pow(0.92, dt * 60);
      this.angle += this.spin * dt;
      this.life -= dt;
      return this.life > 0;
    }
  }

  class InteractiveCrystal {
    constructor(x, y, angle, hue) {
      this.x = x;
      this.y = y;
      this.angle = angle;
      this.targetAngle = angle;
      this.hue = hue;
      this.radius = 18;
      this.hovered = false;
      this.beamLength = 260;
      this.redirectPulse = 0;
    }

    triggerFeedback() {
      this.redirectPulse = 1;
    }

    update(dt) {
      // Smoothly interpolate rotation toward targetAngle
      let diff = this.targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 14);
      if (this.redirectPulse > 0) {
        this.redirectPulse = Math.max(0, this.redirectPulse - dt * 2.5);
      }
    }
  }

  /**
   * Manages spectroscope radial symmetry, palettes, spectral shards,
   * and interactive crystal shards that redirect colored light beams.
   */
  class Spectroscope {
    constructor() {
      this.symmetryIndex = 1; // 8x default
      this.paletteIndex = 0;  // Prism default
      this.shards = [];
      this.maxShards = 240;
      this.crystals = [];
      this.activeCrystal = null;
      this.misalignedAxes = new Set();
      this.misalignTimer = 0;
      this.networkMode = false;
      this.initCrystals();
    }

    setNetworkMode(enabled) {
      this.networkMode = Boolean(enabled);
      this.misalignedAxes.clear();
      if (this.networkMode && this.crystals.length > 0) {
        this.misalignedAxes.add(1);
        this.crystals[1].misaligned = true;
      }
    }

    initCrystals(count = 6) {
      const dist = 165;
      this.crystals = [];
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const x = Math.cos(a) * dist;
        const y = Math.sin(a) * dist;
        // Default beam points inward toward the stained-glass window center
        const inwardAngle = Math.atan2(-y, -x);
        this.crystals.push(new InteractiveCrystal(x, y, inwardAngle, this.palette.hues[i % this.palette.hues.length]));
      }
    }

    handlePointerMove(px, py, isDown, shiftKey = false) {
      if (isDown && this.activeCrystal) {
        this.activeCrystal.misaligned = false;
        this.misalignedAxes.clear();
        if (shiftKey) {
          // Reposition shard around the rose window
          this.activeCrystal.x = px;
          this.activeCrystal.y = py;
          this.activeCrystal.triggerFeedback();
        } else {
          // Rotate shard to redirect spectral beams
          const newAngle = Math.atan2(py - this.activeCrystal.y, px - this.activeCrystal.x);
          if (Math.abs(newAngle - this.activeCrystal.targetAngle) > 0.04) {
            this.activeCrystal.targetAngle = newAngle;
            this.activeCrystal.triggerFeedback();
            this.spawnShard(this.activeCrystal.x, this.activeCrystal.y, 1);
          }
        }
        return true;
      }

      let found = null;
      for (const c of this.crystals) {
        const d = Math.hypot(px - c.x, py - c.y);
        c.hovered = d <= c.radius + 10;
        if (c.hovered) found = c;
      }
      return Boolean(found);
    }

    handlePointerDown(px, py, shiftKey = false) {
      for (const c of this.crystals) {
        if (Math.hypot(px - c.x, py - c.y) <= c.radius + 12) {
          this.activeCrystal = c;
          if (!shiftKey) {
            c.targetAngle = c.angle + Math.PI / 6;
            c.triggerFeedback();
            this.spawnShard(c.x, c.y, 3);
          }
          return true;
        }
      }
      return false;
    }

    handlePointerUp() {
      this.activeCrystal = null;
    }

    get symmetry() {
      return SYMMETRY_MODES[this.symmetryIndex];
    }

    get palette() {
      return PALETTES[this.paletteIndex];
    }

    setSymmetryValue(val) {
      const idx = SYMMETRY_MODES.indexOf(val);
      if (idx !== -1) this.symmetryIndex = idx;
    }

    setPaletteIndex(idx) {
      this.paletteIndex = ((idx % PALETTES.length) + PALETTES.length) % PALETTES.length;
    }

    cycleSymmetry() {
      this.symmetryIndex = (this.symmetryIndex + 1) % SYMMETRY_MODES.length;
      return this.symmetry;
    }

    cyclePalette() {
      this.paletteIndex = (this.paletteIndex + 1) % PALETTES.length;
      return this.palette;
    }

    pickHue() {
      const hues = this.palette.hues;
      const base = hues[Math.floor(Math.random() * hues.length)];
      return (base + (Math.random() - 0.5) * 18 + 360) % 360;
    }

    spawnShard(x, y, count = 1) {
      for (let i = 0; i < count; i++) {
        if (this.shards.length >= this.maxShards) this.shards.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 18 + Math.random() * 68;
        const radius = 3 + Math.random() * 8;
        const life = 1.1 + Math.random() * 1.4;
        this.shards.push(
          new SpectralShard(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, radius, this.pickHue(), life)
        );
      }
    }

    emitBurst(x, y, count = 16) {
      for (let i = 0; i < count; i++) {
        if (this.shards.length >= this.maxShards) this.shards.shift();
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 65 + Math.random() * 145;
        const radius = 4 + Math.random() * 9;
        const life = 1.2 + Math.random() * 1.2;
        this.shards.push(
          new SpectralShard(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, radius, this.pickHue(), life)
        );
      }
    }

    clear() {
      this.shards = [];
    }

    update(dt) {
      this.shards = this.shards.filter((s) => s.update(dt));
      for (const c of this.crystals) {
        c.update(dt);
      }

      // Periodically misalign a symmetry axis and nudge a shard (faster in Level 2+ networkMode)
      const interval = this.networkMode ? 6.0 : 9.0;
      this.misalignTimer += dt;
      if (this.misalignTimer >= interval && this.crystals.length > 0) {
        this.misalignTimer = 0;
        const axisIdx = Math.floor(Math.random() * this.symmetry);
        this.misalignedAxes.add(axisIdx);
        const targetCrystal = this.crystals[axisIdx % this.crystals.length];
        targetCrystal.misaligned = true;
        targetCrystal.targetAngle += (Math.random() < 0.5 ? 1 : -1) * 0.45;
        targetCrystal.triggerFeedback();
      }
    }

    render(ctx, width, height, centerX, centerY, time) {
      ctx.fillStyle = "rgba(7, 9, 15, 0.14)";
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(centerX, centerY);

      const segments = this.symmetry;
      const step = (Math.PI * 2) / segments;
      const maxRadius = Math.hypot(centerX, centerY);

      // Radial guide lines (highlight misaligned axes)
      ctx.save();
      for (let i = 0; i < segments; i++) {
        const angle = step * i;
        const isMisaligned = this.misalignedAxes.has(i);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * maxRadius, Math.sin(angle) * maxRadius);
        if (isMisaligned) {
          ctx.setLineDash([8, 8]);
          ctx.strokeStyle = `rgba(251, 113, 133, ${0.45 + 0.25 * Math.sin(time * 5)})`;
          ctx.lineWidth = 2;
        } else {
          ctx.setLineDash([]);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }
      ctx.restore();

      // Additive glow blending for spectral light
      ctx.globalCompositeOperation = "lighter";

      for (const shard of this.shards) {
        const alpha = Math.max(0, shard.life / shard.maxLife);
        const r = shard.radius * (0.45 + 0.55 * alpha);

        for (let i = 0; i < segments; i++) {
          ctx.save();
          ctx.rotate(step * i);
          this.drawPrismShard(ctx, shard.x, shard.y, r, shard.hue, alpha, shard.angle);
          ctx.scale(1, -1);
          this.drawPrismShard(ctx, shard.x, shard.y, r, (shard.hue + 24) % 360, alpha, -shard.angle);
          ctx.restore();
        }
      }

      // Central aperture core
      const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
      const coreHue = (time * 40) % 360;
      coreGlow.addColorStop(0, `hsla(${coreHue}, 95%, 78%, 0.45)`);
      coreGlow.addColorStop(0.5, `hsla(${(coreHue + 60) % 360}, 90%, 60%, 0.14)`);
      coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();

      // Interactive Crystal Shards & Redirected Colored Light Beams
      this.renderCrystalsAndBeams(ctx, segments, step);

      ctx.restore();
    }

    renderCrystalsAndBeams(ctx, segments, step) {
      // Multi-node branching light paths connecting shards (Level 2+)
      if (this.networkMode && this.crystals.length >= 3) {
        ctx.save();
        for (let i = 0; i < this.crystals.length; i++) {
          const a = this.crystals[i];
          const b = this.crystals[(i + 1) % this.crystals.length];
          const c = this.crystals[(i + 2) % this.crystals.length];

          // Primary ring link
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `hsla(${a.hue}, 90%, 68%, 0.28)`;
          ctx.lineWidth = 2;
          ctx.stroke();

          // Branching cross-link
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(c.x, c.y);
          ctx.strokeStyle = `hsla(${b.hue}, 85%, 64%, 0.14)`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const c of this.crystals) {
        for (let i = 0; i < segments; i++) {
          ctx.save();
          ctx.rotate(step * i);
          this.drawLightBeam(ctx, c.x, c.y, c.angle, c.beamLength, c.hue);
          ctx.scale(1, -1);
          this.drawLightBeam(ctx, c.x, c.y, c.angle, c.beamLength, (c.hue + 24) % 360);
          ctx.restore();
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);

        const r = c.hovered ? c.radius * 1.15 : c.radius;
        ctx.beginPath();
        ctx.moveTo(r * 1.3, 0);
        ctx.lineTo(0, r * 0.75);
        ctx.lineTo(-r * 0.9, 0);
        ctx.lineTo(0, -r * 0.75);
        ctx.closePath();

        ctx.fillStyle = `hsla(${c.hue}, 95%, 65%, ${c.hovered ? 0.85 : 0.6})`;
        ctx.fill();
        ctx.lineWidth = c.hovered ? 2.5 : 1.5;
        ctx.strokeStyle = "#eef2ff";
        ctx.stroke();

        // Visual feedback pulse ring when beam direction changes or shard is misaligned
        if (c.misaligned) {
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(251, 113, 133, 0.75)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        if (c.redirectPulse > 0) {
          const pulseR = r * (1.2 + (1 - c.redirectPulse) * 1.1);
          ctx.beginPath();
          ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${c.hue}, 100%, 78%, ${c.redirectPulse * 0.8})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    drawLightBeam(ctx, x, y, angle, length, hue) {
      // Light dispersion: separate incoming ray into Red, Orange, Yellow, Green, Blue, Violet
      const dispersionSpread = 0.038;
      const centerIndex = (SPECTRUM_RAYS.length - 1) / 2;

      for (let i = 0; i < SPECTRUM_RAYS.length; i++) {
        const ray = SPECTRUM_RAYS[i];
        const refractedAngle = angle + (i - centerIndex) * dispersionSpread;
        const rayLength = length * (0.88 + 0.03 * i);
        const ex = x + Math.cos(refractedAngle) * rayLength;
        const ey = y + Math.sin(refractedAngle) * rayLength;

        const grad = ctx.createLinearGradient(x, y, ex, ey);
        grad.addColorStop(0, `hsla(${ray.hue}, 96%, 64%, 0.28)`);
        grad.addColorStop(0.55, `hsla(${ray.hue}, 92%, 58%, 0.12)`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }

    drawPrismShard(ctx, x, y, radius, hue, alpha, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = `hsla(${hue}, 95%, 66%, ${alpha * 0.65})`;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 1.35);
      ctx.lineTo(radius * 0.85, 0);
      ctx.lineTo(0, radius * 1.35);
      ctx.lineTo(-radius * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  window.Kaleido.Spectroscope = Spectroscope;
  window.Kaleido.PALETTES = PALETTES;
  window.Kaleido.SYMMETRY_MODES = SYMMETRY_MODES;
})();
