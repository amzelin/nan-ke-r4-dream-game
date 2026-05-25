export const dreamCanvasExtension = {
  id: "r4-detemplate-plus-post-office-drawers-extension",
  visualDrawers: {
    postOfficeWall: ({ ctx, rect, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#0b1423", 1);
      const bandH = rect.height * 0.18;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height - bandH, width: rect.width, height: bandH }, "#162235", 1);
      for (let i = 0; i < 8; i++) {
        const yy = rect.y + 26 + i * 34;
        helpers.line(ctx, rect.x + 40, yy, rect.x + rect.width - 40, yy, "#0f1a2b", 1, 0.35);
      }
      const pulse = 0.08 + 0.04 * Math.sin(time * 0.7);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.84, height: rect.height * 0.08 }, "#21324a", pulse);
      return true;
    },
    counterBlock: ({ ctx, rect, visual, helpers }) => {
      const t = visual.morphToTable || 0;
      const baseR = Math.round(79 + (126 - 79) * t);
      const baseG = Math.round(59 + (92 - 59) * t);
      const baseB = Math.round(47 + (63 - 47) * t);
      const topR = Math.round(117 + (161 - 117) * t);
      const topG = Math.round(86 + (121 - 86) * t);
      const topB = Math.round(63 + (82 - 63) * t);
      const base = `rgb(${baseR},${baseG},${baseB})`;
      const top = `rgb(${topR},${topG},${topB})`;
      helpers.fillRect(ctx, rect, base, 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 }, top, 1);
      for (let i = 0; i < 9; i++) {
        const xx = rect.x + (i + 1) * rect.width / 10;
        helpers.line(ctx, xx, rect.y + rect.height * 0.18, xx, rect.y + rect.height, t > 0.5 ? "#5e432f" : "#3c2c23", 2, 0.45);
      }
      return true;
    },
    drawerWall: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#5c4637", 1);
      const cols = 6;
      const rows = 4;
      const gap = 10;
      const cellW = (rect.width - gap * (cols + 1)) / cols;
      const cellH = (rect.height - gap * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = rect.x + gap + c * (cellW + gap);
          const y = rect.y + gap + r * (cellH + gap);
          helpers.fillRect(ctx, { x, y, width: cellW, height: cellH }, "#7b6048", 1);
          helpers.strokeRect(ctx, { x, y, width: cellW, height: cellH }, "#3a2a1f", 2);
          helpers.fillRect(ctx, { x: x + cellW * 0.1, y: y + cellH * 0.62, width: cellW * 0.42, height: cellH * 0.14 }, "#d6cfb0", 0.85);
          helpers.fillCircle(ctx, x + cellW * 0.84, y + cellH * 0.52, Math.min(cellW, cellH) * 0.06, "#cba96b", 0.95);
        }
      }
      return true;
    },
    drawerPullRope: ({ ctx, rect, visual, helpers, time }) => {
      const warm = visual.warmAlpha || 0;
      const taut = visual.taut || 0;
      const cx = rect.x + rect.width * 0.5;
      const topY = rect.y;
      const bottomY = rect.y + rect.height * 0.84;
      const sway = (1 - taut) * rect.width * 0.18 * Math.sin(time * 1.1);
      const knotY = rect.y + rect.height * 0.2;
      helpers.line(ctx, cx, topY, cx + sway * 0.3, knotY, "#b6926a", 3, 0.95);
      helpers.line(ctx, cx + sway * 0.3, knotY, cx + sway, bottomY, "#d4b089", 3, 0.98);
      helpers.fillCircle(ctx, cx + sway * 0.3, knotY, rect.width * 0.14, "#c7a277", 0.95);
      helpers.fillCircle(ctx, cx + sway, bottomY, rect.width * 0.24, "#b98f62", 0.98);
      helpers.fillCircle(ctx, cx + sway, bottomY, rect.width * 0.42, "#f5b34e", warm * (0.22 + 0.05 * Math.sin(time * 2.2)));
      return true;
    },
    magicDrawerStreet: ({ ctx, rect, visual, helpers, time }) => {
      const open = visual.openAmount || 0;
      const glow = visual.glowAlpha || 0;
      const depth = visual.streetDepth || 0;
      const off = visual.lampOffProgress || 0;
      const win = visual.windowGlow || 0;
      const reachGlow = visual.reachGlow || 0;
      helpers.fillRect(ctx, rect, "#6f5441", 1);
      helpers.strokeRect(ctx, rect, "#2e221a", 2);
      const lip = rect.width * 0.04;
      const inner = {
        x: rect.x + lip + open * rect.width * 0.12,
        y: rect.y + rect.height * 0.12,
        width: rect.width * (0.78 - open * 0.12),
        height: rect.height * 0.76
      };
      helpers.fillRect(ctx, inner, "#05070d", 1);
      if (open > 0.02) {
        const streetLeft = inner.x + inner.width * 0.18;
        const streetRight = inner.x + inner.width * 0.82;
        const streetTop = inner.y + inner.height * 0.08;
        const streetBottom = inner.y + inner.height * 0.94;
        ctx.save();
        ctx.beginPath();
        ctx.rect(inner.x, inner.y, inner.width, inner.height);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(streetLeft, streetBottom);
        ctx.lineTo((streetLeft + streetRight) * 0.5 - inner.width * 0.05, streetTop);
        ctx.lineTo((streetLeft + streetRight) * 0.5 + inner.width * 0.05, streetTop);
        ctx.lineTo(streetRight, streetBottom);
        ctx.closePath();
        ctx.fillStyle = "#141821";
        ctx.globalAlpha = 0.98;
        ctx.fill();
        const drift = Math.sin(time * 0.8) * inner.width * 0.01 * depth;
        for (let i = 0; i < 4; i++) {
          const p = i / 3;
          const y = streetBottom - (streetBottom - streetTop) * (0.18 + p * 0.58);
          const lx = streetLeft + (streetRight - streetLeft) * (0.22 + p * 0.12) + drift * (1 - p);
          const rx = streetRight - (streetRight - streetLeft) * (0.22 + p * 0.12) + drift * (1 - p);
          const lampAlpha = 1 - helpers.clamp01((off - i * 0.24) / 0.24);
          helpers.line(ctx, lx, y, lx, y - inner.height * 0.17 * (1 - p * 0.1), "#4f5b67", 1.2, 0.9);
          helpers.line(ctx, rx, y, rx, y - inner.height * 0.17 * (1 - p * 0.1), "#4f5b67", 1.2, 0.9);
          helpers.fillCircle(ctx, lx, y - inner.height * 0.17 * (1 - p * 0.1), inner.height * 0.026, "#ffd785", lampAlpha * 0.95);
          helpers.fillCircle(ctx, rx, y - inner.height * 0.17 * (1 - p * 0.1), inner.height * 0.026, "#ffd785", lampAlpha * 0.95);
          helpers.fillCircle(ctx, lx, y - inner.height * 0.17 * (1 - p * 0.1), inner.height * 0.055, "#ffd785", lampAlpha * 0.18);
          helpers.fillCircle(ctx, rx, y - inner.height * 0.17 * (1 - p * 0.1), inner.height * 0.055, "#ffd785", lampAlpha * 0.18);
        }
        const boxW = inner.width * 0.09;
        const boxH = inner.height * 0.12;
        const boxX = streetLeft + inner.width * 0.06;
        const boxY = streetBottom - inner.height * 0.19;
        helpers.fillRect(ctx, { x: boxX, y: boxY, width: boxW, height: boxH }, "#8a2f2f", 1);
        helpers.fillRect(ctx, { x: boxX + boxW * 0.18, y: boxY + boxH * 0.2, width: boxW * 0.64, height: boxH * 0.15 }, "#c7b89a", 0.8);
        const winW = inner.width * 0.18;
        const winH = inner.height * 0.18;
        const winX = inner.x + inner.width * 0.62;
        const winY = inner.y + inner.height * 0.1;
        helpers.fillRect(ctx, { x: winX, y: winY, width: winW, height: winH }, "#2d241a", 1);
        helpers.fillRect(ctx, { x: winX + 2, y: winY + 2, width: winW - 4, height: winH - 4 }, "#f2d38c", win);
        helpers.fillRect(ctx, { x: winX + winW * 0.48, y: winY + 2, width: 2, height: winH - 4 }, "#6d5841", 0.8);
        helpers.fillRect(ctx, { x: winX + 2, y: winY + winH * 0.48, width: winW - 4, height: 2 }, "#6d5841", 0.8);
        const handReachX = inner.x + inner.width * 0.08;
        helpers.fillRect(ctx, { x: handReachX, y: inner.y + inner.height * 0.18, width: inner.width * 0.08, height: inner.height * 0.58 }, "#f0c6a2", reachGlow * 0.45);
        ctx.restore();
      }
      const warm = 0.18 + glow * 0.6 + Math.sin(time * 2.6) * 0.05;
      helpers.fillRect(ctx, { x: rect.x - 2, y: rect.y - 2, width: rect.width + 4, height: rect.height + 4 }, "#f59e0b", Math.max(0, warm * 0.22));
      return true;
    },
    counterTopEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#8a684a", 1);
      helpers.line(ctx, rect.x, rect.y + rect.height - 3, rect.x + rect.width, rect.y + rect.height - 3, "#2f241c", 3, 0.8);
      return true;
    },
    namePlaqueSelf: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#e8deba", 0.95);
      helpers.strokeRect(ctx, rect, "#6c5d43", 1);
      const x = rect.x;
      const y = rect.y;
      const w = rect.width;
      const h = rect.height;
      const c = "#5a4c3d";
      helpers.line(ctx, x + w * 0.08, y + h * 0.75, x + w * 0.16, y + h * 0.25, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.16, y + h * 0.25, x + w * 0.24, y + h * 0.75, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.12, y + h * 0.52, x + w * 0.2, y + h * 0.52, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.3, y + h * 0.28, x + w * 0.3, y + h * 0.76, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.3, y + h * 0.28, x + w * 0.38, y + h * 0.28, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.3, y + h * 0.52, x + w * 0.37, y + h * 0.52, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.44, y + h * 0.28, x + w * 0.44, y + h * 0.76, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.44, y + h * 0.28, x + w * 0.52, y + h * 0.28, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.44, y + h * 0.52, x + w * 0.5, y + h * 0.52, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.58, y + h * 0.28, x + w * 0.58, y + h * 0.76, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.58, y + h * 0.28, x + w * 0.68, y + h * 0.28, c, 1.2, 1);
      helpers.line(ctx, x + w * 0.68, y + h * 0.28, x + w * 0.68, y + h * 0.76, c, 1.2, 1);
      return true;
    },
    kitchenRoom: ({ ctx, rect, visual, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#2b241f", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.7 }, "#3a3027", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.7, width: rect.width, height: rect.height * 0.3 }, "#564335", 1);
      for (let i = 0; i < 7; i++) {
        const xx = rect.x + rect.width * (0.08 + i * 0.12);
        helpers.line(ctx, xx, rect.y + rect.height * 0.72, xx, rect.y + rect.height, "#6a5441", 2, 0.35);
      }
      const wx = rect.x + rect.width * 0.74;
      const wy = rect.y + rect.height * 0.15;
      const ww = rect.width * 0.14;
      const wh = rect.height * 0.24;
      helpers.fillRect(ctx, { x: wx, y: wy, width: ww, height: wh }, "#2c241e", 1);
      const pulse = 0.9 + Math.sin(time * 1.2) * 0.05;
      helpers.fillRect(ctx, { x: wx + 3, y: wy + 3, width: ww - 6, height: wh - 6 }, "#f0d197", (visual.windowGlow || 1) * pulse);
      helpers.fillRect(ctx, { x: wx + ww * 0.48, y: wy + 3, width: 3, height: wh - 6 }, "#6d5a46", 0.9);
      helpers.fillRect(ctx, { x: wx + 3, y: wy + wh * 0.48, width: ww - 6, height: 3 }, "#6d5a46", 0.9);
      return true;
    },
    kitchenTable: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#7e5c3f", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.16 }, "#a17952", 1);
      for (let i = 0; i < 6; i++) {
        const yy = rect.y + rect.height * (0.22 + i * 0.12);
        helpers.line(ctx, rect.x + 18, yy, rect.x + rect.width - 18, yy, "#6a4d35", 2, 0.28);
      }
      return true;
    },
    blankLetter: ({ ctx, rect, visual, helpers, time }) => {
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, rect, "#f1e6cb", visual.alpha == null ? 1 : visual.alpha);
      helpers.strokeRect(ctx, rect, "#9d8c6c", 2);
      helpers.line(ctx, rect.x, rect.y, rect.x + rect.width, rect.y + rect.height, "#c9b99b", 1, 0.45);
      helpers.line(ctx, rect.x + rect.width, rect.y, rect.x, rect.y + rect.height, "#c9b99b", 1, 0.25);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.52, y: rect.y + rect.height * 0.18, width: rect.width * 0.3, height: rect.height * 0.08 }, "#b1a18a", visual.addressFade || 0);
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.6);
      helpers.fillRect(ctx, { x: rect.x - 3, y: rect.y - 3, width: rect.width + 6, height: rect.height + 6 }, "#f6dda2", glow * (0.55 + 0.2 * pulse));
      return true;
    },
    kitchenWindowGlow: ({ ctx, rect, visual, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#2d241d", 1);
      helpers.fillRect(ctx, { x: rect.x + 3, y: rect.y + 3, width: rect.width - 6, height: rect.height - 6 }, "#f5d58b", (visual.windowGlow || 1) * (0.92 + Math.sin(time * 1.1) * 0.04));
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.48, y: rect.y + 3, width: 3, height: rect.height - 6 }, "#6d5945", 0.8);
      helpers.fillRect(ctx, { x: rect.x + 3, y: rect.y + rect.height * 0.48, width: rect.width - 6, height: 3 }, "#6d5945", 0.8);
      return true;
    },
    tableEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#9d7450", 1);
      helpers.line(ctx, rect.x, rect.y + rect.height - 3, rect.x + rect.width, rect.y + rect.height - 3, "#4a3424", 3, 0.8);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
