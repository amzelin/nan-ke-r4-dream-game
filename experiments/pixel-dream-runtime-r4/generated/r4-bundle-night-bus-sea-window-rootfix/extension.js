export const dreamCanvasExtension = {
  id: "r4-bundle-night-bus-sea-window-rootfix-extension",
  visualDrawers: {
    busInterior: ({ ctx, rect, visual, helpers }) => {
      const x = rect.x;
      const y = rect.y;
      const w = rect.width;
      const h = rect.height;
      helpers.fillRect(ctx, rect, "#0f172a", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x, y: y + 314, width: w, height: 146 }, "#111827", 0.96);
      helpers.fillRect(ctx, { x, y: y + 460, width: w, height: 80 }, "#1f2937", 1);
      helpers.fillRect(ctx, { x: x + 72, y: y + 64, width: w - 144, height: 12 }, "#334155", 0.95);
      helpers.fillRect(ctx, { x: x + 84, y: y + 74, width: w - 168, height: 10 }, "#64748b", 0.28);
      helpers.fillRect(ctx, { x: x + 156, y: y + 86, width: 10, height: 228 }, "#475569", 0.95);
      helpers.fillRect(ctx, { x: x + 624, y: y + 86, width: 10, height: 228 }, "#475569", 0.95);
      helpers.fillRect(ctx, { x: x + 1086, y: y + 86, width: 10, height: 228 }, "#475569", 0.95);
      helpers.fillRect(ctx, { x: x + 1024, y: y + 96, width: 56, height: 218 }, "#0b1220", 0.92);
      helpers.strokeRect(ctx, { x: x + 1024, y: y + 96, width: 56, height: 218 }, "#64748b", 2);
      helpers.fillRect(ctx, { x: x + 64, y: y + 330, width: 136, height: 58 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 64, y: y + 388, width: 136, height: 26 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 232, y: y + 336, width: 92, height: 46 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 232, y: y + 382, width: 92, height: 22 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 384, y: y + 336, width: 92, height: 46 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 384, y: y + 382, width: 92, height: 22 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 536, y: y + 336, width: 92, height: 46 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 536, y: y + 382, width: 92, height: 22 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 688, y: y + 336, width: 92, height: 46 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 688, y: y + 382, width: 92, height: 22 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 840, y: y + 336, width: 92, height: 46 }, "#1e293b", 1);
      helpers.fillRect(ctx, { x: x + 840, y: y + 382, width: 92, height: 22 }, "#334155", 1);
      helpers.fillRect(ctx, { x: x + 188, y: y + 88, width: 888, height: 226 }, "#93c5fd", 0.04);
      helpers.strokeRect(ctx, { x: x + 188, y: y + 88, width: 888, height: 226 }, "#64748b", 4);
      helpers.line(ctx, x + 484, y + 88, x + 484, y + 314, "#94a3b8", 3, 0.45);
      helpers.line(ctx, x + 778, y + 88, x + 778, y + 314, "#94a3b8", 3, 0.45);
      helpers.line(ctx, x + 84, y + 448, x + 1198, y + 448, "#64748b", 2, 0.45);
      return true;
    },
    seaWindowBand: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha ?? 1;
      const stage = flags.bell_last ? 4 : flags.bell_third ? 3 : flags.bell_second ? 2 : flags.bell_first ? 1 : 0;
      const seaLevels = [0.18, 0.34, 0.52, 0.73, 0.92];
      const platformAlphas = [0, 0, 0, 0.18, 1];
      const glassGlows = [0.18, 0.28, 0.42, 0.58, 0.86];
      const seaLevel = seaLevels[stage];
      const platformAlpha = platformAlphas[stage];
      const glassGlow = glassGlows[stage];
      const wave = Math.sin(time * 0.7) * 4;
      const seaTop = rect.y + rect.height * (1 - seaLevel) + wave;
      helpers.fillRect(ctx, rect, "#020617", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#0f172a", 0.35 * a);
      helpers.fillRect(ctx, { x: rect.x, y: seaTop, width: rect.width, height: rect.y + rect.height - seaTop }, "#0f3a5d", 0.82 * a);
      helpers.fillRect(ctx, { x: rect.x, y: seaTop + 10, width: rect.width, height: Math.max(0, rect.y + rect.height - seaTop - 10) }, "#164e63", 0.46 * a);
      helpers.line(ctx, rect.x, seaTop, rect.x + rect.width, seaTop, "#9bd6ff", 3, 0.55 * a);
      helpers.line(ctx, rect.x, seaTop + 18, rect.x + rect.width, seaTop + 24, "#7dd3fc", 2, 0.24 * a);
      helpers.line(ctx, rect.x, seaTop + 44, rect.x + rect.width, seaTop + 36, "#7dd3fc", 2, 0.16 * a);
      const drift1 = ((time * 46) % (rect.width + 120)) - 120;
      const drift2 = ((time * 46 + 280) % (rect.width + 120)) - 120;
      const drift3 = ((time * 46 + 560) % (rect.width + 120)) - 120;
      const buoyY1 = rect.y + rect.height * 0.42 + Math.sin(time * 0.9) * 3;
      const buoyY2 = rect.y + rect.height * 0.48 + Math.sin(time * 0.9 + 1.2) * 4;
      const buoyY3 = rect.y + rect.height * 0.38 + Math.sin(time * 0.9 + 2.3) * 2;
      helpers.line(ctx, rect.x + rect.width - drift1, buoyY1 - 18, rect.x + rect.width - drift1, buoyY1 + 26, "#f8fafc", 2, 0.38 * a);
      helpers.fillCircle(ctx, rect.x + rect.width - drift1, buoyY1 - 20, 6, "#fde68a", 0.7 * a);
      helpers.line(ctx, rect.x + rect.width - drift2, buoyY2 - 22, rect.x + rect.width - drift2, buoyY2 + 28, "#f8fafc", 2, 0.34 * a);
      helpers.fillCircle(ctx, rect.x + rect.width - drift2, buoyY2 - 24, 5, "#fde68a", 0.64 * a);
      helpers.line(ctx, rect.x + rect.width - drift3, buoyY3 - 16, rect.x + rect.width - drift3, buoyY3 + 24, "#f8fafc", 2, 0.28 * a);
      helpers.fillCircle(ctx, rect.x + rect.width - drift3, buoyY3 - 18, 4, "#fde68a", 0.56 * a);
      const platX = rect.x + rect.width * 0.82;
      const platY = rect.y + rect.height * 0.62;
      helpers.fillRect(ctx, { x: platX, y: platY, width: 128, height: 8 }, "#94a3b8", 0.12 * platformAlpha);
      helpers.fillRect(ctx, { x: platX + 46, y: platY - 54, width: 8, height: 54 }, "#e2e8f0", 0.72 * platformAlpha);
      helpers.fillRect(ctx, { x: platX + 34, y: platY - 64, width: 32, height: 12 }, "#f8fafc", 0.92 * platformAlpha);
      helpers.fillRect(ctx, { x: platX + 28, y: platY - 58, width: 44, height: 4 }, "#fef08a", 0.85 * platformAlpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, "#c4f1ff", glassGlow * 0.18);
      helpers.line(ctx, rect.x, rect.y + 20, rect.x + rect.width, rect.y + 8, "#dbeafe", 2, 0.12 + glassGlow * 0.18);
      helpers.line(ctx, rect.x, rect.y + rect.height - 28, rect.x + rect.width, rect.y + rect.height - 12, "#dbeafe", 2, 0.08 + glassGlow * 0.12);
      return true;
    },
    stopBell: ({ ctx, rect, visual, flags, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const stage = flags.bell_last ? 4 : flags.bell_third ? 3 : flags.bell_second ? 2 : flags.bell_first ? 1 : 0;
      const glow = [0.12, 0.42, 0.56, 0.68, 0.82][stage];
      const press = [0, 0.2, 0.24, 0.28, 0.18][stage];
      const anchorX = rect.x + rect.width * 0.5;
      const ceilingY = rect.y;
      const handleY = rect.y + rect.height - 44;
      helpers.line(ctx, anchorX, ceilingY, anchorX, handleY - 18, "#94a3b8", 3, 0.95 * alpha);
      helpers.fillCircle(ctx, anchorX, handleY - 8, 6, "#cbd5e1", 0.95 * alpha);
      helpers.fillRect(ctx, { x: anchorX - 18, y: handleY + press * 6, width: 36, height: 24 }, "#7c2d12", alpha);
      helpers.strokeRect(ctx, { x: anchorX - 18, y: handleY + press * 6, width: 36, height: 24 }, "#fdba74", 2);
      helpers.fillCircle(ctx, anchorX, handleY + 12 + press * 6, 9, "#fb7185", 0.92 * alpha);
      helpers.fillCircle(ctx, anchorX, handleY + 12 + press * 6, 18, "#fca5a5", glow * alpha);
      helpers.fillRect(ctx, { x: anchorX - 6, y: ceilingY + 14, width: 12, height: 10 }, "#64748b", 0.9 * alpha);
      return true;
    },
    stationDisplay: ({ ctx, rect, visual, time, flags, helpers }) => {
      const alpha = visual.alpha ?? 1;
      const stage = flags.bell_last ? 4 : flags.bell_third ? 3 : flags.bell_second ? 2 : flags.bell_first ? 1 : 0;
      const dim = [0.08, 0.08, 0.24, 0.42, 0.8][stage];
      const forget = [0.2, 0.2, 0.46, 0.72, 1][stage];
      helpers.fillRect(ctx, rect, "#111827", alpha);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: rect.height - 16 }, "#052e16", 0.9 * alpha);
      const flicker = 0.72 + Math.sin(time * 7.5) * 0.08;
      helpers.fillRect(ctx, { x: rect.x + 16, y: rect.y + 13, width: 22, height: 8 }, "#86efac", (1 - dim) * flicker * 0.9 * alpha);
      helpers.fillRect(ctx, { x: rect.x + 44, y: rect.y + 13, width: 12 + forget * 12, height: 8 }, "#86efac", (0.88 - dim * 0.5) * alpha);
      helpers.fillRect(ctx, { x: rect.x + 62, y: rect.y + 13, width: Math.max(4, 18 - forget * 10), height: 8 }, "#86efac", Math.max(0.08, 0.82 - forget) * alpha);
      helpers.fillRect(ctx, { x: rect.x + 92, y: rect.y + 13, width: 28, height: 8 }, "#86efac", (0.76 - dim * 0.5) * alpha);
      helpers.fillRect(ctx, { x: rect.x + 126, y: rect.y + 13, width: 10 + Math.sin(time * 3.2) * 2, height: 8 }, "#86efac", (0.68 - dim * 0.4) * alpha);
      helpers.fillRect(ctx, { x: rect.x + 146, y: rect.y + 13, width: Math.max(4, 24 - forget * 12), height: 8 }, "#86efac", Math.max(0.06, 0.62 - forget * 0.5) * alpha);
      return true;
    },
    driverSilhouette: ({ ctx, rect, visual, helpers }) => {
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + 28, 18, "#0f172a", visual.alpha ?? 1);
      helpers.fillRect(ctx, { x: rect.x + 20, y: rect.y + 46, width: rect.width - 30, height: rect.height - 46 }, "#0f172a", visual.alpha ?? 1);
      helpers.line(ctx, rect.x + rect.width * 0.4, rect.y + 74, rect.x - 12, rect.y + 98, "#0f172a", 5, 1);
      return true;
    },
    cabinDarkness: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#020617", visual.alpha ?? 0);
      return true;
    }
  },
  drawEntity() {
    return false;
  }
};
export default dreamCanvasExtension;
