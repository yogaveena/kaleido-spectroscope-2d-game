(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  const TUTORIAL_STEPS = [
    {
      id: "movement",
      title: "Step 1: Movement",
      text: "Use WASD or Arrow Keys to move the Prism Keeper around the sanctuary.",
      actionLabel: "Practice moving, then click Next",
    },
    {
      id: "rotation",
      title: "Step 2: Shard Rotation",
      text: "Click or drag a glowing crystal shard to rotate its angle and redirect the beam.",
      actionLabel: "Rotate a shard, then click Next",
    },
    {
      id: "dispersion",
      title: "Step 3: Light Dispersion",
      text: "Each crystal separates light into Red, Orange, Yellow, Green, Blue, and Violet rays. Press Space for a burst!",
      actionLabel: "Try a burst, then click Next",
    },
    {
      id: "lock",
      title: "Step 4: Elemental Lock Matching",
      text: "Rotate the shards until your active spectral bands match the Hydrogen Lock on the top-right.",
      actionLabel: "Finish Tutorial",
    },
  ];

  /**
   * Interactive step-by-step tutorial for Level 1.
   */
  class TutorialManager {
    constructor() {
      this.active = false;
      this.stepIndex = 0;
      this.practiced = false;

      this.card = document.getElementById("tutorialCard");
      this.titleEl = document.getElementById("tutorialTitle");
      this.textEl = document.getElementById("tutorialText");
      this.nextBtn = document.getElementById("btnTutorialNext");
      this.skipBtn = document.getElementById("btnTutorialSkip");

      if (this.nextBtn) this.nextBtn.addEventListener("click", () => this.nextStep());
      if (this.skipBtn) this.skipBtn.addEventListener("click", () => this.stop());
    }

    start() {
      this.active = true;
      this.stepIndex = 0;
      this.practiced = false;
      this.render();
    }

    stop() {
      this.active = false;
      if (this.card) this.card.classList.add("hidden");
    }

    markPracticed(stepId) {
      if (!this.active) return;
      const current = TUTORIAL_STEPS[this.stepIndex];
      if (current && current.id === stepId) {
        this.practiced = true;
        if (this.nextBtn) this.nextBtn.classList.add("ready");
      }
    }

    nextStep() {
      if (!this.active) return;
      if (this.stepIndex < TUTORIAL_STEPS.length - 1) {
        this.stepIndex += 1;
        this.practiced = false;
        this.render();
      } else {
        this.stop();
      }
    }

    render() {
      if (!this.card || !this.active) return;
      const step = TUTORIAL_STEPS[this.stepIndex];
      this.card.classList.remove("hidden");
      if (this.titleEl) this.titleEl.textContent = step.title;
      if (this.textEl) this.textEl.textContent = step.text;
      if (this.nextBtn) {
        this.nextBtn.textContent = this.stepIndex === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next";
        this.nextBtn.classList.remove("ready");
      }
    }
  }

  window.Kaleido.TutorialManager = TutorialManager;
})();
