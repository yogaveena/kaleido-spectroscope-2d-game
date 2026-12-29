(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Manages level progression and active level configuration.
   */
  class LevelManager {
    constructor(levels) {
      this.levels = levels || [];
      this.currentIndex = 0;
    }

    get current() {
      return this.levels[this.currentIndex] || this.levels[0];
    }

    reset() {
      this.currentIndex = 0;
      return this.current;
    }

    setLevel(levelId) {
      const idx = this.levels.findIndex((lvl) => lvl.id === levelId);
      this.currentIndex = idx !== -1 ? idx : 0;
      return this.current;
    }

    checkAdvance(score) {
      const next = this.levels[this.currentIndex + 1];
      if (next && score >= this.current.targetScore) {
        this.currentIndex += 1;
        return this.current;
      }
      return null;
    }
  }

  window.Kaleido.LevelManager = LevelManager;
})();
