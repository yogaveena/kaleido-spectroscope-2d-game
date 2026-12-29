(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Centralized game state management.
   */
  class GameState {
    constructor() {
      this.mode = "title"; // "title" | "playing" | "paused" | "gameover"
      this.score = 0;
      this.lives = 3;
      this.level = 1;
      this.combo = 0;
      this.fps = 60;
      this.time = 0;
      this.noise = 0;
    }

    reset() {
      this.mode = "playing";
      this.score = 0;
      this.lives = 3;
      this.level = 1;
      this.combo = 0;
      this.time = 0;
      this.noise = 0;
    }

    addNoise(amount) {
      this.noise = Math.min(100, this.noise + amount);
    }

    decayNoise(dt) {
      this.noise = Math.max(0, this.noise - dt * 16);
    }

    addScore(points) {
      this.score += points;
    }

    loseLife(amount = 1) {
      this.lives = Math.max(0, this.lives - amount);
      this.combo = 0;
      if (this.lives === 0) {
        this.mode = "gameover";
      }
      return this.lives;
    }

    setMode(mode) {
      this.mode = mode;
    }

    isPlaying() {
      return this.mode === "playing";
    }

    isPaused() {
      return this.mode === "paused";
    }
  }

  window.Kaleido.GameState = GameState;
})();
