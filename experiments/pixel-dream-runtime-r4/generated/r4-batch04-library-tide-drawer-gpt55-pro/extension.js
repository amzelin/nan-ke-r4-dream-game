export const dreamCanvasExtension = {
  id: "r4-batch04-library-tide-drawer-gpt55-pro-extension",
  visualDrawers: {
    readingRoomWall: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1220", visual.alpha ?? 1);
      const h = rect.height;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + h * 0.63, width: rect.width, height: h * 0.37 }, "#111827", 1);
      for (let i = 0; i < 10; i++) {
        const x = rect.x + rect.width * (0.06 + i * 0.095);
        helpers.line(ctx, x, rect.y + h * 0.18, x, rect.y + h * 0.87, "#1f2937", 2, 0.7);
      }
      for (let i = 0; i < 7; i++) {
        const y = rect.y + h * (0.24 + i * 0.075);
        helpers.line(ctx, rect.x + rect.width * 0.03, y, rect.x + rect.width * 0.96, y, "#334155", 1, 0.35);
      }
      const tide = visual.tideHeight || 0;
      if (tide > 0) {
        const base = rect.y + h * (0.82 - tide * 0.08);
        for (let i = 0; i < 8; i++) {
          const yy = base + Math.sin(time * 1.1 + i) * 2 + i * 7;
          helpers.line(ctx, rect.x + rect.width * 0.03, yy, rect.x + rect.width * 0.98, yy + Math.sin(i) * 3, "#0e7490", 2, 0.12 + tide * 0.16);
        }
      }
      return true;
    },
    libraryWindows: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      const glow = visual.glowAlpha || 0;
      for (let i = 0; i < 4; i++) {
        const w = rect.width / 5;
        const x = rect.x + w * (0.55 + i);
        const y = rect.y + rect.height * 0.18;
        helpers.fillRect(ctx, { x, y, width: w * 0.58, height: rect.height * 0.56 }, "#fef3c7", a * (0.36 + glow * 0.5 + Math.sin(time * 1.7 + i) * 0.04));
        helpers.strokeRect(ctx, { x, y, width: w * 0.58, height: rect.height * 0.56 }, "#475569", 2);
        helpers.line(ctx, x + w * 0.29, y, x + w * 0.29, y + rect.height * 0.56, "#334155", 1, 0.8);
        helpers.line(ctx, x, y + rect.height * 0.28, x + w * 0.58, y + rect.height * 0.28, "#334155", 1, 0.8);
      }
      return true;
    },
    waterDeskRow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.28, width: rect.width, height: rect.height * 0.42 }, "#4b3526", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.18, width: rect.width, height: rect.height * 0.22 }, "#183447", 0.82);
      for (let i = 0; i < 9; i++) {
        const y = rect.y + rect.height * (0.22 + i * 0.018) + Math.sin(time * 1.6 + i) * 1.8;
        helpers.line(ctx, rect.x + rect.width * 0.04, y, rect.x + rect.width * 0.96, y + Math.sin(time + i) * 2, "#67e8f9", 1, 0.16 + (visual.density || 0) * 0.18);
      }
      for (let i = 0; i < 5; i++) {
        const lx = rect.x + rect.width * (0.08 + i * 0.2);
        helpers.fillRect(ctx, { x: lx, y: rect.y + rect.height * 0.62, width: rect.width * 0.025, height: rect.height * 0.34 }, "#2a1f1a", a);
      }
      return true;
    },
    clockFishSecond: ({ ctx, rect, visual, time, helpers }) => {
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const r = Math.min(rect.width, rect.height) * 0.43;
      helpers.fillCircle(ctx, cx, cy, r, "#d6d3d1", 1);
      helpers.fillCircle(ctx, cx, cy, r * 0.86, "#0f172a", 0.92);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.1, y: rect.y + rect.height * 0.1, width: rect.width * 0.8, height: rect.height * 0.8 }, "#78350f", 3);
      helpers.line(ctx, cx, cy, cx, cy - r * 0.52, "#f8fafc", 3, 0.9);
      helpers.line(ctx, cx, cy, cx + r * 0.48, cy, "#f8fafc", 3, 0.9);
      const ang = Math.sin(time * 1.4) * 1.15 + Math.PI * 0.5;
      const ex = cx + Math.cos(ang) * r * 0.58;
      const ey = cy + Math.sin(ang) * r * 0.34;
      helpers.line(ctx, cx, cy, ex, ey, "#38bdf8", 2, 0.9);
      helpers.fillCircle(ctx, ex, ey, r * 0.07, "#67e8f9", 0.95);
      helpers.fillCircle(ctx, cx, cy, r * 0.05, "#facc15", 1);
      helpers.fillCircle(ctx, cx - r * 0.25, cy - r * 0.18, r * 0.08, "#e0f2fe", 0.18);
      return true;
    },
    librarianDeskCard: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.53, width: rect.width, height: rect.height * 0.32 }, "#3f2f25", 1);
      const hx = rect.x + rect.width * 0.2;
      const hy = rect.y + rect.height * 0.22;
      helpers.fillCircle(ctx, hx, hy, rect.height * 0.13, "#c7b299", 1);
      helpers.fillRect(ctx, { x: hx - rect.width * 0.09, y: hy + rect.height * 0.12, width: rect.width * 0.18, height: rect.height * 0.28 }, "#1f2937", 1);
      const push = visual.openAmount || 0;
      helpers.line(ctx, hx + rect.width * 0.08, hy + rect.height * 0.22, rect.x + rect.width * (0.55 + push * 0.08), rect.y + rect.height * 0.67, "#c7b299", 4, 0.9);
      if ((visual.glowAlpha || 0) > 0) helpers.fillCircle(ctx, rect.x + rect.width * 0.76, rect.y + rect.height * 0.69, rect.height * 0.18, "#fde68a", visual.glowAlpha * 0.35);
      return true;
    },
    borrowCard: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha || 0;
      if (glow > 0) helpers.fillCircle(ctx, rect.x + rect.width / 2, rect.y + rect.height / 2, Math.max(rect.width, rect.height) * 0.62, "#fde68a", glow * 0.35);
      helpers.fillRect(ctx, rect, "#e7d8b3", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#7c2d12", 2);
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y + rect.height * 0.35, rect.x + rect.width * 0.82, rect.y + rect.height * 0.35, "#92400e", 1, 0.65);
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y + rect.height * 0.55, rect.x + rect.width * 0.72, rect.y + rect.height * 0.55, "#92400e", 1, 0.45);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.74, rect.height * 0.08, "#0e7490", 0.75 + Math.sin(time * 2) * 0.08);
      return true;
    },
    shelfBoatBooks: ({ ctx, rect, visual, time, helpers }) => {
      const tide = visual.tideHeight || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.05, width: rect.width, height: rect.height * 0.78 }, "#3b2a20", 1);
      helpers.strokeRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.05, width: rect.width, height: rect.height * 0.78 }, "#6b4e36", 4);
      for (let shelf = 0; shelf < 3; shelf++) {
        const sy = rect.y + rect.height * (0.14 + shelf * 0.2);
        helpers.line(ctx, rect.x + rect.width * 0.04, sy + rect.height * 0.15, rect.x + rect.width * 0.96, sy + rect.height * 0.15, "#8b5e34", 4, 1);
        for (let i = 0; i < 14; i++) {
          const bw = rect.width * (0.035 + (i % 3) * 0.007);
          const bx = rect.x + rect.width * 0.06 + i * rect.width * 0.062;
          const bh = rect.height * (0.09 + (i % 4) * 0.012);
          const colors = ["#7f1d1d", "#1e3a8a", "#365314", "#78350f"];
          helpers.fillRect(ctx, { x: bx, y: sy + rect.height * 0.14 - bh, width: bw, height: bh }, colors[i % 4], 0.95);
        }
      }
      const hullY = rect.y + rect.height * (0.79 + Math.sin(time * 1.3) * 0.01 * tide);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: hullY, width: rect.width * 0.84, height: rect.height * 0.08 }, "#261a14", 1);
      helpers.line(ctx, rect.x + rect.width * 0.06, hullY, rect.x + rect.width * 0.2, hullY + rect.height * 0.13, "#261a14", 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.94, hullY, rect.x + rect.width * 0.8, hullY + rect.height * 0.13, "#261a14", 5, 1);
      if (tide > 0) {
        for (let i = 0; i < 7; i++) {
          const y = rect.y + rect.height * (0.24 + i * 0.085) + Math.sin(time * 2 + i) * 2;
          helpers.line(ctx, rect.x + rect.width * 0.1, y, rect.x + rect.width * 0.9, y + Math.cos(time + i) * 2, "#22d3ee", 1, tide * 0.35);
        }
      }
      return true;
    },
    bottomDrawer: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0;
      const dx = rect.width * 0.18 * open;
      helpers.fillRect(ctx, { x: rect.x + dx, y: rect.y, width: rect.width, height: rect.height }, "#5b3a29", 1);
      helpers.strokeRect(ctx, { x: rect.x + dx, y: rect.y, width: rect.width, height: rect.height }, "#9a6b45", 3);
      helpers.fillCircle(ctx, rect.x + dx + rect.width * 0.5, rect.y + rect.height * 0.5, rect.height * 0.08, "#caa36a", 1);
      const tide = visual.tideHeight || 0;
      if (tide > 0) {
        for (let i = 0; i < 5; i++) {
          const x = rect.x + dx + rect.width * (0.1 + i * 0.18);
          helpers.line(ctx, x, rect.y + rect.height * 0.08, x + Math.sin(time + i) * 6, rect.y + rect.height * 0.92, "#67e8f9", 2, tide * 0.28);
        }
      }
      return true;
    },
    tideDoor: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0;
      const dock = visual.dockAmount || 0;
      helpers.fillRect(ctx, rect, "#2a201d", visual.alpha ?? 1);
      const gapW = rect.width * (0.08 + open * 0.58);
      const gap = { x: rect.x + rect.width * 0.5 - gapW * 0.5, y: rect.y + rect.height * 0.08, width: gapW, height: rect.height * 0.86 };
      helpers.fillRect(ctx, gap, "#020617", 1);
      for (let i = 0; i < 8; i++) {
        const y = gap.y + gap.height * (0.55 + i * 0.045) + Math.sin(time * 1.4 + i) * 2;
        helpers.line(ctx, gap.x + gap.width * 0.08, y, gap.x + gap.width * 0.92, y + Math.cos(time + i) * 2, "#0ea5e9", 1, 0.14 + (visual.tideHeight || 0) * 0.16);
      }
      if (dock > 0) {
        for (let i = 0; i < 5; i++) {
          const yy = gap.y + gap.height * (0.72 + i * 0.05);
          helpers.line(ctx, gap.x - rect.width * 0.16 * dock, yy, gap.x + gap.width + rect.width * 0.16 * dock, yy + i * 1.5, "#a16207", 3, dock);
        }
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.18, height: rect.height }, "#3b2a20", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.82, y: rect.y, width: rect.width * 0.18, height: rect.height }, "#3b2a20", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.09 }, "#4a3324", 1);
      helpers.strokeRect(ctx, rect, "#8b5e34", 4);
      const glow = visual.glowAlpha || 0;
      if (glow > 0) helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.55, rect.width * 0.7, "#38bdf8", glow * 0.16);
      return true;
    },
    pageSoundGlyphs: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      for (let i = 0; i < 7; i++) {
        const x = rect.x + rect.width * (0.1 + i * 0.12);
        const y = rect.y + rect.height * (0.28 + Math.sin(time * 1.8 + i) * 0.12);
        helpers.line(ctx, x, y, x + rect.width * 0.06, y + rect.height * 0.08, "#cbd5e1", 1, a * 0.45);
        helpers.line(ctx, x + rect.width * 0.06, y + rect.height * 0.08, x + rect.width * 0.12, y, "#cbd5e1", 1, a * 0.45);
      }
      return true;
    },
    dockSea: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", 1);
      const horizon = rect.y + rect.height * 0.56;
      helpers.fillRect(ctx, { x: rect.x, y: horizon, width: rect.width, height: rect.height - horizon + rect.y }, "#031323", 1);
      for (let i = 0; i < 16; i++) {
        const y = horizon + i * rect.height * 0.025 + Math.sin(time * 1.1 + i) * 3;
        helpers.line(ctx, rect.x + rect.width * 0.03, y, rect.x + rect.width * 0.97, y + Math.cos(i + time) * 2, "#155e75", 2, 0.18 + (visual.density || 0) * 0.12);
      }
      return true;
    },
    libraryLighthouse: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.32, y: rect.y + rect.height * 0.18, width: rect.width * 0.36, height: rect.height * 0.72 }, "#1e293b", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.32, y: rect.y + rect.height * 0.18, width: rect.width * 0.36, height: rect.height * 0.72 }, "#64748b", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.25, y: rect.y + rect.height * 0.08, width: rect.width * 0.5, height: rect.height * 0.12 }, "#334155", 1);
      const glow = visual.glowAlpha || 0;
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.17, rect.width * 0.5, "#fde68a", glow * (0.28 + Math.sin(time * 1.2) * 0.04));
      for (let i = 0; i < 4; i++) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.42, y: rect.y + rect.height * (0.28 + i * 0.13), width: rect.width * 0.16, height: rect.height * 0.055 }, "#fef3c7", 0.6 + glow * 0.4);
      }
      return true;
    },
    dockFromDoor: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.78, width: rect.width, height: rect.height * 0.22 }, "#5b3a29", 1);
      for (let i = 0; i < 8; i++) {
        const x = rect.x + i * rect.width / 8;
        helpers.line(ctx, x, rect.y + rect.height * 0.78, x + rect.width * 0.06, rect.y + rect.height, "#2f1f17", 2, 0.8);
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.02, y: rect.y, width: rect.width * 0.06, height: rect.height }, "#3b2a20", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.55, width: rect.width * 0.045, height: rect.height * 0.45 }, "#3b2a20", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.82, y: rect.y + rect.height * 0.55, width: rect.width * 0.045, height: rect.height * 0.45 }, "#3b2a20", 1);
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y + rect.height * 0.08, rect.x + rect.width * 0.22, rect.y + rect.height * 0.78, "#8b5e34", 5, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y + rect.height * 0.08, rect.x + rect.width * 0.86, rect.y + rect.height * 0.78, "#8b5e34", 5, 0.55);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
