export const dreamCanvasExtension = {
  id: "r4-batch01-tailor-shadow-coat-gpt55-pro-extension",
  visualDrawers: {
    tailorShopWall: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      const top = rect.y, w = rect.width, h = rect.height;
      for (let i = 0; i < 9; i++) {
        const x = rect.x + w * (i / 8);
        helpers.line(ctx, x, top + h * 0.08, x - w * 0.03, top + h * 0.92, "#1f2937", 2, 0.55);
      }
      for (let j = 0; j < 5; j++) {
        const y = top + h * (0.16 + j * 0.14);
        helpers.line(ctx, rect.x, y, rect.x + w, y + h * 0.025, "#374151", 1, 0.35);
      }
      return true;
    },
    lowTailorMirror: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f172a", visual.alpha ?? 1);
      const inset = Math.min(rect.width, rect.height) * 0.08;
      const glass = { x: rect.x + inset, y: rect.y + inset, width: rect.width - inset * 2, height: rect.height - inset * 2 };
      helpers.fillRect(ctx, glass, "#1e293b", 0.78);
      const sway = Math.sin(time * 0.9) * rect.width * 0.015;
      helpers.fillRect(ctx, { x: glass.x + glass.width * 0.38 + sway, y: glass.y + glass.height * 0.15, width: glass.width * 0.24, height: glass.height * 0.48 }, "#111827", 0.72);
      helpers.fillRect(ctx, { x: glass.x + glass.width * 0.31 + sway, y: glass.y + glass.height * 0.58, width: glass.width * 0.14, height: glass.height * 0.34 }, "#050505", 0.8);
      helpers.fillRect(ctx, { x: glass.x + glass.width * 0.55 + sway, y: glass.y + glass.height * 0.58, width: glass.width * 0.14, height: glass.height * 0.34 }, "#050505", 0.8);
      helpers.line(ctx, glass.x + glass.width * 0.12, glass.y + glass.height * 0.28, glass.x + glass.width * 0.9, glass.y + glass.height * 0.18, "#94a3b8", 2, 0.22 + (visual.glowAlpha || 0));
      helpers.strokeRect(ctx, rect, "#6b4f32", 7);
      helpers.strokeRect(ctx, { x: rect.x + inset * 0.55, y: rect.y + inset * 0.55, width: rect.width - inset * 1.1, height: rect.height - inset * 1.1 }, "#c4a46a", 2);
      return true;
    },
    blackCoatOnForm: ({ ctx, rect, visual, time, helpers }) => {
      const cx = rect.x + rect.width * 0.5;
      helpers.line(ctx, cx, rect.y + rect.height * 0.02, cx, rect.y + rect.height * 0.96, "#49321f", 5, 1);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.02, rect.width * 0.08, "#2b1d14", 1);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.17, rect.x + rect.width * 0.82, rect.y + rect.height * 0.17, "#6b4f32", 4, 1);
      ctx.beginPath();
      ctx.moveTo(cx, rect.y + rect.height * 0.12);
      ctx.lineTo(rect.x + rect.width * 0.14, rect.y + rect.height * 0.34);
      ctx.lineTo(rect.x + rect.width * 0.2, rect.y + rect.height * 0.96);
      ctx.lineTo(rect.x + rect.width * 0.48, rect.y + rect.height * 0.88);
      ctx.lineTo(rect.x + rect.width * 0.52, rect.y + rect.height * 0.88);
      ctx.lineTo(rect.x + rect.width * 0.8, rect.y + rect.height * 0.96);
      ctx.lineTo(rect.x + rect.width * 0.86, rect.y + rect.height * 0.34);
      ctx.closePath();
      ctx.fillStyle = "rgba(3,7,18," + (visual.alpha ?? 1) + ")";
      ctx.fill();
      helpers.line(ctx, cx, rect.y + rect.height * 0.18, cx, rect.y + rect.height * 0.86, "#111827", 2, 0.75);
      helpers.line(ctx, rect.x + rect.width * 0.34, rect.y + rect.height * 0.28, rect.x + rect.width * 0.25, rect.y + rect.height * 0.82, "#1f2937", 2, 0.65);
      helpers.line(ctx, rect.x + rect.width * 0.66, rect.y + rect.height * 0.28, rect.x + rect.width * 0.75, rect.y + rect.height * 0.82, "#1f2937", 2, 0.65);
      return true;
    },
    facelessTailorWithScissors: ({ ctx, rect, visual, time, helpers }) => {
      const cut = visual.openAmount || 0;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.32, y: rect.y + rect.height * 0.22, width: rect.width * 0.36, height: rect.height * 0.58 }, "#2b211b", visual.alpha ?? 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.13, rect.width * 0.18, "#d6c1a1", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.38, y: rect.y + rect.height * 0.07, width: rect.width * 0.24, height: rect.height * 0.13 }, "#171717", 0.95);
      const hx = rect.x + rect.width * 0.48, hy = rect.y + rect.height * 0.42;
      const tipx = rect.x + rect.width * 1.4, tipy = rect.y + rect.height * 0.96;
      helpers.line(ctx, hx, hy, tipx, tipy - rect.height * 0.08 * cut, "#cbd5e1", 4, 1);
      helpers.line(ctx, hx + rect.width * 0.05, hy + rect.height * 0.03, tipx, tipy + rect.height * 0.08 * cut, "#94a3b8", 4, 1);
      helpers.fillCircle(ctx, hx, hy, rect.width * 0.055, "#64748b", 1);
      helpers.fillCircle(ctx, hx + rect.width * 0.09, hy + rect.height * 0.04, rect.width * 0.045, "#64748b", 1);
      helpers.line(ctx, rect.x + rect.width * 0.34, rect.y + rect.height * 0.48, hx, hy, "#d6c1a1", 7, 1);
      helpers.line(ctx, rect.x + rect.width * 0.66, rect.y + rect.height * 0.48, hx + rect.width * 0.1, hy + rect.height * 0.05, "#d6c1a1", 7, 1);
      return true;
    },
    measuredFloorShadow: ({ ctx, rect, visual, time, helpers }) => {
      const bite = visual.biteAmount || 0;
      ctx.beginPath();
      ctx.ellipse(rect.x + rect.width * 0.5 + rect.width * 0.08 * (visual.driftX || 0), rect.y + rect.height * 0.58, rect.width * 0.48, rect.height * 0.38, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0," + (visual.alpha ?? 0.8) + ")";
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const bx = rect.x + rect.width * (0.36 + i * 0.13);
        const by = rect.y + rect.height * (0.42 + (i % 2) * 0.12);
        helpers.fillCircle(ctx, bx, by, rect.height * (0.18 + 0.08 * i) * bite, "#171923", 1);
      }
      helpers.line(ctx, rect.x + rect.width * 0.05, rect.y + rect.height * 0.74, rect.x + rect.width * 0.95, rect.y + rect.height * 0.5, "#020617", 2, 0.45);
      return true;
    },
    hangingClothWithBlackPatches: ({ ctx, rect, visual, time, helpers }) => {
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y, rect.x + rect.width * 0.96, rect.y, "#7c5d3b", 5, 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.04, width: rect.width * 0.84, height: rect.height * 0.88 }, "#7f705f", 0.78);
      for (let i = 0; i < 6; i++) {
        const shown = Math.max(0, Math.min(1, (visual.patchCount || 0) - i));
        if (shown > 0) {
          const px = rect.x + rect.width * (0.16 + (i % 3) * 0.24);
          const py = rect.y + rect.height * (0.16 + Math.floor(i / 3) * 0.34);
          const pw = rect.width * (0.16 + (i % 2) * 0.04);
          const ph = rect.height * 0.18;
          helpers.fillRect(ctx, { x: px, y: py, width: pw, height: ph }, "#020617", Math.min(1, shown));
          helpers.strokeRect(ctx, { x: px, y: py, width: pw, height: ph }, "#334155", 1);
        }
      }
      const d = visual.density || 0;
      helpers.line(ctx, rect.x + rect.width * 0.15, rect.y + rect.height * 0.93, rect.x + rect.width * 0.85, rect.y + rect.height * (0.93 - d * 0.05), "#111827", 2, 0.6);
      return true;
    },
    selfTurningSewingMachine: ({ ctx, rect, visual, time, helpers }) => {
      const speed = visual.speed || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.18 }, "#5b3a22", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.1, y: rect.y + rect.height * 0.28, width: rect.width * 0.58, height: rect.height * 0.28 }, "#101827", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.6, y: rect.y + rect.height * 0.42, width: rect.width * 0.16, height: rect.height * 0.35 }, "#101827", 1);
      const cx = rect.x + rect.width * 0.82, cy = rect.y + rect.height * 0.36, r = rect.height * 0.21;
      helpers.fillCircle(ctx, cx, cy, r, "#1f2937", 1);
      const a = time * (1 + speed * 10);
      helpers.line(ctx, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#cbd5e1", 2, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.55, rect.x + rect.width * 0.95, rect.y + rect.height * (0.2 + 0.1 * Math.sin(a)), "#111827", 1 + speed * 2, 0.55 + speed * 0.35);
      helpers.line(ctx, rect.x + rect.width * 0.7, rect.y + rect.height * 0.46, rect.x + rect.width * 0.7, rect.y + rect.height * (0.68 + 0.05 * Math.sin(a * 2)), "#e5e7eb", 2, 0.8);
      return true;
    },
    narrowPatchPocketDoor: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      const open = visual.openAmount || 0;
      helpers.fillRect(ctx, rect, "#020617", a * 0.88);
      helpers.strokeRect(ctx, rect, "#111827", 5);
      const slitW = rect.width * (0.12 + open * 0.34);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.5 - slitW * 0.5, y: rect.y + rect.height * 0.1, width: slitW, height: rect.height * 0.8 }, "#000000", a);
      for (let i = 0; i < 7; i++) {
        const y = rect.y + rect.height * (0.12 + i * 0.12);
        helpers.line(ctx, rect.x + rect.width * 0.12, y, rect.x + rect.width * 0.88, y + rect.height * 0.02 * Math.sin(time * 2 + i), "#475569", 1, a * (0.35 + (visual.stitchGlow || 0) * 0.45));
      }
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y + rect.height * 0.08, rect.x + rect.width * 0.16, rect.y + rect.height * 0.92, "#94a3b8", 1, a * (visual.stitchGlow || 0));
      helpers.line(ctx, rect.x + rect.width * 0.84, rect.y + rect.height * 0.08, rect.x + rect.width * 0.84, rect.y + rect.height * 0.92, "#94a3b8", 1, a * (visual.stitchGlow || 0));
      return true;
    },
    tailorLintField: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density || 0.4;
      for (let i = 0; i < 18; i++) {
        const px = rect.x + rect.width * ((i * 0.137 + time * 0.015 * (visual.driftX || 0)) % 1);
        const py = rect.y + rect.height * ((i * 0.223 + Math.sin(time * 0.5 + i) * 0.015) % 1);
        helpers.fillCircle(ctx, px, py, 1.2 + (i % 3), "#cbd5e1", (visual.alpha || 0.3) * density * 0.45);
      }
      return true;
    },
    blackCoatLiningCorridor: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#020308", visual.alpha ?? 1);
      const length = visual.length || 1;
      const open = visual.openAmount ?? 1;
      const cx = rect.x + rect.width * (0.54 + 0.06 * length);
      const cy = rect.y + rect.height * 0.54;
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        const x1 = rect.x + rect.width * t;
        helpers.line(ctx, x1, rect.y, cx, cy, "#0f172a", 2, 0.55 + 0.2 * open);
        helpers.line(ctx, x1, rect.y + rect.height, cx, cy, "#111827", 2, 0.4 + 0.15 * open);
      }
      helpers.fillRect(ctx, { x: cx - rect.width * 0.07 * open, y: cy - rect.height * 0.16, width: rect.width * 0.14 * open, height: rect.height * 0.32 }, "#000000", 0.86);
      return true;
    },
    pocketMouthFrame: ({ ctx, rect, visual, time, helpers }) => {
      const open = Math.max(0, Math.min(1, visual.openAmount ?? 1));
      const glow = visual.stitchGlow || 0;
      const lip = rect.width * (0.16 + (1 - open) * 0.22);
      const gap = rect.width - lip * 2;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: lip, height: rect.height }, "#020617", 0.96);
      helpers.fillRect(ctx, { x: rect.x + rect.width - lip, y: rect.y, width: lip, height: rect.height }, "#020617", 0.96);
      helpers.fillRect(ctx, { x: rect.x + lip, y: rect.y + rect.height * 0.08, width: gap, height: rect.height * 0.84 }, "#000000", 0.28 + open * 0.38);
      helpers.line(ctx, rect.x + lip, rect.y + rect.height * 0.02, rect.x + lip - rect.width * 0.08, rect.y + rect.height * 0.96, "#334155", 4, 1);
      helpers.line(ctx, rect.x + rect.width - lip, rect.y + rect.height * 0.02, rect.x + rect.width - lip + rect.width * 0.08, rect.y + rect.height * 0.96, "#334155", 4, 1);
      for (let i = 0; i < 6; i++) {
        const y = rect.y + rect.height * (0.14 + i * 0.13);
        helpers.line(ctx, rect.x + lip * 0.45, y, rect.x + rect.width - lip * 0.45, y + Math.sin(time + i) * rect.height * 0.01, "#64748b", 1, 0.18 + glow * 0.42);
      }
      return true;
    },
    corridorLiningSeams: ({ ctx, rect, visual, time, helpers }) => {
      const speed = visual.speed || 0.2;
      const tight = visual.tightness || 0;
      for (let i = 0; i < 10; i++) {
        const y = rect.y + rect.height * (0.08 + i * 0.09);
        const pull = tight * rect.height * 0.035 * Math.sin(i * 0.8);
        const pulse = 0.18 + 0.12 * Math.sin(time * speed * 4 + i);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y + pull + rect.height * 0.06 * Math.sin(i), "#1f2937", 2 + tight, 0.55 + pulse);
        for (let j = 0; j < 8; j++) {
          const x = rect.x + rect.width * (0.04 + j * 0.13);
          helpers.line(ctx, x, y - 5, x + rect.width * 0.018, y + 5 + pull, "#475569", 1, 0.25 + pulse + tight * 0.18);
        }
      }
      return true;
    },
    farThreadKnot: ({ ctx, rect, visual, time, helpers }) => {
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.5;
      const pull = visual.pull || 0;
      helpers.fillCircle(ctx, cx, cy, rect.width * (0.24 + pull * 0.04), "#020617", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.2, y: rect.y + rect.height * 0.22, width: rect.width * 0.6, height: rect.height * 0.56 }, "#1f2937", 2);
      helpers.line(ctx, rect.x, cy, rect.x + rect.width, cy + Math.sin(time) * rect.height * 0.06, "#64748b", 2 + pull, visual.glowAlpha || 0.2);
      helpers.line(ctx, cx, rect.y, cx + Math.cos(time * 0.7) * rect.width * (0.08 + pull * 0.06), rect.y + rect.height, "#475569", 2, 0.25 + pull * 0.25);
      return true;
    },
    coatInteriorBreath: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0.45;
      const density = visual.density || 0.7;
      for (let i = 0; i < 14; i++) {
        const y = rect.y + rect.height * ((i * 0.071 + time * 0.01 * (visual.driftY || 0.1)) % 1);
        const x = rect.x + rect.width * (0.1 + 0.8 * ((i * 0.191) % 1));
        helpers.fillCircle(ctx, x + Math.sin(time * 0.6 + i) * rect.width * 0.02, y, 2 + (i % 4) * density, "#0f172a", a * 0.5);
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
