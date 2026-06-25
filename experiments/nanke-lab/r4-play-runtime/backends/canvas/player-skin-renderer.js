import { DEFAULT_PLAYER_SKIN_DEFINITION } from "../../runtime/player-skin-host.js";

const BASE_COLLIDER = { width: 34, height: 68 };
const BASE_FRAME = { width: 48, height: 72, offsetX: -7, offsetY: -4 };

export function drawPlayerSkin(ctx, rect, context = {}) {
  const skin = normalizePlayerSkinDefinition(context.skin || context.playerSkinDefinition);
  const palette = skin.palette;
  const flags = skin.flags;
  const body = context.entity?.body || {};
  const vx = Number(body.vx || 0);
  const vy = Number(body.vy || 0);
  const grounded = body.grounded === true;
  const moving = Math.abs(vx) > 2 && grounded;
  const airborne = !grounded;
  const visualState = context.visualState || {};
  const interactAge = Number(visualState.interactAge);
  const landAge = Number(visualState.landAge);
  const interacting =
    Boolean(context.world?.input?.interact || context.world?.input?.justInteract) ||
    (Number.isFinite(interactAge) && interactAge < 0.22);
  const landing = grounded && Number.isFinite(landAge) && landAge < 0.16;
  const facing = resolveFacing(context, vx);
  const time = Number(context.world?.time || 0);
  const walkCycle = moving ? Math.floor(time * 10) % 6 : 0;
  const bob = landing ? 1 : moving ? (walkCycle % 2 === 0 ? -1 : 0) : Math.round(Math.sin(time * 3.4) * 0.5);
  const stretch = landing ? 1 : airborne ? (vy < 0 ? -1 : 1) : 0;
  const motion = {
    airborne,
    jumping: airborne && vy < -10,
    falling: airborne && vy > 10,
    landing,
    moving,
    walkCycle,
  };
  const frame = frameOf(rect);
  const renderAlpha = Number.isFinite(Number(context.renderAlpha)) ? clamp01(Number(context.renderAlpha)) : 1;
  const sprite = createSpritePainter(ctx, frame, facing, renderAlpha);

  drawShadow(sprite, palette, grounded, moving, airborne);
  if (flags.hood) {
    drawHood(sprite, palette, bob, stretch);
  } else {
    drawBackHair(sprite, palette, bob, stretch);
  }

  drawBodyVariant(sprite, palette, flags, bob, stretch, moving, airborne);
  if (flags.scarf) {
    drawScarf(sprite, palette, bob, motion);
  }
  drawLegs(sprite, palette, flags, motion, stretch);
  drawHead(sprite, palette, flags, bob, stretch);
  drawArm(sprite, palette, flags, bob, interacting, motion);
  drawFace(sprite, palette, flags, bob, interacting, motion);
  drawAccessories(sprite, palette, flags, bob);
  drawOutlineHints(sprite, palette, flags, bob);
  return true;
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

function normalizePlayerSkinDefinition(definition) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return DEFAULT_PLAYER_SKIN_DEFINITION;
  }
  const normalized = {
    id: typeof definition.id === "string" && definition.id ? definition.id : DEFAULT_PLAYER_SKIN_DEFINITION.id,
    name: typeof definition.name === "string" && definition.name ? definition.name : DEFAULT_PLAYER_SKIN_DEFINITION.name,
    skeleton:
      typeof definition.skeleton === "string" && definition.skeleton
        ? definition.skeleton
        : DEFAULT_PLAYER_SKIN_DEFINITION.skeleton,
    bodyClass:
      typeof definition.bodyClass === "string" && definition.bodyClass
        ? definition.bodyClass
        : DEFAULT_PLAYER_SKIN_DEFINITION.bodyClass,
    palette: {
      ...DEFAULT_PLAYER_SKIN_DEFINITION.palette,
      ...(definition.palette || {}),
    },
    flags: {
      ...DEFAULT_PLAYER_SKIN_DEFINITION.flags,
      ...(definition.flags || {}),
    },
  };
  return normalized;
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
  const scaleX = frame.scaleX;
  const scaleY = frame.scaleY;
  const pixel = (x, y, width, height, color, alpha = 1) => {
    const localX = facing < 0 ? BASE_FRAME.width - x - width : x;
    ctx.save();
    ctx.globalAlpha = alpha * renderAlpha;
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(frame.x + localX * scaleX),
      Math.round(frame.y + y * scaleY),
      Math.max(1, Math.round(width * scaleX)),
      Math.max(1, Math.round(height * scaleY)),
    );
    ctx.restore();
  };
  return { pixel };
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

function drawShadow(sprite, palette, grounded, moving, airborne) {
  const alpha = grounded ? 0.24 : 0.12;
  const width = moving ? 24 : airborne ? 20 : 22;
  sprite.pixel(11, 68, width, 3, palette.shadow, alpha);
  sprite.pixel(15, 67, width - 8, 1, palette.outline, alpha * 0.8);
}

function drawHood(sprite, palette, bob, stretch) {
  sprite.pixel(15, 8 + bob, 19, 16 + stretch, palette.hood);
  sprite.pixel(13, 12 + bob, 5, 15, palette.outline);
  sprite.pixel(31, 12 + bob, 5, 15, palette.outline);
  sprite.pixel(18, 9 + bob, 13, 5, palette.trim, 0.45);
}

function drawBackHair(sprite, palette, bob, stretch) {
  sprite.pixel(16, 10 + bob, 17, 18 + stretch, palette.hair);
  sprite.pixel(14, 17 + bob, 4, 16, palette.outline);
  sprite.pixel(28, 18 + bob, 5, 17, palette.outline);
}

function drawBodyVariant(sprite, palette, flags, bob, stretch, moving, airborne) {
  if (flags.sleepwear) {
    drawSleepwearBody(sprite, palette, bob, stretch, moving, airborne);
    return;
  }
  if (flags.raincoat) {
    drawRaincoatBody(sprite, palette, bob, stretch, moving, airborne);
    return;
  }
  drawDefaultCoat(sprite, palette, bob, stretch, moving, airborne);
}

function drawDefaultCoat(sprite, palette, bob, stretch, moving, airborne) {
  sprite.pixel(16, 28 + bob, 20, 22 + stretch, palette.coat);
  sprite.pixel(14, 31 + bob, 4, 17, palette.coatInner);
  sprite.pixel(34, 32 + bob, 3, 16, palette.outline);
  sprite.pixel(19, 31 + bob, 11, 18 + stretch, palette.coatHighlight);
  sprite.pixel(21, 33 + bob, 3, 16, palette.trim, 0.34);
  sprite.pixel(17, 50 + bob, 18, 4, palette.coatInner);
  sprite.pixel(18, 28 + bob, 15, 2, palette.trim, 0.45);
  if (moving || airborne) {
    sprite.pixel(13, 34 + bob, 4, 4, palette.coatHighlight, 0.7);
  }
}

function drawRaincoatBody(sprite, palette, bob, stretch, moving, airborne) {
  sprite.pixel(15, 27 + bob, 20, 25 + stretch, palette.rainShell);
  sprite.pixel(13, 30 + bob, 4, 20, palette.rainDark);
  sprite.pixel(34, 31 + bob, 4, 19, palette.outline);
  sprite.pixel(18, 29 + bob, 14, 4, palette.rainTrim, 0.9);
  sprite.pixel(19, 34 + bob, 11, 19 + stretch, palette.rainShell);
  sprite.pixel(17, 49 + bob + stretch, 18, 5, palette.rainDark);
  sprite.pixel(21, 36 + bob, 3, 11, palette.rainTrim, 0.6);
  if (moving || airborne) {
    sprite.pixel(15, 40 + bob, 4, 7, palette.rainTrim, 0.55);
  }
}

function drawSleepwearBody(sprite, palette, bob, stretch, moving, airborne) {
  sprite.pixel(16, 28 + bob, 18, 13 + stretch, palette.top);
  sprite.pixel(15, 40 + bob, 20, 12 + stretch, palette.bottom);
  sprite.pixel(13, 32 + bob, 4, 14, palette.accent, 0.55);
  sprite.pixel(34, 33 + bob, 3, 13, palette.outline);
  sprite.pixel(17, 29 + bob, 15, 2, palette.accent, 0.65);
  sprite.pixel(18, 45 + bob + stretch, 14, 3, palette.bottom, 0.92);
  if (moving || airborne) {
    sprite.pixel(18, 31 + bob, 11, 3, palette.accent, 0.35);
  }
}

function drawScarf(sprite, palette, bob, motion) {
  const flick = motion.moving ? (motion.walkCycle < 3 ? 2 : 0) : motion.airborne ? (motion.jumping ? -1 : 3) : 0;
  sprite.pixel(15, 27 + bob, 19, 4, palette.scarf);
  sprite.pixel(12, 30 + bob + flick, 8, 4, palette.scarf);
  sprite.pixel(10, 34 + bob + flick, 7, 3, palette.scarfShadow);
}

function drawLegs(sprite, palette, flags, motion, stretch) {
  const step = motion.moving ? (motion.walkCycle < 3 ? 2 : -2) : 0;
  const lift = motion.airborne ? -2 : 0;
  const landingShorten = motion.landing ? 2 : 0;
  const frontLeg = flags.sleepwear ? palette.bottom : palette.legFront;
  const backLeg = flags.sleepwear ? palette.bottom : palette.legBack;
  const shoe = flags.sleepwear ? palette.bottom : palette.shoe;
  sprite.pixel(18, 47 + stretch + landingShorten, 5, 16 + lift - landingShorten, frontLeg);
  sprite.pixel(26, 47 - stretch + landingShorten, 5, 16 - lift - landingShorten, backLeg);
  sprite.pixel(15 + step, 62, 10, 5, shoe);
  sprite.pixel(25 - step, 62, 10, 5, shoe);
  sprite.pixel(17 + step, 61, 7, 2, palette.trim || palette.accent, 0.75);
  sprite.pixel(16 + step, 66, 9, 1, palette.sole || palette.trim, 0.72);
  sprite.pixel(26 - step, 66, 9, 1, palette.sole || palette.trim, 0.72);
}

function drawHead(sprite, palette, flags, bob, stretch) {
  sprite.pixel(17, 10 + bob, 16, 17 + stretch, palette.head);
  sprite.pixel(16, 12 + bob, 2, 12 + stretch, palette.outline, 0.28);
  sprite.pixel(30, 13 + bob, 3, 10 + stretch, palette.outline, 0.22);
  sprite.pixel(20, 12 + bob, 5, 2, "#fff7ed", 0.18);
  sprite.pixel(16, 13 + bob, 3, 11, palette.blush);
  sprite.pixel(31, 15 + bob, 3, 9, palette.blush);
  if (!flags.hood) {
    sprite.pixel(18, 8 + bob, 14, 5, palette.hair);
    sprite.pixel(14, 13 + bob, 8, 5, palette.hair);
    sprite.pixel(27, 12 + bob, 7, 6, palette.hair);
    sprite.pixel(20, 9 + bob, 8, 1, palette.trim, 0.22);
  } else {
    sprite.pixel(18, 8 + bob, 14, 4, palette.trim, 0.45);
    sprite.pixel(21, 10 + bob, 8, 1, "#fff7ed", 0.18);
  }
  sprite.pixel(19, 25 + bob, 11, 3, palette.blush, 0.65);
}

function drawArm(sprite, palette, flags, bob, interacting, motion) {
  const sleeve = flags.sleepwear ? palette.bottom : flags.raincoat ? palette.rainShell : palette.coatInner;
  const hand = palette.head;
  if (interacting) {
    sprite.pixel(33, 32 + bob, 9, 4, hand);
    sprite.pixel(40, 30 + bob, 4, 4, palette.head);
    sprite.pixel(31, 34 + bob, 4, 8, sleeve);
    sprite.pixel(28, 32 + bob, 4, 7, sleeve, 0.72);
    return;
  }
  const y = motion.jumping ? 31 : motion.falling ? 34 : 36;
  const swing = motion.moving ? (motion.walkCycle < 3 ? 2 : -2) : 0;
  const leftArmY = y + bob + Math.max(0, swing);
  const rightArmY = y + bob + Math.max(0, -swing);
  sprite.pixel(13, leftArmY, 4, 13, sleeve);
  sprite.pixel(34, rightArmY, 4, 13, sleeve);
  sprite.pixel(13, leftArmY + 12, 4, 4, hand);
  sprite.pixel(34, rightArmY + 12, 4, 4, hand);
}

function drawFace(sprite, palette, flags, bob, interacting, motion) {
  const eyeY = motion.jumping ? 16 : motion.falling ? 18 : 18;
  sprite.pixel(28, eyeY + bob, 2, 2, palette.eye);
  sprite.pixel(28, eyeY + bob, 1, 1, "#fff7ed", 0.55);
  sprite.pixel(30, 20 + bob, 2, 1, palette.blush, 0.6);
  sprite.pixel(31, 21 + bob, 2, 1, palette.blush, interacting ? 0.85 : 0.45);
  if (interacting) {
    sprite.pixel(29, 14 + bob, 2, 1, "#fff7ed", 0.8);
  }
  if (flags.hood && !motion.airborne) {
    sprite.pixel(27, eyeY + bob - 1, 4, 1, palette.trim, 0.5);
  }
}

function drawAccessories(sprite, palette, flags, bob) {
  if (flags.hairClip && !flags.hood) {
    sprite.pixel(29, 11 + bob, 4, 2, palette.accessory || palette.trim, 0.95);
    sprite.pixel(31, 9 + bob, 2, 2, palette.accessory || palette.trim, 0.8);
  }
  if (flags.chestGlow) {
    sprite.pixel(24, 36 + bob, 4, 4, palette.badge || palette.trim, 0.88);
    sprite.pixel(25, 35 + bob, 2, 1, "#fff7ed", 0.72);
  }
}

function drawOutlineHints(sprite, palette, flags, bob) {
  sprite.pixel(15, 28 + bob, 1, 23, palette.outline, 0.75);
  sprite.pixel(36, 33 + bob, 1, 16, palette.outline, 0.75);
  sprite.pixel(18, 67, 17, 1, palette.outline, 0.7);
  if (flags.sleepwear) {
    sprite.pixel(17, 45 + bob, 16, 1, palette.accent, 0.35);
  }
}
