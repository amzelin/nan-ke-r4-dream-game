import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const midnightLaundryManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "midnight-laundry",
  label: "午夜洗衣房 v2",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["midnight-laundry","laundry"],
};
