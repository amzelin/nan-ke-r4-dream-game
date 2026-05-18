import type { DreamGameManifest } from "../../dream-game-manifest";
import { midnightPhotoStudioRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const midnightPhotoStudioManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "midnight-photo-studio",
  label: "午夜照相馆 v2",
  renderer: "v2",
  status: "accepted",
  spec: gameSpec,
  extension: midnightPhotoStudioRendererExtension,
  aliases: ["photo"],
};
