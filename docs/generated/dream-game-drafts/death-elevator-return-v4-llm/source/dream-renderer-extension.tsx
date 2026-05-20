import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function px(value: number, scale: number) {
  return value * scale;
}

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function MetalStripes({ w, h, scale, alpha = 0.22 }: { w: number; h: number; scale: number; alpha?: number }) {
  const count = 10;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const x = (w / count) * i;
        return (
          <View
            key={`m-${i}`}
            style={{
              position: "absolute",
              left: px(x, scale),
              top: 0,
              width: px(1.2, scale),
              height: px(h, scale),
              backgroundColor: `rgba(170,180,200,${alpha})`,
            }}
          />
        );
      })}
    </>
  );
}

const objectSprites: DreamRendererExtension["objectSprites"] = {
  elevator_cabin: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "#1b1e26" }} />
        <View style={{ position: "absolute", left: px(3, scale), top: px(4, scale), width: px(w - 6, scale), height: px(h - 20, scale), backgroundColor: "#2a2f39" }} />
        <MetalStripes w={w - 6} h={h - 20} scale={scale} />
        <View style={{ position: "absolute", left: px(4, scale), top: px(h - 16, scale), width: px(w - 8, scale), height: px(12, scale), backgroundColor: "#34373f" }} />
        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={`floor-${i}`}
            style={{
              position: "absolute",
              left: px(5 + i * ((w - 14) / 12), scale),
              top: px(h - 15, scale),
              width: px(1, scale),
              height: px(10, scale),
              backgroundColor: "rgba(190,200,210,0.25)",
            }}
          />
        ))}
        <View style={{ position: "absolute", left: px(w * 0.08, scale), top: px(h * 0.45, scale), width: px(w * 0.84, scale), height: px(2, scale), backgroundColor: "rgba(130,140,160,0.35)" }} />
      </SpriteBox>
    );
  },
  doorframe_shadow: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), borderColor: "#4e5159", borderWidth: px(2, scale), backgroundColor: "rgba(0,0,0,0.2)" }} />
        <View style={{ position: "absolute", left: px(2, scale), top: px(2, scale), width: px(5, scale), height: px(h - 4, scale), backgroundColor: "rgba(0,0,0,0.45)" }} />
        <View style={{ position: "absolute", right: px(2, scale), top: px(2, scale), width: px(5, scale), height: px(h - 4, scale), backgroundColor: "rgba(0,0,0,0.45)" }} />
        <View style={{ position: "absolute", left: px(7, scale), top: px(0, scale), width: px(w - 14, scale), height: px(3, scale), backgroundColor: "rgba(120,130,150,0.35)" }} />
      </SpriteBox>
    );
  },
  elevator_doors: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    const half = w / 2;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(half - 1, scale), height: px(h, scale), backgroundColor: "#737a84" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: px(half - 1, scale), height: px(h, scale), backgroundColor: "#6b727d" }} />
        <MetalStripes w={half - 1} h={h} scale={scale} alpha={0.18} />
        <View style={{ position: "absolute", left: px(half - 1, scale), top: 0, width: px(2, scale), height: px(h, scale), backgroundColor: "#1a1b1f" }} />
        <View style={{ position: "absolute", left: px(half - 6, scale), top: px(h * 0.48, scale), width: px(2, scale), height: px(7, scale), backgroundColor: "#4a4f58" }} />
        <View style={{ position: "absolute", left: px(half + 4, scale), top: px(h * 0.48, scale), width: px(2, scale), height: px(7, scale), backgroundColor: "#4a4f58" }} />
      </SpriteBox>
    );
  },
  floor_panel: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    const rows = 4;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "#242831", borderColor: "#626a78", borderWidth: px(1.4, scale) }} />
        <View style={{ position: "absolute", left: px(2, scale), top: px(2, scale), width: px(w - 4, scale), height: px(6, scale), backgroundColor: "#12161d" }} />
        <Text style={{ position: "absolute", left: px(4, scale), top: px(2.2, scale), color: "#c7ad74", fontSize: px(4, scale), fontWeight: "700" }}>--</Text>
        {Array.from({ length: rows }).map((_, i) => (
          <View
            key={`btn-${i}`}
            style={{
              position: "absolute",
              left: px(3, scale),
              top: px(11 + i * 8, scale),
              width: px(w - 6, scale),
              height: px(6, scale),
              borderRadius: px(1, scale),
              backgroundColor: i === 1 ? "#c2a16a" : "#4a515c",
              borderWidth: px(0.8, scale),
              borderColor: "#7b8392",
            }}
          />
        ))}
      </SpriteBox>
    );
  },
  delivery_rider: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(w * 0.42, scale), top: px(h * 0.1, scale), width: px(w * 0.2, scale), height: px(h * 0.16, scale), borderRadius: px(8, scale), backgroundColor: "#262a30" }} />
        <View style={{ position: "absolute", left: px(w * 0.45, scale), top: px(h * 0.16, scale), width: px(w * 0.14, scale), height: px(h * 0.06, scale), backgroundColor: "#f0f3f6" }} />
        <View style={{ position: "absolute", left: px(w * 0.38, scale), top: px(h * 0.28, scale), width: px(w * 0.28, scale), height: px(h * 0.32, scale), backgroundColor: "#4e5f79" }} />
        <View style={{ position: "absolute", left: px(w * 0.2, scale), top: px(h * 0.35, scale), width: px(w * 0.22, scale), height: px(h * 0.26, scale), backgroundColor: "#cf8f41", borderColor: "#82552a", borderWidth: px(1, scale) }} />
        <View style={{ position: "absolute", left: px(w * 0.22, scale), top: px(h * 0.39, scale), width: px(w * 0.18, scale), height: px(h * 0.04, scale), backgroundColor: "rgba(255,235,180,0.7)" }} />
        <View style={{ position: "absolute", left: px(w * 0.4, scale), top: px(h * 0.6, scale), width: px(w * 0.08, scale), height: px(h * 0.3, scale), backgroundColor: "#20242a" }} />
        <View style={{ position: "absolute", left: px(w * 0.55, scale), top: px(h * 0.6, scale), width: px(w * 0.08, scale), height: px(h * 0.3, scale), backgroundColor: "#20242a" }} />
      </SpriteBox>
    );
  },
  player_dying_silhouette: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(w * 0.4, scale), top: px(h * 0.08, scale), width: px(w * 0.2, scale), height: px(h * 0.16, scale), borderRadius: px(9, scale), backgroundColor: "#101217" }} />
        <View style={{ position: "absolute", left: px(w * 0.34, scale), top: px(h * 0.22, scale), width: px(w * 0.32, scale), height: px(h * 0.36, scale), borderTopLeftRadius: px(6, scale), borderTopRightRadius: px(6, scale), backgroundColor: "#141920" }} />
        <View style={{ position: "absolute", left: px(w * 0.33, scale), top: px(h * 0.58, scale), width: px(w * 0.12, scale), height: px(h * 0.32, scale), backgroundColor: "#0f1218" }} />
        <View style={{ position: "absolute", left: px(w * 0.55, scale), top: px(h * 0.58, scale), width: px(w * 0.12, scale), height: px(h * 0.32, scale), backgroundColor: "#0f1218" }} />
        <View style={{ position: "absolute", left: px(w * 0.08, scale), top: px(h * 0.9, scale), width: px(w * 0.84, scale), height: px(h * 0.06, scale), backgroundColor: "rgba(0,0,0,0.25)" }} />
      </SpriteBox>
    );
  },
  grandmother_figure: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(w * 0.45, scale), top: px(h * 0.08, scale), width: px(w * 0.18, scale), height: px(h * 0.14, scale), borderRadius: px(8, scale), backgroundColor: "#bcb7b0" }} />
        <View style={{ position: "absolute", left: px(w * 0.35, scale), top: px(h * 0.2, scale), width: px(w * 0.3, scale), height: px(h * 0.4, scale), borderTopLeftRadius: px(8, scale), borderTopRightRadius: px(8, scale), backgroundColor: "#707784" }} />
        <View style={{ position: "absolute", left: px(w * 0.3, scale), top: px(h * 0.35, scale), width: px(w * 0.08, scale), height: px(h * 0.24, scale), backgroundColor: "#6b717d" }} />
        <View style={{ position: "absolute", left: px(w * 0.4, scale), top: px(h * 0.58, scale), width: px(w * 0.1, scale), height: px(h * 0.3, scale), backgroundColor: "#575d68" }} />
        <View style={{ position: "absolute", left: px(w * 0.56, scale), top: px(h * 0.58, scale), width: px(w * 0.1, scale), height: px(h * 0.3, scale), backgroundColor: "#575d68" }} />
        <View style={{ position: "absolute", left: px(w * 0.24, scale), top: px(h * 0.43, scale), width: px(w * 0.03, scale), height: px(h * 0.47, scale), backgroundColor: "#8d7a5e" }} />
        <View style={{ position: "absolute", left: px(w * 0.225, scale), top: px(h * 0.88, scale), width: px(w * 0.06, scale), height: px(h * 0.03, scale), backgroundColor: "#6d5d47" }} />
      </SpriteBox>
    );
  },
  return_threshold: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "#d7b87d" }} />
        <View style={{ position: "absolute", left: px(0, scale), top: px(h * 0.1, scale), width: px(w, scale), height: px(h * 0.65, scale), backgroundColor: "rgba(255,240,205,0.58)" }} />
        <View style={{ position: "absolute", left: px(0, scale), top: px(h * 0.7, scale), width: px(w, scale), height: px(h * 0.3, scale), backgroundColor: "#c8a86d" }} />
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`ground-${i}`}
            style={{
              position: "absolute",
              left: px(i * (w / 8), scale),
              top: px(h * 0.74, scale),
              width: px(1, scale),
              height: px(h * 0.2, scale),
              backgroundColor: "rgba(140,110,75,0.25)",
            }}
          />
        ))}
        <View style={{ position: "absolute", left: px(w * 0.65, scale), top: px(h * 0.2, scale), width: px(w * 0.18, scale), height: px(h * 0.3, scale), backgroundColor: "rgba(180,150,110,0.42)" }} />
      </SpriteBox>
    );
  },
};

const effectTypes: DreamRendererExtension["effectTypes"] = {
  terminal_light_breath: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "rgba(8,10,14,0.28)" }} />
        <View style={{ position: "absolute", left: px(w * 0.08, scale), top: px(h * 0.08, scale), width: px(w * 0.84, scale), height: px(h * 0.84, scale), borderWidth: px(2, scale), borderColor: "rgba(0,0,0,0.26)" }} />
      </EffectBox>
    );
  },
  door_slit_reveal: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(w * 0.46, scale), top: 0, width: px(w * 0.08, scale), height: px(h, scale), backgroundColor: "rgba(235,205,150,0.58)" }} />
        <View style={{ position: "absolute", left: px(w * 0.48, scale), top: px(h * 0.15, scale), width: px(w * 0.04, scale), height: px(h * 0.7, scale), backgroundColor: "rgba(255,240,200,0.8)" }} />
      </EffectBox>
    );
  },
  elevator_jolt: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(0, scale), top: px(1, scale), width: px(w, scale), height: px(h, scale), borderWidth: px(1, scale), borderColor: "rgba(235,225,180,0.35)" }} />
        <View style={{ position: "absolute", left: px(0, scale), top: px(h * 0.82, scale), width: px(w, scale), height: px(h * 0.06, scale), backgroundColor: "rgba(255,230,170,0.32)" }} />
      </EffectBox>
    );
  },
  return_warm_spill: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "rgba(248,212,144,0.22)" }} />
        <View style={{ position: "absolute", left: px(w * 0.2, scale), top: px(h * 0.1, scale), width: px(w * 0.7, scale), height: px(h * 0.8, scale), backgroundColor: "rgba(255,240,205,0.3)" }} />
      </EffectBox>
    );
  },
  silent_closure: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w * 0.24, scale), height: px(h, scale), backgroundColor: "rgba(15,18,23,0.62)" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: px(w * 0.24, scale), height: px(h, scale), backgroundColor: "rgba(15,18,23,0.62)" }} />
      </EffectBox>
    );
  },
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "death-elevator-return-v4-llm-extension-v1",
  gameId: "death-elevator-return-v4-llm-v2",
  objectSprites,
  effectTypes,
  getActionLabel: (object) => {
    if (object.id.includes("button") || object.sprite === "floor_panel") return "按住";
    if (object.id.includes("door") || object.sprite === "elevator_doors") return "看门缝";
    if (object.id.includes("threshold") || object.sprite === "return_threshold") return "走出去";
    if (object.sprite === "delivery_rider") return "看见骑手";
    if (object.sprite === "grandmother_figure") return "看着奶奶";
    return undefined;
  },
};
