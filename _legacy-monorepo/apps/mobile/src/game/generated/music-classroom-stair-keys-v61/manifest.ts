import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const musicClassroomStairKeysV61Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "music-classroom-stair-keys-v61",
  label: "Music Classroom Stair Keys v6.1",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["music-classroom-stair-keys-v61"],
};
