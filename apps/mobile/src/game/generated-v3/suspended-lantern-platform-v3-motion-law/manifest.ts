import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const suspendedLanternPlatformV3MotionLawV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "suspended-lantern-platform-v3-motion-law",
  label: "V3 悬挂灯笼站台 motion law",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["suspended-lantern-platform-v3-motion-law"],
};
