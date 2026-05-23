import { allEntities, isEntityVisible, LAYER_ORDER } from "./world.js";

export function buildRenderGraph(world) {
  return allEntities(world)
    .filter((entity) => isEntityVisible(world, entity))
    .map((entity) => ({
      id: entity.id,
      entity,
      order: (LAYER_ORDER[entity.layer] || 0) + (entity.depth || 0) / 1000,
    }))
    .sort((a, b) => a.order - b.order);
}

