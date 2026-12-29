(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  class Enemy {
    constructor(x, y, vx, vy, radius, hue) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = radius;
      this.hue = hue;
      this.angle = 0;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle += dt * 2.2;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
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
      const angle = Math.random() * Math.PI * 2;
      const x = Math.cos(angle) * spawnRadius;
      const y = Math.sin(angle) * spawnRadius;
      const dirToCenter = Math.atan2(-y, -x);
      const vx = Math.cos(dirToCenter) * speed;
      const vy = Math.sin(dirToCenter) * speed;
      const radius = 11 + Math.random() * 6;
      const hue = 340 + Math.random() * 35; // warm magenta-red threat tone
      this.enemies.push(new Enemy(x, y, vx, vy, radius, hue % 360));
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
