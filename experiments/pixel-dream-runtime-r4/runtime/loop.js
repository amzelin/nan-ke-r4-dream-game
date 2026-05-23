import { updateCamera } from "./camera.js";
import { updatePhysics } from "./physics.js";
import { startTimeline, updateTimelines } from "./timeline.js";
import { allEntities, getEntity, inflate, intersects, rectOf, setMessage } from "./world.js";

export function createGameLoop({ world, input, backend }) {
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

function handleInteract(world) {
  const player = getEntity(world, world.spec.player.entityId);
  if (!player) {
    return;
  }

  const playerReach = inflate(rectOf(player), 12);
  const triggers = allEntities(world).filter((entity) => entity.trigger);
  for (const triggerEntity of triggers) {
    const trigger = triggerEntity.trigger;
    if (trigger.requiresTimelineDone && !world.completedTimelines.has(trigger.requiresTimelineDone)) {
      continue;
    }
    if (trigger.requiresFlag && typeof world.flags[trigger.requiresFlag] !== "number") {
      continue;
    }
    if (!intersects(playerReach, rectOf(triggerEntity))) {
      continue;
    }

    if (trigger.action === "startTimeline") {
      const started = startTimeline(world, trigger.timelineId);
      if (!started && trigger.repeatMessage) {
        setMessage(world, trigger.repeatMessage);
      }
      return;
    }
  }

  setMessage(world, "No runtime trigger here. Debug shows trigger boxes and body boxes.");
}

