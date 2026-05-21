import type { ReactNode } from "react";
import { View } from "react-native";
import type { DreamObjectRenderContext, DreamRendererExtension } from "./dream-renderer-extension";
import type { PixelDreamV3GameSpec } from "./pixel-dream-v3-runtime-types";

const v3LabPalette = {
  skyTop: "#111827",
  skyBottom: "#20263a",
  far: "#2b3347",
  mid: "#3f4658",
  tileDark: "#17131a",
  tileMid: "#2b2230",
  tileLight: "#7e6a7c",
  accent: "#f7d37a",
  glow: "#93c5fd",
  shadow: "#060914",
  text: "#f8fafc",
};

function Box({ children, context }: { children?: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function flagAge(context: DreamObjectRenderContext, flag: string) {
  const startedAt = context.activeFlags[flag];
  return typeof startedAt === "number" ? Math.max(0, context.now - startedAt) : 0;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function px(value: number, scale: number) {
  return value * scale;
}

function EmptyHotspot({ context }: { context: DreamObjectRenderContext }) {
  return <Box context={context} />;
}

function MusicRoomCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale } = context;
  const p = clamp01(flagAge(context, "keys_grown") / 1000);
  const windowP = clamp01(flagAge(context, "window_seen") / 1200);
  const keyZones = (level.walkableZones ?? []).filter((zone) => zone.id.startsWith("key-step"));

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#171d2b", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#252d3d", height: px(300, scale), left: 0, position: "absolute", top: px(58, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#2a201b", height: px(120, scale), left: 0, position: "absolute", top: px(level.groundY, scale), width: px(level.width, scale) }} />

      <View style={{ backgroundColor: "#1d3327", borderColor: "#7c6547", borderWidth: px(3, scale), height: px(118, scale), left: px(680, scale), position: "absolute", top: px(126, scale), width: px(340, scale) }} />
      {[0, 1, 2, 3, 4].map((index) => (
        <View key={`staff-${index}`} style={{ backgroundColor: "#c8d1c5", height: px(2, scale), left: px(720, scale), opacity: 0.32 + windowP * 0.22, position: "absolute", top: px(154 + index * 16, scale), width: px(230 + windowP * 68, scale) }} />
      ))}

      <View style={{ backgroundColor: "#111827", borderColor: "#64748b", borderWidth: px(4, scale), height: px(190, scale), left: px(1030, scale), overflow: "hidden", position: "absolute", top: px(76, scale), width: px(142, scale) }}>
        <View style={{ backgroundColor: "#263144", height: px(80 + windowP * 48, scale), left: 0, position: "absolute", top: px(118 - windowP * 58, scale), width: px(142, scale) }} />
        <View style={{ backgroundColor: "#dbeafe", height: px(3, scale), left: 0, opacity: 0.35, position: "absolute", top: px(118 - windowP * 58, scale), width: px(142, scale) }} />
      </View>

      <View style={{ backgroundColor: "#30231f", borderColor: "#4b382f", borderWidth: px(3, scale), height: px(162, scale), left: px(245, scale), position: "absolute", top: px(286, scale), width: px(370, scale) }} />
      <View style={{ backgroundColor: "#49362c", height: px(34, scale), left: px(270, scale), position: "absolute", top: px(310, scale), width: px(320, scale) }} />
      <View style={{ backgroundColor: "#140f0d", height: px(12, scale), left: px(270, scale), position: "absolute", top: px(394, scale), width: px(320, scale) }} />

      {Array.from({ length: 12 }).map((_, index) => {
        const zone = keyZones[index];
        const originX = 298 + index * 23;
        const originY = 360;
        const targetX = zone?.x ?? originX;
        const targetY = zone?.y ?? originY;
        const x = originX + (targetX - originX) * p;
        const y = originY + (targetY - originY) * p;
        const width = 19 + ((zone?.width ?? 44) - 19) * p;
        return (
          <View key={`key-${index}`} style={{ backgroundColor: "#f2ead8", borderColor: "#c9bea8", borderWidth: px(1, scale), height: px(11, scale), left: px(x, scale), position: "absolute", top: px(y, scale), width: px(width, scale) }} />
        );
      })}
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={`black-key-${index}`} style={{ backgroundColor: "#111318", height: px(12, scale), left: px(314 + index * 31, scale), position: "absolute", top: px(352 - p * 5, scale), width: px(12, scale) }} />
      ))}
    </Box>
  );
}

function PaperBridgeCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale } = context;
  const p = clamp01(flagAge(context, "paper_unfolded") / 950);
  const seen = clamp01(flagAge(context, "bell_seen") / 1200);
  const zones = (level.walkableZones ?? []).filter((zone) => zone.id.startsWith("paper-fold"));

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#151923", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#232d3f", height: px(300, scale), left: 0, position: "absolute", top: px(58, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#2c2630", height: px(120, scale), left: 0, position: "absolute", top: px(level.groundY, scale), width: px(level.width, scale) }} />
      {[0, 1, 2, 3].map((index) => (
        <View key={`shelf-${index}`} style={{ backgroundColor: "#5b4b57", height: px(12, scale), left: px(160 + index * 230, scale), position: "absolute", top: px(154 + index * 28, scale), width: px(170, scale) }} />
      ))}

      <View style={{ backgroundColor: "#eee5d5", borderColor: "#b8a990", borderWidth: px(3, scale), height: px(94, scale), left: px(266, scale), position: "absolute", top: px(352, scale), width: px(170, scale) }} />
      <View style={{ backgroundColor: "#d8cbb7", height: px(3, scale), left: px(286, scale), position: "absolute", top: px(390, scale), width: px(130, scale) }} />
      <View style={{ backgroundColor: "#d8cbb7", height: px(3, scale), left: px(286, scale), position: "absolute", top: px(408, scale), width: px(102, scale) }} />

      {zones.map((zone, index) => {
        const startX = 348 + index * 10;
        const startY = 360 + index * 5;
        const x = startX + (zone.x - startX) * p;
        const y = startY + (zone.y - startY) * p;
        return (
          <View key={zone.id} style={{ backgroundColor: index % 2 === 0 ? "#f3eadb" : "#ded3c2", borderColor: "#b8a990", borderWidth: px(1, scale), height: px(10, scale), left: px(x, scale), opacity: 0.35 + p * 0.65, position: "absolute", top: px(y, scale), width: px(zone.width, scale) }} />
        );
      })}

      <View style={{ backgroundColor: "#111827", borderColor: "#7c8798", borderWidth: px(4, scale), height: px(170, scale), left: px(970, scale), overflow: "hidden", position: "absolute", top: px(104, scale), width: px(138, scale) }}>
        <View style={{ backgroundColor: "#6ee7b7", height: px(4, scale), left: px(12, scale), opacity: 0.2 + seen * 0.45, position: "absolute", top: px(98 - seen * 28, scale), width: px(108, scale) }} />
        <View style={{ backgroundColor: "#facc15", borderRadius: px(999, scale), height: px(22 + seen * 12, scale), left: px(54, scale), opacity: 0.4 + seen * 0.45, position: "absolute", top: px(70 - seen * 16, scale), width: px(22 + seen * 12, scale) }} />
      </View>
    </Box>
  );
}

export const v3KeyStairTestGame: PixelDreamV3GameSpec = {
  id: "v3-key-stair-lab",
  rendererVersion: "v3",
  title: "V3 琴键可走表面实验",
  subtitle: "测试 one-way platform、延迟启用碰撞和 debug overlay",
  player: {
    label: "我",
    startLevelId: "music-room",
  },
  levels: [
    {
      id: "music-room",
      name: "音乐教室",
      objective: "靠近钢琴互动，等白键本体伸成路，再从下方跳上去；站上去后按下可以落下。",
      width: 1320,
      groundY: 448,
      startX: 130,
      palette: v3LabPalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "wood_floor", x: 0, y: 448, columns: 42, rows: 4 }] }],
      walkableZones: [
        { id: "key-step-1", x: 520, y: 410, width: 54, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 1" },
        { id: "key-step-2", x: 570, y: 396, width: 54, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 2" },
        { id: "key-step-3", x: 620, y: 382, width: 56, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 3" },
        { id: "key-step-4", x: 672, y: 367, width: 58, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 4" },
        { id: "key-step-5", x: 728, y: 350, width: 60, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 5" },
        { id: "key-step-6", x: 786, y: 333, width: 64, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 6" },
        { id: "key-step-7", x: 848, y: 315, width: 70, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 7" },
        { id: "key-step-8", x: 916, y: 296, width: 82, height: 10, visibleWhenFlag: "keys_grown", enableDelayMs: 900, dropThrough: true, debugLabel: "key 8" },
      ],
      objects: [
        { id: "music-room-compositor", sprite: "v3_music_room_compositor", layer: "backdrop", label: "音乐教室", x: 0, y: 0, width: 1320, height: 540, message: "教室像一张尚未弹响的谱。" },
        {
          id: "piano-hotspot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "钢琴",
          x: 250,
          y: 300,
          width: 210,
          height: 130,
          message: "白键在等一个很轻的动作。",
          interaction: {
            triggerFlag: "keys_grown",
            message: "白键从键盘里伸出去，先变成可见的台阶，再变成可踩的路。",
            repeatMessage: "白键已经伸成了一条路。",
          },
        },
        {
          id: "window-hotspot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "高处的窗",
          x: 930,
          y: 224,
          width: 140,
          height: 120,
          message: "窗外像另一段谱。",
          visibleWhenFlag: "keys_grown",
          interaction: {
            triggerFlag: "window_seen",
            message: "你站在琴键高处，窗外的横线像舞台一样抬起来。",
            repeatMessage: "窗外的线还悬在那里。",
          },
        },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1125, range: 110, label: "离开教室", message: "你从琴键尽头离开。", requiresFlag: "window_seen", requiresMessage: "先沿琴键走到高处看看窗外。" },
    },
  ],
  endings: [{ id: "done", title: "V3 walkable surface", text: "琴键的可见表面和可踩区域已经对齐。" }],
};

export const v3PaperBridgeTestGame: PixelDreamV3GameSpec = {
  id: "v3-paper-bridge-lab",
  rendererVersion: "v3",
  title: "V3 纸桥可走表面实验",
  subtitle: "非琴键样本，避免 walkable surface 固化成音乐教室模板",
  player: {
    label: "我",
    startLevelId: "paper-room",
  },
  levels: [
    {
      id: "paper-room",
      name: "纸页房间",
      objective: "触碰桌上的纸，等折页展开后跳上去；站在纸页上按下可以落下。",
      width: 1260,
      groundY: 448,
      startX: 150,
      palette: v3LabPalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "wood_floor", x: 0, y: 448, columns: 40, rows: 4 }] }],
      walkableZones: [
        { id: "paper-fold-1", x: 482, y: 410, width: 88, height: 10, visibleWhenFlag: "paper_unfolded", enableDelayMs: 850, dropThrough: true, debugLabel: "fold 1" },
        { id: "paper-fold-2", x: 560, y: 388, width: 96, height: 10, visibleWhenFlag: "paper_unfolded", enableDelayMs: 850, dropThrough: true, debugLabel: "fold 2" },
        { id: "paper-fold-3", x: 648, y: 365, width: 104, height: 10, visibleWhenFlag: "paper_unfolded", enableDelayMs: 850, dropThrough: true, debugLabel: "fold 3" },
        { id: "paper-fold-4", x: 744, y: 342, width: 112, height: 10, visibleWhenFlag: "paper_unfolded", enableDelayMs: 850, dropThrough: true, debugLabel: "fold 4" },
        { id: "paper-fold-5", x: 850, y: 318, width: 122, height: 10, visibleWhenFlag: "paper_unfolded", enableDelayMs: 850, dropThrough: true, debugLabel: "fold 5" },
      ],
      objects: [
        { id: "paper-room-compositor", sprite: "v3_paper_bridge_compositor", layer: "backdrop", label: "纸页房间", x: 0, y: 0, width: 1260, height: 540, message: "房间里的纸像一座还没打开的桥。" },
        {
          id: "paper-hotspot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "折起的纸",
          x: 266,
          y: 338,
          width: 170,
          height: 110,
          message: "纸页紧紧压在桌边。",
          interaction: {
            triggerFlag: "paper_unfolded",
            message: "纸页从桌边一层层展开，像临时铺出的桥。",
            repeatMessage: "纸桥已经展开。",
          },
        },
        {
          id: "bell-window-hotspot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "远处小铃",
          x: 936,
          y: 214,
          width: 150,
          height: 120,
          message: "窗里悬着一个很小的铃。",
          visibleWhenFlag: "paper_unfolded",
          interaction: {
            triggerFlag: "bell_seen",
            message: "你踩着纸页靠近窗，铃的光从窗内浮起。",
            repeatMessage: "铃光停在窗里。",
          },
        },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1090, range: 110, label: "离开纸房间", message: "纸页桥把你送到房间另一边。", requiresFlag: "bell_seen", requiresMessage: "先沿纸页桥看见窗里的铃。" },
    },
  ],
  endings: [{ id: "done", title: "V3 non-template walkable surface", text: "可走表面能力没有被固定成琴键模板。" }],
};

export const v3WalkableTestExtension: DreamRendererExtension = {
  id: "v3-walkable-test-extension",
  gameId: "v3-key-stair-lab",
  needsContinuousClock: true,
  objectSprites: {
    v3_music_room_compositor: (context) => <MusicRoomCompositor context={context} />,
    v3_paper_bridge_compositor: (context) => <PaperBridgeCompositor context={context} />,
    v3_empty_hotspot: (context) => <EmptyHotspot context={context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("piano")) return "触摸钢琴";
    if (object.id.includes("window")) return "看窗";
    if (object.id.includes("paper")) return "展开纸";
    if (object.id.includes("bell")) return "看铃";
    return undefined;
  },
};

export const v3PaperBridgeTestExtension: DreamRendererExtension = {
  ...v3WalkableTestExtension,
  id: "v3-paper-bridge-test-extension",
  gameId: "v3-paper-bridge-lab",
};
