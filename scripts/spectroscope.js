(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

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

  /**
   * Manages spectroscope radial symmetry, palettes, and spectral shards.
   */
  class Spectroscope {
    constructor() {
      this.symmetryIndex = 1; // 8x default
      this.paletteIndex = 0;  // Prism default
      this.shards = [];
      this.maxShards = 240;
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
    }

    render(ctx, width, height, centerX, centerY, time) {
      ctx.fillStyle = "rgba(7, 9, 15, 0.14)";
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(centerX, centerY);

      const segments = this.symmetry;
      const step = (Math.PI * 2) / segments;
      const maxRadius = Math.hypot(centerX, centerY);

      // Subtle radial guide lines
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
      ctx.lineWidth = 1;
      for (let i = 0; i < segments; i++) {
        const angle = step * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * maxRadius, Math.sin(angle) * maxRadius);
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

      ctx.restore();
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
