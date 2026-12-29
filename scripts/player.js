(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Player character who controls the symmetry shard spectroscope.
   * Coordinates are centered (0, 0 = screen center).
   */
  class Player {
    constructor() {
      this.x = 0;
      this.y = 110;
      this.vx = 0;
      this.vy = 0;
      this.radius = 16;

      this.accel = 1350;
      this.maxSpeed = 320;
      this.friction = 10;

      this.animTime = 0;
      this.invulnTimer = 0;
    }

    reset() {
      this.x = 0;
      this.y = 110;
      this.vx = 0;
      this.vy = 0;
      this.invulnTimer = 0;
    }

    triggerInvulnerability(duration = 1.2) {
      this.invulnTimer = duration;
    }

    update(dt, keys, halfWidth, halfHeight) {
      this.animTime += dt;
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      // WASD / Arrow key input
      let ix = 0;
      let iy = 0;
      if (keys.has("arrowleft") || keys.has("a")) ix -= 1;
      if (keys.has("arrowright") || keys.has("d")) ix += 1;
      if (keys.has("arrowup") || keys.has("w")) iy -= 1;
      if (keys.has("arrowdown") || keys.has("s")) iy += 1;

      if (ix !== 0 && iy !== 0) {
        const inv = 1 / Math.SQRT2;
        ix *= inv;
        iy *= inv;
      }

      // Smooth acceleration & damping
      this.vx += ix * this.accel * dt;
      this.vy += iy * this.accel * dt;

      const damp = Math.exp(-this.friction * dt);
      if (ix === 0) this.vx *= damp;
      if (iy === 0) this.vy *= damp;

      const speed = Math.hypot(this.vx, this.vy);
      if (speed > this.maxSpeed) {
        this.vx = (this.vx / speed) * this.maxSpeed;
        this.vy = (this.vy / speed) * this.maxSpeed;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Clamp to screen boundaries
      const margin = this.radius + 14;
      const boundX = Math.max(margin, halfWidth - margin);
      const boundY = Math.max(margin, halfHeight - margin);

      if (this.x < -boundX) { this.x = -boundX; this.vx = 0; }
      if (this.x > boundX) { this.x = boundX; this.vx = 0; }
      if (this.y < -boundY) { this.y = -boundY; this.vy = 0; }
      if (this.y > boundY) { this.y = boundY; this.vy = 0; }
    }

    render(ctx, centerX, centerY) {
      // Blink during invulnerability
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
        return;
      }

      const px = centerX + this.x;
      const py = centerY + this.y;
      const pulse = 1 + 0.08 * Math.sin(this.animTime * 5);
      const tilt = (this.vx / this.maxSpeed) * 0.25;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tilt);

      // Soft aura
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, this.radius * 2.1);
      aura.addColorStop(0, "rgba(94, 234, 212, 0.35)");
      aura.addColorStop(1, "rgba(94, 234, 212, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Rotating spectroscope ring
      ctx.save();
      ctx.rotate(this.animTime * 1.8);
      ctx.strokeStyle = "rgba(129, 140, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.15 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Central prism-keeper diamond body
      const r = this.radius * 0.85 * pulse;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.2);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(0, r * 1.2);
      ctx.lineTo(-r * 0.9, 0);
      ctx.closePath();
      ctx.fillStyle = "#5eead4";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#eef2ff";
      ctx.stroke();

      ctx.restore();
    }
  }

  window.Kaleido.Player = Player;
})();
