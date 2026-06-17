import assert from "node:assert/strict";
import { updateVisualReactions } from "../capabilities/visual-reactions.js";
import { cameraParallaxOf, screenRectOf } from "../runtime/camera.js";
import { initializeDreamInsights, getActiveDreamInsightTexts, updateDreamInsights } from "../runtime/insights.js";
import { handleInteract } from "../runtime/loop.js";
import { updatePhysics } from "../runtime/physics.js";
import { initializePlayerFormState, updatePlayerFormState } from "../runtime/player-form-state.js";
import { buildRenderGraph } from "../runtime/render-graph.js";
import { startTimeline, updateTimelines } from "../runtime/timeline.js";
import { createWorld, getEntity, switchScene } from "../runtime/world.js";
import { compileDreamScriptToR4Spec } from "../compiler/compile-dream-script-to-r4.js";
import { generatedR4Spec as archivedRainBusUmbrellaPlatformSpec } from "../generated/r4q1-rain-bus-umbrella-platform-retry1/spec.js";
import { validateR4DreamScript } from "../schema/dream-script-schema.js";
import {
  PLAYER_FORM_CONTRACT_FORM_IDS,
  PLAYER_FORM_CONTRACT_MOVEMENT_PROFILE_IDS,
  PLAYER_FORM_SCHEMA_VERSION,
  getMovementProfileCapabilityEnvelope,
  validatePlayerFormDeclaration,
  validatePlayerFormDeclarations,
} from "../schema/player-form-contract.js";
import { validateDreamInsights } from "../schema/dream-insights-schema.js";
import { validateR4Spec } from "../schema/validate-r4.js";
import { listPlayerFormOptions, loadPlayerFormDefinition, resolvePlayerFormId } from "../runtime/player-form-host.js";
import {
  listPlayerMovementProfileOptions,
  resolvePlayerMovementProfileId,
} from "../runtime/player-movement-profile-host.js";
import { listAllSamples, listSamples } from "../samples/index.js";
import { dreamScriptCompilerSmoke } from "../samples/dream-script-compiler-smoke/dream-script.js";
import { dreamScriptCompilerSmokeSpec } from "../samples/dream-script-compiler-smoke/spec.js";
import { midnightPhotoStudioReferenceDreamScript } from "../samples/midnight-photo-studio-reference/dream-script.js";
import { midnightPhotoStudioReferenceSpec } from "../samples/midnight-photo-studio-reference/spec.js";
import { musicClassroomSpec } from "../samples/music-classroom-handmade/spec.js";
import { nightBusSeaWindowHybridDreamScript } from "../samples/night-bus-sea-window-hybrid-reference/dream-script.js";
import { nightBusWindowOnePassReferenceSpec } from "../samples/night-bus-window-one-pass-reference/spec.js";
import { protocolSmokeSpec } from "../samples/protocol-smoke/spec.js";
import { rainBusExpressionReferenceSpec } from "../samples/rain-bus-expression-reference/spec.js";

const validation = validateR4Spec(musicClassroomSpec);
assert.deepEqual(validation.errors, [], "R4 spec must validate");

const sampleRecords = listSamples();
const allSampleRecords = listAllSamples();
for (const record of allSampleRecords) {
  const registeredValidation = validateR4Spec(record.spec);
  assert.deepEqual(registeredValidation.errors, [], `${record.key} registered R4 sample must not have validation errors`);
}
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

  const sampleWorld = createWorld(record.spec);
  for (let frame = 0; frame < 20; frame += 1) {
    sampleWorld.input = { left: false, right: false, jump: false, down: false, justDown: false };
    sampleWorld.time += 1 / 60;
    updatePhysics(sampleWorld, 1 / 60);
  }
  const samplePlayer = getEntity(sampleWorld, record.spec.player.entityId);
  assert.equal(samplePlayer.body.grounded, true, `${record.key} player must settle on the active scene ground`);
}

const expressionReferenceValidation = validateR4Spec(
  allSampleRecords.find((record) => record.key === "rain-bus-expression-reference").spec,
);
assert.equal(
  expressionReferenceValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  false,
  "R4 expression reference should not be diagnosed as visually thin",
);

const onePassReferenceValidation = validateR4Spec(
  allSampleRecords.find((record) => record.key === "night-bus-window-one-pass-reference").spec,
);
assert.equal(
  onePassReferenceValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  false,
  "R4 one-pass expression reference should not be diagnosed as visually thin",
);

const dreamScriptValidation = validateR4DreamScript(dreamScriptCompilerSmoke);
assert.deepEqual(dreamScriptValidation.errors, [], "R4 dream script compiler smoke script must validate");
assert.equal(
  dreamScriptValidation.warnings.some((warning) => warning.includes("openWindow trigger high-window sits above ordinary standing reach")),
  false,
  "Dream Script validation should allow high targets after a required beat creates a walkable source-object approach",
);
const compiledFromScript = compileDreamScriptToR4Spec(dreamScriptCompilerSmoke);
assert.deepEqual(compiledFromScript, dreamScriptCompilerSmokeSpec, "Dream Script compiler output must be deterministic");
const dreamScriptSpecValidation = validateR4Spec(dreamScriptCompilerSmokeSpec);
assert.deepEqual(dreamScriptSpecValidation.errors, [], "compiled Dream Script R4 spec must validate");
assert.equal(
  dreamScriptSpecValidation.warnings.some((warning) => warning.includes("likely visually thin")),
  false,
  "compiled Dream Script sample should not be diagnosed as visually thin",
);

const repeatedTriggerDreamScript = {
  id: "repeated-trigger-smoke",
  title: "Repeated Trigger Smoke",
  world: { width: 960, height: 540, gravity: 1800, viewport: { width: 960, height: 540 } },
  player: { entityId: "player", start: { x: 120, y: 380 }, speed: 230, jumpVelocity: 650 },
  spaces: [
    {
      id: "room",
      playerStart: { x: 120, y: 380 },
      ground: { y: 448, height: 92 },
      entities: [
        {
          id: "bell",
          rect: { x: 164, y: 322, width: 42, height: 82 },
          visual: { type: "rect", color: "#f59e0b" },
          layer: "world",
        },
      ],
    },
  ],
  beats: [
    {
      id: "ring-once",
      spaceId: "room",
      triggerId: "bell",
      duration: 0.2,
      changes: [{ type: "setFlag", flag: "ring_once", at: 0 }],
    },
    {
      id: "ring-twice",
      spaceId: "room",
      triggerId: "bell",
      requiresBeatId: "ring-once",
      duration: 0.2,
      changes: [{ type: "setFlag", flag: "ring_twice", at: 0 }],
    },
  ],
};
const repeatedTriggerSpec = compileDreamScriptToR4Spec(repeatedTriggerDreamScript);
const repeatedTriggerBell = repeatedTriggerSpec.scenes[0].entities.find((entity) => entity.id === "bell");
assert.equal(repeatedTriggerBell.triggers.length, 2, "compiler preserves repeated dream-object triggers as an ordered trigger list");
assert.deepEqual(validateR4Spec(repeatedTriggerSpec).errors, [], "validator accepts ordered trigger lists");
const repeatedTriggerWorld = createWorld(repeatedTriggerSpec);
repeatedTriggerWorld.input = { justInteract: true };
handleInteract(repeatedTriggerWorld);
assert.equal(repeatedTriggerWorld.activeTimelines.has("ring-once"), true, "first interaction starts the first available trigger");
for (let i = 0; i < 20; i += 1) {
  repeatedTriggerWorld.time += 1 / 60;
  updateTimelines(repeatedTriggerWorld);
}
handleInteract(repeatedTriggerWorld);
assert.equal(repeatedTriggerWorld.activeTimelines.has("ring-twice"), true, "second interaction advances to the next trigger on the same object");

const lowTargetAfterApproachDreamScript = structuredClone(dreamScriptCompilerSmoke);
const loweredHighWindow = lowTargetAfterApproachDreamScript.spaces[0].entities.find((entity) => entity.id === "high-window");
loweredHighWindow.rect.y = 292;
const lowTargetValidation = validateR4DreamScript(lowTargetAfterApproachDreamScript);
assert.equal(lowTargetValidation.errors.length, 0, "lowered dependent target still validates structurally");
assert.equal(
  lowTargetValidation.warnings.some((warning) => warning.includes("already reachable from ordinary standing height")),
  true,
  "Dream Script validation should warn when a target is reachable without the source-grown approach it depends on",
);

const overlappingTriggerSpec = {
  id: "overlapping-trigger-smoke",
  width: 400,
  height: 240,
  gravity: 0,
  viewport: { width: 400, height: 240 },
  player: { entityId: "player", start: { x: 100, y: 100 } },
  scenes: [
    {
      id: "room",
      entities: [
        {
          id: "player",
          kind: "player",
          layer: "actor",
          transform: { x: 100, y: 100, width: 24, height: 36 },
          visual: { type: "player" },
        },
        {
          id: "large-source-object",
          kind: "prop",
          layer: "world",
          transform: { x: 80, y: 70, width: 180, height: 120 },
          visual: { type: "rect" },
          trigger: { action: "startTimeline", timelineId: "large-source" },
        },
        {
          id: "small-specific-object",
          kind: "prop",
          layer: "world",
          transform: { x: 108, y: 96, width: 20, height: 20 },
          visual: { type: "rect" },
          trigger: { action: "startTimeline", timelineId: "small-specific" },
        },
      ],
      timelines: [
        { id: "large-source", duration: 1, startMessage: "large" },
        { id: "small-specific", duration: 1, startMessage: "small" },
      ],
    },
  ],
};
const overlappingTriggerWorld = createWorld(overlappingTriggerSpec);
handleInteract(overlappingTriggerWorld);
assert.equal(
  overlappingTriggerWorld.activeTimelines.has("small-specific"),
  true,
  "overlapping interaction should prefer the smaller specific visible object over a broad container",
);

const blockedSpecificTriggerWorld = createWorld(overlappingTriggerSpec);
blockedSpecificTriggerWorld.completedTimelines.add("large-source");
getEntity(blockedSpecificTriggerWorld, "small-specific-object").trigger.requiresFlag = "small_object_ready";
handleInteract(blockedSpecificTriggerWorld);
assert.equal(
  blockedSpecificTriggerWorld.activeTimelines.size,
  0,
  "blocked specific interaction should not fall through to a completed broad container",
);
assert.equal(
  blockedSpecificTriggerWorld.message,
  "Waiting for small_object_ready.",
  "blocked specific interaction should explain the missing prerequisite",
);

const playerSameDepthRenderSpec = {
  id: "player-same-depth-render-smoke",
  width: 400,
  height: 240,
  gravity: 0,
  viewport: { width: 400, height: 240 },
  player: { entityId: "player", start: { x: 100, y: 100 } },
  scenes: [
    {
      id: "room",
      entities: [
        {
          id: "player",
          kind: "player",
          layer: "actor",
          transform: { x: 100, y: 100, width: 24, height: 36 },
          visual: { type: "player" },
        },
        {
          id: "same-depth-actor-prop",
          kind: "prop",
          layer: "actor",
          transform: { x: 90, y: 92, width: 80, height: 48 },
          visual: { type: "rect" },
        },
      ],
    },
  ],
};
const sameDepthActorOrder = buildRenderGraph(createWorld(playerSameDepthRenderSpec))
  .filter((node) => node.entity.layer === "actor")
  .map((node) => node.id);
assert.deepEqual(
  sameDepthActorOrder,
  ["same-depth-actor-prop", "player"],
  "same-depth actor props should not accidentally cover the player just because they were authored later",
);
const explicitDepthActorSpec = structuredClone(playerSameDepthRenderSpec);
explicitDepthActorSpec.scenes[0].entities.find((entity) => entity.id === "same-depth-actor-prop").depth = 10;
const explicitDepthActorOrder = buildRenderGraph(createWorld(explicitDepthActorSpec))
  .filter((node) => node.entity.layer === "actor")
  .map((node) => node.id);
assert.deepEqual(
  explicitDepthActorOrder,
  ["player", "same-depth-actor-prop"],
  "explicit actor depth can still place a deliberate prop in front of the player",
);

const customVisualFieldDreamScript = structuredClone(repeatedTriggerDreamScript);
customVisualFieldDreamScript.beats[0].changes = [
  {
    type: "visual",
    entityId: "bell",
    to: { alpha: 1, petalOpen: 0.75, dreamSpecificGlow: 0.4 },
    delay: 0,
    duration: 0.2,
  },
];
const customVisualFieldValidation = validateR4DreamScript(customVisualFieldDreamScript);
assert.deepEqual(
  customVisualFieldValidation.errors,
  [],
  "Dream Script allows finite dream-specific numeric visual fields for extension drawers",
);
const customVisualFieldSpecValidation = validateR4Spec(compileDreamScriptToR4Spec(customVisualFieldDreamScript));
assert.deepEqual(
  customVisualFieldSpecValidation.errors,
  [],
  "R4 spec validator allows finite dream-specific visualTo fields",
);

assert.deepEqual(
  listPlayerFormOptions().map((form) => form.id).sort(),
  [...PLAYER_FORM_CONTRACT_FORM_IDS].sort(),
  "playerForm contract ids must stay aligned with runtime form ids",
);
assert.deepEqual(
  listPlayerMovementProfileOptions().map((profile) => profile.id).sort(),
  [...PLAYER_FORM_CONTRACT_MOVEMENT_PROFILE_IDS].sort(),
  "movementProfile contract ids must stay aligned with runtime movement profile ids",
);
assert.equal(
  getMovementProfileCapabilityEnvelope("swim-zone").swim,
  true,
  "swim-zone capability envelope should describe water movement",
);

const playerFormDreamScript = structuredClone(repeatedTriggerDreamScript);
playerFormDreamScript.playerForm = {
  schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
  source: "dream-forced",
  scope: { type: "global" },
  formId: "fish-small",
  movementProfileId: "swim-zone",
  fallbackFormId: "human-default",
};
const playerFormDreamValidation = validateR4DreamScript(playerFormDreamScript);
assert.deepEqual(playerFormDreamValidation.errors, [], "valid global playerForm declaration must validate");
const playerFormSpec = compileDreamScriptToR4Spec(playerFormDreamScript);
assert.deepEqual(
  playerFormSpec.playerForm,
  playerFormDreamScript.playerForm,
  "compiler copies normalized playerForm declaration to the R4 spec",
);
assert.deepEqual(validateR4Spec(playerFormSpec).errors, [], "R4 spec validator accepts normalized playerForm");

const forcedPreviewParams = new URLSearchParams("playerFormId=cat-small&movementProfileId=platform-light");
const forcedFormId = resolvePlayerFormId(forcedPreviewParams, playerFormSpec.playerForm);
assert.equal(forcedFormId, "fish-small", "dream-forced playerForm overrides URL preview form");
assert.equal(
  resolvePlayerMovementProfileId(forcedPreviewParams, loadPlayerFormDefinition(forcedFormId), playerFormSpec.playerForm),
  "swim-zone",
  "dream-forced movementProfile overrides URL preview movement",
);

const invalidPlayerFormValidation = validatePlayerFormDeclaration({
  schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
  source: "dream-forced",
  scope: { type: "global" },
  formId: "bird-large",
  movementProfileId: "platform-default",
});
assert.ok(
  invalidPlayerFormValidation.errors.some((error) => error.includes("formId must be one of")),
  "playerForm contract rejects unknown form ids",
);

const legacyDraftShapeValidation = validatePlayerFormDeclaration({
  schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
  source: "dream-forced",
  scope: { type: "global" },
  id: "dream-shadow-flat",
  bodyFamily: "shadow-flat",
  movementProfile: "float-dream",
});
assert.deepEqual(legacyDraftShapeValidation.errors, [], "contract can recover formId from older bodyFamily drafts");
assert.equal(legacyDraftShapeValidation.declaration.formId, "shadow-flat");

const invalidMovementDreamScript = structuredClone(playerFormDreamScript);
invalidMovementDreamScript.playerForm.movementProfileId = "hover-free";
assert.ok(
  validateR4DreamScript(invalidMovementDreamScript).errors.some((error) =>
    error.includes("movementProfileId must be one of"),
  ),
  "Dream Script validator rejects unknown movementProfile ids",
);

const scopedPlayerFormsValidation = validatePlayerFormDeclarations(
  [
    {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source: "dream-forced",
      scope: { type: "scene", sceneId: "underwater-room" },
      formId: "fish-small",
      movementProfileId: "swim-zone",
      fallbackFormId: "human-default",
    },
    {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source: "dream-forced",
      scope: { type: "flag", flag: "became_cat" },
      formId: "cat-small",
      movementProfileId: "platform-light",
      fallbackFormId: "human-default",
    },
    {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source: "dream-forced",
      scope: { type: "beat", timelineId: "openDoors" },
      formId: "shadow-flat",
      movementProfileId: "float-dream",
      fallbackFormId: "human-default",
    },
    {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source: "dream-forced",
      scope: { type: "temporary", flag: "brief_paper", duration: 0.5 },
      formId: "paper-thin",
      movementProfileId: "float-dream",
      fallbackFormId: "human-default",
    },
  ],
  { label: "spec.playerForms" },
);
assert.deepEqual(scopedPlayerFormsValidation.errors, [], "scoped playerForms declarations must validate");

const invalidScopedPlayerFormsValidation = validatePlayerFormDeclarations(
  [
    {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source: "dream-forced",
      scope: { type: "flag" },
      formId: "fish-small",
      movementProfileId: "swim-zone",
      fallbackFormId: "human-default",
    },
  ],
  { label: "spec.playerForms" },
);
assert.ok(
  invalidScopedPlayerFormsValidation.errors.some((error) => error.includes("scope.flag is required")),
  "flag-scoped playerForms require an explicit flag",
);

const oldHeightStartDreamScript = structuredClone(nightBusSeaWindowHybridDreamScript);
oldHeightStartDreamScript.player.start.y = 388;
oldHeightStartDreamScript.spaces[0].playerStart.y = 388;
const oldHeightStartSpec = compileDreamScriptToR4Spec(oldHeightStartDreamScript);
const oldHeightStartWorld = createWorld(oldHeightStartSpec);
for (let i = 0; i < 40; i += 1) {
  oldHeightStartWorld.time += 1 / 60;
  updatePhysics(oldHeightStartWorld, 1 / 60);
}
const oldHeightStartPlayer = getEntity(oldHeightStartWorld, oldHeightStartSpec.player.entityId);
assert.equal(
  oldHeightStartPlayer.transform.y,
  370,
  "Dream Script compiler snaps near-ground old-height player starts onto the ground top",
);
assert.equal(oldHeightStartPlayer.body.grounded, true, "snapped old-height player start must settle instead of falling");

const overlapPlatformSpec = structuredClone(protocolSmokeSpec);
overlapPlatformSpec.id = "overlap-platform-smoke";
overlapPlatformSpec.scenes[0].entities.find((entity) => entity.id === "player").transform = {
  x: 130,
  y: 330,
  width: 34,
  height: 68,
};
overlapPlatformSpec.scenes[0].entities.push({
  id: "seat-platform",
  kind: "solid",
  transform: { x: 80, y: 368, width: 260, height: 24 },
  visual: { type: "rect", color: "#334155" },
  body: { type: "solid", enabled: true },
  layer: "world",
});
const overlapPlatformWorld = createWorld(overlapPlatformSpec);
for (let i = 0; i < 8; i += 1) {
  overlapPlatformWorld.time += 1 / 60;
  updatePhysics(overlapPlatformWorld, 1 / 60);
}
const overlapPlatformPlayer = getEntity(overlapPlatformWorld, "player");
assert.equal(overlapPlatformPlayer.body.grounded, true, "player overlapping a platform from above should settle on it");
assert.ok(
  Math.abs(overlapPlatformPlayer.transform.y - 300) < 0.001,
  "initial platform overlap resolves to the visible platform top instead of falling through",
);

const validInsights = {
  schemaVersion: "dream-insights-v1",
  source: "smoke-test",
  items: [
    {
      id: "panel-warm-light",
      sceneId: "elevator-room",
      anchorEntityId: "panel",
      beatId: "openDoors",
      text: "The panel light explains the elevator's repeated return.",
    },
  ],
};
assert.deepEqual(validateDreamInsights(validInsights, protocolSmokeSpec).errors, [], "valid dream insights must pass");
assert.equal(
  validateDreamInsights(
    {
      schemaVersion: "dream-insights-v1",
      items: [{ id: "missing-text", sceneId: "elevator-room", anchorEntityId: "panel", beatId: "openDoors" }],
    },
    protocolSmokeSpec,
  ).errors.some((error) => error.includes(".text is required")),
  true,
  "dream insights require display text",
);
assert.equal(
  validateDreamInsights(
    {
      schemaVersion: "dream-insights-v1",
      items: [{ id: "missing-anchor", sceneId: "elevator-room", anchorEntityId: "not-here", beatId: "openDoors", text: "short" }],
    },
    protocolSmokeSpec,
  ).warnings.some((warning) => warning.includes("missing entity")),
  true,
  "dream insights warn on missing anchor entities without breaking the game",
);
const insightWorld = createWorld(protocolSmokeSpec);
initializeDreamInsights(insightWorld, validInsights);
assert.equal(getActiveDreamInsightTexts(insightWorld).length, 0, "dream insights start inactive");
assert.equal(startTimeline(insightWorld, "openDoors"), true, "insight smoke timeline starts");
for (let i = 0; i < 90; i += 1) {
  insightWorld.time += 1 / 60;
  updateTimelines(insightWorld);
  updateDreamInsights(insightWorld, 1 / 60);
}
assert.equal(getActiveDreamInsightTexts(insightWorld).length, 1, "completed beat spawns one dream insight text");
updateDreamInsights(insightWorld, 1 / 60);
assert.equal(getActiveDreamInsightTexts(insightWorld).length, 1, "dream insight does not respawn after being shown");
const missingInsightWorld = createWorld(protocolSmokeSpec);
initializeDreamInsights(missingInsightWorld, null);
updateDreamInsights(missingInsightWorld, 1 / 60);
assert.equal(getActiveDreamInsightTexts(missingInsightWorld).length, 0, "missing dream insights are optional");

const tallSolidSideSpec = structuredClone(protocolSmokeSpec);
tallSolidSideSpec.id = "tall-solid-side-smoke";
tallSolidSideSpec.scenes[0].entities.find((entity) => entity.id === "player").transform = {
  x: 186,
  y: 220,
  width: 34,
  height: 68,
};
tallSolidSideSpec.scenes[0].entities.push({
  id: "tall-bookcase-solid",
  kind: "solid",
  transform: { x: 160, y: 260, width: 120, height: 180 },
  visual: { type: "rect", color: "#475569" },
  body: { type: "solid", enabled: true },
  layer: "world",
});
const tallSolidSideWorld = createWorld(tallSolidSideSpec);
const tallSolidSidePlayer = getEntity(tallSolidSideWorld, "player");
tallSolidSidePlayer.body.vy = 20;
tallSolidSideWorld.time += 1 / 60;
updatePhysics(tallSolidSideWorld, 1 / 60);
assert.equal(
  tallSolidSidePlayer.body.grounded,
  false,
  "player overlapping the side of a tall solid must not be pulled onto the top",
);
assert.ok(
  tallSolidSidePlayer.transform.y > 220,
  "tall side overlap should continue downward instead of snapping upward to the solid top",
);

const photoReferenceValidation = validateR4Spec(midnightPhotoStudioReferenceSpec);
assert.deepEqual(photoReferenceValidation.errors, [], "R4 photo-studio reference must validate");
const photoReferenceScriptValidation = validateR4DreamScript(midnightPhotoStudioReferenceDreamScript);
assert.deepEqual(photoReferenceScriptValidation.errors, [], "R4 photo-studio Dream Script reference must validate");
const photoReferenceWorld = createWorld(midnightPhotoStudioReferenceSpec);
const photoReferenceWall = getEntity(photoReferenceWorld, "sleeping-photo-wall");
const photoReferencePlayer = getEntity(photoReferenceWorld, "player");
updateVisualReactions(photoReferenceWorld);
assert.equal(photoReferenceWall.visual.headTurn, 0, "photo wall does not proximity-develop before the shutter flag");
photoReferenceWorld.flags["press-camera_done"] = photoReferenceWorld.time;
photoReferencePlayer.transform.x = 560;
updateVisualReactions(photoReferenceWorld);
assert.ok(photoReferenceWall.visual.headTurn > 0.85, "photo wall develops when player approaches after shutter");
photoReferencePlayer.transform.x = 10;
updateVisualReactions(photoReferenceWorld);
assert.ok(photoReferenceWall.visual.headTurn < 0.5, "photo wall fades back toward authored reaction floor when player leaves");

const failedRoundValidation = validateR4Spec(archivedRainBusUmbrellaPlatformSpec);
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

const largeForegroundSpec = structuredClone(protocolSmokeSpec);
largeForegroundSpec.scenes[0].entities.push({
  id: "blanket-foreground",
  kind: "prop",
  transform: { x: 0, y: 0, width: 960, height: 420 },
  visual: { type: "rect", color: "#000000", alpha: 1 },
  layer: "foreground",
});
const largeForegroundValidation = validateR4Spec(largeForegroundSpec);
assert.ok(
  largeForegroundValidation.warnings.some((warning) => warning.includes("large foreground object")),
  "validator must warn when foreground is used as a blanket layer that can hide the player",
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
  invalidTrackFieldValidation.errors.some((error) => error.includes(".visualTo.x is a transform field")),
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

const playerFormSceneSwitchSpec = structuredClone(protocolSmokeSpec);
const underwaterScene = structuredClone(protocolSmokeSpec.scenes[0]);
underwaterScene.id = "underwater-room";
underwaterScene.entities.find((entity) => entity.id === "room-bg").visual = {
  type: "underwaterVolume",
  color: "#031a2f",
};
underwaterScene.entities.find((entity) => entity.id === "player").transform.x = 150;
underwaterScene.entities.find((entity) => entity.id === "player").transform.y = 360;
playerFormSceneSwitchSpec.scenes.push(underwaterScene);
const playerFormSceneWorld = createWorld(playerFormSceneSwitchSpec);
initializePlayerFormState(playerFormSceneWorld);
assert.equal(playerFormSceneWorld.playerFormId, "human-default", "land scene starts with default human form");
assert.equal(
  playerFormSceneWorld.playerMovementProfileId,
  "platform-default",
  "land scene starts with default platform movement",
);
assert.equal(switchScene(playerFormSceneWorld, "underwater-room"), true, "test scene switches into underwater room");
updatePlayerFormState(playerFormSceneWorld);
assert.equal(playerFormSceneWorld.playerFormId, "fish-small", "underwater scene infers fish form");
assert.equal(
  playerFormSceneWorld.playerMovementProfileId,
  "swim-zone",
  "underwater scene infers swim movement profile",
);
assert.equal(
  playerFormSceneWorld.playerFormState.source,
  "scene-inferred",
  "underwater scene form comes from runtime scene inference",
);
const playerFormSwimPlayer = getEntity(playerFormSceneWorld, "player");
playerFormSwimPlayer.body.vy = 0;
playerFormSwimPlayer.body.grounded = false;
playerFormSceneWorld.input = { left: false, right: false, jump: true, down: false, justDown: false };
updatePhysics(playerFormSceneWorld, 1 / 60);
assert.ok(playerFormSwimPlayer.body.vy < 0, "swim-zone jump input lifts the player instead of platform-only jumping");

const playerFormScopedSceneSpec = structuredClone(playerFormSceneSwitchSpec);
playerFormScopedSceneSpec.playerForms = [
  {
    schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
    source: "dream-forced",
    scope: { type: "scene", sceneId: "underwater-room" },
    formId: "paper-thin",
    movementProfileId: "float-dream",
    fallbackFormId: "human-default",
  },
];
assert.deepEqual(
  validateR4Spec(playerFormScopedSceneSpec).errors,
  [],
  "validator accepts scene-scoped playerForms declarations",
);
const playerFormScopedSceneWorld = createWorld(playerFormScopedSceneSpec);
initializePlayerFormState(playerFormScopedSceneWorld);
assert.equal(playerFormScopedSceneWorld.playerFormId, "human-default", "scene-scoped form is inactive off-scene");
assert.equal(switchScene(playerFormScopedSceneWorld, "underwater-room"), true, "test enters scoped form scene");
updatePlayerFormState(playerFormScopedSceneWorld);
assert.equal(
  playerFormScopedSceneWorld.playerFormId,
  "paper-thin",
  "explicit scene-scoped form overrides underwater inference",
);
assert.equal(playerFormScopedSceneWorld.playerMovementProfileId, "float-dream", "explicit scene-scoped movement applies");
assert.equal(playerFormScopedSceneWorld.playerFormState.source, "dream-forced", "explicit scoped form keeps dream source");

const playerFormFlagSpec = structuredClone(protocolSmokeSpec);
playerFormFlagSpec.playerForms = [
  {
    schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
    source: "dream-forced",
    scope: { type: "flag", flag: "fell_underwater" },
    formId: "fish-small",
    movementProfileId: "swim-zone",
    fallbackFormId: "human-default",
  },
];
assert.deepEqual(validateR4Spec(playerFormFlagSpec).errors, [], "validator accepts flag-scoped playerForms declarations");
const playerFormFlagWorld = createWorld(playerFormFlagSpec);
initializePlayerFormState(playerFormFlagWorld);
assert.equal(playerFormFlagWorld.playerFormId, "human-default", "flag-scoped form is inactive before its flag");
playerFormFlagWorld.flags.fell_underwater = playerFormFlagWorld.time;
updatePlayerFormState(playerFormFlagWorld);
assert.equal(playerFormFlagWorld.playerFormId, "fish-small", "flag-scoped form activates after its flag is set");

const playerFormBeatSpec = structuredClone(protocolSmokeSpec);
playerFormBeatSpec.playerForms = [
  {
    schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
    source: "dream-forced",
    scope: { type: "beat", timelineId: "openDoors" },
    formId: "cat-small",
    movementProfileId: "platform-light",
    fallbackFormId: "human-default",
  },
];
assert.deepEqual(validateR4Spec(playerFormBeatSpec).errors, [], "validator accepts beat-scoped playerForms declarations");
const playerFormBeatWorld = createWorld(playerFormBeatSpec);
initializePlayerFormState(playerFormBeatWorld);
assert.equal(playerFormBeatWorld.playerFormId, "human-default", "beat-scoped form is inactive before its beat");
assert.equal(startTimeline(playerFormBeatWorld, "openDoors"), true, "beat-scoped test starts timeline");
updatePlayerFormState(playerFormBeatWorld);
assert.equal(playerFormBeatWorld.playerFormId, "cat-small", "beat-scoped form activates while its timeline is active");

const playerFormTemporarySpec = structuredClone(protocolSmokeSpec);
playerFormTemporarySpec.playerForms = [
  {
    schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
    source: "dream-forced",
    scope: { type: "temporary", flag: "brief_shadow", duration: 0.25 },
    formId: "shadow-flat",
    movementProfileId: "float-dream",
    fallbackFormId: "human-default",
  },
];
assert.deepEqual(
  validateR4Spec(playerFormTemporarySpec).errors,
  [],
  "validator accepts temporary-scoped playerForms declarations",
);
const playerFormTemporaryWorld = createWorld(playerFormTemporarySpec);
initializePlayerFormState(playerFormTemporaryWorld);
playerFormTemporaryWorld.flags.brief_shadow = playerFormTemporaryWorld.time;
updatePlayerFormState(playerFormTemporaryWorld);
assert.equal(playerFormTemporaryWorld.playerFormId, "shadow-flat", "temporary form activates inside its duration");
playerFormTemporaryWorld.time += 0.4;
updatePlayerFormState(playerFormTemporaryWorld);
assert.equal(playerFormTemporaryWorld.playerFormId, "human-default", "temporary form falls back after its duration");

const invalidPlayerFormsSpec = structuredClone(protocolSmokeSpec);
invalidPlayerFormsSpec.playerForms = [
  {
    schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
    source: "dream-forced",
    scope: { type: "scene", sceneId: "missing-room" },
    formId: "fish-small",
    movementProfileId: "swim-zone",
    fallbackFormId: "human-default",
  },
];
assert.ok(
  validateR4Spec(invalidPlayerFormsSpec).errors.some((error) => error.includes("missing scene")),
  "validator rejects scene-scoped playerForms that point to missing scenes",
);

const world = createWorld(musicClassroomSpec);
world.camera.x = 100;
assert.equal(cameraParallaxOf({ layer: "background" }), 0, "background defaults to fixed camera parallax");
assert.equal(cameraParallaxOf({ layer: "far" }), 0.28, "far scenery defaults to slower camera parallax");
assert.equal(cameraParallaxOf({ layer: "world" }), 1, "world objects default to full camera parallax");
assert.equal(
  screenRectOf(world, { transform: { x: 200, y: 10, width: 40, height: 20 }, layer: "far" }).x,
  172,
  "far scenery moves less than the playable world when the camera moves",
);
assert.equal(
  screenRectOf(world, { transform: { x: 200, y: 10, width: 40, height: 20 }, layer: "world" }).x,
  100,
  "world objects remain on the playable camera plane",
);
world.camera.x = 0;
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

const earlySceneSwitchSpec = structuredClone(sceneSwitchSpec);
earlySceneSwitchSpec.scenes[0].timelines[0].duration = 1.4;
earlySceneSwitchSpec.scenes[0].timelines[0].events = [
  {
    type: "switchScene",
    sceneId: "warm-room",
    message: "The elevator opens early.",
    at: 0.35,
  },
];
earlySceneSwitchSpec.scenes[1].entities.find((entity) => entity.id === "panel").trigger = {
  action: "startTimeline",
  timelineId: "openDoors",
  requiresFlag: "door_open_done",
};
const earlySceneSwitchWorld = createWorld(earlySceneSwitchSpec);
assert.equal(startTimeline(earlySceneSwitchWorld, "openDoors"), true, "early scene switch timeline starts");
for (let i = 0; i < 30; i += 1) {
  earlySceneSwitchWorld.time += 1 / 60;
  updateTimelines(earlySceneSwitchWorld);
}
assert.equal(earlySceneSwitchWorld.scene.id, "warm-room", "early switchScene event changes the active scene");
assert.equal(
  typeof earlySceneSwitchWorld.flags.door_open_done,
  "number",
  "timeline doneFlag must survive a switchScene event before nominal duration ends",
);
assert.equal(
  getEntity(earlySceneSwitchWorld, "panel").trigger.requiresFlag,
  "door_open_done",
  "target-scene triggers can depend on the completed transition beat",
);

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

const dreamScriptWorld = createWorld(dreamScriptCompilerSmokeSpec);
assert.equal(startTimeline(dreamScriptWorld, "keysRise"), true, "Dream Script keys timeline starts");
for (let i = 0; i < 130; i += 1) {
  dreamScriptWorld.time += 1 / 60;
  updateTimelines(dreamScriptWorld);
}
const compiledKey = getEntity(dreamScriptWorld, "white-key-5");
assert.ok(Math.abs(compiledKey.transform.x - 830) < 0.001, "compiled key moves from piano into stair position");
assert.equal(compiledKey.body.enabled, true, "compiled key body enables from the same visible key entity");
assert.equal(
  getEntity(dreamScriptWorld, "high-window").trigger.requiresFlag,
  "keysRise_done",
  "compiler turns beat dependency into a runtime flag dependency",
);

assert.equal(startTimeline(dreamScriptWorld, "openWindow"), true, "Dream Script high window timeline starts after keys");
for (let i = 0; i < 90; i += 1) {
  dreamScriptWorld.time += 1 / 60;
  updateTimelines(dreamScriptWorld);
}
assert.equal(dreamScriptWorld.scene.id, "moon-yard", "compiled switchSpace changes the active R4 scene");
assert.equal(startTimeline(dreamScriptWorld, "ringMoonBell"), true, "compiled target scene keeps a final interaction");
for (let i = 0; i < 100; i += 1) {
  dreamScriptWorld.time += 1 / 60;
  updateTimelines(dreamScriptWorld);
}
assert.equal(dreamScriptWorld.completedTimelines.has("ringMoonBell"), true, "compiled final timeline completes");

const invalidDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidDreamScript.beats[0].changes[0].entityId = "missing";
assert.throws(
  () => compileDreamScriptToR4Spec(invalidDreamScript),
  /points to missing entity missing/,
  "Dream Script compiler must reject broken high-level references before R4 runtime",
);

const duplicatePlayerDreamScript = structuredClone(dreamScriptCompilerSmoke);
duplicatePlayerDreamScript.spaces[0].entities.push({
  id: "player",
  rect: { x: 120, y: 380, width: 34, height: 68 },
  visual: { type: "player" },
  layer: "actor",
});
assert.throws(
  () => compileDreamScriptToR4Spec(duplicatePlayerDreamScript),
  /must not define player entity player/,
  "Dream Script compiler must own player injection for every space",
);

const negativeTimingDreamScript = structuredClone(dreamScriptCompilerSmoke);
negativeTimingDreamScript.beats[0].changes[1].delay = -0.1;
assert.throws(
  () => compileDreamScriptToR4Spec(negativeTimingDreamScript),
  /delay must be a non-negative number/,
  "Dream Script compiler must reject negative timing before runtime timelines",
);

const invalidDurationDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidDurationDreamScript.beats[0].changes[1].duration = 0;
assert.throws(
  () => compileDreamScriptToR4Spec(invalidDurationDreamScript),
  /duration must be a positive number/,
  "Dream Script compiler must reject zero-duration motion before timeline fallback",
);

const invalidEaseDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidEaseDreamScript.beats[0].changes[1].ease = "bounce";
assert.throws(
  () => compileDreamScriptToR4Spec(invalidEaseDreamScript),
  /unsupported ease bounce/,
  "Dream Script compiler must reject easing names the runtime does not implement",
);

const invalidMoveFieldDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidMoveFieldDreamScript.beats[0].changes[1].to.alpha = 1;
assert.throws(
  () => compileDreamScriptToR4Spec(invalidMoveFieldDreamScript),
  /move\.to\.alpha is not a supported transform field/,
  "Dream Script compiler must reject visual fields inside move.to",
);

const invalidVisualFieldDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidVisualFieldDreamScript.beats[0].changes[0].to.x = 10;
assert.throws(
  () => compileDreamScriptToR4Spec(invalidVisualFieldDreamScript),
  /visual\.to\.x is a transform field/,
  "Dream Script compiler must reject transform fields inside visual.to",
);

const invalidPlayerStartDreamScript = structuredClone(dreamScriptCompilerSmoke);
invalidPlayerStartDreamScript.player.start = {};
assert.throws(
  () => compileDreamScriptToR4Spec(invalidPlayerStartDreamScript),
  /player\.start\.x must be a finite number/,
  "Dream Script compiler must reject partial player starts before they override defaults",
);

const nonObjectChangeDreamScript = structuredClone(dreamScriptCompilerSmoke);
nonObjectChangeDreamScript.beats[0].changes.push(null);
assert.throws(
  () => compileDreamScriptToR4Spec(nonObjectChangeDreamScript),
  /has non-object change/,
  "Dream Script validator must report malformed change entries instead of crashing",
);

const rotatedBodyDreamScript = structuredClone(dreamScriptCompilerSmoke);
rotatedBodyDreamScript.beats[0].changes.find((change) => change.entityId === "white-key-0").to.rotation = -0.2;
const rotatedBodyDreamValidation = validateR4DreamScript(rotatedBodyDreamScript);
assert.ok(
  rotatedBodyDreamValidation.warnings.some((warning) => warning.includes("rotates collidable object white-key-0")),
  "Dream Script validator must warn when a playable surface depends on rotated collision",
);
const rotatedBodySpecValidation = validateR4Spec(compileDreamScriptToR4Spec(rotatedBodyDreamScript));
assert.ok(
  rotatedBodySpecValidation.warnings.some((warning) => warning.includes("rotated bodies still collide as axis-aligned rectangles")),
  "R4 spec validator must preserve the rotated-body collision warning",
);

console.log("R4 Dream Script compiler smoke test passed.");
