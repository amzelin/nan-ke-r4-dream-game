export const dreamCanvasExtension = {
  id: "r4-quality-midnight-photo-studio-baseline-extension",
  visualDrawers: {
    studioInterior: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#141821", 1);
      const wall = { x: rect.x, y: rect.y + 10, width: rect.width, height: rect.height - 40 };
      helpers.fillRect(ctx, wall, "#1b2230", 1);
      for (let i = 0; i < 6; i++) {
        const x = rect.x + 40 + i * 190;
        helpers.line(ctx, x, rect.y + 32, x, rect.y + rect.height - 24, "#202838", 1, 0.35);
      }
      helpers.line(ctx, rect.x, rect.y + rect.height - 38, rect.x + rect.width, rect.y + rect.height - 38, "#384152", 2, 0.8);
      return true;
    },
    studioWindow: ({ ctx, rect, visual, time, helpers }) => {
      const frame = 14;
      const aperture = { x: rect.x + frame, y: rect.y + frame, width: rect.width - frame * 2, height: rect.height - frame * 2 };
      helpers.fillRect(ctx, rect, "#3c2d24", 1);
      helpers.fillRect(ctx, aperture, "#0a1422", 1);
      helpers.fillRect(ctx, { x: aperture.x, y: aperture.y + aperture.height * 0.58, width: aperture.width, height: aperture.height * 0.42 }, "#0c1726", 1);
      const speed = visual.speed || 1;
      for (let i = 0; i < 12; i++) {
        const px = aperture.x + 10 + i * ((aperture.width - 20) / 11);
        const phase = (time * 90 * speed + i * 17) % (aperture.height + 30);
        const y1 = aperture.y - 20 + phase;
        helpers.line(ctx, px, y1, px - 3, y1 + 18, "#9fb3c8", 1, 0.45);
      }
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + frame, rect.x + rect.width * 0.5, rect.y + rect.height - frame, "#5a4638", 6, 1);
      helpers.line(ctx, rect.x + frame, rect.y + rect.height * 0.56, rect.x + rect.width - frame, rect.y + rect.height * 0.56, "#5a4638", 6, 1);
      helpers.strokeRect(ctx, rect, "#7a5e4a", 3);
      return true;
    },
    photoWall: ({ ctx, rect, visual, helpers }) => {
      const turn = helpers.clamp01(visual.openAmount || 0);
      const runoff = helpers.clamp01(visual.driftY || 0);
      helpers.fillRect(ctx, rect, "#222833", 0.92);
      const cols = 5;
      const rows = 2;
      const gapX = 18;
      const gapY = 18;
      const fw = (rect.width - gapX * (cols + 1)) / cols;
      const fh = (rect.height - gapY * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const fx = rect.x + gapX + c * (fw + gapX);
          const fy = rect.y + gapY + r * (fh + gapY);
          const frame = { x: fx, y: fy, width: fw, height: fh };
          helpers.fillRect(ctx, frame, "#3a332e", 1);
          const photo = { x: fx + 8, y: fy + 8, width: fw - 16, height: fh - 16 };
          helpers.fillRect(ctx, photo, "#d6d6d3", 1);
          helpers.fillRect(ctx, { x: photo.x + 8, y: photo.y + 8, width: photo.width - 16, height: photo.height - 16 }, "#7d7d7a", 1);
          const cx = photo.x + photo.width * 0.5;
          const cy = photo.y + photo.height * 0.42;
          helpers.fillCircle(ctx, cx, cy, Math.min(photo.width, photo.height) * 0.18, "#4b4b49", 1);
          const eyeOffset = 6 * turn;
          helpers.fillCircle(ctx, cx - 8 + eyeOffset, cy - 2, 2.5, "#d9d9d6", 1);
          helpers.fillCircle(ctx, cx + 8 + eyeOffset, cy - 2, 2.5, "#d9d9d6", 1);
          helpers.line(ctx, cx, cy + 10, cx, cy + 26, "#4b4b49", 3, 1);
          const bow = 8 * (1 - turn);
          helpers.line(ctx, cx - 12, cy + 18, cx + 12, cy + 18 + bow, "#4b4b49", 2, 1);
          if (runoff > 0.01) {
            const baseY = photo.y + photo.height;
            const len = 8 + 22 * runoff;
            helpers.line(ctx, photo.x + photo.width * 0.25, baseY, photo.x + photo.width * 0.22, baseY + len, "#cfd6df", 2, 0.5 * runoff);
            helpers.line(ctx, photo.x + photo.width * 0.62, baseY, photo.x + photo.width * 0.65, baseY + len * 0.9, "#cfd6df", 2, 0.45 * runoff);
          }
        }
      }
      return true;
    },
    counterCabinet: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#4b3529", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 10 }, "#6d4b38", 1);
      for (let i = 1; i < 4; i++) {
        const x = rect.x + (rect.width / 4) * i;
        helpers.line(ctx, x, rect.y + 12, x, rect.y + rect.height, "#2a1c15", 2, 0.7);
      }
      return true;
    },
    oldCamera: ({ ctx, rect, visual, helpers }) => {
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x + 10, y: rect.y + 20, width: rect.width - 20, height: rect.height - 18 }, "#191919", 1);
      helpers.fillRect(ctx, { x: rect.x + 22, y: rect.y + 8, width: rect.width - 44, height: 18 }, "#2d2d2d", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.56, 18, "#454f5d", 1);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.56, 9, "#0a0f16", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width - 22, y: rect.y + 12, width: 10, height: 8 }, "#7d7d7d", 1);
      if (glow > 0.01) {
        helpers.fillRect(ctx, { x: rect.x - 8, y: rect.y - 8, width: rect.width + 16, height: rect.height + 16 }, "#f4f0df", 0.18 * glow);
      }
      return true;
    },
    photoRunoff: ({ ctx, rect, visual, time, helpers }) => {
      const a = helpers.clamp01(visual.alpha || 0);
      if (a <= 0.001) return true;
      for (let i = 0; i < 11; i++) {
        const x = rect.x + 12 + i * ((rect.width - 24) / 10);
        const wobble = Math.sin(time * 2 + i * 0.6) * 6;
        helpers.line(ctx, x, rect.y, x + wobble, rect.y + rect.height - 6, "#d8dde5", 3, 0.18 + a * 0.32);
      }
      return true;
    },
    redDoor: ({ ctx, rect, visual, time, helpers }) => {
      const a = helpers.clamp01(visual.alpha || 0);
      if (a <= 0.001) return true;
      const glow = visual.glowAlpha || 0;
      const pulse = 0.85 + Math.sin(time * 2.2) * 0.08;
      helpers.fillRect(ctx, rect, "#2a090d", a);
      helpers.fillRect(ctx, { x: rect.x + 10, y: rect.y + 10, width: rect.width - 20, height: rect.height - 20 }, "#7f1d1d", a * pulse);
      helpers.fillRect(ctx, { x: rect.x + 26, y: rect.y + 24, width: rect.width - 52, height: rect.height - 48 }, "#d22a2a", a * 0.28);
      if (glow > 0.01) {
        helpers.fillRect(ctx, { x: rect.x - 18, y: rect.y - 18, width: rect.width + 36, height: rect.height + 36 }, "#ef4444", glow * 0.14);
      }
      helpers.strokeRect(ctx, rect, "#4c1010", 3);
      return true;
    },
    darkroomInterior: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#140b0d", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + 20, width: rect.width, height: rect.height - 50 }, "#1c1214", 1);
      helpers.fillRect(ctx, { x: rect.x + 970, y: rect.y + 40, width: 110, height: 110 }, "#651313", 0.4);
      return true;
    },
    workBench: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#38282a", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 8 }, "#4d383b", 1);
      return true;
    },
    darkroomSheets: ({ ctx, rect, visual, time, flags, helpers }) => {
      const prog = Math.max(helpers.clamp01(visual.openAmount || 0), helpers.progress(flags, time, "photo_develop_start", 2, 0));
      helpers.line(ctx, rect.x + 20, rect.y + 22, rect.x + rect.width - 20, rect.y + 22, "#74656a", 3, 0.8);
      for (let i = 0; i < 5; i++) {
        const w = 104;
        const h = 136;
        const x = rect.x + 26 + i * 132;
        const y = rect.y + 42 + Math.sin(time * 0.8 + i * 0.4) * 2;
        helpers.line(ctx, x + w * 0.5, rect.y + 22, x + w * 0.5, y, "#8e7d82", 2, 0.7);
        helpers.fillRect(ctx, { x, y, width: w, height: h }, "#e6e0d6", 1);
        const inner = { x: x + 10, y: y + 10, width: w - 20, height: h - 20 };
        helpers.fillRect(ctx, inner, "#f5f2ea", 1);
        const gray = 1 - prog;
        if (prog > 0.02) {
          helpers.fillRect(ctx, { x: inner.x + 12, y: inner.y + 14, width: inner.width - 24, height: inner.height - 28 }, "#6f6f72", prog * 0.7);
          helpers.fillCircle(ctx, inner.x + inner.width * 0.5, inner.y + inner.height * 0.42, 14, "#4b4b4d", prog * 0.9);
          helpers.line(ctx, inner.x + inner.width * 0.5, inner.y + inner.height * 0.54, inner.x + inner.width * 0.5, inner.y + inner.height * 0.78, "#4b4b4d", 3, prog * 0.9);
        }
        if (gray > 0.02) {
          helpers.fillRect(ctx, inner, "#f5f2ea", gray * 0.65);
        }
      }
      return true;
    },
    photoDoor: ({ ctx, rect, visual, time, flags, helpers }) => {
      const prog = Math.max(helpers.clamp01(visual.openAmount || 0), helpers.progress(flags, time, "photo_develop_start", 2.2, 0.1));
      helpers.fillRect(ctx, rect, "#e6dfd5", 1);
      const inner = { x: rect.x + 16, y: rect.y + 16, width: rect.width - 32, height: rect.height - 32 };
      helpers.fillRect(ctx, inner, "#f4f1ea", 1);
      const image = { x: inner.x + 18, y: inner.y + 18, width: inner.width - 36, height: inner.height - 36 };
      helpers.fillRect(ctx, image, "#d9d5cc", 1 - prog * 0.7);
      if (prog > 0.01) {
        helpers.fillRect(ctx, image, "#3a3a3d", prog * 0.78);
        helpers.fillRect(ctx, { x: image.x + image.width * 0.2, y: image.y + image.height * 0.1, width: image.width * 0.6, height: image.height * 0.82 }, "#0d0f13", prog * 0.95);
        helpers.fillRect(ctx, { x: image.x + image.width * 0.29, y: image.y + image.height * 0.18, width: image.width * 0.42, height: image.height * 0.66 }, "#141820", prog);
        const threshold = Math.max(0, (prog - 0.35) / 0.65);
        if (threshold > 0.01) {
          const glow = (visual.glowAlpha || 0) * threshold * (0.8 + Math.sin(time * 2) * 0.06);
          helpers.fillRect(ctx, { x: image.x + image.width * 0.33, y: image.y + image.height * 0.22, width: image.width * 0.34, height: image.height * 0.58 }, "#9ca3af", glow * 0.45);
        }
      }
      helpers.strokeRect(ctx, rect, "#b9b0a4", 3);
      return true;
    },
    redHaze: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual.glowAlpha || 0.3) * (0.85 + Math.sin(time * 1.6) * 0.08);
      helpers.fillRect(ctx, rect, "#7f1d1d", a * 0.18);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
