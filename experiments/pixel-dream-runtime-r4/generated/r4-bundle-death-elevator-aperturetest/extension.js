export const dreamCanvasExtension = {
  id: "r4-bundle-death-elevator-aperturetest-extension",
  visualDrawers: {
    cabWall: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#03060b", 1);
      const edge = visual && visual.side === "left" ? rect.x + rect.width - 10 : rect.x + 10;
      helpers.line(ctx, edge, rect.y, edge, rect.y + rect.height, "#374151", 3, 0.8);
      for (let i = 0; i < 6; i += 1) {
        const y = rect.y + 38 + i * 58;
        helpers.line(ctx, rect.x + 14, y, rect.x + rect.width - 14, y, "#0f172a", 1, 0.35);
      }
      return true;
    },
    elevatorPortal: ({ ctx, rect, flags, time, helpers }) => {
      const clamp = helpers.clamp01;
      const p1 = helpers.progress(flags, time, "beat1_started", 0.55, 0);
      const c1 = helpers.progress(flags, time, "beat1_closing", 0.7, 0);
      const p2 = helpers.progress(flags, time, "beat2_started", 0.7, 0);
      const c2 = helpers.progress(flags, time, "beat2_closing", 0.8, 0);
      const p3 = helpers.progress(flags, time, "beat3_started", 1.5, 0);
      const active = flags.beat3_started ? 3 : flags.beat2_started ? 2 : flags.beat1_started ? 1 : 0;
      let openAmount = 0;
      let slitRatio = 0.025;
      let glow = "#111827";
      if (active === 1) {
        openAmount = clamp(p1 - c1);
        slitRatio = 0.03 + 0.18 * openAmount;
        glow = "#cbd5e1";
      } else if (active === 2) {
        openAmount = clamp(p2 - c2);
        slitRatio = 0.03 + 0.22 * openAmount;
        glow = "#f2c185";
      } else if (active === 3) {
        openAmount = clamp(p3);
        slitRatio = 0.03 + 0.62 * openAmount;
        glow = "#ffd89a";
      }
      const frame = 14;
      const inner = { x: rect.x + frame, y: rect.y + frame, width: rect.width - frame * 2, height: rect.height - frame * 2 };
      const openW = inner.width * slitRatio;
      const gapX = inner.x + (inner.width - openW) / 2;
      const gap = { x: gapX, y: inner.y + 10, width: openW, height: inner.height - 20 };
      helpers.fillRect(ctx, rect, "#0a0e14", 1);
      helpers.strokeRect(ctx, rect, "#4b5563", 3);
      helpers.fillRect(ctx, inner, "#11161d", 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(gap.x, gap.y, gap.width, gap.height);
      ctx.clip();
      if (active === 1) {
        helpers.fillRect(ctx, gap, "#1f2937", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y, width: gap.width, height: gap.height * 0.18 }, "#d1d5db", 0.18 + openAmount * 0.2);
        helpers.line(ctx, gap.x + gap.width * 0.18, gap.y, gap.x + gap.width * 0.18, gap.y + gap.height, "#94a3b8", 1, 0.25);
        const bodyX = gap.x + gap.width * 0.54;
        const bodyY = gap.y + gap.height * 0.28;
        helpers.fillCircle(ctx, bodyX, bodyY, Math.max(6, gap.width * 0.12), "#0f172a", 1);
        ctx.fillStyle = "#111827";
        ctx.globalAlpha = 1;
        ctx.fillRect(bodyX - gap.width * 0.09, bodyY + 10, gap.width * 0.18, gap.height * 0.32);
        ctx.fillRect(bodyX - gap.width * 0.02, bodyY + gap.height * 0.1, gap.width * 0.22, Math.max(7, gap.height * 0.05));
        ctx.fillStyle = "#d4d4d8";
        ctx.globalAlpha = 0.95;
        const bagX = bodyX + gap.width * 0.22;
        const bagY = bodyY + gap.height * 0.14;
        ctx.beginPath();
        ctx.moveTo(bagX - gap.width * 0.06, bagY);
        ctx.lineTo(bagX + gap.width * 0.04, bagY + gap.height * 0.02);
        ctx.lineTo(bagX + gap.width * 0.02, bagY + gap.height * 0.12);
        ctx.lineTo(bagX - gap.width * 0.08, bagY + gap.height * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#9ca3af";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bagX - gap.width * 0.05, bagY);
        ctx.quadraticCurveTo(bagX - gap.width * 0.015, bagY - gap.height * 0.035, bagX + gap.width * 0.01, bagY + gap.height * 0.005);
        ctx.stroke();
      } else if (active === 2) {
        helpers.fillRect(ctx, gap, "#6b4f3a", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y, width: gap.width, height: gap.height * 0.24 }, "#ffdca8", 0.32 + openAmount * 0.24);
        helpers.fillRect(ctx, { x: gap.x + gap.width * 0.72, y: gap.y, width: gap.width * 0.08, height: gap.height }, "#f3d19c", 0.22);
        const headX = gap.x + gap.width * 0.5;
        const headY = gap.y + gap.height * 0.26;
        helpers.fillCircle(ctx, headX, headY, Math.max(7, gap.width * 0.12), "#7c5a45", 1);
        ctx.fillStyle = "#8b6a54";
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(headX - gap.width * 0.12, headY + 10);
        ctx.lineTo(headX + gap.width * 0.12, headY + 10);
        ctx.lineTo(headX + gap.width * 0.18, gap.y + gap.height * 0.82);
        ctx.lineTo(headX - gap.width * 0.18, gap.y + gap.height * 0.82);
        ctx.closePath();
        ctx.fill();
        helpers.line(ctx, headX + gap.width * 0.04, headY + gap.height * 0.09, headX + gap.width * 0.18, headY + gap.height * 0.2, "#8b6a54", 3, 1);
      } else if (active === 3) {
        helpers.fillRect(ctx, gap, "#f3c778", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y, width: gap.width, height: gap.height * 0.45 }, "#f7dfb0", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y + gap.height * 0.45, width: gap.width, height: gap.height * 0.22 }, "#d9c38f", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y + gap.height * 0.67, width: gap.width, height: gap.height * 0.33 }, "#8ba0a8", 1);
        helpers.fillCircle(ctx, gap.x + gap.width * 0.74, gap.y + gap.height * 0.24, Math.max(10, gap.height * 0.08), "#fff1bd", 0.95);
        ctx.fillStyle = "#7c8d74";
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(gap.x, gap.y + gap.height * 0.72);
        ctx.lineTo(gap.x + gap.width * 0.28, gap.y + gap.height * 0.58);
        ctx.lineTo(gap.x + gap.width * 0.46, gap.y + gap.height * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gap.x + gap.width * 0.36, gap.y + gap.height * 0.72);
        ctx.lineTo(gap.x + gap.width * 0.66, gap.y + gap.height * 0.5);
        ctx.lineTo(gap.x + gap.width, gap.y + gap.height * 0.72);
        ctx.closePath();
        ctx.fill();
      } else {
        helpers.fillRect(ctx, gap, "#05070b", 1);
      }
      ctx.restore();
      const leftDoor = { x: inner.x, y: inner.y, width: (inner.width - openW) / 2, height: inner.height };
      const rightDoor = { x: gap.x + gap.width, y: inner.y, width: (inner.width - openW) / 2, height: inner.height };
      helpers.fillRect(ctx, leftDoor, "#171c23", 1);
      helpers.fillRect(ctx, rightDoor, "#171c23", 1);
      helpers.strokeRect(ctx, leftDoor, "#4b5563", 2);
      helpers.strokeRect(ctx, rightDoor, "#4b5563", 2);
      helpers.line(ctx, leftDoor.x + leftDoor.width - 8, leftDoor.y + 16, leftDoor.x + leftDoor.width - 8, leftDoor.y + leftDoor.height - 16, "#6b7280", 1, 0.55);
      helpers.line(ctx, rightDoor.x + 8, rightDoor.y + 16, rightDoor.x + 8, rightDoor.y + rightDoor.height - 16, "#6b7280", 1, 0.55);
      helpers.fillRect(ctx, { x: rect.x + 20, y: rect.y + rect.height - 26, width: rect.width - 40, height: 10 }, "#0b0f14", 1);
      if (active > 0 && openAmount > 0.02) {
        ctx.save();
        ctx.globalAlpha = 0.14 + openAmount * 0.3;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.moveTo(gap.x, rect.y + rect.height - 6);
        ctx.lineTo(gap.x + gap.width, rect.y + rect.height - 6);
        ctx.lineTo(rect.x + rect.width * 0.78, rect.y + rect.height + 124 * openAmount);
        ctx.lineTo(rect.x + rect.width * 0.22, rect.y + rect.height + 124 * openAmount);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return true;
    },
    desiredPlace: ({ ctx, rect, flags, time, helpers }) => {
      const settle = helpers.progress(flags, time, "arrival_started", 1.4, 0);
      const soften = helpers.progress(flags, time, "arrival_soften", 1.2, 0);
      helpers.fillRect(ctx, rect, "#f1c97f", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.42 }, "#f8e7c2", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.42, width: rect.width, height: rect.height * 0.18 }, "#ddbe84", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.6, width: rect.width, height: rect.height * 0.4 }, "#8ba5af", 1);
      const sunX = rect.x + rect.width * 0.72;
      const sunY = rect.y + rect.height * 0.18;
      helpers.fillCircle(ctx, sunX, sunY, rect.height * 0.09, "#fff3c4", 0.98);
      helpers.fillCircle(ctx, sunX, sunY, rect.height * 0.14, "#fff1bf", 0.12 + soften * 0.08);
      const shimmer = 0.5 + 0.5 * Math.sin(time * 1.2);
      ctx.fillStyle = "#fff1bf";
      ctx.globalAlpha = 0.12 + shimmer * 0.08 + soften * 0.08;
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.52, rect.y + rect.height * 0.42);
      ctx.lineTo(rect.x + rect.width * 0.6, rect.y + rect.height * 0.42);
      ctx.lineTo(rect.x + rect.width * 0.7, rect.y + rect.height);
      ctx.lineTo(rect.x + rect.width * 0.42, rect.y + rect.height);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#73856f";
      ctx.beginPath();
      ctx.moveTo(rect.x, rect.y + rect.height * 0.66);
      ctx.lineTo(rect.x + rect.width * 0.2, rect.y + rect.height * 0.52);
      ctx.lineTo(rect.x + rect.width * 0.38, rect.y + rect.height * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.3, rect.y + rect.height * 0.66);
      ctx.lineTo(rect.x + rect.width * 0.54, rect.y + rect.height * 0.46);
      ctx.lineTo(rect.x + rect.width * 0.8, rect.y + rect.height * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width * 0.68, rect.y + rect.height * 0.66);
      ctx.lineTo(rect.x + rect.width * 0.9, rect.y + rect.height * 0.54);
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height * 0.66);
      ctx.closePath();
      ctx.fill();
      const shoreY = rect.y + rect.height * 0.62;
      helpers.line(ctx, rect.x, shoreY, rect.x + rect.width, shoreY, "#f2d9a2", 2, 0.3);
      const pavilion = {
        x: rect.x + rect.width * 0.16,
        y: rect.y + rect.height * 0.47,
        width: rect.width * 0.08,
        height: rect.height * 0.11
      };
      helpers.fillRect(ctx, { x: pavilion.x + pavilion.width * 0.12, y: pavilion.y + pavilion.height * 0.28, width: pavilion.width * 0.12, height: pavilion.height * 0.72 }, "#8d7556", 0.85);
      helpers.fillRect(ctx, { x: pavilion.x + pavilion.width * 0.76, y: pavilion.y + pavilion.height * 0.28, width: pavilion.width * 0.12, height: pavilion.height * 0.72 }, "#8d7556", 0.85);
      ctx.fillStyle = "#b08c63";
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(pavilion.x, pavilion.y + pavilion.height * 0.32);
      ctx.lineTo(pavilion.x + pavilion.width * 0.5, pavilion.y);
      ctx.lineTo(pavilion.x + pavilion.width, pavilion.y + pavilion.height * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      const pathTop = rect.y + rect.height * 0.44;
      const pathBottom = rect.y + rect.height;
      const pathCenter = rect.x + rect.width * 0.56;
      ctx.fillStyle = "#fff0c7";
      ctx.globalAlpha = 0.1 + settle * 0.16 + soften * 0.1;
      ctx.beginPath();
      ctx.moveTo(pathCenter - rect.width * 0.03, pathTop);
      ctx.lineTo(pathCenter + rect.width * 0.03, pathTop);
      ctx.lineTo(pathCenter + rect.width * (0.14 + soften * 0.02), pathBottom);
      ctx.lineTo(pathCenter - rect.width * (0.14 + soften * 0.02), pathBottom);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    },
    arrivalLanding: ({ ctx, rect, flags, time, helpers }) => {
      const settle = helpers.progress(flags, time, "arrival_started", 1, 0);
      const soften = helpers.progress(flags, time, "arrival_soften", 1.2, 0);
      helpers.fillRect(ctx, rect, "#6a5139", 1);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.22 }, "#f2d39b", 0.5 + soften * 0.25);
      for (let i = 0; i < 9; i += 1) {
        const x = rect.x + 40 + i * (rect.width - 80) / 8;
        helpers.line(ctx, x, rect.y + rect.height * 0.28, x - 18, rect.y + rect.height, "#7d6546", 2, 0.45);
      }
      const spillW = rect.width * (0.16 + settle * 0.16);
      const spill = { x: rect.x + rect.width * 0.07, y: rect.y, width: spillW, height: rect.height };
      ctx.save();
      ctx.globalAlpha = 0.12 + soften * 0.18;
      ctx.fillStyle = "#ffe1a6";
      ctx.beginPath();
      ctx.moveTo(spill.x, spill.y + rect.height * 0.08);
      ctx.lineTo(spill.x + spill.width, spill.y + rect.height * 0.18);
      ctx.lineTo(spill.x + spill.width * 0.88, spill.y + rect.height);
      ctx.lineTo(spill.x, spill.y + rect.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return true;
    },
    elevatorEcho: ({ ctx, rect, flags, time, helpers }) => {
      const settle = helpers.progress(flags, time, "arrival_started", 0.9, 0);
      const soften = helpers.progress(flags, time, "arrival_soften", 1.1, 0);
      const frameW = rect.width * 0.18;
      const inner = {
        x: rect.x + frameW,
        y: rect.y + rect.height * 0.08,
        width: rect.width - frameW * 2,
        height: rect.height * 0.84
      };
      const maxGap = inner.width * 0.42;
      const gapW = maxGap * (1 - soften * 0.92);
      const leftDoor = { x: inner.x, y: inner.y, width: (inner.width - gapW) / 2, height: inner.height };
      const rightDoor = { x: inner.x + inner.width - (inner.width - gapW) / 2, y: inner.y, width: (inner.width - gapW) / 2, height: inner.height };
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.04, width: rect.width, height: rect.height * 0.96 }, "#17130f", 0.45);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: frameW * 0.82, height: rect.height }, "#0a0c10", 0.92);
      helpers.fillRect(ctx, { x: rect.x + rect.width - frameW * 0.82, y: rect.y, width: frameW * 0.82, height: rect.height }, "#0a0c10", 0.92);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.1 }, "#090b0f", 0.95);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.9, width: rect.width, height: rect.height * 0.1 }, "#090b0f", 0.95);
      helpers.strokeRect(ctx, rect, "#4b5563", 2);
      helpers.fillRect(ctx, inner, "#05070b", 1 - settle * 0.12);
      if (gapW > 1) {
        const gap = { x: inner.x + (inner.width - gapW) / 2, y: inner.y + inner.height * 0.04, width: gapW, height: inner.height * 0.92 };
        ctx.save();
        ctx.beginPath();
        ctx.rect(gap.x, gap.y, gap.width, gap.height);
        ctx.clip();
        helpers.fillRect(ctx, gap, "#121821", 1);
        helpers.fillRect(ctx, { x: gap.x, y: gap.y, width: gap.width, height: gap.height * 0.22 }, "#ffe0a8", 0.12 + settle * 0.12);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.14 + settle * 0.18;
        ctx.fillStyle = "#ffdca0";
        ctx.beginPath();
        ctx.moveTo(gap.x, rect.y + rect.height);
        ctx.lineTo(gap.x + gap.width, rect.y + rect.height);
        ctx.lineTo(rect.x + rect.width * 0.72, rect.y + rect.height + rect.height * 0.32 * (1 - soften * 0.25));
        ctx.lineTo(rect.x + rect.width * 0.28, rect.y + rect.height + rect.height * 0.32 * (1 - soften * 0.25));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      helpers.fillRect(ctx, leftDoor, "#171c23", 1);
      helpers.fillRect(ctx, rightDoor, "#171c23", 1);
      helpers.strokeRect(ctx, leftDoor, "#4b5563", 2);
      helpers.strokeRect(ctx, rightDoor, "#4b5563", 2);
      helpers.line(ctx, leftDoor.x + leftDoor.width - 8, leftDoor.y + 16, leftDoor.x + leftDoor.width - 8, leftDoor.y + leftDoor.height - 16, "#6b7280", 1, 0.55);
      helpers.line(ctx, rightDoor.x + 8, rightDoor.y + 16, rightDoor.x + 8, rightDoor.y + rightDoor.height - 16, "#6b7280", 1, 0.55);
      const threshold = { x: inner.x + inner.width * 0.16, y: rect.y + rect.height * 0.88, width: inner.width * 0.68, height: rect.height * 0.05 };
      helpers.fillRect(ctx, threshold, "#232831", 1);
      if (soften > 0.01) {
        ctx.save();
        ctx.globalAlpha = soften * 0.32;
        ctx.fillStyle = "#f7d89e";
        ctx.beginPath();
        ctx.moveTo(threshold.x, threshold.y + threshold.height);
        ctx.lineTo(threshold.x + threshold.width, threshold.y + threshold.height);
        ctx.lineTo(threshold.x + threshold.width * 1.08, threshold.y + threshold.height + rect.height * 0.14);
        ctx.lineTo(threshold.x - threshold.width * 0.08, threshold.y + threshold.height + rect.height * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return true;
    }
  },
  drawEntity() {
    return false;
  }
};
export default dreamCanvasExtension;
