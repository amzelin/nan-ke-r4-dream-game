import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r2FerryWindowAquariumV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r2-ferry-window-aquarium",
  label: "R3.2 轮渡圆窗鱼缸",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r2-ferry-window-aquarium"],
};
