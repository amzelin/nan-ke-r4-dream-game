import { allEntities, isEntityVisible, LAYER_ORDER } from "./world.js";

export function buildRenderGraph(world) {
  const playerId = world.spec?.player?.entityId;
  return allEntities(world)
    .filter((entity) => isEntityVisible(world, entity))
    .map((entity, index) => ({
      id: entity.id,
      entity,
      index,
      order: (LAYER_ORDER[entity.layer] || 0) + (entity.depth || 0) / 1000,
    }))
    .sort(
      (a, b) =>
        a.order - b.order ||
        sameDepthTieOrder(a.entity, playerId) - sameDepthTieOrder(b.entity, playerId) ||
        a.index - b.index,
    );
}

function sameDepthTieOrder(entity, playerId) {
  return entity.id === playerId || entity.kind === "player" ? 1 : 0;
}
