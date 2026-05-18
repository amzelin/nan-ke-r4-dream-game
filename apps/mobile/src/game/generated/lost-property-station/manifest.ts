import type { DreamGameManifest } from "../../dream-game-manifest";
import { lostPropertyStationV2Game } from "../../pixel-dream-v2-spec";
import { lostPropertyRendererExtension } from "./dream-renderer-extension";

export const lostPropertyStationManifest: DreamGameManifest = {
  id: lostPropertyStationV2Game.id,
  slug: "lost-property-station",
  label: "失物招领处 v2",
  renderer: "v2",
  status: "candidate",
  spec: lostPropertyStationV2Game,
  extension: lostPropertyRendererExtension,
};
