import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const giantUmbrellaStairwellV3V3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "giant-umbrella-stairwell-v3",
  label: "V3 Giant Umbrella Stairwell",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["giant-umbrella-stairwell-v3"],
};
