import { validateR4DreamScript } from "../schema/dream-script-schema.js";
import { normalizePlayerFormDeclaration, validatePlayerFormDeclarations } from "../schema/player-form-contract.js";

const DEFAULT_WORLD = {
  width: 1280,
  height: 540,
  gravity: 1800,
  viewport: { width: 960, height: 540 },
};

const DEFAULT_PLAYER = {
  entityId: "player",
  start: { x: 130, y: 380 },
  speed: 230,
  jumpVelocity: 650,
};
const PLAYER_SIZE = { width: 34, height: 68 };
const GROUND_START_SNAP_TOLERANCE = 28;

export function compileDreamScriptToR4Spec(script) {
  const validation = validateR4DreamScript(script);
  if (validation.errors.length > 0) {
    throw new Error(`R4 dream script validation failed:\n${validation.errors.join("\n")}`);
  }

  const world = { ...DEFAULT_WORLD, ...(script.world || {}) };
  const player = { ...DEFAULT_PLAYER, ...(script.player || {}) };
  const beatsBySpace = groupBeatsBySpace(script.beats || []);
  const playerForm = normalizePlayerFormDeclaration(script.playerForm);
  const playerForms = validatePlayerFormDeclarations(script.playerForms, { label: "playerForms" }).declarations;

  const spec = {
    id: script.id,
    title: script.title,
    width: world.width,
    height: world.height,
    gravity: world.gravity,
    viewport: world.viewport || DEFAULT_WORLD.viewport,
    activeSceneId: script.activeSpaceId || script.spaces[0].id,
    initialMessage: script.initialMessage || "",
    player: {
      entityId: player.entityId,
      start: player.start || DEFAULT_PLAYER.start,
      speed: player.speed || DEFAULT_PLAYER.speed,
      jumpVelocity: player.jumpVelocity || DEFAULT_PLAYER.jumpVelocity,
    },
    scenes: script.spaces.map((space) => compileSpace({ beats: beatsBySpace.get(space.id) || [], player, space, world })),
  };
  if (playerForm) {
    spec.playerForm = playerForm;
  }
  if (playerForms.length > 0) {
    spec.playerForms = playerForms;
  }
  return spec;
}

function compileSpace({ beats, player, space, world }) {
  const ground = compileGround(space, world);
  const entities = [
    compileBackdrop(space, world),
    ground,
    compilePlayer(space, player, ground),
    ...(space.entities || []).map((entity) => compileEntity(entity)),
  ];
  const timelines = beats.map((beat) => compileBeat(beat));

  for (const beat of beats) {
    const entity = entities.find((item) => item.id === beat.triggerId);
    if (!entity) {
      continue;
    }
    const trigger = {
      action: "startTimeline",
      timelineId: beat.id,
      repeatMessage: beat.repeatMessage || "The dream has already answered here.",
    };
    if (beat.requiresBeatId) {
      trigger.requiresFlag = doneFlagOf(beat.requiresBeatId);
    }
    if (beat.requiresFlag) {
      trigger.requiresFlag = beat.requiresFlag;
    }
    if (entity.trigger || entity.triggers) {
      entity.triggers = [...(entity.triggers || [entity.trigger]).filter(Boolean), trigger];
      delete entity.trigger;
    } else {
      entity.trigger = trigger;
    }
  }

  return {
    id: space.id,
    entities,
    timelines,
  };
}

function compileBackdrop(space, world) {
  return {
    id: `__backdrop-${space.id}`,
    kind: "prop",
    transform: { x: 0, y: 0, width: world.width, height: world.height },
    visual: {
      type: "sceneBackdrop",
      sky: "#0b1220",
      ground: "#172033",
      horizon: 0.72,
      ...withoutType(space.backdrop?.visual || {}),
    },
    layer: "background",
  };
}

function compileGround(space, world) {
  const ground = space.ground || {};
  const y = typeof ground.y === "number" ? ground.y : 448;
  const height = typeof ground.height === "number" ? ground.height : world.height - y;
  return {
    id: ground.id || `__ground-${space.id}`,
    kind: "solid",
    transform: { x: 0, y, width: world.width, height },
    visual: {
      type: "waterGround",
      color: "#1f2937",
      highlight: "#94a3b8",
      ...withoutType(ground.visual || {}),
    },
    body: { type: "solid", enabled: true },
    layer: "world",
    depth: -50,
  };
}

function compilePlayer(space, player, ground) {
  const start = normalizePlayerStart(space.playerStart || player.start || DEFAULT_PLAYER.start, ground);
  return {
    id: player.entityId || DEFAULT_PLAYER.entityId,
    kind: "player",
    transform: { x: start.x, y: start.y, width: PLAYER_SIZE.width, height: PLAYER_SIZE.height },
    visual: { type: "player" },
    body: { type: "dynamic", vx: 0, vy: 0, grounded: false },
    layer: "actor",
  };
}

function normalizePlayerStart(start, ground) {
  const groundY = ground?.transform?.y;
  if (typeof groundY !== "number" || typeof start?.y !== "number") {
    return start;
  }

  const bottomDelta = start.y + PLAYER_SIZE.height - groundY;
  if (Math.abs(bottomDelta) > GROUND_START_SNAP_TOLERANCE) {
    return start;
  }

  return {
    ...start,
    y: groundY - PLAYER_SIZE.height,
  };
}

function compileEntity(entity) {
  const compiled = {
    id: entity.id,
    kind: entity.kind || inferKind(entity),
    transform: { ...entity.rect },
    visual: { type: "rect", color: "#ffffff", ...(entity.visual || {}) },
    layer: entity.layer || "world",
  };
  if (typeof entity.depth === "number") {
    compiled.depth = entity.depth;
  }
  if (typeof entity.parallax === "number") {
    compiled.parallax = entity.parallax;
  }
  if (entity.body) {
    compiled.body = {
      type: entity.body.type,
      enabled: entity.body.enabled !== false,
    };
  }
  if (entity.visibleWhenFlag) {
    compiled.visibleWhenFlag = entity.visibleWhenFlag;
  }
  if (entity.hiddenWhenFlag) {
    compiled.hiddenWhenFlag = entity.hiddenWhenFlag;
  }
  if (Array.isArray(entity.reactions)) {
    compiled.reactions = entity.reactions.map((reaction) => ({ ...reaction }));
  }
  return compiled;
}

function compileBeat(beat) {
  const timeline = {
    id: beat.id,
    duration: beat.duration || inferBeatDuration(beat),
    startFlag: beat.startFlag,
    doneFlag: beat.doneFlag || doneFlagOf(beat.id),
    startMessage: beat.startMessage,
    doneMessage: beat.doneMessage,
    tracks: [],
    events: [],
  };

  for (const change of beat.changes || []) {
    addChangeToTimeline(timeline, change);
  }

  timeline.tracks.sort((a, b) => (a.delay || 0) - (b.delay || 0));
  timeline.events.sort((a, b) => a.at - b.at);
  return timeline;
}

function addChangeToTimeline(timeline, change) {
  const at = change.at ?? change.delay ?? 0;
  const duration = change.duration || Math.max(0.001, timeline.duration - at);
  if (change.type === "move") {
    timeline.tracks.push({
      entityId: change.entityId,
      delay: at,
      duration,
      ease: change.ease || "outCubic",
      to: { ...change.to },
    });
  }
  if (change.type === "visual") {
    timeline.tracks.push({
      entityId: change.entityId,
      delay: at,
      duration,
      ease: change.ease || "inOutSine",
      visualTo: { ...change.to },
    });
  }
  if (change.type === "enableBody") {
    timeline.events.push({ type: "enableBody", entityId: change.entityId, at });
  }
  if (change.type === "disableBody") {
    timeline.events.push({ type: "disableBody", entityId: change.entityId, at });
  }
  if (change.type === "setFlag") {
    timeline.events.push({ type: "setFlag", flag: change.flag, at });
  }
  if (change.type === "message") {
    timeline.events.push({ type: "message", message: change.message, at });
  }
  if (change.type === "switchSpace") {
    timeline.events.push({
      type: "switchScene",
      sceneId: change.spaceId,
      message: change.message,
      at,
    });
  }
}

function groupBeatsBySpace(beats) {
  const grouped = new Map();
  for (const beat of beats) {
    const current = grouped.get(beat.spaceId) || [];
    current.push(beat);
    grouped.set(beat.spaceId, current);
  }
  return grouped;
}

function inferKind(entity) {
  if (entity.body?.type === "solid") {
    return "solid";
  }
  if (entity.body?.type === "one_way_platform") {
    return "platform";
  }
  return "prop";
}

function inferBeatDuration(beat) {
  let duration = 1.2;
  for (const change of beat.changes || []) {
    const end = (change.at ?? change.delay ?? 0) + (change.duration || 0);
    duration = Math.max(duration, end);
  }
  return duration;
}

function doneFlagOf(beatId) {
  return `${beatId}_done`;
}

function withoutType(visual) {
  const { type, ...rest } = visual || {};
  return rest;
}
