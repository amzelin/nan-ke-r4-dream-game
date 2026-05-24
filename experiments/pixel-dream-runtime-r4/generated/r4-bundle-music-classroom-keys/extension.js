export const dreamCanvasExtension = {
  id: 'r4-bundle-music-classroom-keys-extension',
  visualDrawers: {
    invisibleTrigger: () => true,
    classroomInterior: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#101826', 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 24, width: rect.width, height: rect.height - 24 }, '#172131', 1);
      helpers.line(ctx, rect.x, 78, rect.x + rect.width, 78, '#2d3a4f', 2, 0.8);
      helpers.line(ctx, rect.x, 250, rect.x + rect.width, 250, '#243042', 2, 0.5);
      helpers.line(ctx, rect.x + 110, 0, rect.x + 110, rect.height, '#1b2534', 2, 0.35);
      helpers.line(ctx, rect.x + 560, 0, rect.x + 560, rect.height, '#1b2534', 2, 0.35);
      return true;
    },
    uprightPiano: ({ ctx, rect, visual, time, flags, helpers }) => {
      const glow = (visual.glowAlpha || 0) + (flags.piano_awake ? 0.05 : 0);
      helpers.fillRect(ctx, { x: rect.x - 3, y: rect.y - 3, width: rect.width + 6, height: rect.height + 6 }, '#d9c58a', glow * 0.45);
      helpers.fillRect(ctx, rect, '#4c3422', visual.alpha || 1);
      helpers.fillRect(ctx, { x: rect.x + 12, y: rect.y + 18, width: rect.width - 24, height: rect.height - 34 }, '#603f27', 0.9);
      helpers.fillRect(ctx, { x: rect.x + 36, y: rect.y + 34, width: rect.width - 72, height: 56 }, '#2f2118', 1);
      helpers.fillRect(ctx, { x: rect.x + 34, y: rect.y + 98, width: rect.width - 68, height: 28 }, '#efe9dc', 1);
      const active = flags.piano_awake ? Math.floor((time * 2.2) % 6) : -1;
      helpers.fillRect(ctx, { x: rect.x + 36, y: rect.y + 100 + (active === 0 ? 4 : 0), width: 24, height: 24 - (active === 0 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 61, y: rect.y + 100 + (active === 1 ? 4 : 0), width: 24, height: 24 - (active === 1 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 86, y: rect.y + 100 + (active === 2 ? 4 : 0), width: 24, height: 24 - (active === 2 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 111, y: rect.y + 100 + (active === 3 ? 4 : 0), width: 24, height: 24 - (active === 3 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 136, y: rect.y + 100 + (active === 4 ? 4 : 0), width: 24, height: 24 - (active === 4 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 161, y: rect.y + 100 + (active === 5 ? 4 : 0), width: 24, height: 24 - (active === 5 ? 4 : 0) }, '#ffffff', 1);
      helpers.fillRect(ctx, { x: rect.x + 52, y: rect.y + 100, width: 14, height: 15 }, '#161616', 1);
      helpers.fillRect(ctx, { x: rect.x + 77, y: rect.y + 100, width: 14, height: 15 }, '#161616', 1);
      helpers.fillRect(ctx, { x: rect.x + 127, y: rect.y + 100, width: 14, height: 15 }, '#161616', 1);
      helpers.fillRect(ctx, { x: rect.x + 152, y: rect.y + 100, width: 14, height: 15 }, '#161616', 1);
      helpers.fillRect(ctx, { x: rect.x + 24, y: rect.y + rect.height - 18, width: 12, height: 18 }, '#261811', 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width - 36, y: rect.y + rect.height - 18, width: 12, height: 18 }, '#261811', 1);
      return true;
    },
    pianoKeyStep: ({ ctx, rect, flags, time, helpers }) => {
      const born = flags.key_stair_started ? 1 : 0;
      const shimmer = flags.key_stair_started ? 0.86 + Math.sin(time * 3 + rect.x * 0.01) * 0.06 : 1;
      helpers.fillRect(ctx, { x: rect.x - 2, y: rect.y - 2, width: rect.width + 4, height: rect.height + 4 }, '#b9d7ff', 0.14 * born);
      helpers.fillRect(ctx, rect, '#f8fafc', shimmer);
      helpers.strokeRect(ctx, rect, '#c3ccd8', 1);
      helpers.line(ctx, rect.x + rect.width * 0.2, rect.y + 2, rect.x + rect.width * 0.2, rect.y + rect.height - 2, '#d6dde7', 1, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.4, rect.y + 2, rect.x + rect.width * 0.4, rect.y + rect.height - 2, '#d6dde7', 1, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.6, rect.y + 2, rect.x + rect.width * 0.6, rect.y + rect.height - 2, '#d6dde7', 1, 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.8, rect.y + 2, rect.x + rect.width * 0.8, rect.y + rect.height - 2, '#d6dde7', 1, 0.9);
      return true;
    },
    chalkboardMusic: ({ ctx, rect, flags, time, helpers }) => {
      const p = helpers.progress(flags, time, 'chalk_notes_started', 1.6, 0);
      helpers.fillRect(ctx, rect, '#243128', 1);
      helpers.strokeRect(ctx, rect, '#7b5b34', 8);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: rect.height - 16 }, '#1b2a21', 1);
      helpers.line(ctx, rect.x + 48, rect.y + 48, rect.x + 48 + (rect.width - 120) * p, rect.y + 48, '#d6d3c7', 2, 0.2 + 0.8 * p);
      helpers.line(ctx, rect.x + 48, rect.y + 60, rect.x + 48 + (rect.width - 120) * p, rect.y + 60, '#d6d3c7', 2, 0.2 + 0.8 * p);
      helpers.line(ctx, rect.x + 48, rect.y + 72, rect.x + 48 + (rect.width - 120) * p, rect.y + 72, '#d6d3c7', 2, 0.2 + 0.8 * p);
      helpers.line(ctx, rect.x + 48, rect.y + 84, rect.x + 48 + (rect.width - 120) * p, rect.y + 84, '#d6d3c7', 2, 0.2 + 0.8 * p);
      helpers.line(ctx, rect.x + 48, rect.y + 96, rect.x + 48 + (rect.width - 120) * p, rect.y + 96, '#d6d3c7', 2, 0.2 + 0.8 * p);
      const drift = Math.sin(time * 2.2) * 2;
      helpers.fillCircle(ctx, rect.x + 92 + 26 * p, rect.y + 92 - 18 * p + drift, 6, '#ebe8db', 0.9);
      helpers.line(ctx, rect.x + 98 + 26 * p, rect.y + 90 - 18 * p + drift, rect.x + 98 + 26 * p, rect.y + 58 - 10 * p + drift, '#ebe8db', 2, 0.9);
      helpers.fillCircle(ctx, rect.x + 140 + 44 * p, rect.y + 82 - 8 * p - drift, 6, '#ebe8db', 0.9);
      helpers.line(ctx, rect.x + 146 + 44 * p, rect.y + 80 - 8 * p - drift, rect.x + 146 + 44 * p, rect.y + 46 - 8 * p - drift, '#ebe8db', 2, 0.9);
      helpers.fillCircle(ctx, rect.x + 192 + 64 * p, rect.y + 98 - 4 * p + drift, 6, '#ebe8db', 0.9);
      helpers.line(ctx, rect.x + 198 + 64 * p, rect.y + 96 - 4 * p + drift, rect.x + 198 + 64 * p, rect.y + 62 - 10 * p + drift, '#ebe8db', 2, 0.9);
      helpers.line(ctx, rect.x + rect.width - 94, rect.y + 76, rect.x + rect.width - 34, rect.y + 76, '#ebe8db', 3, 0.12 + 0.88 * p);
      helpers.line(ctx, rect.x + rect.width - 46, rect.y + 64, rect.x + rect.width - 34, rect.y + 76, '#ebe8db', 3, 0.12 + 0.88 * p);
      helpers.line(ctx, rect.x + rect.width - 46, rect.y + 88, rect.x + rect.width - 34, rect.y + 76, '#ebe8db', 3, 0.12 + 0.88 * p);
      return true;
    },
    stackedChairs: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + 20, y: rect.y + 34, width: 44, height: 14 }, '#6b7280', 1);
      helpers.line(ctx, rect.x + 26, rect.y + 48, rect.x + 22, rect.y + 108, '#9ca3af', 3, 1);
      helpers.line(ctx, rect.x + 58, rect.y + 48, rect.x + 62, rect.y + 108, '#9ca3af', 3, 1);
      helpers.fillRect(ctx, { x: rect.x + 38, y: rect.y + 8, width: 40, height: 34 }, '#4b5563', 1);
      helpers.fillRect(ctx, { x: rect.x + 42, y: rect.y + 54, width: 48, height: 14 }, '#7b8594', 1);
      helpers.line(ctx, rect.x + 48, rect.y + 68, rect.x + 42, rect.y + 132, '#9ca3af', 3, 1);
      helpers.line(ctx, rect.x + 84, rect.y + 68, rect.x + 90, rect.y + 132, '#9ca3af', 3, 1);
      helpers.fillRect(ctx, { x: rect.x + 60, y: rect.y + 26, width: 40, height: 34 }, '#586273', 1);
      return true;
    },
    tallWindows: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#111827', 0.18);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: rect.height - 16 }, '#07111f', 1);
      helpers.strokeRect(ctx, rect, '#9099a8', 6);
      helpers.line(ctx, rect.x + rect.width / 3, rect.y + 8, rect.x + rect.width / 3, rect.y + rect.height - 8, '#9099a8', 4, 1);
      helpers.line(ctx, rect.x + rect.width * 2 / 3, rect.y + 8, rect.x + rect.width * 2 / 3, rect.y + rect.height - 8, '#9099a8', 4, 1);
      helpers.line(ctx, rect.x + 8, rect.y + rect.height / 2, rect.x + rect.width - 8, rect.y + rect.height / 2, '#9099a8', 4, 1);
      helpers.fillCircle(ctx, rect.x + 50, rect.y + 48, 2, '#c8d6f0', 0.5);
      helpers.fillCircle(ctx, rect.x + 170, rect.y + 34, 2, '#c8d6f0', 0.4);
      helpers.fillCircle(ctx, rect.x + 230, rect.y + 62, 2, '#c8d6f0', 0.35);
      return true;
    },
    playgroundStage: ({ ctx, rect, flags, time, helpers }) => {
      const rise = flags.playground_rising ? 1 : 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 24, width: rect.width, height: rect.height - 24 }, '#364152', 0.95);
      helpers.fillRect(ctx, { x: rect.x + 16, y: rect.y, width: rect.width - 32, height: 30 }, '#4b5567', 1);
      helpers.line(ctx, rect.x + 24, rect.y + 18, rect.x + rect.width - 24, rect.y + 18, '#a9b4c2', 2, 0.3 + 0.4 * rise);
      helpers.fillCircle(ctx, rect.x + 36, rect.y + 14, 3, '#e8d7a8', 0.25 + 0.25 * rise);
      helpers.fillCircle(ctx, rect.x + rect.width / 2, rect.y + 14, 3, '#e8d7a8', 0.25 + 0.25 * rise);
      helpers.fillCircle(ctx, rect.x + rect.width - 36, rect.y + 14, 3, '#e8d7a8', 0.25 + 0.25 * rise);
      const hush = 0.5 + Math.sin(time * 1.2) * 0.06;
      helpers.fillRect(ctx, { x: rect.x + 24, y: rect.y + 36, width: rect.width - 48, height: 8 }, '#9aa3af', hush);
      return true;
    },
    outsideNight: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#050b13', 1);
      helpers.fillCircle(ctx, 180, 92, 2, '#cad5e8', 0.45);
      helpers.fillCircle(ctx, 330, 60, 2, '#cad5e8', 0.35);
      helpers.fillCircle(ctx, 610, 112, 2, '#cad5e8', 0.28);
      helpers.fillRect(ctx, { x: 0, y: 310, width: rect.width, height: 138 }, '#0f1622', 1);
      return true;
    },
    quietStagePlatform: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y - 54, width: rect.width, height: 54 }, '#303849', 0.96);
      helpers.fillRect(ctx, rect, '#5f6a78', 1);
      helpers.line(ctx, rect.x + 24, rect.y + 8, rect.x + rect.width - 24, rect.y + 8, '#c3cad3', 2, 0.35);
      helpers.fillCircle(ctx, rect.x + 28, rect.y - 6, 4, '#ebddb4', 0.22);
      helpers.fillCircle(ctx, rect.x + rect.width / 2, rect.y - 6, 4, '#ebddb4', 0.22);
      helpers.fillCircle(ctx, rect.x + rect.width - 28, rect.y - 6, 4, '#ebddb4', 0.22);
      return true;
    },
    schoolExterior: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, '#202734', 1);
      helpers.fillRect(ctx, { x: rect.x + 22, y: rect.y + 30, width: rect.width - 44, height: rect.height - 52 }, '#2a3342', 1);
      helpers.strokeRect(ctx, { x: rect.x + 36, y: rect.y + 54, width: 78, height: 112 }, '#9aa3b2', 5);
      helpers.strokeRect(ctx, { x: rect.x + 142, y: rect.y + 54, width: 78, height: 112 }, '#9aa3b2', 5);
      helpers.strokeRect(ctx, { x: rect.x + 248, y: rect.y + 54, width: 78, height: 112 }, '#9aa3b2', 5);
      helpers.fillRect(ctx, { x: rect.x + 42, y: rect.y + 60, width: 66, height: 100 }, '#141c28', 1);
      helpers.fillRect(ctx, { x: rect.x + 148, y: rect.y + 60, width: 66, height: 100 }, '#141c28', 1);
      helpers.fillRect(ctx, { x: rect.x + 254, y: rect.y + 60, width: 66, height: 100 }, '#141c28', 1);
      helpers.fillRect(ctx, { x: rect.x + 156, y: rect.y + 126, width: 48, height: 18 }, '#6a4a2d', 0.8);
      helpers.fillRect(ctx, { x: rect.x + 54, y: rect.y + 132, width: 10, height: 20 }, '#efe9dc', 0.85);
      helpers.fillRect(ctx, { x: rect.x + 66, y: rect.y + 132, width: 10, height: 20 }, '#efe9dc', 0.85);
      helpers.fillRect(ctx, { x: rect.x + 78, y: rect.y + 132, width: 10, height: 20 }, '#efe9dc', 0.85);
      return true;
    }
  },
  drawEntity() {
    return false;
  }
};
export default dreamCanvasExtension;
