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
      default:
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
