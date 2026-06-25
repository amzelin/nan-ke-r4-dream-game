const DEFAULT_PLAYER_MOVEMENT_PROFILE_ID = "platform-default";
const PLAYER_MOVEMENT_PROFILE_ID_PATTERN = /^[a-z0-9][a-z0-9-_]*$/u;
export const PLAYER_MOVEMENT_PROFILE_VERSION = "movement-profile-v1";

const PARAM_LIMITS = {
  speedMultiplier: [0.85, 1.15],
  jumpMultiplier: [0.85, 1.15],
  airControl: [0.4, 0.85],
  floatStrength: [0, 1],
};
const MIN_FLOAT_GRAVITY_MULTIPLIER = 0.6;
const FLOAT_GRAVITY_REDUCTION = 0.4;

const PLAYER_MOVEMENT_PROFILE_DEFINITIONS = {
  "platform-default": {
    id: "platform-default",
    label: "Default",
    description: "Current R4 platform movement.",
    params: {
      speedMultiplier: 1,
      jumpMultiplier: 1,
      airControl: 0.62,
      floatStrength: 0,
    },
  },
  "platform-light": {
    id: "platform-light",
    label: "Light",
    description: "Light platform profile for cat-like or paper-light bodies.",
    params: {
      speedMultiplier: 1.15,
      jumpMultiplier: 1.15,
      airControl: 0.85,
      floatStrength: 0,
    },
  },
  "platform-low": {
    id: "platform-low",
    label: "Low",
    description: "Low, grounded platform profile for quadruped bodies.",
    params: {
      speedMultiplier: 0.9,
      jumpMultiplier: 0.85,
      airControl: 0.4,
      floatStrength: 0,
    },
  },
  "float-dream": {
    id: "float-dream",
    label: "Float",
    description: "Float-biased profile for shadow, paper, or mist bodies.",
    params: {
      speedMultiplier: 0.85,
      jumpMultiplier: 0.85,
      airControl: 0.85,
      floatStrength: 0.9,
    },
  },
  "swim-zone": {
    id: "swim-zone",
    label: "Swim",
    description: "Water-scoped swim profile for fish bodies.",
    params: {
      speedMultiplier: 0.85,
      jumpMultiplier: 0.85,
      airControl: 0.85,
      floatStrength: 1,
    },
  },
};

export const DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION =
  PLAYER_MOVEMENT_PROFILE_DEFINITIONS[DEFAULT_PLAYER_MOVEMENT_PROFILE_ID];

export function resolvePlayerMovementProfileId(params, playerFormDefinition = null, playerFormDeclaration = null) {
  const forcedProfileId = resolveDeclaredPlayerMovementProfileId(playerFormDeclaration, { requireDreamForced: true });
  if (forcedProfileId) {
    return forcedProfileId;
  }
  const requested = normalizePlayerMovementProfileId(params?.get("movementProfileId") || params?.get("movement"));
  if (requested) {
    return requested;
  }
  return (
    resolveDeclaredPlayerMovementProfileId(playerFormDeclaration) ||
    normalizePlayerMovementProfileId(playerFormDefinition?.movementProfile) ||
    DEFAULT_PLAYER_MOVEMENT_PROFILE_ID
  );
}

export function loadPlayerMovementProfileDefinition(movementProfileId) {
  const definition =
    PLAYER_MOVEMENT_PROFILE_DEFINITIONS[normalizePlayerMovementProfileId(movementProfileId)] ||
    DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION;
  return {
    ...definition,
    version: PLAYER_MOVEMENT_PROFILE_VERSION,
    params: normalizeMovementProfileParams(definition.params),
  };
}

export function listPlayerMovementProfileOptions() {
  return Object.values(PLAYER_MOVEMENT_PROFILE_DEFINITIONS).map((profile) => ({
    id: profile.id,
    label: profile.label,
  }));
}

export function writePlayerMovementProfileToParams(params, movementProfileId) {
  const normalized = normalizePlayerMovementProfileId(movementProfileId) || DEFAULT_PLAYER_MOVEMENT_PROFILE_ID;
  if (normalized === DEFAULT_PLAYER_MOVEMENT_PROFILE_ID) {
    params.delete("movementProfileId");
    params.delete("movement");
    return params;
  }
  params.set("movementProfileId", normalized);
  params.delete("movement");
  return params;
}

export function normalizePlayerMovementProfileId(value) {
  if (typeof value !== "string") {
    return "";
  }
  return PLAYER_MOVEMENT_PROFILE_ID_PATTERN.test(value) && PLAYER_MOVEMENT_PROFILE_DEFINITIONS[value] ? value : "";
}

export function normalizeMovementProfileParams(params) {
  const normalized = {};
  for (const [key, limits] of Object.entries(PARAM_LIMITS)) {
    const fallback = DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION.params[key];
    normalized[key] = clamp(Number(params?.[key]), limits[0], limits[1], fallback);
  }
  return normalized;
}

export function getMovementProfileGravityMultiplier(movementProfileDefinition) {
  const profile =
    movementProfileDefinition?.id === DEFAULT_PLAYER_MOVEMENT_PROFILE_ID
      ? DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION
      : movementProfileDefinition;
  if (!profile || profile.id === DEFAULT_PLAYER_MOVEMENT_PROFILE_ID) {
    return 1;
  }
  const params = normalizeMovementProfileParams(profile.params);
  return Math.max(MIN_FLOAT_GRAVITY_MULTIPLIER, 1 - params.floatStrength * FLOAT_GRAVITY_REDUCTION);
}

export function applyPlayerMovementProfileToWorld(world, movementProfileDefinition) {
  const profile = loadPlayerMovementProfileDefinition(movementProfileDefinition?.id || DEFAULT_PLAYER_MOVEMENT_PROFILE_ID);
  if (!world?.spec?.player) {
    return profile;
  }

  world.playerMovementProfileDefinition = profile;
  world.playerMovementProfileSpecApplied = profile.id !== DEFAULT_PLAYER_MOVEMENT_PROFILE_ID;
  world.playerMovementProfileSpecAppliedId = world.playerMovementProfileSpecApplied ? profile.id : "";
  if (profile.id === DEFAULT_PLAYER_MOVEMENT_PROFILE_ID) {
    return profile;
  }

  const params = profile.params;
  const player = world.spec.player;
  player.speed = Number(player.speed || 0) * params.speedMultiplier;
  player.jumpVelocity = Number(player.jumpVelocity || 0) * params.jumpMultiplier;
  world.spec.gravity = Number(world.spec.gravity || 0) * getMovementProfileGravityMultiplier(profile);
  return profile;
}

function clamp(value, min, max, fallback) {
  const number = Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, number));
}

function resolveDeclaredPlayerMovementProfileId(playerFormDeclaration, options = {}) {
  if (!playerFormDeclaration || typeof playerFormDeclaration !== "object" || Array.isArray(playerFormDeclaration)) {
    return "";
  }
  if (options.requireDreamForced && playerFormDeclaration.source !== "dream-forced") {
    return "";
  }
  if ((playerFormDeclaration.scope?.type || "global") !== "global") {
    return "";
  }
  return normalizePlayerMovementProfileId(
    playerFormDeclaration.movementProfileId || playerFormDeclaration.movementProfile,
  );
}
