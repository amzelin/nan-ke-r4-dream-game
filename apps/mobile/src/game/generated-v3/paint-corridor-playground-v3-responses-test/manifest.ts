import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const paintCorridorPlaygroundV3ResponsesTestV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "paint-corridor-playground-v3-responses-test",
  label: "V3 responses 524 test",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["paint-corridor-playground-v3-responses-test"],
};
