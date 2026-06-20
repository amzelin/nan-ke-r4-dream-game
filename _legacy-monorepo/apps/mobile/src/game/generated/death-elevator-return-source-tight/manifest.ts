import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const deathElevatorReturnSourceTightManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "death-elevator-return-source-tight",
  label: "临终电梯归处",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["death-elevator-return-source-tight"],
};
