import type { ReactNode } from "react";
import { View } from "react-native";
import type { DreamObjectRenderContext, DreamRendererExtension } from "./dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "./pixel-dream-v3-motion";
import { V3AttachedGlow, V3DriftingMotes, V3LightBeam, V3RisingMotes } from "./pixel-dream-v3-primitives";
import type { PixelDreamV3GameSpec } from "./pixel-dream-v3-runtime-types";

const motionPalette = {
  skyTop: "#111827",
  skyBottom: "#243142",
  far: "#2d3a4f",
  mid: "#46546b",
  tileDark: "#14151b",
  tileMid: "#252836",
  tileLight: "#6f7890",
  accent: "#f6c96b",
  glow: "#a7f3d0",
  shadow: "#05070d",
  text: "#f8fafc",
};

function Box({ children, context }: { children?: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EmptyHotspot({ context }: { context: DreamObjectRenderContext }) {
  return <Box context={context} />;
}

function px(value: number, scale: number) {
  return value * scale;
}

function LeafBirdTimelineCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale, now } = context;
  const release = v3EaseInOut(v3Progress(context, "leaves_released", { durationMs: 2400 }));
  const returnGlow = v3Progress(context, "branch_listened", { durationMs: 1600 });
  const loop = v3Yoyo(v3Loop({ now }, 2600));

  const trunk = { x: 410, y: 245, w: 72, h: 206 };
  const canopy = { x: 306, y: 112, w: 282, h: 190 };

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#142033", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#1e2b3d", height: px(270, scale), left: 0, position: "absolute", top: px(80, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#24301f", height: px(100, scale), left: 0, position: "absolute", top: px(level.groundY, scale), width: px(level.width, scale) }} />
      <V3LightBeam color="#a7f3d0" height={240} left={720} opacity={0.04 + returnGlow * 0.12} rotate="-18deg" scale={scale} top={70} width={60} />
      <V3AttachedGlow color="#86efac" height={canopy.h * 0.82} left={canopy.x + 20} opacity={0.07 + loop * 0.06 + returnGlow * 0.12} pulse={loop} scale={scale} top={canopy.y + 22} width={canopy.w * 0.8} />

      <View style={{ backgroundColor: "#513a25", height: px(trunk.h, scale), left: px(trunk.x, scale), position: "absolute", top: px(trunk.y, scale), width: px(trunk.w, scale) }} />
      <View style={{ backgroundColor: "#6b4b2f", height: px(34, scale), left: px(trunk.x - 78, scale), position: "absolute", top: px(trunk.y + 70, scale), transform: [{ rotate: "-18deg" }], width: px(156, scale) }} />
      <View style={{ backgroundColor: "#6b4b2f", height: px(28, scale), left: px(trunk.x + 42, scale), position: "absolute", top: px(trunk.y + 48, scale), transform: [{ rotate: "22deg" }], width: px(154, scale) }} />

      {Array.from({ length: 34 }).map((_, index) => {
        const seedA = ((index * 29) % 100) / 100;
        const seedB = ((index * 47) % 100) / 100;
        const startX = canopy.x + seedA * canopy.w;
        const startY = canopy.y + seedB * canopy.h;
        const arc = Math.sin(seedA * Math.PI) * 90;
        const birdX = startX + release * (260 + seedB * 320);
        const birdY = startY - release * (70 + arc) + Math.sin(now / 240 + index) * (2 + release * 8);
        const size = 5 + (index % 4);
        const color = release > 0.38 ? (index % 3 === 0 ? "#fef3c7" : "#d9f99d") : (index % 2 === 0 ? "#7bb661" : "#9fca72");
        return (
          <View key={`leaf-bird-${index}`} style={{ backgroundColor: color, height: px(size, scale), left: px(birdX, scale), opacity: 0.95 - release * 0.1, position: "absolute", top: px(birdY, scale), transform: [{ rotate: release > 0.35 ? `${-18 + (index % 5) * 9}deg` : "0deg" }], width: px(size + release * 8, scale) }} />
        );
      })}

      <V3DriftingMotes
        alternateColor="#fef3c7"
        color="#b9d986"
        count={22}
        drift={46}
        height={96}
        left={canopy.x + 20}
        opacity={release * 0.48}
        progress={release}
        scale={scale}
        top={canopy.y + 74}
        travelX={84}
        travelY={168}
        width={canopy.w}
      />
      <View style={{ backgroundColor: "#1a2230", borderColor: "#64748b", borderWidth: px(3, scale), height: px(130, scale), left: px(925, scale), position: "absolute", top: px(176, scale), width: px(170, scale) }} />
      <View style={{ backgroundColor: "#86efac", height: px(3, scale), left: px(945, scale), opacity: 0.2 + returnGlow * 0.54, position: "absolute", top: px(236 - returnGlow * 24, scale), width: px(130, scale) }} />
    </Box>
  );
}

function FlowerUnfoldEffectsCompositor({ context }: { context: DreamObjectRenderContext }) {
  const { level, scale, now } = context;
  const unfold = v3EaseInOut(v3Progress(context, "petals_unfolded", { durationMs: 2100 }));
  const window = v3Phase(context, "glass_listened", 0, 1500);
  const loop = v3Yoyo(v3Loop({ now }, 2200));

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#151923", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#203044", height: px(300, scale), left: 0, position: "absolute", top: px(70, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#1e2d24", height: px(110, scale), left: 0, position: "absolute", top: px(level.groundY, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#0d1723", borderColor: "#8ba3b7", borderWidth: px(4, scale), height: px(190, scale), left: px(895, scale), overflow: "hidden", position: "absolute", top: px(90, scale), width: px(210, scale) }}>
        <View style={{ backgroundColor: "#dbeafe", height: px(2, scale), left: px(18, scale), opacity: 0.14 + window * 0.28, position: "absolute", top: px(122 - window * 42, scale), width: px(174, scale) }} />
        <View style={{ backgroundColor: "#c4b5fd", borderRadius: px(999, scale), height: px(18 + window * 18, scale), left: px(96, scale), opacity: 0.12 + window * 0.28, position: "absolute", top: px(86 - window * 18, scale), width: px(18 + window * 18, scale) }} />
        <View style={{ backgroundColor: "#f8fafc", borderRadius: px(999, scale), height: px(4 + window * 5, scale), left: px(103, scale), opacity: 0.2 + window * 0.36, position: "absolute", top: px(92 - window * 17, scale), width: px(4 + window * 5, scale) }} />
      </View>

      {Array.from({ length: 7 }).map((_, index) => {
        const baseX = 270 + index * 72;
        const baseY = 428 - (index % 2) * 20;
        const flowerProgress = Math.max(0, Math.min(1, unfold * 1.25 - index * 0.06));
        const petalLength = 12 + flowerProgress * (18 + (index % 3) * 5);
        return (
          <View key={`flower-${index}`}>
            <View style={{ backgroundColor: "#74a66f", height: px(88 - (index % 2) * 16, scale), left: px(baseX, scale), position: "absolute", top: px(baseY - 76, scale), width: px(5, scale) }} />
            <V3AttachedGlow color={index % 2 === 0 ? "#f9a8d4" : "#fde68a"} height={50} left={baseX - 24} opacity={0.03 + flowerProgress * 0.08 + loop * 0.025} pulse={flowerProgress} scale={scale} top={baseY - 100} width={50} />
            {[0, 1, 2, 3, 4, 5].map((petal) => {
              const angle = -80 + petal * 32;
              const dx = Math.cos((angle * Math.PI) / 180) * petalLength * flowerProgress;
              const dy = Math.sin((angle * Math.PI) / 180) * petalLength * flowerProgress;
              return (
                <View key={`petal-${petal}`} style={{ backgroundColor: petal % 2 === 0 ? "#f9a8d4" : "#fef3c7", borderRadius: px(999, scale), height: px(10 + flowerProgress * 9, scale), left: px(baseX - 6 + dx, scale), opacity: 0.45 + flowerProgress * 0.45, position: "absolute", top: px(baseY - 88 + dy, scale), transform: [{ rotate: `${angle}deg` }], width: px(9 + flowerProgress * 12, scale) }} />
              );
            })}
            <View style={{ backgroundColor: "#fef08a", borderRadius: px(999, scale), height: px(10 + flowerProgress * 8, scale), left: px(baseX - 5, scale), position: "absolute", top: px(baseY - 90, scale), width: px(10 + flowerProgress * 8, scale) }} />
          </View>
        );
      })}
      <V3RisingMotes
        alternateColor="#f9a8d4"
        color="#fde68a"
        count={20}
        drift={44}
        height={150}
        left={246}
        opacity={unfold * 0.38}
        progress={(unfold + loop * 0.22) % 1}
        scale={scale}
        top={250}
        width={500}
      />
      <V3RisingMotes color="#dbeafe" count={8} drift={18} height={74} left={930} opacity={window * 0.28} progress={(window + loop * 0.18) % 1} scale={scale} top={148} width={120} />
    </Box>
  );
}

export const v3LeafBirdsTimelineTestGame: PixelDreamV3GameSpec = {
  id: "v3-leaf-birds-timeline-lab",
  rendererVersion: "v3",
  title: "V3 树叶飞鸟时间线实验",
  subtitle: "测试连续运动、阶段进度和主体绑定粒子",
  player: { label: "我", startLevelId: "tree-yard" },
  levels: [
    {
      id: "tree-yard",
      name: "树下空地",
      objective: "触碰树干后观察叶子从树上飞成鸟，再靠近远处窗光。",
      width: 1260,
      groundY: 448,
      startX: 150,
      palette: motionPalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "wilderness", x: 0, y: 448, columns: 40, rows: 4 }] }],
      objects: [
        { id: "tree-yard-compositor", sprite: "v3_leaf_birds_timeline_compositor", layer: "backdrop", label: "树下空地", x: 0, y: 0, width: 1260, height: 540, message: "树冠像一群还没醒来的鸟。" },
        { id: "tree-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "树干", x: 360, y: 260, width: 150, height: 180, message: "树干里有轻微的振动。", interaction: { triggerFlag: "leaves_released", message: "树叶从树冠上连续离开，逐渐变成飞鸟。", repeatMessage: "树冠已经空出一半。" } },
        { id: "branch-window-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "远处窗光", x: 900, y: 230, width: 220, height: 210, message: "鸟群经过那里。", visibleWhenFlag: "leaves_released", interaction: { triggerFlag: "branch_listened", message: "窗光被鸟群擦亮，树影留在原地。", repeatMessage: "窗光还在轻轻亮着。" } },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1110, range: 120, label: "结束实验", message: "树叶飞鸟时间线实验结束。", requiresFlag: "branch_listened", requiresMessage: "先看见鸟群经过远处窗光。" },
    },
  ],
  endings: [{ id: "done", title: "V3 continuous timeline", text: "树叶到飞鸟的连续运动成立。" }],
};

export const v3FlowerUnfoldEffectsTestGame: PixelDreamV3GameSpec = {
  id: "v3-flower-unfold-effects-lab",
  rendererVersion: "v3",
  title: "V3 花瓣展开特效实验",
  subtitle: "测试 attached effects、不同主体特效和非全局滤镜",
  player: { label: "我", startLevelId: "glass-garden" },
  levels: [
    {
      id: "glass-garden",
      name: "玻璃花房",
      objective: "触碰花床，看花瓣逐层展开；再靠近玻璃窗观察窗内光点。",
      width: 1180,
      groundY: 448,
      startX: 140,
      palette: motionPalette,
      background: { stars: 0, parallax: [] },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-tiles", tile: "wet_tile", x: 0, y: 448, columns: 38, rows: 4 }] }],
      objects: [
        { id: "flower-room-compositor", sprite: "v3_flower_unfold_effects_compositor", layer: "backdrop", label: "玻璃花房", x: 0, y: 0, width: 1180, height: 540, message: "花床像一排闭着的眼睛。" },
        { id: "flowerbed-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "花床", x: 250, y: 312, width: 530, height: 120, message: "花瓣还收着。", interaction: { triggerFlag: "petals_unfolded", message: "花瓣不是闪一下出现，而是一层层向外打开。", repeatMessage: "花瓣还开着。" } },
        { id: "glass-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "玻璃窗", x: 845, y: 212, width: 300, height: 220, message: "玻璃里有一个慢慢亮起来的点。", visibleWhenFlag: "petals_unfolded", interaction: { triggerFlag: "glass_listened", message: "窗里的光点浮起来，但花床的光仍然贴在花瓣上。", repeatMessage: "窗内光点还在。" } },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 1040, range: 120, label: "结束实验", message: "花瓣展开特效实验结束。", requiresFlag: "glass_listened", requiresMessage: "先靠近玻璃窗观察光点。" },
    },
  ],
  endings: [{ id: "done", title: "V3 attached effects", text: "特效绑定主体，没有变成全局滤镜。" }],
};

const motionObjectSprites = {
  v3_leaf_birds_timeline_compositor: (context: DreamObjectRenderContext) => <LeafBirdTimelineCompositor context={context} />,
  v3_flower_unfold_effects_compositor: (context: DreamObjectRenderContext) => <FlowerUnfoldEffectsCompositor context={context} />,
  v3_empty_hotspot: (context: DreamObjectRenderContext) => <EmptyHotspot context={context} />,
};

export const v3LeafBirdsTimelineTestExtension: DreamRendererExtension = {
  id: "v3-leaf-birds-timeline-test-extension",
  gameId: "v3-leaf-birds-timeline-lab",
  needsContinuousClock: true,
  objectSprites: motionObjectSprites,
  getActionLabel: (object) => {
    if (object.id.includes("tree")) return "触碰树干";
    if (object.id.includes("window")) return "看窗光";
    return undefined;
  },
};

export const v3FlowerUnfoldEffectsTestExtension: DreamRendererExtension = {
  id: "v3-flower-unfold-effects-test-extension",
  gameId: "v3-flower-unfold-effects-lab",
  needsContinuousClock: true,
  objectSprites: motionObjectSprites,
  getActionLabel: (object) => {
    if (object.id.includes("flowerbed")) return "触碰花床";
    if (object.id.includes("glass")) return "看玻璃";
    return undefined;
  },
};
