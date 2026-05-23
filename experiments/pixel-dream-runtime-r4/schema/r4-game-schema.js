export const R4_ENTITY_KINDS = ["player", "solid", "platform", "trigger", "prop", "effect", "frame"];
export const R4_LAYERS = ["background", "far", "world", "actor", "effect", "foreground", "ui"];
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
];
export const R4_SUPPORTED_VISUAL_TYPES = [
  ...R4_LOW_LEVEL_VISUAL_TYPES,
  ...R4_AMBIENT_VISUAL_TYPES,
  ...R4_SEMANTIC_VISUAL_TYPES,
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
