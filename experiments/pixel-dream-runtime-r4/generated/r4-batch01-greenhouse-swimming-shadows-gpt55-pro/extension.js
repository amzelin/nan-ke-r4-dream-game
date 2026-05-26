export const dreamCanvasExtension = {
  id: "r4-batch01-greenhouse-swimming-shadows-gpt55-pro-extension",
  visualDrawers: {
    greenhouseRibs: ({ ctx, rect, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#07111f", 0.58);
      for (let i = 0; i <= 8; i++) {
        const x = rect.x + rect.width * i / 8;
        helpers.line(ctx, x, rect.y + rect.height, rect.x + rect.width * 0.5, rect.y, "#9ca3af", 2, 0.34);
      }
      for (let j = 0; j < 5; j++) {
        const y = rect.y + rect.height * (0.16 + j * 0.18);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y + Math.sin(time * 0.25 + j) * 4, "#cbd5e1", 1, 0.22);
      }
      return true;
    },
    foggyDeepSeaGlass: ({ ctx, rect, visual, time, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      const fog = visual.fogDensity === undefined ? 1 : visual.fogDensity;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
      g.addColorStop(0, "#03162b");
      g.addColorStop(0.55, "#063a58");
      g.addColorStop(1, "#020617");
      ctx.globalAlpha = 0.35 + open * 0.65;
      ctx.fillStyle = g;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.globalAlpha = open;
      for (let i = 0; i < 9; i++) {
        const yy = rect.y + rect.height * (0.2 + i * 0.075) + Math.sin(time * 0.45 + i) * 5;
        helpers.line(ctx, rect.x + rect.width * 0.08, yy, rect.x + rect.width * 0.92, yy + Math.sin(i) * 8, "#38bdf8", 1.5, 0.18);
      }
      const courtY = rect.y + rect.height * 0.72;
      helpers.line(ctx, rect.x + rect.width * 0.12, courtY, rect.x + rect.width * 0.9, courtY + 10, "#67e8f9", 2, 0.28 * open);
      helpers.line(ctx, rect.x + rect.width * 0.2, courtY + 28, rect.x + rect.width * 0.78, courtY + 36, "#67e8f9", 1, 0.18 * open);
      for (let i = 0; i < 2; i++) {
        const baseX = rect.x + rect.width * (0.34 + i * 0.33);
        const baseY = rect.y + rect.height * 0.76;
        const bend = open * (30 + 12 * Math.sin(time * 0.7 + i));
        helpers.line(ctx, baseX, baseY, baseX + bend, baseY - rect.height * 0.34, "#93c5fd", 4, 0.68 * open);
        helpers.strokeRect(ctx, { x: baseX + bend - 16, y: baseY - rect.height * 0.38, width: 34, height: 22 }, "#bfdbfe", 2);
      }
      for (let i = 0; i < 8; i++) {
        const x = rect.x + rect.width * (0.1 + i * 0.11);
        const top = rect.y + rect.height * (0.2 + 0.04 * Math.sin(time + i));
        helpers.line(ctx, x, rect.y + rect.height, x + Math.sin(time * 0.35 + i) * 18, top, "#0f766e", 3, 0.32 * open);
      }
      ctx.globalAlpha = 0.18 + fog * 0.72;
      const mist = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.width, rect.y + rect.height);
      mist.addColorStop(0, "#dbeafe");
      mist.addColorStop(0.5, "#f8fafc");
      mist.addColorStop(1, "#bfdbfe");
      ctx.fillStyle = mist;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.globalAlpha = 0.28 * fog;
      for (let i = 0; i < 14; i++) {
        const y = rect.y + rect.height * ((i + 1) / 15);
        helpers.line(ctx, rect.x + 12, y, rect.x + rect.width - 12, y + Math.sin(i * 1.7) * 10, "#ffffff", 1, 0.36);
      }
      ctx.globalAlpha = 1;
      helpers.strokeRect(ctx, rect, "#e5e7eb", 5);
      helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#e5e7eb", 3, 0.72);
      helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5, "#e5e7eb", 3, 0.72);
      ctx.restore();
      return true;
    },
    tallSunflowers: ({ ctx, rect, visual, time, helpers }) => {
      const count = Math.max(3, Math.floor(visual.density || 5));
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const x = rect.x + rect.width * (0.08 + t * 0.84);
        const stemH = rect.height * (0.72 + 0.18 * ((i % 3) / 2));
        const sway = Math.sin(time * 0.7 + i) * (visual.sway || 0.25) * 18;
        const topX = x + sway;
        const topY = rect.y + rect.height - stemH;
        helpers.line(ctx, x, rect.y + rect.height, topX, topY, "#166534", 5, 0.9);
        helpers.line(ctx, x + 4, rect.y + rect.height * 0.7, x + 36, rect.y + rect.height * 0.62, "#15803d", 3, 0.75);
        helpers.line(ctx, x - 2, rect.y + rect.height * 0.78, x - 34, rect.y + rect.height * 0.7, "#15803d", 3, 0.7);
        for (let p = 0; p < 12; p++) {
          const a = Math.PI * 2 * p / 12;
          helpers.fillCircle(ctx, topX + Math.cos(a) * 18, topY + Math.sin(a) * 18, 9, "#facc15", 0.92);
        }
        helpers.fillCircle(ctx, topX, topY, 16, "#78350f", 1);
        helpers.fillCircle(ctx, topX - 4, topY - 3, 5, "#451a03", 0.7);
      }
      return true;
    },
    airSwimmingChild: ({ ctx, rect, time, helpers }) => {
      const bob = Math.sin(time * 2.1) * 7;
      const cx = rect.x + rect.width * 0.5;
      const cy = rect.y + rect.height * 0.5 + bob;
      helpers.fillCircle(ctx, cx - rect.width * 0.28, cy - 7, rect.height * 0.18, "#f6c7a8", 1);
      helpers.fillRect(ctx, { x: cx - rect.width * 0.2, y: cy - 16, width: rect.width * 0.42, height: rect.height * 0.36 }, "#ef4444", 0.95);
      helpers.line(ctx, cx + 8, cy - 4, cx + rect.width * 0.42, cy - 22 + Math.sin(time * 3) * 6, "#f6c7a8", 5, 1);
      helpers.line(ctx, cx - 4, cy + 8, cx - rect.width * 0.36, cy + 24 + Math.cos(time * 2.5) * 6, "#f6c7a8", 5, 1);
      helpers.line(ctx, cx + 20, cy + 12, cx + rect.width * 0.46, cy + 26 + Math.sin(time * 2.3) * 7, "#f6c7a8", 5, 1);
      for (let i = 0; i < 5; i++) helpers.fillCircle(ctx, rect.x + rect.width * (0.15 + i * 0.16), cy + 20 + Math.sin(time + i) * 4, 3, "#bae6fd", 0.45);
      return true;
    },
    greenhousePots: ({ ctx, rect, visual, helpers }) => {
      const n = Math.max(1, Math.floor(visual.segments || 8));
      for (let i = 0; i < n; i++) {
        const w = rect.width / n * 0.78;
        const x = rect.x + rect.width * (i + 0.11) / n;
        const y = rect.y + rect.height * (0.18 + (i % 2) * 0.08);
        helpers.fillRect(ctx, { x, y, width: w, height: rect.height * 0.7 }, "#7c2d12", 1);
        helpers.fillRect(ctx, { x: x - 3, y, width: w + 6, height: 10 }, "#9a3412", 1);
        helpers.fillRect(ctx, { x: x + 5, y: y + 12, width: w - 10, height: 8 }, "#3f1f0f", 0.8);
      }
      return true;
    },
    greenhouseDoor: ({ ctx, rect, visual, helpers }) => {
      const open = helpers.clamp01(visual.openAmount || 0);
      helpers.fillRect(ctx, rect, "#0f172a", 0.92 - open * 0.48);
      const gapW = rect.width * (0.08 + open * 0.52);
      helpers.fillRect(ctx, { x: rect.x + rect.width - gapW, y: rect.y + 10, width: gapW, height: rect.height - 20 }, "#0ea5e9", 0.28 + open * 0.55);
      helpers.strokeRect(ctx, rect, "#94a3b8", 4);
      helpers.line(ctx, rect.x + rect.width - gapW, rect.y + 8, rect.x + rect.width - gapW, rect.y + rect.height - 8, "#e0f2fe", 2, 0.45 + (visual.glowAlpha || 0) * 0.4);
      helpers.fillCircle(ctx, rect.x + rect.width * 0.78, rect.y + rect.height * 0.52, 5, "#f8fafc", 0.7);
      return true;
    },
    shadowFish: ({ ctx, rect, visual, time, helpers }) => {
      const a = visual.alpha === undefined ? 1 : visual.alpha;
      const glow = visual.glowAlpha || 0.6;
      const cx = rect.x + rect.width * 0.48;
      const cy = rect.y + rect.height * 0.5 + Math.sin(time * (visual.speed || 1) * 2) * rect.height * 0.06;
      ctx.save();
      ctx.globalAlpha = a;
      helpers.fillCircle(ctx, cx, cy, rect.height * 0.34, "#22d3ee", 0.22 * glow);
      helpers.fillCircle(ctx, cx - rect.width * 0.06, cy, rect.height * 0.25, "#67e8f9", 0.72);
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.18, cy);
      ctx.quadraticCurveTo(rect.x + rect.width * 0.48, rect.y + rect.height * 0.08, rect.x + rect.width * 0.78, cy);
      ctx.quadraticCurveTo(rect.x + rect.width * 0.48, rect.y + rect.height * 0.92, rect.x + rect.width * 0.18, cy);
      ctx.fillStyle = "rgba(8,47,73,0.86)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.76, cy);
      ctx.lineTo(rect.x + rect.width * 0.98, rect.y + rect.height * 0.22 + Math.sin(time * 3) * 4);
      ctx.lineTo(rect.x + rect.width * 0.94, rect.y + rect.height * 0.78 + Math.cos(time * 3) * 4);
      ctx.closePath();
      ctx.fillStyle = "rgba(34,211,238,0.48)";
      ctx.fill();
      helpers.fillCircle(ctx, rect.x + rect.width * 0.3, cy - rect.height * 0.06, 3, "#e0f2fe", 0.9);
      for (let i = 0; i < 4; i++) helpers.line(ctx, rect.x + rect.width * (0.05 + i * 0.06), cy + Math.sin(time + i) * 7, rect.x - rect.width * (0.12 + i * 0.04), cy + Math.sin(time * 0.8 + i) * 10, "#22d3ee", 2, 0.18 * glow);
      ctx.restore();
      return true;
    },
    nearGlassFramePiece: ({ ctx, rect, visual, time, helpers }) => {
      const alpha = visual.alpha === undefined ? 1 : visual.alpha;
      const o = visual.orientation || "top";
      helpers.fillRect(ctx, rect, "#dbeafe", 0.05 * alpha);
      if (o === "top" || o === "bottom") {
        helpers.line(ctx, rect.x, rect.y + rect.height * 0.5, rect.x + rect.width, rect.y + rect.height * 0.5, "#cbd5e1", 5, 0.34 * alpha);
        const count = 10;
        for (let i = 0; i <= count; i++) {
          const x = rect.x + rect.width * i / count;
          helpers.line(ctx, x, rect.y + rect.height * 0.15, x + rect.width * 0.018, rect.y + rect.height * 0.85, "#e5e7eb", 1, 0.16 * alpha);
        }
      } else {
        helpers.line(ctx, rect.x + rect.width * 0.5, rect.y, rect.x + rect.width * 0.5, rect.y + rect.height, "#cbd5e1", 5, 0.34 * alpha);
        for (let i = 0; i < 5; i++) {
          const y = rect.y + rect.height * (i + 0.5) / 5;
          helpers.line(ctx, rect.x + rect.width * 0.2, y, rect.x + rect.width * 0.8, y + Math.sin(time * 0.2 + i) * 8, "#e5e7eb", 1, 0.14 * alpha);
        }
      }
      return true;
    },
    blueCorridor: ({ ctx, rect, visual, time, helpers }) => {
      const glow = visual.glowAlpha === undefined ? 0.45 : visual.glowAlpha;
      const length = visual.length || 1;
      const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
      g.addColorStop(0, "#031525");
      g.addColorStop(0.55, "#075985");
      g.addColorStop(1, "#020617");
      ctx.fillStyle = g;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      const cx = rect.x + rect.width * 0.56;
      for (let i = 0; i < 9; i++) {
        const k = i / 8;
        const y = rect.y + rect.height * (0.12 + k * 0.83);
        const half = rect.width * (0.06 + k * 0.5) * length;
        helpers.line(ctx, cx - half, y, cx + half, y, "#7dd3fc", 1 + k * 2, (0.12 + k * 0.12) * glow);
        helpers.line(ctx, cx - half, y, rect.x, rect.y + rect.height, "#38bdf8", 1, 0.1 * glow);
        helpers.line(ctx, cx + half, y, rect.x + rect.width, rect.y + rect.height, "#38bdf8", 1, 0.1 * glow);
      }
      for (let i = 0; i < 12; i++) {
        const x = rect.x + rect.width * (0.08 + i * 0.075);
        helpers.fillCircle(ctx, x, rect.y + rect.height * (0.22 + 0.05 * Math.sin(time * 0.6 + i)), 2 + (i % 3), "#bae6fd", 0.2 + 0.18 * glow);
      }
      return true;
    },
    corridorSheen: ({ ctx, rect, visual, time, helpers }) => {
      helpers.fillRect(ctx, rect, "#0369a1", 0.22);
      for (let i = 0; i < 10; i++) {
        const y = rect.y + rect.height * (i / 10) + Math.sin(time * (visual.speed || 1) + i) * 3;
        helpers.line(ctx, rect.x + rect.width * 0.06, y, rect.x + rect.width * 0.94, y + Math.sin(i) * 5, "#e0f2fe", 1, 0.16);
      }
      return true;
    },
    departedDoorFrame: ({ ctx, rect, helpers }) => {
      helpers.strokeRect(ctx, rect, "#cbd5e1", 7);
      helpers.fillRect(ctx, { x: rect.x - 26, y: rect.y, width: 26, height: rect.height }, "#020617", 0.65);
      helpers.fillRect(ctx, { x: rect.x + rect.width, y: rect.y, width: 26, height: rect.height }, "#020617", 0.65);
      helpers.line(ctx, rect.x + rect.width, rect.y + 10, rect.x + rect.width + 22, rect.y + rect.height * 0.55, "#38bdf8", 2, 0.45);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
