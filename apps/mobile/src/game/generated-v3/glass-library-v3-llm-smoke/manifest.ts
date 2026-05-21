import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const glassLibraryV3LlmSmokeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "glass-library-v3-llm-smoke",
  label: "V3 LLM 烟测：玻璃图书馆",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["glass-library-v3-llm-smoke"],
};
