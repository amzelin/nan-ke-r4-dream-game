export const dreamCanvasExtension = {
  id: "r4-bundle-school-moon-swing-flexfields-test-extension",
  visualDrawers: {
    schoolBuildingSilhouette: ({ ctx, rect, visual, helpers }) => {
      const a = Number.isFinite(visual.alpha) ? visual.alpha : 1;
      helpers.fillRect(ctx, rect, "#0f172a", a);
      const baseY = rect.y + rect.height * 0.22;
      const left = { x: rect.x + rect.width * 0.04, y: baseY, width: rect.width * 0.42, height: rect.height * 0.78 };
      const mid = { x: rect.x + rect.width * 0.43, y: rect.y + rect.height * 0.08, width: rect.width * 0.2, height: rect.height * 0.92 };
      const right = { x: rect.x + rect.width * 0.61, y: rect.y + rect.height * 0.18, width: rect.width * 0.31, height: rect.height * 0.82 };
      helpers.fillRect(ctx, left, "#111827", a);
      helpers.fillRect(ctx, mid, "#111827", a);
      helpers.fillRect(ctx, right, "#111827", a);
      const rows = 4;
      const cols = 8;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const wx = left.x + left.width * 0.08 + c * left.width * 0.1;
          const wy = left.y + left.height * 0.12 + r * left.height * 0.17;
          helpers.fillRect(ctx, { x: wx, y: wy, width: left.width * 0.055, height: left.height * 0.08 }, "#030712", 0.95 * a);
        }
      }
      for (let r = 0; r < rows + 1; r += 1) {
        const wx = right.x + right.width * 0.16;
        const wy = right.y + right.height * 0.1 + r * right.height * 0.15;
        helpers.fillRect(ctx, { x: wx, y: wy, width: right.width * 0.12, height: right.height * 0.08 }, "#030712", 0.95 * a);
        helpers.fillRect(ctx, { x: wx + right.width * 0.2, y: wy, width: right.width * 0.12, height: right.height * 0.08 }, "#030712", 0.95 * a);
      }
      return true;
    },
    trackField: ({ ctx, rect, visual, time, helpers, flags }) => {
      const a = Number.isFinite(visual.alpha) ? visual.alpha : 1;
      const ripple = Number.isFinite(visual.ripple) ? visual.ripple : 0;
      const orbit = Number.isFinite(visual.orbit) ? visual.orbit : 0;
      const speed = Number.isFinite(visual.speed) ? visual.speed : 0.15;
      helpers.fillRect(ctx, rect, "#1b3b2f", 0.9 * a);
      const inner = { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.84, height: rect.height * 0.74 };
      ctx.save();
      ctx.strokeStyle = "rgba(122, 36, 40, 0.9)";
      ctx.lineWidth = rect.height * 0.22;
      ctx.beginPath();
      ctx.ellipse(inner.x + inner.width * 0.5, inner.y + inner.height * 0.52, inner.width * 0.43, inner.height * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const sway = Math.sin(time * (0.8 + speed * 0.5)) * ripple * rect.height * 0.018;
      const focusX = rect.x + rect.width * 0.78;
      const focusY = rect.y + rect.height * 0.42;
      for (let i = 0; i < 4; i += 1) {
        const t = i / 3;
        const rot = orbit * (time * 0.35 + i * 0.45);
        ctx.save();
        ctx.translate(focusX, focusY);
        ctx.rotate(rot * 0.5);
        ctx.strokeStyle = "rgba(245, 245, 244, " + (0.22 + 0.12 * ripple) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, inner.width * (0.18 + t * 0.14), inner.height * (0.08 + t * 0.07) + sway * (i + 1), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const laneAlpha = flags.high_reached ? 0.6 : 0.35;
      for (let i = 0; i < 3; i += 1) {
        const k = 0.31 + i * 0.08;
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255," + laneAlpha + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(inner.x + inner.width * 0.5, inner.y + inner.height * 0.52, inner.width * k, inner.height * (k * 0.82) + sway, orbit * 0.08, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    },
    swingMoonRig: ({ ctx, rect, visual, time, helpers }) => {
      const a = Number.isFinite(visual.alpha) ? visual.alpha : 1;
      const amp = Number.isFinite(visual.swingAmp) ? visual.swingAmp : 0.2;
      const glowAlpha = Number.isFinite(visual.glowAlpha) ? visual.glowAlpha : 0.35;
      const swing = Math.sin(time * 0.9) * rect.width * 0.15 * amp;
      const topY = rect.y + rect.height * 0.16;
      const leftX = rect.x + rect.width * 0.18;
      const rightX = rect.x + rect.width * 0.82;
      const beamY = rect.y + rect.height * 0.12;
      helpers.line(ctx, leftX, rect.y + rect.height * 0.95, leftX + rect.width * 0.12, topY, "#4b5563", 5, a);
      helpers.line(ctx, rightX, rect.y + rect.height * 0.95, rightX - rect.width * 0.12, topY, "#4b5563", 5, a);
      helpers.line(ctx, leftX + rect.width * 0.09, beamY, rightX - rect.width * 0.09, beamY, "#6b7280", 6, a);
      const anchorX = rect.x + rect.width * 0.5;
      const anchorY = beamY + rect.height * 0.02;
      const moonX = anchorX + swing;
      const moonY = rect.y + rect.height * 0.42 + Math.abs(swing) * 0.05;
      helpers.line(ctx, anchorX - rect.width * 0.05, anchorY, moonX - rect.width * 0.08, moonY, "#cbd5e1", 2, a);
      helpers.line(ctx, anchorX + rect.width * 0.05, anchorY, moonX + rect.width * 0.08, moonY, "#cbd5e1", 2, a);
      helpers.fillCircle(ctx, moonX, moonY, rect.width * 0.19, "#fef3c7", 0.96 * a);
      helpers.fillCircle(ctx, moonX, moonY, rect.width * 0.28, "#fde68a", glowAlpha * 0.35 * a);
      helpers.fillCircle(ctx, moonX + rect.width * 0.035, moonY - rect.width * 0.03, rect.width * 0.02, "#fff7d6", 0.9 * a);
      const seatY = rect.y + rect.height * 0.73;
      helpers.line(ctx, moonX - rect.width * 0.06, moonY + rect.width * 0.17, moonX - rect.width * 0.05, seatY, "#9ca3af", 2, a * 0.75);
      helpers.line(ctx, moonX + rect.width * 0.06, moonY + rect.width * 0.17, moonX + rect.width * 0.05, seatY, "#9ca3af", 2, a * 0.75);
      helpers.fillRect(ctx, { x: moonX - rect.width * 0.08, y: seatY, width: rect.width * 0.16, height: rect.height * 0.025 }, "#6b7280", 0.85 * a);
      return true;
    },
    shadowStep: ({ ctx, rect, visual, helpers }) => {
      const alpha = Number.isFinite(visual.alpha) ? visual.alpha : 1;
      const open = Number.isFinite(visual.openAmount) ? visual.openAmount : 1;
      const edgeGlow = Number.isFinite(visual.edgeGlow) ? visual.edgeGlow : 0;
      const h = rect.height * (0.5 + open * 0.5);
      const y = rect.y + rect.height - h;
      helpers.fillRect(ctx, { x: rect.x, y, width: rect.width, height: h }, "#020617", 0.82 * alpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: y + h * 0.18, width: rect.width * 0.92, height: h * 0.18 }, "#111827", 0.24 * alpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.02, y: y + h * 0.06, width: rect.width * 0.96, height: h * 0.12 }, "#cbd5e1", edgeGlow * 0.35 * alpha);
      helpers.strokeRect(ctx, { x: rect.x, y, width: rect.width, height: h }, "#0f172a", 1);
      return true;
    },
    gymFacadeDoor: ({ ctx, rect, visual, helpers }) => {
      const a = Number.isFinite(visual.alpha) ? visual.alpha : 1;
      const open = Number.isFinite(visual.openAmount) ? visual.openAmount : 0;
      const glow = Number.isFinite(visual.glowAlpha) ? visual.glowAlpha : 0.05;
      const body = { x: rect.x, y: rect.y + rect.height * 0.16, width: rect.width, height: rect.height * 0.84 };
      helpers.fillRect(ctx, body, "#111827", 0.96 * a);
      const roof = { x: rect.x + rect.width * 0.06, y: rect.y, width: rect.width * 0.88, height: rect.height * 0.22 };
      helpers.fillRect(ctx, roof, "#0f172a", a);
      const opening = { x: rect.x + rect.width * 0.37, y: rect.y + rect.height * 0.34, width: rect.width * 0.26, height: rect.height * 0.48 };
      helpers.fillRect(ctx, opening, "#fefce8", glow * 0.95 * a);
      helpers.fillRect(ctx, { x: opening.x - rect.width * 0.03, y: opening.y - rect.height * 0.04, width: opening.width + rect.width * 0.06, height: opening.height + rect.height * 0.06 }, "#fff7ed", glow * 0.18 * a);
      const panelW = opening.width * 0.5 * (1 - open);
      helpers.fillRect(ctx, { x: opening.x, y: opening.y, width: panelW, height: opening.height }, "#1f2937", 0.98 * a);
      helpers.fillRect(ctx, { x: opening.x + opening.width - panelW, y: opening.y, width: panelW, height: opening.height }, "#1f2937", 0.98 * a);
      helpers.strokeRect(ctx, opening, "#94a3b8", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.42, width: rect.width * 0.14, height: rect.height * 0.12 }, "#030712", 0.85 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.74, y: rect.y + rect.height * 0.42, width: rect.width * 0.14, height: rect.height * 0.12 }, "#030712", 0.85 * a);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
