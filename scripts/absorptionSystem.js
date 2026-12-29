(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  const BANDS = [
    { name: "Red", wavelength: "656 nm", color: "#ef4444" },
    { name: "Orange", wavelength: "605 nm", color: "#f97316" },
    { name: "Yellow", wavelength: "587 nm", color: "#eab308" },
    { name: "Green", wavelength: "518 nm", color: "#22c55e" },
    { name: "Blue", wavelength: "465 nm", color: "#3b82f6" },
    { name: "Violet", wavelength: "410 nm", color: "#a855f7" },
  ];

  const ELEMENTAL_LOCKS = [
    { name: "Hydrogen Lock", wavelength: "656 nm", hue: 0, pattern: [1, 0, 0, 1, 0, 0] },
    { name: "Helium Lock", wavelength: "587 nm", hue: 48, pattern: [0, 1, 1, 0, 1, 1] },
    { name: "Neon Lock", wavelength: "518 nm", hue: 140, pattern: [1, 1, 0, 1, 0, 1] },
    { name: "Prism Core Lock", wavelength: "410 nm", hue: 278, pattern: [1, 1, 1, 1, 1, 1] },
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

    reset(startLockIndex = 0) {
      this.lockIndex = startLockIndex;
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
      const solved = this.currentLock;
      this.solvedLockName = solved.name;
      this.solvedHue = solved.hue;
      this.lockIndex = (this.lockIndex + 1) % ELEMENTAL_LOCKS.length;
      this.unlockedFlash = 1.0;
    }

    renderSuccessAnimation(ctx, centerX, centerY) {
      if (this.unlockedFlash <= 0) return;

      const progress = 1 - this.unlockedFlash;
      const radius = 50 + progress * 240;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Expanding glowing ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `hsla(${this.solvedHue || 160}, 95%, 68%, ${this.unlockedFlash * 0.85})`;
      ctx.lineWidth = 6 * this.unlockedFlash;
      ctx.stroke();

      // Glowing unlock text
      ctx.font = "700 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(238, 242, 255, ${this.unlockedFlash})`;
      ctx.fillText(`${this.solvedLockName || "Lock"} Unlocked!`, centerX, centerY - 60 - progress * 25);

      ctx.restore();
    }
  }

  window.Kaleido.AbsorptionSystem = AbsorptionSystem;
})();
