import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const v3AssembledSmokeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "v3-assembled-smoke",
  label: "V3 装配烟测",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["v3-assembled-smoke"],
};
