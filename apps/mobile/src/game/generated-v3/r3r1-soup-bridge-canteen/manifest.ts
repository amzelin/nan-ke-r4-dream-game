import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r1SoupBridgeCanteenV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r1-soup-bridge-canteen",
  label: "R3.1 汤面食堂桥",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r1-soup-bridge-canteen"],
};
