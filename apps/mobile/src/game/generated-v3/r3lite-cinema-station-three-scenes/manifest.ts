import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3liteCinemaStationThreeScenesV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3lite-cinema-station-three-scenes",
  label: "R3.2 影院银幕后车站",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3lite-cinema-station-three-scenes"],
};
