import { allEntities } from "./world.js";

export function buildDebugPrimitives(world) {
  const primitives = [];
  for (const entity of allEntities(world)) {
    if (entity.body && entity.body.enabled !== false) {
      primitives.push({
        type: "body",
        id: entity.id,
        rect: entity.transform,
        entity,
        color: entity.body.type === "one_way_platform" ? "#22c55e" : "#facc15",
      });
    }
    if (entity.trigger || Array.isArray(entity.triggers)) {
      primitives.push({
        type: "trigger",
        id: entity.id,
        rect: entity.transform,
        entity,
        color: "#38bdf8",
      });
    }
  }

  for (const [id, active] of world.activeTimelines.entries()) {
    primitives.push({
      type: "timeline",
      id,
      age: world.time - active.startedAt,
      duration: active.timeline.duration,
    });
  }
  return primitives;
}
