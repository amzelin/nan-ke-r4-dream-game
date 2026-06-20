import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const schoolMoonSwingV3ScaleV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "school-moon-swing-v3-scale",
  label: "V3 学校月亮秋千尺度测试",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["school-moon-swing-v3-scale"],
};
