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

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, number> {
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {}) as Record<string, number>;
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return typeof flagsOf(context)[flag] === "number";
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function px(n: number, scale: number): number {
  return n * scale;
}

function HairFish({ w, h, scale, t }: { w: number; h: number; scale: number; t: number }) {
  const x = w * (0.12 + 0.72 * ((Math.sin(t * 0.9) + 1) / 2));
  const y = h * (0.82 + 0.02 * Math.sin(t * 1.8));
  const bodyW = w * 0.12;
  const bodyH = h * 0.045;
  return (
    <>
      <View
        style={{
          position: "absolute",
          left: px(x, scale),
          top: px(y, scale),
          width: px(bodyW, scale),
          height: px(bodyH, scale),
          backgroundColor: "#161616",
          borderRadius: px(bodyH * 0.45, scale),
          opacity: 0.85,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: px(x - bodyW * 0.22, scale),
          top: px(y + bodyH * 0.24, scale),
          width: px(bodyW * 0.28, scale),
          height: px(bodyH * 0.52, scale),
          backgroundColor: "#101010",
          transform: [{ rotate: `${Math.sin(t * 6) * 18}deg` }],
          opacity: 0.8,
        }}
      />
    </>
  );
}

function renderBarbershopSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const cut1Age = flagAge(context, "cut_air_once");
  const cut2Age = flagAge(context, "cut_air_twice");
  const fishAge = flagAge(context, "hair_shadow_swims");
  const corridorAge = flagAge(context, "mirror_corridor_seen");
  const gapAge = flagAge(context, "door_gap_observed");

  const cut1P = clamp01(cut1Age / 1100);
  const cut2P = clamp01(cut2Age / 1800);
  const corridorP = clamp01(corridorAge / 2200);
  const gapP = clamp01(gapAge / 1600);

  const fishOn = hasFlag(context, "hair_shadow_swims") || hasFlag(context, "cut_air_twice");
  const fishT = (context.now % 5000) / 1000;

  const scissorOpen = 1 - cut1P;
  const mirrorHairDrop = cut1P;
  const realHairAppear = cut2P;

  const corridorGlow = corridorP * (0.7 + 0.3 * Math.sin(context.now / 300));
  const gapPulse = hasFlag(context, "door_gap_observed") ? 0.75 + 0.25 * Math.sin(context.now / 260) : 0;

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale), backgroundColor: "#2a2523" }} />

      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h * 0.35, scale), backgroundColor: "#342f2d" }} />
      {Array.from({ length: 18 }).map((_, i) => (
        <View
          key={`wall-stain-${i}`}
          style={{
            position: "absolute",
            left: px((i * 53) % w, scale),
            top: px(8 + ((i * 29) % (h * 0.3)), scale),
            width: px(10 + (i % 5) * 3, scale),
            height: px(4 + (i % 4) * 2, scale),
            backgroundColor: i % 2 ? "#3d3632" : "#292421",
            opacity: 0.45,
          }}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: px(w * 0.07, scale),
          top: px(h * 0.1, scale),
          width: px(w * 0.86, scale),
          height: px(h * 0.7, scale),
          backgroundColor: "#4a403a",
          borderColor: "#6b5b50",
          borderWidth: px(6, scale),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: px(w * 0.1, scale),
          top: px(h * 0.13, scale),
          width: px(w * 0.8, scale),
          height: px(h * 0.58, scale),
          overflow: "hidden",
          backgroundColor: "#1f1f22",
        }}
      >
        <View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundColor: "#222327" }} />
        <View
          style={{
            position: "absolute",
            left: px(w * 0.28, scale),
            top: px(h * 0.18, scale),
            width: px(w * 0.18, scale),
            height: px(h * 0.34, scale),
            backgroundColor: "#3a3b40",
            opacity: 0.7,
            borderRadius: px(10, scale),
          }}
        />

        <View
          style={{
            position: "absolute",
            left: px(w * 0.3, scale),
            top: px(h * 0.15 + mirrorHairDrop * h * 0.04, scale),
            width: px(w * 0.11, scale),
            height: px(h * 0.09, scale),
            backgroundColor: "#101012",
            opacity: 0.9,
          }}
        />

        {Array.from({ length: 18 }).map((_, i) => {
          const p = clamp01((mirrorHairDrop * 1.2) - i * 0.05);
          if (p <= 0) return null;
          return (
            <View
              key={`drop-${i}`}
              style={{
                position: "absolute",
                left: px(w * (0.305 + ((i % 6) * 0.016)), scale),
                top: px(h * (0.24 + p * 0.3 + (i % 3) * 0.01), scale),
                width: px(2 + (i % 2), scale),
                height: px(7 + (i % 4) * 2, scale),
                backgroundColor: "#0f0f10",
                opacity: 0.8,
              }}
            />
          );
        })}

        {corridorP > 0 && (
          <>
            <View
              style={{
                position: "absolute",
                left: px(w * (0.57 - 0.03 * corridorP), scale),
                top: px(h * 0.19, scale),
                width: px(w * (0.23 + 0.04 * corridorP), scale),
                height: px(h * 0.36, scale),
                backgroundColor: "#2a2828",
                borderColor: "#4d463f",
                borderWidth: px(2, scale),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: px(w * (0.65 - 0.01 * corridorP), scale),
                top: px(h * 0.24, scale),
                width: px(w * 0.02, scale),
                height: px(h * 0.2, scale),
                backgroundColor: `rgba(255,204,88,${0.12 + corridorGlow * 0.7})`,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: px(w * 0.62, scale),
                top: px(h * 0.22, scale),
                width: px(w * 0.08, scale),
                height: px(h * 0.28, scale),
                borderColor: "#5a5248",
                borderWidth: px(2, scale),
              }}
            />
          </>
        )}

        {gapP > 0 && (
          <View
            style={{
              position: "absolute",
              left: px(w * 0.653, scale),
              top: px(h * 0.245, scale),
              width: px(w * (0.012 + 0.004 * Math.sin(context.now / 250)), scale),
              height: px(h * 0.19, scale),
              backgroundColor: `rgba(255,214,120,${0.45 + gapPulse * 0.45})`,
            }}
          />
        )}

        <View
          style={{
            position: "absolute",
            left: px(w * 0.12, scale),
            top: px(h * 0.53, scale),
            width: px(w * 0.72, scale),
            height: px(h * 0.08, scale),
            backgroundColor: "#1a1a1d",
            opacity: 0.9,
          }}
        />

        {fishOn && <HairFish w={w} h={h} scale={scale} t={fishT + fishAge / 1000} />}
      </View>

      <View
        style={{
          position: "absolute",
          left: px(w * 0.22, scale),
          top: px(h * 0.62, scale),
          width: px(w * 0.22, scale),
          height: px(h * 0.24, scale),
          backgroundColor: "#4b2f2f",
          borderColor: "#2e1f1f",
          borderWidth: px(3, scale),
          borderTopLeftRadius: px(14, scale),
          borderTopRightRadius: px(14, scale),
        }}
      />
      <View style={{ position: "absolute", left: px(w * 0.24, scale), top: px(h * 0.86, scale), width: px(w * 0.03, scale), height: px(h * 0.07, scale), backgroundColor: "#2d2a2a" }} />
      <View style={{ position: "absolute", left: px(w * 0.37, scale), top: px(h * 0.86, scale), width: px(w * 0.03, scale), height: px(h * 0.07, scale), backgroundColor: "#2d2a2a" }} />

      <View style={{ position: "absolute", left: px(w * 0.53, scale), top: px(h * 0.42, scale), width: px(w * 0.08, scale), height: px(h * 0.29, scale), backgroundColor: "#2b2b2f", opacity: 0.95 }} />
      <View style={{ position: "absolute", left: px(w * 0.56, scale), top: px(h * 0.36, scale), width: px(w * 0.04, scale), height: px(h * 0.08, scale), backgroundColor: "#2b2b2f" }} />

      <View
        style={{
          position: "absolute",
          left: px(w * 0.61, scale),
          top: px(h * 0.49, scale),
          width: px(w * 0.06, scale),
          height: px(h * 0.01, scale),
          backgroundColor: "#a7b1b7",
          transform: [{ rotate: `${-12 - 18 * scissorOpen}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: px(w * 0.61, scale),
          top: px(h * 0.49, scale),
          width: px(w * 0.06, scale),
          height: px(h * 0.01, scale),
          backgroundColor: "#a7b1b7",
          transform: [{ rotate: `${8 + 18 * scissorOpen}deg` }],
        }}
      />

      <View style={{ position: "absolute", left: 0, top: px(h * 0.76, scale), width: px(w, scale), height: px(h * 0.24, scale), backgroundColor: "#2f2b28" }} />
      {Array.from({ length: 16 }).map((_, i) => (
        <View
          key={`tile-${i}`}
          style={{
            position: "absolute",
            left: px((i / 16) * w, scale),
            top: px(h * 0.76, scale),
            width: px(1, scale),
            height: px(h * 0.24, scale),
            backgroundColor: "#3d3834",
            opacity: 0.8,
          }}
        />
      ))}
      {Array.from({ length: 22 }).map((_, i) => {
        const p = clamp01(realHairAppear * 1.3 - i * 0.045);
        if (p <= 0) return null;
        return (
          <View
            key={`real-hair-${i}`}
            style={{
              position: "absolute",
              left: px(w * (0.18 + ((i * 0.028) % 0.34)), scale),
              top: px(h * (0.84 + ((i % 3) * 0.014)), scale),
              width: px(4 + (i % 3), scale),
              height: px(2 + (i % 2), scale),
              backgroundColor: "#141414",
              opacity: 0.25 + p * 0.65,
            }}
          />
        );
      })}

      <View style={{ position: "absolute", left: px(w * 0.07, scale), top: px(h * 0.1, scale), width: px(w * 0.86, scale), height: px(8, scale), backgroundColor: "#7a665a", opacity: 0.6 }} />
      <View style={{ position: "absolute", left: px(w * 0.07, scale), top: px(h * 0.8, scale), width: px(w * 0.86, scale), height: px(8, scale), backgroundColor: "#584c44", opacity: 0.55 }} />
    </SpriteBox>
  );
}

function subtleHotspot(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  return (
    <SpriteBox context={context}>
      <View
        style={{
          position: "absolute",
          left: px(object.width * 0.45, scale),
          top: px(object.height * 0.45, scale),
          width: px(object.width * 0.1, scale),
          height: px(object.height * 0.1, scale),
          borderColor: "rgba(255,255,255,0.06)",
          borderWidth: px(1, scale),
          borderRadius: px(3, scale),
        }}
      />
    </SpriteBox>
  );
}

function delayedSelfSilhouette(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: px(object.width * 0.25, scale), top: px(object.height * 0.2, scale), width: px(object.width * 0.5, scale), height: px(object.height * 0.62, scale), backgroundColor: "rgba(34,34,40,0.25)", borderRadius: px(12, scale) }} />
    </SpriteBox>
  );
}

function effectScissorAir(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = (context.now % 800) / 800;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(effect.width * (0.45 - t * 0.12), scale), top: px(effect.height * 0.46, scale), width: px(effect.width * 0.24, scale), height: px(1.5, scale), backgroundColor: "rgba(210,220,230,0.35)" }} />
      <View style={{ position: "absolute", left: px(effect.width * (0.45 + t * 0.06), scale), top: px(effect.height * 0.52, scale), width: px(effect.width * 0.16, scale), height: px(1.5, scale), backgroundColor: "rgba(210,220,230,0.25)" }} />
    </EffectBox>
  );
}

function effectDelayedHair(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "cut_air_twice") / 1800);
  return (
    <EffectBox context={context}>
      {Array.from({ length: 14 }).map((_, i) => {
        const vis = p - i * 0.05;
        if (vis <= 0) return null;
        return <View key={i} style={{ position: "absolute", left: px(effect.width * (0.08 + (i * 0.06) % 0.84), scale), top: px(effect.height * (0.7 + (i % 3) * 0.08), scale), width: px(4, scale), height: px(2, scale), backgroundColor: "rgba(20,20,20,0.55)" }} />;
      })}
    </EffectBox>
  );
}

function effectHairFishLoop(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = (context.now % 4200) / 1000;
  return (
    <EffectBox context={context}>
      <HairFish w={effect.width} h={effect.height} scale={scale} t={t} />
    </EffectBox>
  );
}

function effectCorridorYellow(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "mirror_corridor_seen") / 2200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(effect.width * (0.62 - 0.04 * p), scale), top: px(effect.height * 0.15, scale), width: px(effect.width * (0.24 + 0.06 * p), scale), height: px(effect.height * 0.68, scale), backgroundColor: "rgba(30,28,28,0.65)", borderColor: "rgba(80,74,66,0.8)", borderWidth: px(2, scale) }} />
      <View style={{ position: "absolute", left: px(effect.width * 0.72, scale), top: px(effect.height * 0.28, scale), width: px(effect.width * 0.018, scale), height: px(effect.height * 0.43, scale), backgroundColor: `rgba(255,210,100,${0.2 + p * 0.65})` }} />
    </EffectBox>
  );
}

function effectGapHold(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const pulse = 0.6 + 0.4 * Math.sin(context.now / 240);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(effect.width * 0.48, scale), top: px(effect.height * 0.1, scale), width: px(effect.width * 0.04, scale), height: px(effect.height * 0.8, scale), backgroundColor: `rgba(255,220,120,${0.25 + 0.35 * pulse})` }} />
      <Text style={{ position: "absolute", left: px(effect.width * 0.1, scale), top: px(effect.height * 0.88, scale), fontSize: px(8, scale), color: "rgba(220,200,150,0.45)" }}>止于门缝</Text>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "mirror-barbershop-runtime-v6-extension-v1",
  gameId: "mirror-barbershop-runtime-v6-v2",
  needsContinuousClock: true,
  objectSprites: {
    old_barbershop_mirror_system: (context) => renderBarbershopSystem(context),
    chair_wait_hotspot: (context) => subtleHotspot(context),
    mirror_focus_hotspot: (context) => subtleHotspot(context),
    floor_hair_inspect_hotspot: (context) => subtleHotspot(context),
    delayed_self_silhouette_ref: (context) => delayedSelfSilhouette(context),
    door_gap_inspect_hotspot: (context) => subtleHotspot(context),
  },
  effectTypes: {
    scissor_air_cut_timing: (context) => effectScissorAir(context),
    delayed_hair_manifest: (context) => effectDelayedHair(context),
    hair_fish_shadow_loop: (context) => effectHairFishLoop(context),
    mirror_corridor_yellow_reveal: (context) => effectCorridorYellow(context),
    unenterable_gap_hold: (context) => effectGapHold(context),
  },
  getActionLabel: (object) => {
    if (object.id.includes("chair") || object.sprite === "chair_wait_hotspot") return "坐着等";
    if (object.id.includes("mirror") || object.sprite === "mirror_focus_hotspot") return "看镜子";
    if (object.id.includes("floor") || object.sprite === "floor_hair_inspect_hotspot") return "看地上发丝";
    if (object.id.includes("door") || object.sprite === "door_gap_inspect_hotspot") return "看门缝灯";
    return "观察";
  },
};
