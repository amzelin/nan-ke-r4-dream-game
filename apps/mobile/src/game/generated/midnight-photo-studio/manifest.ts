import type { DreamGameManifest } from "../../dream-game-manifest";
import { midnightPhotoStudioV2Game } from "../../pixel-dream-v2-spec";
import { midnightPhotoStudioRendererExtension } from "./dream-renderer-extension";

export const midnightPhotoStudioManifest: DreamGameManifest = {
  id: midnightPhotoStudioV2Game.id,
  slug: "midnight-photo-studio",
  label: "午夜照相馆 v2",
  renderer: "v2",
  status: "accepted",
  spec: midnightPhotoStudioV2Game,
  extension: midnightPhotoStudioRendererExtension,
};
