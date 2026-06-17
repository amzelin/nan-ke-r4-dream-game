import { allEntities, clamp, getEntity, intersects, rectOf, setMessage } from "./world.js";
import {
  DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION,
  getMovementProfileGravityMultiplier,
  normalizeMovementProfileParams,
} from "./player-movement-profile-host.js";

export function updatePhysics(world, dt) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player || !player.body) {
    return;
  }

  const body = player.body;
  const input = world.input;
  const movementProfile = getActiveMovementProfile(world);
  const movementParams = movementProfile.params;
  const defaultProfileActive = movementProfile.id === DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION.id;
  const specProfileApplied =
    world.playerMovementProfileSpecApplied === true && world.playerMovementProfileSpecAppliedId === movementProfile.id;
  const swimActive = movementProfile.id === "swim-zone";
  const airControl = body.grounded || defaultProfileActive ? 1 : movementParams.airControl;
  const speedMultiplier = specProfileApplied ? 1 : movementParams.speedMultiplier;
  const jumpMultiplier = specProfileApplied ? 1 : movementParams.jumpMultiplier;
  const horizontalSpeed = world.spec.player.speed * speedMultiplier * airControl;
  body.vx = 0;
  if (input.left) {
    body.vx -= horizontalSpeed;
  }
  if (input.right) {
    body.vx += horizontalSpeed;
  }

  if (input.jump && body.grounded && !swimActive) {
    body.vy = -world.spec.player.jumpVelocity * jumpMultiplier;
    body.grounded = false;
  }

  if (swimActive) {
    applySwimVerticalControl(world, body, input, dt);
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

  let gravityMultiplier = defaultProfileActive || specProfileApplied ? 1 : getMovementProfileGravityMultiplier(movementProfile);
  if (swimActive && !specProfileApplied) {
    gravityMultiplier = Math.min(gravityMultiplier, 0.24);
  }
  body.vy = Math.min(body.vy + world.spec.gravity * gravityMultiplier * dt, 1200);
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

function applySwimVerticalControl(world, body, input, dt) {
  const jumpVelocity = Number(world.spec.player.jumpVelocity || 0);
  const liftAcceleration = jumpVelocity * 1.9;
  const sinkAcceleration = jumpVelocity * 1.3;
  const upwardCap = -jumpVelocity * 0.42;
  const downwardCap = jumpVelocity * 0.45;

  if (input.jump) {
    body.vy = Math.max(body.vy - liftAcceleration * dt, upwardCap);
    body.grounded = false;
    return;
  }

  if (input.down) {
    body.vy = Math.min(body.vy + sinkAcceleration * dt, downwardCap);
    body.grounded = false;
    return;
  }

  body.vy *= 0.985;
}

function getActiveMovementProfile(world) {
  const definition = world?.playerMovementProfileDefinition || DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION;
  return {
    ...DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION,
    ...definition,
    id: definition.id || DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION.id,
    params: normalizeMovementProfileParams(definition.params),
  };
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
  const currentBottom = playerRect.y + playerRect.height;
  const crossedTop = previousBottom <= top + 10;

  if (solid.body.type === "one_way_platform") {
    if (world.time < world.dropThroughUntil) {
      return;
    }
    if (!falling || previousBottom > top + 8) {
      return;
    }
  }

  // Keep spawn/settle correction for thin surfaces without treating tall solids as top platforms.
  const shallowInitialSurfaceOverlap =
    solid.body.type === "solid" &&
    solidRect.height <= Math.max(32, player.transform.height * 0.6) &&
    previous.y < top &&
    currentBottom - top <= Math.min(36, player.transform.height * 0.55);

  if (falling && (crossedTop || shallowInitialSurfaceOverlap)) {
    player.transform.y = top - player.transform.height;
    body.vy = 0;
    body.grounded = true;
    body.groundedOnOneWay = solid.body.type === "one_way_platform";
  }
}
