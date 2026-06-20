import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const nightDiningCarAquariumV3V3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "night-dining-car-aquarium-v3",
  label: "V3 Night Dining Car Aquarium",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["night-dining-car-aquarium-v3"],
};
