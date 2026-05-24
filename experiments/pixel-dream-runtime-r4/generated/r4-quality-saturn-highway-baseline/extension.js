export const dreamCanvasExtension = {
  id: "r4-quality-saturn-highway-baseline-extension",
  visualDrawers: {
    giantSaturn: ({ ctx, rect, visual }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const glow = visual.glowAlpha == null ? 0.2 : visual.glowAlpha;
      const cx = rect.x + rect.width * 0.56;
      const cy = rect.y + rect.height * 0.46;
      const rx = rect.width * 0.34;
      const ry = rect.height * 0.29;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 1.22, ry * 0.5, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242,232,204," + (0.55 + glow * 0.35) + ")";
      ctx.lineWidth = Math.max(6, rect.height * 0.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(222,206,168," + a + ")";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.12, cy - ry * 0.12, rx * 0.98, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(234,220,182," + (0.42 * a) + ")";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.14, cy + ry * 0.04, rx * 0.82, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(184,162,126," + (0.32 * a) + ")";
      ctx.fill();
      ctx.restore();
      return true;
    },
    stopSign: ({ ctx, rect, visual, helpers }) => {
      const glow = visual.glowAlpha == null ? 0 : visual.glowAlpha;
      const post = { x: rect.x + rect.width * 0.44, y: rect.y + rect.height * 0.18, width: rect.width * 0.12, height: rect.height * 0.82 };
      const plate = { x: rect.x + rect.width * 0.18, y: rect.y, width: rect.width * 0.64, height: rect.height * 0.32 };
      helpers.fillRect(ctx, post, "#cbd5e1", 0.9);
      helpers.fillRect(ctx, plate, "#f8fafc", 1);
      helpers.strokeRect(ctx, plate, "#e5e7eb", 2);
      if (glow > 0) {
        helpers.fillRect(ctx, { x: plate.x - 6, y: plate.y - 6, width: plate.width + 12, height: plate.height + 12 }, "#fff7d6", glow * 0.35);
      }
      helpers.line(ctx, plate.x + plate.width * 0.18, plate.y + plate.height * 0.46, plate.x + plate.width * 0.82, plate.y + plate.height * 0.46, "#d6dee8", 2, 0.95);
      helpers.line(ctx, plate.x + plate.width * 0.28, plate.y + plate.height * 0.68, plate.x + plate.width * 0.72, plate.y + plate.height * 0.68, "#d6dee8", 2, 0.95);
      return true;
    },
    roadSurface: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#2a3442", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.14 }, "#64748b", 0.35);
      return true;
    },
    roadStripe: ({ ctx, rect, helpers }) => {
      const seg = rect.width / 9;
      helpers.fillRect(ctx, { x: rect.x + seg * 0.3, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 1.45, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 2.6, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 3.75, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 4.9, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 6.05, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      helpers.fillRect(ctx, { x: rect.x + seg * 7.2, y: rect.y, width: seg * 0.5, height: rect.height }, "#e2e8f0", 0.9);
      return true;
    },
    busExterior: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const open = visual.openAmount == null ? 0 : visual.openAmount;
      const glow = visual.glowAlpha == null ? 0 : visual.glowAlpha;
      ctx.save();
      ctx.globalAlpha = a;
      if (glow > 0) {
        helpers.fillRect(ctx, { x: rect.x - 10, y: rect.y - 10, width: rect.width + 20, height: rect.height + 20 }, "#fff1bf", glow * 0.25);
      }
      helpers.fillRect(ctx, rect, "#d8dde6", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.06, y: rect.y + rect.height * 0.18, width: rect.width * 0.58, height: rect.height * 0.3 }, "#97b5d6", 0.9);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.68, y: rect.y + rect.height * 0.16, width: rect.width * 0.17, height: rect.height * 0.54 }, "#eef4fb", 0.9);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.86, y: rect.y + rect.height * 0.3, width: rect.width * 0.08, height: rect.height * 0.14 }, "#97b5d6", 0.9);
      const doorLeftW = rect.width * 0.075 * (1 - open * 0.55);
      const doorRightW = rect.width * 0.075 * (1 - open * 0.55);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.69, y: rect.y + rect.height * 0.18, width: doorLeftW, height: rect.height * 0.48 }, "#dfe7ef", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.78 + rect.width * 0.03 * open, y: rect.y + rect.height * 0.18, width: doorRightW, height: rect.height * 0.48 }, "#dfe7ef", 0.95);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.24, rect.y + rect.height * 0.98, rect.height * 0.15, "#111827", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.72, rect.y + rect.height * 0.98, rect.height * 0.15, "#111827", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.24, rect.y + rect.height * 0.98, rect.height * 0.07, "#94a3b8", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.72, rect.y + rect.height * 0.98, rect.height * 0.07, "#94a3b8", 1);
      helpers.strokeRect(ctx, rect, "#94a3b8", 2);
      ctx.restore();
      return true;
    },
    busWindowView: ({ ctx, rect, visual, time, flags, helpers }) => {
      const p = helpers.progress(flags, time, "bus_departed", 10, 0);
      const watched = helpers.progress(flags, time, "looked_window", 1.4, 0);
      const density = visual.density == null ? 0.35 : visual.density;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      helpers.fillRect(ctx, rect, "#0c1628", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.58, width: rect.width, height: rect.height * 0.42 }, "#243244", 1);
      const satW = rect.width * (0.9 - p * 0.62);
      const satH = rect.height * (1.2 - p * 0.78);
      const satX = rect.x + rect.width * (0.42 + p * 0.28) - satW * 0.5;
      const satY = rect.y - rect.height * 0.28 + p * rect.height * 0.18;
      const satRect = { x: satX, y: satY, width: satW, height: satH };
      const ringCx = satRect.x + satRect.width * 0.56;
      const ringCy = satRect.y + satRect.height * 0.46;
      ctx.beginPath();
      ctx.ellipse(ringCx, ringCy, satRect.width * 0.42, satRect.height * 0.17, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(246,233,200," + (0.55 + watched * 0.2) + ")";
      ctx.lineWidth = Math.max(5, rect.height * 0.025);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ringCx, ringCy, satRect.width * 0.34, satRect.height * 0.29, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(223,207,171,0.95)";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ringCx - satRect.width * 0.04, ringCy - satRect.height * 0.04, satRect.width * 0.28, satRect.height * 0.22, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(238,223,186,0.35)";
      ctx.fill();
      const shift = ((time * 180) + p * 260) % (rect.width * 0.5);
      const roadY = rect.y + rect.height * 0.72;
      helpers.line(ctx, rect.x - shift, roadY, rect.x + rect.width * 0.44 - shift, rect.y + rect.height, "#cbd5e1", 4, 0.85);
      helpers.line(ctx, rect.x + rect.width * 0.26 - shift, roadY, rect.x + rect.width * 0.7 - shift, rect.y + rect.height, "#cbd5e1", 4, 0.85);
      helpers.line(ctx, rect.x + rect.width * 0.52 - shift, roadY, rect.x + rect.width * 0.96 - shift, rect.y + rect.height, "#cbd5e1", 4, 0.85);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#dbeafe", density * 0.06);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#ffffff", watched * 0.04);
      ctx.restore();
      return true;
    },
    interiorPanel: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#495664", 1);
      if ((visual.glowAlpha || 0) > 0) {
        helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.2 }, "#cbd5e1", visual.glowAlpha);
      }
      return true;
    },
    windowSillRail: ({ ctx, rect, visual, helpers }) => {
      const glow = visual.glowAlpha == null ? 0 : visual.glowAlpha;
      const rail = { x: rect.x, y: rect.y + rect.height * 0.34, width: rect.width, height: rect.height * 0.22 };
      const lip = { x: rect.x + rect.width * 0.02, y: rect.y + rect.height * 0.06, width: rect.width * 0.96, height: rect.height * 0.2 };
      helpers.fillRect(ctx, lip, "#6b7280", 1);
      helpers.fillRect(ctx, rail, "#c8d0d8", 1);
      helpers.strokeRect(ctx, rail, "#eef2f7", 1);
      if (glow > 0) {
        helpers.fillRect(ctx, { x: rail.x, y: rail.y - rect.height * 0.18, width: rail.width, height: rail.height + rect.height * 0.36 }, "#fff7d6", glow * 0.35);
      }
      return true;
    },
    pillar: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#9aa7b5", 1);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 1);
      return true;
    },
    busSeat: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.24, width: rect.width, height: rect.height * 0.76 }, "#2d4358", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y, width: rect.width * 0.84, height: rect.height * 0.42 }, "#38566f", 1);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y, width: rect.width * 0.84, height: rect.height * 0.42 }, "#93c5fd", 1);
      return true;
    },
    busDoorInterior: ({ ctx, rect, visual, helpers }) => {
      const open = visual.openAmount == null ? 0 : visual.openAmount;
      helpers.fillRect(ctx, rect, "#dce3ea", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.12, width: rect.width * 0.3 * (1 - open * 0.7), height: rect.height * 0.54 }, "#a8c2db", 0.95);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.58 + rect.width * 0.12 * open, y: rect.y + rect.height * 0.12, width: rect.width * 0.3 * (1 - open * 0.7), height: rect.height * 0.54 }, "#a8c2db", 0.95);
      if (open > 0) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.44, y: rect.y + rect.height * 0.08, width: rect.width * 0.12, height: rect.height * 0.78 }, "#fff7d6", 0.5 * open);
      }
      helpers.strokeRect(ctx, rect, "#9ca3af", 2);
      return true;
    },
    grassField: ({ ctx, rect, visual, time, helpers }) => {
      const density = visual.density == null ? 0.8 : visual.density;
      const sway = Math.sin(time * 2.2) * 0.5 + 0.5;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.45, width: rect.width, height: rect.height * 0.55 }, "#556b3f", 0.35 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.06, rect.y + rect.height, rect.x + rect.width * 0.07 + sway * (4 + density * 4), rect.y + rect.height * 0.18, "#9dbb6a", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.16, rect.y + rect.height, rect.x + rect.width * 0.17 + sway * (5 + density * 4), rect.y + rect.height * 0.1, "#a7c46c", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.31, rect.y + rect.height, rect.x + rect.width * 0.305 + sway * (3 + density * 3), rect.y + rect.height * 0.22, "#88a95a", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.48, rect.y + rect.height, rect.x + rect.width * 0.485 + sway * (6 + density * 4), rect.y + rect.height * 0.08, "#b1cd79", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.63, rect.y + rect.height, rect.x + rect.width * 0.628 + sway * (5 + density * 3), rect.y + rect.height * 0.16, "#9dbb6a", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.79, rect.y + rect.height, rect.x + rect.width * 0.8 + sway * (4 + density * 4), rect.y + rect.height * 0.14, "#a7c46c", 2, 0.65 + density * 0.25);
      helpers.line(ctx, rect.x + rect.width * 0.92, rect.y + rect.height, rect.x + rect.width * 0.918 + sway * (5 + density * 4), rect.y + rect.height * 0.2, "#88a95a", 2, 0.65 + density * 0.25);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
