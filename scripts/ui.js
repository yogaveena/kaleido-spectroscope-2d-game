(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Handles HUD updates, main menu navigation, level select, and control buttons.
   */
  class UIManager {
    constructor(actions, levels = []) {
      this.actions = actions;
      this.el = {
        titleOverlay: document.getElementById("titleOverlay"),
        mainMenuPanel: document.getElementById("mainMenuPanel"),
        instructionsPanel: document.getElementById("instructionsPanel"),
        levelsPanel: document.getElementById("levelsPanel"),
        exitPanel: document.getElementById("exitPanel"),
        winPanel: document.getElementById("winPanel"),
        losePanel: document.getElementById("losePanel"),
        winSummary: document.getElementById("winSummary"),
        loseSummary: document.getElementById("loseSummary"),
        btnWinRetry: document.getElementById("btnWinRetry"),
        btnWinMenu: document.getElementById("btnWinMenu"),
        btnLoseRetry: document.getElementById("btnLoseRetry"),
        btnLoseMenu: document.getElementById("btnLoseMenu"),
        levelGrid: document.getElementById("levelGrid"),

        btnMenuPlay: document.getElementById("btnMenuPlay"),
        btnMenuLevels: document.getElementById("btnMenuLevels"),
        btnMenuInstructions: document.getElementById("btnMenuInstructions"),
        btnMenuExit: document.getElementById("btnMenuExit"),
        btnBackFromInstructions: document.getElementById("btnBackFromInstructions"),
        btnBackFromLevels: document.getElementById("btnBackFromLevels"),
        btnReturnFromExit: document.getElementById("btnReturnFromExit"),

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

      this.renderLevelGrid(levels);
      this.bindButtons();
    }

    showPanel(panelName) {
      const panels = {
        main: this.el.mainMenuPanel,
        instructions: this.el.instructionsPanel,
        levels: this.el.levelsPanel,
        exit: this.el.exitPanel,
        win: this.el.winPanel,
        lose: this.el.losePanel,
      };
      Object.entries(panels).forEach(([key, node]) => {
        if (node) node.classList.toggle("hidden", key !== panelName);
      });
    }

    renderLevelGrid(levels) {
      if (!this.el.levelGrid) return;
      this.el.levelGrid.innerHTML = "";
      levels.forEach((lvl) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-level";
        btn.innerHTML = `
          <span class="btn-level-title">${lvl.id}. ${lvl.name}</span>
          <span class="btn-level-meta">${lvl.symmetry}x Symmetry &bull; Goal ${lvl.targetScore}</span>
        `;
        btn.addEventListener("click", () => this.actions.onStart(lvl.id));
        this.el.levelGrid.appendChild(btn);
      });
    }

    bindButtons() {
      if (this.el.btnMenuPlay) this.el.btnMenuPlay.addEventListener("click", () => this.actions.onStart(1));
      if (this.el.btnMenuLevels) this.el.btnMenuLevels.addEventListener("click", () => this.showPanel("levels"));
      if (this.el.btnMenuInstructions) this.el.btnMenuInstructions.addEventListener("click", () => this.showPanel("instructions"));
      if (this.el.btnMenuExit) {
        this.el.btnMenuExit.addEventListener("click", () => {
          this.showPanel("exit");
          if (this.actions.onExit) this.actions.onExit();
        });
      }
      if (this.el.btnBackFromInstructions) this.el.btnBackFromInstructions.addEventListener("click", () => this.showPanel("main"));
      if (this.el.btnBackFromLevels) this.el.btnBackFromLevels.addEventListener("click", () => this.showPanel("main"));
      if (this.el.btnReturnFromExit) this.el.btnReturnFromExit.addEventListener("click", () => this.showPanel("main"));
      if (this.el.btnWinRetry) this.el.btnWinRetry.addEventListener("click", () => this.actions.onStart(1));
      if (this.el.btnWinMenu) this.el.btnWinMenu.addEventListener("click", () => this.showPanel("main"));
      if (this.el.btnLoseRetry) this.el.btnLoseRetry.addEventListener("click", () => this.actions.onStart(1));
      if (this.el.btnLoseMenu) this.el.btnLoseMenu.addEventListener("click", () => this.showPanel("main"));

      if (this.el.btnSymmetry) this.el.btnSymmetry.addEventListener("click", () => this.actions.onCycleSymmetry());
      if (this.el.btnPalette) this.el.btnPalette.addEventListener("click", () => this.actions.onCyclePalette());
      if (this.el.btnBurst) this.el.btnBurst.addEventListener("click", () => this.actions.onBurst());
      if (this.el.btnClear) this.el.btnClear.addEventListener("click", () => this.actions.onClear());
      if (this.el.btnPause) this.el.btnPause.addEventListener("click", () => this.actions.onTogglePause());
    }

    hideOverlay() {
      if (this.el.titleOverlay) this.el.titleOverlay.classList.add("hidden");
    }

    showResult(type, { score, timeText, reason }) {
      if (this.el.titleOverlay) this.el.titleOverlay.classList.remove("hidden");
      if (type === "win") {
        if (this.el.winSummary) {
          this.el.winSummary.textContent = `All Elemental Locks unlocked! Score: ${score} • Time: ${timeText}`;
        }
        this.showPanel("win");
      } else {
        if (this.el.loseSummary) {
          this.el.loseSummary.textContent = `${reason} Final Score: ${score}`;
        }
        this.showPanel("lose");
      }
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
