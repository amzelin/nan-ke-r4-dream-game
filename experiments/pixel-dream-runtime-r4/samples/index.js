import { musicClassroomSpec } from "./music-classroom-handmade/spec.js";
import { protocolSmokeSpec } from "./protocol-smoke/spec.js";
import { generatedR4Spec as corridorWindowSmokeV2Spec } from "../generated/r4-llm-corridor-window-smoke-v2/spec.js";

export const R4_SAMPLES = {
  music: musicClassroomSpec,
  protocol: protocolSmokeSpec,
  "corridor-window": corridorWindowSmokeV2Spec,
};

export function getSampleByName(name) {
  return R4_SAMPLES[name] || musicClassroomSpec;
}
