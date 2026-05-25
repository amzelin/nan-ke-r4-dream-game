export const dreamCanvasExtension = {
  id: 'r4-detemplate-post-office-drawers-extension',
  visualDrawers: {
    postOfficeInterior: ({ ctx, rect, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const wallH = h * 0.72;
      helpers.fillRect(ctx, { x, y, width: w, height: wallH }, '#0b1320', 1);
      helpers.fillRect(ctx, { x, y: y + wallH, width: w, height: h - wallH }, '#171f2b', 1);
      helpers.fillRect(ctx, { x, y: y + wallH - 6, width: w, height: 6 }, '#2b3546', 0.9);
      helpers.fillRect(ctx, { x: x + w * 0.12, y: y + h * 0.08, width: w * 0.76, height: h * 0.06 }, '#121b28', 1);
      helpers.fillCircle(ctx, x + w * 0.24, y + h * 0.11, 8, '#d7c9a3', 0.18);
      helpers.fillCircle(ctx, x + w * 0.5, y + h * 0.11, 8, '#d7c9a3', 0.14);
      helpers.fillCircle(ctx, x + w * 0.76, y + h * 0.11, 8, '#d7c9a3', 0.18);
      return true;
    },
    drawerWall: ({ ctx, rect, visual, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const a = visual.fadeAlpha == null ? 1 : visual.fadeAlpha;
      helpers.fillRect(ctx, rect, '#243243', a);
      const cols = 8;
      const rows = 4;
      const gapX = w * 0.014;
      const gapY = h * 0.045;
      const dw = (w - gapX * (cols + 1)) / cols;
      const dh = (h - gapY * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dx = x + gapX + c * (dw + gapX);
          const dy = y + gapY + r * (dh + gapY);
          const hole = c === 4 && r === 1;
          if (!hole) {
            helpers.fillRect(ctx, { x: dx, y: dy, width: dw, height: dh }, '#31455b', 0.95 * a);
            helpers.strokeRect(ctx, { x: dx, y: dy, width: dw, height: dh }, '#4c6177', 1);
            helpers.fillRect(ctx, { x: dx + dw * 0.12, y: dy + dh * 0.58, width: dw * 0.76, height: dh * 0.12 }, '#c6b895', 0.85 * a);
            helpers.fillCircle(ctx, dx + dw * 0.85, dy + dh * 0.52, Math.min(dw, dh) * 0.045, '#8d7650', 0.8 * a);
          }
        }
      }
      return true;
    },
    counterMorph: ({ ctx, rect, visual, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const m = visual.morphWood == null ? 0 : visual.morphWood;
      const red = 40 + Math.round(76 * m);
      const green = 38 + Math.round(48 * m);
      const blue = 44 + Math.round(16 * m);
      const face = 'rgb(' + red + ',' + green + ',' + blue + ')';
      helpers.fillRect(ctx, rect, face, 1);
      helpers.fillRect(ctx, { x, y, width: w, height: h * 0.14 }, m > 0.5 ? '#8c6a45' : '#516274', 1);
      for (let i = 1; i < 6; i++) {
        const lx = x + (w / 6) * i;
        helpers.line(ctx, lx, y + h * 0.16, lx, y + h, m > 0.5 ? '#6f5337' : '#394a5d', 2, 0.45);
      }
      if (m > 0) {
        for (let i = 0; i < 5; i++) {
          const yy = y + h * (0.24 + i * 0.12);
          helpers.line(ctx, x + w * 0.06, yy, x + w * 0.94, yy + ((i % 2) ? 3 : -3), '#b48a58', 1, 0.18 * m);
        }
      }
      helpers.strokeRect(ctx, rect, m > 0.5 ? '#a47b4a' : '#71859a', 2);
      return true;
    },
    heatedDrawer: ({ ctx, rect, visual, time, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const open = visual.openAmount == null ? 0 : visual.openAmount;
      const heat = visual.glowAlpha == null ? 0.15 : visual.glowAlpha;
      const lightPhase = visual.lightPhase == null ? 0 : visual.lightPhase;
      const reach = visual.reachAmount == null ? 0 : visual.reachAmount;
      const pulse = 0.72 + Math.sin(time * 2.6) * 0.08;
      const frontInset = w * 0.05;
      const frontShift = open * w * 0.18;
      helpers.fillRect(ctx, { x: x + frontInset, y: y + h * 0.12, width: w - frontInset * 2, height: h * 0.74 }, '#0b0f16', 0.9 * open);
      helpers.strokeRect(ctx, { x: x + frontInset, y: y + h * 0.12, width: w - frontInset * 2, height: h * 0.74 }, '#5b4d3f', open);
      helpers.fillRect(ctx, { x: x + frontShift, y, width: w, height: h }, '#385069', 1);
      helpers.strokeRect(ctx, { x: x + frontShift, y, width: w, height: h }, '#6e87a0', 2);
      helpers.fillRect(ctx, { x: x + frontShift + w * 0.11, y: y + h * 0.58, width: w * 0.58, height: h * 0.13 }, '#d2c39a', 0.95);
      helpers.fillCircle(ctx, x + frontShift + w * 0.82, y + h * 0.5, Math.min(w, h) * 0.055, '#b18855', 0.9);
      helpers.fillRect(ctx, { x: x + frontShift + 3, y: y + 3, width: w - 6, height: h - 6 }, '#f5b66b', heat * pulse * 0.22);
      ctx.save();
      ctx.globalAlpha = open;
      const ax = x + w * 0.08;
      const ay = y + h * 0.12;
      const aw = w * 0.84;
      const ah = h * 0.72;
      helpers.fillRect(ctx, { x: ax, y: ay, width: aw, height: ah }, '#04070d', 0.98);
      helpers.strokeRect(ctx, { x: ax, y: ay, width: aw, height: ah }, '#5b4d3f', 1);
      const roadTopW = aw * 0.18;
      const roadBotW = aw * 0.46;
      const roadTopX = ax + aw * 0.41;
      const roadBotX = ax + aw * 0.27;
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const yy = ay + ah * (0.16 + t * 0.76);
        const left = roadTopX + (roadBotX - roadTopX) * t;
        const width = roadTopW + (roadBotW - roadTopW) * t;
        helpers.fillRect(ctx, { x: left, y: yy, width: width, height: ah * 0.055 }, '#1b1e26', 1);
      }
      const mailboxY = ay + ah * 0.63;
      helpers.fillRect(ctx, { x: ax + aw * 0.18, y: mailboxY, width: aw * 0.06, height: ah * 0.18 }, '#7b2225', 1);
      helpers.fillRect(ctx, { x: ax + aw * 0.195, y: mailboxY - ah * 0.04, width: aw * 0.03, height: ah * 0.04 }, '#7b2225', 1);
      helpers.strokeRect(ctx, { x: ax + aw * 0.18, y: mailboxY, width: aw * 0.06, height: ah * 0.18 }, '#d9a3a6', 1);
      const lampTs = [0.14, 0.33, 0.55, 0.74];
      for (let i = 0; i < lampTs.length; i++) {
        const t = lampTs[i];
        const yy = ay + ah * (0.24 + t * 0.52);
        const poleX = ax + aw * (0.28 + t * 0.18);
        const vis = helpers.clamp01(1 - Math.max(0, lightPhase * 1.25 - i * 0.3));
        helpers.line(ctx, poleX, yy, poleX, yy - ah * (0.12 + (1 - t) * 0.12), '#6e7480', 1, 0.9);
        helpers.fillCircle(ctx, poleX, yy - ah * (0.13 + (1 - t) * 0.12), Math.max(1.5, aw * 0.012), '#ffe8a3', 0.18 + vis * 0.82);
        helpers.fillCircle(ctx, poleX, yy - ah * (0.13 + (1 - t) * 0.12), Math.max(3, aw * 0.028), '#ffd775', vis * 0.18);
      }
      const winW = aw * 0.095;
      const winH = ah * 0.17;
      const winX = ax + aw * 0.69;
      const winY = ay + ah * 0.2;
      helpers.fillRect(ctx, { x: winX, y: winY, width: winW, height: winH }, '#2d2017', 1);
      helpers.fillRect(ctx, { x: winX + 2, y: winY + 2, width: winW - 4, height: winH - 4 }, '#f1cb7a', 0.92);
      helpers.line(ctx, winX + winW * 0.5, winY + 1, winX + winW * 0.5, winY + winH - 1, '#8a5e39', 1, 0.9);
      helpers.line(ctx, winX + 1, winY + winH * 0.5, winX + winW - 1, winY + winH * 0.5, '#8a5e39', 1, 0.9);
      if (reach > 0) {
        const handX = ax + aw * (0.08 + reach * 0.28);
        const handY = ay + ah * (0.24 + reach * 0.18);
        helpers.fillRect(ctx, { x: handX, y: handY, width: aw * 0.16, height: ah * 0.08 }, '#d4ae94', 0.55 * reach);
      }
      ctx.restore();
      return true;
    },
    hangingNamePull: ({ ctx, rect, visual, time, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const tension = visual.tension == null ? 0 : visual.tension;
      const glow = visual.labelGlow == null ? 0.18 : visual.labelGlow;
      const street = visual.streetAmount == null ? 0 : visual.streetAmount;
      const reach = visual.reachAmount == null ? 0 : visual.reachAmount;
      const cx = x + w * 0.5;
      const topY = y + h * 0.04;
      const tagTop = y + h * (0.36 - tension * 0.05);
      const tagW = w * (0.48 - street * 0.08);
      const tagH = h * (0.22 - street * 0.06);
      const pulse = 0.82 + Math.sin(time * 2.4) * 0.06;
      helpers.line(ctx, cx, topY, cx, tagTop, '#8d7650', 3, 0.9);
      helpers.line(ctx, cx - w * 0.08, topY + h * 0.02, cx + w * 0.08, topY + h * 0.02, '#6e87a0', 2, 0.8);
      const streetLen = h * (0.2 + street * 0.34);
      const streetTop = tagTop + tagH;
      if (street > 0) {
        const roadWTop = w * 0.12;
        const roadWBot = w * 0.24;
        for (let i = 0; i < 7; i++) {
          const t = i / 6;
          const yy = streetTop + t * streetLen;
          const rw = roadWTop + (roadWBot - roadWTop) * t;
          helpers.fillRect(ctx, { x: cx - rw * 0.5, y: yy, width: rw, height: h * 0.018 }, '#171b24', 0.95);
        }
        const lampCount = 4;
        for (let i = 0; i < lampCount; i++) {
          const t = i / (lampCount - 1);
          const ly = streetTop + streetLen * (0.12 + t * 0.68);
          const vis = helpers.clamp01(1 - Math.max(0, reach * 1.15 - i * 0.28));
          helpers.line(ctx, cx - w * 0.12 + t * w * 0.08, ly, cx - w * 0.12 + t * w * 0.08, ly - h * 0.075, '#69727f', 1, 0.9);
          helpers.fillCircle(ctx, cx - w * 0.12 + t * w * 0.08, ly - h * 0.08, Math.max(1.5, w * 0.02), '#ffe8a3', 0.14 + vis * 0.8);
        }
        helpers.fillRect(ctx, { x: cx + w * 0.08, y: streetTop + streetLen * 0.42, width: w * 0.055, height: h * 0.09 }, '#7b2225', 1);
        helpers.strokeRect(ctx, { x: cx + w * 0.08, y: streetTop + streetLen * 0.42, width: w * 0.055, height: h * 0.09 }, '#d9a3a6', 1);
        helpers.fillRect(ctx, { x: cx - w * 0.04, y: streetTop + h * 0.03, width: w * 0.08, height: h * 0.12 }, '#2d2017', 1 * street);
        helpers.fillRect(ctx, { x: cx - w * 0.04 + 2, y: streetTop + h * 0.03 + 2, width: w * 0.08 - 4, height: h * 0.12 - 4 }, '#f1cb7a', 0.85 * street);
      }
      helpers.fillRect(ctx, { x: cx - tagW * 0.5, y: tagTop, width: tagW, height: tagH }, '#d2c39a', 1);
      helpers.strokeRect(ctx, { x: cx - tagW * 0.5, y: tagTop, width: tagW, height: tagH }, '#8d7650', 1);
      helpers.fillRect(ctx, { x: cx - tagW * 0.5 + 2, y: tagTop + 2, width: tagW - 4, height: tagH - 4 }, '#f5b66b', glow * pulse * 0.24);
      helpers.line(ctx, cx - tagW * 0.28, tagTop + tagH * 0.58, cx + tagW * 0.28, tagTop + tagH * 0.58, '#8d7650', 1, 0.7);
      if (reach > 0) {
        const handY = streetTop + streetLen * (0.68 + reach * 0.12);
        helpers.fillRect(ctx, { x: cx - w * 0.18, y: handY, width: w * 0.18, height: h * 0.06 }, '#d4ae94', 0.52 * reach);
      }
      return true;
    },
    kitchenInterior: ({ ctx, rect, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const wallH = h * 0.74;
      helpers.fillRect(ctx, { x, y, width: w, height: wallH }, '#202733', 1);
      helpers.fillRect(ctx, { x, y: y + wallH, width: w, height: h - wallH }, '#2d313a', 1);
      helpers.fillRect(ctx, { x: x + w * 0.08, y: y + h * 0.2, width: w * 0.2, height: h * 0.22 }, '#313745', 0.9);
      helpers.fillRect(ctx, { x: x + w * 0.08, y: y + h * 0.42, width: w * 0.18, height: h * 0.18 }, '#262c36', 0.95);
      helpers.fillRect(ctx, { x: x + w * 0.32, y: y + h * 0.18, width: w * 0.14, height: h * 0.26 }, '#2a303a', 0.85);
      helpers.fillRect(ctx, { x: x + w * 0.52, y: y + h * 0.16, width: w * 0.2, height: h * 0.12 }, '#2a303a', 0.72);
      return true;
    },
    litKitchenWindow: ({ ctx, rect, time, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const flicker = 0.86 + Math.sin(time * 1.8) * 0.04;
      helpers.fillRect(ctx, rect, '#2d2017', 1);
      helpers.fillRect(ctx, { x: x + 6, y: y + 6, width: w - 12, height: h - 12 }, '#f0c776', flicker);
      helpers.line(ctx, x + w * 0.5, y + 4, x + w * 0.5, y + h - 4, '#7e5533', 3, 1);
      helpers.line(ctx, x + 4, y + h * 0.5, x + w - 4, y + h * 0.5, '#7e5533', 3, 1);
      helpers.strokeRect(ctx, rect, '#9b6c42', 4);
      return true;
    },
    kitchenTable: ({ ctx, rect, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      helpers.fillRect(ctx, rect, '#7d5b39', 1);
      helpers.fillRect(ctx, { x, y, width: w, height: h * 0.16 }, '#9d764b', 1);
      for (let i = 0; i < 6; i++) {
        const yy = y + h * (0.18 + i * 0.11);
        helpers.line(ctx, x + w * 0.04, yy, x + w * 0.96, yy + ((i % 2) ? 4 : -3), '#b58a5a', 1, 0.24);
      }
      helpers.strokeRect(ctx, rect, '#5f4329', 2);
      return true;
    },
    addresslessLetter: ({ ctx, rect, visual, time, flags, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const glow = visual.glowAlpha == null ? 0.06 : visual.glowAlpha;
      const touched = flags && flags.letter_touched ? 1 : 0;
      const openAmount = visual.openAmount == null ? 0 : visual.openAmount;
      helpers.fillRect(ctx, { x: x + 2, y: y + 2, width: w, height: h }, '#000000', 0.16);
      helpers.fillRect(ctx, rect, '#efe6cf', 1);
      helpers.strokeRect(ctx, rect, '#b8a98a', 1);
      helpers.line(ctx, x + 2, y + 2, x + w * 0.5, y + h * (0.56 + openAmount * 0.06), '#d1c3a4', 1, 1);
      helpers.line(ctx, x + w - 2, y + 2, x + w * 0.5, y + h * (0.56 + openAmount * 0.06), '#d1c3a4', 1, 1);
      helpers.fillRect(ctx, { x: x + w * 0.18, y: y + h * 0.2, width: w * 0.36, height: h * 0.07 }, '#d7c9a6', 0.18 * (1 - touched));
      helpers.fillRect(ctx, { x: x + 3, y: y + 3, width: w - 6, height: h - 6 }, '#f6d88e', glow * (0.85 + Math.sin(time * 2.2) * 0.08));
      return true;
    }
  },
  drawEntity() {
    return false;
  }
};
export default dreamCanvasExtension;
