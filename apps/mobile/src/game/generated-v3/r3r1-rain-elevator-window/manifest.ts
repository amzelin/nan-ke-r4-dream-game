import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r1RainElevatorWindowV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r1-rain-elevator-window",
  label: "R3.1 雨梯窗井",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r1-rain-elevator-window"],
};
