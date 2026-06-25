import { allEntities, hasFlag, isEntityVisible } from "../runtime/world.js";

const DEFAULT_IDLE_DELAY_SECONDS = 15;
const MAX_IDLE_DELAY_SECONDS = 90;
const STATE_VERSION = "nanke-lab-interaction-hints-v1";

export function updateInteractionHints(world) {
  const state = ensureHintState(world);
  if (!state.enabled) {
    clearHintTargets(state);
    return;
  }

  if (state.sceneId !== world.scene?.id) {
    resetHintClock(state, world);
    state.sceneId = world.scene?.id || "";
  }

  if (world.activeTimelines?.size > 0) {
    resetHintClock(state, world);
    clearHintTargets(state);
    return;
  }

  const targets = getReadyHintTargets(world);
  const signature = targets.map((target) => target.key).join("|");
  if (signature !== state.targetSignature) {
    state.targetSignature = signature;
    resetHintClock(state, world);
  }

  const idleFor = Math.max(0, world.time - state.idleStartedAt);
  const active = targets.length > 0 && idleFor >= state.delaySeconds;
  if (active && !state.active) {
    state.activeStartedAt = world.time;
  }

  state.active = active;
  state.activeAge = active ? Math.max(0, world.time - state.activeStartedAt) : 0;
  state.idleFor = idleFor;
  state.revealAmount = active ? (state.delaySeconds <= 0 ? 1 : clamp01((idleFor - state.delaySeconds) / 0.9)) : 0;
  state.targets = active ? targets : [];
}

function ensureHintState(world) {
  const existing = world.interactionHints || {};
  if (existing.version === STATE_VERSION) {
    return existing;
  }

  const delaySeconds = normalizeDelay(existing.delaySeconds ?? world.spec?.interactionHints?.delaySeconds);
  const state = {
    active: false,
    activeAge: 0,
    activeStartedAt: 0,
    debug: existing.debug === true,
    delaySeconds,
    enabled: existing.enabled !== false,
    idleFor: 0,
    idleStartedAt: world.time,
    revealAmount: 0,
    sceneId: world.scene?.id || "",
    targets: [],
    targetSignature: "",
    version: STATE_VERSION,
  };
  world.interactionHints = state;
  return state;
}

function normalizeDelay(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return DEFAULT_IDLE_DELAY_SECONDS;
  }
  return Math.max(0, Math.min(MAX_IDLE_DELAY_SECONDS, numeric));
}

function clearHintTargets(state) {
  state.active = false;
  state.activeAge = 0;
  state.activeStartedAt = 0;
  state.revealAmount = 0;
  state.targets = [];
}

function resetHintClock(state, world) {
  state.activeAge = 0;
  state.activeStartedAt = 0;
  state.idleFor = 0;
  state.idleStartedAt = world.time;
  state.revealAmount = 0;
}

function getReadyHintTargets(world) {
  const targets = [];
  const entities = allEntities(world);
  for (let entityIndex = 0; entityIndex < entities.length; entityIndex += 1) {
    const entity = entities[entityIndex];
    if (!isHintableEntity(world, entity)) {
      continue;
    }

    const triggers = getEntityTriggers(entity);
    for (let triggerIndex = 0; triggerIndex < triggers.length; triggerIndex += 1) {
      const trigger = triggers[triggerIndex];
      if (!isReadyStartTimelineTrigger(world, trigger)) {
        continue;
      }
      targets.push({
        entityId: entity.id,
        entityIndex,
        key: `${entity.id}:${trigger.timelineId || triggerIndex}`,
        seed: hashString(`${entity.id}:${trigger.timelineId || triggerIndex}`),
        timelineId: trigger.timelineId || "",
      });
    }
  }
  return dedupeTargets(targets);
}

function isHintableEntity(world, entity) {
  if (!entity || !entity.id || entity.kind === "player") {
    return false;
  }
  if (!isEntityVisible(world, entity)) {
    return false;
  }
  if (!entity.transform || entity.visual?.type === "none") {
    return false;
  }
  return getEntityTriggers(entity).length > 0;
}

function getEntityTriggers(entity) {
  if (Array.isArray(entity.triggers)) {
    return entity.triggers;
  }
  return entity.trigger ? [entity.trigger] : [];
}

function isReadyStartTimelineTrigger(world, trigger) {
  if (!trigger || trigger.action !== "startTimeline" || !trigger.timelineId) {
    return false;
  }
  if (trigger.requiresTimelineDone && !world.completedTimelines?.has(trigger.requiresTimelineDone)) {
    return false;
  }
  if (trigger.requiresFlag && !hasFlag(world, trigger.requiresFlag)) {
    return false;
  }
  if (world.activeTimelines?.has(trigger.timelineId) || world.completedTimelines?.has(trigger.timelineId)) {
    return false;
  }
  return true;
}

function dedupeTargets(targets) {
  const seen = new Set();
  return targets.filter((target) => {
    if (seen.has(target.entityId)) {
      return false;
    }
    seen.add(target.entityId);
    return true;
  });
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}
