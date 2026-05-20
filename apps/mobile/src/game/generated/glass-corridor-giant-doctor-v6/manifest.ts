import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const glassCorridorGiantDoctorV6Manifest: DreamGameManifest = {
  id: gameSpec.id,
  slug: "glass-corridor-giant-doctor-v6",
  label: "玻璃连廊巨人校医",
  renderer: "v2",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["glass-corridor-giant-doctor-v6"],
};
