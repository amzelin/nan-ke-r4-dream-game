export const dreamCanvasExtension = {
  id: "r4-batch01-greenhouse-swimming-shadows-extension",
  visualDrawers: {
    greenhouseStructure: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      helpers.fillRect(ctx, rect, "#071826", 0.35 * a);
      const cols = 10;
      const rows = 4;
      for (let i = 0; i <= cols; i++) {
        const x = rect.x + (rect.width * i) / cols;
        helpers.line(ctx, x, rect.y, x, rect.y + rect.height, "#93c5fd", 1, 0.08 * a);
      }
      for (let j = 0; j <= rows; j++) {
        const y = rect.y + (rect.height * j) / rows;
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#93c5fd", 1, 0.06 * a);
      }
      const d = Math.max(0, Math.min(1, visual?.density ?? 0.6));
      helpers.fillRect(ctx, rect, "#0b2a3f", 0.12 * d * a);
      return true;
    },

    sunflowerTall: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const segments = Math.max(3, Math.floor(visual?.segments ?? 7));
      const sway = 0.06 + 0.02 * (visual?.driftX ?? 0.4);
      const t = time * 0.7;
      for (let i = 0; i < segments; i++) {
        const lane = (i + 0.5) / segments;
        const baseX = rect.x + rect.width * lane;
        const baseY = rect.y + rect.height;
        const topY = rect.y + rect.height * (0.06 + 0.06 * (i % 3));
        const dx = Math.sin(t + i * 0.8) * rect.width * sway * (0.7 + 0.3 * helpers.yoyo(lane));
        helpers.line(ctx, baseX, baseY, baseX + dx, topY, "#14532d", 3, 0.55 * a);
        helpers.line(ctx, baseX + 2, baseY, baseX + dx + 2, topY, "#22c55e", 1, 0.22 * a);
        const ly = rect.y + rect.height * (0.55 + 0.15 * Math.sin(i));
        helpers.line(ctx, baseX, ly, baseX + dx * 0.6 + rect.width * 0.03, ly - rect.height * 0.05, "#16a34a", 2, 0.25 * a);
        helpers.line(ctx, baseX, ly + rect.height * 0.03, baseX + dx * 0.5 - rect.width * 0.025, ly - rect.height * 0.02, "#16a34a", 2, 0.22 * a);
        const hx = baseX + dx;
        const hy = topY + rect.height * 0.06;
        const r = Math.max(10, rect.width * 0.04);
        helpers.fillCircle(ctx, hx, hy, r * 1.05, "#fbbf24", 0.55 * a);
        helpers.fillCircle(ctx, hx, hy, r * 0.55, "#7c2d12", 0.55 * a);
        for (let p = 0; p < 8; p++) {
          const ang = (Math.PI * 2 * p) / 8 + 0.3 * Math.sin(t + i);
          const px = hx + Math.cos(ang) * r * 1.25;
          const py = hy + Math.sin(ang) * r * 1.05;
          helpers.fillCircle(ctx, px, py, r * 0.22, "#fde68a", 0.28 * a);
        }
      }
      return true;
    },

    potCluster: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const pots = Math.max(4, Math.floor(visual?.panels ?? 8));
      helpers.fillRect(ctx, rect, "#0b1220", 0.25 * a);
      for (let i = 0; i < pots; i++) {
        const u = (i + 0.5) / pots;
        const w = rect.width * (0.075 + 0.02 * (i % 3));
        const h = rect.height * (0.55 + 0.12 * ((i + 1) % 4));
        const x = rect.x + rect.width * u - w * 0.5;
        const y = rect.y + rect.height - h;
        const potRect = { x, y, width: w, height: h };
        helpers.fillRect(ctx, potRect, "#4b5563", 0.75 * a);
        helpers.strokeRect(ctx, potRect, "#9ca3af", 1);
        helpers.fillRect(ctx, { x: x - w * 0.02, y: y + h * 0.12, width: w * 1.04, height: h * 0.1 }, "#6b7280", 0.7 * a);
        helpers.fillRect(ctx, { x: x + w * 0.08, y: y + h * 0.12, width: w * 0.84, height: h * 0.18 }, "#3f2a1b", 0.75 * a);
      }
      const d = Math.max(0, Math.min(1, visual?.density ?? 0.8));
      const drift = Math.sin(time * 0.7) * rect.width * 0.01;
      helpers.fillRect(ctx, { x: rect.x + drift, y: rect.y + rect.height * 0.05, width: rect.width, height: rect.height * 0.85 }, "#93c5fd", 0.06 * d * a);
      return true;
    },

    airWaterField: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const sp = Math.max(0, visual?.speed ?? 0.7);
      const d = Math.max(0, Math.min(1, visual?.density ?? 0.5));
      helpers.fillRect(ctx, rect, "#0b3a5a", 0.18 * a);
      const lines = 12;
      for (let i = 0; i < lines; i++) {
        const u = i / (lines - 1);
        const x1 = rect.x + rect.width * u;
        const y1 = rect.y + rect.height * (0.2 + 0.7 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * sp + i)));
        const x2 = x1 + rect.width * 0.08 * Math.sin(time * sp * 0.9 + i * 1.7);
        const y2 = rect.y + rect.height * (0.15 + 0.7 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * sp * 1.2 + i * 0.8)));
        helpers.line(ctx, x1, y1, x2, y2, "#7dd3fc", 2, 0.09 * d * a);
      }
      const bubbles = 10;
      for (let b = 0; b < bubbles; b++) {
        const u = (b + 0.25) / bubbles;
        const phase = time * sp + b * 1.3;
        const cx = rect.x + rect.width * u + Math.sin(phase) * rect.width * 0.01;
        const cy = rect.y + rect.height * (0.9 - 0.8 * helpers.clamp01((Math.sin(phase * 0.7) + 1) * 0.5));
        const r = rect.height * (0.02 + 0.01 * (b % 3));
        helpers.fillCircle(ctx, cx, cy, r, "#e0f2fe", 0.06 * a);
        helpers.strokeRect(ctx, { x: cx - r, y: cy - r, width: r * 2, height: r * 2 }, "#bae6fd", 1);
      }
      return true;
    },

    swimmerKid: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const sp = Math.max(0, visual?.speed ?? 0.6);
      const bob = Math.sin(time * 3.2 * sp) * rect.height * 0.08;
      const lean = Math.sin(time * 2.1 * sp) * rect.width * 0.05;
      const body = { x: rect.x + rect.width * 0.18 + lean, y: rect.y + rect.height * 0.28 + bob, width: rect.width * 0.64, height: rect.height * 0.44 };
      helpers.line(ctx, rect.x + rect.width * 0.05, rect.y + rect.height * 0.7 + bob, rect.x + rect.width * 0.95, rect.y + rect.height * 0.7 + bob, "#7dd3fc", 2, 0.12 * a);
      helpers.fillRect(ctx, body, "#fecaca", 0.45 * a);
      helpers.fillRect(ctx, { x: body.x, y: body.y + body.height * 0.55, width: body.width, height: body.height * 0.45 }, "#1d4ed8", 0.55 * a);
      const hx = rect.x + rect.width * 0.72 + lean;
      const hy = rect.y + rect.height * 0.28 + bob;
      helpers.fillCircle(ctx, hx, hy, rect.height * 0.18, "#fee2e2", 0.55 * a);
      helpers.fillCircle(ctx, hx, hy - rect.height * 0.03, rect.height * 0.18, "#0f172a", 0.25 * a);
      helpers.line(ctx, rect.x + rect.width * 0.35 + lean, rect.y + rect.height * 0.5 + bob, rect.x + rect.width * 0.15 + lean, rect.y + rect.height * 0.35 + bob, "#fecaca", 3, 0.35 * a);
      return true;
    },

    foggyGlassAperture: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const open = helpers.clamp01(visual?.openAmount ?? 0);
      const fog = helpers.clamp01(visual?.density ?? 1);
      const glow = helpers.clamp01(visual?.glowAlpha ?? 0.15);
      helpers.fillRect(ctx, rect, "#0b1220", 0.55 * a);
      const inset = Math.max(6, Math.min(rect.width, rect.height) * 0.06);
      const inner = { x: rect.x + inset, y: rect.y + inset, width: rect.width - inset * 2, height: rect.height - inset * 2 };
      helpers.fillRect(ctx, inner, "#051624", 0.8 * a);

      const oceanFlag = flags?.ocean_revealed ? 1 : 0;
      const oceanMix = helpers.clamp01(open * 0.7 + oceanFlag * 0.65);
      helpers.fillRect(ctx, inner, "#0b2540", (0.35 + 0.35 * oceanMix) * a);
      helpers.fillRect(ctx, { x: inner.x, y: inner.y + inner.height * 0.55, width: inner.width, height: inner.height * 0.45 }, "#062033", (0.45 + 0.35 * oceanMix) * a);

      const yardA = (1 - oceanMix) * 0.25 * a;
      if (yardA > 0.001) {
        helpers.line(ctx, inner.x + inner.width * 0.08, inner.y + inner.height * 0.78, inner.x + inner.width * 0.92, inner.y + inner.height * 0.78, "#94a3b8", 2, yardA);
        for (let i = 0; i < 6; i++) {
          const x = inner.x + inner.width * (0.1 + i * 0.14);
          helpers.line(ctx, x, inner.y + inner.height * 0.62, x, inner.y + inner.height * 0.82, "#cbd5e1", 2, yardA);
        }
      }

      const seaA = oceanMix * 0.28 * a;
      for (let i = 0; i < 14; i++) {
        const u = (i + 0.5) / 14;
        const cx = inner.x + inner.width * u + Math.sin(time * 0.6 + i) * inner.width * 0.01;
        const cy = inner.y + inner.height * (0.25 + 0.65 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.5 + i * 1.7)));
        const r = Math.max(1.5, inner.width * 0.008);
        helpers.fillCircle(ctx, cx, cy, r, "#a5f3fc", seaA);
      }

      const bend = flags?.hoop_bending ? helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.6)) : 0;
      const bendAmt = oceanMix * (0.15 + 0.25 * bend);
      const poleX = inner.x + inner.width * 0.72;
      const poleTopY = inner.y + inner.height * 0.34;
      const poleBotY = inner.y + inner.height * 0.9;
      const dx = inner.width * bendAmt;
      helpers.line(ctx, poleX, poleBotY, poleX - dx, poleTopY, "#0ea5e9", 3, (0.12 + 0.25 * oceanMix) * a);
      helpers.line(ctx, poleX - dx, poleTopY, poleX - dx - inner.width * 0.12, poleTopY + inner.height * 0.06, "#22c55e", 3, (0.1 + 0.25 * oceanMix) * a);
      helpers.fillCircle(ctx, poleX - dx - inner.width * 0.14, poleTopY + inner.height * 0.075, inner.width * 0.03, "#16a34a", (0.08 + 0.25 * oceanMix) * a);

      helpers.fillRect(ctx, inner, "#e2e8f0", (0.2 + 0.35 * fog) * (1 - open * 0.85) * a);
      const streakA = (0.18 + 0.18 * fog) * (1 - open) * a;
      for (let s = 0; s < 9; s++) {
        const x = inner.x + inner.width * ((s + 0.2) / 9);
        const y1 = inner.y + inner.height * (0.05 + 0.1 * (s % 3));
        const y2 = inner.y + inner.height * (0.9 - 0.05 * (s % 2));
        helpers.line(ctx, x, y1, x + inner.width * 0.02 * Math.sin(time * 0.4 + s), y2, "#cbd5e1", 2, streakA);
      }
      const wipeCx = inner.x + inner.width * 0.52;
      const wipeCy = inner.y + inner.height * 0.56;
      const wipeR = Math.min(inner.width, inner.height) * (0.18 + 0.2 * open);
      helpers.fillCircle(ctx, wipeCx, wipeCy, wipeR * 1.05, "#000000", 0.10 * (1 - open) * a);
      helpers.fillCircle(ctx, wipeCx, wipeCy, wipeR, "#93c5fd", 0.08 * open * a);
      helpers.strokeRect(ctx, inner, "#93c5fd", 2);
      helpers.strokeRect(ctx, rect, "#7dd3fc", 2);
      helpers.fillRect(ctx, rect, "#38bdf8", 0.03 * glow * a);
      return true;
    },

    doorWithCrack: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const open = helpers.clamp01(visual?.openAmount ?? 0.05);
      const glow = helpers.clamp01(visual?.glowAlpha ?? 0);
      helpers.fillRect(ctx, rect, "#111827", 0.85 * a);
      helpers.strokeRect(ctx, rect, "#475569", 2);
      const pad = rect.width * 0.08;
      helpers.strokeRect(ctx, { x: rect.x + pad, y: rect.y + rect.height * 0.14, width: rect.width - pad * 2, height: rect.height * 0.74 }, "#334155", 2);
      const crackW = rect.width * (0.03 + 0.11 * open);
      const crackX = rect.x + rect.width * 0.08;
      const crack = { x: crackX, y: rect.y + rect.height * 0.72, width: crackW, height: rect.height * 0.22 };
      helpers.fillRect(ctx, crack, "#22d3ee", (0.08 + 0.35 * glow) * a);
      helpers.fillRect(ctx, { x: crackX, y: rect.y + rect.height * 0.12, width: crackW * 0.55, height: rect.height * 0.62 }, "#38bdf8", (0.03 + 0.22 * glow) * a);
      const shimmer = 0.5 + 0.5 * Math.sin(time * 2.4);
      helpers.fillRect(ctx, crack, "#a5f3fc", (0.03 + 0.07 * shimmer) * glow * a);
      return true;
    },

    shadowFishGlow: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const g = helpers.clamp01(visual?.glowAlpha ?? 0.9);
      const sp = Math.max(0, visual?.speed ?? 0.7);
      const wig = Math.sin(time * 4.2 * sp) * rect.height * 0.12;
      const body = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.25 + wig, width: rect.width * 0.72, height: rect.height * 0.5 };
      helpers.fillRect(ctx, body, "#020617", 0.55 * a);
      helpers.fillRect(ctx, { x: body.x - rect.width * 0.05, y: body.y - rect.height * 0.25, width: body.width + rect.width * 0.1, height: body.height + rect.height * 0.5 }, "#22d3ee", 0.08 * g * a);
      helpers.line(ctx, body.x, body.y + body.height * 0.5, rect.x + rect.width * 0.02, rect.y + rect.height * 0.5 - wig, "#0ea5e9", 3, 0.25 * g * a);
      helpers.line(ctx, body.x, body.y + body.height * 0.5, rect.x + rect.width * 0.02, rect.y + rect.height * 0.5 + wig, "#0ea5e9", 3, 0.22 * g * a);
      helpers.fillCircle(ctx, body.x + body.width * 0.82, body.y + body.height * 0.35, Math.max(2, rect.height * 0.08), "#a5f3fc", 0.35 * g * a);
      for (let i = 0; i < 4; i++) {
        const y = rect.y + rect.height * (0.2 + i * 0.2) + Math.sin(time * 2.2 + i) * rect.height * 0.03;
        helpers.line(ctx, rect.x + rect.width * 0.65, y, rect.x + rect.width * 0.98, y, "#67e8f9", 2, 0.05 * g * a);
      }
      return true;
    },

    glassCondensationFilm: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const d = helpers.clamp01(visual?.density ?? 0.6);
      const sp = Math.max(0, visual?.speed ?? 0.25);
      helpers.fillRect(ctx, rect, "#e2e8f0", 0.06 * d * a);
      const drips = 18;
      for (let i = 0; i < drips; i++) {
        const u = (i + 0.35) / drips;
        const x = rect.x + rect.width * u + Math.sin(time * 0.7 * sp + i) * rect.width * 0.005;
        const y1 = rect.y + rect.height * (0.02 + 0.18 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.4 * sp + i)));
        const y2 = rect.y + rect.height * (0.55 + 0.4 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.35 * sp + i * 1.3)));
        helpers.line(ctx, x, y1, x, y2, "#cbd5e1", 2, 0.06 * d * a);
      }
      return true;
    },

    glassCondensationEdge: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const d = helpers.clamp01(visual?.density ?? 0.75);
      const sp = Math.max(0, visual?.speed ?? 0.28);
      helpers.fillRect(ctx, rect, "#e2e8f0", 0.085 * d * a);
      const lipH = Math.max(3, rect.height * 0.18);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: lipH }, "#cbd5e1", 0.11 * d * a);
      const drips = 9;
      for (let i = 0; i < drips; i++) {
        const u = (i + 0.35) / drips;
        const x = rect.x + rect.width * u + Math.sin(time * 0.9 * sp + i * 1.7) * rect.width * 0.01;
        const y1 = rect.y + lipH * 0.8;
        const y2 = rect.y + rect.height * (0.55 + 0.35 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.5 * sp + i)));
        helpers.line(ctx, x, y1, x, y2, "#f1f5f9", 2, 0.12 * d * a);
        helpers.fillCircle(ctx, x, y2, Math.max(1.5, rect.height * 0.06), "#f8fafc", 0.1 * d * a);
      }
      return true;
    },

    corridorEntryFrame: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const g = helpers.clamp01(visual?.glowAlpha ?? 0.35);
      // Draw a visible threshold: outside(left) -> corridor(inside)
      // Frame
      helpers.fillRect(ctx, rect, "#020617", 0.55 * a);
      const inset = Math.max(6, Math.min(rect.width, rect.height) * 0.08);
      const inner = { x: rect.x + inset, y: rect.y + inset, width: rect.width - inset * 2, height: rect.height - inset * 2 };
      helpers.fillRect(ctx, inner, "#041a2e", 0.65 * a);
      // Door jamb glow
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.4);
      const edgeW = Math.max(4, rect.width * 0.06);
      helpers.fillRect(ctx, { x: rect.x + rect.width - edgeW, y: rect.y, width: edgeW, height: rect.height }, "#22d3ee", (0.05 + 0.06 * pulse) * g * a);
      // Slight occluding lip (local, not blanket)
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: Math.max(5, rect.height * 0.07) }, "#0b1220", 0.35 * a);
      helpers.strokeRect(ctx, rect, "#7dd3fc", 2);
      return true;
    },

    blueCorridorShell: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const haze = helpers.clamp01(visual?.density ?? 0.55);
      const drift = (visual?.driftY ?? 0.18);
      helpers.fillRect(ctx, rect, "#041a2e", 0.9 * a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.62 }, "#05233d", 0.75 * a);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.62, width: rect.width, height: rect.height * 0.38 }, "#031526", 0.9 * a);
      const ribs = 10;
      for (let i = 0; i <= ribs; i++) {
        const u = i / ribs;
        const x = rect.x + rect.width * u;
        const mid = rect.y + rect.height * (0.25 + 0.05 * Math.sin(time * 0.5 + u * 3));
        helpers.line(ctx, x, rect.y + rect.height * 0.08, rect.x + rect.width * 0.5 + (x - (rect.x + rect.width * 0.5)) * 0.25, mid, "#7dd3fc", 1, 0.06 * a);
      }
      const dy = Math.sin(time * 0.6) * rect.height * 0.02 * drift;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.18 + dy, width: rect.width, height: rect.height * 0.26 }, "#0ea5e9", 0.07 * haze * a);
      return true;
    },

    corridorFloorGlow: ({ ctx, rect, visual, time, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const g = helpers.clamp01(visual?.glowAlpha ?? 0.35);
      const sp = Math.max(0, visual?.speed ?? 0.45);
      helpers.fillRect(ctx, rect, "#02263f", 0.7 * a);
      const bands = 7;
      for (let i = 0; i < bands; i++) {
        const u = i / (bands - 1);
        const x = rect.x + rect.width * u;
        const w = rect.width * 0.03;
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.0 * sp + i * 0.9);
        helpers.fillRect(ctx, { x: x - w * 0.5, y: rect.y + rect.height * 0.15, width: w, height: rect.height * 0.7 }, "#22d3ee", (0.03 + 0.08 * pulse) * g * a);
      }
      helpers.strokeRect(ctx, rect, "#7dd3fc", 2);
      return true;
    },

    corridorEndVoid: ({ ctx, rect, visual, time, flags, helpers }) => {
      const a = (visual?.alpha ?? 1);
      const d = helpers.clamp01(visual?.density ?? 0.7);
      const gBase = helpers.clamp01(visual?.glowAlpha ?? 0.15);
      const settled = flags?.corridor_settled ? 1 : 0;
      const pulse = 0.5 + 0.5 * Math.sin(time * (0.9 + 0.7 * (1 - settled)));
      const g = helpers.clamp01(gBase + (1 - settled) * 0.08 * pulse);
      helpers.fillRect(ctx, rect, "#020617", 0.95 * a);
      helpers.strokeRect(ctx, rect, "#38bdf8", 2);
      helpers.fillRect(ctx, rect, "#0ea5e9", 0.04 * g * a);
      for (let i = 0; i < 10; i++) {
        const u = (i + 0.5) / 10;
        const y = rect.y + rect.height * (0.1 + 0.8 * u);
        const w = rect.width * (0.2 + 0.7 * helpers.clamp01(0.5 + 0.5 * Math.sin(time * 0.7 + i)));
        helpers.fillRect(ctx, { x: rect.x + rect.width * 0.5 - w * 0.5, y, width: w, height: rect.height * 0.02 }, "#0b3a5a", 0.08 * d * a);
      }
      // A subtle "breathing" inner rim when not settled yet
      const rimPad = Math.max(6, rect.width * 0.06);
      const rim = { x: rect.x + rimPad, y: rect.y + rimPad, width: rect.width - rimPad * 2, height: rect.height - rimPad * 2 };
      helpers.strokeRect(ctx, rim, "#22d3ee", 2);
      helpers.fillRect(ctx, rim, "#67e8f9", (0.01 + 0.02 * pulse) * (1 - settled) * a);
      return true;
    },

    walkableSurface: ({ ctx, rect, visual, helpers }) => {
      const a = (visual?.alpha ?? 0);
      if (a > 0.001) {
        helpers.fillRect(ctx, rect, "#22c55e", a);
      }
      return true;
    }
  },

  drawEntity() {
    return false;
  }
};
export default dreamCanvasExtension;
