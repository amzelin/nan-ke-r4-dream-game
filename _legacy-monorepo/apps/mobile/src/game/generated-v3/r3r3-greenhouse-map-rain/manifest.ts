import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r3GreenhouseMapRainV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r3-greenhouse-map-rain",
  label: "R3.3 温室地图雨",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r3-greenhouse-map-rain"],
};
