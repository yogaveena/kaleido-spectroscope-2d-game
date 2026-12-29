(() => {
  "use strict";
  window.Kaleido = window.Kaleido || {};

  /**
   * Renders a single-screen 2D stained-glass sanctuary environment
   * scaled to fit any viewport:
   * - Large symmetrical stained-glass window
   * - Central perspective walkway
   * - Decorative geometric patterns
   * - Glowing faceted crystals
   */
  class Environment2D {
    constructor() {
      this.crystalAngles = [-0.62, -0.34, 0.34, 0.62];
    }

    render(ctx, width, height, time) {
      const cx = width / 2;
      const cy = height / 2;
      const minDim = Math.min(width, height);

      // 1. Deep sanctuary backdrop
      const bg = ctx.createRadialGradient(cx, cy * 0.72, minDim * 0.05, cx, cy, Math.max(width, height) * 0.75);
      bg.addColorStop(0, "#151a2e");
      bg.addColorStop(0.55, "#0b0e1a");
      bg.addColorStop(1, "#05070d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle animated light beams behind the rose window
      const winRadius = minDim * 0.34;
      const winCenterY = height * 0.42;
      this.drawAnimatedLighting(ctx, cx, winCenterY, winRadius, time);

      // 3. Large Stained-Glass Rose Window (fits upper-center)
      this.drawStainedGlassWindow(ctx, cx, winCenterY, winRadius, time);

      // 4. Colourful geometric shards framing the outer sanctuary
      this.drawGeometricShards(ctx, cx, winCenterY, winRadius, minDim, time);

      // 5. Central Walkway (tapers from bottom to window base)
      const horizonY = winCenterY + winRadius * 0.68;
      this.drawCentralWalkway(ctx, cx, horizonY, width, height, time);

      // 6. Decorative Geometric Patterns (outer frame & floor)
      this.drawGeometricPatterns(ctx, cx, winCenterY, winRadius, time);

      // 7. Glowing Crystals flanking the walkway & pillars
      this.drawGlowingCrystals(ctx, cx, horizonY, width, height, minDim, time);
    }

    drawAnimatedLighting(ctx, cx, cy, radius, time) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = "lighter";

      // Gentle rotating light shafts (low opacity to keep gameplay clear)
      const rays = 6;
      ctx.rotate(time * 0.04);
      for (let i = 0; i < rays; i++) {
        const a = (Math.PI * 2 * i) / rays;
        const grad = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.45);
        grad.addColorStop(0, "rgba(94, 234, 212, 0.06)");
        grad.addColorStop(0.6, "rgba(129, 140, 248, 0.035)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius * 1.45, a - 0.12, a + 0.12);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.restore();
    }

    drawGeometricShards(ctx, cx, cy, radius, minDim, time) {
      ctx.save();
      ctx.translate(cx, cy);
      const count = 16;
      const step = (Math.PI * 2) / count;
      const hues = [185, 225, 275, 320, 42, 160];

      for (let i = 0; i < count; i++) {
        const angle = i * step;
        const dist = radius * 1.22;
        const size = minDim * 0.032;
        const hue = hues[i % hues.length];
        const shimmer = 0.14 + 0.06 * Math.sin(time * 1.1 + i * 0.9);

        ctx.save();
        ctx.rotate(angle);
        ctx.translate(dist, 0);
        ctx.rotate(Math.PI / 4);

        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.7, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.7, 0);
        ctx.closePath();

        ctx.fillStyle = `hsla(${hue}, 80%, 58%, ${shimmer})`;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `hsla(${hue}, 90%, 76%, ${shimmer * 1.4})`;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    drawStainedGlassWindow(ctx, cx, cy, radius, time) {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer stone/lead arch frame with subtle glowing border
      ctx.save();
      ctx.shadowColor = "rgba(94, 234, 212, 0.35)";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
      ctx.fillStyle = "#0a0d16";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(129, 140, 248, 0.38)";
      ctx.stroke();
      ctx.restore();

      // Symmetrical glass sections (12 radial wedges)
      const segments = 12;
      const step = (Math.PI * 2) / segments;
      const jewelHues = [175, 215, 265, 315, 35, 150];

      for (let i = 0; i < segments; i++) {
        const a0 = i * step;
        const a1 = (i + 1) * step;
        const hue = jewelHues[i % jewelHues.length];
        const pulse = 0.5 + 0.15 * Math.sin(time * 1.2 + i * 0.7);

        // Outer petal pane
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * radius * 0.42, Math.sin(a0) * radius * 0.42);
        ctx.arc(0, 0, radius, a0, a1);
        ctx.lineTo(Math.cos(a1) * radius * 0.42, Math.sin(a1) * radius * 0.42);
        ctx.arc(0, 0, radius * 0.42, a1, a0, true);
        ctx.closePath();

        const grad = ctx.createRadialGradient(0, 0, radius * 0.42, 0, 0, radius);
        grad.addColorStop(0, `hsla(${hue}, 85%, 58%, ${0.34 * pulse})`);
        grad.addColorStop(1, `hsla(${(hue + 28) % 360}, 90%, 42%, ${0.52 * pulse})`);
        ctx.fillStyle = grad;
        ctx.fill();

        // Dark leadwork border
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#07090f";
        ctx.stroke();

        // Inner symmetrical diamond pane
        const midA = (a0 + a1) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(midA) * radius * 0.16, Math.sin(midA) * radius * 0.16);
        ctx.lineTo(Math.cos(a0) * radius * 0.3, Math.sin(a0) * radius * 0.3);
        ctx.lineTo(Math.cos(midA) * radius * 0.42, Math.sin(midA) * radius * 0.42);
        ctx.lineTo(Math.cos(a1) * radius * 0.3, Math.sin(a1) * radius * 0.3);
        ctx.closePath();
        ctx.fillStyle = `hsla(${(hue + 40) % 360}, 92%, 64%, ${0.42 * pulse})`;
        ctx.fill();
        ctx.stroke();
      }

      // Central rose medallion
      const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.18);
      coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.55)");
      coreGrad.addColorStop(0.5, "rgba(94, 234, 212, 0.35)");
      coreGrad.addColorStop(1, "rgba(129, 140, 248, 0.12)");
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#07090f";
      ctx.stroke();

      ctx.restore();
    }

    drawCentralWalkway(ctx, cx, horizonY, width, height, time) {
      const topHalfW = Math.min(width * 0.08, 70);
      const botHalfW = Math.min(width * 0.24, 230);

      ctx.save();
      // Main perspective walkway
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + botHalfW, height);
      ctx.lineTo(cx - botHalfW, height);
      ctx.closePath();

      const floorGrad = ctx.createLinearGradient(cx, horizonY, cx, height);
      floorGrad.addColorStop(0, "rgba(94, 234, 212, 0.16)");
      floorGrad.addColorStop(0.45, "rgba(30, 39, 68, 0.72)");
      floorGrad.addColorStop(1, "rgba(11, 14, 24, 0.92)");
      ctx.fillStyle = floorGrad;
      ctx.fill();

      // Glowing walkway edge trim
      ctx.strokeStyle = "rgba(94, 234, 212, 0.36)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Decorative floor tiles & inlaid center diamond pattern
      const rows = 7;
      for (let i = 1; i < rows; i++) {
        const t = Math.pow(i / rows, 1.35);
        const y = horizonY + (height - horizonY) * t;
        const halfW = topHalfW + (botHalfW - topHalfW) * t;

        // Horizontal tile seam
        ctx.beginPath();
        ctx.moveTo(cx - halfW, y);
        ctx.lineTo(cx + halfW, y);
        ctx.strokeStyle = `rgba(129, 140, 248, ${0.15 + 0.1 * Math.sin(time + i)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Decorative inlaid diamond tile at center
        const dSize = 6 + t * 10;
        ctx.beginPath();
        ctx.moveTo(cx, y - dSize);
        ctx.lineTo(cx + dSize * 1.4, y);
        ctx.lineTo(cx, y + dSize);
        ctx.lineTo(cx - dSize * 1.4, y);
        ctx.closePath();
        ctx.fillStyle = `rgba(94, 234, 212, ${0.08 + 0.05 * Math.sin(time * 1.5 + i)})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.stroke();

        // Walkway edge lighting sconces
        const glow = 0.35 + 0.25 * Math.sin(time * 2 + i * 0.8);
        [-1, 1].forEach((side) => {
          const sx = cx + side * (halfW - 6);
          ctx.beginPath();
          ctx.arc(sx, y, 3 + t * 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(94, 234, 212, ${glow})`;
          ctx.fill();
        });
      }

      // Subtle patrol path lanes along the walkway
      ctx.save();
      ctx.setLineDash([8, 10]);
      ctx.strokeStyle = "rgba(244, 114, 182, 0.24)";
      ctx.lineWidth = 1.5;
      [-0.45, 0.45].forEach((lane) => {
        ctx.beginPath();
        ctx.moveTo(cx + topHalfW * lane, horizonY + 12);
        ctx.lineTo(cx + botHalfW * lane, height - 12);
        ctx.stroke();
      });
      ctx.restore();
      ctx.restore();
    }

    drawGeometricPatterns(ctx, cx, cy, radius, time) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1.2;

      // Concentric sacred-geometry rings
      [0.42, 0.72, 1.06].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(0, 0, radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Subtle rotating outer geometric star
      ctx.save();
      ctx.rotate(time * 0.05);
      const points = 8;
      ctx.beginPath();
      for (let i = 0; i < points; i++) {
        const a = (Math.PI * 2 * i) / points;
        const r = radius * 1.12;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(94, 234, 212, 0.12)";
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    drawGlowingCrystals(ctx, cx, horizonY, width, height, minDim, time) {
      const positions = [
        { x: cx - minDim * 0.34, y: horizonY + (height - horizonY) * 0.25, h: minDim * 0.085, hue: 175 },
        { x: cx + minDim * 0.34, y: horizonY + (height - horizonY) * 0.25, h: minDim * 0.085, hue: 285 },
        { x: cx - minDim * 0.42, y: height * 0.86, h: minDim * 0.11, hue: 205 },
        { x: cx + minDim * 0.42, y: height * 0.86, h: minDim * 0.11, hue: 325 },
      ];

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      positions.forEach((c, idx) => {
        const pulse = 0.75 + 0.25 * Math.sin(time * 2.1 + idx * 1.3);
        const w = c.h * 0.42;

        // Soft ambient crystal halo
        const halo = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.h * 1.4);
        halo.addColorStop(0, `hsla(${c.hue}, 95%, 70%, ${0.32 * pulse})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.h * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Faceted crystal body
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - c.h);
        ctx.lineTo(c.x + w, c.y - c.h * 0.2);
        ctx.lineTo(c.x + w * 0.65, c.y + c.h * 0.35);
        ctx.lineTo(c.x - w * 0.65, c.y + c.h * 0.35);
        ctx.lineTo(c.x - w, c.y - c.h * 0.2);
        ctx.closePath();

        ctx.fillStyle = `hsla(${c.hue}, 92%, 62%, ${0.48 * pulse})`;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `hsla(${c.hue}, 100%, 82%, ${0.85 * pulse})`;
        ctx.stroke();
      });

      ctx.restore();
    }

    /**
     * Returns static environmental colliders (glowing crystals & central core)
     * in centered coordinates (0, 0 = screen center).
     */
    getColliders(width, height) {
      const minDim = Math.min(width, height);
      const winRadius = minDim * 0.34;
      const winCenterY = height * 0.42;
      const horizonY = winCenterY + winRadius * 0.68;
      const cy = height / 2;

      return [
        { x: -minDim * 0.34, y: horizonY + (height - horizonY) * 0.25 - cy, r: minDim * 0.04 },
        { x: minDim * 0.34, y: horizonY + (height - horizonY) * 0.25 - cy, r: minDim * 0.04 },
        { x: -minDim * 0.42, y: height * 0.86 - cy, r: minDim * 0.05 },
        { x: minDim * 0.42, y: height * 0.86 - cy, r: minDim * 0.05 },
      ];
    }
  }

  window.Kaleido.Environment2D = Environment2D;
})();
