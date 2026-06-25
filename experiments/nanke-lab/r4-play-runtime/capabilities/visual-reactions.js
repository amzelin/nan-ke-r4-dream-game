import { allEntities, clamp, getEntity, hasFlag } from "../runtime/world.js";

export function updateVisualReactions(world) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player) {
    return;
  }

  for (const entity of allEntities(world)) {
    for (const reaction of entity.reactions || []) {
      if (reaction.type === "playerProximityVisual") {
        applyPlayerProximityVisual(world, player, entity, reaction);
      }
    }
  }
}

function applyPlayerProximityVisual(world, player, entity, reaction) {
  if (reaction.requiresFlag && !hasFlag(world, reaction.requiresFlag)) {
    return;
  }
  if (reaction.hiddenWhenFlag && hasFlag(world, reaction.hiddenWhenFlag)) {
    return;
  }

  const range = Math.max(1, reaction.range || 240);
  const near = Math.max(0, Math.min(range - 1, reaction.near || 48));
  const distance = measureDistance(player.transform, entity.transform, reaction.axis || "x");
  const amount = clamp((range - distance) / Math.max(1, range - near), 0, 1);
  const eased = easeAmount(amount, reaction.ease || "inOutSine");
  const from = reaction.from || {};
  const to = reaction.to || reaction.visualTo || {};

  entity.visual = entity.visual || {};
  for (const key of Object.keys(to)) {
    const start = typeof from[key] === "number"
      ? from[key]
      : typeof entity.baseVisual?.[key] === "number"
        ? entity.baseVisual[key]
        : 0;
    entity.visual[key] = start + (Number(to[key]) - start) * eased;
  }
}

function measureDistance(a, b, axis) {
  const ax = a.x + a.width / 2;
  const ay = a.y + a.height / 2;
  const bx = b.x + b.width / 2;
  const by = b.y + b.height / 2;
  if (axis === "y") {
    return Math.abs(ay - by);
  }
  if (axis === "center") {
    return Math.hypot(ax - bx, ay - by);
  }
  return Math.abs(ax - bx);
}

function easeAmount(value, ease) {
  const t = clamp(value, 0, 1);
  if (ease === "linear") {
    return t;
  }
  if (ease === "outCubic") {
    return 1 - Math.pow(1 - t, 3);
  }
  return -(Math.cos(Math.PI * t) - 1) / 2;
}
