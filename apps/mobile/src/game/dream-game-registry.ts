import type { DreamRendererExtension } from "./dream-renderer-extension";
import {
  type PixelDreamGameSpec,
  samplePixelDreamGame,
  saturnHighwayPixelDreamGame,
  saturnHighwayPixelDreamGameLegacy,
} from "./pixel-dream-game-spec";
import {
  deepseaMallV2Game,
  paperOrchardV2Game,
  rainBusStopLoopV2Game,
  saturnHighwayV2Game,
  type PixelDreamV2GameSpec,
} from "./pixel-dream-v2-spec";
import { lostPropertyStationManifest, midnightPhotoStudioManifest } from "./generated";

export type PixelDreamRegistryEntry =
  | {
      id: string;
      label: string;
      renderer: "v2";
      spec: PixelDreamV2GameSpec;
      extension?: DreamRendererExtension;
      aliases?: string[];
    }
  | {
      id: string;
      label: string;
      renderer: "v1";
      spec: PixelDreamGameSpec;
      aliases?: string[];
    };

const deepseaMallVisualEntry: PixelDreamRegistryEntry = {
  id: deepseaMallV2Game.id,
  label: "深海商场 v2",
  renderer: "v2",
  spec: deepseaMallV2Game,
  aliases: ["deepsea", "deepsea-mall"],
};

export const pixelDreamRegistryEntries: PixelDreamRegistryEntry[] = [
  {
    id: lostPropertyStationManifest.id,
    label: lostPropertyStationManifest.label,
    renderer: "v2",
    spec: lostPropertyStationManifest.spec,
    extension: lostPropertyStationManifest.extension,
    aliases: ["lost-property", "umbrella", "lost"],
  },
  deepseaMallVisualEntry,
  {
    id: paperOrchardV2Game.id,
    label: "纸果园 v2",
    renderer: "v2",
    spec: paperOrchardV2Game,
    aliases: ["paper-orchard", "paper"],
  },
  {
    id: rainBusStopLoopV2Game.id,
    label: "雨夜站牌 loop v2",
    renderer: "v2",
    spec: rainBusStopLoopV2Game,
    aliases: ["rain-bus-stop", "rain"],
  },
  {
    id: midnightPhotoStudioManifest.id,
    label: midnightPhotoStudioManifest.label,
    renderer: "v2",
    spec: midnightPhotoStudioManifest.spec,
    extension: midnightPhotoStudioManifest.extension,
    aliases: ["photo"],
  },
  {
    id: saturnHighwayV2Game.id,
    label: "公路土星 v2",
    renderer: "v2",
    spec: saturnHighwayV2Game,
    aliases: ["saturn-v2"],
  },
  {
    id: samplePixelDreamGame.id,
    label: "树叶变鸟 v1",
    renderer: "v1",
    spec: samplePixelDreamGame,
    aliases: ["trees"],
  },
  {
    id: saturnHighwayPixelDreamGame.id,
    label: "公路土星 v1",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGame,
    aliases: ["saturn-v1"],
  },
  {
    id: saturnHighwayPixelDreamGameLegacy.id,
    label: "公路土星旧版",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGameLegacy,
    aliases: ["saturn-legacy"],
  },
];

export function resolvePixelDreamEntryId(dreamParam?: string) {
  if (!dreamParam) {
    return deepseaMallVisualEntry.id;
  }

  const matchedEntry = pixelDreamRegistryEntries.find((entry) => entry.id === dreamParam || entry.aliases?.includes(dreamParam));
  return matchedEntry?.id ?? deepseaMallVisualEntry.id;
}
