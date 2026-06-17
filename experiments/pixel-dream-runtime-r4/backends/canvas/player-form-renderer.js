import { DEFAULT_PLAYER_FORM_DEFINITION } from "../../runtime/player-form-host.js";
import { DEFAULT_PLAYER_SKIN_DEFINITION } from "../../runtime/player-skin-host.js";

const BASE_COLLIDER = { width: 34, height: 68 };
const BASE_FRAME = { width: 48, height: 72, offsetX: -7, offsetY: -4 };

export function drawPlayerForm(ctx, rect, context = {}) {
  const form = normalizePlayerFormDefinition(context.form || context.playerFormDefinition);
  if (!form || form.bodyFamily === "biped-standard") {
    return false;
  }

  const skin = normalizeSkin(context.skin || context.playerSkinDefinition);
  const palette = buildFormPalette(form, skin);
  const body = context.entity?.body || {};
  const vx = Number(body.vx || 0);
  const vy = Number(body.vy || 0);
  const grounded = body.grounded === true;
  const time = Number(context.world?.time || 0);
  const moving = Math.abs(vx) > 2 && grounded;
  const airborne = !grounded;
  const visualState = context.visualState || {};
  const interactAge = Number(visualState.interactAge);
  const landAge = Number(visualState.landAge);
  const formTransitionProgress = Number(visualState.formTransitionProgress);
  const transitioning = Number.isFinite(formTransitionProgress);
  const transitionProgress = transitioning ? clamp01(formTransitionProgress) : 1;
  const interacting =
    Boolean(context.world?.input?.interact || context.world?.input?.justInteract) ||
    (Number.isFinite(interactAge) && interactAge < 0.22);
  const landing = grounded && Number.isFinite(landAge) && landAge < 0.18;
  const facing = resolveFacing(context, vx);
  const frame = frameOf(rect);
  const renderAlpha = Number.isFinite(Number(context.renderAlpha)) ? clamp01(Number(context.renderAlpha)) : 1;
  const sprite = createSpritePainter(ctx, frame, facing, renderAlpha);
  const cycle = moving ? Math.floor(time * 10) % 6 : 0;
  const bob = transitioning
    ? Math.round(Math.sin(transitionProgress * Math.PI) * -2)
    : landing
      ? 2
      : moving
        ? (cycle % 2 === 0 ? -1 : 0)
        : Math.round(Math.sin(time * 3.1) * 0.5);
  const motion = {
    airborne,
    falling: airborne && vy > 10,
    interacting,
    jumping: airborne && vy < -10,
    landing,
    moving,
    cycle,
    bob,
    transitioning,
    transitionProgress,
    wave: Math.sin(time * 5.2),
  };

  drawGroundShadow(sprite, palette, form, grounded, airborne, moving);
  if (transitioning) {
    drawTransitionHalo(sprite, palette, form, transitionProgress);
  }

  switch (form.visualProfile) {
    case "cat":
      drawSmallQuadruped(sprite, palette, motion, "cat");
      return true;
    case "dog":
      drawSmallQuadruped(sprite, palette, motion, "dog");
      return true;
    case "fish":
      drawFish(sprite, palette, motion);
      return true;
    case "shadow":
      drawShadowBody(sprite, palette, motion);
      return true;
    case "paper":
      drawPaperBody(sprite, palette, motion);
      return true;
    default:
      return false;
  }
}

function normalizePlayerFormDefinition(definition) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return DEFAULT_PLAYER_FORM_DEFINITION;
  }
  return {
    ...DEFAULT_PLAYER_FORM_DEFINITION,
    ...definition,
    id: typeof definition.id === "string" && definition.id ? definition.id : DEFAULT_PLAYER_FORM_DEFINITION.id,
    bodyFamily:
      typeof definition.bodyFamily === "string" && definition.bodyFamily
        ? definition.bodyFamily
        : DEFAULT_PLAYER_FORM_DEFINITION.bodyFamily,
    visualProfile:
      typeof definition.visualProfile === "string" && definition.visualProfile
        ? definition.visualProfile
        : DEFAULT_PLAYER_FORM_DEFINITION.visualProfile,
  };
}

function normalizeSkin(definition) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return DEFAULT_PLAYER_SKIN_DEFINITION;
  }
  return {
    ...DEFAULT_PLAYER_SKIN_DEFINITION,
    ...definition,
    palette: {
      ...DEFAULT_PLAYER_SKIN_DEFINITION.palette,
      ...(definition.palette || {}),
    },
    flags: {
      ...DEFAULT_PLAYER_SKIN_DEFINITION.flags,
      ...(definition.flags || {}),
    },
  };
}

function buildFormPalette(form, skin) {
  const skinPalette = skin.palette || DEFAULT_PLAYER_SKIN_DEFINITION.palette;
  const portableTraits = new Set(Array.isArray(skin.portableTraits) ? skin.portableTraits : []);
  const isCompatible = Array.isArray(skin.compatibleBodyFamilies) && skin.compatibleBodyFamilies.includes(form.bodyFamily);
  const canUse = (trait) => isCompatible || portableTraits.has(trait);
  const primary = canUse("primaryColor")
    ? skinPalette.rainShell || skinPalette.coat || DEFAULT_PLAYER_SKIN_DEFINITION.palette.coat
    : DEFAULT_PLAYER_SKIN_DEFINITION.palette.coat;
  const primaryLight = canUse("primaryColor")
    ? skinPalette.rainTrim || skinPalette.coatHighlight || skinPalette.trim || DEFAULT_PLAYER_SKIN_DEFINITION.palette.trim
    : DEFAULT_PLAYER_SKIN_DEFINITION.palette.trim;
  const secondary = canUse("hairTone")
    ? skinPalette.hair || DEFAULT_PLAYER_SKIN_DEFINITION.palette.hair
    : DEFAULT_PLAYER_SKIN_DEFINITION.palette.hair;
  const warm = canUse("skinTone")
    ? skinPalette.head || DEFAULT_PLAYER_SKIN_DEFINITION.palette.head
    : DEFAULT_PLAYER_SKIN_DEFINITION.palette.head;
  const accent = canUse("badge") || canUse("accent") || canUse("neck")
    ? skinPalette.badge || skinPalette.accessory || skinPalette.scarf || skinPalette.accent || DEFAULT_PLAYER_SKIN_DEFINITION.palette.badge
    : DEFAULT_PLAYER_SKIN_DEFINITION.palette.badge;
  const base = {
    outline: DEFAULT_PLAYER_SKIN_DEFINITION.palette.outline || "#051018",
    shadow: DEFAULT_PLAYER_SKIN_DEFINITION.palette.shadow || "#020617",
    primary,
    primaryLight,
    secondary,
    warm,
    accent,
    eye: DEFAULT_PLAYER_SKIN_DEFINITION.palette.eye || "#0f172a",
    pale: "#f8fafc",
  };

  if (form.visualProfile === "shadow") {
    return {
      ...base,
      primary: "#111827",
      primaryLight: "#475569",
      secondary: "#020617",
      accent: skinPalette.trim || "#7dd3fc",
      eye: "#bae6fd",
    };
  }

  if (form.visualProfile === "paper") {
    return {
      ...base,
      primary: "#f8fafc",
      primaryLight: "#dbeafe",
      secondary: "#94a3b8",
      accent: skinPalette.accent || "#f9a8d4",
      eye: "#334155",
    };
  }

  if (form.visualProfile === "fish") {
    return {
      ...base,
      primary: canUse("primaryColor") ? skinPalette.coatHighlight || "#38bdf8" : "#38bdf8",
      primaryLight: canUse("primaryColor") ? skinPalette.trim || "#a5f3fc" : "#a5f3fc",
      secondary: canUse("primaryColor") ? skinPalette.coatInner || "#0f4f67" : "#0f4f67",
      accent: canUse("badge") || canUse("accent") ? skinPalette.badge || "#f4c458" : "#f4c458",
      eye: "#020617",
    };
  }

  return base;
}

function frameOf(rect) {
  const scaleX = rect.width / BASE_COLLIDER.width;
  const scaleY = rect.height / BASE_COLLIDER.height;
  return {
    x: rect.x + BASE_FRAME.offsetX * scaleX,
    y: rect.y + BASE_FRAME.offsetY * scaleY,
    width: BASE_FRAME.width * scaleX,
    height: BASE_FRAME.height * scaleY,
    scaleX,
    scaleY,
  };
}

function createSpritePainter(ctx, frame, facing, renderAlpha = 1) {
  const pixel = (x, y, width, height, color, alpha = 1) => {
    const localX = facing < 0 ? BASE_FRAME.width - x - width : x;
    ctx.save();
    ctx.globalAlpha = alpha * renderAlpha;
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(frame.x + localX * frame.scaleX),
      Math.round(frame.y + y * frame.scaleY),
      Math.max(1, Math.round(width * frame.scaleX)),
      Math.max(1, Math.round(height * frame.scaleY)),
    );
    ctx.restore();
  };
  return { pixel };
}

function resolveFacing(context, vx) {
  const explicitFacing = Number(context.facing || context.entity?.body?.facing || 0);
  if (explicitFacing < 0) {
    return -1;
  }
  if (explicitFacing > 0) {
    return 1;
  }
  return vx < -2 ? -1 : 1;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function drawGroundShadow(sprite, palette, form, grounded, airborne, moving) {
  const width = form.visualProfile === "fish" ? 30 : form.visualProfile === "shadow" ? 34 : moving ? 28 : 24;
  const alpha = grounded ? 0.24 : airborne ? 0.12 : 0.18;
  sprite.pixel(24 - width / 2, 68, width, 3, palette.shadow, alpha);
  sprite.pixel(24 - width / 2 + 4, 67, width - 8, 1, palette.outline, alpha * 0.7);
}

function drawTransitionHalo(sprite, palette, form, progress) {
  const pulse = Math.sin(clamp01(progress) * Math.PI);
  const alpha = 0.12 + pulse * 0.34;
  const spread = Math.round(1 + pulse * 4);
  const color = form.visualProfile === "shadow" ? palette.primaryLight : palette.accent;
  sprite.pixel(11 - spread, 22, 2, 36, color, alpha);
  sprite.pixel(36 + spread, 22, 2, 36, color, alpha);
  sprite.pixel(15, 18 - spread, 18, 2, color, alpha * 0.75);
  sprite.pixel(14, 61 + spread, 20, 2, color, alpha * 0.55);
  if (form.visualProfile === "fish") {
    sprite.pixel(10, 42 - spread, 28, 2, palette.primaryLight, alpha * 0.65);
    sprite.pixel(14, 48 + spread, 22, 2, palette.primaryLight, alpha * 0.45);
  }
  if (form.visualProfile === "paper") {
    sprite.pixel(23 + spread, 18, 2, 38, palette.secondary, alpha * 0.65);
  }
}

function drawSmallQuadruped(sprite, palette, motion, kind) {
  const step = motion.moving ? (motion.cycle < 3 ? 1 : -1) : 0;
  const lift = motion.jumping ? -3 : motion.falling ? 2 : 0;
  const crouch = motion.landing ? 4 : 0;
  const bodyY = 38 + motion.bob + lift + crouch;
  const isDog = kind === "dog";
  const bodyHeight = motion.landing ? (isDog ? 10 : 9) : (isDog ? 13 : 12);
  const bodyX = isDog ? 12 : 13;
  const bodyWidth = isDog ? 26 : 24;
  const headY = bodyY - (isDog ? 8 : 10) + (motion.landing ? 2 : 0);
  const tailLift = isDog ? (motion.interacting ? -5 : motion.landing ? 0 : -3) : -8;

  sprite.pixel(bodyX, bodyY, bodyWidth, bodyHeight, palette.primary);
  sprite.pixel(bodyX - 1, bodyY + 2, bodyWidth + 2, Math.max(7, bodyHeight - 3), palette.primary, 0.9);
  sprite.pixel(bodyX + 3, bodyY - 2, bodyWidth - 9, 3, palette.primaryLight, 0.45);

  if (isDog) {
    sprite.pixel(8, bodyY - 2 + tailLift, 4, 9, palette.secondary);
    sprite.pixel(6, bodyY - 3 + tailLift, 5, 3, palette.primaryLight, 0.52);
  } else {
    sprite.pixel(8, bodyY - 4 + tailLift, 3, 12, palette.secondary);
    sprite.pixel(7, bodyY - 5 + tailLift, 5, 3, palette.primaryLight, 0.5);
  }

  sprite.pixel(31, headY, isDog ? 15 : 14, isDog ? 13 : 13, palette.primary);
  if (isDog) {
    sprite.pixel(39, headY + 5, 7, 5, palette.warm, 0.88);
    sprite.pixel(32, headY + 4, 4, 8, palette.secondary, 0.95);
    sprite.pixel(41, headY + 1, 4, 8, palette.secondary, 0.9);
    sprite.pixel(37, headY + 5, 2, 2, palette.eye);
    sprite.pixel(43, headY + 7, 3, 2, palette.outline, 0.75);
  } else {
    sprite.pixel(40, headY + 5, 5, 5, palette.warm, 0.86);
    sprite.pixel(33, headY - 6, 5, 6, palette.secondary);
    sprite.pixel(40, headY - 5, 4, 5, palette.secondary);
    sprite.pixel(38, headY + 5, 2, 2, palette.eye);
    sprite.pixel(42, headY + 8, 3, 1, palette.outline, 0.72);
  }

  if (motion.jumping || motion.falling) {
    drawAirborneQuadrupedLegs(sprite, palette, bodyY, motion.jumping);
  } else if (motion.interacting) {
    drawInteractingQuadrupedLegs(sprite, palette, bodyY, kind);
  } else {
    drawGroundedQuadrupedLegs(sprite, palette, bodyY, step, motion.landing);
  }

  if (kind === "cat") {
    sprite.pixel(24, bodyY + 4, 3, 3, palette.accent, 0.75);
  } else {
    sprite.pixel(21, bodyY + 3, 8, 3, palette.accent, 0.7);
  }
}

function drawGroundedQuadrupedLegs(sprite, palette, bodyY, step, landing) {
  const legTop = bodyY + (landing ? 8 : 10);
  const legHeight = landing ? 8 : 11;
  const pawY = landing ? 60 : 61;
  sprite.pixel(15 + step, legTop, 4, legHeight, palette.secondary);
  sprite.pixel(22 - step, legTop + (landing ? 1 : 0), 4, legHeight, palette.primary);
  sprite.pixel(30 + step, legTop + (landing ? 1 : 0), 4, legHeight, palette.secondary);
  sprite.pixel(36 - step, legTop, 4, legHeight, palette.primary);
  sprite.pixel(13 + step, pawY, 8, 3, palette.outline);
  sprite.pixel(29 - step, pawY, 10, 3, palette.outline);
}

function drawAirborneQuadrupedLegs(sprite, palette, bodyY, jumping) {
  const frontY = bodyY + (jumping ? 8 : 11);
  const rearY = bodyY + (jumping ? 11 : 8);
  sprite.pixel(12, rearY, 10, 3, palette.secondary);
  sprite.pixel(10, rearY + 3, 5, 3, palette.outline);
  sprite.pixel(22, rearY + 2, 8, 3, palette.primary);
  sprite.pixel(20, rearY + 5, 5, 3, palette.outline);
  sprite.pixel(32, frontY + 1, 8, 3, palette.secondary);
  sprite.pixel(39, frontY + 4, 5, 3, palette.outline);
  sprite.pixel(35, frontY - 4, 7, 3, palette.primary);
  sprite.pixel(41, frontY - 6, 4, 3, palette.outline);
}

function drawInteractingQuadrupedLegs(sprite, palette, bodyY, kind) {
  const pawColor = kind === "cat" ? palette.warm : palette.primary;
  sprite.pixel(15, bodyY + 10, 4, 10, palette.secondary);
  sprite.pixel(22, bodyY + 11, 4, 10, palette.primary);
  sprite.pixel(30, bodyY + 11, 4, 10, palette.secondary);
  sprite.pixel(35, bodyY + 6, 4, 9, palette.primary);
  sprite.pixel(38, bodyY + 4, 6, 3, pawColor);
  sprite.pixel(13, 61, 8, 3, palette.outline);
  sprite.pixel(28, 61, 8, 3, palette.outline);
}

function drawFish(sprite, palette, motion) {
  const bodyY =
    36 +
    Math.round(motion.wave * 1.2) +
    (motion.jumping ? -2 : motion.falling ? 2 : 0) +
    (motion.landing ? 3 : 0);
  const tailSwing = motion.moving ? (motion.cycle < 3 ? -2 : 2) : Math.round(motion.wave * 2);
  const bodyHeight = motion.landing ? 11 : 14;
  const finLift = motion.interacting ? -4 : 0;

  sprite.pixel(15, bodyY, 22, bodyHeight, palette.primary);
  sprite.pixel(19, bodyY - 2, 15, 4, palette.primaryLight, 0.7);
  sprite.pixel(20, bodyY + 4, 14, Math.max(4, bodyHeight - 8), palette.secondary, 0.35);
  sprite.pixel(6, bodyY + 3 + tailSwing, 9, 4, palette.secondary);
  sprite.pixel(7, bodyY + 8 - tailSwing, 9, 4, palette.secondary);
  sprite.pixel(34, bodyY + 4, 7, 7, palette.primary);
  sprite.pixel(37, bodyY + 3, 2, 2, palette.eye);
  sprite.pixel(25, bodyY - 6 + finLift, 7, 6, palette.accent, 0.65);
  sprite.pixel(24, bodyY + bodyHeight - 1, 8, 5, palette.accent, 0.42);
  if (motion.interacting) {
    sprite.pixel(39, bodyY + 9, 5, 2, palette.primaryLight, 0.78);
    sprite.pixel(41, bodyY + 6, 2, 2, palette.pale, 0.46);
  }
  sprite.pixel(16, bodyY + bodyHeight + 1, 18, 2, palette.outline, 0.38);
  sprite.pixel(18, bodyY - 1, 18, 1, palette.pale, 0.32);
}

function drawShadowBody(sprite, palette, motion) {
  const stretch = motion.moving ? 3 : motion.landing ? 6 : 0;
  const lean = motion.airborne ? -2 : 0;
  const sink = motion.landing ? 4 : 0;
  sprite.pixel(18, 20 + motion.bob + lean + sink, 15, 14, palette.primary, 0.88);
  sprite.pixel(14, 32 + motion.bob + sink, 23 + stretch, 26 - sink, palette.secondary, 0.82);
  sprite.pixel(10, 53 + sink, 32 + stretch, 8, palette.secondary, 0.72);
  sprite.pixel(15, 61, 26 + stretch, 5, palette.shadow, 0.58);
  sprite.pixel(28, 26 + motion.bob + lean, 2, 2, palette.eye, 0.92);
  sprite.pixel(31, 37 + motion.bob + sink, 5, 2, palette.accent, 0.4);
  sprite.pixel(13, 36 + motion.bob, 2, 18, palette.primaryLight, 0.22);
  if (motion.interacting) {
    sprite.pixel(34, 39 + motion.bob, 8, 3, palette.primaryLight, 0.42);
    sprite.pixel(40, 37 + motion.bob, 3, 6, palette.accent, 0.36);
  }
  if (motion.airborne) {
    sprite.pixel(16, 57, 26 + stretch, 3, palette.primaryLight, 0.18);
  }
}

function drawPaperBody(sprite, palette, motion) {
  const fold = motion.moving ? (motion.cycle < 3 ? 2 : -2) : Math.round(motion.wave);
  const drift = motion.airborne ? (motion.jumping ? -3 : 3) : 0;
  const crease = motion.interacting ? -3 : 0;
  const height = motion.landing ? 30 : 35;
  const top = 18 + motion.bob + drift + (motion.landing ? 5 : 0);
  sprite.pixel(17 + fold, top, 20, height, palette.primary, 0.92);
  sprite.pixel(20 + fold, top + 3, 14, Math.max(20, height - 7), palette.primaryLight, 0.7);
  sprite.pixel(32 + fold + crease, top, 3, height, palette.secondary, 0.44);
  sprite.pixel(18 + fold, top + 1, 18, 2, palette.pale, 0.38);
  sprite.pixel(34 + fold + crease, top + 4, 5, 5, palette.pale, 0.34);
  sprite.pixel(27 + fold, 32 + motion.bob + drift, 2, 2, palette.eye, 0.8);
  sprite.pixel(21 + fold, top + height - 3, 16, 5, palette.accent, 0.32);
  sprite.pixel(15 + fold, top + height + 1, 24, 3, palette.outline, 0.24);
  if (motion.interacting) {
    sprite.pixel(36 + fold, top + 12, 5, 3, palette.accent, 0.46);
  }
  if (motion.airborne) {
    sprite.pixel(15 + fold, top + 8, 3, 15, palette.secondary, 0.28);
    sprite.pixel(38 + fold, top + 17, 2, 12, palette.secondary, 0.22);
  }
}
