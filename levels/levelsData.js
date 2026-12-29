(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Level definitions for Kaleido Spectroscope.
   * Add new levels here without modifying engine logic.
   */
  window.Kaleido.LEVELS = [
    {
      id: 1,
      name: "Prismatic Entry",
      symmetry: 6,
      paletteIndex: 0,
      targetScore: 150,
      enemySpawnRate: 2.2,
      enemySpeed: 70,
      maxEnemies: 6,
    },
    {
      id: 2,
      name: "Aurora Drift",
      symmetry: 8,
      paletteIndex: 1,
      targetScore: 350,
      enemySpawnRate: 1.7,
      enemySpeed: 95,
      maxEnemies: 9,
    },
    {
      id: 3,
      name: "Solar Refraction",
      symmetry: 12,
      paletteIndex: 2,
      targetScore: 600,
      enemySpawnRate: 1.35,
      enemySpeed: 120,
      maxEnemies: 12,
    },
    {
      id: 4,
      name: "Neon Convergence",
      symmetry: 16,
      paletteIndex: 3,
      targetScore: 950,
      enemySpawnRate: 1.05,
      enemySpeed: 145,
      maxEnemies: 15,
    },
  ];
})();
