import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const clockHallRotatingHandsV3MotionLawV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "clock-hall-rotating-hands-v3-motion-law",
  label: "V3 食堂钟表旋转 motion law",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["clock-hall-rotating-hands-v3-motion-law"],
};
