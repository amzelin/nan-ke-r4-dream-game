import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r2MaskParadeMirrorV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r2-mask-parade-mirror",
  label: "R3.2 面具游行镜",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r2-mask-parade-mirror"],
};
