import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

const px = (n: number, scale: number) => n * scale;

const objectSprites: DreamRendererExtension["objectSprites"] = {
  mirror_faced_vendor: (context) => {
    const { scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(10, scale), top: px(8, scale), width: px(44, scale), height: px(44, scale), backgroundColor: "#2f3440", borderRadius: px(4, scale) }} />
        <View style={{ position: "absolute", left: px(14, scale), top: px(18, scale), width: px(12, scale), height: px(20, scale), backgroundColor: "#3d4352" }} />
        <View style={{ position: "absolute", left: px(38, scale), top: px(18, scale), width: px(12, scale), height: px(20, scale), backgroundColor: "#3d4352" }} />
        <View style={{ position: "absolute", left: px(18, scale), top: px(46, scale), width: px(28, scale), height: px(24, scale), backgroundColor: "#1f232c", borderRadius: px(2, scale) }} />
        <View style={{ position: "absolute", left: px(16, scale), top: px(12, scale), width: px(32, scale), height: px(24, scale), backgroundColor: "#9ea6b6", borderWidth: px(2, scale), borderColor: "#d4d9e2", borderRadius: px(3, scale) }} />
        <View style={{ position: "absolute", left: px(18, scale), top: px(14, scale), width: px(12, scale), height: px(4, scale), backgroundColor: "#e8edf7" }} />
        <View style={{ position: "absolute", left: px(32, scale), top: px(26, scale), width: px(14, scale), height: px(3, scale), backgroundColor: "#8a91a0" }} />
      </SpriteBox>
    );
  },
  memory_jars: (context) => {
    const { scale } = context;
    const jars = [0, 16, 32, 48];
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: px(42, scale), width: px(64, scale), height: px(22, scale), backgroundColor: "#3d2e2b" }} />
        {jars.map((offset, i) => (
          <View key={offset} style={{ position: "absolute", left: px(offset + 4, scale), top: px(14 + (i % 2) * 2, scale), width: px(12, scale), height: px(24, scale), backgroundColor: "#8eb0bd", borderWidth: px(1, scale), borderColor: "#d6edf3", borderRadius: px(2, scale) }}>
            <View style={{ position: "absolute", left: px(1, scale), top: px(2, scale), width: px(9, scale), height: px(7, scale), backgroundColor: i % 2 === 0 ? "#c7f0ff" : "#f2d7ff" }} />
            <View style={{ position: "absolute", left: px(2, scale), top: px(11, scale), width: px(8, scale), height: px(4, scale), backgroundColor: i % 2 === 0 ? "#7ba6d8" : "#9d7bd8" }} />
            <View style={{ position: "absolute", left: px(3, scale), top: px(17, scale), width: px(6, scale), height: px(4, scale), backgroundColor: "#5e5f7b" }} />
            <View style={{ position: "absolute", left: px(2, scale), top: px(-3, scale), width: px(8, scale), height: px(3, scale), backgroundColor: "#b98f64" }} />
          </View>
        ))}
      </SpriteBox>
    );
  },
  self_back_candied_haw: (context) => {
    const { scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(30, scale), top: px(4, scale), width: px(4, scale), height: px(58, scale), backgroundColor: "#caa279" }} />
        {[0, 1, 2].map((n) => (
          <View key={n} style={{ position: "absolute", left: px(22 + n * 5, scale), top: px(10 + n * 10, scale), width: px(14, scale), height: px(14, scale), backgroundColor: "#b9101f", borderRadius: px(7, scale), borderWidth: px(1, scale), borderColor: "#ef7a8d" }} />
        ))}
        <View style={{ position: "absolute", left: px(24, scale), top: px(40, scale), width: px(16, scale), height: px(18, scale), backgroundColor: "#5d6570", borderRadius: px(2, scale) }} />
        <View style={{ position: "absolute", left: px(26, scale), top: px(36, scale), width: px(12, scale), height: px(6, scale), backgroundColor: "#7e8896" }} />
        <View style={{ position: "absolute", left: px(25, scale), top: px(57, scale), width: px(14, scale), height: px(4, scale), backgroundColor: "#2b2f36" }} />
      </SpriteBox>
    );
  },
  old_coin_mirror: (context) => {
    const { scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(8, scale), top: px(2, scale), width: px(48, scale), height: px(54, scale), backgroundColor: "#424752", borderWidth: px(2, scale), borderColor: "#8f6f47", borderRadius: px(4, scale) }} />
        <View style={{ position: "absolute", left: px(14, scale), top: px(8, scale), width: px(36, scale), height: px(26, scale), backgroundColor: "#9fb3be", borderWidth: px(1, scale), borderColor: "#d6dee4" }} />
        <View style={{ position: "absolute", left: px(29, scale), top: px(8, scale), width: px(2, scale), height: px(26, scale), backgroundColor: "#707884" }} />
        <View style={{ position: "absolute", left: px(17, scale), top: px(40, scale), width: px(30, scale), height: px(4, scale), backgroundColor: "#2d2320" }} />
        <View style={{ position: "absolute", left: px(23, scale), top: px(39, scale), width: px(18, scale), height: px(1, scale), backgroundColor: "#8f5e34" }} />
        <View style={{ position: "absolute", left: px(19, scale), top: px(48, scale), width: px(4, scale), height: px(5, scale), backgroundColor: "#6b7078" }} />
        <View style={{ position: "absolute", left: px(28, scale), top: px(48, scale), width: px(4, scale), height: px(5, scale), backgroundColor: "#6b7078" }} />
        <View style={{ position: "absolute", left: px(37, scale), top: px(48, scale), width: px(4, scale), height: px(5, scale), backgroundColor: "#6b7078" }} />
      </SpriteBox>
    );
  },
  water_alley_floor: (context) => {
    const { scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(96, scale), height: px(64, scale), backgroundColor: "#141a21" }} />
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <View key={`r-${row}`} style={{ position: "absolute", left: 0, top: px(row * 10 + 2, scale), width: px(96, scale), height: px(6, scale), backgroundColor: row % 2 === 0 ? "#1b2f40" : "#21394c" }} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((c) => (
          <View key={`c-${c}`} style={{ position: "absolute", left: px(c * 14 + 4, scale), top: 0, width: px(2, scale), height: px(64, scale), backgroundColor: "#2f4a5e" }} />
        ))}
        <View style={{ position: "absolute", left: px(6, scale), top: px(48, scale), width: px(84, scale), height: px(10, scale), backgroundColor: "#284457" }} />
      </SpriteBox>
    );
  },
  round_mirror_curtain: (context) => {
    const { scale } = context;
    const mirrors = [
      [8, 8], [22, 10], [36, 8], [50, 11], [64, 9],
      [12, 24], [26, 22], [40, 25], [54, 23], [68, 24],
      [8, 38], [22, 40], [36, 37], [50, 41], [64, 39],
    ];
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(84, scale), height: px(64, scale), backgroundColor: "#5e1e28" }} />
        <View style={{ position: "absolute", left: px(2, scale), top: px(2, scale), width: px(80, scale), height: px(8, scale), backgroundColor: "#7a2a35" }} />
        {mirrors.map(([x, y], i) => (
          <View key={`${x}-${y}`} style={{ position: "absolute", left: px(x, scale), top: px(y, scale), width: px(10, scale), height: px(10, scale), backgroundColor: i % 3 === 0 ? "#cfd5e0" : "#b2bac8", borderRadius: px(5, scale), borderWidth: px(1, scale), borderColor: "#8d96a4" }}>
            <View style={{ position: "absolute", left: px(2, scale), top: px(2, scale), width: px(5, scale), height: px(5, scale), backgroundColor: "#6f7684", borderRadius: px(2.5, scale) }} />
          </View>
        ))}
      </SpriteBox>
    );
  },
  reflectionless_exit: (context) => {
    const { scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: px(8, scale), width: px(72, scale), height: px(56, scale), backgroundColor: "#2a2a2c" }} />
        <View style={{ position: "absolute", left: px(24, scale), top: px(4, scale), width: px(24, scale), height: px(52, scale), backgroundColor: "#5a5c60" }} />
        <View style={{ position: "absolute", left: px(27, scale), top: px(8, scale), width: px(18, scale), height: px(44, scale), backgroundColor: "#9ea39f" }} />
        <View style={{ position: "absolute", left: 0, top: px(56, scale), width: px(72, scale), height: px(8, scale), backgroundColor: "#8a826f" }} />
        <View style={{ position: "absolute", left: px(4, scale), top: px(58, scale), width: px(64, scale), height: px(3, scale), backgroundColor: "#a89c85" }} />
      </SpriteBox>
    );
  },
};

const effectTypes: DreamRendererExtension["effectTypes"] = {
  forgotten_memory_loop: (context) => {
    const { scale } = context;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(120, scale), height: px(70, scale), backgroundColor: "rgba(18,24,34,0.45)" }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ position: "absolute", left: px(8 + i * 22, scale), top: px(12 + (i % 2) * 10, scale), width: px(18, scale), height: px(18, scale), backgroundColor: i % 2 === 0 ? "rgba(194,238,255,0.55)" : "rgba(237,193,255,0.5)", borderRadius: px(3, scale), borderWidth: px(1, scale), borderColor: "rgba(228,242,255,0.8)" }}>
            <View style={{ position: "absolute", left: px(3, scale), top: px(4, scale), width: px(12, scale), height: px(3, scale), backgroundColor: "rgba(90,118,170,0.9)" }} />
            <View style={{ position: "absolute", left: px(4, scale), top: px(10, scale), width: px(10, scale), height: px(3, scale), backgroundColor: "rgba(74,88,133,0.9)" }} />
          </View>
        ))}
      </EffectBox>
    );
  },
  mirror_turn_wave: (context) => {
    const { scale } = context;
    return (
      <EffectBox context={context}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={{ position: "absolute", left: px(i * 20, scale), top: px(8 + ((i + 1) % 2) * 6, scale), width: px(16, scale), height: px(42, scale), backgroundColor: "rgba(191,198,214,0.72)", borderWidth: px(1, scale), borderColor: "rgba(225,233,246,0.9)", transform: [{ skewY: i % 2 === 0 ? "8deg" : "-8deg" }] }} />
        ))}
        <View style={{ position: "absolute", left: 0, top: px(52, scale), width: px(128, scale), height: px(10, scale), backgroundColor: "rgba(112,122,148,0.55)" }} />
      </EffectBox>
    );
  },
  tile_to_water_reflection: (context) => {
    const { scale } = context;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(128, scale), height: px(72, scale), backgroundColor: "rgba(31,49,66,0.55)" }} />
        {[0, 1, 2, 3, 4, 5].map((r) => (
          <View key={r} style={{ position: "absolute", left: 0, top: px(r * 12 + 2, scale), width: px(128, scale), height: px(6, scale), backgroundColor: r % 2 === 0 ? "rgba(56,103,130,0.6)" : "rgba(75,132,163,0.6)" }} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((c) => (
          <View key={c} style={{ position: "absolute", left: px(c * 18 + 6, scale), top: px(4, scale), width: px(2, scale), height: px(64, scale), backgroundColor: "rgba(123,186,214,0.4)" }} />
        ))}
      </EffectBox>
    );
  },
  faces_turn_behind_glass: (context) => {
    const { scale } = context;
    const faces = [
      [6, 8], [22, 8], [38, 8], [54, 8], [70, 8], [86, 8],
      [14, 24], [30, 24], [46, 24], [62, 24], [78, 24],
      [6, 40], [22, 40], [38, 40], [54, 40], [70, 40], [86, 40],
    ];
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(104, scale), height: px(62, scale), backgroundColor: "rgba(93,28,39,0.45)" }} />
        {faces.map(([x, y], i) => (
          <View key={`${x}-${y}`} style={{ position: "absolute", left: px(x, scale), top: px(y, scale), width: px(12, scale), height: px(12, scale), backgroundColor: "rgba(196,201,212,0.82)", borderRadius: px(6, scale), borderWidth: px(1, scale), borderColor: "rgba(131,138,153,0.95)" }}>
            <View style={{ position: "absolute", left: px(3, scale), top: px(2, scale), width: px(6, scale), height: px(8, scale), backgroundColor: i % 2 === 0 ? "rgba(96,103,120,0.95)" : "rgba(78,82,96,0.95)" }} />
          </View>
        ))}
      </EffectBox>
    );
  },
  reflection_erasure: (context) => {
    const { scale } = context;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: px(30, scale), width: px(124, scale), height: px(34, scale), backgroundColor: "rgba(14,17,22,0.65)" }} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <View key={i} style={{ position: "absolute", left: px(i * 17 + 3, scale), top: px(32 + (i % 3) * 3, scale), width: px(10, scale), height: px(26, scale), backgroundColor: "rgba(41,47,58,0.86)" }} />
        ))}
        <View style={{ position: "absolute", left: px(88, scale), top: px(18, scale), width: px(30, scale), height: px(42, scale), backgroundColor: "rgba(160,148,123,0.75)" }} />
      </EffectBox>
    );
  },
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "mirror-market-extension-v1",
  gameId: "mirror-market-v2",
  objectSprites,
  effectTypes,
  getActionLabel: (object) => {
    const key = object.id ?? object.sprite ?? "";
    if (key.includes("vendor") || key.includes("摊主")) return "看摊主";
    if (key.includes("memory_jars") || key.includes("记忆")) return "看记忆";
    if (key.includes("self_back_candied_haw") || key.includes("背影")) return "摘背影";
    if (key.includes("old_coin_mirror") || key.includes("投币镜")) return "投硬币";
    if (key.includes("water_alley_floor") || key.includes("水巷")) return "走水巷";
    if (key.includes("round_mirror_curtain") || key.includes("幕布")) return "望镜幕";
    if (key.includes("reflectionless_exit") || key.includes("出口")) return "离开";
    return "互动";
  },
};
