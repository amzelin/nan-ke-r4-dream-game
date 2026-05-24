import { allEntities, clamp, getEntity, intersects, rectOf, setMessage } from "./world.js";

export function updatePhysics(world, dt) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player || !player.body) {
    return;
  }

  const body = player.body;
  const input = world.input;
  body.vx = 0;
  if (input.left) {
    body.vx -= world.spec.player.speed;
  }
  if (input.right) {
    body.vx += world.spec.player.speed;
  }

  if (input.jump && body.grounded) {
    body.vy = -world.spec.player.jumpVelocity;
    body.grounded = false;
  }

  if (input.justDown && body.groundedOnOneWay) {
    world.dropThroughUntil = world.time + 0.35;
    player.transform.y += 8;
    body.vy = 160;
    body.grounded = false;
    setMessage(world, "Drop-through uses the same one-way platform collider as the visible key.");
  }

  const previous = { ...player.transform };
  player.transform.x += body.vx * dt;
  player.transform.x = clamp(player.transform.x, 0, world.spec.width - player.transform.width);

  body.vy = Math.min(body.vy + world.spec.gravity * dt, 1200);
  player.transform.y += body.vy * dt;

  body.grounded = false;
  body.groundedOnOneWay = false;

  for (const solid of getCollisionEntities(world)) {
    resolveVerticalCollision(world, player, previous, solid);
  }

  if (player.transform.y > world.spec.height + 120) {
    player.transform.x = world.playerStart.x;
    player.transform.y = world.playerStart.y;
    body.vx = 0;
    body.vy = 0;
  }
}

function getCollisionEntities(world) {
  return allEntities(world).filter((entity) => {
    if (!entity.body || entity.body.enabled === false || entity.kind === "player") {
      return false;
    }
    return entity.body.type === "solid" || entity.body.type === "one_way_platform";
  });
}

function resolveVerticalCollision(world, player, previous, solid) {
  const playerRect = rectOf(player);
  const solidRect = rectOf(solid);
  if (!intersects(playerRect, solidRect)) {
    return;
  }

  const body = player.body;
  const previousBottom = previous.y + previous.height;
  const top = solidRect.y;
  const falling = body.vy >= 0;

  if (solid.body.type === "one_way_platform") {
    if (world.time < world.dropThroughUntil) {
      return;
    }
    if (!falling || previousBottom > top + 8) {
      return;
    }
  }

  if (falling && (previousBottom <= top + 10 || previous.y < top)) {
    player.transform.y = top - player.transform.height;
    body.vy = 0;
    body.grounded = true;
    body.groundedOnOneWay = solid.body.type === "one_way_platform";
  }
}
