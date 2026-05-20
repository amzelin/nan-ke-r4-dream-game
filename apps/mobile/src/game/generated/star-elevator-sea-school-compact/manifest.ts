import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const starElevatorSeaSchoolCompactManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "star-elevator-sea-school-compact",
  label: "星座电梯与海水操场",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["star-elevator-sea-school-compact"],
};
