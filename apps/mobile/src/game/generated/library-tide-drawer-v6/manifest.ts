import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const libraryTideDrawerV6Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "library-tide-drawer-v6",
  label: "图书馆潮汐抽屉",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["library-tide-drawer-v6"],
};
