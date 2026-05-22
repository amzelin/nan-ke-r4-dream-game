import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const moonDripWardElevatorV3NarrativeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "moon-drip-ward-elevator-v3-narrative",
  label: "V3 月亮吊瓶病房电梯",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["moon-drip-ward-elevator-v3-narrative"],
};
