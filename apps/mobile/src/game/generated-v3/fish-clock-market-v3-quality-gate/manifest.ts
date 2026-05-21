import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const fishClockMarketV3QualityGateV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "fish-clock-market-v3-quality-gate",
  label: "鱼钟地下市场",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["fish-clock-market-v3-quality-gate"],
};
