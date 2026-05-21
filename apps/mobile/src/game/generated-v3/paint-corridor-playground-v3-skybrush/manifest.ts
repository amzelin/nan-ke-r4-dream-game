import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const paintCorridorPlaygroundV3SkybrushV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "paint-corridor-playground-v3-skybrush",
  label: "V3 skybrush paint corridor",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["paint-corridor-playground-v3-skybrush"],
};
