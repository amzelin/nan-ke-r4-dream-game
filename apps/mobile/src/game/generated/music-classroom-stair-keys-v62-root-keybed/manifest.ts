import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const musicClassroomStairKeysV62RootKeybedManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "music-classroom-stair-keys-v62-root-keybed",
  label: "音乐教室琴键楼梯 v6.2 root keybed",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["music-classroom-stair-keys-v62-root-keybed"],
};
