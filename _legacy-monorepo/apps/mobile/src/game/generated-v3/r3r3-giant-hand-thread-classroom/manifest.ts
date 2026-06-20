import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r3GiantHandThreadClassroomV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r3-giant-hand-thread-classroom",
  label: "R3.3 巨手穿线教室",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r3-giant-hand-thread-classroom"],
};
