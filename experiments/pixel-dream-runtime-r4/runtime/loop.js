import { updateCamera } from "./camera.js";
import { updateDreamInsights } from "./insights.js";
import { updatePhysics } from "./physics.js";
import { updatePlayerFormState } from "./player-form-state.js";
import { startTimeline, updateTimelines } from "./timeline.js";
import { allEntities, getEntity, intersects, isEntityVisible, rectOf, setMessage } from "./world.js";

export function createGameLoop({ world, input, backend, systems = [] }) {
  let raf = 0;
  let last = performance.now();
  let stopped = false;

  const frame = (now) => {
    if (stopped) {
      return;
    }
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;

    world.time += dt;
    world.input = input.snapshot();

    if (world.input.justDebug) {
      world.debug = !world.debug;
    }

    updateInteractionFocus(world);

    if (world.input.justInteract) {
      handleInteract(world);
    }

    updateTimelines(world);
    updatePlayerFormState(world);
    updatePhysics(world, dt);
    updateDreamInsights(world, dt);
    for (const system of systems) {
      system(world, dt);
    }
    updateCamera(world, dt);
    backend.render(world);

    input.endFrame();
    raf = requestAnimationFrame(frame);
  };

  return {
    start() {
      raf = requestAnimationFrame(frame);
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
    },
  };
}

export function handleInteract(world) {
  const focus = updateInteractionFocus(world);
  if (!focus) {
    setMessage(world, "No runtime trigger here. Debug shows trigger boxes and body boxes.");
    return;
  }

  if (focus.status === "ready" || focus.status === "repeat") {
    startCandidateTrigger(world, focus.trigger);
    return;
  }

  setMessage(world, focus.message || "This dream object is not ready yet.");
}

function getEntityTriggers(entity) {
  if (Array.isArray(entity.triggers)) {
    return entity.triggers;
  }
  return entity.trigger ? [entity.trigger] : [];
}

function updateInteractionFocus(world) {
  const focus = selectInteractionFocus(world);
  world.interactionFocus = toInteractionFocusDebug(focus);
  return focus;
}

function selectInteractionFocus(world) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player) {
    return null;
  }

  const playerRect = rectOf(player);
  const playerReach = interactionReachOf(playerRect);
  const interactiveCandidates = getInteractiveCandidates(world, playerReach, playerRect);
  if (interactiveCandidates.length === 0) {
    return null;
  }

  const classifiedCandidates = interactiveCandidates.map((candidate) => classifyCandidate(world, candidate));
  return (
    classifiedCandidates.find((candidate) => candidate.status === "ready") ||
    classifiedCandidates.find((candidate) => candidate.status === "blocked" && candidate.trigger?.action === "startTimeline") ||
    classifiedCandidates.find((candidate) => candidate.status === "repeat") ||
    classifiedCandidates[0]
  );
}

function classifyCandidate(world, candidate) {
  const blockReason = getBlockReason(world, candidate.trigger);
  if (blockReason) {
    return {
      ...candidate,
      message: blockReason,
      status: "blocked",
    };
  }
  if (isFreshTrigger(world, candidate.trigger)) {
    return {
      ...candidate,
      status: "ready",
    };
  }
  if (isStartedTrigger(world, candidate.trigger)) {
    return {
      ...candidate,
      status: "repeat",
    };
  }
  return {
    ...candidate,
    message: "Unsupported runtime trigger.",
    status: "blocked",
  };
}

function toInteractionFocusDebug(focus) {
  if (!focus) {
    return null;
  }
  return {
    entityId: focus.entity?.id || "",
    message: focus.message || "",
    status: focus.status,
    timelineId: focus.trigger?.timelineId || "",
  };
}

function getInteractiveCandidates(world, playerReach, playerRect) {
  const candidates = [];
  const playerCenter = centerOf(playerRect);
  const entities = allEntities(world);
  for (let entityIndex = 0; entityIndex < entities.length; entityIndex += 1) {
    const entity = entities[entityIndex];
    if (!isEntityVisible(world, entity)) {
      continue;
    }
    const triggers = getEntityTriggers(entity);
    if (triggers.length === 0) {
      continue;
    }
    const entityRect = rectOf(entity);
    if (!intersects(playerReach, entityRect)) {
      continue;
    }
    const reachDistance = distanceBetweenRects(playerReach, entityRect);
    const centerDistance = distanceBetweenPoints(playerCenter, centerOf(entityRect));
    const area = Math.max(1, entityRect.width * entityRect.height);
    for (const trigger of triggers) {
      candidates.push({
        area,
        centerDistance,
        entity,
        entityIndex,
        reachDistance,
        trigger,
      });
    }
  }
  candidates.sort(
    (a, b) =>
      a.reachDistance - b.reachDistance ||
      a.area - b.area ||
      a.centerDistance - b.centerDistance ||
      a.entityIndex - b.entityIndex,
  );
  return candidates;
}

function getBlockReason(world, trigger) {
  if (trigger.action !== "startTimeline") {
    return "Unsupported runtime trigger.";
  }
  if (trigger.requiresTimelineDone && !world.completedTimelines.has(trigger.requiresTimelineDone)) {
    return `Waiting for ${trigger.requiresTimelineDone} to finish.`;
  }
  if (trigger.requiresFlag && typeof world.flags[trigger.requiresFlag] !== "number") {
    return `Waiting for ${trigger.requiresFlag}.`;
  }
  return "";
}

function startCandidateTrigger(world, trigger) {
  if (trigger.action !== "startTimeline") {
    return false;
  }
  if (world.activeTimelines.has(trigger.timelineId) || world.completedTimelines.has(trigger.timelineId)) {
    if (trigger.repeatMessage) {
      setMessage(world, trigger.repeatMessage);
    }
    return true;
  }
  const started = startTimeline(world, trigger.timelineId);
  if (!started && trigger.repeatMessage) {
    setMessage(world, trigger.repeatMessage);
  }
  return true;
}

function isFreshTrigger(world, trigger) {
  return (
    trigger.action === "startTimeline" &&
    !world.activeTimelines.has(trigger.timelineId) &&
    !world.completedTimelines.has(trigger.timelineId)
  );
}

function isStartedTrigger(world, trigger) {
  return (
    trigger.action === "startTimeline" &&
    (world.activeTimelines.has(trigger.timelineId) || world.completedTimelines.has(trigger.timelineId))
  );
}

function centerOf(rect) {
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}

function distanceBetweenPoints(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function distanceBetweenRects(a, b) {
  const dx = Math.max(a.x - (b.x + b.width), b.x - (a.x + a.width), 0);
  const dy = Math.max(a.y - (b.y + b.height), b.y - (a.y + a.height), 0);
  return Math.hypot(dx, dy);
}

function interactionReachOf(rect) {
  return {
    x: rect.x - 18,
    y: rect.y - 60,
    width: rect.width + 36,
    height: rect.height + 74,
  };
}
