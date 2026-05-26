export const dreamCanvasExtension = {
  id: "r4-flowcheck-rain-platform-paper-road-gpt55-retry3-extension",
  visualDrawers: {
    oldStationBackdrop: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#08111f", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.62, width: rect.width, height: rect.height * 0.38 }, "#101827", 1);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.18, rect.x + rect.width, rect.y + rect.height * 0.1, "#1f2937", 5, 0.8);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.31, rect.x + rect.width, rect.y + rect.height * 0.26, "#111827", 3, 0.9);
      return true;
    },
    blackWaterUnderRails: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#030712", visual.alpha || 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.28 }, "#0f172a", 0.7);
      for (let i = 0; i < 9; i++) {
        const y = rect.y + rect.height * (0.2 + i * 0.08);
        const shift = Math.sin(time * 0.8 + i) * rect.width * 0.015;
        helpers.line(ctx, rect.x + rect.width * 0.04 + shift, y, rect.x + rect.width * 0.96 + shift, y + Math.sin(i) * 2, "#334155", 1, 0.18 + (visual.glowAlpha || 0) * 0.22);
      }
      const sx = rect.x + rect.width * 0.17 + Math.sin(time * 0.45) * 8;
      const sy = rect.y + rect.height * 0.54;
      helpers.fillCircle(ctx, sx, sy, rect.height * 0.11, "#020617", 0.55);
      helpers.fillRect(ctx, { x: sx - rect.height * 0.055, y: sy + rect.height * 0.07, width: rect.height * 0.11, height: rect.height * 0.23 }, "#020617", 0.5);
      helpers.line(ctx, sx - rect.height * 0.16, sy + rect.height * 0.15, sx + Math.sin(time * 0.55 - 0.7) * rect.height * 0.08, sy + rect.height * 0.22, "#020617", 5, 0.48);
      helpers.line(ctx, sx + rect.height * 0.16, sy + rect.height * 0.16, sx + rect.height * 0.06 + Math.sin(time * 0.55 - 0.7) * rect.height * 0.07, sy + rect.height * 0.25, "#020617", 5, 0.48);
      return true;
    },
    stationLampRow: ({ ctx, rect, visual, time, helpers }) => {
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.18, rect.x + rect.width, rect.y + rect.height * 0.18, "#334155", 4, 0.9);
      for (let i = 0; i < 7; i++) {
        const x = rect.x + rect.width * (0.06 + i * 0.14);
        const y = rect.y + rect.height * 0.18;
        const blink = helpers.clamp01(0.45 + 0.45 * Math.sin(time * 2.1 - i * 0.9));
        const a = 0.22 + blink * (visual.glowAlpha || 0.7);
        helpers.line(ctx, x, y, x, y + rect.height * 0.18, "#475569", 3, 1);
        helpers.fillCircle(ctx, x, y + rect.height * 0.25, rect.height * 0.055, "#fde68a", a);
        helpers.fillCircle(ctx, x, y + rect.height * 0.25, rect.height * 0.13, "#facc15", a * 0.16);
      }
      return true;
    },
    oldStationPosts: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.09 }, "#111827", 1);
      for (let i = 0; i < 6; i++) {
        const x = rect.x + rect.width * (0.04 + i * 0.18);
        helpers.fillRect(ctx, { x, y: rect.y + rect.height * 0.04, width: rect.width * 0.012, height: rect.height * 0.91 }, "#172033", 0.95);
        helpers.line(ctx, x, rect.y + rect.height * 0.16, x + rect.width * 0.07, rect.y + rect.height * 0.02, "#334155", 2, 0.65);
      }
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.74, rect.x + rect.width, rect.y + rect.height * 0.74, "#475569", 3, 0.75);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.79, rect.x + rect.width, rect.y + rect.height * 0.79, "#111827", 4, 0.85);
      return true;
    },
    vendingMachineNoTickets: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#1e293b", visual.alpha || 1);
      helpers.strokeRect(ctx, rect, "#64748b", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.1, width: rect.width * 0.76, height: rect.height * 0.25 }, "#020617", 1);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.2, rect.x + rect.width * 0.8, rect.y + rect.height * 0.2, "#94a3b8", 1, 0.22);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.48, width: rect.width * 0.64, height: rect.height * 0.075 }, "#f8fafc", 0.35 + (visual.glowAlpha || 0) * 0.65);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.7, y: rect.y + rect.height * 0.62, width: rect.width * 0.14, height: rect.height * 0.08 }, "#0f172a", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.27, rect.y + rect.height * 0.68, rect.width * 0.055, "#ef4444", 0.6);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.82, width: rect.width * 0.64, height: rect.height * 0.1 }, "#0f172a", 0.9);
      return true;
    },
    paperRoadLetters: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#f8fafc", a);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 1);
      const glow = visual.glowAlpha || 0;
      if (glow > 0) helpers.fillRect(ctx, { x: rect.x, y: rect.y - rect.height * 0.9, width: rect.width, height: rect.height * 2.8 }, "#e0f2fe", glow * 0.16);
      const count = Math.max(3, Math.floor(rect.width / 42));
      for (let i = 0; i < count; i++) {
        const x = rect.x + rect.width * ((i + 0.45) / count);
        const pulse = 0.35 + 0.65 * helpers.clamp01(Math.sin(time * 2.2 - i * 0.45) * 0.5 + 0.5);
        const la = 0.18 + glow * pulse;
        helpers.line(ctx, x - rect.height * 0.35, rect.y + rect.height * 0.34, x + rect.height * 0.22, rect.y + rect.height * 0.34, "#0f172a", 1, 0.35);
        helpers.line(ctx, x - rect.height * 0.22, rect.y + rect.height * 0.68, x + rect.height * 0.35, rect.y + rect.height * 0.68, "#38bdf8", 2, la);
      }
      const drill = visual.drillAmount || 0;
      if (drill > 0) {
        helpers.fillCircle(ctx, rect.x + rect.width - rect.height * 0.2, rect.y + rect.height * 0.5, rect.height * (0.45 + drill * 0.35), "#f8fafc", a);
        helpers.fillCircle(ctx, rect.x + rect.width - rect.height * 0.2, rect.y + rect.height * 0.5, rect.height * (0.8 + drill * 0.45), "#bae6fd", glow * 0.2);
      }
      return true;
    },
    waitingBenchTurn: ({ ctx, rect, visual, helpers }) => {
      const t = visual.turnAmount || 0;
      const lean = rect.width * 0.08 * t;
      helpers.fillRect(ctx, { x: rect.x + lean, y: rect.y + rect.height * 0.15, width: rect.width * (1 - 0.16 * t), height: rect.height * 0.18 }, "#334155", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04 + lean * 0.5, y: rect.y + rect.height * 0.43, width: rect.width * (0.92 - 0.12 * t), height: rect.height * 0.16 }, "#475569", 1);
      helpers.line(ctx, rect.x + rect.width * 0.12 + lean, rect.y + rect.height * 0.59, rect.x + rect.width * 0.1, rect.y + rect.height * 0.92, "#1e293b", 4, 1);
      helpers.line(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.59, rect.x + rect.width * (0.84 - 0.1 * t), rect.y + rect.height * 0.92, "#1e293b", 4, 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18 + lean * 0.55, y: rect.y + rect.height * 0.21, width: rect.width * 0.11, height: rect.height * 0.035 }, "#e0f2fe", visual.glowAlpha || 0);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.62 + lean * 0.55, y: rect.y + rect.height * 0.21, width: rect.width * 0.11, height: rect.height * 0.035 }, "#e0f2fe", visual.glowAlpha || 0);
      return true;
    },
    trainDoorSlit: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha || 1);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.06, y: rect.y + rect.height * 0.08, width: rect.width * 0.88, height: rect.height * 0.84 }, "#1e293b", 1);
      const open = visual.openAmount || 0.06;
      const slitW = rect.width * (0.04 + open * 0.28);
      const slitX = rect.x + rect.width * 0.5 - slitW * 0.5;
      const slit = { x: slitX, y: rect.y + rect.height * 0.1, width: slitW, height: rect.height * 0.8 };
      helpers.fillRect(ctx, slit, "#020617", 1);
      helpers.fillRect(ctx, { x: slit.x, y: slit.y + slit.height * 0.72, width: slit.width, height: slit.height * 0.07 }, "#f8fafc", (visual.drillAmount || 0) * 0.9);
      helpers.fillRect(ctx, { x: slit.x - rect.width * 0.035, y: rect.y + rect.height * 0.08, width: rect.width * 0.035, height: rect.height * 0.84 }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: slit.x + slit.width, y: rect.y + rect.height * 0.08, width: rect.width * 0.035, height: rect.height * 0.84 }, "#0f172a", 1);
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y + rect.height * 0.04, rect.x + rect.width * 0.84, rect.y + rect.height * 0.04, "#94a3b8", 2, 0.35);
      helpers.fillRect(ctx, { x: slit.x - slit.width * 1.4, y: slit.y, width: slit.width * 3.8, height: slit.height }, "#38bdf8", (visual.glowAlpha || 0) * 0.12);
      return true;
    },
    fineRainSheet: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density || 0.8;
      const slant = visual.slant || 0.3;
      const len = visual.length || 22;
      for (let i = 0; i < 46; i++) {
        const base = (i * 37) % 1000 / 1000;
        const fall = (base + time * 0.18 * (visual.speed || 1)) % 1;
        const x = rect.x + rect.width * ((i * 73 % 997) / 997);
        const y = rect.y + rect.height * fall;
        helpers.line(ctx, x, y, x + len * slant, y + len, "#cbd5e1", 1, 0.08 + density * 0.16);
      }
      return true;
    },
    platformEdgeRainStreaks: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density || 0.7;
      const slant = visual.slant || 0.3;
      const len = visual.length || 18;
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.2, rect.x + rect.width, rect.y + rect.height * 0.2, "#e0f2fe", 1, 0.08);
      for (let i = 0; i < 32; i++) {
        const base = (i * 41) % 1000 / 1000;
        const fall = (base + time * 0.2 * (visual.speed || 1)) % 1;
        const x = rect.x + rect.width * ((i * 79 % 997) / 997);
        const y = rect.y + rect.height * fall;
        helpers.line(ctx, x, y, x + len * slant, y + len, "#cbd5e1", 1, (visual.alpha || 0.5) * (0.06 + density * 0.08));
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
