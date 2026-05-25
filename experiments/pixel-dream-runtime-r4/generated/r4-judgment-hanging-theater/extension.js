export const dreamCanvasExtension = {
  id: "r4-judgment-hanging-theater-extension",
  visualDrawers: {
    seatWaveField: ({ ctx, rect, visual, time, helpers }) => {
      const density = Math.max(6, Math.floor(visual.density || 10));
      const swayBase = Math.sin(time * 0.7) * 0.5 + 0.5;
      for (let i = 0; i < density; i += 1) {
        const w = rect.width / density;
        const x = rect.x + i * w;
        const t = density <= 1 ? 0 : i / (density - 1);
        const h = rect.height * (0.55 + 0.35 * (1 - t * 0.7));
        const y = rect.y + rect.height - h;
        const fall = (visual.openAmount || 0) * (0.15 + t * 0.55) + (visual.driftX || 0) * 0.08 * swayBase;
        const backW = w * 0.55;
        const baseH = h * 0.16;
        ctx.save();
        ctx.translate(x + backW * 0.5, y + h * 0.72);
        ctx.transform(1, 0, -fall * 0.9, 1, 0, 0);
        helpers.fillRect(ctx, { x: -backW * 0.5, y: -h * 0.72, width: backW, height: h * 0.72 }, "#342a29", 0.92);
        helpers.strokeRect(ctx, { x: -backW * 0.5, y: -h * 0.72, width: backW, height: h * 0.72 }, "#6d5b54", 1);
        helpers.fillRect(ctx, { x: -backW * 0.35, y: 0, width: backW * 0.18, height: h * 0.28 }, "#2a2220", 0.95);
        helpers.fillRect(ctx, { x: backW * 0.17, y: 0, width: backW * 0.18, height: h * 0.28 }, "#2a2220", 0.95);
        helpers.fillRect(ctx, { x: -backW * 0.55, y: h * 0.18, width: backW * 1.1, height: baseH }, "#251d1c", 0.9);
        ctx.restore();
      }
      return true;
    },
    stagePlatform: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#3a2f2a", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 }, "#5e4c43", 0.9);
      for (let i = 1; i < 10; i += 1) {
        const x = rect.x + (rect.width / 10) * i;
        helpers.line(ctx, x, rect.y + 4, x, rect.y + rect.height - 2, "#2c2420", 1, 0.5);
      }
      return true;
    },
    birdcageWithKey: ({ ctx, rect, visual, time, flags, helpers }) => {
      const cageColor = "#8f6f43";
      const dark = "#4f3b23";
      const topY = rect.y + rect.height * 0.08;
      const bodyY = rect.y + rect.height * 0.18;
      const bodyH = rect.height * 0.72;
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, topY, cageColor, 3, 0.9);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, topY, rect.width * 0.12, cageColor, 0.25);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.18, y: bodyY, width: rect.width * 0.64, height: bodyH }, cageColor, 3);
      for (let i = 0; i < 6; i += 1) {
        const px = rect.x + rect.width * (0.22 + i * 0.12);
        helpers.line(ctx, px, bodyY, px, bodyY + bodyH, cageColor, 2, 0.85);
      }
      helpers.line(ctx, rect.x + rect.width * 0.18, bodyY, rect.x + rect.width * 0.82, bodyY, cageColor, 3, 0.95);
      helpers.line(ctx, rect.x + rect.width * 0.18, bodyY + bodyH, rect.x + rect.width * 0.82, bodyY + bodyH, cageColor, 3, 0.95);
      const stopped = !!flags.cage_approached;
      const swing = stopped ? 0 : Math.sin(time * 1.2) * (visual.driftX || 1) * rect.width * 0.12;
      const keyTopX = rect.x + rect.width * 0.5;
      const keyTopY = bodyY + rect.height * 0.08;
      const keyY = bodyY + rect.height * 0.26;
      helpers.line(ctx, keyTopX, keyTopY, keyTopX + swing, keyY, "#7a5a2f", 2, 0.9);
      const keyX = keyTopX + swing;
      helpers.fillCircle(ctx, keyX, keyY, rect.width * 0.045, "#c18a35", 0.95);
      helpers.line(ctx, keyX, keyY + rect.height * 0.02, keyX, keyY + rect.height * 0.11, "#c18a35", 4, 0.95);
      helpers.line(ctx, keyX, keyY + rect.height * 0.08, keyX + rect.width * 0.045, keyY + rect.height * 0.08, "#c18a35", 3, 0.95);
      helpers.line(ctx, keyX, keyY + rect.height * 0.1, keyX + rect.width * 0.03, keyY + rect.height * 0.1, "#c18a35", 3, 0.95);
      helpers.fillCircle(ctx, keyX, keyY, rect.width * 0.09, "#d9a441", visual.glowAlpha || 0.18);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.28, y: bodyY + bodyH * 0.82, width: rect.width * 0.44, height: rect.height * 0.03 }, dark, 0.7);
      return true;
    },
    paperLantern: ({ ctx, rect, visual, time, flags, helpers }) => {
      const sway = flags.cage_approached ? 0.02 : Math.sin(time * 1.1 + (visual.driftX || 0) * 8) * 0.06;
      const cx = rect.x + rect.width * 0.5 + rect.width * sway;
      const top = rect.y;
      const body = { x: cx - rect.width * 0.42, y: rect.y + rect.height * 0.16, width: rect.width * 0.84, height: rect.height * 0.68 };
      helpers.line(ctx, rect.x + rect.width * 0.5, top - 10, cx, body.y, "#4b5563", 1, 0.7);
      helpers.fillCircle(ctx, cx, body.y + body.height * 0.5, rect.width * 0.52, "#efe2b8", 0.12 + (visual.glowAlpha || 0) * 0.4);
      helpers.fillRect(ctx, body, "#d8c7a2", 0.4 + (visual.glowAlpha || 0) * 0.35);
      helpers.strokeRect(ctx, body, "#8c785c", 1);
      for (let i = 1; i < 4; i += 1) {
        const y = body.y + (body.height / 4) * i;
        helpers.line(ctx, body.x + 2, y, body.x + body.width - 2, y, "#9d896a", 1, 0.6);
      }
      helpers.line(ctx, cx, body.y + body.height, cx, rect.y + rect.height, "#8c785c", 1, 0.7);
      helpers.fillRect(ctx, { x: cx - 2, y: rect.y + rect.height - 6, width: 4, height: 6 }, "#6b4d2a", 0.8);
      return true;
    },
    curtainAperture: ({ ctx, rect, visual, time, flags, helpers }) => {
      const reveal = visual.openAmount || 0;
      const slitH = rect.height * (0.04 + 0.22 * reveal);
      const slitY = rect.y + rect.height - slitH;
      helpers.fillRect(ctx, rect, "#4a0f16", 0.96);
      for (let i = 0; i < 8; i += 1) {
        const x = rect.x + (rect.width / 8) * i;
        helpers.line(ctx, x, rect.y, x + rect.width * 0.03, rect.y + rect.height, "#6a1822", 2, 0.35);
      }
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: slitY, width: rect.width * 0.76, height: slitH }, "#c8f0a8", 0.22 + glow * 0.45);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.2, y: slitY + slitH * 0.18, width: rect.width * 0.6, height: slitH * 0.64 }, "#f5f2c7", 0.15 + glow * 0.25);
      const pulse = flags.corridor_revealed ? Math.sin(time * 2.2) * 0.5 + 0.5 : 0.2;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.3, y: slitY + slitH * 0.25, width: rect.width * 0.4, height: slitH * 0.5 }, "#fff7cc", glow * 0.15 * pulse);
      return true;
    },
    corridorThreshold: ({ ctx, rect, visual, helpers }) => {
      const inset = rect.width * 0.08;
      const bandH = rect.height * (0.35 + (visual.openAmount || 0) * 0.25);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - bandH, width: rect.width, height: bandH }, "#b9ea95", 0.18 + (visual.glowAlpha || 0) * 0.35);
      helpers.fillRect(ctx, { x: rect.x + inset, y: rect.y + rect.height - bandH * 0.72, width: rect.width - inset * 2, height: bandH * 0.34 }, "#f5ffd8", 0.12 + (visual.glowAlpha || 0) * 0.45);
      return true;
    },
    curtainEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#5a111b", 0.96);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y, rect.x + rect.width * 0.6, rect.y + rect.height, "#7a1a26", 2, 0.5);
      return true;
    },
    valance: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#65131d", 0.98);
      for (let i = 0; i < 10; i += 1) {
        const x = rect.x + (rect.width / 10) * i;
        helpers.line(ctx, x, rect.y + rect.height * 0.15, x + rect.width * 0.03, rect.y + rect.height, "#7d1a27", 2, 0.5);
      }
      return true;
    },
    corridorFloor: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#2a252c", 1);
      for (let i = 0; i < 16; i += 1) {
        const x = rect.x + (rect.width / 16) * i;
        helpers.line(ctx, x, rect.y, x + rect.width * 0.01, rect.y + rect.height, "#403846", 1, 0.5);
      }
      const pulse = Math.sin(time * 1.8) * 0.5 + 0.5;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 }, "#d8f4b8", (visual.glowAlpha || 0.18) * (0.6 + pulse * 0.4));
      return true;
    },
    chairBackWall: ({ ctx, rect, visual, helpers }) => {
      const density = Math.max(5, Math.floor(visual.density || 8));
      const dir = visual.slant || 1;
      for (let i = 0; i < density; i += 1) {
        const h = rect.height * (0.62 + i / density * 0.28);
        const w = rect.width * 0.28;
        const x = dir < 0 ? rect.x + rect.width - w - (i / density) * rect.width * 0.55 : rect.x + (i / density) * rect.width * 0.55;
        const y = rect.y + rect.height - h;
        ctx.save();
        ctx.translate(x + w * 0.5, y + h * 0.6);
        ctx.transform(1, 0, dir * 0.18, 1, 0, 0);
        helpers.fillRect(ctx, { x: -w * 0.5, y: -h * 0.6, width: w, height: h * 0.6 }, "#31292d", 0.95);
        helpers.strokeRect(ctx, { x: -w * 0.5, y: -h * 0.6, width: w, height: h * 0.6 }, "#65575f", 1);
        helpers.fillRect(ctx, { x: -w * 0.18, y: 0, width: w * 0.12, height: h * 0.28 }, "#262126", 0.95);
        helpers.fillRect(ctx, { x: w * 0.06, y: 0, width: w * 0.12, height: h * 0.28 }, "#262126", 0.95);
        ctx.restore();
      }
      return true;
    },
    corridorDepthGlow: ({ ctx, rect, visual, time, helpers }) => {
      const pulse = Math.sin(time * 1.6 + (visual.driftY || 0) * 10) * 0.5 + 0.5;
      helpers.fillRect(ctx, rect, "#c9efaf", 0.08 + (visual.glowAlpha || 0.25) * 0.45);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.2, y: rect.y + rect.height * 0.12, width: rect.width * 0.6, height: rect.height * 0.76 }, "#f4ffd9", (visual.glowAlpha || 0.25) * 0.18 * pulse);
      return true;
    },
    rearVoid: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#090b10", 0.95);
      return true;
    },
    thresholdMemory: ({ ctx, rect, visual, time, helpers }) => {
      const pulse = Math.sin(time * 2) * 0.5 + 0.5;
      helpers.strokeRect(ctx, rect, "#bce69b", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.7, width: rect.width * 0.76, height: rect.height * 0.18 }, "#eff8c9", (visual.glowAlpha || 0.15) * pulse);
      return true;
    },
    endChairFace: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha || 0;
      const pulse = Math.sin(time * 1.4) * 0.5 + 0.5;
      const outer = { x: rect.x + rect.width * 0.16, y: rect.y + rect.height * 0.02, width: rect.width * 0.68, height: rect.height * 0.7 };
      const inner = { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.14, width: rect.width * 0.44, height: rect.height * 0.42 };
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.46, rect.width * 0.34, "#d6f3b4", glow * 0.18 + pulse * glow * 0.08);
      helpers.fillRect(ctx, outer, "#342d31", 0.98);
      helpers.strokeRect(ctx, outer, "#72636b", 2);
      helpers.fillRect(ctx, inner, "#2a2428", 0.96);
      helpers.strokeRect(ctx, inner, "#85747d", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.42, y: rect.y + rect.height * 0.72, width: rect.width * 0.06, height: rect.height * 0.18 }, "#262126", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.52, y: rect.y + rect.height * 0.72, width: rect.width * 0.06, height: rect.height * 0.18 }, "#262126", 0.95);
      return true;
    },
    endChairSeat: ({ ctx, rect, visual, helpers }) => {
      const open = visual.openAmount || 0;
      const lift = (1 - open) * rect.height * 0.72;
      const seat = { x: rect.x, y: rect.y - lift, width: rect.width, height: rect.height };
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.45, rect.width * 0.34, "#d2f1ae", (visual.glowAlpha || 0) * 0.16);
      helpers.fillRect(ctx, seat, "#463a3f", 0.98);
      helpers.strokeRect(ctx, seat, "#7d6d74", 2);
      helpers.fillRect(ctx, { x: seat.x + seat.width * 0.08, y: seat.y + seat.height * 0.16, width: seat.width * 0.84, height: seat.height * 0.22 }, "#8d7a69", 0.3 + (visual.glowAlpha || 0) * 0.18);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
