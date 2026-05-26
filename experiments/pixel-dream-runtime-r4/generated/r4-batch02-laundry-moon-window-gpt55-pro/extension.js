export const dreamCanvasExtension = {
  id: "r4-batch02-laundry-moon-window-gpt55-pro-extension",
  visualDrawers: {
    laundromatBack: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#07111f", 1);
      const backY = rect.y + rect.height * 0.18;
      helpers.fillRect(ctx, { x: rect.x, y: backY, width: rect.width, height: rect.height * 0.82 }, "#0f172a", 1);
      for (let i = 0; i < 9; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.105);
        helpers.line(ctx, x, backY, x, rect.y + rect.height, "#1e293b", 1, 0.65);
      }
      for (let j = 0; j < 5; j++) {
        const y = backY + rect.height * (0.12 + j * 0.14);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#1e293b", 1, 0.55);
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.07, width: rect.width * 0.32, height: rect.height * 0.045 }, "#dbeafe", 0.12);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.55, y: rect.y + rect.height * 0.075, width: rect.width * 0.25, height: rect.height * 0.035 }, "#dbeafe", 0.08);
      helpers.line(ctx, rect.x, rect.y + rect.height - 1, rect.x + rect.width, rect.y + rect.height - 1, "#475569", 2, 0.8);
      return true;
    },
    washerBank: ({ ctx, rect, visual, helpers }) => {
      const count = Math.max(1, Math.floor(visual.panels || 5));
      const gap = rect.width * 0.018;
      const w = (rect.width - gap * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const x = rect.x + i * (w + gap);
        const body = { x, y: rect.y + rect.height * 0.08, width: w, height: rect.height * 0.86 };
        helpers.fillRect(ctx, body, "#243244", 1);
        helpers.strokeRect(ctx, body, "#64748b", 1.5);
        helpers.fillRect(ctx, { x: body.x + w * 0.08, y: body.y + rect.height * 0.05, width: w * 0.84, height: rect.height * 0.08 }, "#111827", 1);
        const cx = body.x + w * 0.5;
        const cy = body.y + rect.height * 0.48;
        const r = Math.min(w, rect.height) * 0.28;
        helpers.fillCircle(ctx, cx, cy, r + 8, "#0b1220", 1);
        helpers.fillCircle(ctx, cx, cy, r, "#1e293b", 1);
        helpers.fillCircle(ctx, cx - r * 0.18, cy - r * 0.12, r * 0.36, "#334155", 0.45);
        helpers.line(ctx, body.x, body.y + body.height, body.x + body.width, body.y + body.height, "#94a3b8", 1, 0.35);
      }
      return true;
    },
    moonWasher: ({ ctx, rect, visual, time, flags, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const open = helpers.clamp01(visual.openAmount || 0);
      const glow = visual.glowAlpha || 0;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.48;
      const r = Math.min(rect.width, rect.height) * 0.31;
      helpers.fillRect(ctx, rect, "#1f2937", alpha);
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.1, y: rect.y + rect.height * 0.06, width: rect.width * 0.8, height: rect.height * 0.13 }, "#0f172a", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.095, width: rect.width * 0.25, height: rect.height * 0.035 }, "#38bdf8", 0.22 + glow * 0.2);
      const slot = { x: rect.x + rect.width * 0.62, y: rect.y + rect.height * 0.085, width: rect.width * 0.22, height: rect.height * 0.035 };
      helpers.fillRect(ctx, slot, "#020617", 1);
      helpers.strokeRect(ctx, slot, "#64748b", 1);
      helpers.fillCircle(ctx, cx, cy, r + 18 + glow * 8, "#bfdbfe", 0.08 + glow * 0.12);
      helpers.fillCircle(ctx, cx, cy, r + 8, "#020617", 1);
      helpers.fillCircle(ctx, cx, cy, r, "#0b1b2f", 1);
      if (open < 0.96) {
        const spin = time * (visual.speed || 0.2) * 6.283;
        helpers.fillCircle(ctx, cx, cy, r * 0.92, "#10243c", 1);
        for (let i = 0; i < 5; i++) {
          const a = spin + i * 1.256;
          const x1 = cx + Math.cos(a) * r * 0.15;
          const y1 = cy + Math.sin(a) * r * 0.15;
          const x2 = cx + Math.cos(a) * r * 0.82;
          const y2 = cy + Math.sin(a) * r * 0.82;
          helpers.line(ctx, x1, y1, x2, y2, "#60a5fa", 3, 0.22);
        }
        const mx = cx + Math.cos(spin * 0.7) * r * 0.28;
        const my = cy + Math.sin(spin * 0.7) * r * 0.2;
        helpers.fillCircle(ctx, mx, my, r * 0.23, "#f8fafc", 0.96);
        helpers.fillCircle(ctx, mx - r * 0.08, my - r * 0.06, r * 0.05, "#cbd5e1", 0.55);
        helpers.line(ctx, cx - r * 0.72, cy + r * 0.18, cx + r * 0.72, cy + r * 0.1, "#bfdbfe", 2, 0.35);
      }
      if (open > 0.02) {
        const apW = r * 1.36;
        const apH = r * 1.72;
        const ap = { x: cx - apW * 0.5, y: cy - apH * 0.5, width: apW, height: apH };
        helpers.fillRect(ctx, ap, "#f8fafc", 0.92 * open);
        const depth = ap.height;
        for (let i = 0; i < 7; i++) {
          const t = i / 6;
          const yy = ap.y + t * depth;
          const inset = ap.width * 0.43 * t;
          helpers.line(ctx, ap.x + inset, yy, ap.x + ap.width - inset, yy, "#cbd5e1", 1, open * (0.75 - t * 0.35));
        }
        const sway = Math.sin(time * 1.7) * ap.width * 0.025;
        helpers.line(ctx, ap.x + ap.width * 0.18 + sway, ap.y, ap.x + ap.width * 0.34 - sway, ap.y + ap.height, "#e2e8f0", 5, open * 0.85);
        helpers.line(ctx, ap.x + ap.width * 0.82 - sway, ap.y, ap.x + ap.width * 0.66 + sway, ap.y + ap.height, "#e2e8f0", 5, open * 0.85);
        helpers.line(ctx, ap.x + ap.width * 0.5, ap.y, ap.x + ap.width * 0.5, ap.y + ap.height, "#ffffff", 2, open * 0.35);
      }
      if (open > 0.01) {
        const hingeX = cx - r * 0.93 - open * r * 0.62;
        helpers.fillCircle(ctx, hingeX, cy, r * 0.95, "#0f172a", 0.72 * open);
        helpers.strokeRect(ctx, { x: hingeX - r * 0.18, y: cy - r * 0.95, width: r * 0.36, height: r * 1.9 }, "#64748b", 2);
        helpers.fillCircle(ctx, hingeX, cy, r * 0.72, "#93c5fd", 0.08 * open);
      }
      helpers.fillCircle(ctx, cx, cy, r + 7, "#000000", 0);
      helpers.strokeRect(ctx, { x: cx - r - 8, y: cy - r - 8, width: (r + 8) * 2, height: (r + 8) * 2 }, "#334155", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.88, width: rect.width, height: rect.height * 0.12 }, "#111827", 0.7);
      return true;
    },
    moonPuddle: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.55;
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.42, width: rect.width, height: rect.height * 0.22 }, "#1e3a8a", 0.08 * a);
      for (let i = 0; i < 6; i++) {
        const t = (i + 1) / 6;
        const pulse = helpers.yoyo(((time * 0.22) + t) % 1);
        const w = rect.width * (0.12 + t * 0.78 + pulse * 0.04);
        const h = rect.height * (0.12 + t * 0.42);
        helpers.strokeRect(ctx, { x: cx - w * 0.5, y: cy - h * 0.5, width: w, height: h }, "#dbeafe", 1, a * (0.18 + glow * 0.22) * (1 - t * 0.45));
      }
      helpers.fillCircle(ctx, cx - rect.width * 0.16, cy - rect.height * 0.05, rect.height * 0.12, "#f8fafc", a * (0.35 + glow * 0.2));
      return true;
    },
    wetCoin: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.5;
      const r = Math.min(rect.width, rect.height) * 0.45;
      const glint = 0.45 + 0.35 * helpers.yoyo((time * 0.9 + (visual.spin || 0) * 0.25) % 1);
      helpers.fillCircle(ctx, cx, cy, r + 5, "#bfdbfe", a * (visual.glowAlpha || 0) * 0.45);
      helpers.fillCircle(ctx, cx, cy, r, "#b6a15b", a);
      helpers.fillCircle(ctx, cx, cy, r * 0.72, "#d6c27a", a * 0.85);
      helpers.line(ctx, cx - r * 0.45, cy - r * 0.15, cx + r * 0.45, cy + r * 0.12, "#f8fafc", 2, a * glint);
      helpers.fillCircle(ctx, cx + r * 0.22, cy + r * 0.18, r * 0.1, "#93c5fd", a * 0.55);
      return true;
    },
    floorReflectionLines: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      const n = 5;
      for (let i = 0; i < n; i++) {
        const yy = rect.y + rect.height * (0.2 + i * 0.15);
        const off = Math.sin(time * 0.8 + i) * rect.width * 0.015;
        helpers.line(ctx, rect.x + rect.width * (0.12 + i * 0.03) + off, yy, rect.x + rect.width * (0.9 - i * 0.04) + off, yy + 1, "#bfdbfe", 1, a * (0.3 - i * 0.035));
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
