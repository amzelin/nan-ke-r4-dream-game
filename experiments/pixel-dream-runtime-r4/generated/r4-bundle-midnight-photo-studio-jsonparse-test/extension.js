export const dreamCanvasExtension = {
  id: "r4-bundle-midnight-photo-studio-jsonparse-test-extension",
  visualDrawers: {
    roomFlash: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      if (a <= 0.001) return true;
      helpers.fillRect(ctx, rect, "#ffffff", a);
      return true;
    },
    whiteWash: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      if (a <= 0.001) return true;
      helpers.fillRect(ctx, rect, "#ffffff", a);
      if (a > 0.2) {
        helpers.strokeRect(ctx, {
          x: rect.x + rect.width * 0.04,
          y: rect.y + rect.height * 0.06,
          width: rect.width * 0.92,
          height: rect.height * 0.88
        }, "#f3f4f6", 2);
      }
      return true;
    },
    cameraRig: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const body = {
        x: rect.x + rect.width * 0.24,
        y: rect.y + rect.height * 0.16,
        width: rect.width * 0.52,
        height: rect.height * 0.28
      };
      const lensCx = rect.x + rect.width * 0.5;
      const lensCy = rect.y + rect.height * 0.31;
      helpers.fillRect(ctx, body, "#1f2937", a);
      helpers.strokeRect(ctx, body, "#9ca3af", 2);
      helpers.fillCircle(ctx, lensCx, lensCy, rect.width * 0.12, "#0f172a", a);
      helpers.fillCircle(ctx, lensCx + rect.width * 0.03, lensCy - rect.height * 0.01, rect.width * 0.03, "#93c5fd", 0.35 * a);
      helpers.strokeRect(ctx, {
        x: rect.x + rect.width * 0.35,
        y: rect.y + rect.height * 0.06,
        width: rect.width * 0.08,
        height: rect.height * 0.08
      }, "#d1d5db", 2);
      helpers.line(ctx, rect.x + rect.width * 0.38, rect.y + rect.height * 0.44, rect.x + rect.width * 0.18, rect.y + rect.height * 0.98, "#6b7280", 3, a);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.44, rect.x + rect.width * 0.5, rect.y + rect.height * 0.98, "#6b7280", 3, a);
      helpers.line(ctx, rect.x + rect.width * 0.62, rect.y + rect.height * 0.44, rect.x + rect.width * 0.82, rect.y + rect.height * 0.98, "#6b7280", 3, a);
      return true;
    },
    counterDesk: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const glow = visual.passageGlow == null ? 0 : visual.passageGlow;
      helpers.fillRect(ctx, rect, "#4b3428", a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.12 }, "#7c5239", a);
      helpers.strokeRect(ctx, rect, "#2a1a12", 3);
      helpers.line(ctx, rect.x + rect.width * 0.34, rect.y + rect.height * 0.12, rect.x + rect.width * 0.34, rect.y + rect.height, "#2a1a12", 2, a);
      helpers.line(ctx, rect.x + rect.width * 0.67, rect.y + rect.height * 0.12, rect.x + rect.width * 0.67, rect.y + rect.height, "#2a1a12", 2, a);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.07, y: rect.y + rect.height * 0.28, width: rect.width * 0.18, height: rect.height * 0.22 }, "#b08968", 2);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.41, y: rect.y + rect.height * 0.28, width: rect.width * 0.18, height: rect.height * 0.22 }, "#b08968", 2);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.74, y: rect.y + rect.height * 0.28, width: rect.width * 0.18, height: rect.height * 0.22 }, "#b08968", 2);
      if (glow > 0.01) {
        helpers.fillRect(ctx, {
          x: rect.x + rect.width * 0.74,
          y: rect.y + rect.height * 0.08,
          width: rect.width * 0.18,
          height: rect.height * 0.78
        }, "#7f1d1d", 0.18 * glow * a);
      }
      return true;
    },
    counterGate: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const open = visual.openAmount == null ? 0 : visual.openAmount;
      const glow = visual.glowAmount == null ? 0 : visual.glowAmount;
      const hingeX = rect.x + rect.width * 0.12;
      const closedLeft = rect.x + rect.width * 0.08;
      const closedWidth = rect.width * 0.84;
      const swungWidth = closedWidth * (1 - 0.7 * open);
      const gateRect = {
        x: closedLeft,
        y: rect.y + rect.height * 0.06,
        width: swungWidth,
        height: rect.height * 0.88
      };
      if (glow > 0.01) {
        helpers.fillRect(ctx, {
          x: rect.x - rect.width * 0.2,
          y: rect.y - rect.height * 0.04,
          width: rect.width * 1.4,
          height: rect.height * 1.04
        }, "#7f1d1d", 0.12 * glow * a);
      }
      helpers.fillRect(ctx, gateRect, "#6b472f", a);
      helpers.strokeRect(ctx, gateRect, "#2a1a12", 2);
      helpers.line(ctx, hingeX, rect.y + rect.height * 0.04, hingeX, rect.y + rect.height * 0.96, "#c8a97e", 2, a);
      helpers.fillCircle(ctx, gateRect.x + gateRect.width * 0.72, rect.y + rect.height * 0.5, rect.width * 0.06, "#c8a97e", a);
      if (open > 0.01) {
        helpers.line(ctx, gateRect.x + gateRect.width, rect.y + rect.height * 0.16, rect.x + rect.width * 0.94, rect.y + rect.height * 0.04, "#8b5e3c", 2, 0.7 * a);
        helpers.line(ctx, gateRect.x + gateRect.width, rect.y + rect.height * 0.84, rect.x + rect.width * 0.94, rect.y + rect.height * 0.96, "#8b5e3c", 2, 0.7 * a);
      }
      return true;
    },
    darkroomDoor: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      if (a <= 0.001) return true;
      const open = visual.openAmount == null ? 0 : visual.openAmount;
      const frame = rect;
      const opening = {
        x: frame.x + frame.width * 0.14,
        y: frame.y + frame.height * 0.1,
        width: frame.width * 0.72,
        height: frame.height * 0.84
      };
      helpers.fillRect(ctx, frame, "#2a1a16", a * 0.95);
      helpers.strokeRect(ctx, frame, "#7f5a46", 3);
      helpers.fillRect(ctx, opening, "#09070b", a);
      helpers.fillRect(ctx, {
        x: opening.x + opening.width * 0.08,
        y: opening.y + opening.height * 0.08,
        width: opening.width * 0.84,
        height: opening.height * 0.84
      }, "#5b0f16", 0.16 * a + 0.28 * open * a);
      const leafWidth = opening.width * (0.92 - 0.68 * open);
      const leaf = {
        x: opening.x,
        y: opening.y,
        width: leafWidth,
        height: opening.height
      };
      helpers.fillRect(ctx, leaf, "#3a241d", a);
      helpers.strokeRect(ctx, leaf, "#8b6a55", 2);
      helpers.fillCircle(ctx, leaf.x + leaf.width * 0.82, leaf.y + leaf.height * 0.52, frame.width * 0.025, "#c8a97e", a);
      if (open > 0.01) {
        helpers.fillRect(ctx, {
          x: opening.x + leafWidth,
          y: opening.y,
          width: opening.width - leafWidth,
          height: opening.height
        }, "#11070b", 0.8 * a);
        helpers.fillRect(ctx, {
          x: opening.x + leafWidth + opening.width * 0.04,
          y: opening.y + opening.height * 0.06,
          width: (opening.width - leafWidth) * 0.74,
          height: opening.height * 0.82
        }, "#7f1d1d", 0.24 * open * a);
      }
      return true;
    },
    oldPhotoWall: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const headLift = visual.headLift == null ? 0 : visual.headLift;
      const rain = visual.rainAmount == null ? 0 : visual.rainAmount;
      helpers.fillRect(ctx, rect, "#2d241f", a);
      helpers.strokeRect(ctx, rect, "#5b4637", 4);
      const cols = 4;
      const rows = 3;
      const gapX = rect.width * 0.04;
      const gapY = rect.height * 0.07;
      const fw = (rect.width - gapX * (cols + 1)) / cols;
      const fh = (rect.height - gapY * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const fx = rect.x + gapX + c * (fw + gapX);
          const fy = rect.y + gapY + r * (fh + gapY);
          const frame = { x: fx, y: fy, width: fw, height: fh };
          helpers.fillRect(ctx, frame, "#d6c2a1", 0.95 * a);
          helpers.strokeRect(ctx, frame, "#4a382d", 2);
          const px = fx + fw * 0.18;
          const py = fy + fh * 0.16;
          const pw = fw * 0.64;
          const ph = fh * 0.68;
          helpers.fillRect(ctx, { x: px, y: py, width: pw, height: ph }, "#7c7366", 0.55 * a);
          const cx = px + pw * 0.5;
          const torsoTop = py + ph * 0.38;
          const headBaseY = py + ph * (0.28 - 0.1 * headLift);
          const headOffsetX = ((r + c) % 2 === 0 ? -1 : 1) * pw * 0.03 * (1 - headLift);
          helpers.fillCircle(ctx, cx + headOffsetX, headBaseY, Math.min(pw, ph) * 0.12, "#2b2b2b", 0.9 * a);
          helpers.line(ctx, cx, torsoTop, cx, py + ph * 0.75, "#2b2b2b", 3, 0.9 * a);
          helpers.line(ctx, cx, py + ph * 0.52, cx - pw * 0.14, py + ph * 0.68, "#2b2b2b", 2, 0.9 * a);
          helpers.line(ctx, cx, py + ph * 0.52, cx + pw * 0.14, py + ph * 0.68, "#2b2b2b", 2, 0.9 * a);
          if (rain > 0.01) {
            const drip1 = fh * 0.12 * rain * (0.6 + 0.4 * Math.sin(time * 2 + r + c));
            const drip2 = fh * 0.09 * rain * (0.6 + 0.4 * Math.sin(time * 2.4 + r * 2 + c));
            helpers.line(ctx, fx + fw * 0.18, fy + fh, fx + fw * 0.18, fy + fh + drip1, "#7dd3fc", 2, 0.55 * rain * a);
            helpers.line(ctx, fx + fw * 0.82, fy + fh, fx + fw * 0.82, fy + fh + drip2, "#7dd3fc", 2, 0.55 * rain * a);
          }
        }
      }
      return true;
    },
    darkroomShell: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const empty = visual.emptyAmount == null ? 0 : visual.emptyAmount;
      const wallShade = empty > 0.5 ? "#dadde2" : "#2a1116";
      const shelfShade = empty > 0.5 ? "#e5e7eb" : "#3b1b21";
      helpers.fillRect(ctx, rect, wallShade, a);
      helpers.strokeRect(ctx, rect, empty > 0.5 ? "#cbd5e1" : "#5c3037", 3);
      const table = { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.67, width: rect.width * 0.26, height: rect.height * 0.11 };
      helpers.fillRect(ctx, table, shelfShade, a * (1 - 0.8 * empty));
      const tray1 = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.5, width: rect.width * 0.14, height: rect.height * 0.08 };
      const tray2 = { x: rect.x + rect.width * 0.29, y: rect.y + rect.height * 0.5, width: rect.width * 0.14, height: rect.height * 0.08 };
      helpers.strokeRect(ctx, tray1, empty > 0.5 ? "#d1d5db" : "#8b5a62", 2);
      helpers.strokeRect(ctx, tray2, empty > 0.5 ? "#d1d5db" : "#8b5a62", 2);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.74, y: rect.y + rect.height * 0.18, width: rect.width * 0.16, height: rect.height * 0.05 }, shelfShade, a * (1 - empty));
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.76, y: rect.y + rect.height * 0.1, width: rect.width * 0.03, height: rect.height * 0.08 }, shelfShade, a * (1 - empty));
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.84, y: rect.y + rect.height * 0.08, width: rect.width * 0.03, height: rect.height * 0.1 }, shelfShade, a * (1 - empty));
      if (empty > 0.01) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.04, y: rect.y + rect.height * 0.08, width: rect.width * 0.92, height: rect.height * 0.78 }, "#ffffff", 0.18 * empty * a);
      }
      return true;
    },
    safelight: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.5;
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.5);
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.22, "#f87171", a);
      helpers.fillCircle(ctx, cx, cy, rect.width * 0.46, "#ef4444", 0.18 * pulse * a);
      helpers.strokeRect(ctx, rect, "#7f1d1d", 2);
      return true;
    },
    dryingLine: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.38, "#a8a29e", 2, a);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height * 0.38, rect.x + rect.width * 0.18, rect.y + rect.height * 0.8, "#a8a29e", 2, a * 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.52, rect.y + rect.height * 0.41, rect.x + rect.width * 0.52, rect.y + rect.height * 0.78, "#a8a29e", 2, a * 0.55);
      helpers.line(ctx, rect.x + rect.width * 0.82, rect.y + rect.height * 0.35, rect.x + rect.width * 0.82, rect.y + rect.height * 0.72, "#a8a29e", 2, a * 0.55);
      return true;
    },
    pullRope: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const pull = visual.pullAmount == null ? 0 : visual.pullAmount;
      const topX = rect.x + rect.width * 0.5;
      const topY = rect.y;
      const bottomY = rect.y + rect.height * (0.78 + 0.16 * pull);
      helpers.line(ctx, topX, topY, topX, bottomY, "#d6d3d1", 3, a);
      helpers.fillCircle(ctx, topX, bottomY + rect.width * 0.2, rect.width * 0.42, "#6b3f2a", a);
      return true;
    },
    photoPaperDoor: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const dev = visual.developAmount == null ? 0 : visual.developAmount;
      const sil = visual.silhouetteAmount == null ? 0 : visual.silhouetteAmount;
      const sway = 0.01 * Math.sin(time * 1.6);
      const paper = { x: rect.x + rect.width * sway, y: rect.y, width: rect.width, height: rect.height };
      helpers.fillRect(ctx, paper, dev > 0.7 ? "#efe9dc" : "#f7f7f3", a);
      helpers.strokeRect(ctx, paper, "#d6d3d1", 2);
      if (dev > 0.01) {
        const stainAlpha = 0.25 * dev * a;
        helpers.fillRect(ctx, { x: paper.x + paper.width * 0.14, y: paper.y + paper.height * 0.12, width: paper.width * 0.72, height: paper.height * 0.76 }, "#d6cbb7", stainAlpha);
        const door = { x: paper.x + paper.width * 0.34, y: paper.y + paper.height * 0.22, width: paper.width * 0.32, height: paper.height * 0.58 };
        helpers.strokeRect(ctx, door, "#4b5563", 2);
        helpers.fillRect(ctx, { x: door.x + door.width * 0.08, y: door.y + door.height * 0.06, width: door.width * 0.84, height: door.height * 0.88 }, "#9ca3af", 0.18 * dev * a);
        if (sil > 0.01) {
          const sx = door.x + door.width * 0.5;
          const sy = door.y + door.height * 0.36;
          helpers.fillCircle(ctx, sx, sy, door.width * 0.12, "#111827", 0.75 * sil * a);
          helpers.line(ctx, sx, sy + door.height * 0.08, sx, door.y + door.height * 0.78, "#111827", 4, 0.75 * sil * a);
          helpers.line(ctx, sx, door.y + door.height * 0.54, sx - door.width * 0.16, door.y + door.height * 0.68, "#111827", 3, 0.75 * sil * a);
          helpers.line(ctx, sx, door.y + door.height * 0.54, sx + door.width * 0.16, door.y + door.height * 0.68, "#111827", 3, 0.75 * sil * a);
        }
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
