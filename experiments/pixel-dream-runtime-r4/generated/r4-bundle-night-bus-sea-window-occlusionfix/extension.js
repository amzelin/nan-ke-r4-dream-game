const WINDOWS = [
  { x: 88, y: 88, width: 248, height: 220 },
  { x: 372, y: 88, width: 248, height: 220 },
  { x: 656, y: 88, width: 248, height: 220 },
  { x: 940, y: 88, width: 248, height: 220 }
];

const seaTop = (helpers, flags, time) => {
  const p1 = helpers.progress(flags, time, 'bell_1', 1.3, 0);
  const p2 = helpers.progress(flags, time, 'bell_2', 1.3, 0);
  const p3 = helpers.progress(flags, time, 'bell_3', 1.6, 0);
  return 286 - p1 * 26 - p2 * 34 - p3 * 58;
};

const lightOff = (helpers, flags, time) => helpers.progress(flags, time, 'lights_out', 1.2, 0);
const platformProgress = (helpers, flags, time) => helpers.progress(flags, time, 'platform_seen', 1.5, 0);

const clipEachWindow = (ctx, draw) => {
  for (let i = 0; i < WINDOWS.length; i += 1) {
    const w = WINDOWS[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(w.x, w.y, w.width, w.height);
    ctx.clip();
    draw(w, i);
    ctx.restore();
  }
};

const bellCount = (flags) => (flags.bell_1 ? 1 : 0) + (flags.bell_2 ? 1 : 0) + (flags.bell_3 ? 1 : 0);

const bellFlash = (helpers, flags, time) => (
  helpers.progress(flags, time, 'bell_1', 0.22, 0) +
  helpers.progress(flags, time, 'bell_2', 0.22, 0) +
  helpers.progress(flags, time, 'bell_3', 0.22, 0)
);

export const dreamCanvasExtension = {
  id: 'r4-bundle-night-bus-sea-window-occlusionfix-extension',
  visualDrawers: {
    busWindowView: ({ ctx, time, flags, helpers }) => {
      const seaY = seaTop(helpers, flags, time);
      const dark = lightOff(helpers, flags, time);
      clipEachWindow(ctx, (w, index) => {
        ctx.fillStyle = '#07101d';
        ctx.fillRect(w.x, w.y, w.width, w.height);

        ctx.fillStyle = 'rgba(12,22,38,' + (0.95 - dark * 0.2) + ')';
        ctx.fillRect(w.x, w.y, w.width, Math.max(0, seaY - w.y));

        ctx.fillStyle = 'rgba(17,49,79,' + (0.95 - dark * 0.1) + ')';
        ctx.fillRect(w.x, seaY, w.width, w.y + w.height - seaY);

        const band = 8 + index * 2;
        helpers.line(ctx, w.x, seaY + band, w.x + w.width, seaY + band + 4, '#7dd3fc', 2, 0.14 + dark * 0.06);
        helpers.line(ctx, w.x, seaY + 34 + band, w.x + w.width, seaY + 38 + band, '#bae6fd', 1.5, 0.1 + dark * 0.04);
        helpers.line(ctx, w.x, seaY + 76 + band, w.x + w.width, seaY + 82 + band, '#93c5fd', 1.2, 0.07 + dark * 0.04);

        const drift = (time * 78 + index * 96) % 520;
        for (let i = 0; i < 3; i += 1) {
          const lx = w.x + w.width + 80 - ((drift + i * 170) % 520);
          const ly = seaY - 16 - i * 12 + Math.sin((time + i + index) * 0.7) * 2;
          helpers.line(ctx, lx, ly - 28, lx, ly + 18, '#334155', 2, 0.75);
          helpers.fillCircle(ctx, lx, ly, 7 - i, '#f8d66d', 0.7 - i * 0.12);
          helpers.fillCircle(ctx, lx, ly + 12, 12 - i * 1.5, '#f8d66d', 0.08);
        }

        const shimmer = 0.1 + 0.08 * Math.sin(time * 1.8 + index);
        helpers.line(ctx, w.x + 14, seaY + 18, w.x + w.width - 18, seaY + 24, '#dbeafe', 2, shimmer + dark * 0.05);
        helpers.line(ctx, w.x + 38, seaY + 52, w.x + w.width - 52, seaY + 56, '#7dd3fc', 1.5, 0.08 + shimmer * 0.5);
      });
      return true;
    },
    distantPlatform: ({ ctx, time, flags, helpers }) => {
      const p = platformProgress(helpers, flags, time);
      if (p <= 0) return true;
      const seaY = seaTop(helpers, flags, time);
      clipEachWindow(ctx, (w, index) => {
        if (index < 2) return;
        const px = 1078;
        const py = seaY - 18;
        helpers.fillRect(ctx, { x: px, y: py, width: 74, height: 8 }, '#6b7280', 0.25 + p * 0.5);
        helpers.line(ctx, px + 16, py - 30, px + 16, py, '#9ca3af', 2, 0.7 * p);
        helpers.line(ctx, px + 54, py - 24, px + 54, py, '#9ca3af', 2, 0.65 * p);
        helpers.fillCircle(ctx, px + 16, py - 34, 6, '#fef3c7', 0.75 * p);
        helpers.fillCircle(ctx, px + 16, py - 34, 18, '#fef3c7', 0.1 * p);
        helpers.fillRect(ctx, { x: px + 22, y: py - 22, width: 28, height: 10 }, '#cbd5e1', 0.15 + p * 0.25);
      });
      return true;
    },
    rearSeatBank: ({ ctx, rect, visual, time, flags, helpers }) => {
      const dark = lightOff(helpers, flags, time);
      const a = (visual.alpha == null ? 1 : visual.alpha) * (1 - dark * 0.35);
      const seatW = rect.width / 3;
      for (let i = 0; i < 3; i += 1) {
        const x = rect.x + i * seatW + 4;
        helpers.fillRect(ctx, { x, y: rect.y + 18, width: seatW - 8, height: rect.height - 18 }, '#263244', a);
        helpers.fillRect(ctx, { x, y: rect.y + 6, width: seatW - 8, height: 26 }, '#334155', a);
        helpers.line(ctx, x + 6, rect.y + rect.height - 10, x + seatW - 14, rect.y + rect.height - 10, '#94a3b8', 2, 0.16 * a);
      }
      return true;
    },
    driverSilhouette: ({ ctx, rect, time, flags, helpers }) => {
      const dark = lightOff(helpers, flags, time);
      helpers.fillRect(ctx, { x: rect.x - 14, y: rect.y + 24, width: 32, height: rect.height - 18 }, '#1f2937', 0.95);
      helpers.fillCircle(ctx, rect.x + 42, rect.y + 28, 16, '#0b1220', 0.98);
      helpers.fillRect(ctx, { x: rect.x + 28, y: rect.y + 42, width: 28, height: 52 }, '#0b1220', 0.98);
      helpers.fillRect(ctx, { x: rect.x + 46, y: rect.y + 56, width: 22, height: 64 }, '#0b1220', 0.98);
      helpers.line(ctx, rect.x + 58, rect.y + 74, rect.x + 84, rect.y + 88, '#111827', 6, 0.95 - dark * 0.1);
      return true;
    },
    stopBell: ({ ctx, rect, visual, time, flags, helpers }) => {
      const count = bellCount(flags);
      const flash = bellFlash(helpers, flags, time);
      const dark = lightOff(helpers, flags, time);
      const centerX = rect.x + rect.width * 0.5;
      const cordTop = rect.y + 8;
      const housingY = rect.y + 10;
      const handleY = rect.y + rect.height - 26;
      const handlePull = flash > 0 ? 6 * Math.min(1, flash) : 0;
      const lampAlpha = 0.28 + Math.min(0.28, flash * 0.18);
      helpers.fillRect(ctx, { x: centerX - 10, y: housingY, width: 20, height: 14 }, '#111827', 0.98);
      helpers.fillCircle(ctx, centerX, housingY + 18, 11, '#f59e0b', 0.6 + Math.min(0.3, flash * 0.25));
      helpers.fillCircle(ctx, centerX, housingY + 18, 20, '#fbbf24', 0.07 + Math.min(0.1, flash * 0.08));
      helpers.line(ctx, centerX, cordTop + 22, centerX, handleY + handlePull - 10, '#cbd5e1', 3, 0.9 - dark * 0.15);
      helpers.line(ctx, centerX - 4, cordTop + 24, centerX - 4, handleY + handlePull - 12, '#94a3b8', 1.5, 0.55 - dark * 0.1);
      helpers.fillRect(ctx, { x: centerX - 2, y: cordTop + 18, width: 4, height: 8 }, '#e2e8f0', 0.8);
      helpers.fillCircle(ctx, centerX, handleY + handlePull, 12, '#f8fafc', 0.92 - dark * 0.15);
      helpers.fillCircle(ctx, centerX, handleY + handlePull, 17, '#f8fafc', lampAlpha);
      helpers.fillRect(ctx, { x: centerX - 10, y: handleY + handlePull - 6, width: 20, height: 12 }, '#e5e7eb', 0.9 - dark * 0.14);
      helpers.strokeRect(ctx, { x: centerX - 10, y: handleY + handlePull - 6, width: 20, height: 12 }, '#64748b', 1.5);
      for (let i = 0; i < 3; i += 1) {
        const active = i < count;
        helpers.fillCircle(ctx, rect.x + 14 + i * 15, rect.y + rect.height - 8, 3, active ? '#fde68a' : '#374151', active ? 0.95 : 1);
      }
      return true;
    },
    announcerPanel: ({ ctx, rect, time, flags, helpers }) => {
      const active = Math.max(
        helpers.progress(flags, time, 'bell_1', 0.6, 0),
        helpers.progress(flags, time, 'bell_2', 0.6, 0),
        helpers.progress(flags, time, 'bell_3', 0.6, 0)
      );
      const dark = lightOff(helpers, flags, time);
      helpers.fillRect(ctx, rect, '#0f172a', 0.95);
      helpers.strokeRect(ctx, rect, '#334155', 2);
      const glow = (0.16 + active * 0.5) * (1 - dark * 0.65);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 9, width: rect.width - 16, height: 6 }, '#86efac', glow);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 20, width: 52 + ((time * 60) % 84), height: 4 }, '#bbf7d0', glow * 0.75);
      helpers.fillRect(ctx, { x: rect.x + rect.width - 44, y: rect.y + 19, width: 28, height: 5 }, '#dcfce7', glow * 0.5);
      return true;
    },
    busInteriorFrame: ({ ctx, rect, time, flags, helpers }) => {
      const dark = lightOff(helpers, flags, time);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 68 }, '#111827', 1);
      helpers.fillRect(ctx, { x: rect.x, y: 308, width: rect.width, height: 140 }, '#182230', 1);
      helpers.fillRect(ctx, { x: rect.x, y: 68, width: 44, height: 240 }, '#111827', 1);
      helpers.fillRect(ctx, { x: 1216, y: 68, width: 64, height: 240 }, '#111827', 1);
      const posts = [340, 624, 908];
      for (let i = 0; i < posts.length; i += 1) {
        helpers.fillRect(ctx, { x: posts[i], y: 68, width: 32, height: 240 }, '#111827', 1);
      }
      helpers.line(ctx, 0, 86, 1280, 86, '#475569', 3, 0.8);
      helpers.line(ctx, 0, 308, 1280, 308, '#475569', 3, 0.75);
      helpers.line(ctx, 220, 94, 220, 448, '#64748b', 3, 0.55 - dark * 0.18);
      helpers.line(ctx, 520, 94, 520, 448, '#64748b', 3, 0.45 - dark * 0.15);
      helpers.line(ctx, 820, 94, 820, 448, '#64748b', 3, 0.4 - dark * 0.15);
      helpers.line(ctx, 1108, 94, 1108, 448, '#64748b', 3, 0.35 - dark * 0.12);
      const lampA = 0.36 * (1 - dark) + 0.04;
      helpers.fillRect(ctx, { x: 132, y: 30, width: 180, height: 10 }, '#f8fafc', lampA);
      helpers.fillRect(ctx, { x: 450, y: 30, width: 180, height: 10 }, '#f8fafc', lampA);
      helpers.fillRect(ctx, { x: 768, y: 30, width: 180, height: 10 }, '#f8fafc', lampA);
      helpers.fillRect(ctx, { x: 1048, y: 30, width: 120, height: 10 }, '#f8fafc', lampA * 0.9);
      clipEachWindow(ctx, (w, i) => {
        const refl = 0.05 + dark * 0.12 + i * 0.01;
        helpers.line(ctx, w.x + 18, w.y + 16, w.x + 42, w.y + w.height - 22, '#e2e8f0', 2, refl);
        helpers.line(ctx, w.x + w.width - 34, w.y + 18, w.x + w.width - 12, w.y + w.height - 18, '#cbd5e1', 2, refl * 0.7);
      });
      helpers.fillRect(ctx, { x: 0, y: 432, width: 1280, height: 16 }, '#0f172a', 1);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};

export default dreamCanvasExtension;
