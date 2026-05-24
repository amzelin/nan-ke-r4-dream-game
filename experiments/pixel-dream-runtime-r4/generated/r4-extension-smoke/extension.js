export const dreamCanvasExtension = {
  id: "r4-extension-smoke-extension",
  visualDrawers: {
    smokeWindowGlyph({ ctx, rect, visual, time, flags, helpers }) {
      const p = Math.max(visual.openAmount || 0, helpers.progress(flags, time, "moon_window_opening", 1.2, 0));
      const glow = visual.glowAlpha || 0.18;
      helpers.fillRect(ctx, rect, "#0a0f1b", 1);
      helpers.strokeRect(ctx, rect, "#7c8ba6", 5);
      const inset = 18;
      const inner = {
        x: rect.x + inset,
        y: rect.y + inset,
        width: rect.width - inset * 2,
        height: rect.height - inset * 2,
      };
      helpers.fillRect(ctx, inner, "#020617", 1);
      helpers.fillCircle(ctx, inner.x + inner.width * 0.72, inner.y + inner.height * (0.38 - p * 0.1), 28 + p * 22, "#f8fafc", 0.28 + glow * 0.42);
      helpers.line(ctx, inner.x + inner.width * 0.5, inner.y, inner.x + inner.width * 0.5, inner.y + inner.height, "#64748b", 3, 0.85);
      const leftPanelWidth = inner.width * 0.5 * (1 - p);
      const rightPanelX = inner.x + inner.width - leftPanelWidth;
      if (leftPanelWidth > 1) {
        helpers.fillRect(ctx, { x: inner.x, y: inner.y, width: leftPanelWidth, height: inner.height }, "#1e293b", 0.95);
        helpers.fillRect(ctx, { x: rightPanelX, y: inner.y, width: leftPanelWidth, height: inner.height }, "#1e293b", 0.95);
      }
      for (let i = 0; i < 7; i += 1) {
        const phase = (time * 0.35 + i * 0.17) % 1;
        const x = inner.x + 18 + i * 26 + Math.sin(time * 1.2 + i) * 3;
        const y = inner.y + inner.height - phase * inner.height;
        helpers.fillRect(ctx, { x, y, width: 8, height: 2 }, "#c4b5fd", 0.12 + p * 0.24);
      }
      return true;
    },
    moonShadowGlyph({ ctx, rect, visual, time, helpers }) {
      const pulse = 0.75 + Math.sin(time * 2.1) * 0.25;
      helpers.fillRect(ctx, rect, "#dbeafe", visual.alpha || 0.2);
      helpers.strokeRect(ctx, rect, "#93c5fd", 2);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.28, rect.y + rect.height * 0.42, 18 + pulse * 5, "#fef9c3", 0.2 + (visual.glowAlpha || 0) * 0.38);
      helpers.line(ctx, rect.x + 8, rect.y + rect.height - 16, rect.x + rect.width - 8, rect.y + 20, "#bfdbfe", 3, 0.18 + (visual.glowAlpha || 0) * 0.24);
      return true;
    },
  },
  drawEntity() {
    return false;
  },
};

export default dreamCanvasExtension;
