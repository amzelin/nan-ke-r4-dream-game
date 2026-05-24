import { musicClassroomSpec } from "./music-classroom-handmade/spec.js";
import { dreamScriptCompilerSmokeSpec } from "./dream-script-compiler-smoke/spec.js";
import { midnightPhotoStudioReferenceSpec } from "./midnight-photo-studio-reference/spec.js";
import { nightBusSeaWindowHybridReferenceSpec } from "./night-bus-sea-window-hybrid-reference/spec.js";
import { nightBusWindowOnePassReferenceSpec } from "./night-bus-window-one-pass-reference/spec.js";
import { rainBusExpressionReferenceSpec } from "./rain-bus-expression-reference/spec.js";
import { protocolSmokeSpec } from "./protocol-smoke/spec.js";

export const R4_SYSTEM_SAMPLE_RECORDS = [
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
    key: "dream-script-compiler-smoke",
    label: "Dream Script compiler smoke",
    source: "handmade high-level script compiled to R4",
    stage: "R4.4A",
    role: "architecture smoke: LLM-facing script to runtime spec",
    spec: dreamScriptCompilerSmokeSpec,
  },
];

export const R4_REFERENCE_SAMPLE_RECORDS = [
  {
    key: "midnight-photo-studio-reference",
    label: "Midnight photo studio R4 reference",
    source: "handmade high-level Dream Script compiled to R4",
    stage: "R4.4A",
    role: "quality regression reference from the earlier V2 photo-studio dream",
    spec: midnightPhotoStudioReferenceSpec,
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
    key: "night-bus-sea-window-hybrid-reference",
    label: "Night bus sea window R4 hybrid reference",
    source: "handmade Dream Script with dream-local custom effects",
    stage: "R4.4B-hybrid",
    role: "strong-dream hybrid reference: bus arrival, sea window, umbrella terminal",
    spec: nightBusSeaWindowHybridReferenceSpec,
  },
  {
    key: "night-bus-window-one-pass-reference",
    label: "Night bus window one-pass reference",
    source: "handmade",
    stage: "R4.4A",
    role: "clean one-pass expression reference, not for scoring",
    spec: nightBusWindowOnePassReferenceSpec,
  },
];

export const R4_PROOF_SAMPLE_RECORDS = [];

export const R4_ALL_SAMPLE_RECORDS = [
  ...R4_SYSTEM_SAMPLE_RECORDS,
  ...R4_REFERENCE_SAMPLE_RECORDS,
  ...R4_PROOF_SAMPLE_RECORDS,
];

export const R4_SAMPLE_RECORDS = R4_SYSTEM_SAMPLE_RECORDS;

export const R4_SAMPLES = Object.fromEntries(R4_ALL_SAMPLE_RECORDS.map((record) => [record.key, record.spec]));

export function listSamples() {
  return R4_SAMPLE_RECORDS;
}

export function listAllSamples() {
  return R4_ALL_SAMPLE_RECORDS;
}

export function findSampleRecordByName(name) {
  return R4_ALL_SAMPLE_RECORDS.find((record) => record.key === name);
}

export function getSampleRecordByName(name) {
  return findSampleRecordByName(name) || R4_SAMPLE_RECORDS[0];
}

export function getSampleByName(name) {
  return getSampleRecordByName(name).spec;
}
