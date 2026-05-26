export const dreamCanvasExtension = {
  id: "r4-batch02-barber-hair-fish-gpt55-pro-extension",
  entityDrawers: {},
  visualDrawers: {
    oldBarberWall: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      ctx.save(); ctx.globalAlpha *= a;
      helpers.fillRect(ctx, rect, "#14161c", 1);
      for (let i = 0; i < 9; i++) {
        const x = rect.x + rect.width * (i / 9);
        helpers.fillRect(ctx, { x, y: rect.y, width: rect.width / 18, height: rect.height }, i % 2 ? "#1d2028" : "#11141b", 0.55);
      }
      for (let i = 0; i < 7; i++) {
        const px = rect.x + rect.width * (0.08 + i * 0.13);
        const py = rect.y + rect.height * (0.18 + (i % 3) * 0.17);
        helpers.line(ctx, px, py, px + rect.width * 0.05, py + rect.height * 0.04, "#3b2f2f", 2, 0.55);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.86, width: rect.width, height: rect.height * 0.14 }, "#0f1218", 1);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.86, rect.x + rect.width, rect.y + rect.height * 0.86, "#5b6472", 2, 0.5);
      ctx.restore();
      return true;
    },
    barberTileFloor: ({ ctx, rect, visual, helpers }) => {
      ctx.save();
      helpers.fillRect(ctx, rect, "#20242d", 1);
      const rows = 4;
      const cols = 16;
      for (let r = 0; r <= rows; r++) {
        const y = rect.y + rect.height * r / rows;
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#3c4654", 1, 0.75);
      }
      for (let c = 0; c <= cols; c++) {
        const x = rect.x + rect.width * c / cols;
        helpers.line(ctx, x, rect.y, x, rect.y + rect.height, "#394351", 1, 0.55);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.74, width: rect.width, height: rect.height * 0.26 }, "#151923", 0.45);
      ctx.restore();
      return true;
    },
    lowMirrorChair: ({ ctx, rect, helpers }) => {
      ctx.save();
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.38, width: rect.width * 0.64, height: rect.height * 0.22 }, "#171923", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.38, width: rect.width * 0.64, height: rect.height * 0.22 }, "#737b86", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.12, width: rect.width * 0.44, height: rect.height * 0.32 }, "#0f1118", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.12, width: rect.width * 0.44, height: rect.height * 0.32 }, "#5a6470", 2);
      helpers.line(ctx, rect.x + rect.width * 0.3, rect.y + rect.height * 0.6, rect.x + rect.width * 0.2, rect.y + rect.height, "#69717c", 4, 1);
      helpers.line(ctx, rect.x + rect.width * 0.7, rect.y + rect.height * 0.6, rect.x + rect.width * 0.82, rect.y + rect.height, "#69717c", 4, 1);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.6, rect.x + rect.width * 0.5, rect.y + rect.height, "#4b5563", 5, 1);
      ctx.restore();
      return true;
    },
    shadowlessBarber: ({ ctx, rect, visual, time, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      const shiver = (visual.openAmount || 0) * Math.sin(time * 18) * rect.width * 0.015;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.32 + shiver, y: rect.y + rect.height * 0.18, width: rect.width * 0.36, height: rect.height * 0.12 }, "#d8d0bf", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.24 + shiver, y: rect.y + rect.height * 0.32, width: rect.width * 0.52, height: rect.height * 0.5 }, "#242832", 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.72 + shiver, rect.y + rect.height * 0.4, rect.x + rect.width * 1.02 + shiver, rect.y + rect.height * 0.32, "#d8d0bf", 7, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.28 + shiver, rect.y + rect.height * 0.4, rect.x + rect.width * 0.1 + shiver, rect.y + rect.height * 0.62, "#d8d0bf", 6, 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.33, rect.y + rect.height * 0.83, rect.x + rect.width * 0.28, rect.y + rect.height, "#1a1d25", 8, 1);
      helpers.line(ctx, rect.x + rect.width * 0.66, rect.y + rect.height * 0.83, rect.x + rect.width * 0.74, rect.y + rect.height, "#1a1d25", 8, 1);
      helpers.line(ctx, rect.x + rect.width * 0.22, rect.y + rect.height * 0.92, rect.x + rect.width * 0.8, rect.y + rect.height * 0.92, "#0b0d12", 2, 0.28);
      ctx.restore();
      return true;
    },
    glowingClipper: ({ ctx, rect, visual, time, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      const pulse = (visual.glowAlpha || 0.2) * (0.75 + 0.25 * Math.sin(time * 10));
      const buzz = (visual.speed || 0) * Math.sin(time * 40) * rect.width * 0.018;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12 + buzz, y: rect.y + rect.height * 0.35, width: rect.width * 0.66, height: rect.height * 0.28 }, "#dbeafe", pulse);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.12 + buzz, y: rect.y + rect.height * 0.35, width: rect.width * 0.66, height: rect.height * 0.28 }, "#f8fafc", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.72 + buzz, y: rect.y + rect.height * 0.29, width: rect.width * 0.18, height: rect.height * 0.4 }, "#94a3b8", 1);
      for (let i = 0; i < 4; i++) {
        const yy = rect.y + rect.height * (0.18 + i * 0.16);
        helpers.line(ctx, rect.x - rect.width * 0.05, yy, rect.x + rect.width * 0.09, yy + (visual.slant || 0) * 8, "#bfdbfe", 1, (visual.speed || 0) * 0.35);
      }
      ctx.restore();
      return true;
    },
    clipperCordHandle: ({ ctx, rect, visual, time, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      const sway = (visual.sway || 0) * Math.sin(time * 9) * rect.width * 0.18;
      const pull = visual.pull || 0;
      const topX = rect.x + rect.width * 0.48;
      const topY = rect.y;
      const midX = rect.x + rect.width * 0.42 + sway;
      const midY = rect.y + rect.height * (0.45 + 0.05 * pull);
      const botX = rect.x + rect.width * 0.5 + sway * 0.55;
      const botY = rect.y + rect.height * 0.86;
      helpers.line(ctx, topX, topY, midX, midY, "#111827", 4, 1);
      helpers.line(ctx, midX, midY, botX, botY, "#111827", 4, 1);
      helpers.line(ctx, topX, topY, midX, midY, "#64748b", 1, 0.55 + (visual.glowAlpha || 0) * 0.35);
      helpers.line(ctx, midX, midY, botX, botY, "#64748b", 1, 0.55 + (visual.glowAlpha || 0) * 0.35);
      helpers.fillRect(ctx, { x: botX - rect.width * 0.22, y: botY, width: rect.width * 0.44, height: rect.height * 0.1 }, "#0f172a", 1);
      helpers.strokeRect(ctx, { x: botX - rect.width * 0.22, y: botY, width: rect.width * 0.44, height: rect.height * 0.1 }, "#cbd5e1", 1);
      helpers.fillCircle(ctx, botX, botY + rect.height * 0.05, Math.max(2, rect.width * 0.08), "#bfdbfe", visual.glowAlpha || 0.18);
      ctx.restore();
      return true;
    },
    fishTailHairTuft: ({ ctx, rect, visual, time, flags, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      const w = visual.wiggle || 0;
      const density = visual.density || 0.7;
      const count = Math.max(5, Math.floor(14 * density));
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : i / (count - 1);
        const x = rect.x + rect.width * (0.06 + 0.88 * t);
        const baseY = rect.y + rect.height * (0.55 + 0.25 * ((i % 3) / 3));
        const amp = rect.height * 0.28 * w;
        const wave = Math.sin(time * 10 * (visual.speed || 1) + i * 1.7) * amp;
        helpers.line(ctx, x, baseY, x + rect.width * 0.08, baseY - rect.height * 0.18 + wave, "#020617", 4, 0.95);
        helpers.line(ctx, x + rect.width * 0.08, baseY - rect.height * 0.18 + wave, x + rect.width * 0.12, baseY + rect.height * 0.02 - wave * 0.4, "#020617", 2, 0.9);
      }
      if (w > 0.4) helpers.line(ctx, rect.x, rect.y + rect.height * 0.78, rect.x + rect.width, rect.y + rect.height * 0.74, "#0f172a", 1, 0.35);
      ctx.restore();
      return true;
    },
    looseHairField: ({ ctx, rect, visual, time, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      const wig = visual.wiggle || 0;
      const count = Math.floor(34 * (visual.density || 0.7));
      for (let i = 0; i < count; i++) {
        const gx = (i * 37 % 100) / 100;
        const gy = (i * 61 % 100) / 100;
        const x = rect.x + rect.width * gx;
        const y = rect.y + rect.height * gy;
        const lift = Math.sin(time * 8 + i) * rect.height * 0.07 * wig;
        helpers.line(ctx, x, y, x + rect.width * 0.025, y + lift + rect.height * 0.03, "#030712", 2, 0.65);
      }
      ctx.restore();
      return true;
    },
    blackHairStream: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      if (a <= 0) return true;
      ctx.save(); ctx.globalAlpha *= a;
      const length = visual.length || 0.2;
      const endX = rect.x + rect.width * length;
      const midY = rect.y + rect.height * 0.52;
      const density = visual.density || 0;
      const lanes = Math.max(3, Math.floor(9 * density));
      for (let l = 0; l < lanes; l++) {
        const off = (l - lanes / 2) * rect.height * 0.055;
        const phase = time * (visual.speed || 0.4) * 6 + l;
        let lastX = rect.x;
        let lastY = midY + off + Math.sin(phase) * rect.height * 0.06;
        for (let s = 1; s <= 18; s++) {
          const u = s / 18;
          const x = rect.x + (endX - rect.x) * u;
          const y = midY + off + Math.sin(phase + u * 8) * rect.height * 0.08 + Math.sin(u * 3.14) * rect.height * 0.1;
          helpers.line(ctx, lastX, lastY, x, y, "#020617", 3, 0.88);
          lastX = x; lastY = y;
        }
      }
      for (let i = 0; i < 10 * density; i++) {
        const u = ((i * 0.13 + time * 0.08 * (visual.driftX || 0)) % 1) * length;
        helpers.fillCircle(ctx, rect.x + rect.width * u, midY + Math.sin(i + time * 4) * rect.height * 0.18, 2, "#0f172a", 0.8);
      }
      ctx.restore();
      return true;
    },
    mirrorBottomRipple: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      if (a <= 0) return true;
      ctx.save(); ctx.globalAlpha *= a;
      const open = visual.openAmount || 0;
      for (let i = 0; i < 4; i++) {
        const y = rect.y + rect.height * (0.35 + i * 0.13) + Math.sin(time * 5 + i) * 2;
        helpers.line(ctx, rect.x + rect.width * 0.05, y, rect.x + rect.width * (0.2 + open * 0.75), y, "#93c5fd", 2, 0.25 + (visual.glowAlpha || 0) * 0.45);
      }
      ctx.restore();
      return true;
    },
    waterMirrorUpsideShop: ({ ctx, rect, visual, time, helpers }) => {
      ctx.save();
      ctx.globalAlpha *= visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.04, width: rect.width * 0.92, height: rect.height * 0.92 }, "#0b1220", 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x + rect.width * 0.08, rect.y + rect.height * 0.08, rect.width * 0.84, rect.height * 0.78);
      ctx.clip();
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.78 }, "#172033", 1);
      for (let i = 0; i < 5; i++) {
        helpers.line(ctx, rect.x + rect.width * 0.1, rect.y + rect.height * (0.16 + i * 0.13), rect.x + rect.width * 0.9, rect.y + rect.height * (0.18 + i * 0.13), "#334155", 1, 0.45);
      }
      const open = visual.openAmount || 0;
      const waterTop = rect.y + rect.height * (0.86 - 0.55 * open);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: waterTop, width: rect.width * 0.84, height: rect.y + rect.height * 0.86 - waterTop }, "#07111f", 0.94);
      if (open > 0.02) {
        const ox = rect.x + rect.width * 0.2;
        const oy = waterTop + rect.height * 0.08 + Math.sin(time * 3) * 2;
        helpers.fillRect(ctx, { x: ox, y: oy + rect.height * 0.21, width: rect.width * 0.28, height: rect.height * 0.05 }, "#1f2937", open);
        helpers.fillRect(ctx, { x: ox + rect.width * 0.08, y: oy + rect.height * 0.04, width: rect.width * 0.12, height: rect.height * 0.18 }, "#111827", open);
        helpers.line(ctx, ox + rect.width * 0.09, oy + rect.height * 0.26, ox + rect.width * 0.05, oy + rect.height * 0.36, "#94a3b8", 2, open);
        helpers.line(ctx, ox + rect.width * 0.28, oy + rect.height * 0.26, ox + rect.width * 0.34, oy + rect.height * 0.36, "#94a3b8", 2, open);
        for (let h = 0; h < 14; h++) {
          const hx = rect.x + rect.width * (0.18 + (h * 19 % 60) / 100);
          const hy = waterTop + rect.height * (0.08 + (h * 31 % 38) / 100);
          helpers.line(ctx, hx, hy, hx + rect.width * 0.035, hy + Math.sin(time * 4 + h) * 4, "#020617", 2, open * 0.9);
        }
        helpers.line(ctx, rect.x + rect.width * 0.1, waterTop + Math.sin(time * 5) * 2, rect.x + rect.width * 0.9, waterTop + Math.sin(time * 5 + 2) * 2, "#bfdbfe", 2, 0.35 + (visual.glowAlpha || 0) * 0.35);
      }
      ctx.restore();
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.04, width: rect.width * 0.92, height: rect.height * 0.92 }, "#6b4f35", 10);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.78 }, "#b08a5a", 3);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.85, width: rect.width * 0.72, height: rect.height * 0.04 }, "#1e293b", 1);
      ctx.restore();
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
