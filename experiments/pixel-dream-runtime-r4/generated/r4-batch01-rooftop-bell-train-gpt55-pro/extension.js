export const dreamCanvasExtension = {
  id: "r4-batch01-rooftop-bell-train-gpt55-pro-extension",
  visualDrawers: {
    skyTrain: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      const drift = (time * 18 * (visual.speed || 1)) % (rect.width * 0.35);
      const x = rect.x + rect.width * 0.12 - drift;
      helpers.line(ctx, rect.x, rect.y + rect.height + 10, rect.x + rect.width, rect.y + rect.height + 2, "#1e293b", 2, 0.35);
      helpers.fillRect(ctx, { x, y: rect.y + rect.height * 0.26, width: rect.width * 0.82, height: rect.height * 0.46 }, "#cbd5e1", a);
      for (let i = 0; i < 4; i++) helpers.fillRect(ctx, { x: x + rect.width * (0.06 + i * 0.17), y: rect.y + rect.height * 0.37, width: rect.width * 0.12, height: rect.height * 0.18 }, "#0f172a", 0.85 * a);
      helpers.line(ctx, x - rect.width * 0.06, rect.y + rect.height * 0.45, x, rect.y + rect.height * 0.45, "#f8fafc", 3, 0.45 * a);
      return true;
    },
    roofBlock: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#293241", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.07, y: rect.y + rect.height * 0.1, width: rect.width * 0.86, height: rect.height * 0.12 }, "#475569", 0.75);
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      return true;
    },
    waterTank: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.22, width: rect.width * 0.64, height: rect.height * 0.72 }, "#334155", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.22, rect.width * 0.32, "#475569", 1);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height, rect.x + rect.width * 0.2, rect.y + rect.height * 0.36, "#94a3b8", 3, 0.8);
      helpers.line(ctx, rect.x + rect.width * 0.8, rect.y + rect.height, rect.x + rect.width * 0.8, rect.y + rect.height * 0.36, "#94a3b8", 3, 0.8);
      return true;
    },
    laundryWire: ({ ctx, rect, helpers }) => {
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.55, rect.x + rect.width, rect.y + rect.height * 0.45, "#9ca3af", 3, 0.85);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.75, rect.x + rect.width, rect.y + rect.height * 0.65, "#334155", 1, 0.8);
      return true;
    },
    rooftopSheets: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0;
      const shadow = visual.shadowSwing || 0;
      const w = rect.width / 4.8;
      for (let i = 0; i < 4; i++) {
        const fold = i % 2 === 0 ? 1 : -1;
        const lift = open * (i === 1 || i === 2 ? rect.height * 0.32 : rect.height * 0.12);
        const sx = rect.x + i * w * 1.05 + fold * open * rect.width * 0.03;
        const sy = rect.y + rect.height * 0.07 + Math.sin(time * 1.4 + i) * 4;
        const h = Math.max(rect.height * 0.22, rect.height - lift);
        helpers.fillRect(ctx, { x: sx, y: sy, width: w, height: h }, "#f8fafc", 0.94);
        helpers.fillRect(ctx, { x: sx + w * 0.08, y: sy + rect.height * 0.08, width: w * 0.16, height: Math.max(8, h - rect.height * 0.12) }, "#cbd5e1", 0.25 + open * 0.18);
        helpers.line(ctx, sx + w * 0.5, sy, sx + w * (0.5 + Math.sin(time * 2.2 + i) * (0.04 + open * 0.1)), sy + h, "#64748b", 2, 0.18 + shadow * 0.25);
      }
      return true;
    },
    rooftopSheetsBack: ({ ctx, rect, visual, helpers }) => {
      const open = visual.openAmount || 0;
      const w = rect.width / 3.6;
      for (let i = 0; i < 3; i++) {
        const shift = open * (i - 1) * rect.width * 0.07;
        const h = rect.height - open * rect.height * 0.24;
        helpers.fillRect(ctx, { x: rect.x + i * w * 0.95 + shift, y: rect.y + rect.height * 0.04, width: w, height: h }, "#e2e8f0", visual.alpha || 0.8);
        helpers.line(ctx, rect.x + i * w * 0.95 + shift + w * 0.2, rect.y + rect.height * 0.16, rect.x + i * w * 0.95 + shift + w * 0.75, rect.y + h, "#475569", 2, 0.16 + open * 0.18);
      }
      return true;
    },
    oldCopperBell: ({ ctx, rect, visual, time, helpers }) => {
      const s = (visual.swing || 0) * Math.sin(time * 5.2) * rect.width * 0.12;
      const cx = rect.x + rect.width * 0.5 + s;
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, cx, rect.y + rect.height * 0.28, "#78350f", 4, 1);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.6, rect.width * 0.55, "#fbbf24", visual.glowAlpha || 0);
      helpers.fillRect(ctx, { x: cx - rect.width * 0.16, y: rect.y + rect.height * 0.25, width: rect.width * 0.32, height: rect.height * 0.14 }, "#92400e", 1);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.57, rect.width * 0.38, "#b45309", 1);
      helpers.fillRect(ctx, { x: cx - rect.width * 0.38, y: rect.y + rect.height * 0.55, width: rect.width * 0.76, height: rect.height * 0.25 }, "#a16207", 1);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.83, rect.width * 0.12, "#451a03", 1);
      return true;
    },
    revealedCarriageDoor: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0.01) return true;
      const open = Math.min(1, visual.openAmount || 0);
      helpers.fillRect(ctx, rect, "#0f172a", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.12, width: rect.width * 0.76, height: rect.height * 0.74 }, "#020617", a);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 3);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#64748b", 2, a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * (0.18 + open * 0.18), y: rect.y + rect.height * 0.2, width: rect.width * 0.22, height: rect.height * 0.58 }, "#1e293b", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * (0.6 - open * 0.18), y: rect.y + rect.height * 0.2, width: rect.width * 0.22, height: rect.height * 0.58 }, "#1e293b", a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.52, 4, "#fbbf24", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.78, width: rect.width * 0.64, height: rect.height * 0.08 }, "#334155", a);
      return true;
    },
    foregroundClothesPins: ({ ctx, rect, visual, time, helpers }) => {
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.013, rect.x + rect.width, rect.y + rect.height * 0.039, "#64748b", 2, 0.65);
      for (let i = 0; i < 10; i++) {
        const x = rect.x + rect.width * (0.06 + i * 0.09);
        const y = rect.y + rect.height * 0.016 + Math.sin(time * 2 + i) * (visual.swing || 0) * 3;
        helpers.fillRect(ctx, { x, y, width: rect.width * 0.009, height: rect.height * 0.058 }, i % 2 ? "#facc15" : "#e2e8f0", 0.85);
      }
      return true;
    },
    trainCabinWithWindows: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#182235", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.17 }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.82, width: rect.width, height: rect.height * 0.18 }, "#1f2937", 1);
      const wx = rect.x + rect.width * 0.11, wy = rect.y + rect.height * 0.2, ww = rect.width * 0.78, wh = rect.height * 0.43;
      helpers.fillRect(ctx, { x: wx, y: wy, width: ww, height: wh }, "#08111f", 1);
      const drift = (time * 18 * (visual.driftX || 1)) % (ww * 0.25);
      for (let i = -1; i < 7; i++) {
        const bx = wx + i * ww * 0.22 - drift;
        helpers.fillRect(ctx, { x: bx, y: wy + wh * 0.44, width: ww * 0.15, height: wh * 0.56 }, "#334155", 0.95);
        helpers.fillRect(ctx, { x: bx + ww * 0.025, y: wy + wh * 0.52, width: ww * 0.04, height: wh * 0.12 }, "#94a3b8", 0.55);
        helpers.fillRect(ctx, { x: bx + ww * 0.085, y: wy + wh * 0.52, width: ww * 0.04, height: wh * 0.12 }, "#94a3b8", 0.45);
      }
      helpers.strokeRect(ctx, { x: wx, y: wy, width: ww, height: wh }, "#cbd5e1", 5);
      helpers.line(ctx, wx + ww * 0.33, wy, wx + ww * 0.33, wy + wh, "#cbd5e1", 4, 1);
      helpers.line(ctx, wx + ww * 0.66, wy, wx + ww * 0.66, wy + wh, "#cbd5e1", 4, 1);
      helpers.line(ctx, rect.x + rect.width * 0.06, rect.y + rect.height * 0.74, rect.x + rect.width * 0.94, rect.y + rect.height * 0.74, "#475569", 3, 0.9);
      return true;
    },
    carriageFloorShadow: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", 0.38);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.13, rect.x + rect.width, rect.y + rect.height * 0.13, "#94a3b8", 2, 0.35);
      return true;
    },
    trainClotheslineRail: ({ ctx, rect, visual, time, helpers }) => {
      const amp = (visual.swing || 1) * 3;
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5 + Math.sin(time * 1.7) * amp, "#cbd5e1", 5, 0.95);
      for (let i = 0; i < 8; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.12);
        helpers.line(ctx, x, rect.y + rect.height * 0.5, x, rect.y + rect.height * 1.25, "#94a3b8", 2, 0.75);
        helpers.fillCircle(ctx, x, rect.y + rect.height * 1.28, rect.height * 0.2, "#e2e8f0", 0.85);
      }
      return true;
    },
    trainHangingSheets: ({ ctx, rect, visual, time, helpers }) => {
      const amp = (visual.swing || 1) * 7;
      for (let i = 0; i < 4; i++) {
        const w = rect.width * 0.19;
        const x = rect.x + rect.width * (0.06 + i * 0.23) + Math.sin(time * 1.6 + i) * amp;
        const h = rect.height * (0.78 + (i % 2) * 0.12);
        helpers.fillRect(ctx, { x, y: rect.y + rect.height * 0.04, width: w, height: h }, "#f8fafc", visual.alpha || 0.9);
        helpers.line(ctx, x + w * 0.25, rect.y + rect.height * 0.13, x + w * 0.42, rect.y + h, "#94a3b8", 2, 0.22);
        helpers.line(ctx, x + w * 0.72, rect.y + rect.height * 0.09, x + w * 0.58, rect.y + h, "#64748b", 2, 0.18);
      }
      return true;
    },
    emptyCarriageSeat: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.35, width: rect.width, height: rect.height * 0.45 }, "#334155", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y, width: rect.width * 0.84, height: rect.height * 0.42 }, "#475569", 1);
      helpers.strokeRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.35, width: rect.width, height: rect.height * 0.45 }, "#94a3b8", 2);
      return true;
    },
    softWindowGlass: ({ ctx, rect, helpers }) => {
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.1, rect.x + rect.width * 0.34, rect.y + rect.height * 0.88, "#e0f2fe", 2, 0.16);
      helpers.line(ctx, rect.x + rect.width * 0.58, rect.y + rect.height * 0.06, rect.x + rect.width * 0.78, rect.y + rect.height * 0.9, "#e0f2fe", 2, 0.13);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
