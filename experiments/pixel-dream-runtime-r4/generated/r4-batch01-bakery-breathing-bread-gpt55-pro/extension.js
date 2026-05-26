export const dreamCanvasExtension = {
  id: 'r4-batch01-bakery-breathing-bread-gpt55-pro-extension',
  visualDrawers: {
    bakeryFacade: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, '#201714', a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.06, y: rect.y + rect.height * 0.05, width: rect.width * 0.88, height: rect.height * 0.13 }, '#3a241b', a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.08, width: rect.width * 0.72, height: rect.height * 0.05 }, '#f6d7a7', 0.75 * a);
      const door = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.22, width: rect.width * 0.76, height: rect.height * 0.72 };
      helpers.fillRect(ctx, door, '#111827', a);
      const open = helpers.clamp01(visual.openAmount || 0);
      const slitH = door.height * (0.055 + open * 0.18);
      const slitY = door.y + door.height * 0.52;
      const slit = { x: door.x + door.width * 0.06, y: slitY, width: door.width * 0.88, height: slitH };
      helpers.fillRect(ctx, slit, '#2b170f', a);
      ctx.save();
      ctx.beginPath();
      ctx.rect(slit.x, slit.y, slit.width, slit.height);
      ctx.clip();
      const breath = 1 + Math.sin(time * 2.0) * 0.045 * (visual.breath || 0.25);
      for (let i = 0; i < 4; i++) {
        const yy = slit.y + slit.height * (0.18 + i * 0.22) * breath;
        helpers.line(ctx, slit.x + slit.width * 0.08, yy, slit.x + slit.width * 0.92, yy, '#b77945', 3, 0.85 * a);
        for (let j = 0; j < 5; j++) {
          const bx = slit.x + slit.width * (0.13 + j * 0.17);
          const by = yy - slit.height * 0.05 * breath;
          helpers.fillCircle(ctx, bx, by, slit.height * 0.09 * breath, '#d7a15f', 0.8 * a);
        }
      }
      ctx.restore();
      const slatCount = 10;
      for (let i = 0; i < slatCount; i++) {
        const y = door.y + i * door.height / slatCount;
        if (y + door.height / slatCount < slit.y || y > slit.y + slit.height) {
          helpers.fillRect(ctx, { x: door.x, y, width: door.width, height: door.height / slatCount - 2 }, '#56616f', 0.95 * a);
          helpers.line(ctx, door.x, y + door.height / slatCount - 2, door.x + door.width, y + door.height / slatCount - 2, '#94a3b8', 1, 0.35 * a);
        }
      }
      helpers.strokeRect(ctx, door, '#0f172a', 5);
      helpers.strokeRect(ctx, slit, '#f8c471', 2);
      return true;
    },
    glassCabinet: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.18, width: rect.width, height: rect.height * 0.82 }, '#5b3724', a);
      const glass = { x: rect.x + rect.width * 0.05, y: rect.y + rect.height * 0.08, width: rect.width * 0.9, height: rect.height * 0.62 };
      helpers.fillRect(ctx, glass, '#bfe7ff', 0.18 * a);
      const p = 0.5 + 0.5 * Math.sin(time * 2.55);
      const pillow = visual.pillow || 0.25;
      const toastW = glass.width * 0.42 * (1 + p * 0.08 * pillow);
      const toastH = glass.height * 0.42 * (1 + p * 0.18 * pillow);
      const tx = glass.x + glass.width * 0.29;
      const ty = glass.y + glass.height * 0.48 - toastH * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tx, ty + toastH * 0.35);
      ctx.quadraticCurveTo(tx + toastW * 0.08, ty, tx + toastW * 0.28, ty + toastH * 0.05);
      ctx.quadraticCurveTo(tx + toastW * 0.5, ty - toastH * 0.25 * pillow * p, tx + toastW * 0.72, ty + toastH * 0.05);
      ctx.quadraticCurveTo(tx + toastW * 0.94, ty, tx + toastW, ty + toastH * 0.35);
      ctx.lineTo(tx + toastW * 0.94, ty + toastH);
      ctx.lineTo(tx + toastW * 0.06, ty + toastH);
      ctx.closePath();
      ctx.fillStyle = '#e9b96e';
      ctx.globalAlpha = a;
      ctx.fill();
      ctx.strokeStyle = '#9a5f31';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, { x: glass.x + open * glass.width * 0.08, y: glass.y, width: glass.width, height: glass.height }, '#d9f5ff', 0.12 * a);
      helpers.line(ctx, glass.x + glass.width * 0.08 + open * 22, glass.y + 6, glass.x + glass.width * 0.9 + open * 22, glass.y + glass.height - 7, '#ffffff', 2, 0.45 * a);
      helpers.strokeRect(ctx, glass, '#dbeafe', 3);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.74, width: rect.width * 0.84, height: rect.height * 0.1 }, '#7c4a2d', a);
      return true;
    },
    wetPriceTag: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, '#f8f0c8', 0.92 * a);
      helpers.strokeRect(ctx, rect, '#b08952', 2);
      const p = helpers.clamp01(visual.changeAmount || helpers.progress(flags, time, 'seat_number_revealed', 1, 0));
      for (let i = 0; i < 4; i++) {
        const x = rect.x + rect.width * (0.18 + i * 0.18);
        helpers.line(ctx, x, rect.y + rect.height * 0.12, x - rect.width * 0.04, rect.y + rect.height * (0.55 + 0.25 * Math.sin(time * 2 + i)), '#8b6f47', 1, 0.18 * a * p);
      }
      ctx.save();
      ctx.fillStyle = p > 0.55 ? '#7c2d12' : '#78350f';
      ctx.globalAlpha = a;
      ctx.font = Math.floor(rect.height * 0.56) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p > 0.55 ? '27' : '¥8', rect.x + rect.width * 0.5, rect.y + rect.height * 0.57);
      ctx.restore();
      return true;
    },
    cabinetSteam: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual.alpha || 0) * (visual.density || 1);
      for (let i = 0; i < 9; i++) {
        const t = (time * 0.28 + i * 0.13) % 1;
        const x = rect.x + rect.width * (0.15 + i * 0.085) + Math.sin(time * 1.4 + i) * rect.width * 0.025;
        const y = rect.y + rect.height * (0.78 - t * 0.62);
        helpers.fillCircle(ctx, x, y, rect.height * (0.035 + t * 0.045), '#fff1d6', a * (1 - t) * 0.38);
      }
      return true;
    },
    breadRoad: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      if (a <= 0.01) return true;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.45, width: rect.width, height: rect.height * 0.42 }, '#d99b54', 0.32 * a);
      for (let i = 0; i < 8; i++) {
        const x = rect.x + rect.width * (0.07 + i * 0.125);
        const yy = rect.y + rect.height * (0.52 + Math.sin(time * 1.9 + i) * 0.035);
        helpers.fillCircle(ctx, x, yy, rect.height * (0.35 + 0.04 * Math.sin(time * 2.3 + i)), '#e8bd75', 0.9 * a);
        helpers.fillCircle(ctx, x - rect.height * 0.12, yy - rect.height * 0.08, rect.height * 0.1, '#fff0bf', 0.35 * a);
      }
      helpers.line(ctx, rect.x + rect.width * 0.03, rect.y + rect.height * 0.55, rect.x + rect.width * 0.97, rect.y + rect.height * 0.55, '#fff4cf', 3, 0.5 * a);
      return true;
    },
    ovenClassroom: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, '#33251f', a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.84 }, '#17110f', a);
      const inner = { x: rect.x + rect.width * 0.18, y: rect.y + rect.height * 0.2, width: rect.width * 0.64, height: rect.height * 0.52 };
      const open = helpers.clamp01(visual.openAmount || 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(inner.x, inner.y, inner.width, inner.height);
      ctx.clip();
      helpers.fillRect(ctx, inner, '#f9d98d', (0.25 + open * 0.75) * a);
      helpers.fillRect(ctx, { x: inner.x, y: inner.y + inner.height * 0.55, width: inner.width, height: inner.height * 0.45 }, '#9b6a3d', (0.45 + open * 0.35) * a);
      for (let i = 0; i < 3; i++) {
        const dx = inner.x + inner.width * (0.18 + i * 0.28);
        helpers.fillRect(ctx, { x: dx, y: inner.y + inner.height * 0.56, width: inner.width * 0.14, height: inner.height * 0.11 }, '#7c4a2d', open * a);
        helpers.line(ctx, dx, inner.y + inner.height * 0.67, dx - inner.width * 0.04, inner.y + inner.height * 0.88, '#5c3421', 2, open * a);
        helpers.line(ctx, dx + inner.width * 0.14, inner.y + inner.height * 0.67, dx + inner.width * 0.18, inner.y + inner.height * 0.88, '#5c3421', 2, open * a);
      }
      helpers.fillRect(ctx, { x: inner.x + inner.width * 0.62, y: inner.y + inner.height * 0.08, width: inner.width * 0.26, height: inner.height * 0.22 }, '#fff7c2', open * a);
      ctx.restore();
      const doorW = rect.width * 0.42;
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.5 - doorW * 0.5 - open * rect.width * 0.28, y: rect.y + rect.height * 0.17 + open * 8, width: doorW, height: rect.height * 0.62 }, '#4b2f24', a * (1 - open * 0.15));
      helpers.strokeRect(ctx, inner, '#fbbf24', 2 + open * 2);
      helpers.strokeRect(ctx, rect, '#111827', 5);
      return true;
    },
    ovenHaze: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha || 0;
      for (let i = 0; i < 7; i++) {
        const t = (time * 0.18 + i * 0.17) % 1;
        helpers.fillCircle(ctx, rect.x + rect.width * (0.18 + t * 0.64), rect.y + rect.height * (0.52 + Math.sin(time + i) * 0.12), rect.height * (0.06 + t * 0.08), '#ffe8a3', a * (1 - t) * 0.28);
      }
      return true;
    },
    classroomInterior: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      helpers.fillRect(ctx, rect, '#f4c983', a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.62, width: rect.width, height: rect.height * 0.38 }, '#6b4a32', a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.25, height: rect.height * 0.22 }, '#23311f', a);
      helpers.strokeRect(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.12, width: rect.width * 0.25, height: rect.height * 0.22 }, '#d6b16c', 3);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.72, y: rect.y + rect.height * 0.08, width: rect.width * 0.16, height: rect.height * 0.28 }, '#fff7c2', 0.95 * a);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const x = rect.x + rect.width * (0.18 + c * 0.15 + r * 0.025);
          const y = rect.y + rect.height * (0.5 + r * 0.12);
          helpers.fillRect(ctx, { x, y, width: rect.width * 0.07, height: rect.height * 0.04 }, '#8a5a35', 0.8 * a);
          helpers.line(ctx, x, y + rect.height * 0.04, x - 8, y + rect.height * 0.11, '#5d3a25', 2, a);
          helpers.line(ctx, x + rect.width * 0.07, y + rect.height * 0.04, x + rect.width * 0.07 + 8, y + rect.height * 0.11, '#5d3a25', 2, a);
        }
      }
      helpers.line(ctx, rect.x + rect.width * 0.72, rect.y + rect.height * 0.22, rect.x + rect.width * 0.38, rect.y + rect.height * 0.72, '#fff1a8', 18, 0.18 * a);
      return true;
    },
    seatNumberDesk: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const b = 1 + Math.sin(time * 2.1) * 0.025 * (visual.breath || 0.2);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.44 * b }, '#9a6238', a);
      helpers.strokeRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.44 * b }, '#f4d28f', 2);
      helpers.line(ctx, rect.x + rect.width * 0.12, rect.y + rect.height * 0.44, rect.x + rect.width * 0.03, rect.y + rect.height, '#5b3522', 4, a);
      helpers.line(ctx, rect.x + rect.width * 0.88, rect.y + rect.height * 0.44, rect.x + rect.width * 0.97, rect.y + rect.height, '#5b3522', 4, a);
      helpers.fillRect(ctx, { x: rect.x + rect.width * 0.33, y: rect.y + rect.height * 0.08, width: rect.width * 0.34, height: rect.height * 0.22 }, '#fff0c2', a);
      ctx.save();
      ctx.fillStyle = '#7c2d12';
      ctx.globalAlpha = a;
      ctx.font = Math.floor(rect.height * 0.18) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('27', rect.x + rect.width * 0.5, rect.y + rect.height * 0.195);
      ctx.restore();
      helpers.fillCircle(ctx, rect.x + rect.width * 0.5, rect.y + rect.height * 0.2, rect.width * 0.5, '#fde68a', (visual.glowAlpha || 0) * 0.12);
      return true;
    },
    chalkToastShadow: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha == null ? 1 : visual.alpha;
      const p = 0.5 + 0.5 * Math.sin(time * 2.2);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.16, width: rect.width, height: rect.height * 0.68 }, '#ffffff', 0.07 * a);
      ctx.save();
      ctx.beginPath();
      const w = rect.width * (0.72 + p * 0.04 * (visual.pillow || 0.5));
      const h = rect.height * (0.72 + p * 0.08 * (visual.pillow || 0.5));
      const x = rect.x + rect.width * 0.14;
      const y = rect.y + rect.height * 0.18;
      ctx.moveTo(x, y + h * 0.35);
      ctx.quadraticCurveTo(x + w * 0.15, y - h * 0.1, x + w * 0.5, y + h * 0.05);
      ctx.quadraticCurveTo(x + w * 0.85, y - h * 0.1, x + w, y + h * 0.35);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.strokeStyle = '#fff7ed';
      ctx.globalAlpha = 0.55 * a;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
