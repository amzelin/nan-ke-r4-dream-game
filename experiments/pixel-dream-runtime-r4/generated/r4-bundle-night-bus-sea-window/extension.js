export const dreamCanvasExtension = {
  id: "r4-bundle-night-bus-sea-window-extension",
  visualDrawers: {
    busInteriorFrame: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1220", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: 0, y: 0, width: rect.width, height: 64 }, "#0f172a", 0.98);
      helpers.fillRect(ctx, { x: 0, y: 64, width: 320, height: 290 }, "#111827", 0.92);
      helpers.fillRect(ctx, { x: 1120, y: 64, width: 160, height: 290 }, "#0f172a", 0.9);
      helpers.fillRect(ctx, { x: 0, y: 354, width: rect.width, height: 94 }, "#1f2937", 0.96);
      helpers.fillRect(ctx, { x: 320, y: 76, width: 12, height: 286 }, "#334155", 1);
      helpers.fillRect(ctx, { x: 1120, y: 76, width: 12, height: 286 }, "#334155", 1);
      helpers.fillRect(ctx, { x: 332, y: 76, width: 788, height: 10 }, "#475569", 1);
      helpers.fillRect(ctx, { x: 332, y: 354, width: 788, height: 10 }, "#475569", 1);
      helpers.fillRect(ctx, { x: 300, y: 92, width: 18, height: 248 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: 150, y: 184, width: 118, height: 132 }, "#0b1220", 0.85);
      helpers.fillRect(ctx, { x: 1010, y: 210, width: 90, height: 120 }, "#0b1220", 0.65);
      helpers.line(ctx, 318, 90, 318, 358, "#64748b", 2, 0.6);
      helpers.line(ctx, 1120, 90, 1120, 358, "#64748b", 2, 0.6);
      return true;
    },
    rearSeatBench: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x - 12, y: rect.y - 84, width: rect.width + 24, height: 84 }, "#374151", 0.95 * (visual.alpha ?? 1));
      helpers.fillRect(ctx, rect, "#4b5563", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 2, width: rect.width, height: 7 }, "#94a3b8", 0.35);
      helpers.fillRect(ctx, { x: rect.x + 16, y: rect.y + 22, width: 8, height: 58 }, "#64748b", 0.9);
      helpers.fillRect(ctx, { x: rect.x + rect.width - 24, y: rect.y + 22, width: 8, height: 58 }, "#64748b", 0.9);
      return true;
    },
    stopBell: ({ ctx, rect, visual, flags, helpers }) => {
      const count = (flags.bell_1 ? 1 : 0) + (flags.bell_2 ? 1 : 0) + (flags.bell_3 ? 1 : 0) + (flags.bell_4 ? 1 : 0);
      const glow = (visual.glowAlpha ?? 0.2) + count * 0.05;
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      helpers.fillCircle(ctx, rect.x + rect.width / 2, rect.y + rect.height / 2, 9, flags.blackout ? "#f8fafc" : "#f59e0b", 0.45 + glow * 0.5);
      helpers.fillCircle(ctx, rect.x + rect.width / 2, rect.y + rect.height / 2, 5, flags.blackout ? "#fde68a" : "#fbbf24", 0.8);
      return true;
    },
    routeDisplay: ({ ctx, rect, visual, flags, helpers }) => {
      const count = (flags.bell_1 ? 1 : 0) + (flags.bell_2 ? 1 : 0) + (flags.bell_3 ? 1 : 0) + (flags.bell_4 ? 1 : 0);
      const alpha = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#111827", alpha);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      const c = flags.blackout ? "#f3f4f6" : "#f59e0b";
      const a = flags.blackout ? 0.28 : 0.68;
      helpers.fillRect(ctx, { x: rect.x + 14, y: rect.y + 9, width: 22, height: 4 }, c, a);
      helpers.fillRect(ctx, { x: rect.x + 42, y: rect.y + 9, width: 18 + count * 3, height: 4 }, c, a * 0.95);
      helpers.fillRect(ctx, { x: rect.x + 72, y: rect.y + 9, width: 34, height: 4 }, c, a * 0.9);
      helpers.fillRect(ctx, { x: rect.x + 116, y: rect.y + 9, width: 24, height: 4 }, c, a * 0.8);
      helpers.fillRect(ctx, { x: rect.x + 150, y: rect.y + 9, width: 46, height: 4 }, c, a * 0.88);
      helpers.fillRect(ctx, { x: rect.x + 206, y: rect.y + 9, width: 18, height: 4 }, c, a * 0.78);
      helpers.fillRect(ctx, { x: rect.x + 230, y: rect.y + 9, width: 14, height: 4 }, c, a * 0.72);
      helpers.fillRect(ctx, { x: rect.x + 18, y: rect.y + 18, width: 6, height: 3 }, c, a * 0.65);
      helpers.fillRect(ctx, { x: rect.x + 28, y: rect.y + 18, width: 6, height: 3 }, c, a * 0.5);
      return true;
    },
    cabinLight: ({ ctx, rect, visual, flags, time, helpers }) => {
      const flicker = flags.blackout ? 0 : 0.94 + Math.sin(time * 2.2) * 0.03;
      const alpha = (visual.alpha ?? 1) * flicker;
      helpers.fillRect(ctx, rect, "#e5e7eb", alpha);
      helpers.fillRect(ctx, { x: rect.x - 12, y: rect.y + rect.height, width: rect.width + 24, height: 12 }, "#f8fafc", (visual.glowAlpha ?? 0.5) * alpha);
      return true;
    },
    driverSilhouette: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + 34, y: rect.y + 10, width: 24, height: 26 }, "#020617", 0.95 * (visual.alpha ?? 1));
      helpers.fillRect(ctx, { x: rect.x + 24, y: rect.y + 34, width: 44, height: 64 }, "#020617", 0.95 * (visual.alpha ?? 1));
      helpers.fillRect(ctx, { x: rect.x + 12, y: rect.y + 96, width: 66, height: 74 }, "#0f172a", 0.75 * (visual.alpha ?? 1));
      helpers.line(ctx, rect.x + 66, rect.y + 70, rect.x + 88, rect.y + 50, "#334155", 3, 0.8);
      return true;
    },
    busSeaWindow: ({ ctx, rect, visual, time, flags, helpers }) => {
      const count = (flags.bell_1 ? 1 : 0) + (flags.bell_2 ? 1 : 0) + (flags.bell_3 ? 1 : 0) + (flags.bell_4 ? 1 : 0);
      const rise = helpers.clamp01(count / 4);
      const waterTop = rect.y + rect.height * (0.8 - rise * 0.68);
      const horizonY = rect.y + rect.height * 0.5;
      const buoyShift = ((time * 70) % (rect.width + 160));
      const glow = (visual.glowAlpha ?? 0.16) + rise * 0.1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      helpers.fillRect(ctx, rect, "#08111f", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x, y: horizonY - 10, width: rect.width, height: 14 }, "#0f1b2d", 0.8);
      helpers.fillRect(ctx, { x: rect.x, y: waterTop, width: rect.width, height: rect.y + rect.height - waterTop }, "#14324a", 0.92);
      helpers.fillRect(ctx, { x: rect.x, y: waterTop, width: rect.width, height: 14 }, "#7dd3fc", 0.12 + glow * 0.3);
      helpers.line(ctx, rect.x, waterTop + 22, rect.x + rect.width, waterTop + 14, "#7dd3fc", 2, 0.18 + rise * 0.18);
      helpers.line(ctx, rect.x, waterTop + 48, rect.x + rect.width, waterTop + 38, "#38bdf8", 2, 0.12 + rise * 0.12);
      helpers.line(ctx, rect.x, waterTop + 78, rect.x + rect.width, waterTop + 70, "#93c5fd", 2, 0.08 + rise * 0.1);
      const drawBuoy = (offset, h, alpha) => {
        const x = rect.x + rect.width + 80 - ((buoyShift + offset) % (rect.width + 160));
        const top = horizonY - h;
        helpers.line(ctx, x, top, x, horizonY + 12, "#cbd5e1", 2, alpha);
        helpers.fillCircle(ctx, x, top, 4, "#fde68a", alpha);
        helpers.line(ctx, x, horizonY + 12, x, waterTop + 18, "#f8fafc", 1, alpha * 0.18);
      };
      drawBuoy(0, 34, 0.7);
      drawBuoy(230, 26, 0.55);
      drawBuoy(470, 40, 0.65);
      drawBuoy(690, 22, 0.5);
      if (flags.blackout) {
        const px = rect.x + rect.width - 124;
        const py = rect.y + rect.height * 0.37;
        helpers.fillRect(ctx, { x: px, y: py, width: 70, height: 8 }, "#e5e7eb", 0.8);
        helpers.fillRect(ctx, { x: px + 8, y: py - 24, width: 12, height: 24 }, "#f8fafc", 0.8);
        helpers.fillRect(ctx, { x: px + 26, y: py - 18, width: 10, height: 18 }, "#f8fafc", 0.72);
        helpers.fillRect(ctx, { x: px - 18, y: py + 8, width: 108, height: 3 }, "#93c5fd", 0.18);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#cbd5e1", glow * 0.08);
      ctx.restore();
      helpers.strokeRect(ctx, rect, "#64748b", 2);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
