import { musicClassroomSpec } from "./music-classroom-handmade/spec.js";
import { protocolSmokeSpec } from "./protocol-smoke/spec.js";

export const R4_SAMPLES = {
  music: musicClassroomSpec,
  protocol: protocolSmokeSpec,
};

export function getSampleByName(name) {
  return R4_SAMPLES[name] || musicClassroomSpec;
}

