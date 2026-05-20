import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const schoolGiantSnowTreeManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "school-giant-snow-tree",
  label: "小学广场与雪树",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["school-giant-snow-tree"],
};
