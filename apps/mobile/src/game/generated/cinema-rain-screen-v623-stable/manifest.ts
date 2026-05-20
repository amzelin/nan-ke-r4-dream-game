import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const cinemaRainScreenV623StableManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "cinema-rain-screen-v623-stable",
  label: "老电影院银幕下雨 v6.2.3 stable",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["cinema-rain-screen-v623-stable"],
};
