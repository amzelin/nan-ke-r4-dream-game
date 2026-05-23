import { R4_ENTITY_KINDS, R4_LAYERS } from "./r4-game-schema.js";

const R4_EVENT_TYPES = ["enableBody", "disableBody", "setFlag", "message", "switchScene"];
const R4_EASINGS = ["linear", "outCubic", "inOutSine"];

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

  const sceneIds = new Set();
  for (const scene of spec.scenes) {
    if (!scene.id) {
      errors.push("scene missing id");
    } else if (sceneIds.has(scene.id)) {
      errors.push(`duplicate scene id: ${scene.id}`);
    } else {
      sceneIds.add(scene.id);
    }
  }

  for (const scene of spec.scenes) {
    const sceneLabel = scene.id || "(missing scene id)";
    const ids = new Set();
    if (!Array.isArray(scene.entities)) {
      errors.push(`scene ${sceneLabel} must have entities`);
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
      validateAttachedRuntimeShape(entity, errors);
      if (entity.body && entity.visual?.separateCollider === true) {
        errors.push(`${entity.id} body must derive from entity transform, not a separate collider`);
      }
      if (entity.trigger && entity.visual?.separateTrigger === true) {
        errors.push(`${entity.id} trigger must derive from entity transform, not a separate trigger`);
      }
    }

    const timelineIds = validateTimelineIds(scene, errors);
    validateTriggers(scene, ids, timelineIds, errors);

    const timelines = Array.isArray(scene.timelines) ? scene.timelines : [];
    for (const timeline of timelines) {
      validateTimeline(timeline, ids, sceneIds, errors, warnings);
    }

    if (!scene.entities.some((entity) => entity.kind === "player")) {
      warnings.push(`scene ${sceneLabel} has no player entity`);
    }
    if (!scene.entities.some((entity) => entity.body?.type === "solid" || entity.body?.type === "one_way_platform")) {
      warnings.push(`scene ${sceneLabel} has no solid or one-way platform body`);
    }
    if (!scene.entities.some((entity) => entity.trigger)) {
      warnings.push(`scene ${sceneLabel} has no trigger`);
    }
    if (!Array.isArray(scene.timelines) || scene.timelines.length === 0) {
      warnings.push(`scene ${sceneLabel} has no timelines`);
    }
  }

  if (spec.activeSceneId && !sceneIds.has(spec.activeSceneId)) {
    errors.push(`activeSceneId points to missing scene: ${spec.activeSceneId}`);
  }

  if (!findEntity(spec, spec.player?.entityId)) {
    errors.push(`player entity not found: ${spec.player?.entityId}`);
  }

  return { errors, warnings };
}

function validateTimelineIds(scene, errors) {
  const timelineIds = new Set();
  if (!("timelines" in scene)) {
    return timelineIds;
  }
  if (!Array.isArray(scene.timelines)) {
    errors.push(`scene ${scene.id} timelines must be an array`);
    return timelineIds;
  }
  for (const timeline of scene.timelines) {
    if (!timeline.id) {
      errors.push(`scene ${scene.id} has timeline without id`);
      continue;
    }
    if (timelineIds.has(timeline.id)) {
      errors.push(`duplicate timeline id in scene ${scene.id}: ${timeline.id}`);
    }
    timelineIds.add(timeline.id);
  }
  return timelineIds;
}

function validateTriggers(scene, ids, timelineIds, errors) {
  for (const entity of scene.entities) {
    if (!entity.trigger) {
      continue;
    }
    const trigger = entity.trigger;
    if (trigger.action !== "startTimeline") {
      errors.push(`${entity.id}.trigger.action must be startTimeline`);
    }
    if (trigger.action === "startTimeline") {
      if (!trigger.timelineId) {
        errors.push(`${entity.id}.trigger.timelineId is required`);
      } else if (!timelineIds.has(trigger.timelineId)) {
        errors.push(`${entity.id}.trigger.timelineId points to missing timeline ${trigger.timelineId}`);
      }
    }
    if (trigger.requiresTimelineDone && !timelineIds.has(trigger.requiresTimelineDone)) {
      errors.push(`${entity.id}.trigger.requiresTimelineDone points to missing timeline ${trigger.requiresTimelineDone}`);
    }
    if (trigger.entityId && !ids.has(trigger.entityId)) {
      errors.push(`${entity.id}.trigger.entityId points to missing entity ${trigger.entityId}`);
    }
  }
}

function validateTimeline(timeline, ids, sceneIds, errors, warnings) {
  if (typeof timeline.duration !== "number" || timeline.duration <= 0) {
    errors.push(`timeline ${timeline.id} duration must be a positive number`);
  }
  if ("tracks" in timeline && !Array.isArray(timeline.tracks)) {
    errors.push(`timeline ${timeline.id} tracks must be an array`);
  }
  if ("events" in timeline && !Array.isArray(timeline.events)) {
    errors.push(`timeline ${timeline.id} events must be an array`);
  }

  for (const track of timeline.tracks || []) {
    validateTrack(timeline, track, ids, errors);
  }
  for (const event of timeline.events || []) {
    validateEvent(timeline, event, ids, sceneIds, errors);
  }

  if ((timeline.tracks || []).length === 0 && (timeline.events || []).length === 0) {
    warnings.push(`timeline ${timeline.id} has no tracks or events`);
  }
  if ((timeline.tracks || []).length === 0 && (timeline.events || []).length > 0) {
    warnings.push(`timeline ${timeline.id} has events but no visible or physical track`);
  }
}

function validateTrack(timeline, track, ids, errors) {
  if (!track.entityId) {
    errors.push(`timeline ${timeline.id} has track without entityId`);
  } else if (!ids.has(track.entityId)) {
    errors.push(`timeline ${timeline.id} references missing entity ${track.entityId}`);
  }
  if ("delay" in track && (typeof track.delay !== "number" || track.delay < 0)) {
    errors.push(`timeline ${timeline.id} track ${track.entityId} delay must be a non-negative number`);
  }
  if (typeof track.duration !== "number" || track.duration <= 0) {
    errors.push(`timeline ${timeline.id} track ${track.entityId} duration must be a positive number`);
  }
  if (track.ease && !R4_EASINGS.includes(track.ease)) {
    errors.push(`timeline ${timeline.id} track ${track.entityId} uses unsupported ease ${track.ease}`);
  }
  if (!track.to && !track.visualTo) {
    errors.push(`timeline ${timeline.id} track ${track.entityId} must include to or visualTo`);
  }
  validateNumericObject(track.to, `timeline ${timeline.id} track ${track.entityId}.to`, errors);
  validateNumericObject(track.visualTo, `timeline ${timeline.id} track ${track.entityId}.visualTo`, errors);
}

function validateEvent(timeline, event, ids, sceneIds, errors) {
  if (!R4_EVENT_TYPES.includes(event.type)) {
    errors.push(`timeline ${timeline.id} event has unsupported type ${event.type}`);
  }
  if (typeof event.at !== "number" || event.at < 0 || event.at > timeline.duration) {
    errors.push(`timeline ${timeline.id} event ${event.type} at must be between 0 and timeline duration`);
  }
  if ((event.type === "enableBody" || event.type === "disableBody") && !event.entityId) {
    errors.push(`timeline ${timeline.id} event ${event.type} requires entityId`);
  }
  if (event.entityId && !ids.has(event.entityId)) {
    errors.push(`timeline ${timeline.id} event references missing entity ${event.entityId}`);
  }
  if (event.type === "setFlag" && !event.flag) {
    errors.push(`timeline ${timeline.id} setFlag event requires flag`);
  }
  if (event.type === "message" && typeof event.message !== "string") {
    errors.push(`timeline ${timeline.id} message event requires message`);
  }
  if (event.type === "switchScene") {
    if (!event.sceneId) {
      errors.push(`timeline ${timeline.id} switchScene event requires sceneId`);
    } else if (!sceneIds.has(event.sceneId)) {
      errors.push(`timeline ${timeline.id} switchScene event points to missing scene ${event.sceneId}`);
    }
  }
}

function validateNumericObject(value, label, errors) {
  if (value === undefined) {
    return;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${label} must be an object`);
    return;
  }
  for (const [key, nextValue] of Object.entries(value)) {
    if (typeof nextValue !== "number") {
      errors.push(`${label}.${key} must be a number`);
    }
  }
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
  if (typeof transform.width === "number" && transform.width <= 0) {
    errors.push(`${entity.id}.transform.width must be positive`);
  }
  if (typeof transform.height === "number" && transform.height <= 0) {
    errors.push(`${entity.id}.transform.height must be positive`);
  }
}

function validateAttachedRuntimeShape(entity, errors) {
  const geometryKeys = ["x", "y", "width", "height", "left", "top", "right", "bottom", "offsetX", "offsetY"];
  for (const containerKey of ["body", "trigger"]) {
    const container = entity[containerKey];
    if (!container) {
      continue;
    }
    for (const key of geometryKeys) {
      if (key in container) {
        errors.push(`${entity.id}.${containerKey}.${key} is not allowed; ${containerKey} must derive from entity.transform`);
      }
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
