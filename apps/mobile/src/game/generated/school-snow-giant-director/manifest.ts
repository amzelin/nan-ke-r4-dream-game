import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const schoolSnowGiantDirectorManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "school-snow-giant-director",
  label: "小学广场与雪树 导演版",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["school-snow-giant-director"],
};
