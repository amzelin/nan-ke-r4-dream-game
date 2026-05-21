import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const paintCorridorPlaygroundV3V3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "paint-corridor-playground-v3",
  label: "V3 三空间测试：颜料走廊操场",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["paint-corridor-playground-v3"],
};
