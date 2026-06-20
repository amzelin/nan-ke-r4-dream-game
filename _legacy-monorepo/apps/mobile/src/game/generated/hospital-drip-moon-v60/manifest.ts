import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const hospitalDripMoonV60Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "hospital-drip-moon-v60",
  label: "Hospital Drip Moon v6.0",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["hospital-drip-moon-v60"],
};
