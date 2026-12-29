(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Handles HUD updates, overlays, and control button bindings.
   */
  class UIManager {
    constructor(actions) {
      this.actions = actions;
      this.el = {
        titleOverlay: document.getElementById("titleOverlay"),
        startBtn: document.getElementById("startBtn"),
        fpsValue: document.getElementById("fpsValue"),
        symValue: document.getElementById("symValue"),
        shardValue: document.getElementById("shardValue"),
        paletteValue: document.getElementById("paletteValue"),
        scoreValue: document.getElementById("scoreValue"),
        levelValue: document.getElementById("levelValue"),
        livesValue: document.getElementById("livesValue"),
        btnSymmetry: document.getElementById("btnSymmetry"),
        btnSymLabel: document.getElementById("btnSymLabel"),
        btnPalette: document.getElementById("btnPalette"),
        btnPalLabel: document.getElementById("btnPalLabel"),
        btnBurst: document.getElementById("btnBurst"),
        btnClear: document.getElementById("btnClear"),
        btnPause: document.getElementById("btnPause"),
      };

      this.bindButtons();
    }

    bindButtons() {
      if (this.el.startBtn) this.el.startBtn.addEventListener("click", () => this.actions.onStart());
      if (this.el.btnSymmetry) this.el.btnSymmetry.addEventListener("click", () => this.actions.onCycleSymmetry());
      if (this.el.btnPalette) this.el.btnPalette.addEventListener("click", () => this.actions.onCyclePalette());
      if (this.el.btnBurst) this.el.btnBurst.addEventListener("click", () => this.actions.onBurst());
      if (this.el.btnClear) this.el.btnClear.addEventListener("click", () => this.actions.onClear());
      if (this.el.btnPause) this.el.btnPause.addEventListener("click", () => this.actions.onTogglePause());
    }

    hideOverlay() {
      if (this.el.titleOverlay) this.el.titleOverlay.classList.add("hidden");
    }

    setPauseLabel(paused) {
      if (this.el.btnPause) this.el.btnPause.textContent = paused ? "Resume" : "Pause";
    }

    updateSpectroscope(symmetry, paletteName) {
      if (this.el.symValue) this.el.symValue.textContent = symmetry;
      if (this.el.btnSymLabel) this.el.btnSymLabel.textContent = `${symmetry}x`;
      if (this.el.paletteValue) this.el.paletteValue.textContent = paletteName;
      if (this.el.btnPalLabel) this.el.btnPalLabel.textContent = paletteName;
    }

    updateStats({ fps, shards, score, level, lives }) {
      if (this.el.fpsValue && fps !== undefined) this.el.fpsValue.textContent = fps;
      if (this.el.shardValue && shards !== undefined) this.el.shardValue.textContent = shards;
      if (this.el.scoreValue && score !== undefined) this.el.scoreValue.textContent = score;
      if (this.el.levelValue && level !== undefined) this.el.levelValue.textContent = level;
      if (this.el.livesValue && lives !== undefined) this.el.livesValue.textContent = lives;
    }
  }

  window.Kaleido.UIManager = UIManager;
})();
