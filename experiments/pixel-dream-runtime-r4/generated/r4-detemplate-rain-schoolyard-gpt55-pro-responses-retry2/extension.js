export const dreamCanvasExtension = {
  id: "r4-detemplate-rain-schoolyard-gpt55-pro-responses-retry2-extension",
  visualDrawers: {
    schoolWall: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#172033", visual.alpha == null ? 1 : visual.alpha);
      const brickH = rect.height / 12;
      for (let i = 1; i < 12; i++) helpers.line(ctx, rect.x, rect.y + i * brickH, rect.x + rect.width, rect.y + i * brickH, "#263244", 1, 0.45);
      for (let i = 0; i < 18; i++) {
        const x = rect.x + rect.width * (i / 18) + ((i % 2) * rect.width / 36);
        helpers.line(ctx, x, rect.y + brickH, x, rect.y + rect.height, "#111827", 1, 0.18);
      }
      const cx = rect.x + rect.width * 0.47;
      const cy = rect.y + rect.height * 0.2;
      helpers.line(ctx, cx, cy, cx + rect.width * 0.08, cy + rect.height * 0.13, "#020617", 3, 0.8);
      helpers.line(ctx, cx + rect.width * 0.08, cy + rect.height * 0.13, cx + rect.width * 0.18, cy + rect.height * 0.16, "#020617", 2, 0.65);
      helpers.line(ctx, cx + rect.width * 0.05, cy + rect.height * 0.08, cx - rect.width * 0.03, cy + rect.height * 0.14, "#020617", 2, 0.55);
      return true;
    },
    crackRain: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density || 1;
      const slant = 18 * (visual.slant || 1);
      const len = 22 * (visual.length || 1);
      for (let i = 0; i < 28; i++) {
        const t = (time * 42 * (visual.speed || 1) + i * 23) % rect.height;
        const sx = rect.x + rect.width * (0.08 + (i % 14) / 16);
        const sy = rect.y + t;
        const a = 0.12 + 0.35 * density * (1 - (i % 5) / 7);
        helpers.line(ctx, sx, sy, sx + slant, sy + len, "#9cc8d8", 1, a);
      }
      return true;
    },
    wetSchoolGate: ({ ctx, rect, helpers }) => {
      for (let i = 0; i < 6; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.16);
        helpers.fillRect(ctx, { x, y: rect.y, width: 5, height: rect.height }, "#334155", 1);
        helpers.line(ctx, x + 4, rect.y, x + 4, rect.y + rect.height, "#94a3b8", 1, 0.35);
      }
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.25, rect.x + rect.width, rect.y + rect.height * 0.25, "#64748b", 4, 0.7);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.6, rect.x + rect.width, rect.y + rect.height * 0.6, "#64748b", 4, 0.55);
      return true;
    },
    wetBulletinBoard: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#3b2417", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.07, width: rect.width * 0.92, height: rect.height * 0.84 }, "#111827", 0.88);
      helpers.strokeRect(ctx, rect, "#8b5a2b", 7);
      helpers.line(ctx, rect.x + 10, rect.y + 14, rect.x + rect.width - 12, rect.y + 22, "#dbeafe", 2, 0.22 + (visual.glowAlpha || 0));
      helpers.line(ctx, rect.x + 18, rect.y + rect.height - 20, rect.x + rect.width - 18, rect.y + rect.height - 12, "#bae6fd", 2, 0.18);
      return true;
    },
    smallWetAward: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#e7d9a2", 0.82);
      helpers.strokeRect(ctx, rect, "#bfa76a", 2);
      for (let i = 0; i < 4; i++) helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * (0.24 + i * 0.13), rect.x + rect.width * 0.82, rect.y + rect.height * (0.24 + i * 0.13), "#7c5d2b", 1, 0.35);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.72, rect.y + rect.height * 0.72, rect.width * 0.1, "#991b1b", 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.15, rect.y + rect.height * 0.95, rect.x + rect.width * 0.85, rect.y + rect.height * 0.9, "#bfdbfe", 1, 0.32 + (visual.density || 0) * 0.15);
      return true;
    },
    breathingAward: ({ ctx, rect, visual, time, helpers }) => {
      const b = visual.bulge || 0;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.1);
      const swell = b * (0.04 + 0.08 * pulse);
      const r = { x: rect.x - rect.width * swell, y: rect.y - rect.height * swell * 0.5, width: rect.width * (1 + swell * 2), height: rect.height * (1 + swell) };
      helpers.fillRect(ctx, r, "#eadca8", 0.9);
      helpers.strokeRect(ctx, r, "#d6b85e", 2 + b * 2);
      helpers.fillCircle(ctx, r.x + r.width * 0.5, r.y + r.height * 0.52, r.width * (0.18 + b * 0.08), "#fff7cc", 0.16 + b * 0.18);
      for (let i = 0; i < 5; i++) helpers.line(ctx, r.x + r.width * 0.17, r.y + r.height * (0.18 + i * 0.12), r.x + r.width * 0.83, r.y + r.height * (0.18 + i * 0.12), "#71531f", 1, 0.38);
      const wet = visual.sealWet || 0;
      const sx = r.x + r.width * 0.72;
      const sy = r.y + r.height * 0.72;
      helpers.fillCircle(ctx, sx, sy, r.width * 0.12, "#b91c1c", 0.82);
      helpers.line(ctx, sx, sy + r.width * 0.09, sx + r.width * 0.03, sy + r.height * (0.2 + wet * 0.18), "#7f1d1d", 3, 0.45 * wet);
      helpers.line(ctx, sx - r.width * 0.04, sy + r.width * 0.1, sx - r.width * 0.02, sy + r.height * (0.16 + wet * 0.12), "#ef4444", 2, 0.35 * wet);
      return true;
    },
    crawlingReflectiveLine: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      const p = helpers.clamp01(visual.openAmount || 0);
      const y = rect.y + rect.height * 0.62;
      const x1 = rect.x;
      const x2 = rect.x + rect.width * p;
      helpers.line(ctx, x1, y, x2, y - rect.height * 0.35, "#bfdbfe", 4, a * 0.55);
      helpers.line(ctx, x1, y + 5, x2, y - rect.height * 0.35 + 5, "#f8fafc", 1, a * (0.25 + (visual.glowAlpha || 0) * 0.5));
      for (let i = 0; i < 7; i++) {
        const q = (i + ((time * 0.55) % 1)) / 7;
        if (q <= p) helpers.fillCircle(ctx, rect.x + rect.width * q, y - rect.height * 0.35 * q + 2, 2.5, "#e0f2fe", a * 0.55);
      }
      return true;
    },
    halfOpenInfirmaryDoor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#1e293b", 1);
      helpers.strokeRect(ctx, rect, "#64748b", 4);
      const o = visual.openAmount || 0.34;
      const panel = { x: rect.x + rect.width * (0.18 + o * 0.18), y: rect.y + rect.height * 0.05, width: rect.width * (0.72 - o * 0.28), height: rect.height * 0.9 };
      helpers.fillRect(ctx, panel, "#334155", 0.96);
      helpers.line(ctx, rect.x + rect.width * 0.14, rect.y + rect.height * 0.08, rect.x + rect.width * 0.14, rect.y + rect.height * 0.92, "#dbeafe", 3, 0.15 + (visual.glowAlpha || 0));
      helpers.fillCircle(ctx, panel.x + panel.width * 0.78, panel.y + panel.height * 0.5, 4, "#cbd5e1", 0.8);
      return true;
    },
    infirmaryNameplate: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#e5e7eb", 0.8);
      helpers.strokeRect(ctx, rect, "#94a3b8", 1);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.5, rect.x + rect.width * 0.82, rect.y + rect.height * 0.5, "#475569", 2, 0.8);
      return true;
    },
    lowYardPuddles: ({ ctx, rect, visual, time, helpers }) => {
      for (let i = 0; i < 5; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.18);
        const y = rect.y + rect.height * (0.35 + (i % 2) * 0.22);
        helpers.line(ctx, x, y, x + rect.width * 0.12, y + Math.sin(time + i) * 2, "#93c5fd", 2, (visual.alpha || 0.4) * 0.45);
      }
      return true;
    },
    emptyInfirmaryRoom: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#d8e0dd", 0.18);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * (visual.floorRatio || 0.56) }, "#cbd5d1", 0.32);
      const fy = rect.y + rect.height * (visual.floorRatio || 0.56);
      helpers.fillRect(ctx, { x: rect.x, y: fy, width: rect.width, height: rect.height - (fy - rect.y) }, "#243244", 0.92);
      for (let i = 0; i < 9; i++) helpers.line(ctx, rect.x, fy + (i + 1) * (rect.height - (fy - rect.y)) / 10, rect.x + rect.width, fy + (i + 1) * (rect.height - (fy - rect.y)) / 10, "#64748b", 1, 0.2);
      helpers.line(ctx, rect.x, fy, rect.x + rect.width, fy, "#e2e8f0", 2, 0.22 + (visual.glowAlpha || 0));
      return true;
    },
    infirmaryWaterLight: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0.6;
      for (let i = 0; i < 9; i++) {
        const y = rect.y + rect.height * (0.18 + i * 0.08);
        const wob = Math.sin(time * 1.7 + i) * rect.width * 0.015;
        helpers.line(ctx, rect.x + rect.width * 0.08 + wob, y, rect.x + rect.width * (0.78 - i * 0.025) + wob, y + 4, "#bfdbfe", 2, a * (0.13 + (visual.glowAlpha || 0) * 0.18));
      }
      return true;
    },
    stoppedSchoolClock: ({ ctx, rect, visual, helpers }) => {
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const rr = Math.min(rect.width, rect.height) * 0.45;
      helpers.fillCircle(ctx, cx, cy, rr, "#e5e7eb", 0.92);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.84 }, "#475569", 2);
      helpers.fillCircle(ctx, cx, cy, 3, "#111827", 1);
      helpers.line(ctx, cx, cy, cx - rr * 0.12, cy - rr * 0.62, "#111827", 3, 0.9);
      helpers.line(ctx, cx, cy, cx + rr * 0.58, cy - rr * 0.18, "#111827", 2, 0.9);
      helpers.fillCircle(ctx, cx, cy, rr * 0.92, "#bfdbfe", (visual.glowAlpha || 0) * 0.15);
      return true;
    },
    slowTurningChair: ({ ctx, rect, visual, time, helpers }) => {
      const t = helpers.clamp01(visual.turnAmount || 0);
      const cx = rect.x + rect.width / 2;
      const seatY = rect.y + rect.height * 0.55;
      const skew = (0.5 - t) * rect.width * 0.34;
      helpers.line(ctx, cx - rect.width * 0.26, seatY + rect.height * 0.08, cx - rect.width * 0.36, rect.y + rect.height * 0.96, "#475569", 4, 0.85);
      helpers.line(ctx, cx + rect.width * 0.26, seatY + rect.height * 0.08, cx + rect.width * 0.36, rect.y + rect.height * 0.96, "#475569", 4, 0.85);
      helpers.fillRect(ctx, { x: cx - rect.width * (0.33 - t * 0.06), y: seatY, width: rect.width * (0.66 - t * 0.1), height: rect.height * 0.16 }, "#334155", 1);
      helpers.strokeRect(ctx, { x: cx - rect.width * (0.33 - t * 0.06), y: seatY, width: rect.width * (0.66 - t * 0.1), height: rect.height * 0.16 }, "#94a3b8", 2);
      helpers.fillRect(ctx, { x: cx - rect.width * 0.28 + skew, y: rect.y + rect.height * 0.14, width: rect.width * (0.56 - Math.abs(0.5 - t) * 0.18), height: rect.height * 0.34 }, "#1f2937", 1);
      helpers.strokeRect(ctx, { x: cx - rect.width * 0.28 + skew, y: rect.y + rect.height * 0.14, width: rect.width * (0.56 - Math.abs(0.5 - t) * 0.18), height: rect.height * 0.34 }, "#cbd5e1", 2);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.68, rect.width * 0.1, "#bfdbfe", (visual.glowAlpha || 0) * (0.25 + 0.25 * Math.sin(time * 2)));
      return true;
    },
    insideHalfOpenDoor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f172a", 0.9);
      helpers.strokeRect(ctx, rect, "#64748b", 4);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.35, y: rect.y + rect.height * 0.06, width: rect.width * 0.45, height: rect.height * 0.88 }, "#334155", 0.8);
      helpers.line(ctx, rect.x + rect.width * 0.22, rect.y + rect.height * 0.08, rect.x + rect.width * 0.22, rect.y + rect.height * 0.92, "#93c5fd", 2, 0.2 + (visual.glowAlpha || 0));
      return true;
    },
    quietMedicineCabinet: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#e5e7eb", 0.45);
      helpers.strokeRect(ctx, rect, "#94a3b8", 3);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#94a3b8", 2, 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.33, rect.y + rect.height * 0.5, rect.x + rect.width * 0.67, rect.y + rect.height * 0.5, "#ef4444", 5, 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.34, rect.x + rect.width * 0.5, rect.y + rect.height * 0.66, "#ef4444", 5, 0.55);
      return true;
    }
  },
  entityDrawers: {},
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
