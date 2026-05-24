import { getEntity, setFlag, setMessage, switchScene } from "./world.js";

const EASING = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};

export function startTimeline(world, timelineId) {
  if (world.activeTimelines.has(timelineId) || world.completedTimelines.has(timelineId)) {
    return false;
  }

  const timeline = world.scene.timelines.find((item) => item.id === timelineId);
  if (!timeline) {
    return false;
  }

  const trackState = new Map();
  for (const track of timeline.tracks || []) {
    const entity = getEntity(world, track.entityId);
    if (entity) {
      trackState.set(track, {
        from: { ...entity.transform },
        visualFrom: entity.visual ? { ...entity.visual } : {},
      });
    }
  }

  world.activeTimelines.set(timelineId, {
    timeline,
    startedAt: world.time,
    firedEvents: new Set(),
    trackState,
  });

  if (timeline.startFlag) {
    setFlag(world, timeline.startFlag);
  }
  if (timeline.startMessage) {
    setMessage(world, timeline.startMessage);
  }
  return true;
}

export function updateTimelines(world) {
  for (const [timelineId, active] of Array.from(world.activeTimelines.entries())) {
    const localTime = world.time - active.startedAt;
    const timeline = active.timeline;
    let switchedScene = false;

    for (const track of timeline.tracks || []) {
      updateTrack(world, active, track, localTime);
    }

    for (const event of timeline.events || []) {
      if (localTime >= event.at && !active.firedEvents.has(event)) {
        fireEvent(world, event);
        active.firedEvents.add(event);
        if (event.type === "switchScene") {
          completeTimeline(world, timelineId, timeline);
          switchedScene = true;
          break;
        }
      }
    }

    if (switchedScene) {
      continue;
    }

    if (localTime >= timeline.duration) {
      completeTimeline(world, timelineId, timeline);
    }
  }
}

function completeTimeline(world, timelineId, timeline) {
  world.activeTimelines.delete(timelineId);
  if (world.completedTimelines.has(timelineId)) {
    return;
  }
  world.completedTimelines.add(timelineId);
  if (timeline.doneFlag) {
    setFlag(world, timeline.doneFlag);
  }
  if (timeline.doneMessage) {
    setMessage(world, timeline.doneMessage);
  }
}

function updateTrack(world, active, track, localTime) {
  const entity = getEntity(world, track.entityId);
  if (!entity) {
    return;
  }

  const delay = track.delay || 0;
  const duration = Math.max(0.001, track.duration || 0.001);
  const raw = (localTime - delay) / duration;
  if (raw < 0) {
    return;
  }

  const t = Math.max(0, Math.min(1, raw));
  const eased = (EASING[track.ease || "linear"] || EASING.linear)(t);
  const state = active.trackState.get(track);
  const from = state?.from || entity.transform;

  if (track.to) {
    for (const key of ["x", "y", "width", "height", "rotation"]) {
      if (typeof track.to[key] === "number") {
        const start = typeof from[key] === "number" ? from[key] : 0;
        entity.transform[key] = start + (track.to[key] - start) * eased;
      }
    }
  }

  if (track.visualTo) {
    entity.visual = entity.visual || {};
    for (const key of Object.keys(track.visualTo)) {
      const start = typeof state?.visualFrom?.[key] === "number" ? state.visualFrom[key] : Number(entity.visual[key] || 0);
      const end = Number(track.visualTo[key]);
      entity.visual[key] = start + (end - start) * eased;
    }
  }
}

function fireEvent(world, event) {
  const entity = event.entityId ? getEntity(world, event.entityId) : null;
  if (event.type === "enableBody" && entity?.body) {
    entity.body.enabled = true;
  }
  if (event.type === "disableBody" && entity?.body) {
    entity.body.enabled = false;
  }
  if (event.type === "setFlag" && event.flag) {
    setFlag(world, event.flag);
  }
  if (event.type === "message" && event.message) {
    setMessage(world, event.message);
  }
  if (event.type === "switchScene" && event.sceneId) {
    switchScene(world, event.sceneId);
    if (event.message) {
      setMessage(world, event.message);
    }
  }
}
