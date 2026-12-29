(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Collision detection utilities (centered coordinate space).
   */
  const Collision = {
    circlesIntersect(ax, ay, ar, bx, by, br) {
      const dx = ax - bx;
      const dy = ay - by;
      const radiusSum = ar + br;
      return dx * dx + dy * dy <= radiusSum * radiusSum;
    },

    /**
     * Checks collisions between spectral shards and enemies,
     * plus enemies hitting the central spectroscope core.
     */
    checkFrame(shards, enemies, coreRadius = 22) {
      const hitEnemyIndices = new Set();
      const coreHitEnemyIndices = new Set();

      for (let eIdx = 0; eIdx < enemies.length; eIdx++) {
        const enemy = enemies[eIdx];

        // Enemy vs center core
        if (this.circlesIntersect(enemy.x, enemy.y, enemy.radius, 0, 0, coreRadius)) {
          coreHitEnemyIndices.add(eIdx);
          continue;
        }

        // Enemy vs spectral shards
        for (let sIdx = 0; sIdx < shards.length; sIdx++) {
          const shard = shards[sIdx];
          if (this.circlesIntersect(enemy.x, enemy.y, enemy.radius, shard.x, shard.y, shard.radius + 4)) {
            hitEnemyIndices.add(eIdx);
            break;
          }
        }
      }

      return { hitEnemyIndices, coreHitEnemyIndices };
    },

    checkPlayerEnemies(player, enemies) {
      if (player.invulnTimer > 0) return new Set();
      const hits = new Set();
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (this.circlesIntersect(player.x, player.y, player.radius, e.x, e.y, e.radius)) {
          hits.add(i);
        }
      }
      return hits;
    },
  };

  window.Kaleido.Collision = Collision;
})();
