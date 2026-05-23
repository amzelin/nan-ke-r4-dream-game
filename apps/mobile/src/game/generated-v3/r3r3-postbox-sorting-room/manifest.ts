import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3r3PostboxSortingRoomV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3r3-postbox-sorting-room",
  label: "R3.3 邮筒分拣室",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3r3-postbox-sorting-room"],
};
