import { LAYER_PARALLAX, clamp, getEntity } from "./world.js";

export function updateCamera(world, dt) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player) {
    return;
  }

  const target = player.transform.x + player.transform.width / 2 - world.camera.width * 0.38;
  const maxX = Math.max(0, world.spec.width - world.camera.width);
  const next = clamp(target, 0, maxX);
  const blend = 1 - Math.exp(-dt * 7);
  world.camera.x += (next - world.camera.x) * blend;
  world.camera.y = 0;
}

export function screenRectOf(world, entityOrTransform) {
  const entity = entityOrTransform?.transform ? entityOrTransform : null;
  const transform = entity?.transform || entityOrTransform;
  const parallax = cameraParallaxOf(entity);
  const cameraX = Math.round((world.camera?.x || 0) * parallax);
  const cameraY = Math.round((world.camera?.y || 0) * parallax);

  return {
    x: Math.round(transform.x - cameraX),
    y: Math.round(transform.y - cameraY),
    width: Math.round(transform.width),
    height: Math.round(transform.height),
  };
}

export function cameraParallaxOf(entity) {
  const explicit = entity?.parallax ?? entity?.visual?.parallax;
  if (typeof explicit === "number" && Number.isFinite(explicit)) {
    return clamp(explicit, 0, 1.5);
  }
  return LAYER_PARALLAX[entity?.layer] ?? 1;
}
