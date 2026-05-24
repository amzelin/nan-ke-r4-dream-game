export const dreamCanvasExtension = {
  id: "r4-bundle-night-bus-sea-window-aperturetest-extension",
  visualDrawers: {
    busCeilingStrip: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#111827", alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - 10, width: rect.width, height: 10 }, "#334155", 0.45 * alpha);
      const r3 = helpers.progress(flags, time, "ring3", 1.6, 0);
      const pulse = 0.08 + 0.05 * Math.sin(time * 1.2);
      helpers.fillRect(ctx, { x: rect.x + 40, y: rect.y + 18, width: rect.width - 80, height: 16 }, "#f8e7b5", (0.12 + pulse) * (1 - 0.85 * r3));
      return true;
    },
    busLeftWall: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#0f172a", alpha);
      helpers.line(ctx, rect.x + rect.width - 2, rect.y, rect.x + rect.width - 2, rect.y + rect.height, "#475569", 3, 0.8 * alpha);
      return true;
    },
    busLowerWall: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const r3 = helpers.progress(flags, time, "ring3", 1.6, 0);
      helpers.fillRect(ctx, rect, "#1f2937", alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 20 }, "#374151", 0.75 * alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - 12, width: rect.width, height: 12 }, "#111827", 0.85 * alpha);
      helpers.fillRect(ctx, { x: rect.x + 24, y: rect.y + 24, width: rect.width - 48, height: 20 }, "#9ca3af", 0.06 * (1 - r3));
      return true;
    },
    busRearBench: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 20, width: rect.width, height: rect.height - 20 }, "#3f1d2e", 0.95 * alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 24 }, "#6b213f", 0.92 * alpha);
      helpers.line(ctx, rect.x + 14, rect.y + 36, rect.x + rect.width - 14, rect.y + 36, "#9f365c", 2, 0.6 * alpha);
      return true;
    },
    busPole: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#94a3b8", 0.85 * alpha);
      helpers.fillRect(ctx, { x: rect.x + 2, y: rect.y, width: 3, height: rect.height }, "#e2e8f0", 0.35 * alpha);
      return true;
    },
    frontSeats: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const w = rect.width;
      const h = rect.height;
      helpers.fillRect(ctx, { x: rect.x + w * 0.04, y: rect.y + h * 0.34, width: w * 0.24, height: h * 0.5 }, "#2b3444", 0.9 * alpha);
      helpers.fillRect(ctx, { x: rect.x + w * 0.34, y: rect.y + h * 0.28, width: w * 0.26, height: h * 0.56 }, "#243041", 0.82 * alpha);
      helpers.fillRect(ctx, { x: rect.x + w * 0.7, y: rect.y + h * 0.22, width: w * 0.2, height: h * 0.56 }, "#1f2937", 0.72 * alpha);
      return true;
    },
    busDriver: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const r3 = helpers.progress(flags, time, "ring3", 1.6, 0);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.38, y: rect.y + rect.height * 0.44, width: rect.width * 0.26, height: rect.height * 0.52 }, "#0b1020", 0.9 * alpha);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.28, rect.width * 0.16, "#111827", 0.95 * alpha);
      helpers.line(ctx, rect.x + rect.width * 0.54, rect.y + rect.height * 0.44, rect.x + rect.width * 0.74, rect.y + rect.height * 0.52, "#0f172a", 4, 0.8 * alpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.62, width: rect.width * 0.22, height: rect.height * 0.06 }, "#93c5fd", 0.1 * (1 - 0.6 * r3));
      return true;
    },
    stopBellButton: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const baseGlow = visual.glowAlpha == null ? 0.3 : visual.glowAlpha;
      const p1 = helpers.progress(flags, time, "ring1", 0.56, 0);
      const p2 = helpers.progress(flags, time, "ring2", 0.62, 0);
      const p3 = helpers.progress(flags, time, "ring3", 0.78, 0);
      const pulse = Math.max(4 * p1 * (1 - p1), 4 * p2 * (1 - p2), 4 * p3 * (1 - p3));
      const pressed = helpers.clamp01(pulse);
      const glow = baseGlow + pulse * 0.72;
      helpers.fillRect(ctx, rect, "#1f2937", alpha);
      helpers.strokeRect(ctx, rect, "#64748b", 2);
      const inset = 5;
      const btn = {
        x: rect.x + inset,
        y: rect.y + inset + pressed * 2,
        width: rect.width - inset * 2,
        height: rect.height - inset * 2 - pressed * 2
      };
      helpers.fillRect(ctx, btn, "#b91c1c", 0.9 * alpha);
      helpers.fillRect(ctx, { x: btn.x + 2, y: btn.y + 2, width: btn.width - 4, height: btn.height * 0.45 }, "#fb7185", 0.3 * alpha);
      helpers.strokeRect(ctx, btn, "#fecaca", 1);
      helpers.fillRect(ctx, { x: rect.x - 4, y: rect.y - 4, width: rect.width + 8, height: rect.height + 8 }, "#fb7185", glow * 0.18);
      return true;
    },
    stopBellCordHandle: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const p1 = helpers.progress(flags, time, "ring1", 0.7, 0);
      const p2 = helpers.progress(flags, time, "ring2", 0.74, 0);
      const p3 = helpers.progress(flags, time, "ring3", 0.82, 0);
      const tug = Math.max(4 * p1 * (1 - p1), 4 * p2 * (1 - p2), 4 * p3 * (1 - p3));
      const topX = rect.x + rect.width * 0.5;
      const topY = rect.y + 2;
      const bottomY = rect.y + rect.height - 18 + tug * 8;
      const cordWidth = Math.max(2, rect.width * 0.08);
      helpers.fillRect(ctx, { x: topX - cordWidth * 0.5, y: topY, width: cordWidth, height: bottomY - topY }, "#cbd5e1", 0.72 * alpha);
      helpers.fillRect(ctx, { x: topX - cordWidth * 1.1, y: topY, width: cordWidth * 0.45, height: bottomY - topY }, "#ffffff", 0.18 * alpha);
      const handle = {
        x: rect.x + rect.width * 0.14,
        y: rect.y + rect.height - 34 + tug * 8,
        width: rect.width * 0.72,
        height: 18
      };
      helpers.fillRect(ctx, handle, "#7c2d12", 0.95 * alpha);
      helpers.fillRect(ctx, { x: handle.x + 3, y: handle.y + 3, width: handle.width - 6, height: handle.height * 0.42 }, "#fdba74", 0.28 * alpha);
      helpers.strokeRect(ctx, handle, "#fed7aa", 1);
      helpers.fillRect(ctx, { x: handle.x - 3, y: handle.y - 3, width: handle.width + 6, height: handle.height + 6 }, "#fde68a", 0.06 + tug * 0.14);
      return true;
    },
    cabinLight: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 0.8 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 6, width: rect.width, height: rect.height - 12 }, "#f8e7b5", 0.08 + alpha * 0.34);
      helpers.fillRect(ctx, { x: rect.x + 50, y: rect.y + 10, width: rect.width - 100, height: rect.height - 20 }, "#fff7d6", alpha * 0.16);
      return true;
    },
    busWindowAperture: ({ ctx, rect, visual, helpers, flags, time }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const r1 = helpers.progress(flags, time, "ring1", 1.1, 0);
      const r2 = helpers.progress(flags, time, "ring2", 1.2, 0);
      const r3 = helpers.progress(flags, time, "ring3", 1.6, 0);
      const frame = 14;
      const inner = {
        x: rect.x + frame,
        y: rect.y + frame,
        width: rect.width - frame * 2,
        height: rect.height - frame * 2
      };
      const seaLevel = inner.y + inner.height * (0.76 - 0.12 * r1 - 0.18 * r2 - 0.31 * r3);
      const darken = 0.15 + 0.55 * r3;
      ctx.save();
      ctx.beginPath();
      ctx.rect(inner.x, inner.y, inner.width, inner.height);
      ctx.clip();
      helpers.fillRect(ctx, inner, "#08111f", alpha);
      helpers.fillRect(ctx, { x: inner.x, y: inner.y, width: inner.width, height: Math.max(0, seaLevel - inner.y) }, "#0a1323", 1 - 0.15 * r3);
      helpers.fillRect(ctx, { x: inner.x, y: seaLevel, width: inner.width, height: inner.y + inner.height - seaLevel }, "#0f3554", 0.96 * alpha);
      const shimmer = 0.45 + 0.2 * Math.sin(time * 0.55);
      helpers.fillRect(ctx, { x: inner.x, y: seaLevel + 6, width: inner.width, height: 10 }, "#7dd3fc", 0.14 * shimmer);
      helpers.fillRect(ctx, { x: inner.x, y: seaLevel + inner.height * 0.18, width: inner.width, height: 8 }, "#38bdf8", 0.08 + 0.06 * r2);
      helpers.fillRect(ctx, { x: inner.x, y: seaLevel + inner.height * 0.42, width: inner.width, height: 6 }, "#93c5fd", 0.05 + 0.05 * r3);
      const drift = (time * 42) % (inner.width + 160);
      for (let i = 0; i < 4; i += 1) {
        const x = inner.x + inner.width + 80 - drift - i * 220;
        const baseY = seaLevel - 22 + i * 7;
        helpers.line(ctx, x, inner.y + 10, x, baseY, "#475569", 2, 0.45);
        helpers.fillCircle(ctx, x, baseY, 5 + i, "#f8d56b", 0.75 - i * 0.12);
        helpers.line(ctx, x - 2, baseY + 12, x + 10, baseY + 16, "#fde68a", 2, 0.18);
      }
      const swell = 8 * Math.sin(time * 0.8);
      for (let j = 0; j < 6; j += 1) {
        const y = seaLevel + 18 + j * 22 + swell * (0.2 + j * 0.05);
        helpers.line(ctx, inner.x - 20, y, inner.x + inner.width + 20, y + 2, "#bfdbfe", 1, 0.05 + j * 0.01);
      }
      const platformAlpha = helpers.clamp01((r3 - 0.35) / 0.65);
      if (platformAlpha > 0) {
        const px = inner.x + inner.width * 0.78;
        const py = inner.y + inner.height * 0.27;
        helpers.fillRect(ctx, { x: px, y: py + 16, width: 36, height: 4 }, "#d1d5db", 0.45 * platformAlpha);
        helpers.fillRect(ctx, { x: px + 10, y: py - 2, width: 6, height: 18 }, "#f8e7b5", 0.95 * platformAlpha);
        helpers.fillRect(ctx, { x: px + 8, y: py - 8, width: 10, height: 8 }, "#fff7d6", 0.9 * platformAlpha);
        helpers.fillRect(ctx, { x: px + 6, y: py - 10, width: 14, height: 2 }, "#ffffff", 0.7 * platformAlpha);
      }
      helpers.fillRect(ctx, { x: inner.x, y: inner.y, width: inner.width, height: inner.height }, "#020617", darken * 0.42);
      helpers.fillRect(ctx, { x: inner.x + 22, y: inner.y + 8, width: inner.width * 0.2, height: inner.height * 0.7 }, "#ffffff", 0.03 * (1 - 0.5 * r3));
      helpers.line(ctx, inner.x + inner.width * 0.18, inner.y + 4, inner.x + inner.width * 0.3, inner.y + inner.height - 10, "#ffffff", 1, 0.05 * (1 - 0.4 * r3));
      ctx.restore();
      helpers.fillRect(ctx, rect, "#1e293b", 0.3 * alpha);
      helpers.strokeRect(ctx, rect, "#64748b", 4);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - 16, width: rect.width, height: 16 }, "#334155", 0.85 * alpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.48, y: rect.y, width: 12, height: rect.height }, "#475569", 0.75 * alpha);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
