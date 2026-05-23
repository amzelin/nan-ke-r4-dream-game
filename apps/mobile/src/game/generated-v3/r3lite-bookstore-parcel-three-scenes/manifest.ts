import type { DreamGameV3Manifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const r3liteBookstoreParcelThreeScenesV3Manifest: DreamGameV3Manifest = {
  id: gameSpec.id,
  slug: "r3lite-bookstore-parcel-three-scenes",
  label: "R3.2 书店快递柜邮轮厨房",
  renderer: "v3",
  status: "candidate",
  spec: gameSpec,
  extension: dreamRendererExtension,
  aliases: ["r3lite-bookstore-parcel-three-scenes"],
};
