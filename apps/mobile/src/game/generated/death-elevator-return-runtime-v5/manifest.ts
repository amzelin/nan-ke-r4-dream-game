import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const deathElevatorReturnRuntimeV5Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "death-elevator-return-runtime-v5",
  label: "临终电梯归处 runtime v5",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["death-elevator-return-runtime-v5"],
};
