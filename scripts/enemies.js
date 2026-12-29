(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  class Enemy {
    constructor(x, y, vx, vy, radius, hue, isSentry = false) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = radius;
      this.hue = hue;
      this.angle = 0;
      this.isSentry = isSentry;
      this.alertTimer = 0;
      this.patrolBound = 120;
    }

    alertToSound(sx, sy, maxDist = 240) {
      if (!this.isSentry) return;
      const dist = Math.hypot(sx - this.x, sy - this.y);
      if (dist > maxDist) return;
      this.alertTimer = 1.6;
      const dir = Math.atan2(sy - this.y, sx - this.x);
      const speed = Math.hypot(this.vx, this.vy) || 65;
      this.vx = Math.cos(dir) * speed * 1.15;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle += dt * 2.2;

      if (this.alertTimer > 0) {
        this.alertTimer = Math.max(0, this.alertTimer - dt);
      }

      if (this.isSentry) {
        if (this.x > this.patrolBound || this.x < -this.patrolBound) {
          this.vx *= -1;
          this.x = Math.max(-this.patrolBound, Math.min(this.patrolBound, this.x));
        }
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      if (this.isSentry && this.alertTimer > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 8 + (1.6 - this.alertTimer) * 14, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 191, 36, ${this.alertTimer * 0.55})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Floating '!' warning indicator
        ctx.save();
        ctx.font = "700 14px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(251, 191, 36, ${Math.min(1, this.alertTimer)})`;
        ctx.fillText("!", 0, -this.radius - 10);
        ctx.restore();
      }

      ctx.rotate(this.angle);

      ctx.strokeStyle = `hsla(${this.hue}, 90%, 62%, 0.95)`;
      ctx.fillStyle = `hsla(${this.hue}, 90%, 50%, 0.28)`;
      ctx.lineWidth = 2;

      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i++) {
        const a = (Math.PI * 2 * i) / sides;
        const px = Math.cos(a) * this.radius;
        const py = Math.sin(a) * this.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Spawns, updates, and renders drifting prismatic enemies.
   */
  class EnemyManager {
    constructor() {
      this.enemies = [];
      this.spawnTimer = 0;
    }

    clear() {
      this.enemies = [];
      this.spawnTimer = 0;
    }

    spawn(spawnRadius, speed) {
      // Alternate between outer seekers and walkway sound-sensitive sentries
      if (Math.random() < 0.45) {
        const y = 75 + Math.random() * 140;
        const x = (Math.random() < 0.5 ? -1 : 1) * 90;
        const vx = (x < 0 ? 1 : -1) * speed * 0.85;
        this.enemies.push(new Enemy(x, y, vx, 0, 13, 35, true));
        return;
      }

      const angle = Math.random() * Math.PI * 2;
      const x = Math.cos(angle) * spawnRadius;
      const y = Math.sin(angle) * spawnRadius;
      const dirToCenter = Math.atan2(-y, -x);
      const vx = Math.cos(dirToCenter) * speed;
      const vy = Math.sin(dirToCenter) * speed;
      const radius = 11 + Math.random() * 6;
      const hue = 340 + Math.random() * 35; // warm magenta-red threat tone
      this.enemies.push(new Enemy(x, y, vx, vy, radius, hue % 360, false));
    }

    notifySound(sx, sy) {
      for (const enemy of this.enemies) {
        enemy.alertToSound(sx, sy, 240);
      }
    }

    alertAllSentries() {
      for (const enemy of this.enemies) {
        if (enemy.isSentry) enemy.alertTimer = 1.6;
      }
    }

    checkPlayerDisturbance(player) {
      const speed = Math.hypot(player.vx, player.vy);
      if (speed < 90) return;
      for (const enemy of this.enemies) {
        enemy.alertToSound(player.x, player.y, 140);
      }
    }

    update(dt, levelConfig, spawnRadius) {
      this.spawnTimer += dt;
      if (this.spawnTimer >= levelConfig.enemySpawnRate && this.enemies.length < levelConfig.maxEnemies) {
        this.spawnTimer = 0;
        this.spawn(spawnRadius, levelConfig.enemySpeed);
      }

      for (const enemy of this.enemies) {
        enemy.update(dt);
      }
    }

    removeIndices(indexSet) {
      if (indexSet.size === 0) return;
      this.enemies = this.enemies.filter((_, idx) => !indexSet.has(idx));
    }

    render(ctx, centerX, centerY) {
      ctx.save();
      ctx.translate(centerX, centerY);
      for (const enemy of this.enemies) {
        enemy.draw(ctx);
      }
      ctx.restore();
    }
  }

  window.Kaleido.EnemyManager = EnemyManager;
})();
