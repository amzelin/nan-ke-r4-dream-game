import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const midnightBookTrainManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "midnight-book-train",
  label: "??????",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["midnight-book-train","book-train"],
};
