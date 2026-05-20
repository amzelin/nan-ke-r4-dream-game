import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const mirrorMarketManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "mirror-market",
  label: "镜子夜市",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["mirror-market"],
};
