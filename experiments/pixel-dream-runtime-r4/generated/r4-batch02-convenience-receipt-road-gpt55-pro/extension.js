export const dreamCanvasExtension = {
  id: "r4-batch02-convenience-receipt-road-gpt55-pro-extension",
  visualDrawers: {
    storeBackWall: ({ ctx, rect, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#07111f", 1);
      const floorY = rect.y + rect.height * 0.72;
      helpers.fillRect(ctx, { x: rect.x, y: floorY, width: rect.width, height: rect.height - floorY + rect.y }, "#111827", 1);
      for (let i = 0; i < 9; i++) {
        const x = rect.x + 50 + i * 142;
        helpers.line(ctx, x, rect.y + 88, x + 72, rect.y + 88, "#1f3a5f", 3, 0.45);
        helpers.fillCircle(ctx, x + 36, rect.y + 88, 20 + ((time * 2 + i) % 1) * 2, "#93c5fd", 0.05);
      }
      helpers.line(ctx, rect.x, floorY, rect.x + rect.width, floorY, "#64748b", 2, 0.35);
      return true;
    },
    emptyShelves: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#0f172a", 0.72);
      helpers.strokeRect(ctx, rect, "#334155", 2);
      for (let i = 1; i < 5; i++) helpers.line(ctx, rect.x + 8, rect.y + i * rect.height / 5, rect.x + rect.width - 8, rect.y + i * rect.height / 5, "#475569", 2, 0.62);
      for (let i = 0; i < 6; i++) {
        const bx = rect.x + 22 + (i % 3) * rect.width * 0.27;
        const by = rect.y + 28 + Math.floor(i / 3) * rect.height * 0.39;
        helpers.fillRect(ctx, { x: bx, y: by, width: rect.width * 0.12, height: rect.height * 0.06 }, "#1e293b", 0.8);
      }
      return true;
    },
    checkoutCounter: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#1e293b", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 }, "#334155", 1);
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.42, width: rect.width * 0.48, height: rect.height * 0.1 }, "#0f172a", 0.9);
      return true;
    },
    receiptPrinter: ({ ctx, rect, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#d1d5db", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.18, width: rect.width * 0.76, height: rect.height * 0.3 }, "#111827", 1);
      helpers.strokeRect(ctx, rect, "#f8fafc", 2);
      const pulse = 0.5 + 0.5 * Math.sin(time * 20);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.72, rect.height * 0.07, "#22c55e", 0.4 + pulse * 0.5);
      return true;
    },
    hangingReceipt: ({ ctx, rect, visual, helpers, time }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      const h = rect.height * (0.3 + open * 0.7);
      const sway = Math.sin(time * 5) * 3 * open;
      helpers.fillRect(ctx, { x: rect.x + sway, y: rect.y, width: rect.width, height: h }, "#f8fafc", visual.alpha == null ? 1 : visual.alpha);
      for (let i = 0; i < 7; i++) helpers.line(ctx, rect.x + 6 + sway, rect.y + 16 + i * h / 8, rect.x + rect.width - 6 + sway, rect.y + 16 + i * h / 8, "#0f172a", 1, 0.45);
      return true;
    },
    receiptPaperRoad: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const open = helpers.clamp01(visual.openAmount == null ? 1 : visual.openAmount);
      const w = rect.width * open;
      const rr = { x: rect.x, y: rect.y, width: w, height: rect.height };
      helpers.fillRect(ctx, rr, "#f8fafc", a);
      helpers.strokeRect(ctx, rr, "#cbd5e1", 1);
      const lines = Math.max(1, Math.floor(w / 44));
      for (let i = 0; i < lines; i++) {
        const x = rect.x + 14 + i * 42;
        helpers.line(ctx, x, rect.y + rect.height * 0.32, x + 21, rect.y + rect.height * 0.32, "#0f172a", 1, a * 0.35);
        helpers.line(ctx, x + 4, rect.y + rect.height * 0.68, x + 28, rect.y + rect.height * 0.68, "#0f172a", 1, a * 0.22);
      }
      if (visual.glowAlpha) helpers.fillRect(ctx, { x: rect.x, y: rect.y - 5, width: w, height: rect.height + 10 }, "#ffffff", visual.glowAlpha * 0.22);
      return true;
    },
    freezerDoorStreet: ({ ctx, rect, visual, helpers, time, flags }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, rect, "#0b1220", 1);
      const inset = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.08, width: rect.width * 0.76, height: rect.height * 0.84 };
      ctx.save();
      ctx.beginPath();
      ctx.rect(inset.x, inset.y, inset.width, inset.height);
      ctx.clip();
      helpers.fillRect(ctx, inset, "#020617", 1);
      const glow = open * (visual.glowAlpha || 0.2);
      helpers.fillRect(ctx, inset, "#dbeafe", glow * 0.22);
      const roadTop = inset.y + inset.height * 0.58;
      ctx.beginPath();
      ctx.moveTo(inset.x + inset.width * 0.45, roadTop);
      ctx.lineTo(inset.x + inset.width * 0.55, roadTop);
      ctx.lineTo(inset.x + inset.width * 0.86, inset.y + inset.height);
      ctx.lineTo(inset.x + inset.width * 0.14, inset.y + inset.height);
      ctx.closePath();
      ctx.fillStyle = "rgba(248,250,252," + (0.15 + open * 0.65) + ")";
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const p = helpers.clamp01(open * 1.4 - i * 0.15);
        const yy = roadTop + i * inset.height * 0.07;
        const lx = inset.x + inset.width * (0.32 - i * 0.025);
        helpers.line(ctx, lx, yy, lx, yy - inset.height * (0.22 - i * 0.025), "#64748b", 2, p);
        helpers.fillCircle(ctx, lx, yy - inset.height * (0.22 - i * 0.025), 5 + p * 9, "#fef3c7", p * 0.9);
      }
      ctx.restore();
      const doorW = rect.width * (0.76 - open * 0.46);
      helpers.fillRect(ctx, { x: inset.x, y: inset.y, width: doorW, height: inset.height }, "#dbeafe", 0.82 * (1 - open * 0.55));
      helpers.strokeRect(ctx, rect, "#94a3b8", 4);
      helpers.strokeRect(ctx, inset, "#e5e7eb", 3);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#64748b", 2, 0.8);
      return true;
    },
    freezerFrostLight: ({ ctx, rect, visual, helpers, time }) => {
      const flick = 0.35 + 0.65 * Math.max(0, Math.sin(time * 9) * Math.sin(time * 2.7));
      helpers.fillRect(ctx, rect, "#bfdbfe", (visual.alpha == null ? 1 : visual.alpha) * 0.08);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.18, rect.width * 0.36, "#fef3c7", (visual.glowAlpha || 0.4) * flick * 0.35);
      return true;
    },
    coolerForegroundEdges: ({ ctx, rect, helpers }) => {
      helpers.strokeRect(ctx, rect, "#e2e8f0", 2);
      helpers.line(ctx, rect.x + 12, rect.y + 12, rect.x + rect.width - 18, rect.y + rect.height - 18, "#ffffff", 2, 0.18);
      return true;
    },
    nightStreet: ({ ctx, rect, visual, helpers, time, flags }) => {
      helpers.fillRect(ctx, rect, "#030712", 1);
      const horizon = rect.y + rect.height * 0.58;
      helpers.fillRect(ctx, { x: rect.x, y: horizon, width: rect.width, height: rect.height - horizon + rect.y }, "#0b1220", 1);
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.46, horizon);
      ctx.lineTo(rect.x + rect.width * 0.54, horizon);
      ctx.lineTo(rect.x + rect.width * 0.82, rect.y + rect.height);
      ctx.lineTo(rect.x + rect.width * 0.18, rect.y + rect.height);
      ctx.closePath();
      ctx.fillStyle = "#111827";
      ctx.fill();
      const firstSeq = helpers.progress(flags, time, "street_lights_start", 3.4, 0);
      const secondSeq = helpers.progress(flags, time, "street_lights_continue", 3.2, 0);
      const seq = Math.max(firstSeq, secondSeq);
      const glowBoost = visual && visual.glowAlpha ? visual.glowAlpha : 0.6;
      for (let i = 0; i < 9; i++) {
        const yy = horizon + 24 + i * 24;
        const side = i % 2 === 0 ? -1 : 1;
        const x = rect.x + rect.width * 0.5 + side * (80 + i * 36);
        const lampH = 118 - i * 8;
        const on = helpers.clamp01(seq * 1.7 - i * 0.16);
        helpers.line(ctx, x, yy, x, yy - lampH, "#475569", 3, 0.9);
        helpers.line(ctx, x, yy - lampH, x + side * 28, yy - lampH - 6, "#475569", 2, 0.9);
        helpers.fillCircle(ctx, x + side * 30, yy - lampH - 6, 9 + on * 24, "#fef3c7", on * 0.45 * glowBoost);
        helpers.fillCircle(ctx, x + side * 30, yy - lampH - 6, 5, "#fde68a", on);
      }
      helpers.line(ctx, rect.x + rect.width * 0.5, horizon, rect.x + rect.width * 0.5, rect.y + rect.height, "#f8fafc", 2, 0.22 + secondSeq * 0.18);
      return true;
    },
    nearStreetLamp: ({ ctx, rect, visual, helpers, time, flags }) => {
      const on = helpers.clamp01(helpers.progress(flags, time, "street_lights_start", 0.8, 0.15) + helpers.progress(flags, time, "street_lights_continue", 0.7, 0) + (visual.glowAlpha || 0) * 0.2);
      helpers.line(ctx, rect.x + rect.width * 0.48, rect.y + rect.height, rect.x + rect.width * 0.48, rect.y + rect.height * 0.18, "#475569", 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.48, rect.y + rect.height * 0.18, rect.x + rect.width * 0.88, rect.y + rect.height * 0.12, "#64748b", 4, 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.9, rect.y + rect.height * 0.12, rect.width * 0.18, "#fef3c7", on * 0.9);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.9, rect.y + rect.height * 0.12, rect.width * 0.42, "#fef3c7", on * 0.22);
      return true;
    },
    shopShadowFrame: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", 0.38);
      helpers.strokeRect(ctx, rect, "#1e293b", 3);
      helpers.line(ctx, rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + rect.height, "#e5e7eb", 2, 0.18);
      return true;
    }
  },
  drawEntity(context) { return false; }
};
export default dreamCanvasExtension;
