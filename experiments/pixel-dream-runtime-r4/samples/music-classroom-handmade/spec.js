const WORLD = {
  width: 1440,
  height: 540,
  groundY: 448,
};

const entities = [
  {
    id: "classroom-bg",
    kind: "prop",
    transform: { x: 0, y: 0, width: WORLD.width, height: WORLD.height },
    visual: { type: "classroomBackground" },
    layer: "background",
  },
  {
    id: "ground",
    kind: "solid",
    transform: { x: 0, y: WORLD.groundY, width: WORLD.width, height: WORLD.height - WORLD.groundY },
    visual: { type: "none" },
    body: { type: "solid", enabled: true },
    layer: "world",
  },
  {
    id: "player",
    kind: "player",
    transform: { x: 180, y: WORLD.groundY - 52, width: 28, height: 50 },
    visual: { type: "player" },
    body: { type: "dynamic", vx: 0, vy: 0, grounded: false },
    layer: "actor",
  },
  {
    id: "piano",
    kind: "prop",
    transform: { x: 290, y: 270, width: 360, height: 170 },
    visual: { type: "piano" },
    layer: "world",
  },
  {
    id: "piano-motes",
    kind: "effect",
    transform: { x: 345, y: 318, width: 260, height: 92 },
    visual: { type: "moteField" },
    layer: "effect",
  },
  {
    id: "staff-lines",
    kind: "effect",
    transform: { x: 515, y: 155, width: 420, height: 70 },
    visual: { type: "staffLines" },
    layer: "effect",
  },
  {
    id: "piano-trigger",
    kind: "trigger",
    transform: { x: 320, y: 316, width: 330, height: 104 },
    visual: { type: "none" },
    trigger: {
      action: "startTimeline",
      timelineId: "keyStairRaise",
      repeatMessage: "The white keys have already become the walkable path.",
    },
    layer: "world",
  },
  {
    id: "window-trigger",
    kind: "trigger",
    transform: { x: 900, y: 230, width: 180, height: 150 },
    visual: { type: "none" },
    trigger: {
      action: "startTimeline",
      timelineId: "windowRise",
      requiresTimelineDone: "keyStairRaise",
      repeatMessage: "The playground outside has already lifted into view.",
    },
    layer: "world",
  },
];

const keyOrigin = { x: 348, y: 362, width: 250, height: 24 };
const keyCount = 12;
const keyWidth = keyOrigin.width / keyCount;
for (let i = 0; i < keyCount; i += 1) {
  entities.push({
    id: `white-key-${i}`,
    kind: "platform",
    transform: { x: keyOrigin.x + i * keyWidth, y: keyOrigin.y, width: keyWidth - 2, height: keyOrigin.height },
    visual: { type: "whiteKey", color: "#f0ead8", sideColor: "#bdb39f" },
    body: { type: "one_way_platform", enabled: false },
    layer: "world",
  });
}

for (const index of [0, 1, 3, 4, 5, 7, 8, 10, 11]) {
  entities.push({
    id: `black-key-${index}`,
    kind: "prop",
    transform: { x: keyOrigin.x + index * keyWidth + keyWidth * 0.62, y: keyOrigin.y, width: keyWidth * 0.42, height: 15 },
    visual: { type: "blackKey", color: "#17181c" },
    layer: "foreground",
  });
}

for (let i = 0; i < 3; i += 1) {
  const x = 1040 + i * 95;
  const y = 72;
  entities.push({
    id: `window-${i}`,
    kind: "frame",
    transform: { x, y, width: 70, height: 165 },
    visual: { type: "window" },
    layer: "world",
  });
  entities.push({
    id: `yard-${i}`,
    kind: "prop",
    transform: { x: x + 8, y, width: 54, height: 165 },
    visual: { type: "yard" },
    layer: "far",
  });
}

const stairData = [
  { x: 508, y: 405, width: 48 },
  { x: 553, y: 391, width: 52 },
  { x: 601, y: 376, width: 52 },
  { x: 649, y: 361, width: 52 },
  { x: 697, y: 346, width: 52 },
  { x: 745, y: 331, width: 52 },
  { x: 793, y: 316, width: 52 },
  { x: 841, y: 301, width: 52 },
  { x: 889, y: 286, width: 56 },
  { x: 939, y: 272, width: 72 },
];

const keyTracks = stairData.map((step, index) => ({
  entityId: `white-key-${index}`,
  delay: index * 0.095,
  duration: 0.76,
  ease: "outCubic",
  to: { x: step.x, y: step.y, width: step.width, height: 11 },
}));

const keyEvents = stairData.map((step, index) => ({
  type: "enableBody",
  entityId: `white-key-${index}`,
  at: index * 0.095 + 0.76,
}));

const yardTracks = [0, 1, 2].map((index) => ({
  entityId: `yard-${index}`,
  delay: index * 0.08,
  duration: 1.4,
  ease: "inOutSine",
  to: { y: 72 - (45 + index * 8) },
}));

export const musicClassroomSpec = {
  id: "r4-music-classroom-runtime-lab",
  title: "R4 Music Classroom Runtime Lab",
  width: WORLD.width,
  height: WORLD.height,
  gravity: 1800,
  viewport: { width: 960, height: 540 },
  activeSceneId: "music-classroom",
  initialMessage: "Approach the piano and press E. The visible white keys become the one-way platforms.",
  player: {
    entityId: "player",
    start: { x: 180, y: WORLD.groundY - 52 },
    speed: 230,
    jumpVelocity: 650,
  },
  scenes: [
    {
      id: "music-classroom",
      entities,
      timelines: [
        {
          id: "keyStairRaise",
          duration: 1.75,
          startFlag: "key_stair_started",
          doneFlag: "key_stair_done",
          startMessage: "Runtime timeline started: white-key entities move, and their own colliders enable when aligned.",
          doneMessage: "The keys are now one-way platforms. Jump from below or stand on them, then press down to drop.",
          tracks: keyTracks,
          events: keyEvents,
        },
        {
          id: "windowRise",
          duration: 1.7,
          startFlag: "window_rise_started",
          doneFlag: "window_rise_done",
          startMessage: "The window stage moves through the same R4 timeline clock.",
          doneMessage: "The window world has lifted. This lab now proves entity, collider, trigger, timeline, and layer basics.",
          tracks: yardTracks,
          events: [],
        },
      ],
    },
  ],
};

