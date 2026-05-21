import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const mirrorWaitingRoomV3DirectorSmokeV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "mirror-waiting-room-v3-director-smoke",
  label: "V3 Mirror Waiting Room Smoke",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["mirror-waiting-room-v3-director-smoke"],
};
