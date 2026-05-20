import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const nightBusSeaWindowRuntimeV6Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "night-bus-sea-window-runtime-v6",
  label: "夜车海窗 runtime v6",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["night-bus-sea-window-runtime-v6"],
};
