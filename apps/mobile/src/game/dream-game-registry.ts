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
import type { PixelDreamV3GameSpec } from "./pixel-dream-v3-runtime-types";
import {
  v3BusWindowFrameTestExtension,
  v3BusWindowFrameTestGame,
  v3ElevatorFrameTestExtension,
  v3ElevatorFrameTestGame,
} from "./pixel-dream-v3-occluding-frame-test";
import {
  v3FlowerUnfoldEffectsTestExtension,
  v3FlowerUnfoldEffectsTestGame,
  v3LeafBirdsTimelineTestExtension,
  v3LeafBirdsTimelineTestGame,
} from "./pixel-dream-v3-motion-effects-test";
import { v3KeyStairTestGame, v3PaperBridgeTestExtension, v3PaperBridgeTestGame, v3WalkableTestExtension } from "./pixel-dream-v3-walkable-test";
import { dreamDescriptions } from "./dream-game-descriptions";
import { generatedManifests } from "./generated";
import { generatedV3Manifests } from "./generated-v3";

export type PixelDreamRegistryEntry =
  | {
      id: string;
      label: string;
      renderer: "v3";
      spec: PixelDreamV3GameSpec;
      extension?: DreamRendererExtension;
      aliases?: string[];
      description?: string;
      quality?: "excellent";
    }
  | {
      id: string;
      label: string;
      renderer: "v2";
      spec: PixelDreamV2GameSpec;
      extension?: DreamRendererExtension;
      aliases?: string[];
      description?: string;
      quality?: "excellent";
    }
  | {
      id: string;
      label: string;
      renderer: "v1";
      spec: PixelDreamGameSpec;
      aliases?: string[];
      description?: string;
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
  "music-classroom-stair-keys-v61-v2",
  "freezer-snow-house-v61-v2",
  "hospital-drip-moon-v61-v2",
  "v3-key-stair-lab",
  "v3-paper-bridge-lab",
  "v3-elevator-frame-lab",
  "v3-bus-window-frame-lab",
  "v3-leaf-birds-timeline-lab",
  "v3-flower-unfold-effects-lab",
  "v3-assembled-smoke-lab",
  "glass-library-v3-llm-smoke-lab",
  "paint-corridor-playground-v3-skybrush-lab",
  "school-moon-swing-v3-scale-lab",
  "suspended-lantern-platform-v3-motion-law-lab",
  "detached-bell-corridor-v3-motion-law-lab",
  "lantern-ticket-shadow-stairs-v3-narrative-lab",
  "clock-theater-rotating-seats-v3-narrative-lab",
  "r3r1-paper-moth-library-lab",
  "r3r1-rain-elevator-window-lab",
  "r3r1-soup-bridge-canteen-lab",
  "r3r2-mask-parade-mirror-lab",
  "r3r2-ferry-window-aquarium-lab",
  "r3r2-ash-hair-courtyard-lab",
  "r3r3-postbox-sorting-room-lab",
  "r3r3-giant-hand-thread-classroom-lab",
  "r3r3-greenhouse-map-rain-lab",
  "r3lite-cinema-station-three-scenes-lab",
  "r3lite-bookstore-parcel-three-scenes-lab",
  "saturn-highway-renderer-v2",
  "leaf-birds-side-scroller",
  "saturn-highway-side-scroller-legacy",
]);

const excellentPixelDreamEntryIds = new Set([
  "midnight-photo-studio-v2",
  "school-giant-snow-tree-motion-v2",
  "death-elevator-return-cabin-readable-v1",
  "night-bus-sea-window-runtime-v6-v2",
  "music-classroom-stair-keys-v61-v2",
  "lantern-ticket-shadow-stairs-v3-narrative-lab",
  "clock-theater-rotating-seats-v3-narrative-lab",
  "saturn-highway-renderer-v2",
  "leaf-birds-side-scroller",
]);

const defaultPixelDreamEntryId = "midnight-photo-studio-v2";

const unmarkedPixelDreamRegistryEntries: PixelDreamRegistryEntry[] = [
  {
    id: v3KeyStairTestGame.id,
    label: "V3 琴键表面实验",
    renderer: "v3",
    spec: v3KeyStairTestGame,
    extension: v3WalkableTestExtension,
    aliases: ["v3-key-stair", "v3-walkable"],
    description: "Renderer V3 Phase 2 手写测试样本：钢琴白键本体伸成可走表面，用于验证 one-way platform、按下落下、碰撞延迟启用和 debug overlay。",
  },
  {
    id: v3PaperBridgeTestGame.id,
    label: "V3 纸桥表面实验",
    renderer: "v3",
    spec: v3PaperBridgeTestGame,
    extension: v3PaperBridgeTestExtension,
    aliases: ["v3-paper-bridge"],
    description: "Renderer V3 Phase 2 手写测试样本：折纸展开成可走表面，用于确认 walkable surface 能力不是琴键模板。",
  },
  {
    id: v3ElevatorFrameTestGame.id,
    label: "V3 电梯遮挡实验",
    renderer: "v3",
    spec: v3ElevatorFrameTestGame,
    extension: v3ElevatorFrameTestExtension,
    aliases: ["v3-elevator-frame", "v3-occluding-frame"],
    description: "Renderer V3 Phase 3 手写测试样本：电梯门框裁剪门外人物、光线和门板动画，用于验证 occluding_frame。",
  },
  {
    id: v3BusWindowFrameTestGame.id,
    label: "V3 夜车窗框实验",
    renderer: "v3",
    spec: v3BusWindowFrameTestGame,
    extension: v3BusWindowFrameTestExtension,
    aliases: ["v3-bus-window-frame"],
    description: "Renderer V3 Phase 3 手写测试样本：窗外海面、雨线、月亮只在车窗内运动，用于验证 bounded dynamic background。",
  },
  {
    id: v3LeafBirdsTimelineTestGame.id,
    label: "V3 树叶飞鸟时间线",
    renderer: "v3",
    spec: v3LeafBirdsTimelineTestGame,
    extension: v3LeafBirdsTimelineTestExtension,
    aliases: ["v3-leaf-birds-timeline"],
    description: "Renderer V3 Phase 4 手写测试样本：树叶从树冠连续飞成鸟，用于验证 continuous_motion_timeline 和主体绑定粒子。",
  },
  {
    id: v3FlowerUnfoldEffectsTestGame.id,
    label: "V3 花瓣展开特效",
    renderer: "v3",
    spec: v3FlowerUnfoldEffectsTestGame,
    extension: v3FlowerUnfoldEffectsTestExtension,
    aliases: ["v3-flower-unfold-effects"],
    description: "Renderer V3 Phase 4 手写测试样本：花瓣逐层展开，光晕和粒子绑定花床而不是全局滤镜。",
  },
  ...generatedManifests.map(
    (manifest): PixelDreamRegistryEntry => ({
      id: manifest.id,
      label: manifest.label,
      renderer: "v2",
      spec: manifest.spec,
      extension: manifest.extension,
      aliases: uniqueAliases([manifest.slug, ...(manifest.aliases ?? [])]),
      description: dreamDescriptions[manifest.slug] ?? dreamDescriptions[manifest.id],
    }),
  ),
  ...generatedV3Manifests.map(
    (manifest): PixelDreamRegistryEntry => ({
      id: manifest.id,
      label: manifest.label,
      renderer: "v3",
      spec: manifest.spec,
      extension: manifest.extension,
      aliases: uniqueAliases([manifest.slug, ...(manifest.aliases ?? [])]),
      description: dreamDescriptions[manifest.slug] ?? dreamDescriptions[manifest.id],
    }),
  ),
  deepseaMallVisualEntry,
  {
    id: paperOrchardV2Game.id,
    label: "纸果园 v2",
    renderer: "v2",
    spec: paperOrchardV2Game,
    aliases: ["paper-orchard", "paper"],
    description: dreamDescriptions["paper-orchard"],
  },
  {
    id: rainBusStopLoopV2Game.id,
    label: "雨夜站牌 loop v2",
    renderer: "v2",
    spec: rainBusStopLoopV2Game,
    aliases: ["rain-bus-stop", "rain"],
    description: dreamDescriptions["rain-bus-stop"],
  },
  {
    id: saturnHighwayV2Game.id,
    label: "公路土星 v2",
    renderer: "v2",
    spec: saturnHighwayV2Game,
    aliases: ["saturn-v2"],
    description: dreamDescriptions["saturn-highway-v2"],
  },
  {
    id: samplePixelDreamGame.id,
    label: "树叶变鸟 v1",
    renderer: "v1",
    spec: samplePixelDreamGame,
    aliases: ["trees"],
    description: dreamDescriptions.trees,
  },
  {
    id: saturnHighwayPixelDreamGame.id,
    label: "公路土星 v1",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGame,
    aliases: ["saturn-v1"],
    description: dreamDescriptions["saturn-v1"],
  },
  {
    id: saturnHighwayPixelDreamGameLegacy.id,
    label: "公路土星旧版",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGameLegacy,
    aliases: ["saturn-legacy"],
    description: dreamDescriptions["saturn-legacy"],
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

  const matchedEntry = allPixelDreamRegistryEntries.find((entry) => entry.id === dreamParam || entry.aliases?.includes(dreamParam));
  return matchedEntry?.id ?? defaultPixelDreamEntryId;
}

function uniqueAliases(aliases: string[]) {
  return Array.from(new Set(aliases));
}
