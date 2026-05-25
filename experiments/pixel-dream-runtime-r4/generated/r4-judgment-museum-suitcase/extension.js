export const dreamCanvasExtension = {
  id: "r4-judgment-museum-suitcase-extension",
  visualDrawers: {
    museumWall: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1320", visual.alpha ?? 1);
      const panels = Math.max(3, Math.floor(visual.panels || 6));
      const panelW = rect.width / panels;
      for (let i = 0; i < panels; i += 1) {
        const px = rect.x + i * panelW;
        helpers.strokeRect(ctx, { x: px + 6, y: rect.y + 12, width: panelW - 12, height: rect.height - 24 }, "#233044", 1);
      }
      const bandY = rect.y + rect.height * 0.78;
      helpers.line(ctx, rect.x, bandY, rect.x + rect.width, bandY, "#314155", 2, 0.55);
      return true;
    },
    museumFloor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#1a2230", visual.alpha ?? 1);
      for (let i = 0; i < 10; i += 1) {
        const x = rect.x + (rect.width / 10) * i;
        helpers.line(ctx, x, rect.y + 2, x, rect.y + rect.height, "#334155", 1, 0.35);
      }
      helpers.line(ctx, rect.x, rect.y + 3, rect.x + rect.width, rect.y + 3, "#94a3b8", 2, 0.18 + (visual.glowAlpha || 0));
      return true;
    },
    glassCase: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha ?? 1;
      helpers.strokeRect(ctx, rect, "#9fb7cc", 2);
      helpers.fillRect(ctx, { x: rect.x + 3, y: rect.y + 3, width: rect.width - 6, height: rect.height - 6 }, "#9ecae1", 0.06 * alpha);
      const base = { x: rect.x - 6, y: rect.y + rect.height - 10, width: rect.width + 12, height: 14 };
      helpers.fillRect(ctx, base, "#3b4657", 1);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + 6, rect.x + rect.width * 0.04, rect.y + rect.height - 24, "#ffffff", 2, 0.12 + (visual.glowAlpha || 0) * 0.1);
      helpers.line(ctx, rect.x + rect.width * 0.52, rect.y + 12, rect.x + rect.width * 0.38, rect.y + rect.height - 18, "#ffffff", 1, 0.08);
      return true;
    },
    suitcaseBrown: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#6b4e36", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#3a2418", 2);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y, rect.x + rect.width * 0.18, rect.y + rect.height, "#8b6a4e", 2, 0.7);
      helpers.line(ctx, rect.x + rect.width * 0.82, rect.y, rect.x + rect.width * 0.82, rect.y + rect.height, "#8b6a4e", 2, 0.7);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.36, y: rect.y - rect.height * 0.14, width: rect.width * 0.28, height: rect.height * 0.18 }, "#4b3426", 1);
      return true;
    },
    suitcaseGray: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#6d7279", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#42464b", 2);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#9ca3af", 2, 0.55);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.34, y: rect.y - rect.height * 0.12, width: rect.width * 0.32, height: rect.height * 0.14 }, "#565b61", 1);
      return true;
    },
    breathingSuitcase: ({ ctx, rect, visual, time, flags, helpers }) => {
      const active = flags.glass_touched ? 1 : 0;
      const pulse = active ? Math.sin(time * 2.2) * 0.5 + 0.5 : 0.15;
      const bulge = (visual.density || 0) * (0.08 + pulse * 0.1);
      const body = {
        x: rect.x,
        y: rect.y - rect.height * bulge,
        width: rect.width,
        height: rect.height + rect.height * bulge
      };
      helpers.fillRect(ctx, body, "#111318", visual.alpha ?? 1);
      helpers.strokeRect(ctx, body, "#35383f", 2);
      helpers.line(ctx, body.x + body.width * 0.5, body.y + 4, body.x + body.width * 0.5, body.y + body.height - 4, "#2a2d33", 2, 0.9);
      helpers.fillRect(ctx, { x: body.x + body.width * 0.35, y: body.y - body.height * 0.12, width: body.width * 0.3, height: body.height * 0.12 }, "#202329", 1);
      const seamX = body.x + body.width * 0.5 - 2;
      const seamGlow = visual.glowAlpha || 0;
      const seamOpen = visual.openAmount || 0;
      helpers.fillRect(ctx, { x: seamX - seamOpen * 8, y: body.y + 6, width: 4, height: body.height - 12 }, "#f6c453", seamGlow * 0.9);
      helpers.fillRect(ctx, { x: seamX + seamOpen * 8, y: body.y + 6, width: 4, height: body.height - 12 }, "#f6c453", seamGlow * 0.75);
      return true;
    },
    blankCard: ({ ctx, rect, visual, flags, helpers }) => {
      helpers.fillRect(ctx, rect, "#e8e1cf", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#8b8576", 1);
      const reveal = Math.max(visual.openAmount || 0, flags.card_numbers ? 1 : 0);
      const glow = visual.glowAlpha || 0;
      if (glow > 0) {
        helpers.fillRect(ctx, { x: rect.x - 2, y: rect.y - 2, width: rect.width + 4, height: rect.height + 4 }, "#efe3a5", glow * 0.18);
      }
      if (reveal < 0.4) {
        for (let i = 0; i < 5; i += 1) {
          const y = rect.y + 4 + i * 3;
          helpers.line(ctx, rect.x + 6, y, rect.x + rect.width - 6, y, "#b9b09c", 1, 0.18);
        }
      } else {
        const count = 6;
        const step = rect.width / (count + 1);
        for (let i = 0; i < count; i += 1) {
          const x = rect.x + step * (i + 1) - 5;
          const r = { x, y: rect.y + 5, width: 10, height: 10 };
          helpers.strokeRect(ctx, r, "#6f6656", 1);
          helpers.line(ctx, r.x + 2, r.y + 3, r.x + 8, r.y + 3, "#6f6656", 1, 0.8);
          helpers.line(ctx, r.x + 2, r.y + 6, r.x + 8, r.y + 6, "#6f6656", 1, 0.8);
        }
      }
      return true;
    },
    reflectiveMuseumGlass: ({ ctx, rect, visual, flags, helpers }) => {
      helpers.fillRect(ctx, rect, "#b7d4e5", 0.04 * (visual.alpha ?? 1));
      const turn = flags.reflection_turns ? 1 : 0;
      const figureW = rect.width * 0.16;
      const figureH = rect.height * 0.58;
      let fx = rect.x + rect.width * 0.2;
      let fy = rect.y + rect.height * 0.26;
      if (turn) {
        fx = rect.x + rect.width * 0.68;
        fy = rect.y + rect.height * 0.3;
      }
      const armLift = flags.glass_touched && !turn ? 1 : 0;
      helpers.fillRect(ctx, { x: fx, y: fy, width: figureW, height: figureH }, "#d9edf7", 0.16 + (visual.glowAlpha || 0) * 0.15);
      const headR = figureW * 0.26;
      helpers.fillCircle(ctx, fx + figureW * 0.5, fy - headR * 0.2, headR, "#d9edf7", 0.18 + (visual.glowAlpha || 0) * 0.12);
      const armY = fy + figureH * 0.28;
      if (!turn) {
        helpers.line(ctx, fx + figureW * 0.16, armY, fx - figureW * (0.12 + armLift * 0.18), armY - armLift * figureH * 0.1, "#d9edf7", 2, 0.22);
        helpers.line(ctx, fx + figureW * 0.84, armY, fx + figureW * 1.12, armY, "#d9edf7", 2, 0.18);
      } else {
        helpers.line(ctx, fx + figureW * 0.5, armY, fx + figureW * 0.95, armY + 4, "#d9edf7", 2, 0.22);
        helpers.line(ctx, fx + figureW * 0.48, armY + 8, fx + figureW * 0.02, armY + 12, "#d9edf7", 2, 0.16);
      }
      const streaks = 3;
      for (let i = 0; i < streaks; i += 1) {
        const sx = rect.x + rect.width * (0.15 + i * 0.27);
        helpers.line(ctx, sx, rect.y + 8, sx - 16, rect.y + rect.height - 10, "#ffffff", 1, 0.09 + (i === 1 ? (visual.glowAlpha || 0) * 0.08 : 0));
      }
      return true;
    },
    ceilingLights: ({ ctx, rect, visual, helpers }) => {
      const total = Math.max(3, Math.floor(visual.segments || 6));
      const on = visual.openAmount ?? 1;
      const alpha = visual.alpha ?? 1;
      for (let i = 0; i < total; i += 1) {
        const w = rect.width / total;
        const lx = rect.x + i * w + w * 0.2;
        const lamp = { x: lx, y: rect.y + 12, width: w * 0.6, height: 12 };
        const fade = Math.max(0, Math.min(1, on - i * 0.13));
        helpers.fillRect(ctx, lamp, "#d7dde4", (0.25 + fade * 0.6) * alpha);
        helpers.fillRect(ctx, { x: lamp.x + lamp.width * 0.1, y: lamp.y + lamp.height, width: lamp.width * 0.8, height: rect.height - 20 }, "#fff1b3", fade * 0.06 * alpha);
      }
      return true;
    },
    lightPullCord: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const sway = visual.openAmount || 0;
      const lineX = rect.x + rect.width * 0.5 + rect.width * 0.12 * sway;
      const topY = rect.y;
      const knotY = rect.y + rect.height * 0.78;
      helpers.line(ctx, lineX, topY, lineX, knotY, "#b7b3aa", 2, 0.9 * alpha);
      helpers.fillCircle(ctx, lineX, knotY + rect.height * 0.07, rect.width * 0.18, "#d6c7a1", 0.95 * alpha);
      helpers.fillRect(ctx, { x: lineX - rect.width * 0.16, y: knotY + rect.height * 0.1, width: rect.width * 0.32, height: rect.height * 0.08 }, "#b3955e", 0.9 * alpha);
      const glow = visual.glowAlpha || 0;
      if (glow > 0) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.15, y: rect.y + rect.height * 0.72, width: rect.width * 0.7, height: rect.height * 0.24 }, "#f5df8f", glow * 0.18);
      }
      return true;
    },
    closedMuseumDoor: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#2b3340", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#566273", 2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.78, rect.y + rect.height * 0.5, 4, "#c9b37a", 0.8);
      return true;
    },
    playerProxy: () => {
      return false;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
