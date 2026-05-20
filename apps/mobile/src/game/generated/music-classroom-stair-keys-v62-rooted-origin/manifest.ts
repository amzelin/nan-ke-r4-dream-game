import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const musicClassroomStairKeysV62RootedOriginManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "music-classroom-stair-keys-v62-rooted-origin",
  label: "音乐教室琴键楼梯 v6.2 rooted origin",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["music-classroom-stair-keys-v62-rooted-origin"],
};
