export const dreamCanvasExtension = {
  id: "r4-detemplate-plus-hanging-theater-extension",
  visualDrawers: {
    theaterWall: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f1726", visual.alpha ?? 1);
      const bandH = rect.height * 0.18;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - bandH, width: rect.width, height: bandH }, "#182334", 0.9 * (visual.alpha ?? 1));
      for (let i = 0; i < 9; i++) {
        const w = rect.width / 9;
        const x = rect.x + i * w + w * 0.1;
        helpers.strokeRect(ctx, { x, y: rect.y + 26, width: w * 0.8, height: rect.height - 60 }, "#243247", 2);
      }
      return true;
    },
    stageFloor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#3a2a1f", visual.alpha ?? 1);
      for (let i = 0; i < 12; i++) {
        const y = rect.y + (i / 12) * rect.height;
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#574131", 1, 0.35);
      }
      helpers.line(ctx, rect.x, rect.y + 6, rect.x + rect.width, rect.y + 6, "#8b6a54", 3, 0.5);
      return true;
    },
    seatWave: ({ ctx, rect, visual, time, flags, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const rows = Math.max(6, Math.floor(visual.density || 10));
      const prog = helpers.clamp01((visual.openAmount ?? 0) + (flags.approach_cage_done ? 0.2 : 0));
      for (let i = 0; i < rows; i++) {
        const t = i / rows;
        const baseY = rect.y + rect.height * (0.15 + t * 0.72);
        const phase = (time * 0.8 + t * 1.3) % 1;
        const lean = -0.15 - prog * 0.7 - Math.sin(phase * 6.283) * 0.04;
        const count = 7;
        for (let j = 0; j < count; j++) {
          const sw = rect.width / count;
          const sx = rect.x + j * sw + sw * 0.18;
          const seatW = sw * 0.45;
          const seatH = rect.height * 0.16;
          const topShift = seatH * lean;
          ctx.save();
          ctx.globalAlpha = alpha * (0.28 + 0.5 * (1 - t));
          ctx.fillStyle = "#4b5563";
          ctx.beginPath();
          ctx.moveTo(sx, baseY);
          ctx.lineTo(sx + seatW, baseY + topShift);
          ctx.lineTo(sx + seatW, baseY + seatH + topShift);
          ctx.lineTo(sx, baseY + seatH);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1;
          ctx.globalAlpha = alpha * 0.18;
          ctx.stroke();
          ctx.restore();
        }
      }
      return true;
    },
    birdcageWithKey: ({ ctx, rect, visual, time, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const swingAmt = visual.swing ?? 1;
      const cx = rect.x + rect.width * 0.5;
      const topY = rect.y + rect.height * 0.06;
      const bodyY = rect.y + rect.height * 0.18;
      const bodyH = rect.height * 0.72;
      const bodyW = rect.width * 0.74;
      const left = cx - bodyW * 0.5;
      const right = cx + bodyW * 0.5;
      helpers.line(ctx, cx, rect.y, cx, topY, "#8b7355", 4, alpha);
      helpers.fillCircle(ctx, cx, topY, rect.width * 0.06, "#8b7355", alpha);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#7c6240";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, bodyY, bodyW * 0.5, rect.height * 0.12, 0, Math.PI, 0, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, bodyY + bodyH, bodyW * 0.5, rect.height * 0.08, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const x = left + t * bodyW;
        ctx.beginPath();
        ctx.moveTo(x, bodyY + 4);
        ctx.lineTo(x, bodyY + bodyH - 4);
        ctx.stroke();
      }
      const swing = Math.sin(time * 1.2) * 0.45 * swingAmt;
      const keyPivotX = cx;
      const keyPivotY = bodyY + bodyH * 0.18;
      const keyLen = rect.height * 0.25;
      const keyX = keyPivotX + Math.sin(swing) * keyLen * 0.55;
      const keyY = keyPivotY + Math.cos(swing) * keyLen;
      ctx.strokeStyle = "#6d5330";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(keyPivotX, keyPivotY);
      ctx.lineTo(keyX, keyY - 8);
      ctx.stroke();
      helpers.fillCircle(ctx, keyX, keyY, rect.width * 0.035, "#b78a42", 0.95 * alpha);
      helpers.line(ctx, keyX, keyY, keyX, keyY + rect.height * 0.09, "#b78a42", 4, alpha);
      helpers.line(ctx, keyX, keyY + rect.height * 0.07, keyX + rect.width * 0.06, keyY + rect.height * 0.07, "#b78a42", 3, alpha);
      helpers.line(ctx, keyX, keyY + rect.height * 0.1, keyX + rect.width * 0.045, keyY + rect.height * 0.1, "#b78a42", 3, alpha);
      ctx.restore();
      return true;
    },
    lanternLine: ({ ctx, rect, visual, time, flags, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const litProg = visual.openAmount ?? 0;
      const n = 10;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const lx = rect.x + rect.width * (0.05 + 0.9 * t);
        const ropeTop = rect.y + rect.height * (0.02 + (i % 2) * 0.02);
        const sway = Math.sin(time * 0.8 + i * 0.7) * 2;
        const lh = rect.height * (0.42 + (i % 3) * 0.05);
        const ly = rect.y + rect.height * 0.18 + (i % 2) * 6;
        helpers.line(ctx, lx, ropeTop, lx + sway * 0.2, ly, "#4b5563", 2, alpha * 0.8);
        const local = helpers.clamp01(litProg * n - i + 0.2);
        const glow = local > 0 ? 0.18 + local * 0.6 : 0;
        helpers.fillCircle(ctx, lx + sway, ly + lh * 0.5, rect.height * 0.12, "#e8d7a0", glow * alpha);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = local > 0 ? "#d9c489" : "#5b4a32";
        ctx.beginPath();
        ctx.moveTo(lx - rect.height * 0.08 + sway, ly + 4);
        ctx.lineTo(lx + rect.height * 0.08 + sway, ly + 4);
        ctx.lineTo(lx + rect.height * 0.06 + sway, ly + lh);
        ctx.lineTo(lx - rect.height * 0.06 + sway, ly + lh);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return true;
    },
    curtainPortal: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const open = helpers.clamp01(visual.openAmount ?? 0);
      const glowH = rect.height * (0.08 + 0.24 * open);
      const glowY = rect.y + rect.height - glowH;
      helpers.fillRect(ctx, rect, "#5c1220", alpha * 0.95);
      for (let i = 0; i < 8; i++) {
        const x = rect.x + (i / 8) * rect.width;
        helpers.line(ctx, x, rect.y, x + rect.width * 0.03, rect.y + rect.height, "#7b1e31", 2, 0.45 * alpha);
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.05, y: glowY, width: rect.width * 0.9, height: glowH }, "#d7f0ff", alpha * (0.08 + 0.55 * open));
      helpers.line(ctx, rect.x, glowY, rect.x + rect.width, glowY, "#f6e7a9", 2, alpha * open);
      return true;
    },
    thresholdGlow: ({ ctx, rect, visual, helpers }) => {
      const a = (visual.alpha ?? 0) * (0.35 + (visual.glowAlpha ?? 0.2));
      helpers.fillRect(ctx, rect, "#d9f4ff", a);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5, "#fff7c2", 2, a);
      return true;
    },
    sideMask: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#2a0f16", visual.alpha ?? 1);
      return true;
    },
    riggingTop: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b0f17", visual.alpha ?? 1);
      for (let i = 0; i < 14; i++) {
        const x = rect.x + (i / 14) * rect.width;
        helpers.line(ctx, x, rect.y, x + 8, rect.y + rect.height, "#1f2937", 2, 0.6 * (visual.alpha ?? 1));
      }
      return true;
    },
    chairCorridor: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#0b111a", alpha);
      const mid = rect.x + rect.width * 0.5;
      const rows = 9;
      for (let i = 0; i < rows; i++) {
        const t = i / rows;
        const y = rect.y + rect.height * (0.18 + t * 0.66);
        const h = rect.height * (0.16 - t * 0.01);
        const inset = rect.width * (0.1 + t * 0.24);
        const seatW = rect.width * (0.14 - t * 0.04);
        ctx.save();
        ctx.globalAlpha = alpha * (0.3 + 0.5 * (1 - t));
        ctx.fillStyle = "#4b5563";
        ctx.fillRect(rect.x + inset, y, seatW, h);
        ctx.fillRect(rect.x + rect.width - inset - seatW, y, seatW, h);
        ctx.fillStyle = "#334155";
        ctx.fillRect(rect.x + inset + seatW * 0.12, y + h * 0.18, seatW * 0.76, h * 0.18);
        ctx.fillRect(rect.x + rect.width - inset - seatW * 0.88, y + h * 0.18, seatW * 0.76, h * 0.18);
        ctx.restore();
        helpers.line(ctx, rect.x + inset + seatW, y + h * 0.5, mid - rect.width * (0.09 + t * 0.03), y + h * 0.7, "#1f2937", 1, 0.3);
        helpers.line(ctx, rect.x + rect.width - inset - seatW, y + h * 0.5, mid + rect.width * (0.09 + t * 0.03), y + h * 0.7, "#1f2937", 1, 0.3);
      }
      helpers.fillRect(ctx, { x: mid - rect.width * 0.11, y: rect.y + rect.height * 0.1, width: rect.width * 0.22, height: rect.height * 0.84 }, "#0f1726", 0.9 * alpha);
      return true;
    },
    corridorFloor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#2f3743", visual.alpha ?? 1);
      for (let i = 0; i < 10; i++) {
        const x = rect.x + (i / 10) * rect.width;
        helpers.line(ctx, x, rect.y, x + rect.width * 0.04, rect.y + rect.height, "#48505d", 1, 0.35);
      }
      return true;
    },
    corridorGlow: ({ ctx, rect, visual, helpers }) => {
      const a = (visual.alpha ?? 1) * (visual.glowAlpha ?? 0.4);
      helpers.fillRect(ctx, rect, "#cdeeff", a * 0.35);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.32, y: rect.y, width: rect.width * 0.36, height: rect.height }, "#e8fbff", a * 0.25);
      return true;
    },
    endShadow: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0a0d14", visual.alpha ?? 1);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
