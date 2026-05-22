import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const lanternTicketShadowStairsV3NarrativeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "lantern-ticket-shadow-stairs-v3-narrative",
  label: "V3 灯笼车票影阶叙事",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["lantern-ticket-shadow-stairs-v3-narrative"],
};
