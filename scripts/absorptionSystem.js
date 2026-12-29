(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  const BANDS = [
    { name: "Red", color: "#ef4444" },
    { name: "Orange", color: "#f97316" },
    { name: "Yellow", color: "#eab308" },
    { name: "Green", color: "#22c55e" },
    { name: "Blue", color: "#3b82f6" },
    { name: "Violet", color: "#a855f7" },
  ];

  const ELEMENTAL_LOCKS = [
    { name: "Hydrogen Lock", pattern: [1, 0, 0, 1, 1, 0] },
    { name: "Helium Lock", pattern: [0, 1, 1, 0, 1, 1] },
    { name: "Neon Lock", pattern: [1, 1, 0, 1, 0, 1] },
    { name: "Prism Core Lock", pattern: [1, 1, 1, 1, 1, 1] },
  ];

  /**
   * Absorption Line Matching System for Elemental Locks.
   */
  class AbsorptionSystem {
    constructor() {
      this.lockIndex = 0;
      this.currentPattern = [0, 0, 0, 0, 0, 0];
      this.unlockedFlash = 0;
    }

    get currentLock() {
      return ELEMENTAL_LOCKS[this.lockIndex % ELEMENTAL_LOCKS.length];
    }

    reset() {
      this.lockIndex = 0;
      this.unlockedFlash = 0;
    }

    /**
     * Derives active spectral bands from the spectroscope's crystal angles
     * and symmetry mode, then compares against the target elemental lock.
     */
    evaluate(crystals, symmetry, dt) {
      if (this.unlockedFlash > 0) {
        this.unlockedFlash = Math.max(0, this.unlockedFlash - dt);
      }

      const active = [0, 0, 0, 0, 0, 0];
      for (let i = 0; i < crystals.length; i++) {
        const c = crystals[i];
        // Map crystal angle + symmetry into spectral band activation
        const norm = ((c.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const bandIdx = Math.floor((norm / (Math.PI * 2)) * BANDS.length) % BANDS.length;
        active[bandIdx] = 1;
        if (symmetry >= 12) {
          active[(bandIdx + 3) % BANDS.length] = 1;
        }
      }

      this.currentPattern = active;

      const target = this.currentLock.pattern;
      let matchedCount = 0;
      let totalRequired = 0;
      const bandStates = BANDS.map((band, idx) => {
        const req = target[idx] === 1;
        const has = active[idx] === 1;
        if (req) totalRequired++;
        if (req && has) matchedCount++;
        return {
          name: band.name,
          color: band.color,
          required: req,
          active: has,
          matched: req === has,
        };
      });

      const isComplete = target.every((v, idx) => v === active[idx]);
      return {
        lockName: this.currentLock.name,
        bandStates,
        matchedCount,
        totalRequired,
        isComplete,
      };
    }

    advanceLock() {
      this.lockIndex = (this.lockIndex + 1) % ELEMENTAL_LOCKS.length;
      this.unlockedFlash = 1.0;
    }
  }

  window.Kaleido.AbsorptionSystem = AbsorptionSystem;
})();
