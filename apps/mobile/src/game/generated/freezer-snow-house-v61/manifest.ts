import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const freezerSnowHouseV61Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "freezer-snow-house-v61",
  label: "Freezer Snow House v6.1",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["freezer-snow-house-v61"],
};
