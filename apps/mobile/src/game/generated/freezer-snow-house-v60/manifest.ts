import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const freezerSnowHouseV60Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "freezer-snow-house-v60",
  label: "Freezer Snow House v6.0",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["freezer-snow-house-v60"],
};
