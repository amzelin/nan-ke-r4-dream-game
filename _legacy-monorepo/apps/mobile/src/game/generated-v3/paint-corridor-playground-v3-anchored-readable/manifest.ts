import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const paintCorridorPlaygroundV3AnchoredReadableV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "paint-corridor-playground-v3-anchored-readable",
  label: "V3 anchored readable paint corridor",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["paint-corridor-playground-v3-anchored-readable"],
};
