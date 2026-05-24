export const generatedR4Spec = {
  id: "r4-extension-smoke",
  title: "R4 Extension Smoke",
  width: 1180,
  height: 540,
  gravity: 1800,
  viewport: { width: 960, height: 540 },
  activeSceneId: "moon-room",
  initialMessage: "Extension smoke: press E near the window. G shows the shared entity frame.",
  player: {
    entityId: "player",
    start: { x: 150, y: 380 },
    speed: 230,
    jumpVelocity: 650,
  },
  scenes: [
    {
      id: "moon-room",
      entities: [
        {
          id: "room-bg",
          kind: "prop",
          transform: { x: 0, y: 0, width: 1180, height: 540 },
          visual: { type: "rect", color: "#08111f" },
          layer: "background",
        },
        {
          id: "back-wall",
          kind: "prop",
          transform: { x: 0, y: 80, width: 1180, height: 368 },
          visual: { type: "rect", color: "#172033" },
          layer: "far",
        },
        {
          id: "floor",
          kind: "solid",
          transform: { x: 0, y: 448, width: 1180, height: 92 },
          visual: { type: "rect", color: "#101827" },
          body: { type: "solid", enabled: true },
          layer: "world",
        },
        {
          id: "moon-window",
          kind: "trigger",
          transform: { x: 430, y: 132, width: 250, height: 220 },
          visual: { type: "smokeWindowGlyph", openAmount: 0, glowAlpha: 0.18 },
          trigger: {
            action: "startTimeline",
            timelineId: "openMoonWindow",
            repeatMessage: "The window has already opened inside this extension smoke test.",
          },
          layer: "world",
        },
        {
          id: "moon-shadow",
          kind: "effect",
          transform: { x: 690, y: 168, width: 120, height: 112 },
          visual: { type: "moonShadowGlyph", alpha: 0.15, glowAlpha: 0 },
          layer: "effect",
        },
        {
          id: "player",
          kind: "player",
          transform: { x: 150, y: 380, width: 34, height: 68 },
          visual: { type: "player" },
          body: { type: "dynamic", vx: 0, vy: 0, grounded: false },
          layer: "actor",
        },
      ],
      timelines: [
        {
          id: "openMoonWindow",
          duration: 1.45,
          startFlag: "moon_window_opening",
          doneFlag: "moon_window_open_done",
          startMessage: "The generated extension takes over the window drawing.",
          doneMessage: "The runtime moved only spec fields; the dream-specific picture came from extension.js.",
          tracks: [
            {
              entityId: "moon-window",
              duration: 1.2,
              ease: "inOutSine",
              visualTo: { openAmount: 1, glowAlpha: 0.82 },
            },
            {
              entityId: "moon-shadow",
              delay: 0.25,
              duration: 1.05,
              ease: "outCubic",
              to: { x: 610, width: 210 },
            },
            {
              entityId: "moon-shadow",
              delay: 0.25,
              duration: 1.05,
              ease: "inOutSine",
              visualTo: { alpha: 0.66, glowAlpha: 0.5 },
            },
          ],
          events: [
            { type: "setFlag", flag: "moon_light_visible", at: 0.32 },
          ],
        },
      ],
    },
  ],
};

export default generatedR4Spec;
