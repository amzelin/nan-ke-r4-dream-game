export const dreamCanvasExtension = {
  id: "r4-bundle-night-bus-sea-window-layerfix-extension",
  visualDrawers: {
    nightBusInterior: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#0a0f18", a);
      const ceiling = { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.17 };
      const wall = { x: rect.x, y: rect.y + rect.height * 0.17, width: rect.width, height: rect.height * 0.4 };
      const floor = { x: rect.x, y: rect.y + rect.height * 0.57, width: rect.width, height: rect.height * 0.43 };
      helpers.fillRect(ctx, ceiling, "#111827", a);
      helpers.fillRect(ctx, wall, "#172030", a);
      helpers.fillRect(ctx, floor, "#1f2937", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.82, width: rect.width, height: rect.height * 0.18 }, "#111827", a);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.17, rect.x + rect.width, rect.y + rect.height * 0.17, "#334155", 2, 0.6 * a);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.57, rect.x + rect.width, rect.y + rect.height * 0.57, "#475569", 2, 0.5 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.02, y: rect.y + rect.height * 0.21, width: rect.width * 0.16, height: rect.height * 0.3 }, "#0f172a", 0.95 * a);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.18, rect.x + rect.width * 0.18, rect.y + rect.height * 0.56, "#2b3648", 5, 0.9 * a);
      helpers.line(ctx, rect.x + rect.width * 0.26, rect.y + rect.height * 0.1, rect.x + rect.width * 0.26, rect.y + rect.height * 0.88, "#64748b", 4, 0.35 * a);
      helpers.line(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.1, rect.x + rect.width * 0.52, rect.y + rect.height * 0.88, "#64748b", 4, 0.26 * a);
      helpers.line(ctx, rect.x + rect.width * 0.78, rect.y + rect.height * 0.1, rect.x + rect.width * 0.78, rect.y + rect.height * 0.88, "#64748b", 4, 0.22 * a);
      return true;
    },
    busWindowSea: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const level = visual.openAmount == null ? 0.2 : visual.openAmount;
      const glow = visual.glowAlpha == null ? 0.3 : visual.glowAlpha;
      const dark = flags && flags.lights_out ? 0.55 : 0;
      helpers.fillRect(ctx, rect, "#06101c", a);
      const seaTop = rect.y + rect.height * (0.82 - level * 0.64);
      const shimmer = Math.sin(time * 0.7) * rect.height * 0.01;
      helpers.fillRect(ctx, { x: rect.x, y: seaTop + shimmer, width: rect.width, height: rect.y + rect.height - (seaTop + shimmer) }, "#0f2942", 0.95 * a);
      helpers.fillRect(ctx, { x: rect.x, y: seaTop + shimmer + rect.height * 0.03, width: rect.width, height: rect.height * 0.14 }, "#1d4f78", (0.16 + glow * 0.35) * a);
      helpers.line(ctx, rect.x, seaTop + shimmer, rect.x + rect.width, seaTop + shimmer, "#8fd3ff", 2, (0.25 + glow * 0.4) * a);
      helpers.line(ctx, rect.x + rect.width * 0.03, seaTop + rect.height * 0.09, rect.x + rect.width * 0.22, seaTop + rect.height * 0.12, "#9ad7ff", 2, 0.18 * a);
      helpers.line(ctx, rect.x + rect.width * 0.31, seaTop + rect.height * 0.14, rect.x + rect.width * 0.48, seaTop + rect.height * 0.17, "#9ad7ff", 2, 0.14 * a);
      helpers.line(ctx, rect.x + rect.width * 0.6, seaTop + rect.height * 0.1, rect.x + rect.width * 0.81, seaTop + rect.height * 0.14, "#9ad7ff", 2, 0.14 * a);
      const phase = ((time * 0.06) % 1 + 1) % 1;
      const x1 = rect.x + rect.width * (1.1 - phase * 1.25);
      const x2 = rect.x + rect.width * (0.82 - phase * 1.15);
      const x3 = rect.x + rect.width * (1.36 - phase * 1.35);
      const y1 = seaTop - rect.height * 0.16;
      const y2 = seaTop - rect.height * 0.08;
      const y3 = seaTop - rect.height * 0.21;
      helpers.line(ctx, x1, y1, x1, y1 + rect.height * 0.18, "#3b4e68", 3, 0.7 * a);
      helpers.fillCircle(ctx, x1, y1, rect.height * 0.022, "#ffd166", 0.9 * a);
      helpers.line(ctx, x2, y2, x2, y2 + rect.height * 0.14, "#334155", 3, 0.65 * a);
      helpers.fillCircle(ctx, x2, y2, rect.height * 0.018, "#ffe29a", 0.72 * a);
      helpers.line(ctx, x3, y3, x3, y3 + rect.height * 0.2, "#334155", 3, 0.6 * a);
      helpers.fillCircle(ctx, x3, y3, rect.height * 0.02, "#ffd166", 0.65 * a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.08 }, "#08111f", (0.15 + dark * 0.3) * a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#7dd3fc", (0.02 + glow * 0.08 + dark * 0.05) * a);
      return true;
    },
    distantPlatform: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual.alpha == null ? 1 : visual.alpha) * 0.95;
      const glow = visual.glowAlpha == null ? 0.4 : visual.glowAlpha;
      const sway = Math.sin(time * 0.8) * rect.height * 0.01;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.06, y: rect.y + rect.height * 0.72 + sway, width: rect.width * 0.88, height: rect.height * 0.12 }, "#475569", 0.7 * a);
      helpers.line(ctx, rect.x + rect.width * 0.24, rect.y + rect.height * 0.14 + sway, rect.x + rect.width * 0.24, rect.y + rect.height * 0.72 + sway, "#e2e8f0", 2, 0.9 * a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.24, rect.y + rect.height * 0.14 + sway, rect.width * 0.08, "#fff7c2", (0.55 + glow * 0.35) * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.4, y: rect.y + rect.height * 0.48 + sway, width: rect.width * 0.16, height: rect.height * 0.16 }, "#94a3b8", 0.55 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.16, y: rect.y + rect.height * 0.2 + sway, width: rect.width * 0.18, height: rect.height * 0.4 }, "#fef3c7", (0.08 + glow * 0.08) * a);
      return true;
    },
    rearBusSeat: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.28, width: rect.width, height: rect.height * 0.5 }, "#2b2333", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y, width: rect.width * 0.92, height: rect.height * 0.46 }, "#3f2f4d", a);
      helpers.line(ctx, rect.x + rect.width * 0.33, rect.y + rect.height * 0.05, rect.x + rect.width * 0.33, rect.y + rect.height * 0.76, "#7c3aed", 2, 0.3 * a);
      helpers.line(ctx, rect.x + rect.width * 0.66, rect.y + rect.height * 0.05, rect.x + rect.width * 0.66, rect.y + rect.height * 0.76, "#7c3aed", 2, 0.3 * a);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.8, rect.x + rect.width, rect.y + rect.height * 0.8, "#94a3b8", 2, 0.35 * a);
      return true;
    },
    busSeat: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.34, width: rect.width, height: rect.height * 0.42 }, "#2e2540", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y, width: rect.width * 0.92, height: rect.height * 0.44 }, "#46355a", a);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.78, rect.x + rect.width, rect.y + rect.height * 0.78, "#94a3b8", 2, 0.32 * a);
      return true;
    },
    driverSilhouette: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.18, rect.width * 0.16, "#020617", 0.95 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.28, width: rect.width * 0.48, height: rect.height * 0.42 }, "#020617", 0.95 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.62, width: rect.width * 0.78, height: rect.height * 0.14 }, "#111827", 0.7 * a);
      return true;
    },
    announcementBox: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const amount = visual.openAmount == null ? 0.1 : visual.openAmount;
      const flicker = flags && flags.lights_out ? 0.45 + 0.2 * Math.sin(time * 7) : 1;
      helpers.fillRect(ctx, rect, "#0b1220", a);
      helpers.strokeRect(ctx, rect, "#334155", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.24, width: rect.width * 0.9, height: rect.height * 0.52 }, "#03140d", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.36, width: rect.width * (0.22 + amount * 0.56), height: rect.height * 0.1 }, "#86efac", 0.45 * flicker * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.54, width: rect.width * (0.12 + amount * 0.36), height: rect.height * 0.08 }, "#86efac", 0.25 * flicker * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.72, y: rect.y + rect.height * 0.36, width: rect.width * 0.09, height: rect.height * 0.1 }, "#86efac", 0.18 * flicker * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.84, y: rect.y + rect.height * 0.36, width: rect.width * 0.04, height: rect.height * 0.1 }, "#86efac", 0.15 * flicker * a);
      return true;
    },
    stopBell: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const g = visual.glowAlpha == null ? 0.2 : visual.glowAlpha;
      const p1 = helpers.progress(flags, time, "bell_1", 0.7, 0);
      const p2 = helpers.progress(flags, time, "bell_2", 0.7, 0);
      const p3 = helpers.progress(flags, time, "bell_3", 0.9, 0);
      const pulse = Math.max(p1, p2, p3);
      const glow = g * (0.8 + 0.5 * helpers.yoyo(pulse));
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.45, "#1f2937", 0.95 * a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.34, "#f59e0b", (0.35 + glow * 0.45) * a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.18, "#fff7c2", (0.25 + glow * 0.35) * a);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      return true;
    },
    stopBellRope: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const g = visual.glowAlpha == null ? 0.2 : visual.glowAlpha;
      const p1 = helpers.progress(flags, time, "bell_1", 0.7, 0);
      const p2 = helpers.progress(flags, time, "bell_2", 0.7, 0);
      const p3 = helpers.progress(flags, time, "bell_3", 0.9, 0);
      const pulse = Math.max(p1, p2, p3);
      const sway = (helpers.yoyo(pulse) - 0.5) * rect.width * 0.35;
      const x = rect.x + rect.width * 0.5 + sway;
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, x, rect.y + rect.height * 0.78, "#cbd5e1", 3, 0.82 * a);
      helpers.fillCircle(ctx, x, rect.y + rect.height * 0.84, rect.width * 0.55, "#e5e7eb", 0.9 * a);
      helpers.fillCircle(ctx, x, rect.y + rect.height * 0.84, rect.width * 0.3, "#f59e0b", (0.2 + g * 0.5) * a);
      return true;
    },
    busWindowFrameEdge: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const edge = visual.edge || "top";
      helpers.fillRect(ctx, rect, "#243244", 0.92 * a);
      if (edge === "top" || edge === "bottom") {
        helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5, "#94a3b8", 2, 0.85 * a);
      } else {
        helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#94a3b8", 2, 0.85 * a);
      }
      if (edge === "left" || edge === "right") {
        helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.08, rect.x + rect.width * 0.8, rect.y + rect.height * 0.92, "#e2e8f0", 1, 0.08 * a);
      }
      if (edge === "mullion") {
        helpers.line(ctx, rect.x + rect.width * 0.25, rect.y, rect.x + rect.width * 0.75, rect.y + rect.height, "#cbd5e1", 1, 0.05 * a);
      }
      return true;
    },
    cabinLightBand: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const dim = flags && flags.lights_out ? 0.25 + 0.08 * Math.sin(time * 9) : 1;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.26, width: rect.width * 0.18, height: rect.height * 0.14 }, "#fff7c2", 0.28 * a * dim);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.4, y: rect.y + rect.height * 0.24, width: rect.width * 0.2, height: rect.height * 0.14 }, "#fff7c2", 0.24 * a * dim);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.72, y: rect.y + rect.height * 0.26, width: rect.width * 0.18, height: rect.height * 0.14 }, "#fff7c2", 0.22 * a * dim);
      helpers.fillRect(ctx, rect, "#f8fafc", 0.03 * a * dim);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
