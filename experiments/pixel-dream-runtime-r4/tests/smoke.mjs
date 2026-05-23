import assert from "node:assert/strict";
import { updatePhysics } from "../runtime/physics.js";
import { startTimeline, updateTimelines } from "../runtime/timeline.js";
import { createWorld, getEntity } from "../runtime/world.js";
import { validateR4Spec } from "../schema/validate-r4.js";
import { listSamples } from "../samples/index.js";
import { musicClassroomSpec } from "../samples/music-classroom-handmade/spec.js";
import { nightBusWindowOnePassReferenceSpec } from "../samples/night-bus-window-one-pass-reference/spec.js";
import { protocolSmokeSpec } from "../samples/protocol-smoke/spec.js";
import { rainBusExpressionReferenceSpec } from "../samples/rain-bus-expression-reference/spec.js";

const validation = validateR4Spec(musicClassroomSpec);
assert.deepEqual(validation.errors, [], "R4 spec must validate");

const sampleRecords = listSamples();
const sampleKeys = new Set();
for (const record of sampleRecords) {
  assert.ok(record.key, "R4 sample record must have key");
  assert.ok(record.label, `${record.key} must have label`);
  assert.ok(record.stage, `${record.key} must have stage`);
  assert.ok(record.source, `${record.key} must have source`);
  assert.ok(record.role, `${record.key} must have role`);
  assert.ok(record.spec, `${record.key} must have spec`);
  assert.equal(sampleKeys.has(record.key), false, `duplicate R4 sample key: ${record.key}`);
  sampleKeys.add(record.key);
  const sampleValidation = validateR4Spec(record.spec);
  assert.deepEqual(sampleValidation.errors, [], `${record.key} must not have validation errors`);
}

const expressionReferenceValidation = validateR4Spec(
  sampleRecords.find((record) => record.key === "rain-bus-expression-reference").spec,
);
assert.equal(
  expressionReferenceValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  false,
  "R4 expression reference should not be diagnosed as visually thin",
);

const onePassReferenceValidation = validateR4Spec(
  sampleRecords.find((record) => record.key === "night-bus-window-one-pass-reference").spec,
);
assert.equal(
  onePassReferenceValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  false,
  "R4 one-pass expression reference should not be diagnosed as visually thin",
);

const failedRoundValidation = validateR4Spec(
  sampleRecords.find((record) => record.key === "r4q1-rain-bus-umbrella-platform").spec,
);
assert.ok(
  failedRoundValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  "R4Q1 failed diagnostic should expose low-level visual thinness",
);
assert.ok(
  failedRoundValidation.warnings.some((warning) => warning.includes("no trigger/timeline closure")),
  "R4Q1 failed diagnostic should expose empty switched-to scene closure",
);

const unsupportedVisualSpec = structuredClone(protocolSmokeSpec);
unsupportedVisualSpec.scenes[0].entities.find((entity) => entity.id === "panel").visual.type = "dreamOnlyUnsupportedVisual";
const unsupportedVisualValidation = validateR4Spec(unsupportedVisualSpec);
assert.ok(
  unsupportedVisualValidation.warnings.some((warning) => warning.includes("unsupported visual type")),
  "validator must warn when the spec uses a visual type the backend cannot draw",
);

const weakWalkableVisualSpec = structuredClone(musicClassroomSpec);
weakWalkableVisualSpec.scenes[0].entities.find((entity) => entity.id === "white-key-0").visual.type = "rect";
const weakWalkableVisualValidation = validateR4Spec(weakWalkableVisualSpec);
assert.ok(
  weakWalkableVisualValidation.warnings.some((warning) => warning.includes("walkable body but weak visible surface")),
  "validator must warn when a non-ground walkable body is only a low-level visual block",
);

const separatedColliderSpec = structuredClone(musicClassroomSpec);
separatedColliderSpec.scenes[0].entities.find((entity) => entity.id === "white-key-0").body.x = 123;
const separatedColliderValidation = validateR4Spec(separatedColliderSpec);
assert.ok(
  separatedColliderValidation.errors.some((error) => error.includes("body.x is not allowed")),
  "validator must reject body-local geometry because collider derives from entity transform",
);

const missingTimelineSpec = structuredClone(protocolSmokeSpec);
missingTimelineSpec.scenes[0].entities.find((entity) => entity.id === "panel").trigger.timelineId = "missingTimeline";
const missingTimelineValidation = validateR4Spec(missingTimelineSpec);
assert.ok(
  missingTimelineValidation.errors.some((error) => error.includes("trigger.timelineId points to missing timeline")),
  "validator must reject trigger timeline references that cannot start",
);

const missingScenePlayerSpec = structuredClone(protocolSmokeSpec);
missingScenePlayerSpec.scenes[0].entities = missingScenePlayerSpec.scenes[0].entities.filter(
  (entity) => entity.id !== "player",
);
const missingScenePlayerValidation = validateR4Spec(missingScenePlayerSpec);
assert.ok(
  missingScenePlayerValidation.errors.some((error) => error.includes("must include player entity")),
  "validator must reject scenes that do not include the runtime player entity",
);

const duplicateTimelineSpec = structuredClone(protocolSmokeSpec);
duplicateTimelineSpec.scenes[0].timelines.push(structuredClone(duplicateTimelineSpec.scenes[0].timelines[0]));
const duplicateTimelineValidation = validateR4Spec(duplicateTimelineSpec);
assert.ok(
  duplicateTimelineValidation.errors.some((error) => error.includes("duplicate timeline id")),
  "validator must reject duplicate timeline ids",
);

const invalidEventSpec = structuredClone(protocolSmokeSpec);
invalidEventSpec.scenes[0].timelines[0].events.push({ type: "enableBody", at: 0.2 });
const invalidEventValidation = validateR4Spec(invalidEventSpec);
assert.ok(
  invalidEventValidation.errors.some((error) => error.includes("event enableBody requires entityId")),
  "validator must reject runtime events that cannot resolve an entity",
);

const invalidTrackFieldSpec = structuredClone(musicClassroomSpec);
invalidTrackFieldSpec.scenes[0].timelines[0].tracks[0].to.alpha = 1;
invalidTrackFieldSpec.scenes[0].timelines[0].tracks[1].visualTo = { x: 10 };
const invalidTrackFieldValidation = validateR4Spec(invalidTrackFieldSpec);
assert.ok(
  invalidTrackFieldValidation.errors.some((error) => error.includes(".to.alpha is not a supported transform track field")),
  "validator must reject visual fields inside transform track.to",
);
assert.ok(
  invalidTrackFieldValidation.errors.some((error) => error.includes(".visualTo.x is not a supported visual track field")),
  "validator must reject transform fields inside visual track.visualTo",
);

const sceneSwitchSpec = structuredClone(protocolSmokeSpec);
const targetScene = structuredClone(sceneSwitchSpec.scenes[0]);
targetScene.id = "warm-room";
targetScene.entities.find((entity) => entity.id === "room-bg").visual.color = "#1f1a10";
targetScene.entities.find((entity) => entity.id === "player").transform.x = 150;
targetScene.entities.find((entity) => entity.id === "player").transform.y = 396;
sceneSwitchSpec.scenes.push(targetScene);
sceneSwitchSpec.scenes[0].timelines[0].events.push({
  type: "switchScene",
  sceneId: "warm-room",
  message: "The elevator opens into another room.",
  at: 1.34,
});
const sceneSwitchValidation = validateR4Spec(sceneSwitchSpec);
assert.deepEqual(sceneSwitchValidation.errors, [], "validator must allow switchScene events that point to real scenes");

const world = createWorld(musicClassroomSpec);
const key0 = getEntity(world, "white-key-0");
assert.equal(key0.visual.type, "whiteKey", "white key must carry its own visual");
assert.equal(key0.body.type, "one_way_platform", "white key must carry its own platform body");
assert.equal(key0.body.enabled, false, "key platform body starts disabled");

assert.equal(startTimeline(world, "keyStairRaise"), true, "key stair timeline starts");
for (let i = 0; i < 140; i += 1) {
  world.time += 1 / 60;
  updateTimelines(world);
}

assert.equal(world.completedTimelines.has("keyStairRaise"), true, "key stair timeline completes");
assert.equal(key0.body.enabled, true, "key collider enables after visual alignment");
assert.ok(Math.abs(key0.transform.x - 508) < 0.001, "key visual x reaches stair target");
assert.ok(Math.abs(key0.transform.y - 405) < 0.001, "key visual y reaches stair target");

const player = getEntity(world, "player");
player.transform.x = key0.transform.x + 8;
player.transform.y = key0.transform.y - 96;
player.body.vx = 0;
player.body.vy = 0;
player.body.grounded = false;
world.input = { left: false, right: false, jump: false, down: false, justDown: false };

for (let i = 0; i < 80; i += 1) {
  world.time += 1 / 60;
  updatePhysics(world, 1 / 60);
}

assert.equal(player.body.grounded, true, "player lands on key platform");
assert.equal(player.body.groundedOnOneWay, true, "player stands on one-way key platform");
assert.ok(Math.abs(player.transform.y - (key0.transform.y - player.transform.height)) < 0.001, "player top aligns to key collider top");

world.input = { left: false, right: false, jump: false, down: true, justDown: true };
world.time += 1 / 60;
updatePhysics(world, 1 / 60);
assert.ok(world.dropThroughUntil > world.time, "drop-through window opens");
assert.equal(player.body.grounded, false, "player leaves one-way platform after drop input");

console.log("R4 runtime smoke test passed.");

const protocolValidation = validateR4Spec(protocolSmokeSpec);
assert.deepEqual(protocolValidation.errors, [], "R4 protocol smoke spec must validate");
const protocolWorld = createWorld(protocolSmokeSpec);
assert.equal(startTimeline(protocolWorld, "openDoors"), true, "protocol smoke door timeline starts");
for (let i = 0; i < 90; i += 1) {
  protocolWorld.time += 1 / 60;
  updateTimelines(protocolWorld);
}
assert.equal(protocolWorld.completedTimelines.has("openDoors"), true, "protocol smoke door timeline completes");
assert.equal(protocolWorld.flags.warm_light_visible >= 0, true, "protocol smoke declarative timeline can set flags");
assert.ok(getEntity(protocolWorld, "left-door").transform.x < 438, "left door moved by declarative timeline");
assert.ok(getEntity(protocolWorld, "right-door").transform.x > 595, "right door moved by declarative timeline");

const sceneSwitchWorld = createWorld(sceneSwitchSpec);
assert.equal(startTimeline(sceneSwitchWorld, "openDoors"), true, "scene switch timeline starts");
for (let i = 0; i < 90; i += 1) {
  sceneSwitchWorld.time += 1 / 60;
  updateTimelines(sceneSwitchWorld);
}
assert.equal(sceneSwitchWorld.scene.id, "warm-room", "switchScene event changes the active scene");
assert.equal(getEntity(sceneSwitchWorld, "player").transform.x, 150, "switchScene loads target scene entities");

console.log("R4 authoring protocol smoke test passed.");

const rainBusWorld = createWorld(rainBusExpressionReferenceSpec);
assert.equal(startTimeline(rainBusWorld, "busArrives"), true, "rain bus arrival timeline starts");
for (let i = 0; i < 140; i += 1) {
  rainBusWorld.time += 1 / 60;
  updateTimelines(rainBusWorld);
}
const boardingStep = getEntity(rainBusWorld, "bus-boarding-step");
assert.ok(Math.abs(boardingStep.transform.x - 934) < 0.001, "visible boarding step moves with arriving bus");
assert.equal(boardingStep.body.enabled, true, "visible boarding step collider enables after arrival");
assert.equal(
  getEntity(rainBusWorld, "bus-door-trigger").visual.type,
  "framedOpening",
  "bus door interaction remains attached to a visible framed opening",
);

assert.equal(startTimeline(rainBusWorld, "boardBus"), true, "visible bus door starts boarding transition");
for (let i = 0; i < 65; i += 1) {
  rainBusWorld.time += 1 / 60;
  updateTimelines(rainBusWorld);
}
assert.equal(rainBusWorld.scene.id, "bus-interior", "boarding transition switches into bus interior");
assert.equal(
  getEntity(rainBusWorld, "cabin-window").visual.type,
  "framedOpening",
  "bus interior window is represented as a framed spatial opening",
);

assert.equal(startTimeline(rainBusWorld, "ticketOpensPlatform"), true, "wet ticket transition starts in bus interior");
for (let i = 0; i < 110; i += 1) {
  rainBusWorld.time += 1 / 60;
  updateTimelines(rainBusWorld);
}
assert.equal(rainBusWorld.scene.id, "umbrella-platform", "wet ticket transition reaches umbrella platform");
assert.equal(startTimeline(rainBusWorld, "bellGlow"), true, "umbrella platform retains a visible final response");

console.log("R4 expression reference flow smoke test passed.");

const onePassWorld = createWorld(nightBusWindowOnePassReferenceSpec);
assert.equal(startTimeline(onePassWorld, "summonRouteBus"), true, "one-pass route map starts bus arrival");
for (let i = 0; i < 140; i += 1) {
  onePassWorld.time += 1 / 60;
  updateTimelines(onePassWorld);
}
const onePassStep = getEntity(onePassWorld, "terminal-bus-step");
assert.ok(Math.abs(onePassStep.transform.x - 962) < 0.001, "one-pass visible bus step arrives with the bus");
assert.equal(onePassStep.body.enabled, true, "one-pass visible bus step collider enables after arrival");

assert.equal(startTimeline(onePassWorld, "enterBusCabin"), true, "one-pass visible bus door starts cabin transition");
for (let i = 0; i < 60; i += 1) {
  onePassWorld.time += 1 / 60;
  updateTimelines(onePassWorld);
}
assert.equal(onePassWorld.scene.id, "bus-window", "one-pass route enters the bus window scene");
assert.equal(
  getEntity(onePassWorld, "cabin-window-frame").visual.type,
  "framedOpening",
  "one-pass bus window remains a framed spatial opening",
);

assert.equal(startTimeline(onePassWorld, "raiseSeaWindow"), true, "one-pass window starts sea-rise sequence");
for (let i = 0; i < 110; i += 1) {
  onePassWorld.time += 1 / 60;
  updateTimelines(onePassWorld);
}
assert.equal(startTimeline(onePassWorld, "leaveAtUmbrellas"), true, "one-pass rear exit starts umbrella transition");
for (let i = 0; i < 60; i += 1) {
  onePassWorld.time += 1 / 60;
  updateTimelines(onePassWorld);
}
assert.equal(onePassWorld.scene.id, "umbrella-terminal", "one-pass route reaches the umbrella terminal");
assert.equal(startTimeline(onePassWorld, "ringStillBell"), true, "one-pass umbrella terminal retains a final visible response");

console.log("R4 one-pass expression reference flow smoke test passed.");
