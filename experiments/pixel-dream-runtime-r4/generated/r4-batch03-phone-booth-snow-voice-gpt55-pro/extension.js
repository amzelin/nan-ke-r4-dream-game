export const dreamCanvasExtension = {
  id: "r4-batch03-phone-booth-snow-voice-gpt55-pro-extension",
  visualDrawers: {
    streetSnowHaze: ({ ctx, rect, visual, time, helpers, flags }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const density = visual.density || 0.5;
      helpers.fillRect(ctx, rect, "#08111f", a);
      const bands = 9;
      for (let i = 0; i < bands; i++) {
        const y = rect.y + rect.height * (0.08 + i * 0.095);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y + 18, i % 2 ? "#0f1f33" : "#10243a", 1, 0.35);
      }
      const count = 44;
      const drift = (time * 36 * (visual.driftX || 0.7)) % 180;
      for (let i = 0; i < count; i++) {
        const px = rect.x + ((i * 97 + drift) % (rect.width + 180)) - 90;
        const py = rect.y + ((i * 53 + time * 28 * (visual.driftY || 0.6)) % rect.height);
        const len = 5 + (i % 4) * 3;
        helpers.line(ctx, px, py, px + (visual.slant || 0.3) * len * 2, py + len, "#dbeafe", 1, 0.12 + 0.18 * density);
      }
      return true;
    },
    emptyRoad: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha == null ? 1 : visual.alpha);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.36, rect.x + rect.width, rect.y + rect.height * 0.18, "#334155", 2, 0.55);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.72, rect.x + rect.width, rect.y + rect.height * 0.6, "#475569", 2, 0.35);
      for (let i = 0; i < 12; i++) {
        const x = rect.x + i * rect.width / 12 + 30;
        const y = rect.y + rect.height * (0.58 - i * 0.011);
        helpers.line(ctx, x, y, x + 35, y - 4, "#e5e7eb", 2, 0.22);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.77, width: rect.width, height: rect.height * 0.23 }, "#1f2937", 0.95);
      return true;
    },
    snowCoveredRoadLamps: ({ ctx, rect, visual, helpers, time }) => {
      const n = 5;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const x = rect.x + rect.width * (0.08 + t * 0.86);
        const base = rect.y + rect.height * (0.96 - t * 0.05);
        const h = rect.height * (0.78 - t * 0.18);
        const cap = helpers.clamp01((visual.openAmount || 0) * n - i * 0.85);
        helpers.line(ctx, x, base, x, base - h, "#334155", 4 - t * 1.5, 0.9);
        helpers.line(ctx, x, base - h, x + 34 - t * 14, base - h + 8, "#334155", 3, 0.9);
        helpers.fillCircle(ctx, x + 39 - t * 15, base - h + 10, 10 - t * 2, "#fde68a", 0.18 * (1 - cap));
        helpers.fillCircle(ctx, x + 39 - t * 15, base - h + 10, 5 + cap * 7, "#f8fafc", 0.25 + cap * 0.72);
        helpers.line(ctx, x + 25 - t * 10, base - h + 1, x + 52 - t * 20, base - h + 7 + Math.sin(time + i) * 2, "#f8fafc", 2 + cap * 3, 0.35 + cap * 0.5);
      }
      return true;
    },
    redPhoneBooth: ({ ctx, rect, visual, helpers, time }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, "#7f1d1d", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.1 }, "#dc2626", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.2, width: rect.width * 0.7, height: rect.height * 0.6 }, "#172033", 0.82);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.22, width: rect.width * 0.64, height: rect.height * 0.56 }, "#dbeafe", 0.12);
      for (let i = 1; i < 4; i++) helpers.line(ctx, rect.x + rect.width * (0.15 + i * 0.175), rect.y + rect.height * 0.2, rect.x + rect.width * (0.15 + i * 0.175), rect.y + rect.height * 0.8, "#dc2626", 4, a);
      for (let j = 1; j < 4; j++) helpers.line(ctx, rect.x + rect.width * 0.15, rect.y + rect.height * (0.2 + j * 0.15), rect.x + rect.width * 0.85, rect.y + rect.height * (0.2 + j * 0.15), "#dc2626", 3, a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.24, y: rect.y + rect.height * 0.52, width: rect.width * 0.52, height: rect.height * 0.05 }, "#f8fafc", 0.82);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.2, y: rect.y + rect.height * 0.78, width: rect.width * 0.6, height: rect.height * 0.035 }, "#f8fafc", 0.65);
      const open = visual.openAmount || 0;
      if (open > 0) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.23, y: rect.y + rect.height * 0.22, width: rect.width * 0.54, height: rect.height * 0.64 }, "#f8fafc", 0.2 + open * 0.75);
        helpers.fillRect(ctx, { x: rect.x + rect.width * (0.16 - open * 0.26), y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: rect.height * 0.66 }, "#991b1b", open);
        helpers.strokeRect(ctx, { x: rect.x + rect.width * (0.16 - open * 0.26), y: rect.y + rect.height * 0.2, width: rect.width * 0.38, height: rect.height * 0.66 }, "#fecaca", 2);
      }
      helpers.strokeRect(ctx, rect, "#fecaca", 3);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.05, y: rect.y - rect.height * 0.025, width: rect.width * 0.9, height: rect.height * 0.045 }, "#f8fafc", 0.9);
      const glow = visual.glowAlpha || 0;
      if (glow > 0) helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.48 + Math.sin(time * 3) * 2, rect.width * 0.46, "#dbeafe", glow * 0.35);
      return true;
    },
    hangingHandset: ({ ctx, rect, visual, helpers, time }) => {
      const sway = Math.sin(time * 2.1) * (visual.openAmount || 0.25) * 4;
      helpers.line(ctx, rect.x + rect.width * 0.55, rect.y - rect.height * 0.55, rect.x + rect.width * 0.48 + sway, rect.y + rect.height * 0.34, "#020617", 3, 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18 + sway, y: rect.y + rect.height * 0.12, width: rect.width * 0.58, height: rect.height * 0.62 }, "#030712", visual.alpha == null ? 1 : visual.alpha);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.25 + sway, rect.y + rect.height * 0.2, rect.width * 0.16, "#111827", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.72 + sway, rect.y + rect.height * 0.68, rect.width * 0.16, "#111827", 1);
      if ((visual.glowAlpha || 0) > 0) helpers.fillCircle(ctx, rect.x + rect.width * 0.5 + sway, rect.y + rect.height * 0.45, rect.width * 0.65, "#bfdbfe", visual.glowAlpha * 0.25);
      return true;
    },
    phoneCordSnake: ({ ctx, rect, visual, helpers, time }) => {
      const len = helpers.clamp01(visual.length || visual.openAmount || 0.05);
      const segments = 28;
      let lastX = rect.x;
      let lastY = rect.y + rect.height * 0.32;
      for (let i = 1; i <= segments; i++) {
        const p = i / segments;
        if (p > len) break;
        const x = rect.x + rect.width * p;
        const y = rect.y + rect.height * (0.32 + 0.18 * Math.sin(p * 16 + time * 0.55) + 0.1 * Math.sin(p * 31));
        helpers.line(ctx, lastX, lastY, x, y, "#020617", 5, visual.alpha == null ? 1 : visual.alpha);
        helpers.line(ctx, lastX, lastY - 2, x, y - 2, "#111827", 1, 0.7);
        lastX = x; lastY = y;
      }
      return true;
    },
    cordEndKnot: ({ ctx, rect, visual, helpers, time }) => {
      const a = visual.alpha || 0;
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.55, rect.x + rect.width * 0.45, rect.y + rect.height * 0.45, "#020617", 5, a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.55, rect.y + rect.height * 0.48 + Math.sin(time * 2) * 1.5, rect.height * 0.24, "#020617", a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.66, rect.y + rect.height * 0.54, rect.height * 0.08, "#0f172a", a);
      if ((visual.glowAlpha || 0) > 0) helpers.fillCircle(ctx, rect.x + rect.width * 0.55, rect.y + rect.height * 0.48, rect.width * 0.52, "#f8fafc", visual.glowAlpha * 0.2);
      return true;
    },
    boothDoorColdLight: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha || 0;
      helpers.fillRect(ctx, rect, "#f8fafc", a * 0.55);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.08, width: rect.width * 0.7, height: rect.height * 0.84 }, "#ffffff", a * 0.42);
      return true;
    },
    nearSparseSnow: ({ ctx, rect, visual, helpers, time }) => {
      const density = visual.density == null ? 0.35 : visual.density;
      const count = Math.max(10, Math.floor(34 * density));
      const slant = visual.slant || 0.25;
      for (let i = 0; i < count; i++) {
        const px = rect.x + ((i * 37 + time * 22) % rect.width);
        const py = rect.y + ((i * 61 + time * 30) % rect.height);
        const r = 0.9 + (i % 3) * 0.55;
        helpers.fillCircle(ctx, px, py, r, "#f8fafc", (visual.alpha || 0.5) * (0.22 + (i % 4) * 0.1));
        if (i % 4 === 0) helpers.line(ctx, px, py, px + slant * 8, py + 5, "#f8fafc", 1, (visual.alpha || 0.5) * 0.22);
      }
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.06, rect.x + rect.width * 0.92, rect.y + rect.height * 0.06, "#f8fafc", 2, (visual.alpha || 0.5) * 0.35);
      return true;
    },
    tinyWhiteRoom: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#f8fafc", visual.alpha == null ? 1 : visual.alpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.09, width: rect.width * 0.84, height: rect.height * 0.74 }, "#ffffff", 1);
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.83, rect.x + rect.width * 0.92, rect.y + rect.height * 0.83, "#cbd5e1", 2, 0.8);
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.09, rect.x + rect.width * 0.2, rect.y + rect.height * 0.83, "#e2e8f0", 2, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.92, rect.y + rect.height * 0.09, rect.x + rect.width * 0.8, rect.y + rect.height * 0.83, "#e2e8f0", 2, 0.9);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 3);
      return true;
    },
    numberlessPhoneNotes: ({ ctx, rect, visual, helpers, time }) => {
      const open = visual.openAmount || 0;
      const cols = 8;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const w = rect.width * 0.085;
          const h = rect.height * 0.11;
          const x = rect.x + rect.width * 0.04 + c * rect.width * 0.115 + ((r % 2) * rect.width * 0.025);
          const y = rect.y + rect.height * 0.06 + r * rect.height * 0.175 + Math.sin(time * 2 + idx) * open * 2;
          const lift = open * ((idx % 5) / 5) * 5;
          helpers.fillRect(ctx, { x, y: y - lift, width: w, height: h }, idx % 3 ? "#f1f5f9" : "#ffffff", 0.96);
          helpers.strokeRect(ctx, { x, y: y - lift, width: w, height: h }, "#cbd5e1", 1);
          helpers.line(ctx, x + w * 0.18, y + h * 0.34 - lift, x + w * 0.82, y + h * 0.34 - lift, "#94a3b8", 1, 0.35);
          helpers.line(ctx, x + w * 0.22, y + h * 0.58 - lift, x + w * 0.78, y + h * 0.58 - lift, "#94a3b8", 1, 0.22);
        }
      }
      return true;
    },
    roomReceiverShadow: ({ ctx, rect, visual, helpers, time }) => {
      const a = visual.alpha || 0.4;
      const mid = rect.x + rect.width * 0.5;
      helpers.line(ctx, mid, rect.y, mid + Math.sin(time * 1.4) * 5, rect.y + rect.height * 0.7 * (visual.length || 1), "#020617", 2, a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.33 + Math.sin(time * 1.4) * 5, y: rect.y + rect.height * 0.68, width: rect.width * 0.38, height: rect.height * 0.1 }, "#020617", a * 0.75);
      return true;
    },
    thinBlackLineOnWhiteFloor: ({ ctx, rect, visual, helpers, time }) => {
      const len = visual.openAmount || 1;
      let lastX = rect.x;
      let lastY = rect.y + rect.height * 0.45;
      for (let i = 1; i <= 18; i++) {
        const p = i / 18;
        if (p > len) break;
        const x = rect.x + rect.width * p;
        const y = rect.y + rect.height * (0.45 + Math.sin(p * 14 + time * 0.4) * 0.18);
        helpers.line(ctx, lastX, lastY, x, y, "#020617", 4, visual.alpha == null ? 1 : visual.alpha);
        lastX = x; lastY = y;
      }
      return true;
    },
    whiteRoomSnowDust: ({ ctx, rect, visual, helpers, time }) => {
      const density = visual.density == null ? 0.35 : visual.density;
      const count = Math.max(16, Math.floor(38 * density));
      for (let i = 0; i < count; i++) {
        const px = rect.x + ((i * 89 + time * 18) % rect.width);
        const py = rect.y + ((i * 47 + time * 15) % rect.height);
        helpers.fillCircle(ctx, px, py, 1 + (i % 2), "#94a3b8", (visual.alpha || 0.35) * (0.16 + (i % 3) * 0.12));
      }
      return true;
    }
  },
  entityDrawers: {},
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
