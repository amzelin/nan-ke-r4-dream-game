import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const assemblerSmokeManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "assembler-smoke",
  label: "Assembler Smoke v2",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["assembler-smoke"],
};
