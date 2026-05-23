import { buildDebugPrimitives } from "../../runtime/debug.js";
import { buildRenderGraph } from "../../runtime/render-graph.js";

export class CanvasBackend {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
  }

  render(world) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = "#08101d";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (const node of buildRenderGraph(world)) {
      this.drawEntity(world, node.entity);
    }

    this.drawHud(world);
    if (world.debug) {
      this.drawDebug(world);
    }
  }

  drawEntity(world, entity) {
    const visual = entity.visual || { type: "rect", color: "#ffffff" };
    if (visual.type === "none") {
      return;
    }
    const rect = toScreen(world, entity.transform);
    if (rect.x > 1000 || rect.x + rect.width < -80) {
      return;
    }

    switch (visual.type) {
      case "sceneBackdrop":
        drawSceneBackdrop(this.ctx, rect, visual);
        break;
      case "buildingRow":
        drawBuildingRow(this.ctx, world, entity, visual);
        break;
      case "rainField":
        drawRainField(this.ctx, world, entity, visual);
        break;
      case "particleField":
        drawParticleField(this.ctx, world, entity, visual);
        break;
      case "waterSurface":
        drawWaterSurface(this.ctx, world, entity, visual);
        break;
      case "waterGround":
        drawWaterGround(this.ctx, rect, visual);
        break;
      case "lightBeam":
        drawLightBeam(this.ctx, rect, visual);
        break;
      case "roomInterior":
        drawRoomInterior(this.ctx, rect, visual);
        break;
      case "framedOpening":
        drawFramedOpening(this.ctx, rect, visual);
        break;
      case "walkableSurface":
        drawWalkableSurface(this.ctx, rect, visual);
        break;
      case "streetLamp":
        drawStreetLamp(this.ctx, rect, visual);
        break;
      case "personCluster":
        drawPersonCluster(this.ctx, rect, visual);
        break;
      case "busShelter":
        drawBusShelter(this.ctx, rect, visual);
        break;
      case "busBody":
        drawBusBody(this.ctx, rect, visual);
        break;
      case "busInterior":
        drawBusInterior(this.ctx, rect, visual);
        break;
      case "umbrellaCanopy":
        drawUmbrellaCanopy(this.ctx, rect, visual);
        break;
      case "umbrellaCluster":
        drawUmbrellaCluster(this.ctx, rect, visual);
        break;
      case "signPost":
        drawSignPost(this.ctx, rect, visual);
        break;
      case "ticket":
        drawTicket(this.ctx, rect, visual);
        break;
      case "hangingBell":
        drawHangingBell(this.ctx, rect, visual);
        break;
      case "classroomBackground":
        drawClassroom(this.ctx, world);
        break;
      case "piano":
        drawPiano(this.ctx, rect, visual);
        break;
      case "whiteKey":
        drawWhiteKey(this.ctx, rect, visual);
        break;
      case "blackKey":
        drawRect(this.ctx, rect, visual.color || "#15161a", visual.alpha);
        break;
      case "window":
        drawWindow(this.ctx, rect, visual);
        break;
      case "yard":
        drawYard(this.ctx, rect, visual);
        break;
      case "moteField":
        drawMotes(this.ctx, world, entity);
        break;
      case "staffLines":
        drawStaffLines(this.ctx, world, entity);
        break;
      case "player":
        drawPlayer(this.ctx, rect);
        break;
      case "rect":
        drawRect(this.ctx, rect, visual.color || "#ffffff", visual.alpha);
        if (visual.stroke) {
          strokeRect(this.ctx, rect, visual.stroke, visual.strokeWidth || 2);
        }
        break;
      case "circle":
        drawCircle(this.ctx, rect, visual);
        break;
      case "line":
        drawLine(this.ctx, rect, visual);
        break;
      default:
        drawRect(this.ctx, rect, visual.color || "#ffffff", visual.alpha);
        if (visual.stroke) {
          strokeRect(this.ctx, rect, visual.stroke, visual.strokeWidth || 2);
        }
        break;
    }
  }

  drawHud(world) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
    ctx.fillRect(0, 0, 960, 82);
    ctx.fillRect(0, 494, 960, 46);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "18px monospace";
    ctx.fillText(world.spec.title, 24, 30);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px monospace";
    ctx.fillText(world.message, 24, 58);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px monospace";
    ctx.fillText("A/D move  W/Space jump  S/Down drop  E interact  C/G debug", 24, 522);
    ctx.restore();
  }

  drawDebug(world) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = "11px monospace";
    for (const primitive of buildDebugPrimitives(world)) {
      if (primitive.type === "timeline") {
        continue;
      }
      const rect = toScreen(world, primitive.rect);
      ctx.strokeStyle = primitive.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height));
      ctx.fillStyle = primitive.color;
      ctx.fillText(`${primitive.type}:${primitive.id}`, Math.round(rect.x), Math.round(rect.y) - 4);
    }

    let y = 100;
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("R4 DEBUG: entity transform drives visual/body/trigger", 18, y);
    y += 16;
    for (const primitive of buildDebugPrimitives(world).filter((item) => item.type === "timeline")) {
      ctx.fillText(`timeline ${primitive.id}: ${primitive.age.toFixed(2)} / ${primitive.duration.toFixed(2)}`, 18, y);
      y += 14;
    }
    ctx.restore();
  }
}

function toScreen(world, transform) {
  return {
    x: Math.round(transform.x - world.camera.x),
    y: Math.round(transform.y - world.camera.y),
    width: Math.round(transform.width),
    height: Math.round(transform.height),
  };
}

function drawRect(ctx, rect, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height));
  ctx.restore();
}

function strokeRect(ctx, rect, color, width) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height));
  ctx.restore();
}

function drawSceneBackdrop(ctx, rect, visual) {
  drawRect(ctx, rect, visual.sky || "#0b1220", visual.alpha);
  const horizonY = rect.y + rect.height * (visual.horizon ?? 0.68);
  drawRect(ctx, { x: rect.x, y: horizonY, width: rect.width, height: rect.height - horizonY + rect.y }, visual.ground || "#1f2937", 1);
  drawRect(ctx, { x: rect.x, y: horizonY - 3, width: rect.width, height: 3 }, visual.horizonColor || "#64748b", 0.55);
}

function drawBuildingRow(ctx, world, entity, visual) {
  const rect = toScreen(world, entity.transform);
  const t = world.time;
  const count = visual.count || 7;
  const gap = visual.gap || 12;
  const buildingWidth = Math.max(42, Math.floor((rect.width - gap * (count - 1)) / count));
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rect.x + i * (buildingWidth + gap);
    const heightBias = ((i * 37) % 70) - 20;
    const h = Math.max(80, rect.height * 0.72 + heightBias);
    const y = rect.y + rect.height - h;
    drawRect(ctx, { x, y, width: buildingWidth, height: h }, i % 2 === 0 ? visual.colorA || "#1e293b" : visual.colorB || "#111827", visual.alpha ?? 1);
    drawRect(ctx, { x: x + 5, y: y + 6, width: buildingWidth - 10, height: 4 }, "#475569", 0.35);
    const rows = Math.max(2, Math.floor(h / 34));
    const cols = Math.max(2, Math.floor(buildingWidth / 24));
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const lit = (row + col + i) % 4 === 0;
        const flicker = lit ? 0.25 + Math.sin(t * 1.3 + i + row) * 0.05 : 0.08;
        drawRect(ctx, { x: x + 10 + col * 22, y: y + 22 + row * 30, width: 9, height: 12 }, lit ? visual.windowColor || "#fde68a" : "#334155", flicker);
      }
    }
  }
  ctx.restore();
}

function drawRainField(ctx, world, entity, visual) {
  const rect = toScreen(world, entity.transform);
  const t = world.time;
  const count = visual.count || 48;
  const direction = visual.direction === "up" ? -1 : 1;
  const slant = visual.slant ?? -16;
  const length = visual.length || 34;
  const speed = visual.speed || 130;
  ctx.save();
  ctx.strokeStyle = visual.color || "#93c5fd";
  ctx.lineWidth = visual.strokeWidth || 2;
  for (let i = 0; i < count; i += 1) {
    const seedX = (i * 71) % Math.max(1, rect.width);
    const seedY = (i * 43) % Math.max(1, rect.height);
    const phase = (seedY + t * speed * direction) % rect.height;
    const y = rect.y + (phase < 0 ? phase + rect.height : phase);
    const x = rect.x + seedX;
    ctx.globalAlpha = (visual.alpha ?? 0.22) * (0.7 + (i % 5) * 0.08);
    ctx.beginPath();
    ctx.moveTo(Math.round(x), Math.round(y));
    ctx.lineTo(Math.round(x + slant), Math.round(y + length * direction));
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticleField(ctx, world, entity, visual) {
  const rect = toScreen(world, entity.transform);
  const t = world.time;
  const count = visual.count || 24;
  const speed = visual.speed || 34;
  const driftX = visual.driftX ?? 0;
  const driftY = visual.driftY ?? -1;
  const size = visual.size || 4;
  const colors = Array.isArray(visual.colors) && visual.colors.length > 0 ? visual.colors : [visual.color || "#fef3c7"];
  const twinkle = visual.twinkle === false ? 0 : 1;
  const baseAlpha = visual.alpha ?? 0.35;
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  ctx.save();
  ctx.globalCompositeOperation = visual.blend === "normal" ? "source-over" : "lighter";
  for (let i = 0; i < count; i += 1) {
    const seedX = (i * 97) % width;
    const seedY = (i * 53) % height;
    const phase = (t * speed + i * 17) % Math.max(width, height);
    const x = rect.x + positiveModulo(seedX + driftX * phase, width);
    const y = rect.y + positiveModulo(seedY + driftY * phase, height);
    const pulse = twinkle ? 0.72 + Math.sin(t * 4.1 + i * 1.7) * 0.28 : 1;
    const particleSize = Math.max(1, Math.round(size + (i % 3) - 1));
    ctx.globalAlpha = baseAlpha * pulse;
    ctx.fillStyle = colors[i % colors.length];
    if (visual.shape === "line") {
      ctx.fillRect(Math.round(x), Math.round(y), particleSize * 3, Math.max(1, Math.round(particleSize / 2)));
    } else {
      ctx.fillRect(Math.round(x), Math.round(y), particleSize, particleSize);
    }
  }
  ctx.restore();
}

function drawWaterSurface(ctx, world, entity, visual) {
  const rect = toScreen(world, entity.transform);
  const t = world.time;
  drawRect(ctx, rect, visual.color || "#0f4f67", visual.alpha ?? 0.88);
  ctx.save();
  ctx.fillStyle = visual.foam || "#93e7f2";
  for (let i = 0; i < 9; i += 1) {
    const x = rect.x + ((i * 89 + t * 32) % Math.max(1, rect.width + 80)) - 40;
    const y = rect.y + 7 + Math.sin(t * 2 + i) * 7;
    ctx.globalAlpha = 0.16 + (i % 3) * 0.06;
    ctx.fillRect(Math.round(x), Math.round(y), 58, 3);
  }
  ctx.restore();
}

function positiveModulo(value, modulo) {
  return ((value % modulo) + modulo) % modulo;
}

function drawWaterGround(ctx, rect, visual) {
  drawRect(ctx, rect, visual.color || "#1f2937", 1);
  drawRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 5 }, visual.highlight || "#94a3b8", 0.36);
  for (let i = 0; i < 7; i += 1) {
    drawRect(ctx, { x: rect.x + 24 + i * 92, y: rect.y + 15 + (i % 3) * 9, width: 54, height: 3 }, visual.reflection || "#67e8f9", 0.12);
  }
}

function drawLightBeam(ctx, rect, visual) {
  ctx.save();
  ctx.globalAlpha = visual.alpha ?? 0.2;
  ctx.fillStyle = visual.color || "#fde68a";
  ctx.beginPath();
  ctx.moveTo(rect.x, rect.y);
  ctx.lineTo(rect.x + rect.width, rect.y + rect.height * 0.25);
  ctx.lineTo(rect.x + rect.width, rect.y + rect.height);
  ctx.lineTo(rect.x, rect.y + rect.height * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRoomInterior(ctx, rect, visual) {
  drawRect(ctx, rect, visual.wall || "#1f2937", visual.alpha ?? 1);
  const floorHeight = rect.height * (visual.floorRatio ?? 0.24);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - floorHeight, width: rect.width, height: floorHeight }, visual.floor || "#111827", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - floorHeight - 4, width: rect.width, height: 4 }, visual.baseboard || "#64748b", 0.55);
  const panelCount = visual.panels || 6;
  const panelWidth = rect.width / panelCount;
  for (let i = 1; i < panelCount; i += 1) {
    drawRect(ctx, { x: rect.x + i * panelWidth, y: rect.y + 12, width: 2, height: rect.height - floorHeight - 24 }, visual.panel || "#334155", 0.35);
  }
}

function drawFramedOpening(ctx, rect, visual) {
  const frame = visual.frame || "#64748b";
  const inner = visual.inner || "#020617";
  const trim = visual.trim || "#94a3b8";
  const glow = visual.glow;
  const openAmount = Math.max(0, Math.min(1, visual.openAmount || 0));
  const inset = Math.max(4, visual.inset || Math.round(Math.min(rect.width, rect.height) * 0.08));
  drawRect(ctx, { x: rect.x + 4, y: rect.y + 4, width: rect.width, height: rect.height }, "#020617", visual.shadowAlpha ?? 0.28);
  drawRect(ctx, rect, frame, visual.alpha ?? 1);
  const innerRect = {
    x: rect.x + inset,
    y: rect.y + inset,
    width: Math.max(1, rect.width - inset * 2),
    height: Math.max(1, rect.height - inset * 2),
  };
  drawRect(ctx, innerRect, inner, visual.innerAlpha ?? 1);
  if (glow) {
    drawRect(ctx, innerRect, glow, visual.glowAlpha ?? 0.16);
  }
  if (visual.crossbars) {
    const bars = Math.max(1, visual.crossbars);
    for (let i = 1; i <= bars; i += 1) {
      const x = innerRect.x + (innerRect.width * i) / (bars + 1);
      drawRect(ctx, { x, y: innerRect.y, width: 3, height: innerRect.height }, trim, 0.65);
    }
  }
  if (visual.panel) {
    const panelWidth = (innerRect.width / 2) * (1 - openAmount);
    if (panelWidth > 1) {
      drawRect(ctx, { x: innerRect.x, y: innerRect.y, width: panelWidth, height: innerRect.height }, visual.panel, 0.92);
      drawRect(ctx, { x: innerRect.x + innerRect.width - panelWidth, y: innerRect.y, width: panelWidth, height: innerRect.height }, visual.panel, 0.92);
      drawRect(ctx, { x: innerRect.x + innerRect.width / 2 - 1, y: innerRect.y, width: 2, height: innerRect.height }, trim, 0.72);
    }
  }
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - inset, width: rect.width, height: inset }, trim, 0.8);
  strokeRect(ctx, rect, visual.stroke || "#0f172a", visual.strokeWidth || 2);
}

function drawWalkableSurface(ctx, rect, visual) {
  drawRect(ctx, rect, visual.face || "#334155", visual.alpha ?? 1);
  drawRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: Math.max(4, rect.height * 0.24) }, visual.top || "#94a3b8", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - 3, width: rect.width, height: 3 }, visual.shadow || "#020617", 0.28);
  const segments = visual.segments || 5;
  for (let i = 1; i < segments; i += 1) {
    const x = rect.x + (rect.width * i) / segments;
    drawRect(ctx, { x, y: rect.y + 3, width: 2, height: rect.height - 6 }, visual.seam || "#0f172a", 0.24);
  }
  if (visual.shine) {
    drawRect(ctx, { x: rect.x + 6, y: rect.y + 4, width: rect.width * 0.42, height: 2 }, visual.shine, 0.55);
  }
}

function drawStreetLamp(ctx, rect, visual) {
  const pole = visual.pole || "#64748b";
  const light = visual.light || "#fde68a";
  drawRect(ctx, { x: rect.x + rect.width * 0.46, y: rect.y + rect.height * 0.2, width: rect.width * 0.08, height: rect.height * 0.78 }, pole, 1);
  drawRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.16, width: rect.width * 0.44, height: rect.height * 0.08 }, pole, 1);
  drawRect(ctx, { x: rect.x + rect.width * 0.33, y: rect.y + rect.height * 0.02, width: rect.width * 0.34, height: rect.height * 0.18 }, light, 0.85);
  drawLightBeam(ctx, { x: rect.x - rect.width * 0.55, y: rect.y + rect.height * 0.12, width: rect.width * 2.1, height: rect.height * 0.56 }, {
    color: light,
    alpha: visual.glowAlpha ?? 0.1,
  });
}

function drawPersonCluster(ctx, rect, visual) {
  const count = visual.count || 3;
  const coat = visual.coat || "#111827";
  const accent = visual.accent || "#64748b";
  const gap = rect.width / Math.max(1, count);
  for (let i = 0; i < count; i += 1) {
    const w = Math.max(14, gap * 0.42);
    const h = rect.height * (0.72 + (i % 2) * 0.1);
    const x = rect.x + gap * i + gap * 0.25;
    const y = rect.y + rect.height - h;
    drawCircle(ctx, { x: x + w * 0.22, y: y, width: w * 0.56, height: w * 0.56 }, { color: visual.head || "#cbd5e1", alpha: visual.alpha ?? 1 });
    drawRect(ctx, { x, y: y + w * 0.48, width: w, height: h - w * 0.48 }, i % 2 === 0 ? coat : accent, visual.alpha ?? 1);
    drawRect(ctx, { x: x + w * 0.2, y: y + h - 6, width: w * 0.22, height: 7 }, "#020617", 0.8);
    drawRect(ctx, { x: x + w * 0.58, y: y + h - 6, width: w * 0.22, height: 7 }, "#020617", 0.8);
  }
}

function drawBusShelter(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.18, width: rect.width, height: 10 }, visual.trim || "#64748b", 1);
  drawRect(ctx, { x: rect.x + 12, y: rect.y + 10, width: rect.width - 24, height: rect.height * 0.22 }, visual.roof || "#111827", 1);
  drawRect(ctx, { x: rect.x + 18, y: rect.y + rect.height * 0.4, width: 6, height: rect.height * 0.52 }, visual.trim || "#64748b", 1);
  drawRect(ctx, { x: rect.x + rect.width - 24, y: rect.y + rect.height * 0.4, width: 6, height: rect.height * 0.52 }, visual.trim || "#64748b", 1);
  drawRect(ctx, { x: rect.x + 34, y: rect.y + rect.height * 0.52, width: rect.width - 68, height: rect.height * 0.28 }, visual.glass || "#7dd3fc", 0.12);
  drawRect(ctx, { x: rect.x + 48, y: rect.y + rect.height * 0.78, width: rect.width - 96, height: 10 }, visual.bench || "#475569", 1);
  drawRect(ctx, { x: rect.x + 62, y: rect.y + rect.height * 0.82, width: 7, height: 26 }, visual.trim || "#64748b", 1);
  drawRect(ctx, { x: rect.x + rect.width - 72, y: rect.y + rect.height * 0.82, width: 7, height: 26 }, visual.trim || "#64748b", 1);
}

function drawBusBody(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x + 12, y: rect.y + rect.height * 0.12, width: rect.width - 30, height: rect.height * 0.08 }, visual.roof || "#172554", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.2, width: rect.width, height: rect.height * 0.58 }, visual.color || "#1d4ed8", 1);
  drawRect(ctx, { x: rect.x + 20, y: rect.y + rect.height * 0.3, width: rect.width * 0.58, height: rect.height * 0.22 }, visual.window || "#0f172a", 1);
  for (let i = 1; i < 4; i += 1) {
    drawRect(ctx, { x: rect.x + 20 + rect.width * 0.58 * i / 4, y: rect.y + rect.height * 0.3, width: 3, height: rect.height * 0.22 }, "#475569", 0.8);
  }
  drawRect(ctx, { x: rect.x + rect.width * 0.7, y: rect.y + rect.height * 0.3, width: rect.width * 0.18, height: rect.height * 0.42 }, visual.door || "#0f172a", 1);
  drawRect(ctx, { x: rect.x + rect.width - 32, y: rect.y + rect.height * 0.42, width: 46, height: 12 }, visual.light || "#fde68a", 0.68);
  drawRect(ctx, { x: rect.x + 16, y: rect.y + rect.height * 0.66, width: rect.width - 40, height: 5 }, "#93c5fd", 0.22);
  drawCircle(ctx, { x: rect.x + 42, y: rect.y + rect.height * 0.68, width: 34, height: 34 }, { color: "#020617", alpha: 1 });
  drawCircle(ctx, { x: rect.x + rect.width - 86, y: rect.y + rect.height * 0.68, width: 34, height: 34 }, { color: "#020617", alpha: 1 });
}

function drawBusInterior(ctx, rect, visual) {
  drawRect(ctx, rect, visual.wall || "#273142", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.28 }, visual.floor || "#111827", 1);
  for (let i = 0; i < 6; i += 1) {
    const x = rect.x + 40 + i * 105;
    drawRect(ctx, { x, y: rect.y + rect.height * 0.62, width: 58, height: 44 }, visual.seat || "#334155", 1);
    strokeRect(ctx, { x, y: rect.y + rect.height * 0.62, width: 58, height: 44 }, "#64748b", 2);
  }
  drawRect(ctx, { x: rect.x + 34, y: rect.y + 36, width: rect.width - 68, height: 5 }, visual.rail || "#94a3b8", 0.8);
  for (let i = 0; i < 7; i += 1) {
    const x = rect.x + 96 + i * 126;
    drawRect(ctx, { x, y: rect.y + 41, width: 3, height: 26 }, visual.rail || "#94a3b8", 0.6);
    strokeRect(ctx, { x: x - 9, y: rect.y + 66, width: 22, height: 14 }, visual.rail || "#94a3b8", 2);
  }
}

function drawUmbrellaCanopy(ctx, rect, visual) {
  ctx.save();
  ctx.globalAlpha = visual.alpha ?? 1;
  ctx.fillStyle = visual.color || "#111827";
  ctx.beginPath();
  ctx.ellipse(rect.x + rect.width / 2, rect.y + rect.height * 0.52, rect.width / 2, rect.height * 0.42, Math.PI, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = visual.rib || "#64748b";
  ctx.lineWidth = visual.strokeWidth || 2;
  for (let i = 1; i < 5; i += 1) {
    const x = rect.x + (rect.width * i) / 5;
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.width / 2, rect.y + rect.height * 0.25);
    ctx.lineTo(x, rect.y + rect.height * 0.54);
    ctx.stroke();
  }
  ctx.restore();
}

function drawUmbrellaCluster(ctx, rect, visual) {
  const count = visual.count || 7;
  for (let i = 0; i < count; i += 1) {
    const w = rect.width / count + 24;
    const x = rect.x + (i * rect.width) / count - 10;
    const y = rect.y + (i % 2) * 10;
    drawUmbrellaCanopy(ctx, { x, y, width: w, height: rect.height * 0.66 }, {
      color: i % 2 === 0 ? visual.color || "#172033" : visual.alt || "#1e293b",
      rib: visual.rib || "#64748b",
      alpha: visual.alpha ?? 1,
    });
    drawRect(ctx, { x: x + w / 2 - 2, y: y + rect.height * 0.34, width: 4, height: rect.height * 0.55 }, visual.rib || "#64748b", 1);
  }
}

function drawSignPost(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x + rect.width / 2 - 3, y: rect.y + rect.height * 0.34, width: 6, height: rect.height * 0.66 }, visual.post || "#64748b", 1);
  drawRect(ctx, { x: rect.x + 4, y: rect.y, width: rect.width - 8, height: rect.height * 0.34 }, visual.face || "#e2e8f0", 1);
  strokeRect(ctx, { x: rect.x + 4, y: rect.y, width: rect.width - 8, height: rect.height * 0.34 }, visual.stroke || "#334155", 3);
  drawRect(ctx, { x: rect.x + 14, y: rect.y + 12, width: rect.width - 28, height: 5 }, visual.ink || "#1e40af", 1);
}

function drawTicket(ctx, rect, visual) {
  drawRect(ctx, rect, visual.color || "#f5deb3", visual.alpha ?? 1);
  strokeRect(ctx, rect, visual.stroke || "#7c5c2e", 2);
  drawRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: 3 }, visual.ink || "#7c5c2e", 0.6);
  drawRect(ctx, { x: rect.x + 8, y: rect.y + rect.height - 12, width: rect.width * 0.42, height: 3 }, visual.ink || "#7c5c2e", 0.4);
}

function drawHangingBell(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x + rect.width / 2 - 2, y: rect.y, width: 4, height: rect.height * 0.48 }, visual.rope || "#8b7355", 1);
  drawCircle(ctx, { x: rect.x + rect.width * 0.2, y: rect.y + rect.height * 0.42, width: rect.width * 0.6, height: rect.height * 0.46 }, {
    color: visual.color || "#caa45d",
    stroke: visual.stroke || "#5f4d2d",
    strokeWidth: 2,
  });
  drawRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.76, width: rect.width * 0.44, height: 4 }, visual.stroke || "#5f4d2d", 1);
}

function drawCircle(ctx, rect, visual) {
  ctx.save();
  ctx.globalAlpha = visual.alpha ?? 1;
  ctx.fillStyle = visual.color || "#ffffff";
  ctx.beginPath();
  ctx.ellipse(
    Math.round(rect.x + rect.width / 2),
    Math.round(rect.y + rect.height / 2),
    Math.max(1, Math.round(rect.width / 2)),
    Math.max(1, Math.round(rect.height / 2)),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  if (visual.stroke) {
    ctx.strokeStyle = visual.stroke;
    ctx.lineWidth = visual.strokeWidth || 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawLine(ctx, rect, visual) {
  ctx.save();
  ctx.globalAlpha = visual.alpha ?? 1;
  ctx.strokeStyle = visual.color || "#ffffff";
  ctx.lineWidth = visual.strokeWidth || 2;
  ctx.beginPath();
  ctx.moveTo(Math.round(rect.x), Math.round(rect.y));
  ctx.lineTo(Math.round(rect.x + rect.width), Math.round(rect.y + rect.height));
  ctx.stroke();
  ctx.restore();
}

function drawClassroom(ctx, world) {
  const cameraX = Math.round(world.camera.x);
  ctx.fillStyle = "#182132";
  ctx.fillRect(0, 0, 960, 448);
  const wallTileWidth = 80;
  const firstWallTile = Math.floor(cameraX / wallTileWidth) - 1;
  for (let i = 0; i < 20; i += 1) {
    const worldIndex = firstWallTile + i;
    const x = worldIndex * wallTileWidth - cameraX;
    ctx.fillStyle = worldIndex % 2 === 0 ? "#202b3d" : "#182132";
    ctx.fillRect(x, 82, 78, 366);
  }
  ctx.fillStyle = "#443128";
  ctx.fillRect(0, 448, 960, 92);
  const floorTileWidth = 72;
  const firstFloorTile = Math.floor(cameraX / floorTileWidth) - 1;
  for (let i = 0; i < 18; i += 1) {
    const worldIndex = firstFloorTile + i;
    const x = worldIndex * floorTileWidth - cameraX;
    ctx.fillStyle = worldIndex % 2 === 0 ? "#32231d" : "#443128";
    ctx.fillRect(x, 448, 70, 92);
  }
  ctx.fillStyle = "#1d3a2b";
  ctx.fillRect(780 - cameraX, 115, 340, 130);
  ctx.strokeStyle = "#756044";
  ctx.lineWidth = 4;
  ctx.strokeRect(780 - cameraX, 115, 340, 130);
}

function drawPiano(ctx, rect) {
  drawRect(ctx, rect, "#32251e", 1);
  drawRect(ctx, { x: rect.x + 14, y: rect.y + 16, width: rect.width - 28, height: 38 }, "#594234", 1);
  drawRect(ctx, { x: rect.x + 20, y: rect.y + 128, width: rect.width - 40, height: 10 }, "#1b1513", 1);
}

function drawWhiteKey(ctx, rect, visual) {
  drawRect(ctx, rect, visual.color || "#f0ead8", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height, width: rect.width, height: 7 }, visual.sideColor || "#bdb39f", 1);
  drawRect(ctx, { x: rect.x, y: rect.y, width: 2, height: rect.height + 7 }, "#201d1a", 0.55);
}

function drawWindow(ctx, rect) {
  drawRect(ctx, rect, "#101522", 1);
  strokeRect(ctx, rect, "#5c6475", 4);
  drawRect(ctx, { x: rect.x + rect.width / 2 - 1, y: rect.y, width: 2, height: rect.height }, "#5c6475", 1);
}

function drawYard(ctx, rect) {
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72, width: rect.width, height: rect.height * 0.26 }, "#293241", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.72 - 3, width: rect.width, height: 3 }, "#9aa3b5", 1);
}

function drawPlayer(ctx, rect) {
  drawRect(ctx, rect, "#dbeafe", 1);
  strokeRect(ctx, rect, "#334155", 3);
  drawRect(ctx, { x: rect.x + 8, y: rect.y + 12, width: 5, height: 5 }, "#0f172a", 1);
  drawRect(ctx, { x: rect.x + 20, y: rect.y + 12, width: 5, height: 5 }, "#0f172a", 1);
}

function drawMotes(ctx, world, entity) {
  const t = world.time;
  const base = toScreen(world, entity.transform);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 22; i += 1) {
    const phase = (t * 0.18 + i * 0.071) % 1;
    const x = base.x + ((i * 43) % Math.max(40, base.width));
    const y = base.y + base.height - phase * (base.height + 30);
    const w = 4 + (i % 3) * 3;
    ctx.globalAlpha = 0.12 + (1 - phase) * 0.18;
    ctx.fillStyle = i % 2 === 0 ? "#fef3c7" : "#f0abfc";
    ctx.fillRect(Math.round(x), Math.round(y), w, 2);
  }
  ctx.restore();
}

function drawStaffLines(ctx, world, entity) {
  const t = world.time;
  const rect = toScreen(world, entity.transform);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#e9d5ff";
  for (let i = 0; i < 5; i += 1) {
    const offset = Math.sin(t * 1.8 + i) * 18;
    ctx.fillRect(Math.round(rect.x + offset), Math.round(rect.y + i * 13), Math.round(rect.width), 2);
  }
  ctx.restore();
}
