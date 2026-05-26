export const dreamCanvasExtension = {
  id: 'r4-batch03-art-room-paint-sky-gpt55-pro-extension',
  visualDrawers: {
    artRoomBack: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#172033', 1);
      const floorY = rect.y + rect.height * 0.72;
      helpers.fillRect(ctx, { x: rect.x, y: floorY, width: rect.width, height: rect.height - floorY + rect.y }, '#273245', 1);
      for (let i = 0; i < 7; i++) helpers.line(ctx, rect.x + 80 + i * 150, floorY, rect.x - 15 + i * 150, rect.y + rect.height, '#334155', 2, 0.55);
      for (let j = 0; j < 5; j++) helpers.line(ctx, rect.x, floorY + 22 + j * 22, rect.x + rect.width, floorY + 22 + j * 22, '#1e293b', 2, 0.5);
      const board = { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.16, width: rect.width * 0.28, height: rect.height * 0.36 };
      helpers.fillRect(ctx, board, '#233047', 1);
      helpers.strokeRect(ctx, board, '#64748b', 3);
      for (let k = 0; k < 6; k++) helpers.line(ctx, board.x + board.width * 0.08, board.y + board.height * (0.14 + k * 0.12), board.x + board.width * 0.9, board.y + board.height * (0.12 + k * 0.12), '#94a3b8', 1.5, 0.35);
      return true;
    },
    classroomWindow: ({ ctx, rect, visual, helpers }) => {
      const pad = rect.width * 0.07;
      const ap = { x: rect.x + pad, y: rect.y + pad, width: rect.width - pad * 2, height: rect.height - pad * 2 };
      ctx.save(); ctx.beginPath(); ctx.rect(ap.x, ap.y, ap.width, ap.height); ctx.clip();
      helpers.fillRect(ctx, ap, '#9fb4c7', 1);
      helpers.fillRect(ctx, { x: ap.x, y: ap.y + ap.height * 0.52, width: ap.width, height: ap.height * 0.48 }, '#6b7f55', 1);
      helpers.fillRect(ctx, { x: ap.x, y: ap.y + ap.height * 0.62, width: ap.width, height: ap.height * 0.12 }, '#8b5e3c', 0.85);
      const night = Math.max(0, Math.min(1, visual.openAmount || 0));
      helpers.fillRect(ctx, ap, '#071426', night * 0.55);
      for (let s = 0; s < 18; s++) helpers.fillCircle(ctx, ap.x + ((s * 37) % 100) / 100 * ap.width, ap.y + ((s * 53) % 42) / 100 * ap.height, 1.1 + (s % 3) * 0.4, '#dbeafe', night * 0.8);
      ctx.restore();
      helpers.strokeRect(ctx, rect, '#cbd5e1', 5);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + pad, rect.x + rect.width * 0.5, rect.y + rect.height - pad, '#e2e8f0', 3, 0.9);
      helpers.line(ctx, rect.x + pad, rect.y + rect.height * 0.5, rect.x + rect.width - pad, rect.y + rect.height * 0.5, '#e2e8f0', 3, 0.9);
      return true;
    },
    wetPaperWall: ({ ctx, rect, visual, helpers }) => {
      const open = Math.max(0, Math.min(1, visual.openAmount || 0));
      const curl = Math.max(0, Math.min(1, visual.curlAmount || 0));
      helpers.fillRect(ctx, rect, '#d8cbb6', 1);
      for (let i = 0; i < 9; i++) helpers.line(ctx, rect.x + 14, rect.y + 28 + i * 31, rect.x + rect.width - 18, rect.y + 20 + i * 33, '#b7a58d', 1, 0.28);
      helpers.strokeRect(ctx, rect, '#8b7a62', 2);
      const tear = { x: rect.x + rect.width * (0.44 - 0.27 * open), y: rect.y + rect.height * 0.18, width: rect.width * (0.12 + 0.55 * open), height: rect.height * 0.74 };
      if (open > 0.03) {
        ctx.save(); ctx.beginPath(); ctx.rect(tear.x, tear.y, tear.width, tear.height); ctx.clip();
        helpers.fillRect(ctx, tear, '#020617', open);
        for (let s = 0; s < 35; s++) helpers.fillCircle(ctx, tear.x + ((s * 29) % 100) / 100 * tear.width, tear.y + ((s * 47) % 100) / 100 * tear.height, 1 + (s % 4) * 0.45, '#bfdbfe', open);
        helpers.fillCircle(ctx, tear.x + tear.width * 0.78, tear.y + tear.height * 0.22, tear.width * 0.09, '#93c5fd', open * 0.45);
        ctx.restore();
      }
      const rollW = rect.width * (0.08 + 0.18 * curl);
      const roll = { x: rect.x + rect.width - rollW - 8, y: rect.y + rect.height * 0.1, width: rollW, height: rect.height * 0.82 };
      helpers.fillRect(ctx, roll, '#c9b899', 0.35 + curl * 0.65);
      helpers.strokeRect(ctx, roll, '#7c6b52', 2);
      helpers.line(ctx, roll.x + roll.width * 0.5, roll.y, roll.x + roll.width * 0.5, roll.y + roll.height, '#fef3c7', 4, 0.45 * curl);
      return true;
    },
    blueShadowField: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha || 0; const len = visual.length || 0;
      for (let i = 0; i < 7; i++) helpers.line(ctx, rect.x + i * 34, rect.y + rect.height * (0.18 + i * 0.1), rect.x + rect.width * (0.25 + len * 0.75), rect.y + rect.height * (0.18 + i * 0.1) + 16 + i * 3, '#38bdf8', 5 + i, a * (0.18 + i * 0.04));
      return true;
    },
    scarredArtTable: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#6b4423', 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.22 }, '#9a6738', 1);
      helpers.strokeRect(ctx, rect, '#3f2817', 2);
      for (let i = 0; i < 8; i++) helpers.line(ctx, rect.x + 18 + i * 48, rect.y + 9, rect.x + 48 + i * 48, rect.y + 18 + (i % 2) * 8, '#f8fafc', 1.5, 0.28);
      return true;
    },
    classroomStool: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.1, y: rect.y, width: rect.width * 0.8, height: rect.height * 0.18 }, '#475569', 1);
      helpers.line(ctx, rect.x + rect.width * 0.25, rect.y + rect.height * 0.18, rect.x + rect.width * 0.15, rect.y + rect.height, '#334155', 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.75, rect.y + rect.height * 0.18, rect.x + rect.width * 0.88, rect.y + rect.height, '#334155', 5, 1);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.62, rect.x + rect.width * 0.82, rect.y + rect.height * 0.62, '#1e293b', 3, 1);
      return true;
    },
    glassCupNightWater: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.08, width: rect.width * 0.7, height: rect.height * 0.86 }, '#dbeafe', 0.12);
      const water = { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.38, width: rect.width * 0.64, height: rect.height * 0.48 };
      ctx.save(); ctx.beginPath(); ctx.rect(water.x, water.y, water.width, water.height); ctx.clip();
      helpers.fillRect(ctx, water, '#06142d', 0.82);
      for (let i = 0; i < 17; i++) helpers.fillCircle(ctx, water.x + ((i * 31 + Math.sin(time + i) * 4) % 100) / 100 * water.width, water.y + ((i * 41) % 100) / 100 * water.height, 1.1 + (i % 3) * 0.45, '#dbeafe', 0.45 + glow * 0.55);
      helpers.line(ctx, water.x, water.y + Math.sin(time * 2) * 2, water.x + water.width, water.y - Math.sin(time * 1.7) * 2, '#7dd3fc', 2, 0.65 + glow * 0.25);
      ctx.restore();
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.05, width: rect.width * 0.76, height: rect.height * 0.9 }, '#e0f2fe', 2);
      return true;
    },
    glassCupRim: ({ ctx, rect, helpers }) => {
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.17, y: rect.y + rect.height * 0.08, width: rect.width * 0.66, height: rect.height * 0.14 }, '#f8fafc', 2);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + rect.height * 0.18, rect.x + rect.width * 0.09, rect.y + rect.height * 0.92, '#f8fafc', 1.5, 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.8, rect.y + rect.height * 0.18, rect.x + rect.width * 0.91, rect.y + rect.height * 0.92, '#f8fafc', 1.5, 0.55);
      return true;
    },
    oldGiantBrush: ({ ctx, rect, visual, time, helpers }) => {
      const lift = visual.lift || 0; const star = visual.starAlpha || 0; const y = rect.y - lift * 10;
      helpers.fillRect(ctx, { x: rect.x, y: y + rect.height * 0.34, width: rect.width * 0.72, height: rect.height * 0.28 }, '#7c2d12', 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.68, y: y + rect.height * 0.25, width: rect.width * 0.11, height: rect.height * 0.46 }, '#a1a1aa', 1);
      const bristleX = rect.x + rect.width * 0.78;
      helpers.fillRect(ctx, { x: bristleX, y: y + rect.height * 0.18, width: rect.width * 0.2, height: rect.height * 0.6 }, '#4b2e1f', 1);
      for (let i = 0; i < 9; i++) helpers.line(ctx, bristleX + i * rect.width * 0.018, y + rect.height * 0.2, bristleX + rect.width * (0.06 + i * 0.018), y + rect.height * 0.82, '#1f130d', 1, 0.75);
      for (let s = 0; s < 10; s++) helpers.fillCircle(ctx, bristleX + rect.width * (0.04 + (s % 5) * 0.028), y + rect.height * (0.28 + Math.floor(s / 5) * 0.25) + Math.sin(time * 3 + s) * 1.5, 1.4 + (s % 2), '#bfdbfe', star);
      helpers.line(ctx, rect.x + rect.width * 0.05, y + rect.height * 0.48, rect.x + rect.width * 0.65, y + rect.height * 0.47, '#fed7aa', 2, 0.35);
      return true;
    },
    brushHangingHandle: ({ ctx, rect, visual, helpers }) => {
      const pull = visual.pull || 0; const star = visual.starAlpha || 0;
      const cx = rect.x + rect.width * 0.5 + pull * rect.width * 0.12;
      helpers.line(ctx, cx, rect.y, cx, rect.y + rect.height * 0.82, '#7c2d12', 8, 1);
      helpers.line(ctx, cx + rect.width * 0.12, rect.y + rect.height * 0.02, cx + rect.width * 0.08, rect.y + rect.height * 0.8, '#fed7aa', 2, 0.35);
      helpers.fillCircle(ctx, cx, rect.y + rect.height * 0.9, rect.width * 0.34, '#7c2d12', 1);
      helpers.strokeRect(ctx, { x: cx - rect.width * 0.28, y: rect.y + rect.height * 0.78, width: rect.width * 0.56, height: rect.height * 0.18 }, '#fed7aa', 2);
      for (let i = 0; i < 5; i++) helpers.fillCircle(ctx, cx + (i - 2) * rect.width * 0.09, rect.y + rect.height * (0.16 + i * 0.12), 1.4, '#bfdbfe', star * 0.85);
      return true;
    },
    skySlit: ({ ctx, rect, visual, helpers }) => {
      const open = Math.max(0, Math.min(1, visual.openAmount || 0)); const a = visual.alpha || 0;
      const h = rect.height * (0.18 + open * 0.82); const slit = { x: rect.x, y: rect.y + (rect.height - h) * 0.5, width: rect.width, height: h };
      ctx.save(); ctx.beginPath(); ctx.rect(slit.x, slit.y, slit.width, slit.height); ctx.clip();
      helpers.fillRect(ctx, slit, '#020617', a);
      for (let i = 0; i < 18; i++) helpers.fillCircle(ctx, slit.x + ((i * 23) % 100) / 100 * slit.width, slit.y + ((i * 37) % 100) / 100 * slit.height, 1 + (i % 3) * 0.45, '#e0f2fe', a * open);
      ctx.restore();
      helpers.strokeRect(ctx, slit, '#7dd3fc', 1 + open * 2);
      helpers.line(ctx, slit.x, slit.y + slit.height * 0.2, slit.x + slit.width, slit.y + slit.height * 0.85, '#38bdf8', 2, (visual.glowAlpha || 0) * 0.6);
      return true;
    },
    reachableSkyPaintRun: ({ ctx, rect, visual, helpers }) => {
      const open = Math.max(0, Math.min(1, visual.openAmount || 0)); const a = visual.alpha || 0; const glow = visual.glowAlpha || 0; const tilt = visual.tilt || 0;
      const topX = rect.x + rect.width * (0.5 + tilt * 0.15); const botX = rect.x + rect.width * (0.5 - tilt * 0.25);
      helpers.line(ctx, topX, rect.y, botX, rect.y + rect.height, '#38bdf8', 6 + open * 5, a * (0.5 + open * 0.5));
      helpers.line(ctx, topX + rect.width * 0.12, rect.y + rect.height * 0.05, botX + rect.width * 0.05, rect.y + rect.height * 0.9, '#020617', 3 + open * 6, a * open);
      helpers.fillCircle(ctx, botX, rect.y + rect.height * 0.92, rect.width * (0.16 + open * 0.1), '#bfdbfe', a * (0.45 + glow * 0.4));
      for (let i = 0; i < 6; i++) helpers.fillCircle(ctx, rect.x + rect.width * (0.35 + (i % 3) * 0.15), rect.y + rect.height * (0.12 + i * 0.13), 1.2 + (i % 2), '#e0f2fe', glow * 0.8);
      return true;
    },
    paperBridge: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0; if (a <= 0.01) return true;
      helpers.fillRect(ctx, rect, '#e8dcc8', a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.24 }, '#fef3c7', a * 0.8);
      helpers.strokeRect(ctx, rect, '#93c5fd', 2);
      for (let i = 0; i < 8; i++) helpers.line(ctx, rect.x + i * rect.width / 7, rect.y + rect.height * 0.12, rect.x + i * rect.width / 7 + Math.sin(time + i) * 4, rect.y + rect.height * 0.9, '#9ca3af', 1, a * 0.35);
      return true;
    },
    paperBridgeEnd: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha || 0;
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.32, '#bfdbfe', a * 0.28);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.22, width: rect.width * 0.7, height: rect.height * 0.42 }, '#dbeafe', 2);
      return true;
    },
    skyBridgeBackdrop: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, '#020617', 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.78, rect.y + rect.height * 0.18, rect.width * 0.055, '#93c5fd', 0.45);
      for (let i = 0; i < 90; i++) helpers.fillCircle(ctx, rect.x + ((i * 47) % 100) / 100 * rect.width, rect.y + ((i * 61) % 100) / 100 * rect.height, 0.8 + (i % 4) * 0.35, '#dbeafe', 0.35 + (i % 5) * 0.08);
      for (let b = 0; b < 5; b++) helpers.line(ctx, rect.x + rect.width * 0.12, rect.y + rect.height * (0.18 + b * 0.12), rect.x + rect.width * 0.86, rect.y + rect.height * (0.25 + b * 0.1), '#1d4ed8', 3, 0.13);
      return true;
    },
    distantRolledClassroom: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#d8cbb6', 0.75);
      helpers.strokeRect(ctx, rect, '#60a5fa', 2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.92, rect.y + rect.height * 0.5, rect.width * 0.18, '#c4b59c', 0.9);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.55, width: rect.width * 0.72, height: rect.height * 0.08 }, '#6b4423', 0.8);
      return true;
    },
    skyBridgeDeck: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha || 0.4;
      helpers.fillRect(ctx, rect, '#efe4cf', 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.24 }, '#fef3c7', 0.95);
      helpers.strokeRect(ctx, rect, '#bfdbfe', 2 + glow * 2);
      for (let i = 0; i < 26; i++) helpers.line(ctx, rect.x + rect.width * i / 25, rect.y + 2, rect.x + rect.width * i / 25 + Math.sin(time * 1.5 + i) * 6, rect.y + rect.height - 2, '#94a3b8', 1, 0.28);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.55, rect.x + rect.width, rect.y + rect.height * 0.45, '#60a5fa', 3, glow * 0.35);
      return true;
    },
    starKnotOnPaperBridge: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0; const glow = visual.glowAlpha || 0;
      const cx = rect.x + rect.width * 0.5; const cy = rect.y + rect.height * 0.58;
      helpers.line(ctx, rect.x + rect.width * 0.12, cy + rect.height * 0.18, rect.x + rect.width * 0.88, cy + rect.height * 0.1, '#d6c7aa', 5, 0.85);
      helpers.fillCircle(ctx, cx, cy, rect.width * (0.14 + open * 0.06), '#dbeafe', 0.55 + glow * 0.45);
      helpers.strokeRect(ctx, { x: cx - rect.width * 0.18, y: cy - rect.height * 0.16, width: rect.width * 0.36, height: rect.height * 0.26 }, '#93c5fd', 2 + open * 2);
      for (let i = 0; i < 8; i++) {
        const ang = i * 0.785 + time * 0.2;
        helpers.line(ctx, cx, cy, cx + Math.cos(ang) * rect.width * (0.22 + open * 0.12), cy + Math.sin(ang) * rect.height * (0.22 + open * 0.12), '#bfdbfe', 1.5, glow * 0.8);
      }
      return true;
    },
    loosePaperEdge: ({ ctx, rect, visual, time, helpers }) => {
      for (let i = 0; i < 18; i++) {
        const x = rect.x + rect.width * i / 17;
        const y = rect.y + Math.sin(time * 1.8 + i * 0.7) * rect.height * 0.12;
        helpers.line(ctx, x, rect.y, x + rect.width / 30, y + rect.height * 0.62, '#e8dcc8', 3, 0.65);
      }
      return true;
    }
  },
  entityDrawers: {},
  drawEntity(context) { return false; }
};
export default dreamCanvasExtension;
