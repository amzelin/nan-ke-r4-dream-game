import { buildDebugPrimitives } from "../../runtime/debug.js";
import { getActiveDreamInsightTexts } from "../../runtime/insights.js";
import { screenRectOf } from "../../runtime/camera.js";
import { buildRenderGraph } from "../../runtime/render-graph.js";
import { drawPlayerForm } from "./player-form-renderer.js";
import { drawPlayerSkin } from "./player-skin-renderer.js";

const PLAYER_FORM_TRANSITION_SECONDS = 0.45;

export class CanvasBackend {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.extension = options.extension || null;
    this.showChrome = options.showChrome !== false;
    this.chromeMode = options.chromeMode || (this.showChrome ? "full" : "none");
    this.playerSkinId = options.playerSkinId || options.playerSkinDefinition?.id || "default-dreamer";
    this.playerSkinDefinition = options.playerSkinDefinition || null;
    this.playerFormId = options.playerFormId || options.playerFormDefinition?.id || "human-default";
    this.playerFormDefinition = options.playerFormDefinition || null;
    this.playerMovementProfileId = options.playerMovementProfileId || options.playerMovementProfileDefinition?.id || "platform-default";
    this.playerMovementProfileDefinition = options.playerMovementProfileDefinition || null;
    this.playerFacing = 1;
    this.playerVisualState = createPlayerVisualState();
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

    this.drawDreamInsights(world);
    if (this.chromeMode !== "none") {
      this.drawHud(world);
    }
    if (world.debug) {
      this.drawDebug(world);
    }
  }

  drawEntity(world, entity) {
    const visual = entity.visual || { type: "rect", color: "#ffffff" };
    if (visual.type === "none") {
      return;
    }
    const rect = toScreen(world, entity);
    if (rect.x > 1000 || rect.x + rect.width < -80) {
      return;
    }
    const effect = getInteractionHintEffect(world, entity);
    const drawLocal = (drawer) => {
      drawWithEntityRotation(this.ctx, rect, entity.transform.rotation, drawer);
    };

    if (this.drawExtensionEntity(world, entity, rect, visual, effect)) {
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
        drawLocal((localRect) => {
          drawLightBeam(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "roomInterior":
        drawRoomInterior(this.ctx, rect, visual);
        break;
      case "framedOpening":
        drawLocal((localRect) => {
          drawFramedOpening(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "walkableSurface":
        drawLocal((localRect) => {
          drawWalkableSurface(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "streetLamp":
        drawLocal((localRect) => {
          drawStreetLamp(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "personCluster":
        drawLocal((localRect) => {
          drawPersonCluster(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "busShelter":
        drawLocal((localRect) => {
          drawBusShelter(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "busBody":
        drawLocal((localRect) => {
          drawBusBody(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "busInterior":
        drawBusInterior(this.ctx, rect, visual);
        break;
      case "umbrellaCanopy":
        drawLocal((localRect) => {
          drawUmbrellaCanopy(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "umbrellaCluster":
        drawLocal((localRect) => {
          drawUmbrellaCluster(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "signPost":
        drawLocal((localRect) => {
          drawSignPost(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "ticket":
        drawLocal((localRect) => drawTicket(this.ctx, localRect, visual, effect));
        break;
      case "hangingBell":
        drawLocal((localRect) => {
          drawHangingBell(this.ctx, localRect, visual);
          drawEllipseMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "rainWindow":
        drawLocal((localRect) => drawRainWindow(this.ctx, world, entity, localRect, visual));
        break;
      case "photoWall":
        drawLocal((localRect) => {
          drawPhotoWall(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "studioCounter":
        drawLocal((localRect) => {
          drawStudioCounter(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "oldCamera":
        drawLocal((localRect) => drawOldCamera(this.ctx, localRect, visual, effect));
        break;
      case "darkroomDoor":
        drawLocal((localRect) => drawDarkroomDoor(this.ctx, localRect, visual, effect));
        break;
      case "darkroomBackdrop":
        drawDarkroomBackdrop(this.ctx, world, entity, visual);
        break;
      case "chemicalTrays":
        drawLocal((localRect) => {
          drawChemicalTrays(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "hangingPhotoStrips":
        drawLocal((localRect) => {
          drawHangingPhotoStrips(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "developingRope":
        drawLocal((localRect) => {
          drawDevelopingRope(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "photoPaper":
        drawLocal((localRect) => {
          drawPhotoPaper(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "photoDoor":
        drawLocal((localRect) => drawPhotoDoor(this.ctx, localRect, visual, effect));
        break;
      case "filmEdges":
        drawFilmEdges(this.ctx, rect, visual);
        break;
      case "classroomBackground":
        drawClassroom(this.ctx, world);
        break;
      case "piano":
        drawLocal((localRect) => {
          drawPiano(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "whiteKey":
        drawLocal((localRect) => {
          drawWhiteKey(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "blackKey":
        drawLocal((localRect) => {
          drawRect(this.ctx, localRect, visual.color || "#15161a", visual.alpha);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "window":
        drawLocal((localRect) => {
          drawWindow(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "yard":
        drawLocal((localRect) => {
          drawYard(this.ctx, localRect, visual);
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "moteField":
        drawMotes(this.ctx, world, entity);
        break;
      case "staffLines":
        drawStaffLines(this.ctx, world, entity);
        break;
      case "player":
        drawLocal((localRect) => {
          const playerFormDefinition = world.playerFormDefinition || this.playerFormDefinition;
          const playerMovementProfileDefinition =
            world.playerMovementProfileDefinition || this.playerMovementProfileDefinition;
          this.playerFacing = resolvePlayerFacing(entity.body, this.playerFacing);
          this.playerVisualState = updatePlayerVisualState(this.playerVisualState, world, entity.body);
          const playerContext = {
            world,
            entity,
            visual,
            facing: this.playerFacing,
            visualState: this.playerVisualState,
            playerSkinId: this.playerSkinId,
            playerFormId: playerFormDefinition?.id || this.playerFormId,
            playerMovementProfileId: playerMovementProfileDefinition?.id || this.playerMovementProfileId,
            skin: this.playerSkinDefinition,
            form: playerFormDefinition,
            movementProfile: playerMovementProfileDefinition,
          };
          const handled = drawPlayerWithFormTransition(this.ctx, localRect, playerContext);
          if (!handled) {
            drawPlayer(this.ctx, localRect);
          }
        });
        break;
      case "rect":
        drawLocal((localRect) => {
          drawRect(this.ctx, localRect, visual.color || "#ffffff", visual.alpha);
          if (visual.stroke) {
            strokeRect(this.ctx, localRect, visual.stroke, visual.strokeWidth || 2);
          }
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
      case "circle":
        drawLocal((localRect) => drawCircle(this.ctx, localRect, visual, effect));
        break;
      case "line":
        drawLocal((localRect) => {
          drawLine(this.ctx, localRect, visual);
          drawLineMaterialHint(this.ctx, localRect, effect, visual.strokeWidth || 2);
        });
        break;
      default:
        drawLocal((localRect) => {
          drawRect(this.ctx, localRect, visual.color || "#ffffff", visual.alpha);
          if (visual.stroke) {
            strokeRect(this.ctx, localRect, visual.stroke, visual.strokeWidth || 2);
          }
          drawRectMaterialHint(this.ctx, localRect, effect);
        });
        break;
    }
  }

  drawExtensionEntity(world, entity, rect, visual, effect) {
    const extension = this.extension;
    if (!extension) {
      return false;
    }
    const drawer = extension.entityDrawers?.[entity.id] || extension.visualDrawers?.[visual.type];
    if (!drawer && typeof extension.drawEntity !== "function") {
      return false;
    }
    const context = {
      ctx: this.ctx,
      world,
      entity,
      rect,
      visual,
      time: world.time,
      flags: world.flags,
      camera: world.camera,
      helpers: createCanvasExtensionHelpers(effect),
      interactionHint: effect,
    };
    this.ctx.save();
    const handled = drawer ? drawer(context) : extension.drawEntity(context);
    this.ctx.restore();
    return handled !== false;
  }

  drawDreamInsights(world) {
    const items = getActiveDreamInsightTexts(world);
    if (items.length === 0) {
      return;
    }

    const ctx = this.ctx;
    ctx.save();
    for (const item of items) {
      drawFloatingInsightText(ctx, world, item);
    }
    ctx.restore();
  }

  drawHud(world) {
    const ctx = this.ctx;
    ctx.save();
    const textOnly = this.chromeMode === "text";
    if (!textOnly) {
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect(0, 0, 960, 82);
      ctx.fillRect(0, 494, 960, 46);
    }
    if (textOnly) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "15px monospace";
      ctx.fillText(world.message, 24, 34);
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "18px monospace";
    ctx.fillText(world.spec.title, 24, 30);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px monospace";
    ctx.fillText(world.message, 24, 58);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px monospace";
    const formState = world.playerFormState;
    const controlText =
      formState?.movementProfileId === "swim-zone"
        ? "A/D swim  W/Space rise  S/Down sink  E interact  C/G debug"
        : "A/D move  W/Space jump  S/Down drop  E interact  C/G debug";
    ctx.fillText(controlText, 24, 522);
    if (formState) {
      ctx.fillText(
        `form ${formState.formId} / move ${formState.movementProfileId} / ${formState.source}`,
        560,
        522,
      );
    }
    ctx.restore();
  }

  drawDebug(world) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = "11px monospace";
    for (const primitive of buildDebugPrimitives(world)) {
      if (primitive.type === "timeline" || primitive.type === "interactionFocus") {
        continue;
      }
      const rect = toScreen(world, primitive.entity || primitive.rect);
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
    for (const primitive of buildDebugPrimitives(world).filter((item) => item.type === "interactionFocus")) {
      const suffix = primitive.message ? ` / ${primitive.message}` : "";
      ctx.fillText(`focus ${primitive.entityId}: ${primitive.status} ${primitive.timelineId}${suffix}`, 18, y);
      y += 14;
    }
    for (const primitive of buildDebugPrimitives(world).filter((item) => item.type === "timeline")) {
      ctx.fillText(`timeline ${primitive.id}: ${primitive.age.toFixed(2)} / ${primitive.duration.toFixed(2)}`, 18, y);
      y += 14;
    }
    ctx.restore();
  }
}

const CANVAS_EXTENSION_HELPERS = {
  fillRect(ctx, rect, color, alpha = 1) {
    drawRect(ctx, rect, color, alpha);
  },
  strokeRect(ctx, rect, color, width = 1) {
    strokeRect(ctx, rect, color, width);
  },
  fillCircle(ctx, cx, cy, radius, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(Math.round(cx), Math.round(cy), Math.max(0, radius), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  line(ctx, x1, y1, x2, y2, color, width = 1, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(Math.round(x1), Math.round(y1));
    ctx.lineTo(Math.round(x2), Math.round(y2));
    ctx.stroke();
    ctx.restore();
  },
  progress(flags, time, flag, duration = 1, delay = 0) {
    const startedAt = flags?.[flag];
    if (typeof startedAt !== "number") {
      return 0;
    }
    return clamp01((time - startedAt - delay) / Math.max(0.001, duration));
  },
  yoyo(value) {
    const wrapped = value - Math.floor(value);
    return wrapped < 0.5 ? wrapped * 2 : (1 - wrapped) * 2;
  },
  clamp01,
};

function createCanvasExtensionHelpers(effect) {
  if (!effect?.active) {
    return CANVAS_EXTENSION_HELPERS;
  }
  return {
    ...CANVAS_EXTENSION_HELPERS,
    fillRect(ctx, rect, color, alpha = 1) {
      CANVAS_EXTENSION_HELPERS.fillRect(ctx, rect, color, alpha);
      drawRectMaterialHint(ctx, rect, effect);
    },
    fillCircle(ctx, cx, cy, radius, color, alpha = 1) {
      CANVAS_EXTENSION_HELPERS.fillCircle(ctx, cx, cy, radius, color, alpha);
      drawEllipseMaterialHint(
        ctx,
        {
          x: cx - radius,
          y: cy - radius,
          width: radius * 2,
          height: radius * 2,
        },
        effect,
      );
    },
    line(ctx, x1, y1, x2, y2, color, width = 1, alpha = 1) {
      CANVAS_EXTENSION_HELPERS.line(ctx, x1, y1, x2, y2, color, width, alpha);
      drawLineMaterialHint(ctx, { x: x1, y: y1, width: x2 - x1, height: y2 - y1 }, effect, width);
    },
  };
}

function toScreen(world, transform) {
  return screenRectOf(world, transform);
}

function drawWithEntityRotation(ctx, rect, rotationValue, draw) {
  const rotation = normalizeRotation(rotationValue);
  if (!rotation) {
    draw(rect);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(rect.x + rect.width / 2), Math.round(rect.y + rect.height / 2));
  ctx.rotate(rotation);
  draw({
    x: Math.round(-rect.width / 2),
    y: Math.round(-rect.height / 2),
    width: rect.width,
    height: rect.height,
  });
  ctx.restore();
}

function normalizeRotation(value) {
  if (typeof value !== "number" || value === 0) {
    return 0;
  }
  return Math.abs(value) > Math.PI * 2 ? (value * Math.PI) / 180 : value;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

const INTERACTION_HINT_SWEEP_SECONDS = 2.6;

function getInteractionHintEffect(world, entity) {
  const state = world.interactionHints;
  if (!state?.active || !Array.isArray(state.targets)) {
    return null;
  }
  const target = state.targets.find((item) => item.entityId === entity.id);
  if (!target) {
    return null;
  }
  return {
    active: true,
    activeAge: state.activeAge || 0,
    revealAmount: state.revealAmount || 0,
    seed: target.seed || 0,
    time: world.time,
  };
}

function drawRectMaterialHint(ctx, rect, effect) {
  drawSilverMaterialSweep(ctx, rect, effect, (pathCtx, bounds) => {
    pathCtx.rect(bounds.x, bounds.y, bounds.width, bounds.height);
  });
}

function drawEllipseMaterialHint(ctx, rect, effect) {
  drawSilverMaterialSweep(ctx, rect, effect, (pathCtx, bounds) => {
    pathCtx.ellipse(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
      Math.max(0, bounds.width / 2),
      Math.max(0, bounds.height / 2),
      0,
      0,
      Math.PI * 2,
    );
  });
}

function drawLineMaterialHint(ctx, rect, effect, width = 2) {
  if (!effect?.active) {
    return;
  }
  const reveal = clamp01(effect.revealAmount);
  if (reveal <= 0) {
    return;
  }

  const minX = Math.min(rect.x, rect.x + rect.width);
  const minY = Math.min(rect.y, rect.y + rect.height);
  const maxX = Math.max(rect.x, rect.x + rect.width);
  const maxY = Math.max(rect.y, rect.y + rect.height);
  const phase = (0.5 + (effect.activeAge || 0) / INTERACTION_HINT_SWEEP_SECONDS) % 1;
  const sweepX = minX - 20 + phase * ((maxX - minX) + 40);
  const band = ctx.createLinearGradient(sweepX - 18, minY, sweepX + 18, maxY);
  band.addColorStop(0, "rgba(255, 255, 255, 0)");
  band.addColorStop(0.46, `rgba(174, 186, 188, ${0.2 * reveal})`);
  band.addColorStop(0.5, `rgba(248, 255, 255, ${0.58 * reveal})`);
  band.addColorStop(0.54, `rgba(174, 186, 188, ${0.18 * reveal})`);
  band.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = band;
  ctx.lineWidth = Math.max(2, Number(width) || 2) + 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(Math.round(rect.x), Math.round(rect.y));
  ctx.lineTo(Math.round(rect.x + rect.width), Math.round(rect.y + rect.height));
  ctx.stroke();
  ctx.restore();
}

function drawSilverMaterialSweep(ctx, rect, effect, clipPath) {
  if (!effect?.active) {
    return;
  }
  const reveal = clamp01(effect.revealAmount);
  if (reveal <= 0 || rect.width <= 0 || rect.height <= 0) {
    return;
  }
  const bounds = {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
  const phase = (0.5 + (effect.activeAge || 0) / INTERACTION_HINT_SWEEP_SECONDS) % 1;
  const sweepWidth = clamp(Math.min(bounds.width, bounds.height) * 0.28, 10, 34);
  const sweepX = -bounds.width * 0.5 + phase * bounds.width * 2;
  const shimmer = 0.5 + 0.5 * Math.sin((effect.time || 0) * 3.1 + (effect.seed || 0) * 0.011);

  ctx.save();
  ctx.beginPath();
  clipPath(ctx, bounds);
  ctx.clip();
  ctx.globalCompositeOperation = "screen";

  ctx.save();
  ctx.translate(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  ctx.rotate(-Math.PI / 9);
  ctx.translate(-bounds.width / 2, -bounds.height / 2);

  const band = ctx.createLinearGradient(sweepX - sweepWidth, 0, sweepX + sweepWidth, 0);
  band.addColorStop(0, "rgba(255, 255, 255, 0)");
  band.addColorStop(0.24, `rgba(94, 107, 112, ${0.08 * reveal})`);
  band.addColorStop(0.42, `rgba(152, 164, 166, ${0.22 * reveal})`);
  band.addColorStop(0.5, `rgba(248, 255, 255, ${(0.46 + shimmer * 0.1) * reveal})`);
  band.addColorStop(0.58, `rgba(176, 188, 190, ${0.2 * reveal})`);
  band.addColorStop(0.76, `rgba(94, 107, 112, ${0.06 * reveal})`);
  band.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = band;
  ctx.fillRect(sweepX - sweepWidth, -bounds.height, sweepWidth * 2, bounds.height * 3);

  ctx.globalAlpha = reveal * 0.16;
  ctx.fillStyle = mixHintSilver(1);
  ctx.fillRect(Math.round(sweepX), -bounds.height, 1, bounds.height * 3);
  ctx.restore();
  ctx.restore();
}

function mixHintSilver(amount) {
  const base = [94, 107, 112];
  const peak = [248, 255, 255];
  const t = clamp01(amount);
  const r = Math.round(base[0] + (peak[0] - base[0]) * t);
  const g = Math.round(base[1] + (peak[1] - base[1]) * t);
  const b = Math.round(base[2] + (peak[2] - base[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

const INSIGHT_FONT =
  "300 18px \"Noto Sans SC\", \"Noto Sans CJK SC\", \"Microsoft YaHei Light\", \"Microsoft YaHei UI\", \"SimHei\", sans-serif";
const INSIGHT_LINE_HEIGHT = 22;
const INSIGHT_WAVE_SLICE_WIDTH = 14;
const INSIGHT_SWEEP_SPEED = 82;
const INSIGHT_WAVE_PHASE_PER_PX = 0.018;

function drawFloatingInsightText(ctx, world, item) {
  const progress = clamp01(item.age / Math.max(0.001, item.duration));
  const alpha = Math.min(1, progress / 0.16, (1 - progress) / 0.24);
  if (alpha <= 0) {
    return;
  }

  const screen = toScreen(world, { x: item.x, y: item.y, width: 0, height: 0 });
  const lines = wrapInsightText(item.text);
  const shimmer = 0.5 + 0.5 * Math.sin(world.time * 4.2 + item.seed * 0.001);
  const layout = measureInsightText(ctx, lines);
  const x = Math.round(clamp(screen.x, layout.width / 2 + 16, 960 - layout.width / 2 - 16));
  const y = Math.round(clamp(screen.y, 104 + layout.height / 2, 480 - layout.height / 2));
  const pixelLift = Math.round(Math.sin(world.time * 2.1 + item.seed * 0.0007));

  ctx.save();
  ctx.globalAlpha = alpha;
  drawInsightAnchorGlimmer(ctx, screen.x, screen.y + 10, shimmer);
  drawInsightTextMaterial(ctx, lines, x, y + pixelLift, layout, world.time, item.seed, shimmer);
  ctx.restore();
}

function measureInsightText(ctx, lines) {
  ctx.save();
  ctx.font = INSIGHT_FONT;
  const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width), 1);
  ctx.restore();
  return {
    height: lines.length * INSIGHT_LINE_HEIGHT + 16,
    width: Math.ceil(textWidth + 28),
  };
}

function drawInsightTextMaterial(ctx, lines, x, y, layout, time, seed, shimmer) {
  const sprites = createInsightTextSprites(lines, layout, time, seed, shimmer);
  if (!sprites) {
    drawFallbackInsightText(ctx, lines, x, y, shimmer);
    return;
  }

  const left = Math.round(x - layout.width / 2);
  const top = Math.round(y - layout.height / 2);
  drawWavedInsightSprite(ctx, sprites.material, left, top, layout, time, seed, 1, 4.15);
}

function drawWavedInsightSprite(ctx, sprite, left, top, layout, time, seed, alpha = 1, baseAmplitude = 0.8) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.imageSmoothingEnabled = false;
  const phase = seed * 0.002 - time * INSIGHT_SWEEP_SPEED * INSIGHT_WAVE_PHASE_PER_PX;
  const amplitude = baseAmplitude + 0.95 * (0.5 + 0.5 * Math.sin(time * 1.16 + seed * 0.001));
  for (let sx = 0; sx < layout.width; sx += INSIGHT_WAVE_SLICE_WIDTH) {
    const sw = Math.min(INSIGHT_WAVE_SLICE_WIDTH + 1, layout.width - sx);
    const offsetY = Math.round(Math.sin(phase + sx * INSIGHT_WAVE_PHASE_PER_PX) * amplitude);
    ctx.drawImage(sprite, sx, 0, sw, layout.height, left + sx, top + offsetY, sw, layout.height);
  }
  ctx.restore();
}

function createInsightTextSprites(lines, layout, time, seed, shimmer) {
  if (typeof document === "undefined") {
    return null;
  }
  const material = createInsightCanvas(layout);
  const mask = createInsightCanvas(layout);
  if (!material || !mask) {
    return null;
  }
  const sctx = material.getContext("2d");
  const mctx = mask.getContext("2d");
  setupInsightTextContext(sctx);
  setupInsightTextContext(mctx);

  const centerX = layout.width / 2;
  const firstY = layout.height / 2 - ((lines.length - 1) * INSIGHT_LINE_HEIGHT) / 2;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const lineY = firstY + index * INSIGHT_LINE_HEIGHT;
    drawInsightLightMaskLine(mctx, line, centerX, lineY);
  }
  snapSpriteAlpha(mask, 128);
  drawInsightGradientMaterial(sctx, mask, layout, time, seed);
  return { material };
}

function createInsightCanvas(layout) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(layout.width));
  canvas.height = Math.max(1, Math.ceil(layout.height));
  return canvas.getContext("2d") ? canvas : null;
}

function setupInsightTextContext(ctx) {
  ctx.imageSmoothingEnabled = false;
  ctx.font = INSIGHT_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "miter";
  ctx.miterLimit = 1;
}

function drawInsightLightMaskLine(ctx, line, x, y) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(line, ix, iy);
}

function drawInsightGradientMaterial(ctx, mask, layout, time, seed) {
  const phase = seed * 0.002 - time * INSIGHT_SWEEP_SPEED * INSIGHT_WAVE_PHASE_PER_PX;
  ctx.save();
  ctx.clearRect(0, 0, layout.width, layout.height);
  ctx.imageSmoothingEnabled = false;
  for (let sx = 0; sx < layout.width; sx += INSIGHT_WAVE_SLICE_WIDTH) {
    const sw = Math.min(INSIGHT_WAVE_SLICE_WIDTH + 1, layout.width - sx);
    const waveValue = Math.sin(phase + sx * INSIGHT_WAVE_PHASE_PER_PX);
    const crestLight = Math.pow(clamp01((-waveValue - 0.12) / 0.88), 1.35);
    const surfaceLight = 0.1 + 0.08 * (0.5 + 0.5 * Math.sin(sx * 0.035 + time * 0.55));
    ctx.fillStyle = mixInsightCrestColor(clamp01(surfaceLight + crestLight * 0.9));
    ctx.fillRect(sx, 0, sw, layout.height);
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  ctx.restore();
  snapSpriteAlpha(ctx.canvas, 40);
}

function mixInsightCrestColor(amount) {
  const base = [94, 107, 112];
  const peak = [248, 255, 255];
  const t = clamp01(amount);
  const r = Math.round(base[0] + (peak[0] - base[0]) * t);
  const g = Math.round(base[1] + (peak[1] - base[1]) * t);
  const b = Math.round(base[2] + (peak[2] - base[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function snapSpriteAlpha(canvas, threshold) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  try {
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = image.data;
    for (let index = 3; index < data.length; index += 4) {
      data[index] = data[index] >= threshold ? 255 : 0;
    }
    ctx.putImageData(image, 0, 0);
  } catch (_error) {
    // The sprite is still usable without alpha snapping.
  }
}

function posterizeInsightBaseSprite(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  try {
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = image.data;
    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] === 0) {
        continue;
      }
      const luminance = data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
      let color;
      if (luminance < 48) {
        color = [11, 16, 18];
      } else if (luminance < 98) {
        color = [74, 84, 88];
      } else if (luminance < 176) {
        color = [152, 164, 166];
      } else {
        color = [210, 220, 221];
      }
      data[index] = color[0];
      data[index + 1] = color[1];
      data[index + 2] = color[2];
      data[index + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  } catch (_error) {
    // Color quantization is only a visual polish pass.
  }
}

function drawFallbackInsightText(ctx, lines, x, y, shimmer) {
  ctx.save();
  ctx.font = INSIGHT_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const firstY = y - ((lines.length - 1) * INSIGHT_LINE_HEIGHT) / 2;
  for (let index = 0; index < lines.length; index += 1) {
    const lineY = firstY + index * INSIGHT_LINE_HEIGHT;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(16, 24, 29, 0.92)";
    ctx.strokeText(lines[index], x, lineY);
    ctx.fillStyle = "#d3dde0";
    ctx.fillText(lines[index], x, lineY);
    ctx.fillStyle = `rgba(247, 250, 250, ${0.3 + shimmer * 0.18})`;
    ctx.fillText(lines[index], x - 1, lineY - 1);
  }
  ctx.restore();
}

function drawInsightAnchorGlimmer(ctx, fromX, fromY, shimmer) {
  const x = Math.round(fromX);
  const y = Math.round(fromY);
  ctx.save();
  ctx.fillStyle = `rgba(226, 232, 240, ${0.18 + shimmer * 0.16})`;
  ctx.fillRect(x - 1, y - 1, 3, 2);
  ctx.fillRect(x, y - 4, 1, 1);
  ctx.fillRect(x + 4, y - 7, 1, 1);
  ctx.fillStyle = `rgba(17, 24, 29, ${0.22 + shimmer * 0.12})`;
  ctx.fillRect(x - 4, y + 2, 8, 1);
  ctx.restore();
}

function wrapInsightText(text) {
  const chars = Array.from(String(text || "").trim());
  if (chars.length <= 18) {
    return [chars.join("")];
  }
  if (chars.length <= 40) {
    return [chars.slice(0, 20).join(""), chars.slice(20).join("")];
  }
  return [chars.slice(0, 20).join(""), chars.slice(20, 40).join(""), `${chars.slice(40, 56).join("")}...`];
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
  const rect = toScreen(world, entity);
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
  const rect = toScreen(world, entity);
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
  const rect = toScreen(world, entity);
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
  const rect = toScreen(world, entity);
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
  drawRect(ctx, rect, visual.wall || visual.wallColor || "#1f2937", visual.alpha ?? 1);
  const floorHeight = rect.height * (visual.floorRatio ?? 0.24);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - floorHeight, width: rect.width, height: floorHeight }, visual.floor || visual.floorColor || "#111827", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height - floorHeight - 4, width: rect.width, height: 4 }, visual.baseboard || visual.trimColor || "#64748b", 0.55);
  const panelCount = visual.panels || 6;
  const panelWidth = rect.width / panelCount;
  for (let i = 1; i < panelCount; i += 1) {
    drawRect(ctx, { x: rect.x + i * panelWidth, y: rect.y + 12, width: 2, height: rect.height - floorHeight - 24 }, visual.panel || visual.trimColor || "#334155", 0.35);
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
  ctx.save();
  ctx.globalAlpha = visual.alpha ?? 1;
  drawRect(ctx, { x: rect.x + rect.width * 0.46, y: rect.y + rect.height * 0.2, width: rect.width * 0.08, height: rect.height * 0.78 }, pole, 1);
  drawRect(ctx, { x: rect.x + rect.width * 0.28, y: rect.y + rect.height * 0.16, width: rect.width * 0.44, height: rect.height * 0.08 }, pole, 1);
  drawRect(ctx, { x: rect.x + rect.width * 0.33, y: rect.y + rect.height * 0.02, width: rect.width * 0.34, height: rect.height * 0.18 }, light, 0.85);
  drawLightBeam(ctx, { x: rect.x - rect.width * 0.55, y: rect.y + rect.height * 0.12, width: rect.width * 2.1, height: rect.height * 0.56 }, {
    color: light,
    alpha: visual.glowAlpha ?? 0.1,
  });
  ctx.restore();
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

function drawTicket(ctx, rect, visual, effect) {
  drawRect(ctx, rect, visual.color || "#f5deb3", visual.alpha ?? 1);
  strokeRect(ctx, rect, visual.stroke || "#7c5c2e", 2);
  drawRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: 3 }, visual.ink || "#7c5c2e", 0.6);
  drawRect(ctx, { x: rect.x + 8, y: rect.y + rect.height - 12, width: rect.width * 0.42, height: 3 }, visual.ink || "#7c5c2e", 0.4);
  drawRectMaterialHint(ctx, rect, effect);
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

function drawRainWindow(ctx, world, entity, rect, visual) {
  drawRect(ctx, rect, visual.frame || "#594857", 1);
  const inner = {
    x: rect.x + rect.width * 0.08,
    y: rect.y + rect.height * 0.08,
    width: rect.width * 0.84,
    height: rect.height * 0.82,
  };
  drawRect(ctx, inner, visual.inner || "#101827", 1);
  const count = visual.count || 22;
  const speed = visual.speed || 90;
  const length = visual.length || 30;
  const slant = visual.slant ?? -8;
  ctx.save();
  ctx.strokeStyle = visual.rain || visual.rainColor || "#9ee7ff";
  ctx.lineWidth = visual.strokeWidth || 2;
  for (let i = 0; i < count; i += 1) {
    const x = inner.x + ((i * 37) % Math.max(1, inner.width));
    const y = inner.y + ((i * 53 + world.time * speed) % Math.max(1, inner.height));
    ctx.globalAlpha = (visual.rainAlpha ?? 0.3) * (0.7 + (i % 4) * 0.08);
    ctx.beginPath();
    ctx.moveTo(Math.round(x), Math.round(y));
    ctx.lineTo(Math.round(x + slant), Math.round(y + length));
    ctx.stroke();
  }
  ctx.restore();
  drawRect(ctx, { x: inner.x + inner.width / 2 - 2, y: inner.y, width: 4, height: inner.height }, visual.trim || "#8d7180", 0.85);
  drawRect(ctx, { x: inner.x, y: inner.y + inner.height / 2 - 2, width: inner.width, height: 4 }, visual.trim || "#8d7180", 0.85);
  strokeRect(ctx, rect, visual.stroke || "#1a1018", 3);
}

function drawPhotoWall(ctx, rect, visual) {
  const columns = visual.columns || 5;
  const rows = visual.rows || 3;
  const headTurn = Math.max(visual.headTurn || 0, visual.gazeAmount || 0);
  const rainLeak = Math.max(visual.rainLeak || 0, visual.wetEdgeAmount || 0);
  const awake = visual.awake || visual.openAmount > 0.4 || headTurn > 0.4;
  const frameW = rect.width / columns;
  const frameH = rect.height / rows;
  drawRect(ctx, rect, visual.backing || "#231722", visual.alpha ?? 1);
  for (let i = 0; i < columns * rows; i += 1) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = rect.x + col * frameW + frameW * 0.08;
    const y = rect.y + row * frameH + frameH * 0.1;
    const w = frameW * 0.82;
    const h = frameH * 0.76;
    drawRect(ctx, { x, y, width: w, height: h }, awake ? visual.paperAwake || "#f8efe2" : visual.paper || "#c9c1ba", 0.85);
    strokeRect(ctx, { x, y, width: w, height: h }, awake ? visual.frameAwake || "#d8a85f" : visual.frame || "#59424b", 2);
    drawRect(ctx, { x: x + w * 0.32, y: y + h * 0.48, width: w * 0.36, height: h * 0.28 }, awake ? "#37212c" : "#59606b", 0.9);
    drawCircle(ctx, { x: x + w * 0.4, y: y + h * (awake ? 0.22 : 0.3), width: w * 0.18, height: w * 0.18 }, {
      color: awake ? "#f0c7a6" : "#9ca3af",
      alpha: 0.95,
    });
    if (awake) {
      drawRect(ctx, { x: x + w * 0.43, y: y + h * 0.3, width: 3, height: 3 }, "#0f172a", 1);
      drawRect(ctx, { x: x + w * 0.52, y: y + h * 0.3, width: 3, height: 3 }, "#0f172a", 1);
    }
    if (rainLeak > 0.05 && i % 2 === 0) {
      drawRect(ctx, { x: x + w * 0.22, y: y + h, width: 3, height: h * 0.42 * rainLeak }, "#9ee7ff", 0.42);
      drawRect(ctx, { x: x + w * 0.68, y: y + h * 0.92, width: 2, height: h * 0.34 * rainLeak }, "#f8fafc", 0.32);
    }
  }
}

function drawStudioCounter(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: rect.height * 0.18 }, visual.top || visual.trim || "#8d6a52", 1);
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.14, width: rect.width, height: rect.height * 0.86 }, visual.face || visual.wood || "#493037", 1);
  for (let i = 0; i < 3; i += 1) {
    const drawer = { x: rect.x + rect.width * (0.12 + i * 0.28), y: rect.y + rect.height * 0.42, width: rect.width * 0.18, height: rect.height * 0.34 };
    strokeRect(ctx, drawer, visual.stroke || "#201820", 2);
    drawRect(ctx, { x: drawer.x + drawer.width * 0.42, y: drawer.y + drawer.height * 0.46, width: 8, height: 4 }, visual.handle || "#d8a85f", 1);
  }
}

function drawOldCamera(ctx, rect, visual, effect) {
  const lensGlow = Math.max(visual.lensGlow || 0, visual.flashAlpha || 0, visual.glowAlpha || 0);
  const body = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.26, width: rect.width * 0.62, height: rect.height * 0.44 };
  const top = { x: rect.x + rect.width * 0.22, y: rect.y + rect.height * 0.12, width: rect.width * 0.2, height: rect.height * 0.14 };
  const lens = { x: rect.x + rect.width * 0.52, y: rect.y + rect.height * 0.22, width: rect.width * 0.38, height: rect.width * 0.38 };
  const stand = { x: rect.x + rect.width * 0.43, y: rect.y + rect.height * 0.7, width: rect.width * 0.08, height: rect.height * 0.26 };

  drawRect(ctx, body, visual.body || "#1d1519", 1);
  strokeRect(ctx, body, visual.trim || "#d8a85f", 3);
  drawRectMaterialHint(ctx, body, effect);
  drawRect(ctx, top, visual.trim || "#d8a85f", 1);
  drawRectMaterialHint(ctx, top, effect);
  drawCircle(ctx, lens, {
    color: visual.lens || "#111827",
    stroke: visual.glow || "#ff6b7a",
    strokeWidth: 3,
  }, effect);
  drawCircle(ctx, { x: rect.x + rect.width * 0.64, y: rect.y + rect.height * 0.34, width: rect.width * 0.12, height: rect.width * 0.12 }, {
    color: visual.glow || "#ff6b7a",
    alpha: 0.45 + lensGlow * 0.55,
  });
  if (lensGlow > 0.05) {
    drawLightBeam(ctx, { x: rect.x + rect.width * 0.54, y: rect.y + rect.height * 0.18, width: rect.width * 0.64, height: rect.height * 0.48 }, {
      color: "#fff7d6",
      alpha: 0.12 * lensGlow,
    });
  }
  drawRect(ctx, stand, visual.stand || "#09070d", 1);
  drawRectMaterialHint(ctx, stand, effect);
}

function drawDarkroomDoor(ctx, rect, visual, effect) {
  const redGlowAlpha = Math.max(visual.redGlowAlpha || 0, typeof visual.redGlow === "number" ? visual.redGlow : 0, visual.glowAlpha || 0);
  drawRect(ctx, rect, visual.frame || "#5b3542", 1);
  const inner = { x: rect.x + rect.width * 0.12, y: rect.y + rect.height * 0.08, width: rect.width * 0.76, height: rect.height * 0.88 };
  drawRect(ctx, inner, visual.inner || "#13070d", 1);
  drawRectMaterialHint(ctx, inner, effect);
  drawRect(ctx, { x: inner.x + inner.width * 0.72, y: inner.y, width: 6, height: inner.height }, visual.glow || (typeof visual.redGlow === "string" ? visual.redGlow : "#ff405a"), redGlowAlpha || 0.75);
  drawRect(ctx, { x: inner.x + inner.width * 0.24, y: inner.y + inner.height * 0.52, width: 8, height: 8 }, visual.knob || "#f2d27e", 1);
  strokeRect(ctx, rect, visual.stroke || "#09070d", 3);
}

function drawDarkroomBackdrop(ctx, world, entity, visual) {
  const rect = toScreen(world, entity);
  drawRect(ctx, rect, visual.wall || visual.shadow || "#250711", visual.alpha ?? 1);
  for (let i = 0; i < 7; i += 1) {
    const x = rect.x + rect.width * (0.08 + i * 0.13);
    drawRect(ctx, { x, y: rect.y, width: 5 + i % 3, height: rect.height }, i % 2 === 0 ? "#ff405a" : "#fff1f2", i % 2 === 0 ? 0.16 : 0.06);
  }
  drawLightBeam(ctx, { x: rect.x + rect.width * 0.08, y: rect.y + rect.height * 0.05, width: rect.width * 0.72, height: rect.height * 0.56 }, {
    color: visual.safeLight || (typeof visual.redGlow === "string" ? visual.redGlow : "#ff405a"),
    alpha: visual.glowAlpha ?? 0.18,
  });
}

function drawChemicalTrays(ctx, rect, visual) {
  for (let i = 0; i < 3; i += 1) {
    const tray = { x: rect.x + rect.width * (0.04 + i * 0.32), y: rect.y + rect.height * 0.2, width: rect.width * 0.24, height: rect.height * 0.5 };
    drawRect(ctx, tray, i === 1 ? visual.developer || visual.liquid || "#7f1d2d" : visual.water || "#1e3a4a", 0.8);
    strokeRect(ctx, tray, visual.rim || "#8d5c55", 2);
    drawRect(ctx, { x: tray.x + 5, y: tray.y + tray.height * 0.35, width: tray.width - 10, height: 3 }, visual.shine || "#f8fafc", 0.18);
  }
  drawRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.74, width: rect.width, height: rect.height * 0.14 }, visual.table || "#201820", 1);
}

function drawHangingPhotoStrips(ctx, rect, visual) {
  drawRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: 4 }, visual.rope || "#8d5c55", 1);
  const count = visual.count || 9;
  for (let i = 0; i < count; i += 1) {
    const x = rect.x + rect.width * (0.04 + i / count * 0.9);
    const h = rect.height * (0.45 + (i % 3) * 0.12);
    drawRect(ctx, { x, y: rect.y + 10 + (i % 2) * 12, width: rect.width * 0.055, height: h }, i % 2 === 0 ? "#ffe4e6" : "#fecdd3", visual.alpha ?? 0.62);
    drawRect(ctx, { x: x + 4, y: rect.y + 32 + (i % 2) * 12, width: rect.width * 0.03, height: 16 }, visual.mark || "#3b2336", 0.8);
  }
}

function drawDevelopingRope(ctx, rect, visual) {
  const wet = Math.max(visual.wet ?? 0, visual.pulledAmount ?? 0);
  drawRect(ctx, { x: rect.x + rect.width * 0.48, y: rect.y, width: 5, height: rect.height * 0.75 }, visual.rope || "#8d5c55", 1);
  drawRect(ctx, { x: rect.x + rect.width * 0.26, y: rect.y + rect.height * 0.68, width: rect.width * 0.46, height: rect.height * 0.1 }, visual.pull || "#f2d27e", 1);
  drawCircle(ctx, { x: rect.x + rect.width * 0.38, y: rect.y + rect.height * 0.78, width: rect.width * 0.24, height: rect.width * 0.24 }, {
    color: visual.drop || "#ff405a",
    alpha: visual.dripAlpha ?? (0.35 + wet * 0.4),
  });
}

function drawPhotoPaper(ctx, rect, visual) {
  const developAmount = Math.max(visual.developAmount ?? 0, visual.doorImageAmount ?? 0, visual.openAmount ?? 0);
  const developed = visual.developed || developAmount > 0.4;
  const frameDepth = Math.max(visual.frameDepth || 0, visual.frameThickness || 0);
  drawRect(ctx, rect, developed ? visual.paper || "#fff7ed" : visual.blank || "#e7ded4", visual.alpha ?? 1);
  strokeRect(ctx, rect, visual.stroke || "#8d5c55", 3 + frameDepth * 3);
  const inner = { x: rect.x + rect.width * 0.14, y: rect.y + rect.height * 0.12, width: rect.width * 0.72, height: rect.height * 0.72 };
  drawRect(ctx, inner, developed ? visual.image || "#17101a" : "#fffaf1", 0.45 + developAmount * 0.45);
  if (developed) {
    drawFramedOpening(ctx, { x: inner.x + inner.width * 0.28, y: inner.y + inner.height * 0.12, width: inner.width * 0.44, height: inner.height * 0.72 }, {
      frame: visual.doorFrame || "#f2d27e",
      inner: "#09070d",
      glow: "#fff7d6",
      glowAlpha: visual.glowAlpha ?? 0.18,
      openAmount: visual.openAmount ?? 0.7,
      panel: "#2b1720",
    });
  }
}

function drawPhotoDoor(ctx, rect, visual, effect) {
  const frameDepth = Math.max(visual.frameDepth || 0, visual.frameThickness || 0);
  const innerSelfAlpha = Math.max(visual.innerSelfAlpha || 0, visual.doorImageAmount || 0);
  drawRect(ctx, rect, visual.paper || "#fbf0dc", visual.alpha ?? 1);
  strokeRect(ctx, rect, visual.frame || "#f2d27e", 4 + frameDepth * 5);
  const inner = { x: rect.x + rect.width * 0.1, y: rect.y + rect.height * 0.1, width: rect.width * 0.8, height: rect.height * 0.78 };
  drawRect(ctx, inner, visual.inner || "#150f17", 1);
  drawRectMaterialHint(ctx, inner, effect);
  const glowAlpha = visual.glowAlpha ?? 0.24;
  drawRect(ctx, { x: inner.x + inner.width * 0.48, y: inner.y, width: inner.width * 0.08, height: inner.height }, visual.glow || "#fff7d6", glowAlpha);
  if ((visual.openAmount || innerSelfAlpha) > 0.05) {
    const selfAlpha = Math.min(0.86, Math.max(visual.openAmount || 0, innerSelfAlpha));
    drawRect(ctx, { x: inner.x + inner.width * 0.45, y: inner.y + inner.height * 0.2, width: inner.width * 0.18, height: inner.height * 0.56 }, "#f8fafc", selfAlpha);
    drawCircle(ctx, { x: inner.x + inner.width * 0.48, y: inner.y + inner.height * 0.08, width: inner.width * 0.12, height: inner.width * 0.12 }, {
      color: "#f8fafc",
      alpha: selfAlpha,
    });
  }
}

function drawFilmEdges(ctx, rect, visual) {
  const stripWidth = visual.stripWidth || 42;
  for (const side of ["left", "right"]) {
    const x = side === "left" ? rect.x : rect.x + rect.width - stripWidth;
    drawRect(ctx, { x, y: rect.y, width: stripWidth, height: rect.height }, visual.color || "#09070d", visual.alpha ?? 0.72);
    for (let i = 0; i < 10; i += 1) {
      drawRect(ctx, { x: x + stripWidth * 0.28, y: rect.y + 20 + i * 50, width: stripWidth * 0.44, height: 16 }, visual.hole || "#ff6b7a", 0.26);
    }
  }
}

function drawCircle(ctx, rect, visual, effect) {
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
  drawEllipseMaterialHint(ctx, rect, effect);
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

function safeDrawPlayerSkin(ctx, rect, context) {
  try {
    return drawPlayerSkin(ctx, rect, context) !== false;
  } catch {
    return false;
  }
}

function safeDrawPlayerForm(ctx, rect, context) {
  try {
    return drawPlayerForm(ctx, rect, context) !== false;
  } catch {
    return false;
  }
}

function drawPlayerWithFormTransition(ctx, rect, context) {
  const visualState = context.visualState || {};
  const progress = Number(visualState.formTransitionProgress);
  const fromFormDefinition = visualState.formTransitionFromDefinition;
  const transitioning =
    Number.isFinite(progress) &&
    progress >= 0 &&
    progress < 1 &&
    fromFormDefinition &&
    fromFormDefinition.id !== context.form?.id;

  if (!transitioning) {
    return drawPlayerLayer(ctx, rect, context, context.form, context.movementProfile, 1);
  }

  const fromMovementProfileDefinition = visualState.formTransitionFromMovementProfileDefinition;
  const sourceHandled = drawPlayerLayer(
    ctx,
    rect,
    context,
    fromFormDefinition,
    fromMovementProfileDefinition || context.movementProfile,
    1 - progress,
  );
  const targetHandled = drawPlayerLayer(ctx, rect, context, context.form, context.movementProfile, progress);
  return sourceHandled || targetHandled;
}

function drawPlayerLayer(ctx, rect, context, formDefinition, movementProfileDefinition, alpha) {
  const layerContext = {
    ...context,
    form: formDefinition,
    movementProfile: movementProfileDefinition,
    playerFormId: formDefinition?.id || context.playerFormId,
    playerMovementProfileId: movementProfileDefinition?.id || context.playerMovementProfileId,
    renderAlpha: alpha,
  };
  return safeDrawPlayerForm(ctx, rect, layerContext) || safeDrawPlayerSkin(ctx, rect, layerContext);
}

function resolvePlayerFacing(body, fallback) {
  const vx = Number(body?.vx || 0);
  if (vx < -2) {
    return -1;
  }
  if (vx > 2) {
    return 1;
  }
  return fallback < 0 ? -1 : 1;
}

function createPlayerVisualState() {
  return {
    wasGrounded: true,
    landedAt: -Infinity,
    interactedAt: -Infinity,
    landAge: Infinity,
    interactAge: Infinity,
    activeFormId: "",
    activeFormDefinition: null,
    activeMovementProfileDefinition: null,
    formTransitionStartedAt: -Infinity,
    formTransitionFromDefinition: null,
    formTransitionFromMovementProfileDefinition: null,
    formTransitionProgress: undefined,
  };
}

function updatePlayerVisualState(previous, world, body) {
  const time = Number(world?.time || 0);
  const grounded = body?.grounded === true;
  const activeFormDefinition = world?.playerFormDefinition || null;
  const activeMovementProfileDefinition = world?.playerMovementProfileDefinition || null;
  const activeFormId = activeFormDefinition?.id || world?.playerFormId || "";
  const previousFormId = previous.activeFormId || activeFormId;
  const formChanged = Boolean(activeFormId && previousFormId && activeFormId !== previousFormId);
  const state = {
    ...previous,
    landAge: time - previous.landedAt,
    interactAge: time - previous.interactedAt,
  };
  if (formChanged) {
    state.formTransitionStartedAt = time;
    state.formTransitionFromDefinition = previous.activeFormDefinition;
    state.formTransitionFromMovementProfileDefinition = previous.activeMovementProfileDefinition;
  }
  const transitionProgress = Number.isFinite(state.formTransitionStartedAt)
    ? clamp01((time - state.formTransitionStartedAt) / PLAYER_FORM_TRANSITION_SECONDS)
    : 1;
  if (transitionProgress < 1 && state.formTransitionFromDefinition) {
    state.formTransitionProgress = transitionProgress;
  } else {
    state.formTransitionStartedAt = -Infinity;
    state.formTransitionFromDefinition = null;
    state.formTransitionFromMovementProfileDefinition = null;
    state.formTransitionProgress = undefined;
  }
  if (grounded && previous.wasGrounded === false) {
    state.landedAt = time;
    state.landAge = 0;
  }
  if (world?.input?.justInteract) {
    state.interactedAt = time;
    state.interactAge = 0;
  }
  state.wasGrounded = grounded;
  state.activeFormId = activeFormId;
  state.activeFormDefinition = activeFormDefinition;
  state.activeMovementProfileDefinition = activeMovementProfileDefinition;
  return state;
}

function drawMotes(ctx, world, entity) {
  const t = world.time;
  const base = toScreen(world, entity);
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
  const rect = toScreen(world, entity);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#e9d5ff";
  for (let i = 0; i < 5; i += 1) {
    const offset = Math.sin(t * 1.8 + i) * 18;
    ctx.fillRect(Math.round(rect.x + offset), Math.round(rect.y + i * 13), Math.round(rect.width), 2);
  }
  ctx.restore();
}
