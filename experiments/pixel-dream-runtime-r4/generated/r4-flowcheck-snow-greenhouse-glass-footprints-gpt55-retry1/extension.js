export const dreamCanvasExtension = {
  id: "r4-flowcheck-snow-greenhouse-glass-footprints-gpt55-retry1-extension",
  visualDrawers: {
    greenhouseSnowfield: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#f8fafc", a);
      const speed = visual.speed ?? 1;
      const d = visual.density ?? 1;
      for (let i = 0; i < 70; i++) {
        const px = rect.x + ((i * 47 + (time * 18 * speed)) % rect.width);
        const py = rect.y + ((i * 31 + (time * 52 * speed)) % rect.height);
        const r = 1.4 + (i % 4) * 0.55;
        helpers.fillCircle(ctx, px, py, r, "#ffffff", 0.25 + 0.55 * d);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.62, width: rect.width, height: rect.height * 0.38 }, "#e2e8f0", 0.82);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.62, rect.x + rect.width, rect.y + rect.height * 0.62, "#ffffff", 3, 0.7);
      return true;
    },
    wetGreenhouseFloor: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#1f2937", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.36 }, "#475569", 0.28);
      for (let i = 0; i < 12; i++) {
        const y = rect.y + rect.height * (0.18 + (i % 4) * 0.16);
        const x1 = rect.x + rect.width * ((i * 0.083 + time * 0.015) % 1);
        helpers.line(ctx, x1, y, x1 + rect.width * 0.09, y + 2, "#bae6fd", 1.5, 0.16 + (visual.glowAlpha ?? 0.2));
      }
      return true;
    },
    sleepingPottedPlant: ({ ctx, rect, visual, time, helpers }) => {
      const open = helpers.clamp01(visual.openAmount ?? 0);
      const glow = visual.glowAlpha ?? 0;
      const pot = { x: rect.x + rect.width * 0.2, y: rect.y + rect.height * 0.72, width: rect.width * 0.6, height: rect.height * 0.24 };
      helpers.fillRect(ctx, pot, "#78350f", 1);
      helpers.fillRect(ctx, { x: pot.x - pot.width * 0.08, y: pot.y, width: pot.width * 1.16, height: pot.height * 0.28 }, "#92400e", 1);
      const cx = rect.x + rect.width * 0.5;
      const baseY = pot.y;
      helpers.line(ctx, cx, baseY, cx, rect.y + rect.height * (0.36 - 0.13 * open), "#166534", 4, 1);
      for (let i = 0; i < 5; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const h = rect.height * (0.28 + i * 0.035);
        const leafY = baseY - h * (0.38 + 0.1 * open);
        const droop = (1 - open) * rect.height * 0.2;
        const tipX = cx + side * rect.width * (0.16 + 0.05 * i + 0.08 * open);
        const tipY = leafY + droop - open * rect.height * 0.1 + Math.sin(time * 1.6 + i) * open * 2;
        helpers.line(ctx, cx, leafY, tipX, tipY, "#14532d", 5, 1);
        helpers.fillCircle(ctx, tipX, tipY, rect.width * (0.08 + 0.01 * i), "#22c55e", 0.55 + 0.35 * open);
        if (glow > 0) helpers.fillCircle(ctx, tipX, tipY, rect.width * 0.12, "#bbf7d0", glow * 0.22);
      }
      return true;
    },
    frostedGlassDoor: ({ ctx, rect, visual, time, helpers }) => {
      const frost = helpers.clamp01(visual.frost ?? 1);
      const open = helpers.clamp01(visual.openAmount ?? 0);
      helpers.fillRect(ctx, rect, "#0b1120", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.06, width: rect.width * 0.84, height: rect.height * 0.88 }, "#020617", 0.8 * open);
      for (let i = 0; i < 16; i++) {
        const sx = rect.x + rect.width * (0.18 + (i % 4) * 0.18);
        const sy = rect.y + rect.height * (0.14 + Math.floor(i / 4) * 0.18);
        helpers.fillCircle(ctx, sx, sy, rect.width * 0.018, "#e0f2fe", 0.25 * (1 - open));
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.06, width: rect.width * 0.84, height: rect.height * 0.88 }, "#dbeafe", 0.58 * frost);
      for (let i = 0; i < 9; i++) {
        const yy = rect.y + rect.height * (0.12 + i * 0.085);
        helpers.line(ctx, rect.x + rect.width * 0.12, yy, rect.x + rect.width * 0.86, yy + Math.sin(i + time) * 3, "#ffffff", 1, 0.25 * frost);
      }
      helpers.strokeRect(ctx, rect, "#94a3b8", 5);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#cbd5e1", 2, 0.65);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.58, rect.y + rect.height * 0.52, rect.width * 0.035, "#e5e7eb", 0.9);
      if ((visual.glowAlpha ?? 0) > 0) helpers.strokeRect(ctx, { x: rect.x + 4, y: rect.y + 4, width: rect.width - 8, height: rect.height - 8 }, "#bae6fd", 3);
      return true;
    },
    floorGlassFootprints: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density ?? 0.4;
      const glow = visual.glowAlpha ?? 0.25;
      const leaf = helpers.clamp01(visual.openAmount ?? 0);
      for (let i = 0; i < 13; i++) {
        if (i / 13 > density) continue;
        const cx = rect.x + rect.width * (0.04 + i * 0.073);
        const cy = rect.y + rect.height * (0.42 + (i % 2) * 0.28);
        helpers.fillCircle(ctx, cx, cy, rect.height * 0.16, "#e0f2fe", 0.35 + glow * 0.35);
        helpers.fillCircle(ctx, cx + rect.height * 0.13, cy - rect.height * 0.03, rect.height * 0.11, "#f0f9ff", 0.28 + glow * 0.25);
        if (leaf > 0.05) {
          const stem = rect.height * 0.28 * leaf;
          helpers.line(ctx, cx, cy - 3, cx, cy - stem, "#22c55e", 2, leaf);
          helpers.fillCircle(ctx, cx - stem * 0.25, cy - stem * 0.65, stem * 0.22, "#86efac", 0.65 * leaf);
          helpers.fillCircle(ctx, cx + stem * 0.25, cy - stem * 0.85, stem * 0.2, "#bbf7d0", 0.55 * leaf);
        }
      }
      return true;
    },
    footprintPathOnGlass: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0;
      const glow = visual.glowAlpha ?? 0;
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const cx = rect.x + rect.width * (0.25 + 0.5 * t + Math.sin(i) * 0.08);
        const cy = rect.y + rect.height * (0.92 - 0.82 * t);
        helpers.fillCircle(ctx, cx, cy, rect.width * 0.055, "#ecfeff", a * (0.55 + glow * 0.3));
        helpers.fillCircle(ctx, cx + rect.width * 0.04, cy - rect.height * 0.012, rect.width * 0.04, "#bae6fd", a * 0.7);
        helpers.fillCircle(ctx, cx, cy, rect.width * 0.12, "#67e8f9", a * glow * 0.12);
      }
      helpers.line(ctx, rect.x + rect.width * 0.27, rect.y + rect.height * 0.92, rect.x + rect.width * 0.76, rect.y + rect.height * 0.1, "#a5f3fc", 2, a * glow * 0.45);
      return true;
    },
    roofWaterDrops: ({ ctx, rect, visual, time, helpers }) => {
      const d = visual.density ?? 1;
      for (let i = 0; i < 32; i++) {
        const x = rect.x + rect.width * ((i + 0.5) / 32);
        const top = rect.y + rect.height * (0.08 + (i % 5) * 0.035);
        const len = rect.height * (0.08 + (i % 4) * 0.035) * d;
        const pulse = 0.65 + 0.35 * helpers.yoyo((time * 0.08 + i * 0.07) % 1);
        helpers.line(ctx, x, top, x, top + len, "#bfdbfe", 1.2, 0.35 * pulse);
        helpers.fillCircle(ctx, x, top + len, 2.2 + (i % 3) * 0.6, "#e0f2fe", 0.45 * pulse);
      }
      return true;
    },
    greenhouseGlassRibs: ({ ctx, rect, visual, helpers }) => {
      const seg = visual.segments ?? 8;
      const a = visual.alpha ?? 1;
      helpers.line(ctx, rect.x, rect.y + rect.height, rect.x + rect.width * 0.5, rect.y, "#cbd5e1", 3, 0.45 * a);
      helpers.line(ctx, rect.x + rect.width, rect.y + rect.height, rect.x + rect.width * 0.5, rect.y, "#cbd5e1", 3, 0.45 * a);
      for (let i = 0; i <= seg; i++) {
        const x = rect.x + rect.width * (i / seg);
        helpers.line(ctx, x, rect.y + rect.height, rect.x + rect.width * 0.5, rect.y, "#e2e8f0", 1, 0.22 * a);
      }
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      return true;
    },
    blackGardenSnowSilence: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.63, width: rect.width, height: rect.height * 0.37 }, "#050505", 1);
      for (let i = 0; i < 36; i++) {
        const x = rect.x + rect.width * ((i * 37 % 101) / 101);
        const y = rect.y + rect.height * ((i * 23 % 89) / 89) * 0.6;
        helpers.fillCircle(ctx, x, y, 1.6 + (i % 3), "#f8fafc", 0.28);
      }
      return true;
    },
    blackGardenFootprintPath: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", 0.15);
      for (let i = 0; i < 15; i++) {
        const cx = rect.x + rect.width * (0.03 + i * 0.064);
        const cy = rect.y + rect.height * (0.55 + (i % 2) * 0.22);
        helpers.fillCircle(ctx, cx, cy, rect.height * 0.14, "#d9f99d", 0.55);
        helpers.fillCircle(ctx, cx, cy, rect.height * 0.28, "#22c55e", 0.08 + (visual.glowAlpha ?? 0) * 0.12);
      }
      return true;
    },
    blackFlowerBed: ({ ctx, rect, visual, time, helpers }) => {
      const open = helpers.clamp01(visual.openAmount ?? 1);
      const glow = visual.glowAlpha ?? 0.35;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.28 }, "#030712", 1);
      for (let i = 0; i < 26; i++) {
        const x = rect.x + rect.width * ((i + 0.5) / 26);
        const base = rect.y + rect.height * 0.78;
        const h = rect.height * (0.16 + open * 0.12 + (i % 5) * 0.035);
        helpers.line(ctx, x, base, x + Math.sin(time + i) * 2 * open, base - h, "#14532d", 2, 0.9);
        helpers.fillCircle(ctx, x, base - h, 4 + (i % 4), "#020617", 1);
        helpers.strokeRect(ctx, { x: x - 4, y: base - h - 4, width: 8, height: 8 }, "#334155", 1);
        if (glow > 0) helpers.fillCircle(ctx, x, base - h, 7 + (i % 4), "#86efac", glow * 0.08);
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
