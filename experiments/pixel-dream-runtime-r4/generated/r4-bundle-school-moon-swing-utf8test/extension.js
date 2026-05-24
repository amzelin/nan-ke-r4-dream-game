export const dreamCanvasExtension = {
  id: "r4-bundle-school-moon-swing-utf8test-extension",
  visualDrawers: {
    schoolBlock: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f172a", 0.95);
      const roofH = rect.height * 0.12;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: roofH }, "#111827", 1);
      const winW = rect.width * 0.08;
      const winH = rect.height * 0.16;
      const rowsY = [rect.y + rect.height * 0.28, rect.y + rect.height * 0.55];
      const colsX = [rect.x + rect.width * 0.1, rect.x + rect.width * 0.24, rect.x + rect.width * 0.38, rect.x + rect.width * 0.56, rect.x + rect.width * 0.7, rect.x + rect.width * 0.84];
      for (const y of rowsY) {
        for (const x of colsX) {
          helpers.fillRect(ctx, { x: x - winW * 0.5, y: y - winH * 0.5, width: winW, height: winH }, "#020617", 0.95);
          helpers.strokeRect(ctx, { x: x - winW * 0.5, y: y - winH * 0.5, width: winW, height: winH }, "#1e293b", 1);
        }
      }
      return true;
    },
    trackField: ({ ctx, rect, visual, time, flags, helpers }) => {
      helpers.fillRect(ctx, rect, "#243b2f", 0.9);
      const ripple = Math.max(visual.rippleAlpha || 0, helpers.progress(flags, time, "reach_shadow_top", 1.2, 0.1));
      const cx = rect.x + rect.width * 0.53;
      const cy = rect.y + rect.height * 0.58;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ripple * 0.45 + Math.sin(time * 0.7) * 0.02);
      ctx.strokeStyle = "rgba(241,245,249," + (0.32 + ripple * 0.36) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 8, rect.width * 0.38, rect.height * (0.28 + ripple * 0.05), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 10, rect.width * 0.31, rect.height * (0.22 + ripple * 0.05), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 12, rect.width * 0.24, rect.height * (0.16 + ripple * 0.05), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const wave = ripple * 8;
      helpers.line(ctx, rect.x + rect.width * 0.06, rect.y + rect.height * 0.36 + Math.sin(time * 1.8) * wave, rect.x + rect.width * 0.94, rect.y + rect.height * 0.36 - Math.sin(time * 1.8) * wave, "#f1f5f9", 2, 0.22 + ripple * 0.35);
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.54 - Math.sin(time * 1.4) * wave, rect.x + rect.width * 0.92, rect.y + rect.height * 0.54 + Math.sin(time * 1.4) * wave, "#f1f5f9", 2, 0.18 + ripple * 0.3);
      return true;
    },
    swingMoonRig: ({ ctx, rect, visual, time, flags, helpers }) => {
      const push = Math.max(helpers.progress(flags, time, "push_moon_swing", 1.4, 0), helpers.progress(flags, time, "reach_shadow_top", 1.2, 0));
      const poleColor = "#64748b";
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.95, rect.x + rect.width * 0.38, rect.y + rect.height * 0.08, poleColor, 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.8, rect.y + rect.height * 0.95, rect.x + rect.width * 0.62, rect.y + rect.height * 0.08, poleColor, 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.34, rect.y + rect.height * 0.08, rect.x + rect.width * 0.66, rect.y + rect.height * 0.08, poleColor, 5, 1);
      const pivotX = rect.x + rect.width * 0.5;
      const pivotY = rect.y + rect.height * 0.14;
      const angle = Math.sin(time * (0.8 + push * 1.3)) * (0.09 + push * 0.22);
      const len = rect.height * 0.42;
      const moonX = pivotX + Math.sin(angle) * len;
      const moonY = pivotY + Math.cos(angle) * len;
      const ropeOffset = rect.width * 0.055;
      helpers.line(ctx, pivotX - ropeOffset, pivotY, moonX - ropeOffset * 0.7, moonY - rect.height * 0.02, "#cbd5e1", 2, 0.95);
      helpers.line(ctx, pivotX + ropeOffset, pivotY, moonX + ropeOffset * 0.7, moonY - rect.height * 0.02, "#cbd5e1", 2, 0.95);
      helpers.fillRect(ctx, { x: moonX - rect.width * 0.11, y: moonY + rect.height * 0.03, width: rect.width * 0.22, height: rect.height * 0.03 }, "#94a3b8", 0.8);
      const glow = (visual.glowAlpha || 0.55) + push * 0.25;
      helpers.fillCircle(ctx, moonX, moonY - rect.height * 0.03, rect.width * 0.16, "#fef3c7", 0.18 + glow * 0.35);
      helpers.fillCircle(ctx, moonX, moonY - rect.height * 0.03, rect.width * 0.12, "#fde68a", 0.85);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.44, y: rect.y + rect.height * 0.05, width: rect.width * 0.12, height: rect.height * 0.04 }, "#475569", 1);
      return true;
    },
    shadowStep: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#020617", a * 0.9);
      helpers.strokeRect(ctx, rect, "#111827", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: Math.max(2, rect.height * 0.24) }, "#334155", a * 0.18);
      return true;
    },
    gymFacadeDoor: ({ ctx, rect, visual, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, rect, "#1f2937", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.84, height: rect.height * 0.78 }, "#374151", 1);
      const door = { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.28, width: rect.width * 0.44, height: rect.height * 0.5 };
      helpers.fillRect(ctx, door, "#fefce8", 0.08 + (visual.glowAlpha || 0) * 0.92);
      const panelW = door.width * 0.48;
      helpers.fillRect(ctx, { x: door.x - open * panelW * 0.82, y: door.y, width: panelW, height: door.height }, "#475569", 0.98);
      helpers.fillRect(ctx, { x: door.x + door.width - panelW + open * panelW * 0.82, y: door.y, width: panelW, height: door.height }, "#475569", 0.98);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.84, height: rect.height * 0.78 }, "#111827", 1);
      if (open > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(door.x + door.width * 0.18, door.y + door.height);
        ctx.lineTo(door.x + door.width * 0.82, door.y + door.height);
        ctx.lineTo(door.x + door.width * 1.08, rect.y + rect.height);
        ctx.lineTo(door.x - door.width * 0.08, rect.y + rect.height);
        ctx.closePath();
        ctx.fillStyle = "rgba(255,251,235," + (0.08 + open * 0.24) + ")";
        ctx.fill();
        ctx.restore();
      }
      return true;
    },
    gymThresholdInterior: ({ ctx, rect, time, helpers }) => {
      const opening = { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.1, width: rect.width * 0.64, height: rect.height * 0.76 };
      helpers.fillRect(ctx, rect, "#e5eef9", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.28 }, "#cbd5e1", 1);
      helpers.fillRect(ctx, opening, "#f8fafc", 1);
      helpers.fillRect(ctx, { x: opening.x, y: opening.y + opening.height * 0.54, width: opening.width, height: opening.height * 0.46 }, "#dbeafe", 0.95);
      helpers.line(ctx, opening.x, opening.y + opening.height * 0.62, opening.x + opening.width, opening.y + opening.height * 0.62, "#93c5fd", 3, 0.6);
      helpers.line(ctx, opening.x + opening.width * 0.5, opening.y, opening.x + opening.width * 0.5, opening.y + opening.height, "#bfdbfe", 2, 0.35);
      const shimmer = (Math.sin(time * 1.8) + 1) * 0.5;
      helpers.fillRect(ctx, { x: opening.x + opening.width * 0.08, y: opening.y + opening.height * 0.12, width: opening.width * 0.84, height: opening.height * 0.18 }, "#ffffff", 0.12 + shimmer * 0.1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.14, height: rect.height }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.86, y: rect.y, width: rect.width * 0.14, height: rect.height }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.12 }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.88, width: rect.width, height: rect.height * 0.12 }, "#cbd5e1", 1);
      helpers.strokeRect(ctx, opening, "#dbeafe", 1);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
