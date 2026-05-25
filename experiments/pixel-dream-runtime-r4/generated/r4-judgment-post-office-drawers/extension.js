export const dreamCanvasExtension = {
  id: "r4-judgment-post-office-drawers-extension",
  visualDrawers: {
    postOfficeInterior: ({ ctx, rect, helpers, visual }) => {
      helpers.fillRect(ctx, rect, "#08111f", visual.alpha ?? 1);
      const wall = { x: rect.x, y: rect.y + rect.height * 0.12, width: rect.width, height: rect.height * 0.72 };
      helpers.fillRect(ctx, wall, "#131c2a", 1 * (visual.alpha ?? 1));
      const floor = { x: rect.x, y: rect.y + rect.height * 0.78, width: rect.width, height: rect.height * 0.22 };
      helpers.fillRect(ctx, floor, "#1d2431", 1 * (visual.alpha ?? 1));
      for (let i = 0; i < 7; i += 1) {
        const x = rect.x + rect.width * (0.09 + i * 0.117);
        helpers.line(ctx, x, wall.y + wall.height * 0.08, x, wall.y + wall.height * 0.92, "#0e1520", 1, 0.25 * (visual.alpha ?? 1));
      }
      return true;
    },
    counterBlock: ({ ctx, rect, helpers, visual }) => {
      const t = visual.openAmount ?? 0;
      const wood = [74 + t * 40, 52 + t * 20, 34 + t * 16];
      helpers.fillRect(ctx, rect, `rgb(${wood[0]},${wood[1]},${wood[2]})`, 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.1 }, "#a78b6d", 0.85);
      for (let i = 0; i < 5; i += 1) {
        const yy = rect.y + rect.height * (0.18 + i * 0.135);
        helpers.line(ctx, rect.x + rect.width * 0.02, yy, rect.x + rect.width * 0.98, yy, "#2b2119", 1, 0.28);
      }
      if (t > 0.02) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.016, y: rect.y + rect.height * 0.09, width: rect.width * 0.968, height: rect.height * 0.82 }, "#7d5d43", 0.22 * t);
      }
      return true;
    },
    drawerWall: ({ ctx, rect, helpers, visual }) => {
      const alpha = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#2a3342", alpha);
      const cols = 5;
      const rows = 4;
      const gap = rect.width * 0.025;
      const dw = (rect.width - gap * (cols + 1)) / cols;
      const dh = (rect.height - gap * (rows + 1)) / rows;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const dr = {
            x: rect.x + gap + c * (dw + gap),
            y: rect.y + gap + r * (dh + gap),
            width: dw,
            height: dh
          };
          helpers.fillRect(ctx, dr, "#516070", alpha);
          helpers.strokeRect(ctx, dr, "#94a3b8", 1);
          const label = { x: dr.x + dr.width * 0.16, y: dr.y + dr.height * 0.18, width: dr.width * 0.52, height: dr.height * 0.18 };
          helpers.fillRect(ctx, label, "#d8d2bf", 0.8 * alpha);
          helpers.fillCircle(ctx, dr.x + dr.width * 0.84, dr.y + dr.height * 0.5, Math.min(dr.width, dr.height) * 0.06, "#d1a85f", 0.9 * alpha);
        }
      }
      return true;
    },
    namedDrawerAperture: ({ ctx, rect, helpers, visual }) => {
      const open = helpers.clamp01(visual.openAmount ?? 0);
      const glow = visual.glowAlpha ?? 0;
      helpers.fillRect(ctx, rect, "#556476", visual.alpha ?? 1);
      helpers.strokeRect(ctx, rect, "#cbd5e1", 1);
      const label = { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.16, width: rect.width * 0.42, height: rect.height * 0.18 };
      helpers.fillRect(ctx, label, "#efe7d2", 0.95);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.84, rect.y + rect.height * 0.5, rect.height * 0.07, "#d6a55a", 1);
      if (glow > 0) {
        helpers.fillRect(ctx, { x: rect.x - rect.width * 0.03, y: rect.y - rect.height * 0.05, width: rect.width * 1.06, height: rect.height * 1.1 }, "#f59e0b", glow * 0.35);
      }
      if (open > 0.02) {
        const inset = Math.max(2, rect.width * 0.04);
        const aperture = {
          x: rect.x + inset,
          y: rect.y + inset,
          width: rect.width - inset * 2,
          height: rect.height - inset * 2
        };
        helpers.fillRect(ctx, aperture, "#070b12", 1);
        const streetY = aperture.y + aperture.height * 0.72;
        helpers.fillRect(ctx, { x: aperture.x, y: streetY, width: aperture.width, height: aperture.height * 0.28 }, "#1a1f29", 1);
        const vanishX = aperture.x + aperture.width * 0.82;
        helpers.line(ctx, aperture.x + aperture.width * 0.08, streetY, vanishX, aperture.y + aperture.height * 0.58, "#5b6470", 1, 0.8);
        helpers.line(ctx, aperture.x + aperture.width * 0.18, streetY, vanishX, aperture.y + aperture.height * 0.58, "#3f4957", 1, 0.65);
        const dim = visual.density ?? 0;
        for (let i = 0; i < 4; i += 1) {
          const p = i / 4;
          const lx = aperture.x + aperture.width * (0.18 + p * 0.18);
          const ly = streetY - aperture.height * (0.12 + p * 0.09);
          const lampAlpha = open * Math.max(0, 1 - dim * (i + 1) * 0.24);
          helpers.line(ctx, lx, ly, lx, streetY, "#727b88", 1, 0.9);
          helpers.fillCircle(ctx, lx, ly, aperture.height * (0.05 - p * 0.006), "#f8e7a1", lampAlpha);
        }
        const box = {
          x: aperture.x + aperture.width * 0.34,
          y: streetY - aperture.height * 0.13,
          width: aperture.width * 0.08,
          height: aperture.height * 0.13
        };
        helpers.fillRect(ctx, box, "#7a2e2e", open);
        const windowRect = {
          x: aperture.x + aperture.width * 0.77,
          y: aperture.y + aperture.height * 0.24,
          width: aperture.width * 0.12,
          height: aperture.height * 0.18
        };
        helpers.fillRect(ctx, windowRect, "#f6d27a", open * (0.65 + dim * 0.35));
        const front = {
          x: rect.x + open * rect.width * 0.34,
          y: rect.y + 1,
          width: rect.width - open * rect.width * 0.34,
          height: rect.height - 2
        };
        helpers.fillRect(ctx, front, "#69788b", 1);
        helpers.strokeRect(ctx, front, "#dbe4ee", 1);
        helpers.fillRect(ctx, { x: front.x + front.width * 0.12, y: front.y + front.height * 0.16, width: front.width * 0.3, height: front.height * 0.16 }, "#efe7d2", 0.95);
        helpers.fillCircle(ctx, front.x + front.width * 0.82, front.y + front.height * 0.5, front.height * 0.07, "#d6a55a", 1);
      }
      return true;
    },
    drawerPullRibbon: ({ ctx, rect, helpers, visual }) => {
      const alpha = visual.alpha ?? 1;
      const warm = visual.warm ?? 0;
      const streetGlow = visual.streetGlow ?? 0;
      const cx = rect.x + rect.width * 0.5;
      const topY = rect.y;
      const bottomY = rect.y + rect.height;
      const ribbonW = rect.width * 0.34;
      helpers.fillRect(ctx, { x: cx - ribbonW * 0.5, y: topY, width: ribbonW, height: rect.height * 0.82 }, "#b38c63", 0.95 * alpha);
      helpers.line(ctx, cx - ribbonW * 0.22, topY + rect.height * 0.04, cx - ribbonW * 0.22, topY + rect.height * 0.78, "#7c5b3d", 1, 0.35 * alpha);
      helpers.line(ctx, cx + ribbonW * 0.22, topY + rect.height * 0.04, cx + ribbonW * 0.22, topY + rect.height * 0.78, "#d7b58b", 1, 0.25 * alpha);
      helpers.fillCircle(ctx, cx, topY + rect.height * 0.85, rect.width * 0.42, "#d6a55a", alpha);
      helpers.fillCircle(ctx, cx, topY + rect.height * 0.85, rect.width * 0.18, "#f3e2b8", 0.75 * alpha);
      if (warm > 0) {
        helpers.fillRect(ctx, { x: rect.x - rect.width * 0.35, y: rect.y - rect.height * 0.05, width: rect.width * 1.7, height: rect.height * 0.45 }, "#f59e0b", 0.14 * warm);
      }
      if (streetGlow > 0) {
        helpers.fillRect(ctx, { x: cx - rect.width * 0.18, y: rect.y + rect.height * 0.18, width: rect.width * 0.36, height: rect.height * 0.72 }, "#f6d27a", 0.22 * streetGlow);
      }
      helpers.line(ctx, cx, topY, cx, bottomY - rect.width * 0.42, "#c9a47b", 2, 0.9 * alpha);
      return true;
    },
    drawerEdge: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#b8c3d1", 0.9);
      return true;
    },
    kitchenInterior: ({ ctx, rect, helpers, visual }) => {
      const alpha = visual.alpha ?? 1;
      helpers.fillRect(ctx, rect, "#151313", alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.14, width: rect.width, height: rect.height * 0.66 }, "#2a2522", alpha);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.8, width: rect.width, height: rect.height * 0.2 }, "#332c27", alpha);
      const backWindow = { x: rect.x + rect.width * 0.74, y: rect.y + rect.height * 0.2, width: rect.width * 0.16, height: rect.height * 0.26 };
      helpers.fillRect(ctx, backWindow, "#211d1a", 0.9 * alpha);
      helpers.strokeRect(ctx, backWindow, "#4a4038", 1);
      return true;
    },
    kitchenTable: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#7a5b43", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.1 }, "#b08968", 0.9);
      for (let i = 0; i < 6; i += 1) {
        const yy = rect.y + rect.height * (0.15 + i * 0.13);
        helpers.line(ctx, rect.x + rect.width * 0.018, yy, rect.x + rect.width * 0.982, yy, "#4a3527", 1, 0.22);
      }
      return true;
    },
    blankLetter: ({ ctx, rect, helpers, visual, time }) => {
      const glow = visual.glowAlpha ?? 0;
      const sway = Math.sin(time * 0.8) * (rect.height * 0.014);
      const paper = { x: rect.x, y: rect.y + sway, width: rect.width, height: rect.height };
      helpers.fillRect(ctx, paper, "#f3ead7", visual.alpha ?? 1);
      helpers.strokeRect(ctx, paper, "#c9b89a", 1);
      helpers.fillRect(ctx, { x: paper.x + paper.width * 0.14, y: paper.y + paper.height * 0.58, width: paper.width * 0.34, height: Math.max(2, paper.height * 0.018) }, "#cabaa3", 0.8);
      if (glow > 0) {
        helpers.fillRect(ctx, { x: paper.x - paper.width * 0.036, y: paper.y - paper.height * 0.055, width: paper.width * 1.072, height: paper.height * 1.11 }, "#f6d27a", glow * 0.18);
      }
      return true;
    },
    kitchenWindowGlow: ({ ctx, rect, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#211d1a", 1);
      const inner = { x: rect.x + rect.width * 0.058, y: rect.y + rect.height * 0.075, width: rect.width * 0.884, height: rect.height * 0.85 };
      const pulse = 0.82 + Math.sin(time * 1.1) * 0.08;
      helpers.fillRect(ctx, inner, "#f2cf7b", pulse);
      helpers.line(ctx, inner.x + inner.width * 0.5, inner.y, inner.x + inner.width * 0.5, inner.y + inner.height, "#8b6b32", 2, 0.65);
      helpers.line(ctx, inner.x, inner.y + inner.height * 0.52, inner.x + inner.width, inner.y + inner.height * 0.52, "#8b6b32", 2, 0.65);
      return true;
    },
    playerSilhouette: ({ ctx, rect, helpers }) => {
      const body = { x: rect.x + rect.width * 0.22, y: rect.y + rect.height * 0.22, width: rect.width * 0.56, height: rect.height * 0.78 };
      helpers.fillRect(ctx, body, "#d1d5db", 0.95);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.18, rect.width * 0.22, "#e5e7eb", 0.98);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
