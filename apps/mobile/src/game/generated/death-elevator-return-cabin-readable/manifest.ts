import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const deathElevatorReturnCabinReadableManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "death-elevator-return-cabin-readable",
  label: "临终电梯归处：轿厢视角",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["death-elevator-return-cabin-readable", "death-elevator-readable"],
};
