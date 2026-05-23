import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r1PaperMothLibraryV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r1-paper-moth-library",
  label: "R3.1 纸蛾图书馆",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r1-paper-moth-library"],
};
