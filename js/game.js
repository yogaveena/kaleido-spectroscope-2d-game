(() => {
  "use strict";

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

  class KaleidoEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");

      this.width = 0;
      this.height = 0;
      this.centerX = 0;
      this.centerY = 0;
      this.dpr = 1;

      this.running = false;
      this.paused = false;
      this.lastTime = 0;
      this.rafId = null;

      this.time = 0;
      this.fps = 60;
      this.fpsAccumulator = 0;
      this.fpsFrames = 0;

      this.symmetryIndex = 1; // 8x default
      this.paletteIndex = 0; // Prism default

      this.shards = [];
      this.maxShards = 240;

      this.pointer = {
        x: 0,
        y: 0,
        active: false,
        down: false,
      };

      this.bindUI();
      this.bindEvents();
      this.resize();
      this.seedAmbientShards();
      this.startLoop();
    }

    get symmetry() {
      return SYMMETRY_MODES[this.symmetryIndex];
    }

    get palette() {
      return PALETTES[this.paletteIndex];
    }

    bindUI() {
      this.ui = {
        titleOverlay: document.getElementById("titleOverlay"),
        startBtn: document.getElementById("startBtn"),
        fpsValue: document.getElementById("fpsValue"),
        symValue: document.getElementById("symValue"),
        shardValue: document.getElementById("shardValue"),
        paletteValue: document.getElementById("paletteValue"),
        btnSymmetry: document.getElementById("btnSymmetry"),
        btnSymLabel: document.getElementById("btnSymLabel"),
        btnPalette: document.getElementById("btnPalette"),
        btnPalLabel: document.getElementById("btnPalLabel"),
        btnBurst: document.getElementById("btnBurst"),
        btnClear: document.getElementById("btnClear"),
        btnPause: document.getElementById("btnPause"),
      };

      this.ui.startBtn.addEventListener("click", () => this.startGame());
      this.ui.btnSymmetry.addEventListener("click", () => this.cycleSymmetry());
      this.ui.btnPalette.addEventListener("click", () => this.cyclePalette());
      this.ui.btnBurst.addEventListener("click", () => this.emitBurst(0, 0, 18));
      this.ui.btnClear.addEventListener("click", () => this.clearCanvas());
      this.ui.btnPause.addEventListener("click", () => this.togglePause());

      this.syncHUDLabels();
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left - this.centerX;
        this.pointer.y = e.clientY - rect.top - this.centerY;
        this.pointer.active = true;

        if (this.running && !this.paused) {
          this.spawnShard(this.pointer.x, this.pointer.y, this.pointer.down ? 2 : 1);
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left - this.centerX;
        this.pointer.y = e.clientY - rect.top - this.centerY;
        this.pointer.down = true;

        if (this.running && !this.paused) {
          this.emitBurst(this.pointer.x, this.pointer.y, 14);
        }
      });

      window.addEventListener("pointerup", () => {
        this.pointer.down = false;
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.pointer.active = false;
      });

      window.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        if (key === " ") {
          e.preventDefault();
          if (!this.running) {
            this.startGame();
          } else if (!this.paused) {
            this.emitBurst(this.pointer.x, this.pointer.y, 18);
          }
        } else if (key === "p") {
          this.togglePause();
        } else if (key === "c") {
          this.clearCanvas();
        } else if (key === "r") {
          this.cycleSymmetry();
        } else if (key === "s") {
          this.cyclePalette();
        }
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.centerX = this.width / 2;
      this.centerY = this.height / 2;

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.clearCanvas();
    }

    startGame() {
      this.running = true;
      this.paused = false;
      this.ui.titleOverlay.classList.add("hidden");
      this.ui.btnPause.textContent = "Pause";
      this.emitBurst(0, 0, 22);
    }

    togglePause() {
      if (!this.running) return;
      this.paused = !this.paused;
      this.ui.btnPause.textContent = this.paused ? "Resume" : "Pause";
    }

    cycleSymmetry() {
      this.symmetryIndex = (this.symmetryIndex + 1) % SYMMETRY_MODES.length;
      this.syncHUDLabels();
    }

    cyclePalette() {
      this.paletteIndex = (this.paletteIndex + 1) % PALETTES.length;
      this.syncHUDLabels();
    }

    syncHUDLabels() {
      this.ui.symValue.textContent = this.symmetry;
      this.ui.btnSymLabel.textContent = `${this.symmetry}x`;
      this.ui.paletteValue.textContent = this.palette.name;
      this.ui.btnPalLabel.textContent = this.palette.name;
    }

    clearCanvas() {
      this.shards = [];
      this.ctx.fillStyle = "#07090f";
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    pickHue() {
      const hues = this.palette.hues;
      const base = hues[Math.floor(Math.random() * hues.length)];
      return (base + (Math.random() - 0.5) * 18 + 360) % 360;
    }

    spawnShard(x, y, count = 1) {
      for (let i = 0; i < count; i++) {
        if (this.shards.length >= this.maxShards) {
          this.shards.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = 18 + Math.random() * 68;
        const radius = 3 + Math.random() * 8;
        const life = 1.1 + Math.random() * 1.4;
        this.shards.push(
          new SpectralShard(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            radius,
            this.pickHue(),
            life
          )
        );
      }
    }

    emitBurst(x, y, count = 16) {
      for (let i = 0; i < count; i++) {
        if (this.shards.length >= this.maxShards) {
          this.shards.shift();
        }
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 65 + Math.random() * 145;
        const radius = 4 + Math.random() * 9;
        const life = 1.2 + Math.random() * 1.2;
        this.shards.push(
          new SpectralShard(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            radius,
            this.pickHue(),
            life
          )
        );
      }
    }

    seedAmbientShards() {
      this.emitBurst(60, -40, 14);
    }

    startLoop() {
      this.lastTime = performance.now();
      const loop = (now) => {
        const rawDt = (now - this.lastTime) / 1000;
        this.lastTime = now;
        const dt = Math.min(rawDt, 0.05);

        this.fpsAccumulator += rawDt;
        this.fpsFrames += 1;
        if (this.fpsAccumulator >= 0.4) {
          this.fps = Math.round(this.fpsFrames / this.fpsAccumulator);
          this.ui.fpsValue.textContent = this.fps;
          this.fpsAccumulator = 0;
          this.fpsFrames = 0;
        }

        if (!this.paused) {
          this.update(dt);
          this.render();
        }

        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    update(dt) {
      this.time += dt;

      // Gentle ambient motion when on title screen or pointer is idle
      if (!this.running || (!this.pointer.active && Math.random() < dt * 4)) {
        const orbitR = Math.min(this.width, this.height) * 0.16;
        const ax = Math.cos(this.time * 0.85) * orbitR;
        const ay = Math.sin(this.time * 1.15) * orbitR;
        if (Math.random() < dt * 12) {
          this.spawnShard(ax, ay, 1);
        }
      }

      this.shards = this.shards.filter((shard) => shard.update(dt));
      this.ui.shardValue.textContent = this.shards.length;
    }

    render() {
      const ctx = this.ctx;

      // Soft translucent fade for luminous spectroscope trails
      ctx.fillStyle = "rgba(7, 9, 15, 0.14)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.save();
      ctx.translate(this.centerX, this.centerY);

      // Subtle radial guide lines
      const segments = this.symmetry;
      const step = (Math.PI * 2) / segments;
      const maxRadius = Math.hypot(this.centerX, this.centerY);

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

          // Primary reflection
          this.drawPrismShard(ctx, shard.x, shard.y, r, shard.hue, alpha, shard.angle);

          // Mirrored reflection
          ctx.scale(1, -1);
          this.drawPrismShard(ctx, shard.x, shard.y, r, (shard.hue + 24) % 360, alpha, -shard.angle);

          ctx.restore();
        }
      }

      // Central spectroscope aperture core
      const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
      const coreHue = (this.time * 40) % 360;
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

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      console.error("Kaleido Spectroscope: #gameCanvas element not found.");
      return;
    }
    window.kaleidoEngine = new KaleidoEngine(canvas);
  });
})();
