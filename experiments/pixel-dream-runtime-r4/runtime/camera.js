import { clamp, getEntity } from "./world.js";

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

