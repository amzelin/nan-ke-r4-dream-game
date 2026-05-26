export const dreamCanvasExtension = {
  id: "r4-batch01-canteen-moon-ladle-gpt55-pro-extension",
  visualDrawers: {
    servingHatch: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#d6d3c7", a);
      const ox = rect.x + rect.width * 0.18;
      const oy = rect.y + rect.height * 0.18;
      const ow = rect.width * 0.64;
      const oh = rect.height * 0.56;
      helpers.fillRect(ctx, { x: ox, y: oy, width: ow, height: oh }, "#111827", 1);
      helpers.fillRect(ctx, { x: ox + ow * 0.05, y: oy + oh * 0.12, width: ow * 0.9, height: oh * 0.76 }, "#1f2937", 0.95);
      const s = Math.sin(time * 1.7) * rect.height * 0.015;
      helpers.line(ctx, ox + ow * 0.23, oy + oh * 0.85, ox + ow * 0.18, oy + oh * 0.25 + s, "#cbd5e1", 2, visual.steam ?? 0.25);
      helpers.line(ctx, ox + ow * 0.5, oy + oh * 0.88, ox + ow * 0.55, oy + oh * 0.22 - s, "#cbd5e1", 2, visual.steam ?? 0.25);
      helpers.line(ctx, ox + ow * 0.77, oy + oh * 0.84, ox + ow * 0.82, oy + oh * 0.28 + s, "#cbd5e1", 2, visual.steam ?? 0.25);
      helpers.strokeRect(ctx, { x: ox - 7, y: oy - 7, width: ow + 14, height: oh + 14 }, "#6b7280", 7);
      helpers.strokeRect(ctx, rect, "#9ca3af", 3);
      return true;
    },
    queueNightBowls: ({ ctx, rect, helpers }) => {
      const y = rect.y + rect.height * 0.62;
      const xs = [0.12, 0.3, 0.5, 0.7, 0.88];
      const coats = ["#475569", "#64748b", "#334155", "#475569", "#64748b"];
      for (let i = 0; i < xs.length; i += 1) {
        const x = rect.x + rect.width * xs[i];
        helpers.fillCircle(ctx, x, y - rect.height * (0.18 + (i % 2) * 0.04), rect.width * 0.037, "#0f172a", 1);
        helpers.fillRect(ctx, { x: x - rect.width * 0.045, y: y - rect.height * 0.08, width: rect.width * 0.09, height: rect.height * 0.3 }, coats[i], 1);
        helpers.fillRect(ctx, { x: x - rect.width * 0.055, y: y + rect.height * 0.1, width: rect.width * 0.11, height: rect.height * 0.1 }, "#e5e7eb", 1);
        helpers.fillCircle(ctx, x, y + rect.height * 0.11, rect.width * 0.04, "#020617", 1);
      }
      helpers.fillCircle(ctx, rect.x + rect.width * 0.12, y + 9, 2, "#bfdbfe", 0.9);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, y + 11, 2, "#fde68a", 0.9);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.9, y + 10, 2, "#dbeafe", 0.9);
      return true;
    },
    vanishingMenu: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#eab308", 3);
      const rows = visual.rows ?? 7;
      const x = rect.x + rect.width * 0.16;
      const w = rect.width * 0.68;
      const h = rect.height * 0.035;
      const y0 = rect.y + rect.height * 0.18;
      const gap = rect.height * 0.105;
      for (let i = 0; i < 7; i += 1) {
        if (rows > i + 0.5) helpers.fillRect(ctx, { x, y: y0 + gap * i, width: w * (0.66 + ((i * 17) % 28) / 100), height: h }, "#fef3c7", 1);
      }
      helpers.fillCircle(ctx, rect.x + rect.width * 0.86, rect.y + rect.height * 0.12, rect.width * 0.035, "#facc15", visual.glowAlpha ?? 0.1);
      return true;
    },
    moonSoupCauldron: ({ ctx, rect, visual, time, helpers }) => {
      const lift = visual.moonLift ?? 0;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.45 - lift * rect.height * 2.35;
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.13, "#fef3c7", 0.35 * (visual.glowAlpha ?? 0.4));
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.075, "#fde68a", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.36, width: rect.width * 0.84, height: rect.height * 0.44 }, "#1f2937", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.13, y: rect.y + rect.height * 0.29, width: rect.width * 0.74, height: rect.height * 0.18 }, "#020617", 1);
      const wave = Math.sin(time * 4 + (visual.stir ?? 0) * 3) * rect.height * 0.025;
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.39 + wave, rect.x + rect.width * 0.8, rect.y + rect.height * 0.39 - wave, "#60a5fa", 3, 0.45);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.36, width: rect.width * 0.84, height: rect.height * 0.44 }, "#94a3b8", 4);
      return true;
    },
    hugeIronLadle: ({ ctx, rect, visual, time, helpers }) => {
      const spin = visual.spin ?? 0;
      const cx = rect.x + rect.width * 0.55;
      const cy = rect.y + rect.height * 0.62;
      const angle = -0.65 + spin * (time * 4.2);
      const hx = cx + Math.cos(angle) * rect.width * 0.38;
      const hy = cy + Math.sin(angle) * rect.height * 0.42;
      const topx = rect.x + rect.width * 0.18;
      const topy = rect.y + rect.height * 0.04;
      helpers.line(ctx, topx, topy, hx, hy, "#9ca3af", 8, visual.alpha ?? 1);
      helpers.line(ctx, topx, topy, hx, hy, "#e5e7eb", 2, 0.8);
      helpers.line(ctx, topx, topy, rect.x - rect.width * 0.34, rect.y + rect.height * 1.42, "#9ca3af", 5, 0.8);
      helpers.fillCircle(ctx, hx, hy, rect.width * 0.18, "#64748b", 1);
      helpers.fillCircle(ctx, hx, hy, rect.width * 0.12, "#1e293b", 1);
      helpers.fillCircle(ctx, hx, hy, rect.width * 0.24, "#bfdbfe", visual.glowAlpha ?? 0.15);
      return true;
    },
    ladleHandleGrip: ({ ctx, rect, visual, time, helpers }) => {
      const p = visual.pull ?? 0;
      const sway = Math.sin(time * 2.4) * rect.width * 0.025 + p * rect.width * 0.08;
      const x1 = rect.x + rect.width * 0.65;
      const y1 = rect.y;
      const x2 = rect.x + rect.width * 0.38 + sway;
      const y2 = rect.y + rect.height * 0.82;
      helpers.line(ctx, x1, y1, x2, y2, "#9ca3af", 7, visual.alpha ?? 1);
      helpers.line(ctx, x1 + rect.width * 0.08, y1 + rect.height * 0.03, x2 + rect.width * 0.1, y2, "#475569", 3, 0.8);
      helpers.fillRect(ctx, { x: x2 - rect.width * 0.2, y: y2 - rect.height * 0.05, width: rect.width * 0.46, height: rect.height * 0.12 }, "#334155", 1);
      helpers.strokeRect(ctx, { x: x2 - rect.width * 0.2, y: y2 - rect.height * 0.05, width: rect.width * 0.46, height: rect.height * 0.12 }, "#cbd5e1", 2);
      helpers.fillCircle(ctx, x2 + rect.width * 0.03, y2, rect.width * 0.38, "#bfdbfe", visual.glowAlpha ?? 0.08);
      return true;
    },
    servingBowlNight: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.45, width: rect.width * 0.84, height: rect.height * 0.28 }, "#e5e7eb", visual.alpha ?? 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.44, rect.width * 0.42, "#f8fafc", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.42, rect.width * 0.34, "#020617", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.38, rect.y + rect.height * 0.35, rect.width * 0.025, "#dbeafe", 0.9);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.58, rect.y + rect.height * 0.39, rect.width * 0.018, "#fde68a", 0.9);
      if ((visual.full ?? 0) > 0.3) helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.39, rect.width * 0.18, "#fef3c7", visual.glowAlpha ?? 0.6);
      return true;
    },
    lampsTurningStars: ({ ctx, rect, visual, time, helpers }) => {
      const p = visual.starAmount ?? 0;
      const y = rect.y + rect.height * 0.48;
      const rLamp = rect.height * 0.16 * (1 - p) + rect.height * 0.045 * p;
      const glow = visual.glowAlpha ?? 0.4;
      const drawOne = (x, k) => {
        helpers.line(ctx, x, rect.y, x, y - rect.height * 0.12, "#475569", 2, 1 - p * 0.8);
        helpers.fillCircle(ctx, x, y + Math.sin(time * 1.2 + k) * rect.height * 0.025 * p, rLamp * (1 + p * 0.6), p > 0.5 ? "#fde68a" : "#facc15", 0.9);
        helpers.fillCircle(ctx, x, y, rLamp * 3.2, "#fde68a", glow * (0.25 + p * 0.75));
        if (p > 0.45) { helpers.line(ctx, x - rLamp * 2.1, y, x + rLamp * 2.1, y, "#fef3c7", 2, p); helpers.line(ctx, x, y - rLamp * 2.1, x, y + rLamp * 2.1, "#fef3c7", 2, p); }
      };
      for (let i = 0; i < 5; i += 1) drawOne(rect.x + rect.width * (0.1 + i * 0.2), i);
      return true;
    },
    lowMoonHole: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha ?? 1;
      const p = visual.openAmount ?? 0;
      helpers.fillRect(ctx, rect, "#1e293b", a * 0.65);
      const ox = rect.x + rect.width * 0.12;
      const oy = rect.y + rect.height * (0.34 - p * 0.12);
      const ow = rect.width * 0.76;
      const oh = rect.height * (0.38 + p * 0.26);
      helpers.fillCircle(ctx, ox + ow * 0.5, oy + oh * 0.42, ow * 0.46, "#fef3c7", (visual.glowAlpha ?? 0.4) * 0.7);
      helpers.fillRect(ctx, { x: ox, y: oy + oh * 0.42, width: ow, height: oh * 0.58 }, "#fef3c7", (visual.glowAlpha ?? 0.4) * 0.55);
      helpers.fillCircle(ctx, ox + ow * 0.5, oy + oh * 0.45, ow * 0.33, "#020617", 0.95);
      helpers.fillRect(ctx, { x: ox + ow * 0.17, y: oy + oh * 0.42, width: ow * 0.66, height: oh * 0.5 }, "#020617", 0.95);
      helpers.strokeRect(ctx, rect, "#fde68a", 2);
      helpers.line(ctx, ox, oy + oh * 0.92, ox + ow, oy + oh * 0.92, "#fde68a", 3, a);
      return true;
    },
    moonCrawlTunnel: ({ ctx, rect, visual, time, helpers }) => {
      const g = visual.glowAlpha ?? 1;
      const c = visual.crawlGlow ?? 0;
      helpers.fillRect(ctx, rect, "#020617", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.58, rect.height * (0.62 + c * 0.08), "#fef3c7", 0.18 * g);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.52, width: rect.width, height: rect.height * 0.48 }, "#0f172a", 1);
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y + rect.height * 0.58, rect.x + rect.width * 0.96, rect.y + rect.height * 0.58, "#fde68a", 4, 0.7 + c * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.1, rect.y + rect.height * 0.32, rect.x + rect.width * 0.9, rect.y + rect.height * 0.32 + Math.sin(time) * rect.height * 0.02, "#334155", 3, 0.7);
      const stars = [[0.18,0.22,3,"#dbeafe"],[0.38,0.18,2,"#fde68a"],[0.66,0.2,3,"#bfdbfe"],[0.82,0.28,2,"#fef3c7"],[0.5,0.26,2,"#dbeafe"]];
      for (let i = 0; i < stars.length; i += 1) helpers.fillCircle(ctx, rect.x + rect.width * stars[i][0], rect.y + rect.height * stars[i][1], stars[i][2] + c * 2, stars[i][3], 1);
      helpers.strokeRect(ctx, rect, "#475569", 4);
      return true;
    },
    walkableSurface: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, visual.color || "#6b7280", visual.alpha ?? 1);
      helpers.line(ctx, rect.x, rect.y, rect.x + rect.width, rect.y, visual.highlight || "#e5e7eb", 3, 1);
      return true;
    }
  },
  entityDrawers: {},
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
