export const R4_ENTITY_KINDS = ["player", "solid", "platform", "trigger", "prop", "effect", "frame"];
export const R4_LAYERS = ["background", "far", "world", "actor", "effect", "foreground", "ui"];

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

