import type { DreamGameManifest } from "../../dream-game-manifest";
import { schoolGiantSnowTreeMotionRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const schoolGiantSnowTreeMotionManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "school-giant-snow-tree-motion",
  label: "小学巨人与雪树 动作版",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: schoolGiantSnowTreeMotionRendererExtension,
  aliases: ["school-giant-motion", "giant-snow-motion"],
};
