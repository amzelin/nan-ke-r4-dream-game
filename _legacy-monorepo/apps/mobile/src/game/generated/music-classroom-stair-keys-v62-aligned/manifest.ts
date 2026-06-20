import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const musicClassroomStairKeysV62AlignedManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "music-classroom-stair-keys-v62-aligned",
  label: "Music Classroom Stair Keys v6.2 Aligned",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["music-classroom-stair-keys-v62-aligned"],
};
