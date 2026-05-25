export const dreamCanvasExtension = {
  id: "r4-detemplate-hanging-theater-extension",
  visualDrawers: {
    theaterBackdrop: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#130d14", 1);
      const archX = rect.x + rect.width * 0.08;
      const archY = rect.y + rect.height * 0.1;
      const archW = rect.width * 0.84;
      const archH = rect.height * 0.8;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.09, height: rect.height }, "#1b1418", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.91, y: rect.y, width: rect.width * 0.09, height: rect.height }, "#1b1418", 1);
      ctx.fillStyle = "#0b0f17";
      ctx.beginPath();
      ctx.moveTo(archX, archY + archH);
      ctx.lineTo(archX, archY + archH * 0.24);
      ctx.quadraticCurveTo(archX + archW * 0.5, archY - archH * 0.18, archX + archW, archY + archH * 0.24);
      ctx.lineTo(archX + archW, archY + archH);
      ctx.closePath();
      ctx.fill();
      helpers.strokeRect(ctx, { x: archX, y: archY + archH * 0.22, width: archW, height: archH * 0.78 }, "#3a2c35", 2);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.18, rect.x + rect.width * 0.18, rect.y + rect.height * 0.92, "#2b2028", 3, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.18, rect.x + rect.width * 0.82, rect.y + rect.height * 0.92, "#2b2028", 3, 0.9);
      return true;
    },
    stageBoards: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#5b4332", 0.92);
      const n = 9;
      for (let i = 1; i < n; i += 1) {
        const x = rect.x + (rect.width / n) * i;
        helpers.line(ctx, x, rect.y + 3, x, rect.y + rect.height - 2, "#3b2b21", 1, 0.85);
      }
      helpers.line(ctx, rect.x, rect.y + 8, rect.x + rect.width, rect.y + 8, "#7b614c", 2, 0.5);
      return true;
    },
    audienceSeatField: ({ ctx, rect, time, flags, helpers }) => {
      const baseSwing = Math.sin(time * 1.2) * 0.95;
      const leftness = flags.key_stopped ? 0 : helpers.clamp01(-baseSwing);
      const rows = 4;
      const cols = 6;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const w = rect.width * 0.12;
          const h = rect.height * (0.2 - r * 0.02);
          const gapX = rect.width * 0.032;
          const x = rect.x + c * (w + gapX) + (r % 2) * 8;
          const y = rect.y + r * rect.height * 0.19 + c * 1.5;
          const tilt = leftness * (12 + r * 6);
          const topY = y - tilt;
          ctx.fillStyle = r < 2 ? "#4c5663" : "#5a6673";
          ctx.globalAlpha = 0.78 - r * 0.08;
          ctx.beginPath();
          ctx.moveTo(x, y + h);
          ctx.lineTo(x + w, y + h);
          ctx.lineTo(x + w * 0.88, topY);
          ctx.lineTo(x + w * 0.12, topY + 2);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 1;
          helpers.line(ctx, x + w * 0.18, y + h * 0.98, x + w * 0.18, y + h + 10, "#2a313b", 2, 0.65);
          helpers.line(ctx, x + w * 0.82, y + h * 0.98, x + w * 0.82, y + h + 10, "#2a313b", 2, 0.65);
        }
      }
      return true;
    },
    paperLantern: ({ ctx, rect, visual, time, flags, helpers }) => {
      const order = visual.order || 0;
      const p = helpers.progress(flags, time, "lantern_walk", 2.2, order * 0.18);
      const sway = flags.key_stopped ? 0 : Math.sin(time * 1.05 + order * 0.7) * 3;
      const lit = Math.max(visual.glowAlpha || 0, p);
      const cx = rect.x + rect.width * 0.5 + sway;
      const top = rect.y;
      const bodyY = rect.y + rect.height * 0.24;
      helpers.line(ctx, rect.x + rect.width * 0.5, top, cx, bodyY, "#5f5a57", 2, 0.9);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = lit > 0.02 ? "#f3d38b" : "#6a625c";
      ctx.beginPath();
      ctx.ellipse(cx, bodyY + rect.height * 0.34, rect.width * 0.34, rect.height * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.14 + lit * 0.32;
      ctx.fillStyle = "#ffe8a8";
      ctx.beginPath();
      ctx.ellipse(cx, bodyY + rect.height * 0.34, rect.width * 0.48, rect.height * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      helpers.line(ctx, cx - rect.width * 0.22, bodyY + rect.height * 0.2, cx + rect.width * 0.22, bodyY + rect.height * 0.2, "#7c6b57", 1, 0.8);
      helpers.line(ctx, cx - rect.width * 0.2, bodyY + rect.height * 0.34, cx + rect.width * 0.2, bodyY + rect.height * 0.34, "#7c6b57", 1, 0.8);
      helpers.line(ctx, cx - rect.width * 0.18, bodyY + rect.height * 0.48, cx + rect.width * 0.18, bodyY + rect.height * 0.48, "#7c6b57", 1, 0.8);
      return true;
    },
    hangingBirdcage: ({ ctx, rect, visual, time, flags, helpers }) => {
      const swingBase = Math.sin(time * 1.2) * 0.95;
      const swingAmount = flags.key_stopped ? 0 : (visual.swingAmount == null ? 1 : visual.swingAmount);
      const swing = swingBase * swingAmount;
      const cx = rect.x + rect.width * 0.5;
      const top = rect.y;
      const cageX = rect.x + rect.width * 0.18;
      const cageY = rect.y + rect.height * 0.18;
      const cageW = rect.width * 0.64;
      const cageH = rect.height * 0.68;
      helpers.line(ctx, cx, top, cx, cageY - 10, "#5f4f40", 3, 0.95);
      ctx.strokeStyle = "#9a7a52";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cageY - 8, 14, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = "#8a6a46";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cageY, cageW * 0.52, cageH * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cageY + cageH, cageW * 0.52, cageH * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const x = cageX + (cageW / 7) * i;
        helpers.line(ctx, x, cageY + 6, x, cageY + cageH - 6, "#8a6a46", 2, 0.95);
      }
      helpers.line(ctx, cageX, cageY + cageH * 0.2, cageX, cageY + cageH * 0.82, "#8a6a46", 2, 0.95);
      helpers.line(ctx, cageX + cageW, cageY + cageH * 0.2, cageX + cageW, cageY + cageH * 0.82, "#8a6a46", 2, 0.95);
      const keyPivotX = cx;
      const keyPivotY = cageY + cageH * 0.28;
      const keyTipX = keyPivotX + swing * cageW * 0.22;
      const keyTipY = keyPivotY + cageH * 0.36;
      helpers.line(ctx, keyPivotX, keyPivotY, keyTipX, keyTipY, "#7d5f36", 2, 0.9);
      helpers.fillCircle(ctx, keyTipX, keyTipY, 8, "#b8873e", 1);
      ctx.strokeStyle = "#b8873e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(keyTipX, keyTipY, 11, 0, Math.PI * 2);
      ctx.stroke();
      helpers.line(ctx, keyTipX + 11, keyTipY, keyTipX + 28, keyTipY, "#b8873e", 3, 1);
      helpers.line(ctx, keyTipX + 22, keyTipY, keyTipX + 22, keyTipY + 10, "#b8873e", 3, 1);
      helpers.line(ctx, keyTipX + 28, keyTipY, keyTipX + 28, keyTipY + 6, "#b8873e", 3, 1);
      return true;
    },
    curtainAperture: ({ ctx, rect, visual, time, flags, helpers }) => {
      const swing = flags.key_stopped ? 0 : Math.sin(time * 1.2) * 0.95;
      const rightness = helpers.clamp01(swing);
      const reveal = Math.max(visual.openAmount || 0, flags.corridor_revealed ? 1 : 0);
      const gapH = rect.height * (0.05 + rightness * 0.14 + reveal * 0.12);
      const glow = Math.max((visual.glowAlpha || 0) * reveal, rightness * 0.55);
      const hemY = rect.y + rect.height - gapH;
      helpers.fillRect(ctx, rect, "#561722", 0.96);
      ctx.globalAlpha = 0.14 + glow * 0.28;
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(rect.x + rect.width * 0.12, hemY + 4, rect.width * 0.76, gapH - 6);
      ctx.globalAlpha = 0.2 + glow * 0.35;
      ctx.fillStyle = "#d8f7ff";
      ctx.fillRect(rect.x + rect.width * 0.28, hemY + 8, rect.width * 0.44, gapH - 12);
      ctx.globalAlpha = 1;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width * 0.14, height: rect.height }, "#4a121d", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.86, y: rect.y, width: rect.width * 0.14, height: rect.height }, "#4a121d", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: hemY - rect.y }, "#651a28", 0.72);
      for (let i = 1; i < 6; i += 1) {
        const x = rect.x + (rect.width / 6) * i;
        helpers.line(ctx, x, rect.y, x, hemY, "#7c2433", 2, 0.5);
      }
      helpers.line(ctx, rect.x, hemY, rect.x + rect.width, hemY, "#a35c55", 2, 0.9);
      return true;
    },
    curtainEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#3f0f18", 0.98);
      for (let i = 0; i < 4; i += 1) {
        const x = rect.x + rect.width * (0.18 + i * 0.2);
        helpers.line(ctx, x, rect.y, x - 4, rect.y + rect.height, "#6f1c29", 2, 0.85);
      }
      return true;
    },
    corridorSeatTunnel: ({ ctx, rect, visual, time, flags, helpers }) => {
      helpers.fillRect(ctx, rect, "#0e121a", 1);
      const arrival = helpers.progress(flags, time, "corridor_entered", 1.8, 0);
      const glow = Math.max(0, (visual.glowAlpha || 0.9) - arrival * 0.2);
      const centerX = rect.x + rect.width * 0.5;
      const floorTop = rect.y + rect.height * 0.22;
      const floorBottom = rect.y + rect.height;
      const throatW = rect.width * (0.24 - arrival * 0.04);
      ctx.globalAlpha = 0.12 + glow * 0.18;
      ctx.fillStyle = "#fff0ad";
      ctx.beginPath();
      ctx.moveTo(centerX - throatW * 0.5, floorTop);
      ctx.lineTo(centerX + throatW * 0.5, floorTop);
      ctx.lineTo(centerX + rect.width * 0.28, floorBottom);
      ctx.lineTo(centerX - rect.width * 0.28, floorBottom);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#1c2430";
      ctx.beginPath();
      ctx.moveTo(centerX - rect.width * (0.09 - arrival * 0.01), floorTop);
      ctx.lineTo(centerX + rect.width * (0.09 - arrival * 0.01), floorTop);
      ctx.lineTo(centerX + rect.width * (0.2 - arrival * 0.02), floorBottom);
      ctx.lineTo(centerX - rect.width * (0.2 - arrival * 0.02), floorBottom);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 7; i += 1) {
        const t = i / 6;
        const y = rect.y + rect.height * (0.16 + t * 0.7);
        const w = rect.width * (0.06 + t * 0.1);
        const h = rect.height * (0.1 + t * 0.05);
        const leftX = rect.x + rect.width * (0.16 + t * 0.12) - arrival * rect.width * 0.012 * (1 - t);
        const rightX = rect.x + rect.width * (0.84 - t * 0.12) - w + arrival * rect.width * 0.012 * (1 - t);
        const settle = arrival * (3 + i * 0.5);
        const sway = Math.sin(time * 0.8 + i) * (1.5 - arrival * 1.0);
        ctx.fillStyle = i < 3 ? "#5c6876" : "#697686";
        ctx.beginPath();
        ctx.moveTo(leftX, y + h);
        ctx.lineTo(leftX + w, y + h);
        ctx.lineTo(leftX + w * 0.86, y + sway - settle * 0.12);
        ctx.lineTo(leftX + w * 0.14, y + 2 + sway);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rightX, y + h);
        ctx.lineTo(rightX + w, y + h);
        ctx.lineTo(rightX + w * 0.86, y + 2 - sway);
        ctx.lineTo(rightX + w * 0.14, y - sway - settle * 0.12);
        ctx.closePath();
        ctx.fill();
      }
      helpers.line(ctx, centerX, rect.y + rect.height * 0.08, centerX, rect.y + rect.height * 0.18, "#8c8d79", 2, 0.5);
      return true;
    },
    curtainFringe: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#4a101a", 0.98);
      for (let i = 0; i < 6; i += 1) {
        const y = rect.y + (rect.height / 6) * i;
        helpers.line(ctx, rect.x + rect.width * 0.25, y, rect.x + rect.width * 0.65, y + rect.height * 0.08, "#6f1b29", 2, 0.8);
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
