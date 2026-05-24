export const dreamCanvasExtension = {
  id: "r4-quality-night-bus-sea-window-baseline-extension",
  visualDrawers: {
    busFloor: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#1f2937", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.16 }, "#374151", 1);
      for (let i = 0; i < 9; i += 1) {
        const x = rect.x + (rect.width / 9) * i;
        helpers.line(ctx, x, rect.y + rect.height * 0.18, x + rect.width * 0.06, rect.y + rect.height, "#111827", 2, 0.22);
      }
      return true;
    },
    busSeat: ({ ctx, rect, visual, helpers }) => {
      const curve = (visual.openAmount || 0) * rect.height * 0.08;
      const base = { x: rect.x, y: rect.y + rect.height * 0.46, width: rect.width, height: rect.height * 0.54 };
      const back = { x: rect.x + rect.width * 0.06, y: rect.y, width: rect.width * 0.88, height: rect.height * 0.62 };
      helpers.fillRect(ctx, back, "#2f3b52", 1);
      helpers.fillRect(ctx, { x: back.x + 6, y: back.y + 6, width: back.width - 12, height: back.height * 0.66 }, "#475569", 1);
      helpers.fillRect(ctx, base, "#243041", 1);
      helpers.fillRect(ctx, { x: base.x + 6, y: base.y + 6, width: base.width - 12, height: base.height * 0.46 + curve }, "#3b4a61", 1);
      helpers.strokeRect(ctx, back, "#94a3b8", 2);
      helpers.strokeRect(ctx, base, "#94a3b8", 2);
      return true;
    },
    aislePole: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#9ca3af", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y, width: rect.width * 0.18, height: rect.height }, "#e5e7eb", 0.35);
      return true;
    },
    stopCord: ({ ctx, rect, visual, time, flags, helpers }) => {
      const pullState = Math.max(
        helpers.progress(flags, time, "ring_once", 0.28, 0),
        helpers.progress(flags, time, "ring_twice", 0.28, 0),
        helpers.progress(flags, time, "ring_final", 0.32, 0),
        visual.pull || 0
      );
      const glow = visual.glowAlpha || 0;
      const anchorX = rect.x + rect.width * 0.5;
      const topY = rect.y;
      const bottomY = rect.y + rect.height * 0.82 + pullState * rect.height * 0.06;
      const cordSwing = Math.sin(time * 8) * rect.width * 0.03 * pullState;
      const x2 = anchorX + cordSwing;
      helpers.fillCircle(ctx, anchorX, topY + rect.height * 0.05, rect.width * 0.12, "#94a3b8", 1);
      helpers.line(ctx, anchorX, topY + rect.height * 0.06, x2, bottomY, "#e5e7eb", 3, 0.95);
      helpers.line(ctx, anchorX + rect.width * 0.08, topY + rect.height * 0.06, x2 + rect.width * 0.08, bottomY - rect.height * 0.02, "#cbd5e1", 1, 0.35);
      helpers.fillCircle(ctx, x2, bottomY, rect.width * 0.18, "#f59e0b", 0.95);
      helpers.fillCircle(ctx, x2, bottomY, rect.width * 0.3, "#f59e0b", glow * 0.35);
      helpers.fillRect(ctx, { x: x2 - rect.width * 0.18, y: bottomY - rect.height * 0.018, width: rect.width * 0.36, height: rect.height * 0.06 }, "#7c2d12", 0.7);
      return true;
    },
    busBell: ({ ctx, rect, visual, helpers }) => {
      const glow = visual.glowAlpha || 0;
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const r = Math.min(rect.width, rect.height) * 0.34;
      helpers.fillCircle(ctx, cx, cy, r * 1.65, "#f59e0b", glow * 0.35);
      helpers.fillCircle(ctx, cx, cy, r, "#f59e0b", 1);
      helpers.fillCircle(ctx, cx, cy, r * 0.56, "#fde68a", 0.9);
      helpers.strokeRect(ctx, rect, "#6b7280", 2);
      return true;
    },
    announcerPanel: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density || 0.2;
      const glow = visual.glowAlpha || 0.2;
      helpers.fillRect(ctx, rect, "#111827", 1);
      helpers.fillRect(ctx, { x: rect.x + 4, y: rect.y + 4, width: rect.width - 8, height: rect.height - 8 }, "#03131d", 1);
      for (let i = 0; i < 6; i += 1) {
        const w = (rect.width - 24) * (0.26 + density * 0.74) * (0.68 + 0.32 * Math.sin(time * 2.4 + i * 0.8));
        const y = rect.y + 10 + i * ((rect.height - 20) / 6);
        helpers.fillRect(ctx, { x: rect.x + 12, y, width: Math.max(18, w), height: 4 }, "#93c5fd", 0.24 + glow * 0.5);
      }
      helpers.strokeRect(ctx, rect, "#64748b", 2);
      return true;
    },
    driverSilhouette: ({ ctx, rect, helpers }) => {
      helpers.fillCircle(ctx, rect.x + rect.width * 0.54, rect.y + rect.height * 0.2, rect.width * 0.18, "#0b1220", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.34, width: rect.width * 0.48, height: rect.height * 0.5 }, "#0b1220", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.16, y: rect.y + rect.height * 0.58, width: rect.width * 0.7, height: rect.height * 0.16 }, "#111827", 1);
      return true;
    },
    darknessVeil: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha || 0;
      const topBand = { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 };
      const leftBand = { x: rect.x, y: rect.y + rect.height * 0.18, width: rect.width * 0.055, height: rect.height * 0.58 };
      const rightBand = { x: rect.x + rect.width * 0.945, y: rect.y + rect.height * 0.18, width: rect.width * 0.055, height: rect.height * 0.58 };
      const bottomBand = { x: rect.x, y: rect.y + rect.height * 0.76, width: rect.width, height: rect.height * 0.24 };
      helpers.fillRect(ctx, topBand, "#020617", alpha * 0.95);
      helpers.fillRect(ctx, leftBand, "#020617", alpha * 0.85);
      helpers.fillRect(ctx, rightBand, "#020617", alpha * 0.85);
      helpers.fillRect(ctx, bottomBand, "#020617", alpha * 0.7);
      return true;
    },
    busWindowSea: ({ ctx, rect, visual, time, flags, helpers }) => {
      const tide = visual.tideHeight || 0.18;
      const dark = visual.darkAmount || 0;
      const stationGlow = visual.stationGlow || 0;
      const ringPulse = Math.max(
        helpers.progress(flags, time, "ring_once", 0.9, 0),
        helpers.progress(flags, time, "ring_twice", 0.9, 0),
        helpers.progress(flags, time, "ring_final", 1.2, 0)
      );
      helpers.fillRect(ctx, rect, "#1b2433", 1);
      const ceiling = { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.16 };
      helpers.fillRect(ctx, ceiling, "#2a3345", 1);
      const wallLeft = { x: rect.x, y: rect.y + rect.height * 0.16, width: rect.width * 0.055, height: rect.height * 0.68 };
      const wallRight = { x: rect.x + rect.width * 0.945, y: rect.y + rect.height * 0.16, width: rect.width * 0.055, height: rect.height * 0.68 };
      const wallBottom = { x: rect.x, y: rect.y + rect.height * 0.84, width: rect.width, height: rect.height * 0.16 };
      helpers.fillRect(ctx, wallLeft, "#263245", 1);
      helpers.fillRect(ctx, wallRight, "#263245", 1);
      helpers.fillRect(ctx, wallBottom, "#233043", 1);
      const aperture = {
        x: rect.x + rect.width * 0.07,
        y: rect.y + rect.height * 0.2,
        width: rect.width * 0.86,
        height: rect.height * 0.56
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(aperture.x, aperture.y, aperture.width, aperture.height);
      ctx.clip();
      helpers.fillRect(ctx, aperture, "#07111f", 1);
      const horizonY = aperture.y + aperture.height * (0.64 - tide * 0.5);
      helpers.fillRect(ctx, { x: aperture.x, y: aperture.y, width: aperture.width, height: Math.max(0, horizonY - aperture.y) }, "#0a1628", 1);
      helpers.fillRect(ctx, { x: aperture.x, y: horizonY, width: aperture.width, height: aperture.y + aperture.height - horizonY }, "#0b2740", 1);
      for (let i = 0; i < 10; i += 1) {
        const yy = horizonY + (i / 10) * (aperture.y + aperture.height - horizonY);
        const alpha = 0.08 + i * 0.028 + ringPulse * 0.06;
        helpers.line(ctx, aperture.x, yy, aperture.x + aperture.width, yy + Math.sin(time * 1.3 + i * 0.7) * 2, "#7dd3fc", 1, alpha);
      }
      for (let i = 0; i < 6; i += 1) {
        const travel = ((time * (18 + i * 1.6) + i * 170) % (aperture.width + 80)) - 40;
        const x = aperture.x + aperture.width - travel;
        const y = aperture.y + aperture.height * (0.33 + i * 0.08) + Math.sin(time * 0.6 + i) * 4;
        const h = aperture.height * (0.12 + i * 0.012);
        helpers.line(ctx, x, y - h * 0.5, x, y + h * 0.5, "#94a3b8", 2, 0.5);
        helpers.fillCircle(ctx, x, y + h * 0.12, 5 + i, "#f8fafc", 0.22 + i * 0.05);
        helpers.fillCircle(ctx, x, y + h * 0.12, 2 + i * 0.3, "#fde68a", 0.72);
      }
      const waterTop = horizonY + (aperture.height - (horizonY - aperture.y)) * 0.08;
      helpers.fillRect(ctx, { x: aperture.x, y: waterTop, width: aperture.width, height: aperture.height - (waterTop - aperture.y) }, "#103552", 0.24 + tide * 0.16);
      for (let i = 0; i < 7; i += 1) {
        const sx = aperture.x + aperture.width * (0.78 + i * 0.028);
        const sy = aperture.y + aperture.height * (0.76 - i * 0.015);
        const sw = aperture.width * 0.012;
        const sh = aperture.height * 0.06;
        helpers.fillRect(ctx, { x: sx, y: sy, width: sw * stationGlow * 3.2, height: sh * stationGlow }, "#f8fafc", 0.12 + stationGlow * 0.5);
      }
      if (stationGlow > 0) {
        const px = aperture.x + aperture.width * 0.84;
        const py = aperture.y + aperture.height * 0.74;
        helpers.fillRect(ctx, { x: px, y: py, width: aperture.width * 0.08, height: aperture.height * 0.02 }, "#cbd5e1", 0.9 * stationGlow);
        helpers.line(ctx, px + aperture.width * 0.04, py - aperture.height * 0.12, px + aperture.width * 0.04, py, "#f8fafc", 2, 0.8 * stationGlow);
        helpers.fillCircle(ctx, px + aperture.width * 0.04, py - aperture.height * 0.12, aperture.height * 0.018, "#fde68a", 0.95 * stationGlow);
        helpers.fillCircle(ctx, px + aperture.width * 0.04, py - aperture.height * 0.12, aperture.height * 0.06, "#fde68a", 0.18 * stationGlow);
      }
      helpers.fillRect(ctx, { x: aperture.x, y: aperture.y, width: aperture.width, height: aperture.height }, "#93c5fd", 0.04 + tide * 0.06 + ringPulse * 0.04);
      ctx.restore();
      helpers.strokeRect(ctx, aperture, "#94a3b8", 5);
      for (let i = 1; i < 4; i += 1) {
        const x = aperture.x + (aperture.width / 4) * i;
        helpers.line(ctx, x, aperture.y, x, aperture.y + aperture.height, "#64748b", 3, 0.9);
      }
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.012, y: rect.y + rect.height * 0.2, width: rect.width * 0.02, height: rect.height * 0.56 }, "#111827", 0.92);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.968, y: rect.y + rect.height * 0.2, width: rect.width * 0.02, height: rect.height * 0.56 }, "#111827", 0.92);
      const lightAlpha = Math.max(0, 0.22 - dark * 0.18);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.06, width: rect.width * 0.64, height: rect.height * 0.035 }, "#f8fafc", lightAlpha);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.16, y: rect.y + rect.height * 0.1, width: rect.width * 0.68, height: rect.height * 0.02 }, "#e2e8f0", lightAlpha * 0.6);
      helpers.fillRect(ctx, rect, "#020617", dark * 0.22);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
