import { R4_ENTITY_KINDS, R4_LAYERS } from "./r4-game-schema.js";

export function validateR4Spec(spec) {
  const errors = [];
  const warnings = [];

  if (!spec || typeof spec !== "object") {
    errors.push("spec must be an object");
    return { errors, warnings };
  }
  for (const key of ["id", "width", "height", "gravity", "viewport", "player", "scenes"]) {
    if (!(key in spec)) {
      errors.push(`missing required field: ${key}`);
    }
  }
  if (!Array.isArray(spec.scenes) || spec.scenes.length === 0) {
    errors.push("spec.scenes must be a non-empty array");
    return { errors, warnings };
  }

  for (const scene of spec.scenes) {
    const ids = new Set();
    if (!Array.isArray(scene.entities)) {
      errors.push(`scene ${scene.id} must have entities`);
      continue;
    }
    for (const entity of scene.entities) {
      if (!entity.id) {
        errors.push(`scene ${scene.id} has entity without id`);
        continue;
      }
      if (ids.has(entity.id)) {
        errors.push(`duplicate entity id: ${entity.id}`);
      }
      ids.add(entity.id);
      if (!R4_ENTITY_KINDS.includes(entity.kind)) {
        errors.push(`${entity.id} has invalid kind ${entity.kind}`);
      }
      if (!R4_LAYERS.includes(entity.layer)) {
        errors.push(`${entity.id} has invalid layer ${entity.layer}`);
      }
      validateTransform(entity, errors);
      if (entity.body && entity.visual?.separateCollider === true) {
        errors.push(`${entity.id} body must derive from entity transform, not a separate collider`);
      }
      if (entity.trigger && entity.visual?.separateTrigger === true) {
        errors.push(`${entity.id} trigger must derive from entity transform, not a separate trigger`);
      }
    }

    for (const timeline of scene.timelines || []) {
      for (const track of timeline.tracks || []) {
        if (!ids.has(track.entityId)) {
          errors.push(`timeline ${timeline.id} references missing entity ${track.entityId}`);
        }
      }
      for (const event of timeline.events || []) {
        if (event.entityId && !ids.has(event.entityId)) {
          errors.push(`timeline ${timeline.id} event references missing entity ${event.entityId}`);
        }
      }
    }
  }

  if (!findEntity(spec, spec.player?.entityId)) {
    errors.push(`player entity not found: ${spec.player?.entityId}`);
  }

  return { errors, warnings };
}

function validateTransform(entity, errors) {
  const transform = entity.transform;
  if (!transform) {
    errors.push(`${entity.id} missing transform`);
    return;
  }
  for (const key of ["x", "y", "width", "height"]) {
    if (typeof transform[key] !== "number") {
      errors.push(`${entity.id}.transform.${key} must be a number`);
    }
  }
}

function findEntity(spec, id) {
  for (const scene of spec.scenes || []) {
    for (const entity of scene.entities || []) {
      if (entity.id === id) {
        return entity;
      }
    }
  }
  return null;
}

