(() => {
  "use strict";
  const K = window.Kaleido;

  /**
   * Main game bootstrapper wiring all modular subsystems together.
   */
  class KaleidoGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");

      this.width = 0;
      this.height = 0;
      this.centerX = 0;
      this.centerY = 0;
      this.dpr = 1;

      this.lastTime = 0;
      this.fpsAccumulator = 0;
      this.fpsFrames = 0;

      this.state = new K.GameState();
      this.audio = new K.AudioManager();
      this.environment = new K.Environment2D();
      this.player = new K.Player();
      this.spectroscope = new K.Spectroscope();
      this.absorption = new K.AbsorptionSystem();
      this.tutorial = new K.TutorialManager();
      this.enemies = new K.EnemyManager();
      this.levelManager = new K.LevelManager(K.LEVELS);

      this.ui = new K.UIManager(
        {
          onStart: (levelId = 1) => this.startGame(levelId),
          onExit: () => this.exitGame(),
          onCycleSymmetry: () => this.cycleSymmetry(),
          onCyclePalette: () => this.cyclePalette(),
          onBurst: () => this.spectroscope.emitBurst(0, 0, 18),
          onClear: () => this.clearCanvas(),
          onTogglePause: () => this.togglePause(),
        },
        K.LEVELS
      );

      this.controls = new K.PlayerControls(
        canvas,
        () => ({ x: this.centerX, y: this.centerY }),
        {
          onMove: (x, y, down, shiftKey) => {
            if (this.state.isPlaying()) {
              const overCrystal = this.spectroscope.handlePointerMove(x, y, down, shiftKey);
              if (overCrystal && down) this.tutorial.markPracticed("rotation");
              if (!overCrystal) {
                this.spectroscope.spawnShard(x, y, down ? 2 : 1);
              }
            }
          },
          onBurst: (x, y, shiftKey) => {
            if (this.state.isPlaying()) {
              const clickedCrystal = this.spectroscope.handlePointerDown(x, y, shiftKey);
              if (clickedCrystal) {
                this.state.addNoise(10);
                this.audio.playRotate();
                this.tutorial.markPracticed("rotation");
              } else {
                this.spectroscope.emitBurst(x, y, 14);
                this.state.addNoise(24);
                this.audio.playDispersion();
                this.enemies.notifySound(x, y);
                this.tutorial.markPracticed("dispersion");
              }
            }
          },
          onSpace: (x, y) => {
            if (!this.state.isPlaying()) this.startGame();
            else {
              this.spectroscope.emitBurst(x, y, 18);
              this.state.addNoise(28);
              this.audio.playDispersion();
              this.enemies.notifySound(x, y);
              this.tutorial.markPracticed("dispersion");
            }
          },
          onPause: () => this.togglePause(),
          onClear: () => this.clearCanvas(),
          onCycleSymmetry: () => this.cycleSymmetry(),
          onCyclePalette: () => this.cyclePalette(),
        }
      );

      const btnRestart = document.getElementById("btnRestart");
      if (btnRestart) {
        btnRestart.addEventListener("click", () => {
          this.startGame(this.state.level || 1);
        });
      }

      const btnMute = document.getElementById("btnMute");
      if (btnMute) {
        btnMute.addEventListener("click", () => {
          const muted = this.audio.toggleMute();
          btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
        });
      }

      window.addEventListener("pointerup", () => this.spectroscope.handlePointerUp());
      window.addEventListener("resize", () => this.resize());
      this.resize();
      this.syncUI();
      this.spectroscope.emitBurst(60, -40, 14);
      this.startLoop();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.centerX = this.width / 2;
      this.centerY = this.height / 2;

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.clearCanvas();
    }

    startGame(levelId = 1) {
      this.state.reset();
      this.player.reset();
      this.absorption.reset(levelId >= 2 ? 1 : 0);
      this.enemies.clear();
      const lvl = this.levelManager.setLevel(levelId);
      this.state.level = lvl.id;
      this.spectroscope.setSymmetryValue(lvl.symmetry);
      this.spectroscope.setPaletteIndex(lvl.paletteIndex);
      this.spectroscope.initCrystals(lvl.crystalCount || 6);
      this.spectroscope.setNetworkMode(Boolean(lvl.networkLinks));
      if (lvl.id === 1) this.tutorial.start();
      else this.tutorial.stop();
      this.ui.hideOverlay();
      this.ui.setPauseLabel(false);
      this.audio.startBGM();
      this.spectroscope.emitBurst(0, 0, 22);
      this.syncUI();
    }

    exitGame() {
      this.state.setMode("title");
      this.enemies.clear();
    }

    togglePause() {
      if (this.state.mode === "playing") {
        this.state.setMode("paused");
        this.ui.setPauseLabel(true);
      } else if (this.state.mode === "paused") {
        this.state.setMode("playing");
        this.ui.setPauseLabel(false);
      }
    }

    cycleSymmetry() {
      this.spectroscope.cycleSymmetry();
      this.syncUI();
    }

    cyclePalette() {
      this.spectroscope.cyclePalette();
      this.syncUI();
    }

    clearCanvas() {
      this.spectroscope.clear();
      this.ctx.fillStyle = "#07090f";
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    syncUI() {
      this.ui.updateSpectroscope(this.spectroscope.symmetry, this.spectroscope.palette.name);
      this.ui.updateStats({
        fps: this.state.fps,
        shards: this.spectroscope.shards.length,
        score: this.state.score,
        level: this.state.level,
        lives: this.state.lives,
      });

      const mins = String(Math.floor(this.state.time / 60)).padStart(2, "0");
      const secs = String(Math.floor(this.state.time % 60)).padStart(2, "0");
      const timerEl = document.getElementById("timerValue");
      const objEl = document.getElementById("objectiveValue");
      const locksEl = document.getElementById("locksCompletedValue");
      if (timerEl) timerEl.textContent = `${mins}:${secs}`;
      if (objEl) objEl.textContent = `Solve ${this.absorption.currentLock.name}`;
      if (locksEl) locksEl.textContent = `${this.absorption.lockIndex}`;

      const noiseVal = Math.round(this.state.noise);
      const noiseEl = document.getElementById("noiseValue");
      const noiseFill = document.getElementById("noiseFill");
      if (noiseEl) noiseEl.textContent = `${noiseVal}%`;
      if (noiseFill) {
        noiseFill.style.width = `${noiseVal}%`;
        noiseFill.style.backgroundColor =
          noiseVal >= 85 ? "#fb7185" : noiseVal >= 55 ? "#fbbf24" : "#5eead4";
      }
    }

    startLoop() {
      this.lastTime = performance.now();
      const loop = (now) => {
        const rawDt = (now - this.lastTime) / 1000;
        this.lastTime = now;
        const dt = Math.min(rawDt, 0.05);

        this.fpsAccumulator += rawDt;
        this.fpsFrames += 1;
        if (this.fpsAccumulator >= 0.4) {
          this.state.fps = Math.round(this.fpsFrames / this.fpsAccumulator);
          this.fpsAccumulator = 0;
          this.fpsFrames = 0;
        }

        if (!this.state.isPaused()) {
          this.update(dt);
          this.render();
        }

        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    update(dt) {
      this.state.time += dt;

      // Ambient motion on title screen or when pointer is idle
      if (!this.state.isPlaying() || (!this.controls.pointer.active && Math.random() < dt * 4)) {
        const orbitR = Math.min(this.width, this.height) * 0.16;
        const ax = Math.cos(this.state.time * 0.85) * orbitR;
        const ay = Math.sin(this.state.time * 1.15) * orbitR;
        if (Math.random() < dt * 12) this.spectroscope.spawnShard(ax, ay, 1);
      }

      this.spectroscope.update(dt);

      if (this.state.isPlaying()) {
        this.player.update(dt, this.controls.keys, this.centerX, this.centerY);

        // Prevent invalid movement through environmental crystals & central core
        K.Collision.resolveCircleStatic(this.player, 0, 0, 22);
        const envColliders = this.environment.getColliders(this.width, this.height);
        for (let i = 0; i < envColliders.length; i++) {
          const c = envColliders[i];
          K.Collision.resolveCircleStatic(this.player, c.x, c.y, c.r);
        }
        for (let i = 0; i < this.spectroscope.crystals.length; i++) {
          const cr = this.spectroscope.crystals[i];
          K.Collision.resolveCircleStatic(this.player, cr.x, cr.y, cr.radius);
        }
        const playerSpeed = Math.hypot(this.player.vx, this.player.vy);
        if (playerSpeed > 25) {
          this.tutorial.markPracticed("movement");
          if (playerSpeed > 120) this.state.addNoise(18 * dt);
        }
        this.state.decayNoise(dt);

        if (this.state.noise >= 85) {
          this.enemies.alertAllSentries();
        }
        if (this.state.noise >= 100) {
          const remaining = this.state.loseLife(1);
          this.audio.playWarning();
          this.state.noise = 50;
          this.player.triggerInvulnerability(1.2);
          if (remaining === 0) {
            this.triggerGameOver("Noise detection threshold exceeded.");
            return;
          }
        }

        const spawnRadius = Math.hypot(this.centerX, this.centerY) + 24;
        this.enemies.update(dt, this.levelManager.current, spawnRadius);
        this.enemies.checkPlayerDisturbance(this.player);

        const { hitEnemyIndices, coreHitEnemyIndices } = K.Collision.checkFrame(
          this.spectroscope.shards,
          this.enemies.enemies
        );

        const playerHits = K.Collision.checkPlayerEnemies(this.player, this.enemies.enemies);
        if (playerHits.size > 0) {
          this.state.loseLife(1);
          this.player.triggerInvulnerability(1.2);
          this.enemies.removeIndices(playerHits);
        }

        if (hitEnemyIndices.size > 0) {
          this.state.addScore(hitEnemyIndices.size * 25);
          this.enemies.removeIndices(hitEnemyIndices);

          const nextLevel = this.levelManager.checkAdvance(this.state.score);
          if (nextLevel) {
            this.state.level = nextLevel.id;
            this.audio.playLevelComplete();
            this.spectroscope.setSymmetryValue(nextLevel.symmetry);
            this.spectroscope.setPaletteIndex(nextLevel.paletteIndex);
            this.spectroscope.initCrystals(nextLevel.crystalCount || 6);
            this.spectroscope.setNetworkMode(Boolean(nextLevel.networkLinks));
            this.spectroscope.emitBurst(0, 0, 26);
          }
        }

        if (coreHitEnemyIndices.size > 0) {
          this.state.loseLife(coreHitEnemyIndices.size);
          this.enemies.removeIndices(coreHitEnemyIndices);
        }

        const lockEval = this.absorption.evaluate(this.spectroscope.crystals, this.spectroscope.symmetry, dt);
        this.renderLockPanel(lockEval);
        if (lockEval.isComplete) {
          this.state.addScore(150);
          this.audio.playUnlock();
          this.spectroscope.emitBurst(0, 0, 24);
          this.absorption.advanceLock();
          this.tutorial.markPracticed("lock");
          if (this.absorption.lockIndex === 0) {
            this.triggerWin();
            return;
          }
        }
      }

      this.syncUI();
    }

    renderLockPanel(lockEval) {
      const panel = document.getElementById("lockPanel");
      const nameEl = document.getElementById("lockName");
      const statusEl = document.getElementById("lockStatus");
      const barsEl = document.getElementById("lockBars");
      if (!panel || !barsEl) return;

      nameEl.textContent = `${lockEval.lockName} (${this.absorption.currentLock.wavelength})`;
      statusEl.textContent = lockEval.isComplete
        ? "Unlocked!"
        : `${lockEval.matchedCount}/${lockEval.totalRequired} Matched`;

      panel.classList.toggle("matched", lockEval.isComplete);
      panel.classList.toggle("mismatch", !lockEval.isComplete);

      barsEl.innerHTML = "";
      lockEval.bandStates.forEach((b) => {
        const div = document.createElement("div");
        div.className = "lock-bar";
        if (b.required) div.classList.add("required");
        if (b.active) {
          div.style.backgroundColor = b.color;
          div.classList.add(b.matched ? "correct" : "incorrect");
        }
        barsEl.appendChild(div);
      });
    }

    triggerWin() {
      this.state.setMode("win");
      this.audio.playLevelComplete();
      const mins = String(Math.floor(this.state.time / 60)).padStart(2, "0");
      const secs = String(Math.floor(this.state.time % 60)).padStart(2, "0");
      this.ui.showResult("win", { score: this.state.score, timeText: `${mins}:${secs}` });
    }

    triggerGameOver(reason) {
      this.state.setMode("gameover");
      this.audio.playWarning();
      this.ui.showResult("lose", { score: this.state.score, reason });
    }

    render() {
      this.environment.render(this.ctx, this.width, this.height, this.state.time);
      this.spectroscope.render(this.ctx, this.width, this.height, this.centerX, this.centerY, this.state.time);
      this.enemies.render(this.ctx, this.centerX, this.centerY);
      if (this.state.isPlaying()) {
        this.player.render(this.ctx, this.centerX, this.centerY);
        this.absorption.renderSuccessAnimation(this.ctx, this.centerX, this.centerY);

        const lvl = this.levelManager.current;
        if (lvl.isGuided && lvl.guideText) {
          this.ctx.save();
          this.ctx.font = "500 13px system-ui, sans-serif";
          this.ctx.textAlign = "center";
          this.ctx.fillStyle = "rgba(238, 242, 255, 0.78)";
          this.ctx.fillText(lvl.guideText, this.centerX, this.height - 74);
          this.ctx.restore();
        }
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      console.error("Kaleido Spectroscope: #gameCanvas element not found.");
      return;
    }
    window.kaleidoGame = new KaleidoGame(canvas);
  });
})();
