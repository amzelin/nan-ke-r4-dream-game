import type { DreamGameManifest } from "../../dream-game-manifest";
import { lostPropertyRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const lostPropertyStationManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "lost-property-station",
  label: "失物招领处 v2",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: lostPropertyRendererExtension,
  aliases: ["lost-property", "umbrella", "lost"],
};
