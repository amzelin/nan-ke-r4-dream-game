import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const detachedBellCorridorV3MotionLawV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "detached-bell-corridor-v3-motion-law",
  label: "V3 脱线铃铛走廊 motion law",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["detached-bell-corridor-v3-motion-law"],
};
