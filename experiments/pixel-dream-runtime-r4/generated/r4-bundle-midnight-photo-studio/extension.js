export const dreamCanvasExtension = {
  id: "r4-bundle-midnight-photo-studio-extension",
  visualDrawers: {
    silentRainWindow: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1220", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#94a3b8", 3);
      const mullionX = rect.x + rect.width * 0.52;
      const mullionY = rect.y + rect.height * 0.5;
      helpers.line(ctx, mullionX, rect.y + 8, mullionX, rect.y + rect.height - 8, "#64748b", 2, 0.8);
      helpers.line(ctx, rect.x + 8, mullionY, rect.x + rect.width - 8, mullionY, "#64748b", 2, 0.8);
      for (let i = 0; i < 10; i += 1) {
        const px = rect.x + 18 + i * (rect.width - 36) / 9;
        const sway = Math.sin(time * 0.8 + i * 0.7) * 2;
        helpers.line(ctx, px + sway, rect.y + 12, px - 10 + sway, rect.y + rect.height - 14, "#cbd5e1", 1, 0.22);
      }
      return true;
    },
    bowedPhotoWall: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#16181d", visual.alpha ?? 1);
      const turn = visual.openAmount ?? 0;
      const cols = 5;
      const rows = 2;
      const marginX = 24;
      const marginY = 18;
      const cardW = (rect.width - marginX * 2 - 20 * (cols - 1)) / cols;
      const cardH = (rect.height - marginY * 2 - 16 * (rows - 1)) / rows;
      for (let ry = 0; ry < rows; ry += 1) {
        for (let cx = 0; cx < cols; cx += 1) {
          const x = rect.x + marginX + cx * (cardW + 20);
          const y = rect.y + marginY + ry * (cardH + 16);
          const frame = { x, y, width: cardW, height: cardH };
          helpers.fillRect(ctx, frame, "#d6d3d1", 0.95);
          helpers.strokeRect(ctx, frame, "#57534e", 2);
          const inner = { x: x + 8, y: y + 8, width: cardW - 16, height: cardH - 16 };
          helpers.fillRect(ctx, inner, "#78716c", 0.9);
          const headCx = inner.x + inner.width * 0.5;
          const baseY = inner.y + inner.height * 0.62;
          const tilt = (turn * 14) - 10;
          const bob = Math.sin(time * 0.7 + cx + ry) * 1.2;
          helpers.fillCircle(ctx, headCx, baseY - 18 - tilt * 0.45 + bob, 10, "#0f172a", 0.95);
          helpers.line(ctx, headCx, baseY - 8 - tilt * 0.1, headCx, baseY + 18, "#0f172a", 3, 0.95);
          const eyeY = baseY - 18 - tilt * 0.45 + bob;
          if (turn > 0.5) {
            helpers.fillCircle(ctx, headCx - 4, eyeY, 1.5, "#e5e7eb", 0.95);
            helpers.fillCircle(ctx, headCx + 4, eyeY, 1.5, "#e5e7eb", 0.95);
          } else {
            helpers.line(ctx, headCx - 5, eyeY + 2, headCx - 1, eyeY + 4, "#111827", 1.5, 0.9);
            helpers.line(ctx, headCx + 1, eyeY + 4, headCx + 5, eyeY + 2, "#111827", 1.5, 0.9);
          }
        }
      }
      if ((visual.glowAlpha ?? 0) > 0) {
        helpers.fillRect(ctx, rect, "#cbd5e1", visual.glowAlpha * 0.08);
      }
      return true;
    },
    studioCounter: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#3f2f2a", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#8b7355", 3);
      for (let i = 1; i < 4; i += 1) {
        const x = rect.x + (rect.width / 4) * i;
        helpers.line(ctx, x, rect.y + 8, x, rect.y + rect.height - 8, "#6b4f3b", 2, 0.6);
      }
      return true;
    },
    counterCamera: ({ ctx, rect, visual, time, helpers }) => {
      const blink = (visual.openAmount ?? 0) * (0.65 + 0.35 * Math.sin(time * 20));
      helpers.fillRect(ctx, rect, "#1f2937", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#9ca3af", 2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.56, rect.y + rect.height * 0.52, rect.height * 0.28, "#0f172a", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y - 10, width: rect.width * 0.22, height: 12 }, "#9ca3af", 2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.56, rect.y + rect.height * 0.52, rect.height * 0.1, "#e5e7eb", blink * 0.8);
      return true;
    },
    rainSpill: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0;
      const flow = visual.openAmount ?? 0;
      for (let i = 0; i < 11; i += 1) {
        const x = rect.x + 20 + i * (rect.width - 40) / 10;
        const h = 50 + i * 6 + Math.sin(time * 1.6 + i) * 8;
        helpers.line(ctx, x, rect.y + 6, x - 4, rect.y + h * flow + 20, "#94a3b8", 2, a * 0.45);
        helpers.fillCircle(ctx, x - 5, rect.y + h * flow + 24, 4 + (i % 3), "#94a3b8", a * 0.35);
      }
      helpers.fillRect(ctx, { x: rect.x + 40, y: rect.y + rect.height - 28, width: rect.width - 80, height: 18 }, "#94a3b8", a * 0.18);
      return true;
    },
    redLightDoor: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha ?? 0;
      const pulse = 0.82 + 0.18 * Math.sin(time * 2.2);
      helpers.fillRect(ctx, { x: rect.x - 16, y: rect.y - 16, width: rect.width + 32, height: rect.height + 32 }, "#ef4444", glow * 0.18 * pulse);
      helpers.fillRect(ctx, rect, "#2a0a0d", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#f87171", 3);
      helpers.fillRect(ctx, { x: rect.x + 14, y: rect.y + 14, width: rect.width - 28, height: rect.height - 28 }, "#b91c1c", (visual.alpha ?? 1) * 0.32);
      return true;
    },
    darkroomGlow: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#12070c", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.58, y: rect.y + 30, width: rect.width * 0.28, height: rect.height * 0.8 }, "#7f1d1d", 0.1 + 0.04 * Math.sin(time));
      helpers.line(ctx, 0, 448, 1280, 448, "#2b1118", 3, 0.9);
      return true;
    },
    sinkCounter: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#3a2a2e", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#7c2d12", 2);
      return true;
    },
    developTray: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#9ca3af", 2);
      helpers.fillRect(ctx, { x: rect.x + 6, y: rect.y + 6, width: rect.width - 12, height: rect.height - 12 }, "#6b7280", 0.35);
      return true;
    },
    blankPaperDoor: ({ ctx, rect, visual, time, helpers }) => {
      const develop = visual.openAmount ?? 0;
      const glow = visual.glowAlpha ?? 0;
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y - 36, rect.x + rect.width * 0.5, rect.y, "#9ca3af", 2, 0.6);
      helpers.fillRect(ctx, rect, "#f5f5f4", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#a8a29e", 2);
      const image = { x: rect.x + 12, y: rect.y + 12, width: rect.width - 24, height: rect.height - 24 };
      helpers.fillRect(ctx, image, "#d6d3d1", 0.2 + develop * 0.45);
      const doorInner = { x: rect.x + rect.width * 0.22, y: rect.y + rect.height * 0.16, width: rect.width * 0.56, height: rect.height * 0.72 };
      helpers.fillRect(ctx, doorInner, "#111827", develop * 0.9);
      helpers.strokeRect(ctx, doorInner, "#e7e5e4", Math.max(1, 3 * develop));
      helpers.fillCircle(ctx, doorInner.x + doorInner.width * 0.78, doorInner.y + doorInner.height * 0.5, 3, "#e5e7eb", develop);
      helpers.fillRect(ctx, { x: rect.x - 10, y: rect.y - 10, width: rect.width + 20, height: rect.height + 20 }, "#fca5a5", glow * 0.12 * (0.9 + 0.1 * Math.sin(time * 1.8)));
      return true;
    },
    triggerGlyph: () => {
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
