import { musicClassroomSpec } from "./music-classroom-handmade/spec.js";
import { nightBusWindowOnePassReferenceSpec } from "./night-bus-window-one-pass-reference/spec.js";
import { rainBusExpressionReferenceSpec } from "./rain-bus-expression-reference/spec.js";
import { protocolSmokeSpec } from "./protocol-smoke/spec.js";
import { generatedR4Spec as corridorWindowSmokeV2Spec } from "../generated/r4-llm-corridor-window-smoke-v2/spec.js";
import { generatedR4Spec as r4ProtocolBridgeMirrorHallSpec } from "../generated/r4-protocol-bridge-mirror-hall/spec.js";
import { generatedR4Spec as r4q1GiantBroomCourtyardSpec } from "../generated/r4q1-giant-broom-courtyard/spec.js";
import { generatedR4Spec as r4q1LibraryFoldingShelvesSpec } from "../generated/r4q1-library-folding-shelves/spec.js";
import { generatedR4Spec as r4q1RainBusUmbrellaPlatformSpec } from "../generated/r4q1-rain-bus-umbrella-platform-retry1/spec.js";

export const R4_SAMPLE_RECORDS = [
  {
    key: "music",
    label: "Music classroom handmade",
    source: "handmade",
    stage: "R4.1",
    role: "runtime reference",
    spec: musicClassroomSpec,
  },
  {
    key: "protocol",
    label: "Authoring protocol smoke",
    source: "handmade declarative",
    stage: "R4.2",
    role: "protocol reference",
    spec: protocolSmokeSpec,
  },
  {
    key: "rain-bus-expression-reference",
    label: "Rain bus expression reference",
    source: "handmade",
    stage: "R4.4A",
    role: "expression-layer reference, not for scoring",
    spec: rainBusExpressionReferenceSpec,
  },
  {
    key: "night-bus-window-one-pass-reference",
    label: "Night bus window one-pass reference",
    source: "handmade",
    stage: "R4.4A",
    role: "clean one-pass expression reference, not for scoring",
    spec: nightBusWindowOnePassReferenceSpec,
  },
  {
    key: "corridor-window",
    label: "Corridor window LLM smoke",
    source: "real LLM",
    stage: "R4.2",
    role: "engineering smoke, not quality reference",
    spec: corridorWindowSmokeV2Spec,
  },
  {
    key: "r4-protocol-bridge-mirror-hall",
    label: "R4 protocol bridge mirror hall",
    source: "real LLM",
    stage: "R4.4A",
    role: "protocol bridge smoke, not for scoring",
    spec: r4ProtocolBridgeMirrorHallSpec,
  },
  {
    key: "r4q1-rain-bus-umbrella-platform",
    label: "R4Q1 Rain bus umbrella platform failed diagnostic",
    source: "real LLM",
    stage: "R4.4",
    role: "failed diagnostic: multi-scene, not for scoring",
    spec: r4q1RainBusUmbrellaPlatformSpec,
  },
  {
    key: "r4q1-giant-broom-courtyard",
    label: "R4Q1 Giant broom courtyard failed diagnostic",
    source: "real LLM",
    stage: "R4.4",
    role: "failed diagnostic: strong subject action, not for scoring",
    spec: r4q1GiantBroomCourtyardSpec,
  },
  {
    key: "r4q1-library-folding-shelves",
    label: "R4Q1 Library folding shelves failed diagnostic",
    source: "real LLM",
    stage: "R4.4",
    role: "failed diagnostic: spatial transformation, not for scoring",
    spec: r4q1LibraryFoldingShelvesSpec,
  },
];

export const R4_SAMPLES = Object.fromEntries(R4_SAMPLE_RECORDS.map((record) => [record.key, record.spec]));

export function listSamples() {
  return R4_SAMPLE_RECORDS;
}

export function getSampleRecordByName(name) {
  return R4_SAMPLE_RECORDS.find((record) => record.key === name) || R4_SAMPLE_RECORDS[0];
}

export function getSampleByName(name) {
  return getSampleRecordByName(name).spec;
}
