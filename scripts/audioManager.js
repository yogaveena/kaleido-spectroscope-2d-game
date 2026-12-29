(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Procedural Web Audio API synthesizer for ambient background music
   * and crystalline sound effects, with optional Mute toggle.
   */
  class AudioManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopBGM();
      } else {
        this.startBGM();
      }
      return this.muted;
    }

    playTone(freq, duration = 0.2, type = "sine", volume = 0.08, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    startBGM() {
      if (this.muted || this.bgmTimer) return;
      this.init();
      const chords = [
        [220, 277.18, 329.63], // A minor/major pad
        [196, 246.94, 293.66], // G
        [174.61, 220, 261.63], // F
        [164.81, 196, 246.94], // Em
      ];
      this.bgmTimer = setInterval(() => {
        if (this.muted) return;
        const chord = chords[this.bgmStep % chords.length];
        chord.forEach((f) => this.playTone(f, 1.8, "sine", 0.022));
        this.bgmStep += 1;
      }, 2000);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    playRotate() {
      this.playTone(660, 0.12, "triangle", 0.06);
      this.playTone(880, 0.14, "sine", 0.04, 0.04);
    }

    playDispersion() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone(f, 0.18, "sine", 0.045, idx * 0.035);
      });
    }

    playUnlock() {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        this.playTone(f, 0.45, "triangle", 0.07, idx * 0.06);
      });
    }

    playWarning() {
      this.playTone(240, 0.14, "sawtooth", 0.04);
      this.playTone(190, 0.18, "sawtooth", 0.04, 0.14);
    }

    playLevelComplete() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        this.playTone(f, 0.35, "triangle", 0.07, idx * 0.08);
      });
    }
  }

  window.Kaleido.AudioManager = AudioManager;
})();
