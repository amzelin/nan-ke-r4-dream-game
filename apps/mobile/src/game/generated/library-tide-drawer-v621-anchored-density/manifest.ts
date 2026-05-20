import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const libraryTideDrawerV621AnchoredDensityManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "library-tide-drawer-v621-anchored-density",
  label: "图书馆潮汐抽屉 v6.2.1",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["library-tide-drawer-v621-anchored-density"],
};
