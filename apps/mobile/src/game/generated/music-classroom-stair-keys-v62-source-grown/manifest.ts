import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const musicClassroomStairKeysV62SourceGrownManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "music-classroom-stair-keys-v62-source-grown",
  label: "音乐教室琴键楼梯 v6.2 源生成",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["music-classroom-stair-keys-v62-source-grown"],
};
