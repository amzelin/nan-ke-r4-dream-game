export const LAYER_ORDER = {
  background: 0,
  far: 10,
  world: 20,
  actor: 30,
  effect: 40,
  foreground: 50,
  ui: 100,
};

export const LAYER_PARALLAX = {
  background: 0,
  far: 0.28,
  world: 1,
  actor: 1,
  effect: 1,
  foreground: 1,
  ui: 0,
};

export function createWorld(spec) {
  const scene = spec.scenes.find((item) => item.id === spec.activeSceneId) || spec.scenes[0];
  const entities = createEntityMap(scene);
  const player = entities.get(spec.player.entityId);

  return {
    spec,
    scene,
    entities,
    activeTimelines: new Map(),
    completedTimelines: new Set(),
    flags: {},
    time: 0,
    debug: false,
    message: spec.initialMessage || "",
    dropThroughUntil: 0,
    dropThroughEntityId: "",
    playerStart: {
      x: player?.transform?.x ?? spec.player.start.x,
      y: player?.transform?.y ?? spec.player.start.y,
    },
    camera: {
      x: 0,
      y: 0,
      width: spec.viewport.width,
      height: spec.viewport.height,
    },
    input: {
      left: false,
      right: false,
      jump: false,
      down: false,
      interact: false,
      debug: false,
      justInteract: false,
      justDebug: false,
      justDown: false,
    },
  };
}

function createEntityMap(scene) {
  const entities = new Map();
  for (const entity of scene.entities) {
    const copy = clone(entity);
    copy.baseTransform = clone(entity.transform);
    copy.baseVisual = clone(entity.visual || {});
    copy.runtime = {};
    entities.set(copy.id, copy);
  }
  return entities;
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getEntity(world, id) {
  return world.entities.get(id);
}

export function allEntities(world) {
  return Array.from(world.entities.values());
}

export function setMessage(world, message) {
  world.message = message;
}

export function setFlag(world, flag) {
  world.flags[flag] = world.time;
}

export function switchScene(world, sceneId) {
  const scene = world.spec.scenes.find((item) => item.id === sceneId);
  if (!scene) {
    return false;
  }
  world.scene = scene;
  world.entities = createEntityMap(scene);
  world.activeTimelines.clear();
  world.dropThroughUntil = 0;
  const player = world.entities.get(world.spec.player.entityId);
  world.playerStart = {
    x: player?.transform?.x ?? world.spec.player.start.x,
    y: player?.transform?.y ?? world.spec.player.start.y,
  };
  world.camera.x = 0;
  world.camera.y = 0;
  return true;
}

export function hasFlag(world, flag) {
  return typeof world.flags[flag] === "number";
}

export function isEntityVisible(world, entity) {
  if (entity.visibleWhenFlag && !hasFlag(world, entity.visibleWhenFlag)) {
    return false;
  }
  if (entity.hiddenWhenFlag && hasFlag(world, entity.hiddenWhenFlag)) {
    return false;
  }
  return entity.visual?.type !== "none";
}

export function rectOf(entity) {
  return entity.transform;
}

export function intersects(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function inflate(rect, amount) {
  return {
    x: rect.x - amount,
    y: rect.y - amount,
    width: rect.width + amount * 2,
    height: rect.height + amount * 2,
  };
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
