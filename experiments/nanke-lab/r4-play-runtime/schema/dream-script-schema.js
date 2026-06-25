import {
  R4_EASINGS,
  R4_LOW_LEVEL_VISUAL_TYPES,
} from "./r4-game-schema.js";
import { validatePlayerFormDeclaration, validatePlayerFormDeclarations } from "./player-form-contract.js";

export const R4_DREAM_SCRIPT_VERSION = "r4-dream-script-2026-05-23";

export const R4_DREAM_SCRIPT_CHANGE_TYPES = [
  "move",
  "visual",
  "enableBody",
  "disableBody",
  "setFlag",
  "message",
  "switchSpace",
];

const LOW_LEVEL_VISUAL_TYPES = new Set(R4_LOW_LEVEL_VISUAL_TYPES);
const R4_DREAM_SCRIPT_REACTION_TYPES = ["playerProximityVisual"];
const R4_DREAM_SCRIPT_REACTION_AXES = ["x", "y", "center"];
const TRANSFORM_NUMERIC_KEYS = new Set(["x", "y", "width", "height", "rotation"]);
const TIMING_EPSILON = 1e-6;

export function validateR4DreamScript(script) {
  const errors = [];
  const warnings = [];

  if (!script || typeof script !== "object") {
    errors.push("dream script must be an object");
    return { errors, warnings };
  }

  for (const key of ["id", "title", "spaces", "beats"]) {
    if (!(key in script)) {
      errors.push(`missing required field: ${key}`);
    }
  }
  validateWorld(script.world, errors);
  validatePlayer(script.player, errors);
  const playerFormValidation = validatePlayerFormDeclaration(script.playerForm, { label: "playerForm" });
  errors.push(...playerFormValidation.errors);
  warnings.push(...playerFormValidation.warnings);
  const playerFormsValidation = validatePlayerFormDeclarations(script.playerForms, { label: "playerForms" });
  errors.push(...playerFormsValidation.errors);
  warnings.push(...playerFormsValidation.warnings);

  if (!Array.isArray(script.spaces) || script.spaces.length === 0) {
    errors.push("spaces must be a non-empty array");
    return { errors, warnings };
  }

  if (!Array.isArray(script.beats)) {
    errors.push("beats must be an array");
    return { errors, warnings };
  }

  const playerEntityId = script.player?.entityId || "player";
  const spaceIds = new Set();
  const entityIdsBySpace = new Map();
  const entitiesBySpace = new Map();

  for (const space of script.spaces) {
    if (!space || typeof space !== "object" || Array.isArray(space)) {
      errors.push("space must be an object");
      continue;
    }
    if (!space.id) {
      errors.push("space missing id");
      continue;
    }
    if (spaceIds.has(space.id)) {
      errors.push(`duplicate space id: ${space.id}`);
    }
    spaceIds.add(space.id);
    validatePoint(space.playerStart, `space ${space.id}.playerStart`, errors);
    validateGround(space.ground, `space ${space.id}.ground`, errors);

    const entityIds = new Set();
    const entitiesById = new Map();
    const entities = space.entities || [];
    if (!Array.isArray(entities)) {
      errors.push(`space ${space.id}.entities must be an array`);
      entityIdsBySpace.set(space.id, entityIds);
      entitiesBySpace.set(space.id, entitiesById);
      continue;
    }
    for (const entity of entities) {
      if (!entity || typeof entity !== "object" || Array.isArray(entity)) {
        errors.push(`space ${space.id} has non-object entity`);
        continue;
      }
      if (!entity.id) {
        errors.push(`space ${space.id} has entity without id`);
        continue;
      }
      if (entityIds.has(entity.id)) {
        errors.push(`duplicate entity id in space ${space.id}: ${entity.id}`);
      }
      if (entity.id === playerEntityId) {
        errors.push(`space ${space.id} must not define player entity ${playerEntityId}; compiler adds the runtime player`);
      }
      entityIds.add(entity.id);
      entitiesById.set(entity.id, entity);
      validateRect(entity.rect, `${space.id}.${entity.id}.rect`, errors);
      validateOptionalNonNegativeNumber(entity.parallax, `${space.id}.${entity.id}.parallax`, errors);
      if (typeof entity.parallax === "number" && entity.parallax > 1.5) {
        errors.push(`${space.id}.${entity.id}.parallax must be <= 1.5`);
      }
      if (!entity.visual?.type) {
        warnings.push(`${space.id}.${entity.id} has no visual.type; compiler will fall back to rect`);
      }
      if (entity.body && !["solid", "one_way_platform"].includes(entity.body.type)) {
        errors.push(`${space.id}.${entity.id}.body.type must be solid or one_way_platform`);
      }
      validateEntityReactions(space, entity, errors);
    }
    entityIdsBySpace.set(space.id, entityIds);
    entitiesBySpace.set(space.id, entitiesById);
  }

  if (script.activeSpaceId && !spaceIds.has(script.activeSpaceId)) {
    errors.push(`activeSpaceId points to missing space: ${script.activeSpaceId}`);
  }

  const beatIds = new Set();
  const bodyChangeKeys = new Set();
  const triggerKeys = new Set();
  for (const beat of script.beats) {
    if (!beat || typeof beat !== "object" || Array.isArray(beat)) {
      errors.push("beat must be an object");
      continue;
    }
    if (!beat.id) {
      errors.push("beat missing id");
      continue;
    }
    if (beatIds.has(beat.id)) {
      errors.push(`duplicate beat id: ${beat.id}`);
    }
    beatIds.add(beat.id);
    validateOptionalPositiveNumber(beat.duration, `beat ${beat.id}.duration`, errors);

    if (!spaceIds.has(beat.spaceId)) {
      errors.push(`beat ${beat.id} points to missing space ${beat.spaceId}`);
      continue;
    }

    const entityIds = entityIdsBySpace.get(beat.spaceId) || new Set();
    const entitiesById = entitiesBySpace.get(beat.spaceId) || new Map();
    if (!entityIds.has(beat.triggerId)) {
      errors.push(`beat ${beat.id}.triggerId points to missing entity ${beat.triggerId}`);
    } else {
      triggerKeys.add(`${beat.spaceId}:${beat.triggerId}`);
      validateTriggerReachability(script, beat, entitiesById.get(beat.triggerId), warnings);
    }

    if (beat.requiresBeatId && !script.beats.some((item) => item.id === beat.requiresBeatId)) {
      errors.push(`beat ${beat.id}.requiresBeatId points to missing beat ${beat.requiresBeatId}`);
    }

    if (!Array.isArray(beat.changes) || beat.changes.length === 0) {
      warnings.push(`beat ${beat.id} has no changes; interaction may feel empty`);
      continue;
    }

    for (const change of beat.changes) {
      if (!change || typeof change !== "object" || Array.isArray(change)) {
        errors.push(`beat ${beat.id} has non-object change`);
        continue;
      }
      if (change.type === "enableBody" || change.type === "disableBody") {
        bodyChangeKeys.add(`${beat.spaceId}:${change.entityId}`);
      }
      validateBeatChange(change, beat, spaceIds, entityIds, entitiesById, errors, warnings);
    }
  }

  for (const space of script.spaces) {
    for (const entity of space.entities || []) {
      validateEntityAuthoringRisk(space, entity, bodyChangeKeys, triggerKeys, warnings);
    }
  }

  if (script.spaces.length > 1 && script.beats.every((beat) => !hasSwitchSpaceChange(beat))) {
    warnings.push("script has multiple spaces but no switchSpace change");
  }
  validatePlayerFormScopeReferences(playerFormsValidation.declarations, spaceIds, beatIds, errors);

  return { errors, warnings };
}

function validatePlayerFormScopeReferences(declarations, spaceIds, beatIds, errors) {
  for (const declaration of declarations || []) {
    const scope = declaration.scope || { type: "global" };
    if (scope.type === "scene") {
      const spaceId = scope.spaceId || scope.sceneId;
      if (spaceId && !spaceIds.has(spaceId)) {
        errors.push(`playerForms scope points to missing space: ${spaceId}`);
      }
    }
    if (scope.type === "beat") {
      const beatId = scope.beatId || scope.timelineId;
      if (beatId && !beatIds.has(beatId)) {
        errors.push(`playerForms scope points to missing beat: ${beatId}`);
      }
    }
  }
}

function hasSwitchSpaceChange(beat) {
  if (!beat || typeof beat !== "object" || !Array.isArray(beat.changes)) {
    return false;
  }
  return beat.changes.some(
    (change) => change && typeof change === "object" && !Array.isArray(change) && change.type === "switchSpace",
  );
}

function validateEntityReactions(space, entity, errors) {
  if (!("reactions" in entity)) {
    return;
  }
  const label = `${space.id}.${entity.id}`;
  if (!Array.isArray(entity.reactions)) {
    errors.push(`${label}.reactions must be an array`);
    return;
  }
  for (const reaction of entity.reactions) {
    if (!reaction || typeof reaction !== "object" || Array.isArray(reaction)) {
      errors.push(`${label}.reactions has non-object reaction`);
      continue;
    }
    if (!R4_DREAM_SCRIPT_REACTION_TYPES.includes(reaction.type)) {
      errors.push(`${label}.reactions has unsupported type ${reaction.type}`);
      continue;
    }
    if (reaction.type === "playerProximityVisual") {
      if ("axis" in reaction && !R4_DREAM_SCRIPT_REACTION_AXES.includes(reaction.axis)) {
        errors.push(`${label}.reactions playerProximityVisual axis must be x, y, or center`);
      }
      if ("range" in reaction && (!isFiniteNumber(reaction.range) || reaction.range <= 0)) {
        errors.push(`${label}.reactions playerProximityVisual range must be a positive number`);
      }
      if ("near" in reaction && (!isFiniteNumber(reaction.near) || reaction.near < 0)) {
        errors.push(`${label}.reactions playerProximityVisual near must be a non-negative number`);
      }
      if (reaction.ease && !R4_EASINGS.includes(reaction.ease)) {
        errors.push(`${label}.reactions playerProximityVisual uses unsupported ease ${reaction.ease}`);
      }
      const to = reaction.to || reaction.visualTo;
      if (!to) {
        errors.push(`${label}.reactions playerProximityVisual requires to or visualTo`);
      }
      validateOptionalNumericObject(reaction.from, `${label}.reactions playerProximityVisual.from`, errors);
      validateOptionalNumericObject(to, `${label}.reactions playerProximityVisual.to`, errors);
      validateVisualNumericKeys(reaction.from, `${label}.reactions playerProximityVisual.from`, errors);
      validateVisualNumericKeys(to, `${label}.reactions playerProximityVisual.to`, errors);
    }
  }
}

function validateTriggerReachability(script, beat, triggerEntity, warnings) {
  if (!triggerEntity?.rect) {
    return;
  }
  const space = script.spaces.find((item) => item.id === beat.spaceId);
  const groundY = space?.ground?.y ?? 448;
  const playerHeight = 68;
  const interactReach = 60;
  const standingTop = groundY - playerHeight - interactReach;
  const triggerBottom = triggerEntity.rect.y + triggerEntity.rect.height;
  const priorBeatCanCreateApproach = beatCanUsePriorWalkableApproach(script, beat, space);
  if (triggerBottom >= standingTop) {
    if (priorBeatCanCreateApproach && beat.changes?.some((change) => change.type === "switchSpace")) {
      warnings.push(
        `beat ${beat.id} trigger ${beat.triggerId} is already reachable from ordinary standing height even though a prior beat creates a walkable approach; if that approach is required by the dream, keep the target high, blocked, or otherwise unreachable until the approach forms`,
      );
    }
    return;
  }

  if (priorBeatCanCreateApproach) {
    return;
  }

  warnings.push(
    `beat ${beat.id} trigger ${beat.triggerId} sits above ordinary standing reach with no prior walkable approach; make a reachable part of the same source object or redesign the interaction without adding an arbitrary platform`,
  );
}

function beatCanUsePriorWalkableApproach(script, beat, space) {
  if (!beat?.requiresBeatId || !space) {
    return false;
  }
  const entitiesById = new Map((space.entities || []).map((entity) => [entity.id, entity]));
  const beatsById = new Map((script.beats || []).map((item) => [item.id, item]));
  const visited = new Set();
  const stack = [beat.requiresBeatId];
  while (stack.length > 0) {
    const beatId = stack.pop();
    if (!beatId || visited.has(beatId)) {
      continue;
    }
    visited.add(beatId);
    const priorBeat = beatsById.get(beatId);
    if (!priorBeat || priorBeat.spaceId !== beat.spaceId) {
      continue;
    }
    if (beatCreatesWalkableApproach(priorBeat, entitiesById)) {
      return true;
    }
    if (priorBeat.requiresBeatId) {
      stack.push(priorBeat.requiresBeatId);
    }
  }
  return false;
}

function beatCreatesWalkableApproach(beat, entitiesById) {
  return (beat.changes || []).some((change) => {
    if (!["enableBody", "move", "visual"].includes(change.type)) {
      return false;
    }
    const entity = entitiesById.get(change.entityId);
    if (!isWalkableBodyEntity(entity)) {
      return false;
    }
    if (change.type === "enableBody" || change.type === "move") {
      return true;
    }
    const visualTo = change.to || change.visualTo;
    return Boolean(visualTo && ("alpha" in visualTo || "openAmount" in visualTo || "glowAlpha" in visualTo));
  });
}

function isWalkableBodyEntity(entity) {
  return ["solid", "one_way_platform"].includes(entity?.body?.type);
}

function validateEntityAuthoringRisk(space, entity, bodyChangeKeys, triggerKeys, warnings) {
  if (!entity?.id) {
    return;
  }
  const label = `${space.id}.${entity.id}`;
  const key = `${space.id}:${entity.id}`;
  const visualType = entity.visual?.type;
  if (entity.body?.enabled === false && !bodyChangeKeys.has(`${space.id}:${entity.id}`)) {
    warnings.push(`${label} has a disabled body that is never enabled or disabled by a beat; omit body unless the player must later collide with it`);
  }
  if (entity.body && LOW_LEVEL_VISUAL_TYPES.has(visualType)) {
    warnings.push(`${label} has a body but uses low-level visual ${visualType}; use a semantic visible surface/object or omit body if it is decorative`);
  }
  const rect = entity.rect || {};
  const isSmallTriggerCandidate = rect.width < 48 || rect.height < 32;
  if (triggerKeys.has(key) && isSmallTriggerCandidate && LOW_LEVEL_VISUAL_TYPES.has(visualType)) {
    warnings.push(`${label} is a small low-level object; avoid using it as the only interaction anchor`);
  }
}

function validateBeatChange(change, beat, spaceIds, entityIds, entitiesById, errors, warnings) {
  if (!R4_DREAM_SCRIPT_CHANGE_TYPES.includes(change.type)) {
    errors.push(`beat ${beat.id} has unsupported change type ${change.type}`);
    return;
  }
  validateBeatChangeTiming(change, beat, errors);
  if (["move", "visual", "enableBody", "disableBody"].includes(change.type) && !entityIds.has(change.entityId)) {
    errors.push(`beat ${beat.id} change ${change.type} points to missing entity ${change.entityId}`);
  }
  if (change.type === "move") {
    validateNumericObject(change.to, `beat ${beat.id} move.to`, errors);
    validateAllowedNumericKeys(change.to, TRANSFORM_NUMERIC_KEYS, `beat ${beat.id} move.to`, "transform", errors);
    const entity = entitiesById.get(change.entityId);
    if (
      entity?.body &&
      change.to &&
      typeof change.to.rotation === "number" &&
      Math.abs(change.to.rotation) > 0.001
    ) {
      warnings.push(
        `beat ${beat.id} rotates collidable object ${change.entityId}; R4 collision is axis-aligned, so use stepped/flat body motion for playable surfaces`,
      );
    }
  }
  if (change.type === "visual") {
    validateNumericObject(change.to, `beat ${beat.id} visual.to`, errors);
    validateVisualNumericKeys(change.to, `beat ${beat.id} visual.to`, errors);
  }
  if (change.type === "switchSpace" && !spaceIds.has(change.spaceId)) {
    errors.push(`beat ${beat.id} switchSpace points to missing space ${change.spaceId}`);
  }
  if (change.type === "setFlag" && !change.flag) {
    errors.push(`beat ${beat.id} setFlag requires flag`);
  }
  if (change.type === "message" && typeof change.message !== "string") {
    errors.push(`beat ${beat.id} message requires message`);
  }
}

function validateBeatChangeTiming(change, beat, errors) {
  const label = `beat ${beat.id} change ${change.type}`;
  validateOptionalNonNegativeNumber(change.at, `${label}.at`, errors);
  validateOptionalNonNegativeNumber(change.delay, `${label}.delay`, errors);

  if ("at" in change && "delay" in change) {
    errors.push(`${label} must use either at or delay, not both`);
  }

  if ("duration" in change) {
    if (!["move", "visual"].includes(change.type)) {
      errors.push(`${label}.duration is only supported on move or visual changes`);
    }
    validateOptionalPositiveNumber(change.duration, `${label}.duration`, errors);
  }

  if ("ease" in change) {
    if (!["move", "visual"].includes(change.type)) {
      errors.push(`${label}.ease is only supported on move or visual changes`);
    } else if (!R4_EASINGS.includes(change.ease)) {
      errors.push(`${label}.ease uses unsupported ease ${change.ease}`);
    }
  }

  if (!isFiniteNumber(beat.duration)) {
    return;
  }

  const start = "at" in change ? change.at : "delay" in change ? change.delay : 0;
  if (!isFiniteNumber(start)) {
    return;
  }
  if (start - beat.duration > TIMING_EPSILON) {
    errors.push(`${label} starts after beat duration`);
  }
  if (
    ["move", "visual"].includes(change.type) &&
    isFiniteNumber(change.duration) &&
    start + change.duration - beat.duration > TIMING_EPSILON
  ) {
    errors.push(`${label}.duration extends beyond beat duration`);
  }
}

function validateWorld(world, errors) {
  if (world === undefined) {
    return;
  }
  if (!world || typeof world !== "object" || Array.isArray(world)) {
    errors.push("world must be an object");
    return;
  }
  validateOptionalPositiveNumber(world.width, "world.width", errors);
  validateOptionalPositiveNumber(world.height, "world.height", errors);
  validateOptionalPositiveNumber(world.gravity, "world.gravity", errors);
  validateViewport(world.viewport, "world.viewport", errors);
}

function validatePlayer(player, errors) {
  if (player === undefined) {
    return;
  }
  if (!player || typeof player !== "object" || Array.isArray(player)) {
    errors.push("player must be an object");
    return;
  }
  if ("entityId" in player && typeof player.entityId !== "string") {
    errors.push("player.entityId must be a string");
  }
  validatePoint(player.start, "player.start", errors);
  validateOptionalPositiveNumber(player.speed, "player.speed", errors);
  validateOptionalPositiveNumber(player.jumpVelocity, "player.jumpVelocity", errors);
}

function validateViewport(viewport, label, errors) {
  if (viewport === undefined) {
    return;
  }
  if (!viewport || typeof viewport !== "object" || Array.isArray(viewport)) {
    errors.push(`${label} must be an object`);
    return;
  }
  validateRequiredPositiveNumber(viewport.width, `${label}.width`, errors);
  validateRequiredPositiveNumber(viewport.height, `${label}.height`, errors);
}

function validateGround(ground, label, errors) {
  if (ground === undefined) {
    return;
  }
  if (!ground || typeof ground !== "object" || Array.isArray(ground)) {
    errors.push(`${label} must be an object`);
    return;
  }
  validateOptionalFiniteNumber(ground.y, `${label}.y`, errors);
  validateOptionalPositiveNumber(ground.height, `${label}.height`, errors);
}

function validatePoint(point, label, errors) {
  if (point === undefined) {
    return;
  }
  if (!point || typeof point !== "object" || Array.isArray(point)) {
    errors.push(`${label} must be an object`);
    return;
  }
  validateRequiredFiniteNumber(point.x, `${label}.x`, errors);
  validateRequiredFiniteNumber(point.y, `${label}.y`, errors);
}

function validateRect(rect, label, errors) {
  if (!rect || typeof rect !== "object") {
    errors.push(`${label} is required`);
    return;
  }
  for (const key of ["x", "y", "width", "height"]) {
    if (!isFiniteNumber(rect[key])) {
      errors.push(`${label}.${key} must be a finite number`);
    }
  }
  if (isFiniteNumber(rect.width) && rect.width <= 0) {
    errors.push(`${label}.width must be positive`);
  }
  if (isFiniteNumber(rect.height) && rect.height <= 0) {
    errors.push(`${label}.height must be positive`);
  }
}

function validateNumericObject(value, label, errors) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${label} must be an object`);
    return;
  }
  for (const [key, nextValue] of Object.entries(value)) {
    if (!isFiniteNumber(nextValue)) {
      errors.push(`${label}.${key} must be a finite number`);
    }
  }
}

function validateOptionalNumericObject(value, label, errors) {
  if (value === undefined) {
    return;
  }
  validateNumericObject(value, label, errors);
}

function validateVisualNumericKeys(value, label, errors) {
  if (value === undefined || !value || typeof value !== "object" || Array.isArray(value)) {
    return;
  }
  for (const key of Object.keys(value)) {
    if (TRANSFORM_NUMERIC_KEYS.has(key)) {
      errors.push(`${label}.${key} is a transform field; use move.to instead of visual.to`);
    }
  }
}

function validateAllowedNumericKeys(value, allowedKeys, label, targetName, errors) {
  if (value === undefined || !value || typeof value !== "object" || Array.isArray(value)) {
    return;
  }
  for (const key of Object.keys(value)) {
    if (!allowedKeys.has(key)) {
      errors.push(`${label}.${key} is not a supported ${targetName} field`);
    }
  }
}

function validateOptionalPositiveNumber(value, label, errors) {
  if (value === undefined) {
    return;
  }
  validateRequiredPositiveNumber(value, label, errors);
}

function validateRequiredPositiveNumber(value, label, errors) {
  if (!isFiniteNumber(value) || value <= 0) {
    errors.push(`${label} must be a positive number`);
  }
}

function validateOptionalNonNegativeNumber(value, label, errors) {
  if (value === undefined) {
    return;
  }
  if (!isFiniteNumber(value) || value < 0) {
    errors.push(`${label} must be a non-negative number`);
  }
}

function validateOptionalFiniteNumber(value, label, errors) {
  if (value === undefined) {
    return;
  }
  validateRequiredFiniteNumber(value, label, errors);
}

function validateRequiredFiniteNumber(value, label, errors) {
  if (!isFiniteNumber(value)) {
    errors.push(`${label} must be a finite number`);
  }
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
