import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const libraryTideDrawerV622ThresholdStableManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "library-tide-drawer-v622-threshold-stable",
  label: "图书馆潮汐抽屉 v6.2.2 stable",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["library-tide-drawer-v622-threshold-stable"],
};
