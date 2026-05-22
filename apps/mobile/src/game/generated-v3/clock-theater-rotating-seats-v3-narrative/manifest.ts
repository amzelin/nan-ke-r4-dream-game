import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const clockTheaterRotatingSeatsV3NarrativeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "clock-theater-rotating-seats-v3-narrative",
  label: "V3 钟表剧场旋转座椅",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["clock-theater-rotating-seats-v3-narrative"],
};
