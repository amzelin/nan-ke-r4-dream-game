export const dreamCanvasExtension = {
  id: "r4-batch01-hotel-mirror-rain-gpt55-pro-extension",
  visualDrawers: {
    narrowHotelBackWall: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1220", visual.alpha ?? 1);
      const left = rect.x + rect.width * 0.18;
      const right = rect.x + rect.width * 0.82;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: left - rect.x, height: rect.height }, "#070b14", 0.75);
      helpers.fillRect(ctx, { x: right, y: rect.y, width: rect.x + rect.width - right, height: rect.height }, "#070b14", 0.75);
      helpers.line(ctx, left, rect.y, rect.x + rect.width * 0.36, rect.y + rect.height, "#1e293b", 2, 0.9);
      helpers.line(ctx, right, rect.y, rect.x + rect.width * 0.64, rect.y + rect.height, "#1e293b", 2, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.55, rect.x + rect.width * 0.82, rect.y + rect.height * 0.55, "#334155", 1, 0.45);
      return true;
    },
    risingRainWindow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#071522", a);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      helpers.fillRect(ctx, rect, "#0f2740", 0.55);
      const base = (time * 48 * (visual.speed || 1)) % 34;
      for (let i = 0; i < 18; i++) {
        const x = rect.x + rect.width * (0.06 + i * 0.052);
        const y = rect.y + rect.height - ((base + i * 17) % (rect.height + 40));
        helpers.line(ctx, x, y + 30, x + rect.width * 0.018, y - 16, "#93c5fd", 1.3, 0.35 + (visual.density || 0.5) * 0.35);
      }
      for (let b = 0; b < 7; b++) {
        const bw = rect.width * (0.07 + (b % 3) * 0.018);
        const bh = rect.height * (0.18 + (b % 2) * 0.08);
        const bx = rect.x + rect.width * (0.08 + b * 0.125);
        const by = rect.y + rect.height * 0.78 - bh;
        helpers.fillRect(ctx, { x: bx, y: by, width: bw, height: bh }, "#020617", 0.72);
      }
      ctx.restore();
      helpers.strokeRect(ctx, rect, "#64748b", 4);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#475569", 3, 0.9);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.47, rect.x + rect.width, rect.y + rect.height * 0.47, "#475569", 3, 0.9);
      return true;
    },
    narrowBed: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.03, y: rect.y + rect.height * 0.12, width: rect.width * 0.28, height: rect.height * 0.32 }, "#cbd5e1", 0.82);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.22, y: rect.y + rect.height * 0.38, width: rect.width * 0.73, height: rect.height * 0.45 }, "#334155", 0.95);
      helpers.line(ctx, rect.x, rect.y, rect.x + rect.width, rect.y, "#94a3b8", 2, 0.55);
      return true;
    },
    thinHeadboard: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f172a", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      return true;
    },
    crackedMirrorDoor: ({ ctx, rect, visual, time, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      const inner = { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.06, width: rect.width * 0.84, height: rect.height * 0.88 };
      ctx.save();
      ctx.beginPath();
      ctx.rect(inner.x, inner.y, inner.width, inner.height);
      ctx.clip();
      helpers.fillRect(ctx, inner, "#0a1a24", 1);
      const waterY = inner.y + inner.height * 0.74;
      helpers.fillRect(ctx, { x: inner.x, y: waterY, width: inner.width, height: inner.y + inner.height - waterY }, "#082f49", 0.82);
      const lampX = inner.x + inner.width * 0.52;
      const lampY = inner.y + inner.height * 0.57;
      helpers.fillCircle(ctx, lampX, lampY, inner.width * 0.18, "#fde68a", 0.18 + (visual.glowAlpha || 0) * 0.22);
      helpers.fillRect(ctx, { x: lampX - inner.width * 0.07, y: lampY - inner.height * 0.06, width: inner.width * 0.14, height: inner.height * 0.08 }, "#fbbf24", 0.8);
      helpers.line(ctx, lampX, lampY + inner.height * 0.02, lampX, waterY + inner.height * 0.03, "#fef3c7", 2, 0.55);
      const rise = (time * 40) % 28;
      for (let i = 0; i < 8; i++) {
        const x = inner.x + inner.width * (0.12 + i * 0.105);
        const y = inner.y + inner.height - ((rise + i * 13) % inner.height);
        helpers.line(ctx, x, y + 16, x + inner.width * 0.02, y - 12, "#bfdbfe", 1, 0.22 + (visual.density || 0.4) * 0.28);
      }
      ctx.restore();
      const gap = inner.width * 0.34 * open;
      helpers.fillRect(ctx, { x: inner.x, y: inner.y, width: inner.width * 0.5 - gap * 0.55, height: inner.height }, "#172033", 0.56 * (1 - open));
      helpers.fillRect(ctx, { x: inner.x + inner.width * 0.5 + gap * 0.55, y: inner.y, width: inner.width * 0.5 - gap * 0.55, height: inner.height }, "#172033", 0.56 * (1 - open));
      helpers.fillRect(ctx, { x: inner.x + inner.width * 0.5 - gap * 0.5, y: inner.y, width: gap, height: inner.height }, "#020617", 0.2 + open * 0.35);
      helpers.line(ctx, inner.x + inner.width * 0.5, inner.y, inner.x + inner.width * 0.39, inner.y + inner.height * 0.35, "#e0f2fe", 2, 0.85);
      helpers.line(ctx, inner.x + inner.width * 0.39, inner.y + inner.height * 0.35, inner.x + inner.width * 0.54, inner.y + inner.height * 0.52, "#e0f2fe", 1.5, 0.8);
      helpers.line(ctx, inner.x + inner.width * 0.54, inner.y + inner.height * 0.52, inner.x + inner.width * 0.47, inner.y + inner.height, "#e0f2fe", 2, 0.75);
      helpers.strokeRect(ctx, rect, "#0f172a", 7);
      helpers.strokeRect(ctx, inner, "#94a3b8", 2);
      helpers.strokeRect(ctx, { x: rect.x - open * 6, y: rect.y - open * 4, width: rect.width + open * 12, height: rect.height + open * 8 }, "#bae6fd", 1 + open * 2);
      return true;
    },
    mirrorRainAura: ({ ctx, rect, visual, time, helpers }) => {
      if ((visual.alpha || 0) <= 0) return true;
      const a = visual.alpha || 0;
      const rise = (time * 70) % 32;
      for (let i = 0; i < 14; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.065);
        const y = rect.y + rect.height - ((rise + i * 19) % (rect.height + 30));
        helpers.line(ctx, x, y + 24, x + rect.width * 0.028, y - 14, "#7dd3fc", 1.4, a * (0.18 + (visual.density || 0) * 0.3));
      }
      helpers.strokeRect(ctx, rect, "#38bdf8", 2, a * (visual.glowAlpha || 0.4));
      return true;
    },
    narrowRoomEdges: ({ ctx, rect, visual, helpers }) => {
      const a = (visual.alpha ?? 1) * 0.68;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.1, height: rect.height }, "#020617", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.9, y: rect.y, width: rect.width * 0.1, height: rect.height }, "#020617", a);
      helpers.line(ctx, rect.x + rect.width * 0.1, rect.y, rect.x + rect.width * 0.16, rect.y + rect.height, "#0f172a", 5, 0.75);
      helpers.line(ctx, rect.x + rect.width * 0.9, rect.y, rect.x + rect.width * 0.84, rect.y + rect.height, "#0f172a", 5, 0.75);
      return true;
    },
    reflectionRoomInterior: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#06111d", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.68, width: rect.width, height: rect.height * 0.32 }, "#04101a", 0.9);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.68, rect.x + rect.width, rect.y + rect.height * 0.68, "#1e3a5f", 2, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y, rect.x + rect.width * 0.31, rect.y + rect.height, "#0f2438", 2, 0.7);
      helpers.line(ctx, rect.x + rect.width * 0.84, rect.y, rect.x + rect.width * 0.69, rect.y + rect.height, "#0f2438", 2, 0.7);
      return true;
    },
    invertedCityWindow: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", visual.alpha ?? 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      helpers.fillRect(ctx, rect, "#071b2d", 0.88);
      const drift = (visual.driftY || 0) * rect.height * 0.05;
      for (let i = 0; i < 10; i++) {
        const bw = rect.width * (0.045 + (i % 4) * 0.012);
        const bh = rect.height * (0.22 + (i % 5) * 0.055);
        const bx = rect.x + rect.width * (0.07 + i * 0.085);
        const by = rect.y + rect.height * 0.08 + drift;
        helpers.fillRect(ctx, { x: bx, y: by, width: bw, height: bh }, "#020617", 0.82);
        helpers.fillRect(ctx, { x: bx + bw * 0.25, y: by + bh * 0.16, width: bw * 0.24, height: bh * 0.08 }, "#facc15", 0.28 + (visual.glowAlpha || 0) * 0.18);
      }
      const rain = (time * 45) % 30;
      for (let r = 0; r < 22; r++) {
        const x = rect.x + rect.width * (0.03 + r * 0.045);
        const y = rect.y + rect.height - ((rain + r * 11) % (rect.height + 20));
        helpers.line(ctx, x, y + 20, x - rect.width * 0.015, y - 12, "#7dd3fc", 1, 0.22 + (visual.density || 0.6) * 0.28);
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.52 + drift, width: rect.width * 0.28, height: rect.height * 0.16 }, "#111827", 0.7);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.55 + drift, width: rect.width * 0.12, height: rect.height * 0.055 }, "#cbd5e1", 0.55);
      ctx.restore();
      helpers.strokeRect(ctx, rect, "#64748b", 4);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5, "#334155", 3, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#334155", 3, 0.9);
      return true;
    },
    blackWaterFloor: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#03101a", visual.alpha ?? 1);
      const shimmer = 0.5 + 0.5 * Math.sin(time * 2.1);
      for (let i = 0; i < 9; i++) {
        const y = rect.y + rect.height * (0.14 + i * 0.085);
        helpers.line(ctx, rect.x + rect.width * 0.08, y, rect.x + rect.width * 0.92, y + Math.sin(time + i) * 2, "#38bdf8", 1, (0.05 + (visual.density || 0.5) * 0.09) * (0.7 + shimmer * 0.3));
      }
      helpers.line(ctx, rect.x, rect.y, rect.x + rect.width, rect.y, "#7dd3fc", 2, 0.25 + (visual.glowAlpha || 0) * 0.4);
      return true;
    },
    lampInWater: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha || 0.5;
      const pulse = 0.82 + 0.18 * Math.sin(time * 3.2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.48, rect.width * (0.45 + glow * 0.35) * pulse, "#fde68a", 0.12 * glow);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.34, y: rect.y + rect.height * 0.18, width: rect.width * 0.32, height: rect.height * 0.2 }, "#facc15", 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.41, rect.y + rect.height * 0.18, rect.x + rect.width * 0.5, rect.y, "#fef3c7", 2, 0.85);
      helpers.line(ctx, rect.x + rect.width * 0.59, rect.y + rect.height * 0.18, rect.x + rect.width * 0.5, rect.y, "#fef3c7", 2, 0.85);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.47, y: rect.y + rect.height * 0.38, width: rect.width * 0.06, height: rect.height * 0.35 }, "#fef3c7", 0.7);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.72, width: rect.width * 0.44, height: rect.height * 0.08 }, "#fbbf24", 0.62);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.8, rect.x + rect.width * 0.82, rect.y + rect.height * 0.8, "#7dd3fc", 2, 0.42 + glow * 0.25);
      return true;
    },
    foregroundMirrorCracks: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha ?? 1;
      helpers.strokeRect(ctx, rect, "#dbeafe", 1, a * 0.18);
      helpers.line(ctx, rect.x + rect.width * 0.04, rect.y, rect.x + rect.width * 0.18, rect.y + rect.height * 0.24, "#bfdbfe", 1.4, a * 0.32);
      helpers.line(ctx, rect.x + rect.width * 0.96, rect.y, rect.x + rect.width * 0.79, rect.y + rect.height * 0.3, "#bfdbfe", 1.4, a * 0.32);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + rect.height, rect.x + rect.width * 0.58, rect.y + rect.height * 0.72, "#bfdbfe", 1.2, a * 0.28);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
