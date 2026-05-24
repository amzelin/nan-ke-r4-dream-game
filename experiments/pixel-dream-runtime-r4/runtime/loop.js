import { updateCamera } from "./camera.js";
import { updatePhysics } from "./physics.js";
import { startTimeline, updateTimelines } from "./timeline.js";
import { allEntities, getEntity, intersects, rectOf, setMessage } from "./world.js";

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

    if (world.input.justInteract) {
      handleInteract(world);
    }

    updateTimelines(world);
    updatePhysics(world, dt);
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
  const player = getEntity(world, world.spec.player.entityId);
  if (!player) {
    return;
  }

  const playerReach = interactionReachOf(rectOf(player));
  const triggers = allEntities(world).filter((entity) => getEntityTriggers(entity).length > 0);
  for (const triggerEntity of triggers) {
    if (!intersects(playerReach, rectOf(triggerEntity))) {
      continue;
    }

    let repeatMessage = "";
    for (const trigger of getEntityTriggers(triggerEntity)) {
      if (trigger.requiresTimelineDone && !world.completedTimelines.has(trigger.requiresTimelineDone)) {
        continue;
      }
      if (trigger.requiresFlag && typeof world.flags[trigger.requiresFlag] !== "number") {
        continue;
      }

      if (trigger.action === "startTimeline") {
        if (world.activeTimelines.has(trigger.timelineId) || world.completedTimelines.has(trigger.timelineId)) {
          repeatMessage = trigger.repeatMessage || repeatMessage;
          continue;
        }
        const started = startTimeline(world, trigger.timelineId);
        if (!started && trigger.repeatMessage) {
          setMessage(world, trigger.repeatMessage);
        }
        return;
      }
    }

    if (repeatMessage) {
      setMessage(world, repeatMessage);
      return;
    }
  }

  setMessage(world, "No runtime trigger here. Debug shows trigger boxes and body boxes.");
}

function getEntityTriggers(entity) {
  if (Array.isArray(entity.triggers)) {
    return entity.triggers;
  }
  return entity.trigger ? [entity.trigger] : [];
}

function interactionReachOf(rect) {
  return {
    x: rect.x - 18,
    y: rect.y - 60,
    width: rect.width + 36,
    height: rect.height + 74,
  };
}
