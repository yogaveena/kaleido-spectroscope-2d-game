(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Handles pointer and keyboard player controls.
   */
  class PlayerControls {
    constructor(canvas, getCenter, callbacks) {
      this.canvas = canvas;
      this.getCenter = getCenter;
      this.callbacks = callbacks;

      this.pointer = {
        x: 0,
        y: 0,
        active: false,
        down: false,
      };

      this.keys = new Set();
      this.bindEvents();
    }

    bindEvents() {
      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const center = this.getCenter();
        this.pointer.x = e.clientX - rect.left - center.x;
        this.pointer.y = e.clientY - rect.top - center.y;
        this.pointer.active = true;
        if (this.callbacks.onMove) {
          this.callbacks.onMove(this.pointer.x, this.pointer.y, this.pointer.down, e.shiftKey);
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const center = this.getCenter();
        this.pointer.x = e.clientX - rect.left - center.x;
        this.pointer.y = e.clientY - rect.top - center.y;
        this.pointer.down = true;
        if (this.callbacks.onBurst) {
          this.callbacks.onBurst(this.pointer.x, this.pointer.y, e.shiftKey);
        }
      });

      window.addEventListener("pointerup", () => {
        this.pointer.down = false;
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.pointer.active = false;
      });

      window.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        this.keys.add(key);

        if (key === " ") {
          e.preventDefault();
          if (this.callbacks.onSpace) this.callbacks.onSpace(this.pointer.x, this.pointer.y);
        } else if (key === "p") {
          if (this.callbacks.onPause) this.callbacks.onPause();
        } else if (key === "c") {
          if (this.callbacks.onClear) this.callbacks.onClear();
        } else if (key === "r") {
          if (this.callbacks.onCycleSymmetry) this.callbacks.onCycleSymmetry();
        } else if (key === "s") {
          if (this.callbacks.onCyclePalette) this.callbacks.onCyclePalette();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.key.toLowerCase());
      });
    }
  }

  window.Kaleido.PlayerControls = PlayerControls;
})();
