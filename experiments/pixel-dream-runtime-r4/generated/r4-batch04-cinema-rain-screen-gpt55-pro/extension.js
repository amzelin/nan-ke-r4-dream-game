export const dreamCanvasExtension = {
  id: "r4-batch04-cinema-rain-screen-gpt55-pro-extension",
  entityDrawers: {},
  visualDrawers: {
    oldCinemaWall: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#060914", visual.alpha ?? 1);
      const stain = visual.stain ?? 0.4;
      for (let i = 0; i < 9; i++) {
        const x = rect.x + rect.width * (0.06 + i * 0.115);
        helpers.line(ctx, x, rect.y, x - rect.width * 0.025, rect.y + rect.height, "#111827", 2, 0.35 * stain);
      }
      for (let i = 0; i < 7; i++) {
        const y = rect.y + rect.height * (0.12 + i * 0.105);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y + Math.sin(time * 0.4 + i) * 2, "#1e293b", 1, 0.18 * stain);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.28 }, "#0f172a", 0.7);
      return true;
    },
    cinemaScreenAperture: ({ ctx, rect, visual, time, helpers }) => {
      const rain = helpers.clamp01(visual.rainAmount ?? 0);
      const door = helpers.clamp01(visual.doorAmount ?? 0);
      const refl = helpers.clamp01(visual.reflectionAmount ?? 0);
      const shake = (visual.shake ?? 1) * (1 - door * 0.65);
      const sx = Math.sin(time * 18) * 1.6 * shake + Math.sin(time * 31) * 0.7 * shake;
      const sy = Math.cos(time * 15) * 0.9 * shake;
      const frame = Math.max(10, rect.width * (0.025 + door * 0.035));
      const inner = { x: rect.x + frame, y: rect.y + frame, width: rect.width - frame * 2, height: rect.height - frame * 2 };
      helpers.fillRect(ctx, rect, "#09090b", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + frame * 0.35, y: rect.y + frame * 0.35, width: rect.width - frame * 0.7, height: rect.height - frame * 0.7 }, door > 0.5 ? "#1c1917" : "#111827", 1);
      ctx.save();
      ctx.beginPath();
      if (door > 0.05) {
        const archTop = inner.y + inner.height * (0.04 + 0.06 * (1 - door));
        ctx.moveTo(inner.x + inner.width * 0.12, inner.y + inner.height);
        ctx.lineTo(inner.x + inner.width * 0.12, archTop + inner.height * 0.28);
        ctx.quadraticCurveTo(inner.x + inner.width * 0.5, archTop - inner.height * 0.18 * door, inner.x + inner.width * 0.88, archTop + inner.height * 0.28);
        ctx.lineTo(inner.x + inner.width * 0.88, inner.y + inner.height);
        ctx.closePath();
      } else {
        ctx.rect(inner.x, inner.y, inner.width, inner.height);
      }
      ctx.clip();
      helpers.fillRect(ctx, inner, door > 0.05 ? "#101820" : "#d8d3c7", 1);
      helpers.fillRect(ctx, { x: inner.x + sx, y: inner.y + sy, width: inner.width, height: inner.height * 0.52 }, "#b8b0a0", 0.72 - door * 0.35);
      helpers.fillRect(ctx, { x: inner.x + sx, y: inner.y + inner.height * 0.5 + sy, width: inner.width, height: inner.height * 0.5 }, "#3f3a32", 0.9);
      const laneY = inner.y + inner.height * 0.62;
      helpers.line(ctx, inner.x + inner.width * 0.12 + sx, inner.y + inner.height * 0.55 + sy, inner.x + inner.width * 0.33, inner.y + inner.height, "#6b6459", inner.width * 0.025, 0.8);
      helpers.line(ctx, inner.x + inner.width * 0.82 + sx, inner.y + inner.height * 0.54 + sy, inner.x + inner.width * 0.61, inner.y + inner.height, "#6b6459", inner.width * 0.022, 0.75);
      for (let i = 0; i < 5; i++) {
        const bx = inner.x + inner.width * (0.05 + i * 0.18) + sx * (1 + i * 0.1);
        const bw = inner.width * (0.12 + (i % 2) * 0.04);
        const bh = inner.height * (0.34 + (i % 3) * 0.06);
        helpers.fillRect(ctx, { x: bx, y: laneY - bh + sy, width: bw, height: bh }, i % 2 ? "#70675a" : "#5b554d", 0.88);
        helpers.strokeRect(ctx, { x: bx, y: laneY - bh + sy, width: bw, height: bh }, "#2b2925", 1);
        helpers.fillRect(ctx, { x: bx + bw * 0.18, y: laneY - bh * 0.72 + sy, width: bw * 0.28, height: bh * 0.18 }, "#1f2937", 0.45);
      }
      for (let i = 0; i < 14; i++) {
        const scanY = inner.y + ((i * 19 + time * 18) % inner.height);
        helpers.line(ctx, inner.x, scanY, inner.x + inner.width, scanY, "#f8fafc", 1, 0.045 * (1 - door * 0.25));
      }
      if (rain > 0.01) {
        for (let i = 0; i < 32; i++) {
          const rx = inner.x + ((i * 37 + time * 55) % inner.width);
          const ry = inner.y + ((i * 23 + time * (90 + i % 5 * 12)) % inner.height);
          helpers.line(ctx, rx, ry, rx - inner.width * 0.025, ry + inner.height * 0.13, "#9bd3e6", 1.2, 0.16 + rain * 0.48);
        }
        helpers.fillRect(ctx, { x: inner.x, y: inner.y + inner.height * 0.83, width: inner.width, height: inner.height * 0.17 }, "#1e3a4a", 0.2 * rain);
      }
      if (refl > 0.01) {
        const baseY = inner.y + inner.height * 0.64;
        for (let i = 0; i < 4; i++) {
          const cx = inner.x + inner.width * (0.24 + i * 0.13);
          helpers.fillRect(ctx, { x: cx, y: baseY + Math.sin(time * 2 + i) * 2, width: inner.width * 0.08, height: inner.height * 0.12 }, "#7f1d1d", 0.22 * refl);
          helpers.line(ctx, cx, baseY + inner.height * 0.13, cx - inner.width * 0.06, inner.y + inner.height, "#dc2626", 3, 0.13 * refl);
        }
      }
      ctx.restore();
      helpers.strokeRect(ctx, { x: rect.x + frame * 0.4, y: rect.y + frame * 0.4, width: rect.width - frame * 0.8, height: rect.height - frame * 0.8 }, door > 0.05 ? "#3f2f25" : "#cbd5e1", 3 + door * 5);
      helpers.strokeRect(ctx, rect, "#030712", Math.max(4, frame * 0.45));
      if ((visual.glowAlpha ?? 0) > 0) helpers.strokeRect(ctx, inner, "#93c5fd", 2, visual.glowAlpha);
      return true;
    },
    screenPullRope: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      const wet = helpers.clamp01(visual.wetness ?? 0);
      const tug = visual.tugAmount ?? 0;
      const doorPull = helpers.clamp01(visual.doorPull ?? 0);
      const cx = rect.x + rect.width * 0.5 + Math.sin(time * 3.2) * rect.width * 0.035 * tug;
      const topY = rect.y;
      const knotY = rect.y + rect.height * (0.73 + 0.08 * Math.min(1.4, tug));
      helpers.line(ctx, cx - rect.width * 0.18, topY, cx, rect.y + rect.height * 0.23, "#6b5f4d", 3, a);
      helpers.line(ctx, cx, rect.y + rect.height * 0.23, cx + rect.width * 0.08 * Math.sin(time * 2 + tug), knotY, wet > 0.4 ? "#8fb8c7" : "#9a8868", 3.5, a);
      helpers.line(ctx, cx + rect.width * 0.16, topY + rect.height * 0.02, cx, rect.y + rect.height * 0.23, "#5b4d3d", 2, 0.8 * a);
      helpers.fillCircle(ctx, cx, knotY, rect.width * 0.13, wet > 0.5 ? "#6ba4b8" : "#7c684d", a);
      helpers.fillRect(ctx, { x: cx - rect.width * 0.18, y: knotY + rect.height * 0.035, width: rect.width * 0.36, height: rect.height * 0.075 }, wet > 0.5 ? "#4f7f8d" : "#6b5b44", a);
      if (wet > 0.01) {
        for (let i = 0; i < 4; i++) {
          const dx = rect.width * (-0.12 + i * 0.08);
          helpers.line(ctx, cx + dx, knotY + rect.height * 0.1, cx + dx * 0.8, knotY + rect.height * (0.16 + 0.1 * wet), "#bae6fd", 1, 0.28 * wet * a);
        }
      }
      if (doorPull > 0.01) {
        helpers.line(ctx, rect.x + rect.width * 0.12, rect.y + rect.height * 0.08, rect.x + rect.width * 0.88, rect.y + rect.height * 0.08, "#93c5fd", 2, 0.18 * doorPull);
        helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.02, width: rect.width * 0.64, height: rect.height * 0.16 }, "#3f2f25", 2, 0.45 * doorPull);
      }
      return true;
    },
    projectorBeamDust: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0.6;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rect.x, rect.y + rect.height * 0.58);
      ctx.lineTo(rect.x + rect.width, rect.y);
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height * 0.78);
      ctx.closePath();
      ctx.clip();
      helpers.fillRect(ctx, rect, "#dbeafe", 0.06 * a);
      for (let i = 0; i < 55; i++) {
        const px = rect.x + ((i * 73 + time * (10 + (visual.driftX ?? 0) * 18)) % rect.width);
        const py = rect.y + ((i * 41 + Math.sin(time * 0.6 + i) * 12 + (visual.driftY ?? 0) * time * 8) % rect.height);
        const r = 0.8 + (i % 4) * 0.45;
        helpers.fillCircle(ctx, px, py, r, "#f8fafc", a * (0.18 + (i % 5) * 0.025));
      }
      ctx.restore();
      return true;
    },
    redSeatRow: ({ ctx, rect, visual, time, helpers }) => {
      const seats = 5;
      for (let i = 0; i < seats; i++) {
        const gap = rect.width * 0.025;
        const sw = (rect.width - gap * (seats - 1)) / seats;
        const x = rect.x + i * (sw + gap);
        const y = rect.y + Math.sin(time * 0.7 + i) * 0.8;
        helpers.fillRect(ctx, { x, y: y + rect.height * 0.05, width: sw, height: rect.height * 0.58 }, "#7f1d1d", visual.alpha ?? 1);
        helpers.fillRect(ctx, { x: x + sw * 0.08, y: y + rect.height * 0.12, width: sw * 0.84, height: rect.height * 0.38 }, "#b91c1c", 0.72);
        helpers.fillRect(ctx, { x: x + sw * 0.05, y: y + rect.height * 0.56, width: sw * 0.9, height: rect.height * 0.28 }, "#450a0a", 0.95);
        helpers.line(ctx, x + sw * 0.18, y + rect.height * 0.84, x + sw * 0.12, rect.y + rect.height, "#111827", 3, 0.9);
        helpers.line(ctx, x + sw * 0.82, y + rect.height * 0.84, x + sw * 0.88, rect.y + rect.height, "#111827", 3, 0.9);
      }
      return true;
    },
    seatShadowFigures: ({ ctx, rect, visual, time, helpers }) => {
      const stretch = visual.stretch ?? 0;
      const a = visual.alpha ?? 0.2;
      for (let i = 0; i < 5; i++) {
        const w = rect.width * (0.105 + stretch * 0.055);
        const h = rect.height * (0.45 + stretch * 0.9);
        const x = rect.x + rect.width * (0.04 + i * 0.16) - stretch * i * 4;
        const y = rect.y + rect.height * 0.06;
        helpers.fillRect(ctx, { x, y, width: w, height: h }, "#020617", a * 0.75);
        helpers.fillCircle(ctx, x + w * 0.52, y + h * 0.08, Math.min(w, h) * 0.2, "#020617", a * (visual.density ?? 0.5));
        helpers.line(ctx, x + w * 0.5, y + h * 0.35, x + w * (0.3 + Math.sin(time + i) * 0.04), y + h, "#020617", 5, a * 0.8);
      }
      return true;
    },
    screenRainSpill: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0;
      const depth = visual.depth ?? 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * (0.05 + depth * 0.1) }, "#93c5fd", 0.28 * a);
      for (let i = 0; i < 36; i++) {
        const x = rect.x + rect.width * ((i * 0.071 + Math.sin(i) * 0.013) % 1);
        const len = rect.height * (0.18 + ((i % 7) / 7) * 0.5) * depth;
        const y = rect.y + ((time * (45 + i % 6 * 8) + i * 11) % Math.max(8, rect.height * 0.55));
        helpers.line(ctx, x, rect.y, x + Math.sin(time * 2 + i) * 3, rect.y + y % (len + rect.height * 0.15), "#bae6fd", 1.5, a * 0.45);
      }
      const pool = { x: rect.x - rect.width * 0.08, y: rect.y + rect.height * (0.58 - depth * 0.08), width: rect.width * 1.16, height: rect.height * (0.28 + depth * 0.16) };
      helpers.fillRect(ctx, pool, "#0e7490", 0.22 * a);
      for (let i = 0; i < 9; i++) {
        const yy = pool.y + pool.height * (0.15 + i * 0.08);
        helpers.line(ctx, pool.x + Math.sin(time * 1.7 + i) * 8, yy, pool.x + pool.width * (0.7 + 0.02 * i), yy + Math.sin(time * 2 + i) * 2, "#67e8f9", 1, a * 0.22);
      }
      return true;
    },
    aisleFloorGloss: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 0.1;
      helpers.fillRect(ctx, rect, "#0f2533", a);
      for (let i = 0; i < 8; i++) {
        const y = rect.y + rect.height * (0.18 + i * 0.09);
        helpers.line(ctx, rect.x + rect.width * 0.06, y, rect.x + rect.width * (0.75 + Math.sin(time + i) * 0.04), y + Math.sin(time * 2 + i) * 1.5, "#7dd3fc", 1, a * 0.35);
      }
      const refl = visual.reflectionAmount ?? 0;
      if (refl > 0.01) {
        for (let i = 0; i < 4; i++) {
          helpers.fillRect(ctx, { x: rect.x + rect.width * (0.24 + i * 0.08), y: rect.y + rect.height * 0.18, width: rect.width * 0.045, height: rect.height * 0.58 }, "#991b1b", 0.18 * refl);
        }
      }
      return true;
    },
    usherDoorTicket: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#0b1120", 0.25);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.22, y: rect.y, width: rect.width * 0.7, height: rect.height }, "#111827", 0.92);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.22, y: rect.y, width: rect.width * 0.7, height: rect.height }, "#334155", 2);
      const ux = rect.x + rect.width * 0.34;
      const uy = rect.y + rect.height * 0.24;
      helpers.fillCircle(ctx, ux + rect.width * 0.2, uy, rect.width * 0.11, "#c7a98b", 1);
      helpers.fillRect(ctx, { x: ux + rect.width * 0.1, y: uy + rect.height * 0.1, width: rect.width * 0.22, height: rect.height * 0.48 }, "#1f2937", 1);
      helpers.line(ctx, ux + rect.width * 0.14, uy + rect.height * 0.22, ux - rect.width * 0.02, uy + rect.height * 0.42, "#1f2937", 5, 1);
      helpers.line(ctx, ux + rect.width * 0.31, uy + rect.height * 0.22, ux + rect.width * 0.48, uy + rect.height * 0.42, "#1f2937", 5, 1);
      const tear = helpers.clamp01(visual.ticketTear ?? 0);
      const wet = visual.wetness ?? 0.15;
      const ty = uy + rect.height * 0.42;
      const tx = ux + rect.width * 0.1;
      const tw = rect.width * 0.38;
      const th = rect.height * 0.08;
      helpers.fillRect(ctx, { x: tx - tear * tw * 0.18, y: ty + tear * th * 0.6, width: tw * 0.48, height: th }, "#d6d3d1", 1);
      helpers.fillRect(ctx, { x: tx + tw * 0.52 + tear * tw * 0.18, y: ty - tear * th * 0.6, width: tw * 0.48, height: th }, "#d6d3d1", 1);
      helpers.line(ctx, tx + tw * 0.5, ty, tx + tw * 0.5 + Math.sin(time * 5) * tear * 4, ty + th, "#64748b", 1, 0.7 + wet * 0.3);
      if (wet > 0.3) {
        for (let i = 0; i < 4; i++) helpers.line(ctx, tx + tw * (0.2 + i * 0.18), ty + th, tx + tw * (0.18 + i * 0.18), ty + th + rect.height * 0.05 * wet, "#bae6fd", 1, 0.35 * wet);
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
