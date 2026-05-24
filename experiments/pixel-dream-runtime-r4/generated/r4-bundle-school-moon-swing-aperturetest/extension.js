export const dreamCanvasExtension = {
  id: 'r4-bundle-school-moon-swing-aperturetest-extension',
  visualDrawers: {
    schoolBlock: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const baseY = rect.y + rect.height * 0.52;
      helpers.fillRect(ctx, { x: rect.x, y: baseY, width: rect.width, height: rect.height * 0.48 }, '#111827', 0.9 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.02, y: rect.y + rect.height * 0.2, width: rect.width * 0.42, height: rect.height * 0.34 }, '#0f172a', 0.95 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.48, y: rect.y, width: rect.width * 0.5, height: rect.height * 0.54 }, '#162033', 0.9 * a);
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 6; col += 1) {
          const wx = rect.x + 22 + col * 28;
          const wy = rect.y + rect.height * 0.28 + row * 24;
          helpers.fillRect(ctx, { x: wx, y: wy, width: 14, height: 10 }, '#020617', 0.95 * a);
        }
      }
      for (let row = 0; row < 2; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          const wx = rect.x + rect.width * 0.56 + col * 32;
          const wy = rect.y + 18 + row * 28;
          helpers.fillRect(ctx, { x: wx, y: wy, width: 16, height: 12 }, '#020617', 0.9 * a);
        }
      }
      helpers.line(ctx, rect.x, rect.y + rect.height - 4, rect.x + rect.width, rect.y + rect.height - 4, '#334155', 2, 0.5 * a);
      return true;
    },
    trackBase: ({ ctx, rect, visual }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      ctx.save();
      ctx.globalAlpha = 0.18 * a;
      ctx.strokeStyle = '#cbd5e1';
      for (let i = 0; i < 3; i += 1) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4, rect.width * (0.42 - i * 0.07), rect.height * (0.42 - i * 0.07), 0.02, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    },
    swingMoonRig: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const push = helpers.progress(flags, time, 'swing_pushed', 2.2, 0);
      const swayBase = Math.sin(time * 0.55) * 0.07;
      const swayBoost = Math.sin(time * 1.85 + 0.4) * 0.34 * push;
      const angle = swayBase + swayBoost;
      const topY = rect.y + rect.height * 0.16;
      const leftX = rect.x + rect.width * 0.22;
      const rightX = rect.x + rect.width * 0.78;
      const legBottomY = rect.y + rect.height * 0.95;
      helpers.line(ctx, leftX, legBottomY, rect.x + rect.width * 0.37, topY, '#64748b', 5, a);
      helpers.line(ctx, rightX, legBottomY, rect.x + rect.width * 0.63, topY, '#64748b', 5, a);
      helpers.line(ctx, rect.x + rect.width * 0.31, topY, rect.x + rect.width * 0.69, topY, '#94a3b8', 6, a);
      const pivotX = rect.x + rect.width * 0.5;
      const pivotY = topY + 4;
      const ropeLen = rect.height * 0.36;
      const lampX = pivotX + Math.sin(angle) * ropeLen;
      const lampY = pivotY + Math.cos(angle) * ropeLen;
      helpers.line(ctx, pivotX - 18, pivotY, lampX - 34, lampY - 4, '#cbd5e1', 3, a);
      helpers.line(ctx, pivotX + 18, pivotY, lampX + 34, lampY - 4, '#cbd5e1', 3, a);
      helpers.fillCircle(ctx, lampX, lampY, rect.width * 0.18, '#fef3c7', 0.95 * a);
      helpers.fillCircle(ctx, lampX, lampY, rect.width * 0.24, '#fde68a', 0.18 * a);
      helpers.fillCircle(ctx, lampX, lampY, rect.width * 0.12, '#fff7d6', 0.55 * a);
      const shadowStretch = 0.2 + push * 0.65;
      const shadowW = rect.width * (0.18 + shadowStretch * 0.8);
      const shadowH = 14 + push * 10;
      const shadowX = pivotX + Math.sin(angle) * 90 - shadowW / 2;
      const shadowY = rect.y + rect.height * 0.97;
      helpers.fillRect(ctx, { x: shadowX, y: shadowY, width: shadowW, height: shadowH }, '#020617', 0.28 * a);
      return true;
    },
    shadowStep: ({ ctx, rect, visual, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, '#020617', 0.92 * a);
      helpers.line(ctx, rect.x, rect.y + 2, rect.x + rect.width, rect.y + 2, '#111827', 2, 0.7 * a);
      helpers.line(ctx, rect.x, rect.y + rect.height - 1, rect.x + rect.width, rect.y + rect.height - 1, '#334155', 1, 0.35 * a);
      return true;
    },
    highShadowLanding: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const glowProgress = helpers.progress(flags, time, 'track_awake', 1.2, 0);
      const glow = Math.max(visual.activeGlow == null ? 0 : visual.activeGlow, glowProgress);
      helpers.fillRect(ctx, rect, '#020617', 0.9 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.22, width: rect.width * 0.84, height: rect.height * 0.56 }, '#030712', 0.95 * a);
      helpers.line(ctx, rect.x + rect.width * 0.08, rect.y + 3, rect.x + rect.width * 0.92, rect.y + 3, '#fef3c7', 2, (0.15 + glow * 0.6) * a);
      helpers.line(ctx, rect.x + rect.width * 0.18, rect.y + rect.height - 2, rect.x + rect.width * 0.82, rect.y + rect.height - 2, '#334155', 2, 0.35 * a);
      if (glow > 0.01) {
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.08, width: rect.width * 0.64, height: rect.height * 0.18 }, '#fff7cc', 0.22 * glow * a);
      }
      return true;
    },
    trackRippleField: ({ ctx, rect, visual, time, flags, helpers }) => {
      const alpha = (visual.alpha == null ? 1 : visual.alpha) * helpers.progress(flags, time, 'track_awake', 1.5, 0);
      if (alpha <= 0.001) return true;
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const spin = time * 0.22;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 4; i += 1) {
        const t = i / 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(spin + t * Math.PI * 0.5);
        ctx.strokeStyle = i % 2 === 0 ? '#e2e8f0' : '#bfdbfe';
        ctx.lineWidth = 2 + i * 0.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rect.width * (0.42 - t * 0.08), rect.height * (0.38 - t * 0.06), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const shimmer = 0.18 + 0.1 * Math.sin(time * 2.4);
      ctx.globalAlpha = alpha * shimmer;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rect.width * 0.1, rect.height * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    },
    gymFrontComposite: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const openFromFlag = helpers.progress(flags, time, 'gym_open', 1.2, 0);
      const openAmount = Math.max(visual.openAmount == null ? 0 : visual.openAmount, openFromFlag);
      const glow = Math.max(visual.glowAlpha == null ? 0 : visual.glowAlpha, openFromFlag);
      helpers.fillRect(ctx, rect, '#0f172a', 0.92 * a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.84, height: rect.height * 0.78 }, '#1e293b', 0.9 * a);
      const door = {
        x: rect.x + rect.width * 0.34,
        y: rect.y + rect.height * 0.34,
        width: rect.width * 0.3,
        height: rect.height * 0.46
      };
      const split = door.width * 0.48 * openAmount;
      const interior = {
        x: door.x + 2,
        y: door.y + 2,
        width: door.width - 4,
        height: door.height - 4
      };
      helpers.fillRect(ctx, door, '#020617', 0.9 * a);
      helpers.fillRect(ctx, interior, '#fff7cc', 0.9 * glow * a);
      helpers.fillRect(ctx, { x: interior.x + interior.width * 0.08, y: interior.y + interior.height * 0.1, width: interior.width * 0.84, height: interior.height * 0.76 }, '#fef3c7', 0.5 * glow * a);
      helpers.fillRect(ctx, { x: door.x, y: door.y, width: Math.max(0, door.width * 0.5 - split), height: door.height }, '#111827', 0.95 * a);
      helpers.fillRect(ctx, { x: door.x + door.width * 0.5 + split, y: door.y, width: Math.max(0, door.width * 0.5 - split), height: door.height }, '#111827', 0.95 * a);
      helpers.line(ctx, door.x + door.width * 0.5, door.y, door.x + door.width * 0.5, door.y + door.height, '#475569', 2, (1 - openAmount) * a);
      helpers.strokeRect(ctx, door, '#475569', 2);
      helpers.strokeRect(ctx, { x: door.x - 6, y: door.y - 6, width: door.width + 12, height: door.height + 12 }, '#334155', 2);
      for (let i = 0; i < 4; i += 1) {
        const wy = rect.y + rect.height * 0.18 + i * 22;
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.14, y: wy, width: rect.width * 0.1, height: 10 }, '#0b1220', 0.8 * a);
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.76, y: wy, width: rect.width * 0.1, height: 10 }, '#0b1220', 0.8 * a);
      }
      const spill = rect.width * 0.2 * glow;
      if (spill > 1) {
        helpers.fillRect(ctx, { x: door.x + door.width * 0.15, y: rect.y + rect.height * 0.8, width: door.width * 0.7, height: rect.height * 0.1 }, '#fff7cc', 0.25 * glow * a);
      }
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
