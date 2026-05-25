export const dreamCanvasExtension = {
  id: "r4-detemplate-plus-clinic-radio-extension",
  visualDrawers: {
    clinicWall: ({ ctx, rect, visual, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      helpers.fillRect(ctx, rect, "#a8a29e", visual.alpha ?? 1);
      const stripes = 8;
      for (let i = 0; i < stripes; i++) {
        const sx = x + (w / stripes) * i;
        helpers.line(ctx, sx, y, sx, y + h, i % 2 === 0 ? "#bdb7b1" : "#9f988f", 2, 0.22);
      }
      for (let i = 1; i < 6; i++) {
        const yy = y + h * (i / 6);
        helpers.line(ctx, x, yy, x + w, yy, "#8d877f", 1, 0.08);
      }
      const bulge = visual.bulge ?? 0;
      const ear = visual.ear ?? 0;
      if (bulge > 0.01) {
        const bx = x + w * 0.84;
        const by = y + h * 0.42;
        const bw = w * 0.16;
        const bh = h * 0.34;
        helpers.fillCircle(ctx, bx, by + bh * 0.18, bw * (0.34 + bulge * 0.08), "#c8c1ba", 0.08 + bulge * 0.08);
        helpers.fillCircle(ctx, bx + bw * 0.16, by + bh * 0.4, bw * (0.28 + bulge * 0.06), "#d3ccc5", 0.07 + bulge * 0.06);
        if (ear > 0.01) {
          helpers.fillCircle(ctx, bx + bw * 0.11, by + bh * 0.45, bw * 0.18, "#8f776d", ear * 0.18);
        }
      }
      return true;
    },
    floorStrip: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#5b504b", visual.alpha ?? 1);
      const boards = 10;
      for (let i = 0; i <= boards; i++) {
        const xx = rect.x + (rect.width / boards) * i;
        helpers.line(ctx, xx, rect.y, xx, rect.y + rect.height, "#3f3633", 1, 0.3);
      }
      helpers.line(ctx, rect.x, rect.y + 4, rect.x + rect.width, rect.y + 4, "#8b7e78", 2, 0.25);
      return true;
    },
    radioTable: ({ ctx, rect, helpers }) => {
      const top = { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.16 };
      helpers.fillRect(ctx, top, "#6b4f3f", 1);
      helpers.strokeRect(ctx, top, "#3e2b22", 2);
      const legW = rect.width * 0.12;
      const leftLeg = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.16, width: legW, height: rect.height * 0.84 };
      const rightLeg = { x: rect.x + rect.width * 0.76, y: rect.y + rect.height * 0.16, width: legW, height: rect.height * 0.84 };
      helpers.fillRect(ctx, leftLeg, "#4b3429", 1);
      helpers.fillRect(ctx, rightLeg, "#4b3429", 1);
      return true;
    },
    oldRadio: ({ ctx, rect, visual, time, flags, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.3);
      helpers.fillRect(ctx, rect, "#5b4638", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#2b211c", 3);
      const grill = { x: x + w * 0.08, y: y + h * 0.18, width: w * 0.5, height: h * 0.58 };
      helpers.fillRect(ctx, grill, "#7b6858", 1);
      for (let i = 0; i < 7; i++) {
        const gy = grill.y + grill.height * (i / 6);
        helpers.line(ctx, grill.x + 3, gy, grill.x + grill.width - 3, gy, "#43342c", 1, 0.5);
      }
      const panel = { x: x + w * 0.63, y: y + h * 0.16, width: w * 0.25, height: h * 0.62 };
      helpers.fillRect(ctx, panel, "#2f3e4d", 1);
      helpers.strokeRect(ctx, panel, "#aab4bf", 1);
      const knobCx = x + w * 0.79;
      const knobCy = y + h * 0.78;
      helpers.fillCircle(ctx, knobCx, knobCy, w * 0.09, "#d1b37b", 1);
      helpers.fillCircle(ctx, knobCx, knobCy, w * 0.05, "#7c5f35", 1);
      const step = visual.dialStep ?? 0;
      const angle = -1.0 + step * 0.55 + (flags.wallpaper_listening ? 0.08 * Math.sin(time * 6) : 0);
      const rx = knobCx + Math.cos(angle) * w * 0.065;
      const ry = knobCy + Math.sin(angle) * w * 0.065;
      helpers.line(ctx, knobCx, knobCy, rx, ry, "#2c241c", 3, 1);
      const glow = visual.glowAlpha ?? 0;
      helpers.fillCircle(ctx, panel.x + panel.width * 0.32, panel.y + panel.height * 0.35, w * 0.03, "#a6e3ff", glow * (0.6 + pulse * 0.4));
      return true;
    },
    waitingBench: ({ ctx, rect, helpers }) => {
      const seat = { x: rect.x, y: rect.y + rect.height * 0.34, width: rect.width, height: rect.height * 0.18 };
      const back = { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.06, width: rect.width * 0.92, height: rect.height * 0.26 };
      helpers.fillRect(ctx, back, "#6f7c86", 1);
      helpers.fillRect(ctx, seat, "#7f8c96", 1);
      helpers.strokeRect(ctx, back, "#45515a", 2);
      helpers.strokeRect(ctx, seat, "#45515a", 2);
      for (let i = 0; i < 4; i++) {
        const lx = rect.x + rect.width * (0.1 + i * 0.24);
        helpers.line(ctx, lx, rect.y + rect.height * 0.52, lx, rect.y + rect.height, "#40484f", 4, 1);
      }
      return true;
    },
    shadowPatient: ({ ctx, rect, visual, time, flags, helpers }) => {
      const pose = Math.round(visual.pose ?? 0);
      const dx = visual.driftX ?? 0;
      const dy = visual.driftY ?? 0;
      const x = rect.x + dx;
      const y = rect.y + dy;
      const w = rect.width;
      const h = rect.height;
      const sway = flags.wallpaper_listening ? Math.sin(time * 2.4) * 2 : Math.sin(time * 1.2) * 1;
      const color = "#0b0f16";
      const alpha = 0.58;
      let headX = x + w * 0.5;
      let headY = y + h * 0.2;
      let bodyTopX = x + w * 0.5;
      let bodyTopY = y + h * 0.34;
      let hipX = x + w * 0.52;
      let hipY = y + h * 0.66;
      let knee1X = x + w * 0.42;
      let knee1Y = y + h * 0.86;
      let knee2X = x + w * 0.63;
      let knee2Y = y + h * 0.84;
      let arm1X = x + w * 0.35;
      let arm1Y = y + h * 0.52;
      let arm2X = x + w * 0.66;
      let arm2Y = y + h * 0.55;
      if (pose === 1) {
        headX = x + w * 0.46; headY = y + h * 0.2;
        bodyTopX = x + w * 0.47; hipX = x + w * 0.48;
        knee1X = x + w * 0.36; knee2X = x + w * 0.58;
        arm1X = x + w * 0.28; arm2X = x + w * 0.55;
      } else if (pose === 2) {
        headX = x + w * 0.56; headY = y + h * 0.19;
        bodyTopX = x + w * 0.54; hipX = x + w * 0.56;
        knee1X = x + w * 0.46; knee2X = x + w * 0.68;
        arm1X = x + w * 0.43; arm2X = x + w * 0.72;
      } else if (pose === 3) {
        headX = x + w * 0.5; headY = y + h * 0.16;
        bodyTopX = x + w * 0.5; hipX = x + w * 0.51;
        knee1X = x + w * 0.44; knee2X = x + w * 0.59;
        arm1X = x + w * 0.38; arm2X = x + w * 0.62;
        arm1Y = y + h * 0.5; arm2Y = y + h * 0.5;
      } else if (pose === 4) {
        headX = x + w * 0.53; headY = y + h * 0.18;
        bodyTopX = x + w * 0.55; hipX = x + w * 0.57;
        knee1X = x + w * 0.47; knee2X = x + w * 0.66;
        arm1X = x + w * 0.46; arm2X = x + w * 0.74;
      }
      helpers.fillCircle(ctx, headX + sway, headY, w * 0.09, color, alpha);
      helpers.line(ctx, bodyTopX + sway, bodyTopY, hipX + sway, hipY, color, 12, alpha);
      helpers.line(ctx, bodyTopX + sway, bodyTopY + h * 0.05, arm1X + sway, arm1Y, color, 9, alpha);
      helpers.line(ctx, bodyTopX + sway, bodyTopY + h * 0.04, arm2X + sway, arm2Y, color, 9, alpha);
      helpers.line(ctx, hipX + sway, hipY, knee1X + sway, knee1Y, color, 10, alpha);
      helpers.line(ctx, hipX + sway, hipY, knee2X + sway, knee2Y, color, 10, alpha);
      helpers.fillCircle(ctx, x + w * 0.5, y + h * 0.95, w * 0.18, "#000000", 0.12);
      return true;
    },
    wallBulge: ({ ctx, rect, visual, time, flags, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      const bulge = visual.bulge ?? 0;
      if (bulge <= 0.001) {
        return true;
      }
      const breathe = flags.wallpaper_listening ? 0.04 * Math.sin(time * 2.1) : 0;
      helpers.fillCircle(ctx, x + w * 0.56, y + h * 0.48, w * (0.22 + bulge * 0.06 + breathe), "#d8d0c7", 0.18 + bulge * 0.2);
      helpers.fillCircle(ctx, x + w * 0.66, y + h * 0.42, w * (0.16 + bulge * 0.04), "#cabfb5", 0.14 + bulge * 0.16);
      const ear = visual.ear ?? 0;
      if (ear > 0.01) {
        helpers.fillCircle(ctx, x + w * 0.69, y + h * 0.47, w * 0.085, "#8e7468", ear * 0.55);
        helpers.fillCircle(ctx, x + w * 0.705, y + h * 0.47, w * 0.04, "#6b544c", ear * 0.45);
        helpers.line(ctx, x + w * 0.66, y + h * 0.5, x + w * 0.73, y + h * 0.54, "#7b6459", 2, ear * 0.35);
      }
      return true;
    },
    ceilingLight: ({ ctx, rect, visual, time, flags, helpers }) => {
      const x = rect.x, y = rect.y, w = rect.width, h = rect.height;
      helpers.line(ctx, x + w * 0.5, y - 18, x + w * 0.5, y + h * 0.15, "#5f6770", 2, 1);
      const lamp = { x: x + w * 0.18, y: y + h * 0.15, width: w * 0.64, height: h * 0.28 };
      helpers.fillRect(ctx, lamp, "#d8dde2", 0.85);
      helpers.strokeRect(ctx, lamp, "#7b8792", 2);
      const flickerBase = visual.glowAlpha ?? 0.2;
      const flicker = flickerBase * (0.8 + 0.2 * Math.sin(time * 7 + (flags.wallpaper_listening ? 1.2 : 0)));
      helpers.fillCircle(ctx, x + w * 0.5, y + h * 0.45, w * 0.38, "#d8f1c9", flicker * 0.28);
      return true;
    },
    edgeMask: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#05070b", visual.alpha ?? 0.5);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
