import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r2AshHairCourtyardV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r2-ash-hair-courtyard",
  label: "R3.2 炉灰湿线内院",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r2-ash-hair-courtyard"],
};
