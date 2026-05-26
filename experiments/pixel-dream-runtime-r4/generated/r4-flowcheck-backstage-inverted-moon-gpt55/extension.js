export const dreamCanvasExtension = {
  id: "r4-flowcheck-backstage-inverted-moon-gpt55-extension",
  entityDrawers: {},
  visualDrawers: {
    backstageWall: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#08111f", visual.alpha == null ? 1 : visual.alpha);
      const n = Math.max(4, Math.floor(visual.panels || 8));
      for (let i = 0; i <= n; i++) {
        const x = rect.x + rect.width * i / n;
        helpers.line(ctx, x, rect.y + rect.height * 0.08, x, rect.y + rect.height, "#172033", 1.5, 0.55);
      }
      for (let j = 0; j < 7; j++) {
        const y = rect.y + rect.height * (0.18 + j * 0.105);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y + rect.height * 0.018, "#0f172a", 3, 0.5);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.28 }, "#111827", 0.82);
      return true;
    },
    redSafetyLight: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 0.65 : visual.alpha;
      const cx = rect.x + rect.width * 0.12;
      const cy = rect.y + rect.height * 0.04;
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.055, "#ef4444", 0.9);
      for (let i = 0; i < 6; i++) {
        const f = (i + 1) / 6;
        helpers.fillCircle(ctx, cx, cy, rect.width * (0.12 + f * 0.62), "#7f1d1d", a * (0.12 / f));
      }
      helpers.line(ctx, cx, cy, rect.x + rect.width * 0.96, rect.y + rect.height * 0.72, "#b91c1c", 10, visual.glowAlpha || 0.35);
      return true;
    },
    costumeRack: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const top = rect.y + rect.height * 0.12;
      const poleY = rect.y + rect.height * 0.2;
      helpers.line(ctx, rect.x + rect.width * 0.05, poleY, rect.x + rect.width * 0.95, poleY, "#64748b", 5, a);
      helpers.line(ctx, rect.x + rect.width * 0.12, poleY, rect.x + rect.width * 0.08, rect.y + rect.height * 0.98, "#475569", 4, a);
      helpers.line(ctx, rect.x + rect.width * 0.88, poleY, rect.x + rect.width * 0.92, rect.y + rect.height * 0.98, "#475569", 4, a);
      const colors = ["#4c1d95", "#7f1d1d", "#78350f", "#334155", "#581c87", "#1e293b"];
      for (let i = 0; i < colors.length; i++) {
        const x = rect.x + rect.width * (0.14 + i * 0.12);
        const w = rect.width * (0.11 + (i % 2) * 0.025);
        const sway = Math.sin(time * 0.65 + i) * rect.width * 0.006;
        helpers.line(ctx, x + w * 0.5, poleY, x + w * 0.42 + sway, top + rect.height * 0.15, "#94a3b8", 1, 0.45);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + sway, poleY + rect.height * 0.04);
        ctx.lineTo(x + w + sway, poleY + rect.height * 0.05);
        ctx.lineTo(x + w * 0.86 + sway, rect.y + rect.height * 0.9);
        ctx.lineTo(x + w * 0.18 + sway, rect.y + rect.height * 0.92);
        ctx.closePath();
        ctx.fillStyle = colors[i];
        ctx.globalAlpha = 0.78 * a;
        ctx.fill();
        ctx.globalAlpha = 0.32 * a;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      return true;
    },
    whiteCostumeBridge: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const bridge = visual.bridgeAmount || 0;
      ctx.save();
      if (bridge < 0.5 && rect.height > rect.width) {
        const cx = rect.x + rect.width * 0.5;
        const sway = Math.sin(time * 0.8) * rect.width * 0.025;
        helpers.line(ctx, cx, rect.y, cx + sway, rect.y + rect.height * 0.12, "#dbeafe", 1.5, 0.8 * a);
        ctx.beginPath();
        ctx.moveTo(rect.x + rect.width * 0.22 + sway, rect.y + rect.height * 0.13);
        ctx.quadraticCurveTo(cx + sway, rect.y + rect.height * 0.02, rect.x + rect.width * 0.78 + sway, rect.y + rect.height * 0.13);
        ctx.lineTo(rect.x + rect.width * 0.86 + sway, rect.y + rect.height * 0.94);
        ctx.quadraticCurveTo(cx + sway, rect.y + rect.height, rect.x + rect.width * 0.14 + sway, rect.y + rect.height * 0.94);
        ctx.closePath();
        ctx.fillStyle = "#f8fafc";
        ctx.globalAlpha = 0.88 * a;
        ctx.fill();
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6 * a;
        ctx.stroke();
        helpers.line(ctx, rect.x + rect.width * 0.34 + sway, rect.y + rect.height * 0.22, rect.x + rect.width * 0.29 + sway, rect.y + rect.height * 0.84, "#cbd5e1", 1, 0.35 * a);
        helpers.line(ctx, rect.x + rect.width * 0.66 + sway, rect.y + rect.height * 0.22, rect.x + rect.width * 0.71 + sway, rect.y + rect.height * 0.84, "#cbd5e1", 1, 0.35 * a);
      } else {
        const ripple = flags && flags.cloth_bridge_laid ? Math.sin(time * 2.2) * rect.height * 0.08 : 0;
        ctx.beginPath();
        ctx.moveTo(rect.x, rect.y + rect.height * 0.22 + ripple);
        ctx.quadraticCurveTo(rect.x + rect.width * 0.28, rect.y - rect.height * 0.08, rect.x + rect.width * 0.5, rect.y + rect.height * 0.18 - ripple);
        ctx.quadraticCurveTo(rect.x + rect.width * 0.76, rect.y + rect.height * 0.46 + ripple, rect.x + rect.width, rect.y + rect.height * 0.25);
        ctx.lineTo(rect.x + rect.width, rect.y + rect.height * 0.88);
        ctx.quadraticCurveTo(rect.x + rect.width * 0.55, rect.y + rect.height * 1.08, rect.x, rect.y + rect.height * 0.82);
        ctx.closePath();
        ctx.fillStyle = "#f8fafc";
        ctx.globalAlpha = 0.92 * a;
        ctx.fill();
        ctx.strokeStyle = "#dbeafe";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.75 * a;
        ctx.stroke();
        for (let i = 1; i < 8; i++) {
          const x = rect.x + rect.width * i / 8;
          helpers.line(ctx, x, rect.y + rect.height * 0.25, x + rect.width * 0.025, rect.y + rect.height * 0.82, "#cbd5e1", 1, 0.3 * a);
        }
      }
      ctx.restore();
      return true;
    },
    stageRope: ({ ctx, rect, visual, time, helpers }) => {
      const pull = visual.ropePull || 0;
      const offset = Math.sin(time * 4) * rect.width * 0.05 + pull * rect.height * 0.035;
      const x = rect.x + rect.width * 0.5;
      helpers.line(ctx, x, rect.y, x + offset * 0.25, rect.y + rect.height * 0.72, "#a16207", 4, 0.95);
      helpers.line(ctx, x + rect.width * 0.18, rect.y, x + rect.width * 0.18 + offset * 0.25, rect.y + rect.height * 0.72, "#713f12", 2, 0.85);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x + offset * 0.35, rect.y + rect.height * 0.83, rect.width * 0.34, rect.height * 0.085, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.restore();
      return true;
    },
    invertedMoon: ({ ctx, rect, visual, time, flags, helpers }) => {
      const p = flags && flags.moon_sway ? helpers.progress(flags, time, "moon_sway", 1.6, 0) : 1;
      const amp = (1 - p) * (visual.swingAmp == null ? 1 : visual.swingAmp);
      const swing = Math.sin(time * 5.2) * rect.width * 0.08 * amp;
      const glow = visual.glowAlpha == null ? 0.45 : visual.glowAlpha;
      const cx = rect.x + rect.width * 0.5 + swing;
      const cy = rect.y + rect.height * 0.47;
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y - rect.height * 0.5, cx, rect.y + rect.height * 0.12, "#475569", 3, 0.75);
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.57, "#e0f2fe", glow * 0.18);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rect.width * 0.38, Math.PI * 0.52, Math.PI * 1.48, false);
      ctx.arc(cx + rect.width * 0.18, cy, rect.width * 0.34, Math.PI * 1.46, Math.PI * 0.54, true);
      ctx.closePath();
      ctx.fillStyle = "#fef3c7";
      ctx.globalAlpha = visual.alpha == null ? 1 : visual.alpha;
      ctx.fill();
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.75;
      ctx.stroke();
      ctx.restore();
      helpers.fillCircle(ctx, cx - rect.width * 0.08, cy + rect.height * 0.18, rect.width * 0.018, "#78350f", 0.35);
      helpers.fillCircle(ctx, cx - rect.width * 0.17, cy - rect.height * 0.05, rect.width * 0.012, "#78350f", 0.25);
      helpers.line(ctx, cx - rect.width * 0.16, cy + rect.height * 0.35, cx + rect.width * 0.13, cy + rect.height * 0.28, "#fef9c3", 2, 0.7);
      return true;
    },
    wateryShadow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 0.6 : visual.alpha;
      const wave = visual.wave || 0;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(rect.x + rect.width * 0.5, rect.y + rect.height * 0.54, rect.width * 0.5, rect.height * (0.35 + wave * 0.12), 0, 0, Math.PI * 2);
      ctx.fillStyle = "#020617";
      ctx.globalAlpha = a;
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const yy = rect.y + rect.height * (0.28 + i * 0.12) + Math.sin(time * 2.5 + i) * rect.height * 0.08 * wave;
        helpers.line(ctx, rect.x + rect.width * (0.12 + i * 0.03), yy, rect.x + rect.width * (0.88 - i * 0.02), yy + Math.sin(time + i) * rect.height * 0.08, "#93c5fd", 1.5, a * 0.24 * wave);
      }
      ctx.restore();
      return true;
    },
    curtainStreetAperture: ({ ctx, rect, visual, time, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      const a = visual.alpha == null ? 1 : visual.alpha;
      const ix = rect.x + rect.width * 0.12;
      const iy = rect.y + rect.height * 0.08;
      const iw = rect.width * 0.76;
      const ih = rect.height * 0.86;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix, iy, iw, ih);
      ctx.clip();
      helpers.fillRect(ctx, { x: ix, y: iy, width: iw, height: ih }, "#020617", 1);
      const glow = visual.glowAlpha || 0.2;
      helpers.fillRect(ctx, { x: ix, y: iy + ih * 0.48, width: iw, height: ih * 0.52 }, "#0f2538", 0.95);
      helpers.fillRect(ctx, { x: ix, y: iy, width: iw, height: ih }, "#bfdbfe", glow * open * 0.18);
      const vanX = ix + iw * 0.52;
      const vanY = iy + ih * 0.52;
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const sx1 = ix + iw * (0.08 + t * 0.18);
        const sx2 = ix + iw * (0.92 - t * 0.18);
        helpers.line(ctx, sx1, iy + ih, vanX, vanY, "#7dd3fc", 1, open * 0.22);
        helpers.line(ctx, sx2, iy + ih, vanX, vanY, "#7dd3fc", 1, open * 0.22);
      }
      for (let j = 0; j < 5; j++) {
        const yy = iy + ih * (0.6 + j * 0.08);
        helpers.line(ctx, ix + iw * 0.08, yy, ix + iw * 0.92, yy - ih * 0.015 * j, "#c7d2fe", 1, open * 0.25);
      }
      for (let b = 0; b < 5; b++) {
        const bx = ix + iw * (0.08 + b * 0.2);
        const bw = iw * 0.09;
        const bh = ih * (0.18 + (b % 3) * 0.08);
        helpers.fillRect(ctx, { x: bx, y: iy + ih * 0.5 - bh, width: bw, height: bh }, "#07111f", open * 0.85);
        helpers.fillRect(ctx, { x: bx + bw * 0.18, y: iy + ih * 0.5 - bh * 0.75, width: bw * 0.18, height: bh * 0.12 }, "#e0f2fe", open * 0.45);
      }
      for (let l = 0; l < 3; l++) {
        const lx = ix + iw * (0.28 + l * 0.21);
        helpers.line(ctx, lx, iy + ih * 0.18, lx, iy + ih * 0.62, "#dbeafe", 2, open * 0.55);
        helpers.fillCircle(ctx, lx, iy + ih * 0.18, iw * 0.025, "#e0f2fe", open * 0.65);
      }
      ctx.restore();
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.08 }, "#1f0a12", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.12, height: rect.height }, "#260b15", a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.88, y: rect.y, width: rect.width * 0.12, height: rect.height }, "#260b15", a);
      helpers.strokeRect(ctx, { x: ix, y: iy, width: iw, height: ih }, "#4b1120", 5);
      const coverW = iw * 0.5 * (1 - open);
      const fold = Math.sin(time * 0.7) * rect.width * 0.006;
      helpers.fillRect(ctx, { x: ix, y: iy, width: coverW, height: ih }, "#7f1d1d", 0.98 * a);
      helpers.fillRect(ctx, { x: ix + iw - coverW, y: iy, width: coverW, height: ih }, "#7f1d1d", 0.98 * a);
      for (let k = 0; k < 8; k++) {
        const leftX = ix + coverW * k / 8 + fold;
        const rightX = ix + iw - coverW + coverW * k / 8 - fold;
        if (coverW > 2) {
          helpers.line(ctx, leftX, iy, leftX + coverW * 0.05, iy + ih, "#450a0a", 2, 0.45 * a);
          helpers.line(ctx, rightX, iy, rightX - coverW * 0.05, iy + ih, "#450a0a", 2, 0.45 * a);
        }
      }
      helpers.line(ctx, ix, iy + ih, ix + iw, iy + ih, "#111827", 8, 0.9);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
