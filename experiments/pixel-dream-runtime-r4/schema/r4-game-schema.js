export const R4_ENTITY_KINDS = ["player", "solid", "platform", "trigger", "prop", "effect", "frame"];
export const R4_LAYERS = ["background", "far", "world", "actor", "effect", "foreground", "ui"];
export const R4_EASINGS = ["linear", "outCubic", "inOutSine"];
export const R4_LOW_LEVEL_VISUAL_TYPES = ["rect", "circle", "line", "none"];
export const R4_AMBIENT_VISUAL_TYPES = [
  "classroomBackground",
  "moteField",
  "staffLines",
  "sceneBackdrop",
  "buildingRow",
  "rainField",
  "particleField",
  "waterSurface",
  "waterGround",
  "lightBeam",
  "roomInterior",
];
export const R4_SEMANTIC_VISUAL_TYPES = [
  "window",
  "framedOpening",
  "walkableSurface",
  "streetLamp",
  "personCluster",
  "player",
  "piano",
  "whiteKey",
  "blackKey",
  "yard",
  "busShelter",
  "busBody",
  "busInterior",
  "umbrellaCanopy",
  "umbrellaCluster",
  "signPost",
  "ticket",
  "hangingBell",
  "rainWindow",
  "photoWall",
  "studioCounter",
  "oldCamera",
  "darkroomDoor",
  "darkroomBackdrop",
  "chemicalTrays",
  "hangingPhotoStrips",
  "developingRope",
  "photoPaper",
  "photoDoor",
  "filmEdges",
];
export const R4_SUPPORTED_VISUAL_TYPES = [
  ...R4_LOW_LEVEL_VISUAL_TYPES,
  ...R4_AMBIENT_VISUAL_TYPES,
  ...R4_SEMANTIC_VISUAL_TYPES,
];

export const R4_AUTHORING_VISUAL_TYPES = [
  "rect",
  "circle",
  "line",
  "none",
  "sceneBackdrop",
  "particleField",
  "waterSurface",
  "waterGround",
  "lightBeam",
  "roomInterior",
  "window",
  "framedOpening",
  "walkableSurface",
  "personCluster",
];

// Renderer-only reference visuals stay available for archived samples, but new
// generated drafts should compose dream-specific objects through extensionSource.
export const R4_RENDERER_ONLY_VISUAL_TYPES = R4_SUPPORTED_VISUAL_TYPES.filter(
  (type) => !R4_AUTHORING_VISUAL_TYPES.includes(type),
);

export const R4_VISUAL_NUMERIC_FIELDS = [
  "alpha",
  "innerAlpha",
  "glowAlpha",
  "openAmount",
  "count",
  "density",
  "driftX",
  "driftY",
  "speed",
  "size",
  "length",
  "slant",
  "strokeWidth",
  "horizon",
  "floorRatio",
  "panels",
  "segments",
  "lensGlow",
  "headTurn",
  "rainLeak",
  "redGlowAlpha",
  "dripAlpha",
  "wet",
  "developAmount",
  "frameDepth",
  "innerSelfAlpha",
  "handEcho",
  "sway",
  "flashAlpha",
  "gazeAmount",
  "headsLowered",
  "wetEdgeAmount",
  "ripple",
  "redGlow",
  "pulledAmount",
  "doorImageAmount",
  "frameThickness",
];

export const R4_SCHEMA_NOTE = {
  goal: "LLM writes a declarative game world, not React Views, CSS layout, or a Phaser project.",
  requiredRuntimePrinciples: [
    "one world coordinate system",
    "one physics/collision system",
    "one game loop/timeline clock",
    "one render graph/layer order",
    "visual/collider/trigger/debug derive from the same entity transform",
  ],
};
