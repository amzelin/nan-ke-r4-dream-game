import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const deathElevatorReturnV4LlmManifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "death-elevator-return-v4-llm",
  label: "临终电梯归处 v4 LLM",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["death-elevator-return-v4-llm"],
};
