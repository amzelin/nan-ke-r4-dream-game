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

function flagsOf(context: unknown): Record<string, number> {
  return ((context as { activeFlags?: Record<string, number> }).activeFlags ?? {}) as Record<string, number>;
}

function flagAge(context: unknown, flag: string): number {
  const age = flagsOf(context)[flag];
  return typeof age === "number" ? age : 0;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function px(n: number, scale: number): number {
  return n * scale;
}

function hBand(top: number, height: number, color: string, scale: number, opacity = 1) {
  return {
    position: "absolute" as const,
    left: 0,
    right: 0,
    top: px(top, scale),
    height: px(height, scale),
    backgroundColor: color,
    opacity,
  };
}

const objectSprites: DreamRendererExtension["objectSprites"] = {
  elevator_cabin_frame: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    const frame = Math.max(6, Math.floor(w * 0.06));
    const side = Math.max(12, Math.floor(w * 0.18));
    const floorH = Math.max(14, Math.floor(h * 0.18));
    return (
      <SpriteBox context={context}>
        <View style={{ flex: 1, backgroundColor: "#0d0f14" }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: px(side, scale), height: "100%", backgroundColor: "#3a3f4d" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: px(side, scale), height: "100%", backgroundColor: "#353a46" }} />
        <View style={{ position: "absolute", left: px(side, scale), top: 0, right: px(side, scale), height: px(frame, scale), backgroundColor: "#565d6d" }} />
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: px(floorH, scale), backgroundColor: "#2d313c" }} />
        <View style={{ position: "absolute", left: px(side + 3, scale), right: px(side + 3, scale), bottom: px(floorH - 5, scale), height: px(2, scale), backgroundColor: "#7e6a53", opacity: 0.8 }} />
      </SpriteBox>
    );
  },
  floor_time_panel: (context) => {
    const { object, scale } = context;
    const warm = clamp01(flagAge(context, "returned_place") / 900);
    return (
      <SpriteBox context={context}>
        <View style={{ flex: 1, backgroundColor: "#1f2532", borderWidth: px(2, scale), borderColor: "#586177" }} />
        <View style={{ position: "absolute", left: px(4, scale), right: px(4, scale), top: px(4, scale), height: px(Math.max(8, object.height * 0.28), scale), backgroundColor: warm > 0.4 ? "#5a482f" : "#1a0f0f" }} />
        <Text style={{ position: "absolute", top: px(6, scale), left: px(8, scale), color: warm > 0.4 ? "#ffd597" : "#ff7a7a", fontSize: px(6, scale), fontWeight: "700" }}>-00:{Math.max(1, 9 - Math.floor((flagAge(context, "saw_courier") + flagAge(context, "saw_grandmother")) / 220)).toString().padStart(2, "0")}</Text>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ position: "absolute", left: px(6, scale), right: px(6, scale), bottom: px(5 + i * 6, scale), height: px(3, scale), backgroundColor: i <= (warm > 0.2 ? 3 : 1) ? (warm > 0.4 ? "#f0b96a" : "#90a7d8") : "#3e4659" }} />
        ))}
      </SpriteBox>
    );
  },
  outside_threshold_strip: (context) => {
    const { scale } = context;
    const p = clamp01(flagAge(context, "returned_place") / 1200);
    return (
      <SpriteBox context={context}>
        <View style={{ flex: 1, backgroundColor: p > 0.2 ? "#8f6f48" : "#353941" }} />
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: px(2, scale), backgroundColor: p > 0.2 ? "#ffdba4" : "#7d8796" }} />
      </SpriteBox>
    );
  },
  elevator_split_doors: (context) => {
    const { object, scale } = context;
    const p1 = clamp01(flagAge(context, "saw_courier") / 900);
    const p2 = clamp01(flagAge(context, "saw_grandmother") / 1100);
    const p3 = clamp01(flagAge(context, "returned_place") / 1300);
    const progress = Math.max(p1 * (1 - clamp01(flagAge(context, "saw_courier") / 200)), p2 * (1 - clamp01(flagAge(context, "saw_grandmother") / 200)), p3);
    const gap = object.width * (0.04 + 0.54 * progress);
    const half = (object.width - gap) / 2;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(half, scale), top: 0, width: px(gap, scale), height: "100%", backgroundColor: p3 > 0.2 ? "#5a4a35" : "#171a21" }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: px(half, scale), height: "100%", backgroundColor: "#646d7f" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: px(half, scale), height: "100%", backgroundColor: "#5d6678" }} />
        {[0.18, 0.34, 0.5, 0.66, 0.82].map((r) => (
          <View key={r} style={hBand(object.height * r, 2, "#7f8897", scale, 0.35)} />
        ))}
      </SpriteBox>
    );
  },
  player_small_cabin_body: (context) => {
    const { object, scale } = context;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(object.width * 0.32, scale), top: px(object.height * 0.1, scale), width: px(object.width * 0.36, scale), height: px(object.height * 0.26, scale), borderRadius: px(8, scale), backgroundColor: "#c5ccd9" }} />
        <View style={{ position: "absolute", left: px(object.width * 0.25, scale), top: px(object.height * 0.32, scale), width: px(object.width * 0.5, scale), height: px(object.height * 0.42, scale), backgroundColor: "#3f495a" }} />
        <View style={{ position: "absolute", left: px(object.width * 0.2, scale), bottom: 0, width: px(object.width * 0.25, scale), height: px(object.height * 0.24, scale), backgroundColor: "#2f3644" }} />
        <View style={{ position: "absolute", right: px(object.width * 0.2, scale), bottom: 0, width: px(object.width * 0.25, scale), height: px(object.height * 0.24, scale), backgroundColor: "#2f3644" }} />
      </SpriteBox>
    );
  },
  courier_silhouette: (context) => {
    const { object, scale } = context;
    const p = clamp01(flagAge(context, "saw_courier") / 900);
    const x = object.width * (-0.28 + p * 1.35);
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px(x + object.width * 0.3, scale), top: px(object.height * 0.08, scale), width: px(object.width * 0.2, scale), height: px(object.height * 0.18, scale), borderRadius: px(10, scale), backgroundColor: "#121212" }} />
        <View style={{ position: "absolute", left: px(x + object.width * 0.2, scale), top: px(object.height * 0.27, scale), width: px(object.width * 0.36, scale), height: px(object.height * 0.43, scale), backgroundColor: "#171717" }} />
        <View style={{ position: "absolute", left: px(x + object.width * 0.56, scale), top: px(object.height * 0.34, scale), width: px(object.width * 0.26, scale), height: px(object.height * 0.22, scale), backgroundColor: "#2b2b2b" }} />
        <View style={{ position: "absolute", left: px(x + object.width * 0.18, scale), bottom: 0, width: px(object.width * 0.12, scale), height: px(object.height * 0.3, scale), backgroundColor: "#101010" }} />
        <View style={{ position: "absolute", left: px(x + object.width * 0.38, scale), bottom: 0, width: px(object.width * 0.12, scale), height: px(object.height * 0.3, scale), backgroundColor: "#101010" }} />
      </SpriteBox>
    );
  },
  grandmother_silhouette: (context) => {
    const { object, scale } = context;
    const p = clamp01(flagAge(context, "saw_grandmother") / 1200);
    const x = object.width * (0.95 - p * 0.75);
    const pause = p > 0.45 && p < 0.65;
    return (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: px((pause ? object.width * 0.56 : x) + object.width * 0.28, scale), top: px(object.height * 0.1, scale), width: px(object.width * 0.16, scale), height: px(object.height * 0.14, scale), borderRadius: px(9, scale), backgroundColor: "#181818" }} />
        <View style={{ position: "absolute", left: px((pause ? object.width * 0.56 : x) + object.width * 0.18, scale), top: px(object.height * 0.22, scale), width: px(object.width * 0.34, scale), height: px(object.height * 0.48, scale), backgroundColor: "#202020", transform: [{ skewX: "-8deg" }] }} />
        <View style={{ position: "absolute", left: px((pause ? object.width * 0.56 : x) + object.width * 0.12, scale), bottom: px(object.height * 0.04, scale), width: px(object.width * 0.03, scale), height: px(object.height * 0.34, scale), backgroundColor: "#2e2e2e" }} />
      </SpriteBox>
    );
  },
  return_place_glow: (context) => {
    const { object, scale } = context;
    const p = clamp01(flagAge(context, "returned_place") / 1300);
    return (
      <SpriteBox context={context}>
        <View style={{ flex: 1, backgroundColor: "#2b2118", opacity: 0.35 + p * 0.45 }} />
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: px(object.height * (0.2 + p * 0.55), scale), backgroundColor: "#f2c98d", opacity: 0.2 + p * 0.7 }} />
      </SpriteBox>
    );
  },
};

const effectTypes: DreamRendererExtension["effectTypes"] = {
  cabin_light_flicker: (context) => {
    const { scale, effect } = context;
    const t = (flagAge(context, "saw_courier") + flagAge(context, "saw_grandmother") + flagAge(context, "returned_place")) / 90;
    const flicker = 0.2 + ((Math.sin(t) + 1) * 0.2 + (Math.sin(t * 2.2) + 1) * 0.12);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: px(Math.max(6, effect.height * 0.34), scale), backgroundColor: "#dfe7ff", opacity: flicker }} />
      </EffectBox>
    );
  },
  door_track_motion: (context) => {
    const { effect, scale } = context;
    const p = Math.max(clamp01(flagAge(context, "saw_courier") / 900), clamp01(flagAge(context, "saw_grandmother") / 1200), clamp01(flagAge(context, "returned_place") / 1300));
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: px(3, scale), backgroundColor: "#8f98ac", opacity: 0.9 }} />
        <View style={{ position: "absolute", left: px(effect.width * (0.5 - p * 0.45), scale), top: 0, width: px(4, scale), height: px(3, scale), backgroundColor: "#e7edf9" }} />
        <View style={{ position: "absolute", left: px(effect.width * (0.5 + p * 0.45) - 4, scale), top: 0, width: px(4, scale), height: px(3, scale), backgroundColor: "#e7edf9" }} />
      </EffectBox>
    );
  },
  passing_occlusion_shadow: (context) => {
    const { effect, scale } = context;
    const p1 = clamp01(flagAge(context, "saw_courier") / 900);
    const p2 = clamp01(flagAge(context, "saw_grandmother") / 1200);
    const x = p2 > 0.02 ? effect.width * (0.72 - p2 * 0.38) : effect.width * (0.15 + p1 * 0.5);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(x, scale), top: 0, width: px(effect.width * 0.16, scale), height: "100%", backgroundColor: "#000", opacity: 0.18 }} />
      </EffectBox>
    );
  },
  elevator_tremor: (context) => {
    const n = (flagAge(context, "saw_courier") + flagAge(context, "saw_grandmother") + flagAge(context, "returned_place")) / 45;
    const shake = Math.sin(n) * 1.2;
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(Math.abs(shake), context.scale), right: 0, top: 0, bottom: 0, borderWidth: px(1, context.scale), borderColor: "#ffffff22" }} />
      </EffectBox>
    );
  },
  warm_light_push: (context) => {
    const { effect, scale } = context;
    const p = clamp01(flagAge(context, "returned_place") / 1300);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: px(effect.height * p, scale), backgroundColor: "#ffcf8f", opacity: 0.16 + p * 0.36 }} />
      </EffectBox>
    );
  },
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "death-elevator-return-runtime-v5-extension-v1",
  gameId: "death-elevator-return-runtime-v5-v2",
  objectSprites,
  effectTypes,
  getActionLabel: (object) => {
    if (object.id.includes("panel") || object.sprite === "floor_time_panel") return "按下按钮";
    if (object.id.includes("door") || object.sprite === "elevator_split_doors") return "贴近门缝";
    if (object.id.includes("glow") || object.sprite === "return_place_glow") return "望向暖光";
    return "观察";
  },
};
