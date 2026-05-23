import { musicClassroomSpec } from "./music-classroom-handmade/spec.js";
import { protocolSmokeSpec } from "./protocol-smoke/spec.js";
import { generatedR4Spec as corridorWindowSmokeV2Spec } from "../generated/r4-llm-corridor-window-smoke-v2/spec.js";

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
    key: "corridor-window",
    label: "Corridor window LLM smoke",
    source: "real LLM",
    stage: "R4.2",
    role: "engineering smoke, not quality reference",
    spec: corridorWindowSmokeV2Spec,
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
