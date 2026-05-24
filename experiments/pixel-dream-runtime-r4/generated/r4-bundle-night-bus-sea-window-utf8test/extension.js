export const dreamCanvasExtension = {
  id: 'r4-bundle-night-bus-sea-window-utf8test-extension',
  visualDrawers: {
    busWindowSeaScene: ({ ctx, rect, visual, time, flags, helpers }) => {
      const x = rect.x;
      const y = rect.y;
      const w = rect.width;
      const h = rect.height;
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      const stage = flags.ring3 ? 3 : flags.ring2 ? 2 : flags.ring1 ? 1 : 0;
      const seaLevel = stage === 0 ? 0.24 : stage === 1 ? 0.36 : stage === 2 ? 0.56 : 0.9;
      const darkness = stage === 0 ? 0.12 : stage === 1 ? 0.18 : stage === 2 ? 0.26 : 0.86;
      const platformAlpha = stage === 3 ? 1 : 0;
      const buoyGlow = stage === 0 ? 0.28 : stage === 1 ? 0.34 : stage === 2 ? 0.4 : 0.14;
      helpers.fillRect(ctx, rect, '#111827', 0.92 * alpha);
      const framePadX = w * 0.04;
      const framePadY = h * 0.14;
      const gap = w * 0.025;
      const apertureW = (w - framePadX * 2 - gap * 2) / 3;
      const apertureH = h * 0.62;
      const apertureY = y + h * 0.16;
      const drawAperture = (ax, index) => {
        const ar = { x: ax, y: apertureY, width: apertureW, height: apertureH };
        helpers.fillRect(ctx, ar, '#07101b', alpha);
        ctx.save();
        ctx.beginPath();
        ctx.rect(ar.x, ar.y, ar.width, ar.height);
        ctx.clip();
        helpers.fillRect(ctx, { x: ar.x, y: ar.y, width: ar.width, height: ar.height }, '#08111f', alpha);
        helpers.fillRect(ctx, { x: ar.x, y: ar.y + ar.height * 0.08, width: ar.width, height: ar.height * 0.18 }, '#0b1730', 0.35 * alpha);
        const seaTop = ar.y + ar.height * (1 - seaLevel);
        helpers.fillRect(ctx, { x: ar.x, y: seaTop, width: ar.width, height: ar.y + ar.height - seaTop }, '#0c2940', 0.98 * alpha);
        const waveShift = ((time * 32) + index * 17) % (ar.width + 60);
        helpers.line(ctx, ar.x - 30 + waveShift, seaTop + 6, ar.x + 30 + waveShift, seaTop + 2, '#8ad7ff', 2, 0.45 * alpha);
        helpers.line(ctx, ar.x + ar.width - 80 - waveShift * 0.35, seaTop + 18, ar.x + ar.width - 20 - waveShift * 0.35, seaTop + 14, '#7cc6f2', 2, 0.26 * alpha);
        helpers.line(ctx, ar.x + 12, seaTop + ar.height * 0.16, ar.x + ar.width - 12, seaTop + ar.height * 0.16, '#5eb4dd', 1, 0.12 * alpha);
        const drift = ((time * 70) + index * 110) % (ar.width + 120);
        const b1x = ar.x + ar.width + 40 - drift;
        const b2x = ar.x + ar.width + 140 - drift;
        const b3x = ar.x + ar.width + 240 - drift;
        const buoyY1 = seaTop - 22;
        const buoyY2 = seaTop - 12;
        const buoyY3 = seaTop - 28;
        helpers.line(ctx, b1x, buoyY1, b1x, buoyY1 + 34, '#94a3b8', 2, 0.5 * alpha);
        helpers.fillCircle(ctx, b1x, buoyY1, 4, '#f8d36a', buoyGlow * alpha);
        helpers.line(ctx, b2x, buoyY2, b2x, buoyY2 + 26, '#94a3b8', 2, 0.45 * alpha);
        helpers.fillCircle(ctx, b2x, buoyY2, 3.5, '#f8d36a', buoyGlow * 0.8 * alpha);
        helpers.line(ctx, b3x, buoyY3, b3x, buoyY3 + 36, '#94a3b8', 2, 0.35 * alpha);
        helpers.fillCircle(ctx, b3x, buoyY3, 3, '#f8d36a', buoyGlow * 0.65 * alpha);
        const pAlpha = helpers.clamp01(platformAlpha) * alpha;
        if (pAlpha > 0.001) {
          const px = ar.x + ar.width * 0.74;
          const py = ar.y + ar.height * 0.56;
          helpers.fillRect(ctx, { x: px, y: py, width: ar.width * 0.16, height: 6 }, '#e5e7eb', 0.75 * pAlpha);
          helpers.line(ctx, px + ar.width * 0.03, py, px + ar.width * 0.03, py - 22, '#d1d5db', 2, 0.8 * pAlpha);
          helpers.fillCircle(ctx, px + ar.width * 0.03, py - 24, 4, '#fff4b0', 0.95 * pAlpha);
          helpers.line(ctx, px + ar.width * 0.11, py, px + ar.width * 0.11, py - 16, '#d1d5db', 2, 0.65 * pAlpha);
          helpers.fillCircle(ctx, px + ar.width * 0.11, py - 18, 3, '#fff4b0', 0.7 * pAlpha);
        }
        helpers.fillRect(ctx, { x: ar.x, y: ar.y, width: ar.width, height: ar.height }, '#02111d', darkness * 0.55 * alpha);
        ctx.restore();
        helpers.strokeRect(ctx, ar, '#9ca3af', 4);
        helpers.fillRect(ctx, { x: ar.x + 2, y: ar.y + 2, width: ar.width - 4, height: 12 }, '#ffffff', 0.04 * alpha);
      };
      drawAperture(x + framePadX, 0);
      drawAperture(x + framePadX + apertureW + gap, 1);
      drawAperture(x + framePadX + (apertureW + gap) * 2, 2);
      helpers.fillRect(ctx, { x: x, y: y, width: w, height: h * 0.08 }, '#0f172a', 0.95 * alpha);
      helpers.fillRect(ctx, { x: x, y: y + h * 0.82, width: w, height: h * 0.18 }, '#0f172a', 0.95 * alpha);
      helpers.fillRect(ctx, { x: x + w * 0.32, y: y + h * 0.12, width: 12, height: h * 0.64 }, '#374151', 0.95 * alpha);
      helpers.fillRect(ctx, { x: x + w * 0.655, y: y + h * 0.12, width: 12, height: h * 0.64 }, '#374151', 0.95 * alpha);
      return true;
    },
    ceilingLampStrip: ({ ctx, rect, flags, helpers }) => {
      const b = flags.ring3 ? 0.08 : 1;
      helpers.fillRect(ctx, rect, '#1f2937', 0.9);
      helpers.fillRect(ctx, { x: rect.x + 4, y: rect.y + 4, width: rect.width - 8, height: rect.height - 8 }, '#f8fafc', 0.15 + b * 0.45);
      helpers.fillRect(ctx, { x: rect.x - 10, y: rect.y + rect.height, width: rect.width + 20, height: rect.height * 2.4 }, '#fff7cc', b * 0.08);
      return true;
    },
    handrailBar: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.42, width: rect.width, height: 8 }, '#9ca3af', 0.95);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.42, width: rect.width, height: 3 }, '#e5e7eb', 0.45);
      return true;
    },
    verticalPole: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#9ca3af', 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y, width: rect.width * 0.22, height: rect.height }, '#e5e7eb', 0.32);
      return true;
    },
    busSeatBench: ({ ctx, rect, helpers }) => {
      const backH = rect.height * 0.44;
      const seatH = rect.height * 0.24;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: backH }, '#4b5563', 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + backH - 6, width: rect.width, height: seatH }, '#6b7280', 1);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: backH - 18 }, '#7c3aed', 0.16);
      helpers.line(ctx, rect.x + rect.width * 0.22, rect.y + backH + seatH - 2, rect.x + rect.width * 0.18, rect.y + rect.height, '#9ca3af', 4, 1);
      helpers.line(ctx, rect.x + rect.width * 0.78, rect.y + backH + seatH - 2, rect.x + rect.width * 0.82, rect.y + rect.height, '#9ca3af', 4, 1);
      return true;
    },
    driverSilhouette: ({ ctx, rect, time, helpers }) => {
      const sway = Math.sin(time * 1.4) * 2;
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.18, rect.width * 0.18, '#0b0f16', 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.26 + sway * 0.15, y: rect.y + rect.height * 0.3, width: rect.width * 0.46, height: rect.height * 0.46 }, '#0b0f16', 1);
      helpers.line(ctx, rect.x + rect.width * 0.48, rect.y + rect.height * 0.64, rect.x + rect.width * 0.42, rect.y + rect.height * 0.96, '#0b0f16', 7, 1);
      helpers.line(ctx, rect.x + rect.width * 0.58, rect.y + rect.height * 0.64, rect.x + rect.width * 0.64, rect.y + rect.height * 0.96, '#0b0f16', 7, 1);
      return true;
    },
    busBell: ({ ctx, rect, visual, time, flags, helpers }) => {
      const stage = flags.ring3 ? 3 : flags.ring2 ? 2 : flags.ring1 ? 1 : (visual.ringStage == null ? 0 : visual.ringStage);
      const glow = stage === 0 ? 0.18 : stage === 1 ? 0.62 : stage === 2 ? 0.82 : 1;
      const pulse = 0.84 + Math.sin(time * 8) * 0.08;
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.5, '#1f2937', 0.95);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.34, '#f59e0b', 0.95);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.5, rect.width * 0.48, '#fde68a', glow * pulse);
      helpers.line(ctx, rect.x + rect.width * 0.34, rect.y + rect.height * 0.52, rect.x + rect.width * 0.66, rect.y + rect.height * 0.52, '#7c2d12', 2, 0.8);
      if (stage > 0) {
        helpers.line(ctx, rect.x + rect.width * 0.22, rect.y + rect.height * 0.26, rect.x + rect.width * 0.1, rect.y + rect.height * 0.14, '#fde68a', 2, 0.55);
        helpers.line(ctx, rect.x + rect.width * 0.78, rect.y + rect.height * 0.26, rect.x + rect.width * 0.9, rect.y + rect.height * 0.14, '#fde68a', 2, 0.55);
      }
      if (stage > 1) {
        helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.5, rect.x + rect.width * 0.02, rect.y + rect.height * 0.5, '#fde68a', 2, 0.5);
        helpers.line(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.5, rect.x + rect.width * 0.98, rect.y + rect.height * 0.5, '#fde68a', 2, 0.5);
      }
      if (stage > 2) {
        helpers.line(ctx, rect.x + rect.width * 0.28, rect.y + rect.height * 0.82, rect.x + rect.width * 0.16, rect.y + rect.height * 0.94, '#fde68a', 2, 0.45);
        helpers.line(ctx, rect.x + rect.width * 0.72, rect.y + rect.height * 0.82, rect.x + rect.width * 0.84, rect.y + rect.height * 0.94, '#fde68a', 2, 0.45);
      }
      return true;
    },
    hangingBellCord: ({ ctx, rect, flags, time, helpers }) => {
      const stage = flags.ring3 ? 3 : flags.ring2 ? 2 : flags.ring1 ? 1 : 0;
      const topX = rect.x + rect.width * 0.5;
      const topY = rect.y;
      const bottomY = rect.y + rect.height * 0.84;
      const sway = stage === 0 ? Math.sin(time * 1.6) * rect.width * 0.04 : Math.sin(time * 10) * rect.width * (0.08 + stage * 0.02);
      helpers.line(ctx, topX, topY, topX + sway, bottomY, '#d1d5db', 3, 0.95);
      helpers.line(ctx, topX + 3, topY, topX + sway + 3, bottomY, '#f8fafc', 1, 0.35);
      helpers.fillCircle(ctx, topX + sway, bottomY + rect.height * 0.06, rect.width * 0.28, '#f59e0b', 0.95);
      helpers.fillCircle(ctx, topX + sway, bottomY + rect.height * 0.06, rect.width * 0.42, '#fde68a', stage === 0 ? 0.12 : 0.28 + stage * 0.16);
      return true;
    },
    foregroundEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#020617', 0.92);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: 4, height: rect.height }, '#64748b', 0.45);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
