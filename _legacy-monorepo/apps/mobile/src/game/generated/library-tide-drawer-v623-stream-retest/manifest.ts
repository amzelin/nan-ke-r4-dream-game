import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const libraryTideDrawerV623StreamRetestManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "library-tide-drawer-v623-stream-retest",
  label: "图书馆潮汐抽屉 v6.2.3 stream retest",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["library-tide-drawer-v623-stream-retest"],
};
