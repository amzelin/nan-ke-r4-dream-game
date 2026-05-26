export const dreamCanvasExtension = {
  id: "r4-batch04-convenience-receipt-road-gpt55-pro-extension",
  visualDrawers: {
    convenienceStoreInterior: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#eef6ff", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.68, width: rect.width, height: rect.height * 0.32 }, "#dbeafe", 1);
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.38 }, "#ffffff", 0.28 + glow * 0.35);
      const cols = Math.max(3, Math.round(visual.panels || 5));
      for (let i = 0; i <= cols; i++) {
        const x = rect.x + rect.width * (i / cols);
        helpers.line(ctx, x, rect.y + rect.height * 0.12, x, rect.y + rect.height * 0.68, "#bfdbfe", 1, 0.55);
      }
      for (let j = 0; j < 6; j++) {
        const y = rect.y + rect.height * (0.72 + j * 0.045);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#ffffff", 1, 0.42);
      }
      return true;
    },
    fluorescentWash: ({ ctx, rect, visual, time, helpers }) => {
      const pulse = 0.82 + 0.18 * Math.sin(time * 9.0);
      helpers.fillRect(ctx, rect, "#ffffff", (0.18 + (visual.glowAlpha || 0) * 0.5) * pulse);
      const stripH = rect.height * 0.16;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: stripH }, "#ffffff", 0.85);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.57, y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: stripH }, "#ffffff", 0.85);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: stripH }, "#bfdbfe", 2);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.57, y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: stripH }, "#bfdbfe", 2);
      return true;
    },
    freezerMoonGlass: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#dbeafe", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.07, y: rect.y + rect.height * 0.08, width: rect.width * 0.86, height: rect.height * 0.84 }, "#06111f", 0.92);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x + rect.width * 0.07, rect.y + rect.height * 0.08, rect.width * 0.86, rect.height * 0.84);
      ctx.clip();
      const mx = rect.x + rect.width * (0.52 + 0.035 * Math.sin(time * 0.55 + (visual.driftX || 0)));
      const my = rect.y + rect.height * (0.45 + 0.045 * Math.sin(time * 0.38 + (visual.driftY || 0)));
      const r = rect.width * 0.17;
      helpers.fillCircle(ctx, mx, my, r * 1.55, "#bfdbfe", 0.1 + (visual.glowAlpha || 0) * 0.28);
      helpers.fillCircle(ctx, mx, my, r, "#f8fafc", 0.96);
      helpers.fillCircle(ctx, mx - r * 0.32, my - r * 0.22, r * 0.09, "#cbd5e1", 0.55);
      helpers.fillCircle(ctx, mx + r * 0.22, my + r * 0.12, r * 0.07, "#cbd5e1", 0.45);
      for (let i = 0; i < 5; i++) {
        const yy = rect.y + rect.height * (0.18 + i * 0.15) + Math.sin(time * 0.4 + i) * rect.height * 0.01;
        helpers.line(ctx, rect.x + rect.width * 0.1, yy, rect.x + rect.width * 0.9, yy, "#93c5fd", 1, 0.18);
      }
      ctx.restore();
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.1, rect.x + rect.width * 0.82, rect.y + rect.height * 0.88, "#ffffff", 3, 0.18);
      helpers.line(ctx, rect.x + rect.width * 0.48, rect.y + rect.height * 0.08, rect.x + rect.width * 0.48, rect.y + rect.height * 0.92, "#e0f2fe", 2, 0.75);
      helpers.strokeRect(ctx, rect, "#f8fafc", 5);
      return true;
    },
    watchingShelves: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#e2e8f0", 1);
      helpers.strokeRect(ctx, rect, "#94a3b8", 3);
      const rows = 3;
      const cols = 8;
      for (let r = 0; r < rows; r++) {
        const shelfY = rect.y + rect.height * (0.24 + r * 0.25);
        helpers.line(ctx, rect.x + rect.width * 0.04, shelfY + rect.height * 0.12, rect.x + rect.width * 0.96, shelfY + rect.height * 0.12, "#64748b", 5, 0.8);
        for (let c = 0; c < cols; c++) {
          const px = rect.x + rect.width * (0.07 + c * 0.112);
          const py = shelfY;
          const pw = rect.width * 0.07;
          const ph = rect.height * (0.13 + ((c + r) % 2) * 0.035);
          const color = (r === 0) ? "#f59e0b" : (c % 3 === 0 ? "#38bdf8" : c % 3 === 1 ? "#fb7185" : "#a7f3d0");
          helpers.fillRect(ctx, { x: px, y: py, width: pw, height: ph }, color, 0.9);
          helpers.fillRect(ctx, { x: px + pw * 0.12, y: py + ph * 0.15, width: pw * 0.76, height: ph * 0.2 }, "#ffffff", 0.42);
          const fa = visual.faceAlpha || 0;
          if (fa > 0.01) {
            const cx = px + pw * 0.5;
            const cy = py + ph * 0.57;
            helpers.fillCircle(ctx, cx, cy, Math.min(pw, ph) * 0.25, "#f8fafc", fa * 0.78);
            helpers.line(ctx, cx - pw * 0.17, cy, cx - pw * 0.04, cy, "#334155", 1, fa);
            helpers.line(ctx, cx + pw * 0.04, cy, cx + pw * 0.17, cy, "#334155", 1, fa);
            helpers.line(ctx, cx - pw * 0.12, cy + ph * 0.16, cx + pw * 0.12, cy + ph * 0.16, "#64748b", 1, fa * 0.7);
          }
        }
      }
      const retreat = visual.openAmount || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#0f172a", retreat * 0.12);
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y + rect.height * 0.08, rect.x + rect.width * 0.96, rect.y + rect.height * 0.08, "#ffffff", 2, 0.35);
      return true;
    },
    counterRegisterBell: ({ ctx, rect, visual, time, helpers }) => {
      const top = { x: rect.x, y: rect.y + rect.height * 0.46, width: rect.width, height: rect.height * 0.54 };
      helpers.fillRect(ctx, top, "#cbd5e1", 1);
      helpers.strokeRect(ctx, top, "#64748b", 3);
      const reg = { x: rect.x + rect.width * 0.13, y: rect.y + rect.height * 0.12, width: rect.width * 0.34, height: rect.height * 0.45 };
      helpers.fillRect(ctx, reg, "#334155", 1);
      helpers.fillRect(ctx, { x: reg.x + reg.width * 0.12, y: reg.y + reg.height * 0.15, width: reg.width * 0.76, height: reg.height * 0.22 }, "#bbf7d0", 0.85);
      for (let i = 0; i < 3; i++) helpers.fillRect(ctx, { x: reg.x + reg.width * (0.18 + i * 0.22), y: reg.y + reg.height * 0.52, width: reg.width * 0.12, height: reg.height * 0.12 }, "#94a3b8", 1);
      const bx = rect.x + rect.width * 0.72;
      const by = rect.y + rect.height * 0.44;
      const ring = visual.openAmount || 0;
      helpers.fillCircle(ctx, bx, by, rect.width * 0.09 + ring * rect.width * 0.01 * Math.sin(time * 28), "#f8fafc", 1);
      helpers.fillCircle(ctx, bx, by - rect.height * 0.07, rect.width * 0.025, "#eab308", 1);
      helpers.line(ctx, bx - rect.width * 0.09, by, bx + rect.width * 0.09, by, "#94a3b8", 2, 0.85);
      const g = visual.glowAlpha || 0;
      helpers.fillCircle(ctx, bx, by, rect.width * 0.23, "#ffffff", g * (0.2 + 0.08 * Math.sin(time * 18)));
      if (ring > 0.02) {
        helpers.line(ctx, bx - rect.width * 0.16, by - rect.height * 0.2, bx - rect.width * 0.24, by - rect.height * 0.31, "#ffffff", 2, g);
        helpers.line(ctx, bx + rect.width * 0.16, by - rect.height * 0.2, bx + rect.width * 0.24, by - rect.height * 0.31, "#ffffff", 2, g);
      }
      return true;
    },
    receiptRoad: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0.01) return true;
      const curl = visual.curl || 0;
      helpers.fillRect(ctx, rect, "#ffffff", a);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 1);
      for (let i = 0; i < 10; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.085);
        const y1 = rect.y + rect.height * (0.28 + 0.08 * Math.sin(time * 1.5 + i));
        const y2 = y1 + rect.height * 0.38;
        helpers.line(ctx, x, y1, x + rect.width * 0.035, y2, "#94a3b8", 1, a * 0.45);
      }
      helpers.line(ctx, rect.x + rect.width * 0.05, rect.y + rect.height * 0.5, rect.x + rect.width * 0.95, rect.y + rect.height * 0.5, "#e2e8f0", 2, a * 0.7);
      const rollX = rect.x + rect.width * (0.08 + 0.1 * Math.sin(time * 0.8));
      helpers.fillCircle(ctx, rollX, rect.y + rect.height * 0.15, rect.height * 0.18 * curl, "#f8fafc", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.18 }, "#dbeafe", a * 0.35);
      helpers.fillRect(ctx, rect, "#ffffff", (visual.glowAlpha || 0) * 0.18);
      return true;
    },
    doorToIdenticalStore: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#dbeafe", 0.35);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x + rect.width * 0.12, rect.y + rect.height * 0.08, rect.width * 0.76, rect.height * 0.84);
      ctx.clip();
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.08, width: rect.width * 0.76, height: rect.height * 0.84 }, "#f8fbff", 0.92);
      const open = visual.openAmount || 0;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.16, width: rect.width * 0.64, height: rect.height * 0.16 }, "#ffffff", 0.55 + open * 0.25);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.25, y: rect.y + rect.height * 0.45, width: rect.width * 0.5, height: rect.height * 0.12 }, "#e2e8f0", 0.8);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.34, y: rect.y + rect.height * 0.5, width: rect.width * 0.1, height: rect.height * 0.1 }, "#f59e0b", 0.75);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.5, y: rect.y + rect.height * 0.5, width: rect.width * 0.1, height: rect.height * 0.1 }, "#38bdf8", 0.75);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.72, rect.x + rect.width * 0.8, rect.y + rect.height * 0.72, "#cbd5e1", 2, 0.8);
      ctx.restore();
      helpers.line(ctx, rect.x + rect.width * 0.24, rect.y + rect.height * 0.12, rect.x + rect.width * 0.72, rect.y + rect.height * 0.86, "#ffffff", 2, 0.35);
      helpers.strokeRect(ctx, rect, "#e2e8f0", 4);
      helpers.fillRect(ctx, rect, "#ffffff", (visual.glowAlpha || 0) * (0.16 + 0.04 * Math.sin(time * 11)));
      return true;
    },
    narrowDoorFrame: ({ ctx, rect, visual, helpers }) => {
      const w = rect.width;
      const h = rect.height;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: w * 0.08, height: h }, "#f8fafc", visual.alpha || 1);
      helpers.fillRect(ctx, { x: rect.x + w * 0.92, y: rect.y, width: w * 0.08, height: h }, "#f8fafc", visual.alpha || 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: w, height: h * 0.05 }, "#f8fafc", visual.alpha || 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + h * 0.95, width: w, height: h * 0.05 }, "#cbd5e1", 0.9);
      helpers.strokeRect(ctx, rect, "#ffffff", 2);
      helpers.fillRect(ctx, rect, "#ffffff", (visual.glowAlpha || 0) * 0.08);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
