import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const clockStairCourtyardV623StreamFallbackManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "clock-stair-courtyard-v623-stream-fallback",
  label: "钟楼楼梯庭院 v6.2.3 stream fallback",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["clock-stair-courtyard-v623-stream-fallback"],
};
