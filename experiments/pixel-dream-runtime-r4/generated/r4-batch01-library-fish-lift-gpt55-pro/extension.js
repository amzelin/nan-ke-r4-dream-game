export const dreamCanvasExtension = {
  id: 'r4-batch01-library-fish-lift-gpt55-pro-extension',
  visualDrawers: {
    libraryBackdrop: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, '#07111f', visual.alpha ?? 1);
      const h = rect.height;
      for (let i = 0; i < 9; i++) {
        const x = rect.x + rect.width * (i / 9) + rect.width * 0.014;
        helpers.line(ctx, x, rect.y + h * 0.12, x, rect.y + h * 0.96, '#101c2e', 10, 0.75);
      }
      for (let j = 0; j < 5; j++) {
        const y = rect.y + h * (0.2 + j * 0.14);
        helpers.line(ctx, rect.x + rect.width * 0.016, y, rect.x + rect.width * 0.984, y, '#172338', 2, 0.6);
      }
      return true;
    },
    tallShelves: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, '#0b1322', visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, '#263449', 3);
      const rows = 6;
      const cols = 12;
      for (let r = 0; r < rows; r++) {
        const shelfY = rect.y + rect.height * (0.08 + r / rows * 0.86);
        helpers.line(ctx, rect.x + rect.width * 0.02, shelfY, rect.x + rect.width * 0.98, shelfY, '#334155', 3, 0.75);
        for (let c = 0; c < cols; c++) {
          const bw = rect.width / cols * 0.55;
          const bx = rect.x + rect.width * 0.035 + c * rect.width / cols;
          const bh = rect.height * (0.055 + ((c + r) % 3) * 0.012);
          const color = ((c + r) % 4 === 0) ? '#1e3a5f' : (((c + r) % 4 === 1) ? '#312e42' : '#1f2937');
          helpers.fillRect(ctx, { x: bx, y: shelfY - bh, width: bw, height: bh }, color, 0.8);
        }
      }
      return true;
    },
    readingDesk: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.2, width: rect.width, height: rect.height * 0.45 }, '#3b2618', 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.65, width: rect.width * 0.12, height: rect.height * 0.35 }, '#22150e', 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.82, y: rect.y + rect.height * 0.65, width: rect.width * 0.12, height: rect.height * 0.35 }, '#22150e', 1);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.22, rect.x + rect.width, rect.y + rect.height * 0.22, '#7c4a2d', 4, 0.9);
      return true;
    },
    wetBooks: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha ?? 1;
      for (let i = 0; i < 9; i++) {
        const w = rect.width * (0.08 + (i % 3) * 0.015);
        const h = rect.height * (0.48 + (i % 4) * 0.08);
        const x = rect.x + rect.width * (0.03 + i * 0.102);
        const y = rect.y + rect.height - h;
        const c = i % 3 === 0 ? '#1e3a5f' : (i % 3 === 1 ? '#374151' : '#164e63');
        helpers.fillRect(ctx, { x, y, width: w, height: h }, c, a);
        helpers.line(ctx, x + w * 0.5, y + 4, x + w * 0.5, y + h - 4, '#9ca3af', 1, 0.22);
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.16 }, '#0e7490', 0.18 + (visual.glowAlpha || 0));
      const p = Math.max(visual.density || 0, flags.wet_books_awake ? 1 : 0);
      for (let b = 0; b < 14; b++) {
        const bx = rect.x + rect.width * ((b * 0.073 + 0.08) % 0.9);
        const rise = ((time * (0.16 + b * 0.01) + b * 0.11) % 1);
        const by = rect.y + rect.height * (0.78 - rise * 0.95 * p);
        const rr = rect.width * (0.008 + (b % 3) * 0.003);
        helpers.strokeRect(ctx, { x: bx - rr, y: by - rr, width: rr * 2, height: rr * 2 }, '#a7f3d0', 1);
      }
      return true;
    },
    wetBookDrips: ({ ctx, rect, visual, time, flags, helpers }) => {
      const awake = flags.wet_books_awake ? 1 : 0;
      const density = Math.max(visual.density || 0, awake);
      const a = visual.alpha ?? 1;
      for (let i = 0; i < 7; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.14);
        const top = rect.y;
        const len = rect.height * (0.34 + (i % 3) * 0.12 + density * 0.25);
        const sway = Math.sin(time * 2 + i) * rect.width * 0.006;
        helpers.line(ctx, x, top, x + sway, top + len, '#67e8f9', 1 + density, a * (0.35 + density * 0.35));
        const drop = ((time * (0.25 + i * 0.02) + i * 0.17) % 1);
        helpers.fillCircle(ctx, x + sway, top + len + drop * rect.height * 0.36, rect.width * 0.012, '#a7f3d0', a * (0.25 + density * 0.5));
      }
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.68, width: rect.width, height: rect.height * 0.08 }, '#0891b2', (visual.glowAlpha || 0) * 0.45);
      return true;
    },
    untitledBook: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.1, width: rect.width, height: rect.height * 0.8 }, '#0f172a', visual.alpha ?? 1);
      helpers.strokeRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.1, width: rect.width, height: rect.height * 0.8 }, '#64748b', 2);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.15, rect.x + rect.width * 0.5, rect.y + rect.height * 0.85, '#94a3b8', 1, 0.45);
      for (let i = 0; i < 8; i++) {
        const flap = Math.sin(time * 7 + i * 0.8) * 0.5 + 0.5;
        const sx = rect.x + rect.width * (0.1 + i * 0.1);
        const sy = rect.y + rect.height * (0.22 + open * flap * 0.18);
        helpers.fillCircle(ctx, sx, sy, rect.width * (0.055 + open * 0.015), '#67e8f9', 0.18 + open * 0.45);
        helpers.line(ctx, sx - rect.width * 0.035, sy, sx + rect.width * 0.035, sy, '#d9f99d', 1, open * 0.7);
      }
      helpers.fillRect(ctx, rect, '#34d399', (visual.glowAlpha || 0) * 0.08);
      return true;
    },
    bookRibbon: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha ?? 1;
      const pull = visual.openAmount || 0;
      const sway = Math.sin(time * 2.5) * rect.width * 0.08;
      const topX = rect.x + rect.width * 0.5;
      const botX = rect.x + rect.width * (0.5 + pull * 0.16) + sway;
      helpers.line(ctx, topX, rect.y, botX, rect.y + rect.height * 0.86, '#9f1239', Math.max(2, rect.width * 0.22), a);
      helpers.line(ctx, topX + rect.width * 0.12, rect.y, botX + rect.width * 0.08, rect.y + rect.height * 0.86, '#fda4af', 1, a * 0.55);
      helpers.fillRect(ctx, { x: botX - rect.width * 0.22, y: rect.y + rect.height * 0.84, width: rect.width * 0.44, height: rect.height * 0.13 }, '#be123c', a);
      helpers.fillCircle(ctx, botX, rect.y + rect.height * 0.88, rect.width * 0.18, '#bbf7d0', (visual.glowAlpha || 0) * 0.8);
      return true;
    },
    waterShadow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      for (let i = 0; i < 10; i++) {
        const y = rect.y + rect.height * (0.12 + i * 0.08);
        const off = Math.sin(time * (visual.speed || 1) * 2 + i) * rect.width * 0.018 * (visual.density || 0.3);
        helpers.line(ctx, rect.x + off, y, rect.x + rect.width + off * 0.4, y + Math.sin(i) * 3, '#0ea5e9', 2, a * (0.35 + i * 0.04));
      }
      helpers.fillRect(ctx, rect, '#0369a1', a * 0.08);
      return true;
    },
    facelessLibrarian: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.26, width: rect.width * 0.64, height: rect.height * 0.7 }, '#111827', visual.alpha ?? 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.16, rect.width * 0.24, '#d6d3d1', 0.92);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.16, rect.width * 0.18, '#0b1020', 0.96);
      const arm = visual.openAmount || 0;
      helpers.line(ctx, rect.x + rect.width * 0.68, rect.y + rect.height * 0.42, rect.x + rect.width * (0.78 + arm * 0.45), rect.y + rect.height * (0.48 + arm * 0.1), '#111827', 12, 1);
      return true;
    },
    bookmark: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      const bob = Math.sin(time * 3) * rect.height * 0.03 * (visual.openAmount || 0);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + bob, width: rect.width, height: rect.height }, '#a7f3d0', a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.1 + bob, width: rect.width * 0.64, height: rect.height * 0.72 }, '#064e3b', a * 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + bob, rect.x + rect.width * 0.5, rect.y + rect.height + bob, '#ecfccb', 2, a);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.18 + bob, rect.width * 0.18, '#bbf7d0', (visual.glowAlpha || 0) * 0.9);
      return true;
    },
    elevatorShelf: ({ ctx, rect, visual, time, helpers }) => {
      const open = visual.openAmount || 0;
      helpers.fillRect(ctx, rect, '#0c1220', visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, '#334155', 3);
      const doorwayW = rect.width * 0.32;
      const doorX = rect.x + rect.width * 0.5 - doorwayW * 0.5;
      const doorY = rect.y + rect.height * 0.12;
      const doorH = rect.height * 0.8;
      helpers.fillRect(ctx, { x: doorX, y: doorY, width: doorwayW, height: doorH }, '#031b18', 0.18 + 0.74 * open);
      for (let r = 0; r < 6; r++) {
        const y = rect.y + rect.height * (0.08 + r * 0.15);
        helpers.line(ctx, rect.x + 8, y, rect.x + rect.width - 8, y, '#475569', 2, 0.7);
      }
      const gap = doorwayW * open;
      const leftEdge = rect.x + rect.width * 0.5 - gap * 0.5;
      const rightEdge = rect.x + rect.width * 0.5 + gap * 0.5;
      const leftW = Math.max(0, leftEdge - rect.x);
      const rightW = Math.max(0, rect.x + rect.width - rightEdge);
      for (let i = 0; i < 28; i++) {
        const sideLeft = i % 2 === 0;
        const span = sideLeft ? leftW : rightW;
        const bx = sideLeft ? rect.x + 14 + (i % 7) * span * 0.12 : rightEdge + 10 + (i % 7) * span * 0.12;
        const by = rect.y + rect.height * (0.13 + Math.floor(i / 7) * 0.15);
        const bw = rect.width * 0.025;
        const bh = rect.height * (0.07 + (i % 4) * 0.01);
        helpers.fillRect(ctx, { x: bx, y: by, width: bw, height: bh }, i % 3 === 0 ? '#1e293b' : '#263449', 0.95);
      }
      helpers.strokeRect(ctx, { x: doorX, y: doorY, width: doorwayW, height: doorH }, '#6ee7b7', 1 + open * 2);
      const slitW = rect.width * 0.04 * (1 - open);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.5 - slitW * 0.5, y: doorY, width: slitW, height: doorH }, '#0f172a', 1 - open * 0.3);
      for (let n = 0; n < 5; n++) {
        const yy = doorY + doorH * (0.18 + n * 0.13);
        const bright = 0.25 + 0.55 * (Math.sin(time * 4 + n) * 0.5 + 0.5);
        helpers.line(ctx, doorX + doorwayW * 0.32, yy, doorX + doorwayW * 0.68, yy, '#86efac', 2, open * bright);
      }
      helpers.fillRect(ctx, { x: doorX, y: doorY, width: doorwayW, height: doorH }, '#22c55e', open * (visual.glowAlpha || 0) * 0.12);
      return true;
    },
    elevatorThreshold: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0) return true;
      helpers.fillRect(ctx, rect, '#10251f', a * 0.95);
      helpers.strokeRect(ctx, rect, '#6ee7b7', 2);
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + rect.height * 0.25, rect.x + rect.width * 0.92, rect.y + rect.height * 0.25, '#a7f3d0', 1, a * 0.8);
      helpers.fillRect(ctx, rect, '#22c55e', (visual.glowAlpha || 0) * 0.16);
      return true;
    },
    libraryDust: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      for (let i = 0; i < 24; i++) {
        const x = rect.x + rect.width * ((i * 0.137 + time * 0.006) % 1);
        const y = rect.y + rect.height * ((i * 0.071 + Math.sin(time * 0.4 + i) * 0.01 + 0.2) % 1);
        helpers.fillCircle(ctx, x, y, 1.2 + (i % 3) * 0.5, '#cbd5e1', a * 0.22);
      }
      return true;
    },
    rect: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, '#000000', visual.alpha || 0);
      return true;
    }
  },
  entityDrawers: {},
  drawEntity(context) { return false; }
};
export default dreamCanvasExtension;
