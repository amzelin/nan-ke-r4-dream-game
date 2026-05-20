import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const mirrorBarbershopRuntimeV6Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "mirror-barbershop-runtime-v6",
  label: "镜中理发店 runtime v6",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["mirror-barbershop-runtime-v6"],
};
