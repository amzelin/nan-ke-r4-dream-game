import type { ReactNode } from "react";
import { View } from "react-native";
import type { DreamObjectRenderContext, DreamRendererExtension } from "./dream-renderer-extension";
import { V3OccludingFrame } from "./pixel-dream-v3-primitives";
import type { PixelDreamV3GameSpec } from "./pixel-dream-v3-runtime-types";

const framePalette = {
  skyTop: "#070b12",
  skyBottom: "#161c2a",
  far: "#20283a",
  mid: "#343b4d",
  tileDark: "#0b0f17",
  tileMid: "#1f2937",
  tileLight: "#64748b",
  accent: "#facc15",
  glow: "#93c5fd",
  shadow: "#020617",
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

function ElevatorFrameCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale } = context;
  const opened = clamp01(flagAge(context, "panel_pressed") / 1100);
  const warm = clamp01(flagAge(context, "door_approached") / 1400);
  const courierTravel = clamp01((flagAge(context, "panel_pressed") - 420) / 1700);
  const frame = { x: 420, y: 104, width: 360, height: 286 };

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#05070c", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#1e293b", borderColor: "#64748b", borderWidth: px(6, scale), height: px(384, scale), left: px(220, scale), position: "absolute", top: px(64, scale), width: px(820, scale) }} />
      <View style={{ backgroundColor: "#111827", height: px(82, scale), left: px(220, scale), position: "absolute", top: px(392, scale), width: px(820, scale) }} />

      <V3OccludingFrame frame={frame} scale={scale} backgroundColor="#020617" borderColor="#94a3b8" borderWidth={7} depthColor="rgba(2, 6, 23, 0.86)">
        <View style={{ backgroundColor: "#020617", height: "100%", left: 0, position: "absolute", top: 0, width: "100%" }} />
        <View style={{ backgroundColor: "#facc15", height: px(286, scale), left: 0, opacity: 0.06 + warm * 0.28, position: "absolute", top: 0, width: px(360, scale) }} />
        <View style={{ backgroundColor: "#38bdf8", height: px(92, scale), left: px(330 - courierTravel * 260, scale), opacity: opened > 0.3 && courierTravel < 1 ? 0.85 : 0, position: "absolute", top: px(142, scale), width: px(34, scale) }} />
        <View style={{ backgroundColor: "#f97316", height: px(26, scale), left: px(352 - courierTravel * 260, scale), opacity: opened > 0.3 && courierTravel < 1 ? 0.8 : 0, position: "absolute", top: px(168, scale), width: px(26, scale) }} />
        <View style={{ backgroundColor: "#d8b4fe", height: px(86, scale), left: px(265 - warm * 72, scale), opacity: warm, position: "absolute", top: px(150, scale), width: px(38, scale) }} />
        <View style={{ backgroundColor: "#f5e0cf", borderRadius: px(999, scale), height: px(28, scale), left: px(270 - warm * 72, scale), opacity: warm, position: "absolute", top: px(118, scale), width: px(28, scale) }} />
        <View style={{ backgroundColor: "#334155", height: px(286, scale), left: px(-opened * 62, scale), position: "absolute", top: 0, width: px(178, scale) }} />
        <View style={{ backgroundColor: "#334155", height: px(286, scale), left: px(182 + opened * 62, scale), position: "absolute", top: 0, width: px(178, scale) }} />
        <View style={{ backgroundColor: "#0f172a", height: px(286, scale), left: px(178 - opened * 62, scale), opacity: 0.72, position: "absolute", top: 0, width: px(6, scale) }} />
      </V3OccludingFrame>

      <View style={{ backgroundColor: "#0f172a", borderColor: "#64748b", borderWidth: px(3, scale), height: px(128, scale), left: px(836, scale), position: "absolute", top: px(190, scale), width: px(78, scale) }} />
      <View style={{ backgroundColor: "#22c55e", borderRadius: px(999, scale), height: px(16, scale), left: px(867, scale), opacity: 0.7 + opened * 0.3, position: "absolute", top: px(226, scale), width: px(16, scale) }} />
      <View style={{ backgroundColor: "#475569", borderRadius: px(999, scale), height: px(16, scale), left: px(867, scale), position: "absolute", top: px(264, scale), width: px(16, scale) }} />
    </Box>
  );
}

function BusWindowFrameCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale, now } = context;
  const sea = clamp01(flagAge(context, "window_touched") / 1500);
  const frame = { x: 360, y: 118, width: 620, height: 188 };

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#07111e", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#273142", borderColor: "#475569", borderWidth: px(6, scale), height: px(324, scale), left: px(150, scale), position: "absolute", top: px(92, scale), width: px(1120, scale) }} />
      <View style={{ backgroundColor: "#1e293b", height: px(68, scale), left: px(150, scale), position: "absolute", top: px(410, scale), width: px(1120, scale) }} />

      <V3OccludingFrame frame={frame} scale={scale} backgroundColor="#101d34" borderColor="#64748b" borderWidth={8} depthColor="rgba(8, 13, 33, 0.84)">
        <View style={{ backgroundColor: "#101d34", height: "100%", left: 0, position: "absolute", top: 0, width: "100%" }} />
        <View style={{ backgroundColor: "#263144", height: px(72, scale), left: 0, position: "absolute", top: px(116 - sea * 58, scale), width: px(620, scale) }} />
        <View style={{ backgroundColor: "#145c73", height: px(38 + sea * 86, scale), left: 0, position: "absolute", top: px(150 - sea * 76, scale), width: px(620, scale) }} />
        <View style={{ backgroundColor: "#94e2f2", height: px(3, scale), left: 0, opacity: 0.35 + sea * 0.36, position: "absolute", top: px(148 - sea * 76, scale), width: px(620, scale) }} />
        <View style={{ backgroundColor: "#dbeafe", borderRadius: px(999, scale), height: px(34, scale), left: px(500 - sea * 40, scale), opacity: 0.85 - sea * 0.35, position: "absolute", top: px(42 + sea * 26, scale), width: px(34, scale) }} />
        {Array.from({ length: 16 }).map((_, index) => {
          const x = (index * 57 + (now / 28) % 57) % 620;
          return <View key={`rain-${index}`} style={{ backgroundColor: "#93c5fd", height: px(38, scale), left: px(x, scale), opacity: 0.15 + sea * 0.1, position: "absolute", top: px(18 + (index % 5) * 24, scale), transform: [{ rotate: "-12deg" }], width: px(2, scale) }} />;
        })}
        <View style={{ backgroundColor: "#64748b", height: px(188, scale), left: px(206, scale), position: "absolute", top: 0, width: px(5, scale) }} />
        <View style={{ backgroundColor: "#64748b", height: px(188, scale), left: px(414, scale), position: "absolute", top: 0, width: px(5, scale) }} />
      </V3OccludingFrame>

      {Array.from({ length: 7 }).map((_, index) => (
        <View key={`seat-${index}`} style={{ backgroundColor: "#334155", borderColor: "#64748b", borderWidth: px(2, scale), height: px(58, scale), left: px(220 + index * 124, scale), position: "absolute", top: px(352, scale), width: px(76, scale) }} />
      ))}
    </Box>
  );
}

export const v3ElevatorFrameTestGame: PixelDreamV3GameSpec = {
  id: "v3-elevator-frame-lab",
  rendererVersion: "v3",
  title: "V3 电梯遮挡框架实验",
  subtitle: "测试门缝、人物、暖光被稳定限制在电梯门框内",
  player: { label: "我", startLevelId: "elevator-cabin" },
  levels: [
    {
      id: "elevator-cabin",
      name: "电梯轿厢",
      objective: "先按右侧按钮，再靠近门缝。观察人物和暖光是否被门框稳定遮挡。",
      width: 1200,
      groundY: 448,
      startX: 300,
      palette: framePalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "cabin_floor", x: 0, y: 448, columns: 38, rows: 4 }] }],
      occludingFrames: [{ id: "elevator-door-frame", x: 420, y: 104, width: 360, height: 286, debugLabel: "elevator frame" }],
      objects: [
        { id: "elevator-frame-compositor", sprite: "v3_elevator_frame_compositor", layer: "backdrop", label: "电梯轿厢", x: 0, y: 0, width: 1200, height: 540, message: "电梯门像一个黑色的边界。" },
        { id: "panel-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "按钮面板", x: 805, y: 184, width: 120, height: 142, message: "按钮是亮的。", interaction: { triggerFlag: "panel_pressed", message: "门只开出一道缝，外卖小哥从缝后的黑暗经过。", repeatMessage: "门缝还开着。" } },
        { id: "door-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "门缝", x: 500, y: 210, width: 150, height: 160, message: "门缝里有一点空气。", visibleWhenFlag: "panel_pressed", interaction: { triggerFlag: "door_approached", message: "你靠近门缝，老奶奶和暖光都只从门框里出现。", repeatMessage: "暖光停在门框里面。" } },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1035, range: 120, label: "结束实验", message: "遮挡框架实验结束。", requiresFlag: "door_approached", requiresMessage: "先靠近门缝观察遮挡。" },
    },
  ],
  endings: [{ id: "done", title: "V3 occluding frame", text: "门框遮挡关系成立。" }],
};

export const v3BusWindowFrameTestGame: PixelDreamV3GameSpec = {
  id: "v3-bus-window-frame-lab",
  rendererVersion: "v3",
  title: "V3 夜车窗框实验",
  subtitle: "测试海面、雨线、月亮被稳定限制在车窗内",
  player: { label: "我", startLevelId: "bus-cabin" },
  levels: [
    {
      id: "bus-cabin",
      name: "夜车车厢",
      objective: "靠近车窗互动，观察海面上升和雨线是否只在窗框内运动。",
      width: 1320,
      groundY: 448,
      startX: 250,
      palette: framePalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "cabin_floor", x: 0, y: 448, columns: 42, rows: 4 }] }],
      occludingFrames: [{ id: "bus-window-frame", x: 360, y: 118, width: 620, height: 188, debugLabel: "bus window" }],
      objects: [
        { id: "bus-window-compositor", sprite: "v3_bus_window_frame_compositor", layer: "backdrop", label: "夜车车厢", x: 0, y: 0, width: 1320, height: 540, message: "车窗是一块会移动的海。" },
        { id: "window-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "车窗", x: 430, y: 260, width: 260, height: 110, message: "窗玻璃很冷。", interaction: { triggerFlag: "window_touched", message: "海面从窗框底部升上来，但车厢没有被淹没。", repeatMessage: "海面还停在窗框里。" } },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1120, range: 120, label: "结束实验", message: "车窗框架实验结束。", requiresFlag: "window_touched", requiresMessage: "先触碰车窗观察框内变化。" },
    },
  ],
  endings: [{ id: "done", title: "V3 bounded background", text: "窗内动态背景被稳定限制。" }],
};

const frameObjectSprites = {
  v3_elevator_frame_compositor: (context: DreamObjectRenderContext) => <ElevatorFrameCompositor context={context} />,
  v3_bus_window_frame_compositor: (context: DreamObjectRenderContext) => <BusWindowFrameCompositor context={context} />,
  v3_empty_hotspot: (context: DreamObjectRenderContext) => <EmptyHotspot context={context} />,
};

export const v3ElevatorFrameTestExtension: DreamRendererExtension = {
  id: "v3-elevator-frame-test-extension",
  gameId: "v3-elevator-frame-lab",
  needsContinuousClock: true,
  objectSprites: frameObjectSprites,
  getActionLabel: (object) => {
    if (object.id.includes("panel")) return "按按钮";
    if (object.id.includes("door")) return "靠近门缝";
    return undefined;
  },
};

export const v3BusWindowFrameTestExtension: DreamRendererExtension = {
  id: "v3-bus-window-frame-test-extension",
  gameId: "v3-bus-window-frame-lab",
  needsContinuousClock: true,
  objectSprites: frameObjectSprites,
  getActionLabel: (object) => {
    if (object.id.includes("window")) return "触碰车窗";
    return undefined;
  },
};
