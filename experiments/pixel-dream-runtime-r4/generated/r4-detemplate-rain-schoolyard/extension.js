export const dreamCanvasExtension = {
  id: 'r4-detemplate-rain-schoolyard-extension',
  visualDrawers: {
    schoolWallCrackRain: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, '#334155', visual.alpha ?? 1);
      const bandH = rect.height * 0.18;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: bandH }, '#475569', 0.55);
      const winW = rect.width / 10;
      for (let i = 0; i < 7; i += 1) {
        const wx = rect.x + rect.width * 0.12 + i * winW * 1.1;
        const wy = rect.y + rect.height * 0.2 + (i % 2) * 10;
        helpers.fillRect(ctx, { x: wx, y: wy, width: winW * 0.62, height: rect.height * 0.18 }, '#1e293b', 0.72);
      }
      const crackSets = [
        [0.22, 0.1, 0.18, 0.24, 0.2, 0.42],
        [0.54, 0.06, 0.5, 0.22, 0.56, 0.38],
        [0.76, 0.12, 0.8, 0.26, 0.74, 0.44]
      ];
      for (let i = 0; i < crackSets.length; i += 1) {
        const c = crackSets[i];
        helpers.line(ctx, rect.x + rect.width * c[0], rect.y + rect.height * c[1], rect.x + rect.width * c[2], rect.y + rect.height * c[3], '#111827', 2, 0.8);
        helpers.line(ctx, rect.x + rect.width * c[2], rect.y + rect.height * c[3], rect.x + rect.width * c[4], rect.y + rect.height * c[5], '#111827', 2, 0.8);
        const startX = rect.x + rect.width * c[2];
        const startY = rect.y + rect.height * c[3];
        for (let s = 0; s < 12; s += 1) {
          const offset = ((time * 80) + s * 11) % (visual.length || 26);
          const x1 = startX + s * 4;
          const y1 = startY + offset;
          const x2 = x1 + (visual.slant || 20) * 0.35;
          const y2 = y1 + (visual.length || 26) * 0.72;
          helpers.line(ctx, x1, y1, x2, y2, '#c7e7ff', 1, 0.38);
        }
      }
      return true;
    },
    schoolGatePost: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, '#374151', visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y, width: rect.width * 0.18, height: rect.height }, '#6b7280', 0.32);
      helpers.strokeRect(ctx, rect, '#94a3b8', 2);
      return true;
    },
    bulletinBoard: ({ ctx, rect, visual, time, flags, helpers }) => {
      const awaken = helpers.clamp01((visual.openAmount || 0) + (flags.board_awake ? 0.2 : 0));
      helpers.fillRect(ctx, rect, '#4b5563', visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: rect.height - 16 }, '#8b6b52', 0.9);
      const paperW = rect.width * 0.23;
      const paperH = rect.height * 0.54;
      const topY = rect.y + rect.height * 0.18;
      for (let i = 0; i < 4; i += 1) {
        const px = rect.x + rect.width * 0.08 + i * rect.width * 0.215;
        const py = topY + (i % 2) * 6;
        let w = paperW;
        let h = paperH;
        let shiftY = 0;
        let alpha = 0.88;
        if (i === 1) {
          const pulse = helpers.yoyo((time * 0.32) % 1);
          const bulge = awaken * 10 + pulse * (flags.board_awake ? 4 : 1.5);
          h += bulge;
          shiftY -= bulge * 0.35;
          alpha = 0.96;
        }
        helpers.fillRect(ctx, { x: px, y: py + shiftY, width: w, height: h }, '#f3efe4', alpha);
        helpers.strokeRect(ctx, { x: px, y: py + shiftY, width: w, height: h }, '#d6d3d1', 1);
        helpers.line(ctx, px + 10, py + 18 + shiftY, px + w - 10, py + 18 + shiftY, '#cbd5e1', 1, 0.5);
        helpers.line(ctx, px + 10, py + 34 + shiftY, px + w - 18, py + 34 + shiftY, '#cbd5e1', 1, 0.45);
        if (i === 1) {
          const sx = px + w * 0.68;
          const sy = py + h * 0.66 + shiftY;
          helpers.fillCircle(ctx, sx, sy, 10, '#b91c1c', 0.72);
          const seep = awaken * 22;
          for (let d = 0; d < 4; d += 1) {
            helpers.line(ctx, sx - d * 2, sy + 4, sx - d * 3, sy + 8 + seep * (0.25 + d * 0.08), '#93c5fd', 1, 0.34 + awaken * 0.2);
          }
        } else {
          helpers.fillCircle(ctx, px + w * 0.74, py + h * 0.68 + shiftY, 8, '#991b1b', 0.36);
        }
      }
      return true;
    },
    reflectiveWaterLine: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual.alpha ?? 0) * 0.9;
      const wave = Math.sin(time * 2.6) * 1.5;
      for (let i = 0; i < 5; i += 1) {
        const x1 = rect.x + rect.width * (i / 5);
        const x2 = rect.x + rect.width * ((i + 1) / 5);
        const y1 = rect.y + rect.height * 0.55 + (i % 2 === 0 ? -2 : 2) + wave;
        const y2 = rect.y + rect.height * 0.55 + (i % 2 === 0 ? 2 : -1) - wave * 0.6;
        helpers.line(ctx, x1, y1, x2, y2, '#dbeafe', 2, a * 0.45);
        helpers.line(ctx, x1, y1 + 2, x2, y2 + 2, '#93c5fd', 1, a * 0.35);
      }
      return true;
    },
    infirmaryDoor: ({ ctx, rect, visual, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, rect, '#3f3f46', visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + 6, y: rect.y + 6, width: rect.width - 12, height: rect.height - 12 }, '#5b6472', 0.35);
      const panelW = rect.width * (0.78 - open * 0.22);
      helpers.fillRect(ctx, { x: rect.x + 12 + open * 18, y: rect.y + 10, width: panelW, height: rect.height - 20 }, '#7c5a43', 0.94);
      helpers.fillCircle(ctx, rect.x + 20 + open * 22, rect.y + rect.height * 0.52, 3, '#d1d5db', 0.9);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.74, y: rect.y + 10, width: rect.width * 0.18, height: rect.height - 20 }, '#0f172a', 0.25 + open * 0.35 + (visual.glowAlpha || 0));
      return true;
    },
    infirmaryInterior: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, '#5b6472', visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.24 }, '#6b7280', 0.45);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.52, width: rect.width * 0.22, height: rect.height * 0.22 }, '#94a3b8', 0.2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.24, width: rect.width * 0.08, height: rect.height * 0.28 }, '#cbd5e1', 0.18);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.68, y: rect.y + rect.height * 0.38, width: rect.width * 0.18, height: rect.height * 0.28 }, '#475569', 0.38);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.68, y: rect.y + rect.height * 0.38, width: rect.width * 0.18, height: rect.height * 0.28 }, '#94a3b8', 1);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.72, rect.x + rect.width, rect.y + rect.height * 0.72, '#374151', 2, 0.9);
      return true;
    },
    floorWaterGlow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0.3;
      const shift = Math.sin(time * 1.8) * (visual.driftX || 8) * 0.05;
      for (let i = 0; i < 6; i += 1) {
        const y = rect.y + rect.height * (0.18 + i * 0.13);
        helpers.line(ctx, rect.x + 10 + shift * i, y, rect.x + rect.width - 8 - shift * i, y + (i % 2 === 0 ? 1 : -1), '#dbeafe', 2, a * 0.16);
      }
      helpers.fillRect(ctx, rect, '#bfdbfe', a * 0.08 + (visual.glowAlpha || 0) * 0.1);
      return true;
    },
    chairTurn: ({ ctx, rect, visual, time, flags, helpers }) => {
      const t = helpers.clamp01(visual.openAmount || 0);
      const wobble = flags.chair_turning ? Math.sin(time * 2.1) * 1.5 : 0;
      const seatY = rect.y + rect.height * 0.58;
      const seatW = rect.width * (0.54 + t * 0.26);
      const seatX = rect.x + rect.width * 0.23 - t * 6;
      const backW = rect.width * (0.18 + t * 0.42);
      const backX = rect.x + rect.width * 0.5 - backW * 0.5;
      helpers.fillRect(ctx, { x: backX, y: rect.y + rect.height * 0.12, width: backW, height: rect.height * 0.34 }, '#6b7280', 0.95);
      helpers.fillRect(ctx, { x: seatX, y: seatY + wobble, width: seatW, height: rect.height * 0.12 }, '#52525b', 0.98);
      helpers.line(ctx, seatX + 6, seatY + rect.height * 0.12 + wobble, rect.x + rect.width * 0.24, rect.y + rect.height * 0.96, '#374151', 3, 1);
      helpers.line(ctx, seatX + seatW - 6, seatY + rect.height * 0.12 + wobble, rect.x + rect.width * 0.78, rect.y + rect.height * 0.96, '#374151', 3, 1);
      helpers.line(ctx, seatX + 12, seatY + rect.height * 0.04 + wobble, backX + 4, rect.y + rect.height * 0.44, '#4b5563', 3, 1);
      helpers.line(ctx, seatX + seatW - 12, seatY + rect.height * 0.04 + wobble, backX + backW - 4, rect.y + rect.height * 0.44, '#4b5563', 3, 1);
      return true;
    },
    stoppedClock: ({ ctx, rect, visual, helpers }) => {
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.5;
      const r = Math.min(rect.width, rect.height) * 0.48;
      helpers.fillCircle(ctx, cx, cy, r, '#f8fafc', visual.alpha ?? 1);
      helpers.fillCircle(ctx, cx, cy, r + 2, '#cbd5e1', 0.25 + (visual.glowAlpha || 0));
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.84 }, '#475569', 1);
      helpers.line(ctx, cx, cy, cx, cy - r * 0.52, '#111827', 2, 1);
      helpers.line(ctx, cx, cy, cx + r * 0.58, cy - r * 0.08, '#111827', 2, 1);
      helpers.fillCircle(ctx, cx, cy, 2, '#111827', 1);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
