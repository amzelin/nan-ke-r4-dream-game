import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const deathElevatorReturnRuntimeV6CompositorManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "death-elevator-return-runtime-v6-compositor",
  label: "临终电梯归处 runtime v6",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["death-elevator-return-runtime-v6-compositor"],
};
