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
import { generatedManifests } from "./generated";

export type PixelDreamRegistryEntry =
  | {
      id: string;
      label: string;
      renderer: "v2";
      spec: PixelDreamV2GameSpec;
      extension?: DreamRendererExtension;
      aliases?: string[];
      quality?: "excellent";
    }
  | {
      id: string;
      label: string;
      renderer: "v1";
      spec: PixelDreamGameSpec;
      aliases?: string[];
      quality?: "excellent";
    };

const deepseaMallVisualEntry: PixelDreamRegistryEntry = {
  id: deepseaMallV2Game.id,
  label: "深海商场 v2",
  renderer: "v2",
  spec: deepseaMallV2Game,
  aliases: ["deepsea", "deepsea-mall"],
};

const visiblePixelDreamEntryIds = new Set([
  "lost-property-station-v2",
  "midnight-photo-studio-v2",
  "midnight-laundry-v2",
  "school-snow-giant-director-v2",
  "school-giant-snow-tree-motion-v2",
  "death-elevator-return-cabin-readable-v1",
  "mirror-barbershop-runtime-v6-v2",
  "night-bus-sea-window-runtime-v6-v2",
  "glass-corridor-giant-doctor-v6-v2",
  "library-tide-drawer-v622-threshold-stable-v2",
  "cinema-rain-screen-v623-stable-v2",
  "convenience-store-receipt-road-v623-stable-v2",
  "clock-stair-courtyard-v623-stream-fallback-v2",
  "library-tide-drawer-v623-stream-retest-v2",
  "saturn-highway-renderer-v2",
  "leaf-birds-side-scroller",
  "saturn-highway-side-scroller-legacy",
]);

const excellentPixelDreamEntryIds = new Set([
  "midnight-photo-studio-v2",
  "school-giant-snow-tree-motion-v2",
  "death-elevator-return-cabin-readable-v1",
  "night-bus-sea-window-runtime-v6-v2",
  "saturn-highway-renderer-v2",
  "leaf-birds-side-scroller",
]);

const defaultPixelDreamEntryId = "midnight-photo-studio-v2";

const unmarkedPixelDreamRegistryEntries: PixelDreamRegistryEntry[] = [
  ...generatedManifests.map(
    (manifest): PixelDreamRegistryEntry => ({
      id: manifest.id,
      label: manifest.label,
      renderer: "v2",
      spec: manifest.spec,
      extension: manifest.extension,
      aliases: uniqueAliases([manifest.slug, ...(manifest.aliases ?? [])]),
    }),
  ),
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

export const allPixelDreamRegistryEntries: PixelDreamRegistryEntry[] = unmarkedPixelDreamRegistryEntries.map((entry) => ({
  ...entry,
  quality: excellentPixelDreamEntryIds.has(entry.id) ? "excellent" : undefined,
}));

export const pixelDreamRegistryEntries = allPixelDreamRegistryEntries.filter((entry) => visiblePixelDreamEntryIds.has(entry.id));

export function resolvePixelDreamEntryId(dreamParam?: string) {
  if (!dreamParam) {
    return defaultPixelDreamEntryId;
  }

  const matchedEntry = pixelDreamRegistryEntries.find((entry) => entry.id === dreamParam || entry.aliases?.includes(dreamParam));
  return matchedEntry?.id ?? defaultPixelDreamEntryId;
}

function uniqueAliases(aliases: string[]) {
  return Array.from(new Set(aliases));
}
