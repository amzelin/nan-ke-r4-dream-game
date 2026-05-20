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
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {});
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function rippleStyle(i: number, progress: number, scale: number, floorY: number) {
  const base = 0.2 + i * 0.22;
  const p = (progress - base) * 2.2;
  const visible = p > 0 && p < 1.2;
  const size = (10 + i * 10 + p * 22) * scale;
  const opacity = visible ? Math.max(0, 0.28 - p * 0.2) : 0;
  return {
    position: "absolute" as const,
    left: (45 - size / scale / 2) * scale,
    top: floorY - size * 0.35,
    width: size,
    height: size * 0.35,
    borderRadius: size,
    borderWidth: Math.max(1, Math.round(scale)),
    borderColor: `rgba(170,200,220,${opacity})`,
    backgroundColor: "transparent",
  };
}

function HospitalCorridorWindowSystem(context: DreamObjectRenderContext) {
  const { scale, object } = context;
  const w = object.width;
  const h = object.height;

  const dripAge = flagAge(context, "drip_observed");
  const shadowAge = flagAge(context, "shadow_watched");
  const bendAge = flagAge(context, "bedrail_touched");

  const dripLoop = (dripAge % 5200) / 5200;
  const dropY = 0.16 + dripLoop * 0.54;
  const dropBright = 0.45 + (1 - Math.abs(dripLoop - 0.82) * 1.5) * 0.35;

  const shadowT = Math.min(1, shadowAge / 5200);
  const bendT = Math.min(1, bendAge / 4200);

  const corridor = { x: 0, y: 0, w, h };
  const floorTop = h * (0.67 - bendT * 0.07);
  const windowRect = {
    x: w * 0.32 + bendT * w * 0.03,
    y: h * 0.14 + bendT * h * 0.02,
    w: w * 0.36 - bendT * w * 0.06,
    h: h * 0.42,
  };

  const bedrailRect = { x: w * 0.06, y: h * 0.6, w: w * 0.28, h: h * 0.26 };

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: h * scale, backgroundColor: "#14161b" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: floorTop * scale, backgroundColor: "#1a1e25" }} />

        {Array.from({ length: 6 }).map((_, i) => {
          const yy = (h * 0.1 + i * h * 0.09) * scale;
          const o = 0.08 + (i % 2) * 0.03;
          return <View key={`light-${i}`} style={{ position: "absolute", left: w * 0.22 * scale, top: yy, width: w * 0.56 * scale, height: h * 0.018 * scale, backgroundColor: `rgba(190,205,220,${o})` }} />;
        })}

        {Array.from({ length: 7 }).map((_, i) => {
          const yy = (h * 0.2 + i * h * 0.075) * scale;
          const len = (w * (0.2 + i * 0.05 + bendT * 0.05)) * scale;
          return <View key={`door-l-${i}`} style={{ position: "absolute", left: w * 0.02 * scale, top: yy, width: len, height: h * 0.012 * scale, backgroundColor: "rgba(80,88,98,0.35)" }} />;
        })}

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.w * scale, height: windowRect.h * scale, overflow: "hidden", backgroundColor: "#0c0f14" }}>
          <View style={{ position: "absolute", left: windowRect.w * 0.18 * scale, top: windowRect.h * 0.06 * scale, width: windowRect.w * 1.05 * scale, height: windowRect.h * 1.15 * scale, borderRadius: windowRect.w * 0.5 * scale, backgroundColor: "#c9d2dc" }} />
          <View style={{ position: "absolute", left: windowRect.w * 0.45 * scale, top: windowRect.h * 0.02 * scale, width: windowRect.w * 0.12 * scale, height: windowRect.h * 0.12 * scale, backgroundColor: "#d8e0e8" }} />
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={`mark-${i}`} style={{ position: "absolute", left: windowRect.w * 0.66 * scale, top: (windowRect.h * (0.12 + i * 0.13) - bendT * i * 2) * scale, width: windowRect.w * 0.1 * scale, height: Math.max(1, scale), backgroundColor: "rgba(110,120,130,0.75)" }} />
          ))}
          <View style={{ position: "absolute", left: windowRect.w * 0.5 * scale, top: windowRect.h * dropY * scale, width: windowRect.w * 0.03 * scale, height: windowRect.w * 0.03 * scale, borderRadius: windowRect.w * 0.02 * scale, backgroundColor: `rgba(220,230,242,${dropBright})` }} />
          <View style={{ position: "absolute", left: (windowRect.w * (0.5 - bendT * 0.08)) * scale, top: (windowRect.h * (0.08 - bendT * 0.03)) * scale, width: windowRect.w * (0.012 + bendT * 0.01) * scale, height: windowRect.h * (0.18 + bendT * 0.2) * scale, backgroundColor: "rgba(220,230,240,0.82)" }} />
        </View>

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.w * scale, height: windowRect.h * scale, borderWidth: Math.max(2, Math.round(scale * 2)), borderColor: "#697280", backgroundColor: "transparent" }} />

        <View style={{ position: "absolute", left: (windowRect.x - bendT * w * 0.025) * scale, top: windowRect.y * scale, width: (windowRect.w * 0.08 + bendT * w * 0.05) * scale, height: windowRect.h * scale, borderRadius: bendT * windowRect.h * 0.3 * scale, backgroundColor: "rgba(98,108,120,0.9)" }} />
        <View style={{ position: "absolute", left: (windowRect.x + windowRect.w - windowRect.w * 0.08 - bendT * w * 0.025) * scale, top: windowRect.y * scale, width: (windowRect.w * 0.08 + bendT * w * 0.05) * scale, height: windowRect.h * scale, borderRadius: bendT * windowRect.h * 0.3 * scale, backgroundColor: "rgba(98,108,120,0.9)" }} />

        <View style={{ position: "absolute", left: 0, top: floorTop * scale, width: w * scale, height: (h - floorTop) * scale, backgroundColor: "#2a2e34" }} />
        {Array.from({ length: 16 }).map((_, i) => {
          const x = (w * (0.03 + i * 0.065 - bendT * 0.02 * (i / 16))) * scale;
          return <View key={`tile-${i}`} style={{ position: "absolute", left: x, top: floorTop * scale, width: Math.max(1, scale), height: (h - floorTop) * scale, backgroundColor: "rgba(160,175,188,0.14)" }} />;
        })}

        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`ripple-${i}`} style={rippleStyle(i, dripLoop, scale, floorTop * scale + (h - floorTop) * 0.12 * scale)} />
        ))}

        <View style={{ position: "absolute", left: (w * (0.12 + shadowT * 0.52)) * scale, top: (h * (0.28 + shadowT * 0.08 - bendT * 0.04)) * scale, width: (w * (0.1 + bendT * 0.09)) * scale, height: (h * (0.24 + bendT * 0.07)) * scale, backgroundColor: `rgba(20,20,24,${0.06 + shadowT * 0.22})`, borderRadius: w * 0.05 * scale, transform: [{ skewY: `${-8 - bendT * 10}deg` }] }} />

        <View style={{ position: "absolute", left: bedrailRect.x * scale, top: bedrailRect.y * scale, width: bedrailRect.w * scale, height: bedrailRect.h * scale }}>
          {Array.from({ length: 3 }).map((_, i) => {
            const jitter = bendT > 0 ? Math.sin((context.now / 90) + i) * (2.2 * (1 - Math.min(1, bendAge / 2500))) : 0;
            return (
              <View
                key={`rail-${i}`}
                style={{
                  position: "absolute",
                  left: (bedrailRect.w * 0.03 + i * bedrailRect.w * 0.3 + jitter) * scale,
                  top: bedrailRect.h * 0.05 * scale,
                  width: bedrailRect.w * 0.045 * scale,
                  height: bedrailRect.h * 0.9 * scale,
                  backgroundColor: "#b7c0cb",
                }}
              />
            );
          })}
          <View style={{ position: "absolute", left: bedrailRect.w * 0.01 * scale, top: bedrailRect.h * 0.05 * scale, width: bedrailRect.w * 0.94 * scale, height: bedrailRect.h * 0.08 * scale, backgroundColor: "#ccd4de" }} />
          <View style={{ position: "absolute", left: bedrailRect.w * 0.01 * scale, top: bedrailRect.h * 0.78 * scale, width: bedrailRect.w * 0.94 * scale, height: bedrailRect.h * 0.08 * scale, backgroundColor: "#a6afbc" }} />
          {bendT > 0 && <View style={{ position: "absolute", left: 0, top: 0, width: bedrailRect.w * scale, height: bedrailRect.h * scale, backgroundColor: `rgba(210,228,245,${0.08 + 0.16 * (1 - Math.min(1, bendAge / 1800))})` }} />}
        </View>

        <View style={{ position: "absolute", left: 0, top: h * 0.86 * scale, width: w * scale, height: h * 0.14 * scale, backgroundColor: "rgba(10,11,14,0.42)" }} />
      </View>
    </SpriteBox>
  );
}

const EmptyHotspot = (context: DreamObjectRenderContext) => (
  <SpriteBox context={context}>
    <View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundColor: "transparent" }} />
  </SpriteBox>
);

function SlowDripFloorRipple(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context, "drip_observed");
  const t = (age % 5200) / 5200;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 4 }).map((_, i) => {
          const p = (t - i * 0.18) * 1.8;
          const size = Math.max(0, 8 + p * 24) * scale;
          const opacity = p > 0 ? Math.max(0, 0.22 - p * 0.17) : 0;
          return <View key={i} style={{ position: "absolute", left: (effect.width * 0.5 - size / scale / 2) * scale, top: (effect.height * 0.45 - size * 0.18 / scale) * scale, width: size, height: size * 0.36, borderRadius: size, borderWidth: Math.max(1, Math.round(scale)), borderColor: `rgba(170,200,220,${opacity})` }} />;
        })}
      </View>
    </EffectBox>
  );
}

function UnseenNurseWallShadow(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = Math.min(1, flagAge(context, "shadow_watched") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: (effect.width * (0.05 + t * 0.72)) * scale, top: (effect.height * (0.18 + t * 0.05)) * scale, width: effect.width * (0.16 + t * 0.06) * scale, height: effect.height * (0.5 + t * 0.08) * scale, borderRadius: effect.width * 0.08 * scale, backgroundColor: `rgba(18,18,22,${0.08 + t * 0.25})` }} />
    </EffectBox>
  );
}

function BedrailLineTension(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = Math.min(1, flagAge(context, "bedrail_touched") / 2400);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: effect.width * 0.06 * scale, top: effect.height * 0.65 * scale, width: effect.width * (0.88 - t * 0.1) * scale, height: Math.max(2, Math.round(scale * 2)), backgroundColor: "rgba(210,226,238,0.9)", transform: [{ rotate: `${-8 + t * 9}deg` }] }} />
    </EffectBox>
  );
}

function WindowFrameBottleBend(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = Math.min(1, flagAge(context, "bedrail_touched") / 4200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: effect.width * (0.24 - t * 0.04) * scale, top: effect.height * 0.1 * scale, width: effect.width * (0.08 + t * 0.08) * scale, height: effect.height * 0.56 * scale, borderRadius: effect.height * 0.2 * t * scale, backgroundColor: "rgba(105,116,128,0.8)" }} />
      <View style={{ position: "absolute", left: effect.width * (0.68 - t * 0.04) * scale, top: effect.height * 0.1 * scale, width: effect.width * (0.08 + t * 0.08) * scale, height: effect.height * 0.56 * scale, borderRadius: effect.height * 0.2 * t * scale, backgroundColor: "rgba(105,116,128,0.8)" }} />
    </EffectBox>
  );
}

function PostTransformDripLoop(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context, "bedrail_touched");
  const t = (age % 5600) / 5600;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: effect.width * 0.52 * scale, top: effect.height * (0.08 + t * 0.62) * scale, width: effect.width * 0.03 * scale, height: effect.width * 0.03 * scale, borderRadius: effect.width * 0.02 * scale, backgroundColor: "rgba(220,232,244,0.85)" }} />
        <View style={{ position: "absolute", left: effect.width * 0.15 * scale, top: effect.height * 0.72 * scale, width: effect.width * 0.7 * scale, height: effect.height * 0.2 * scale, borderRadius: effect.width * 0.5 * scale, backgroundColor: `rgba(175,198,220,${0.08 + 0.08 * Math.sin(context.now / 420)})` }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "hospital-drip-moon-v60-extension-v1",
  gameId: "hospital-drip-moon-v60-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("window") || object.sprite === "window_observe_hotspot") return "观察窗外";
    if (object.id.includes("shadow") || object.sprite === "wall_shadow_hotspot") return "看墙影";
    if (object.id.includes("bedrail") || object.sprite === "bedrail_touch_hotspot") return "触摸床栏";
    return undefined;
  },
  objectSprites: {
    hospital_corridor_window_system: (context) => <HospitalCorridorWindowSystem {...context} />,
    window_observe_hotspot: (context) => <EmptyHotspot {...context} />,
    wall_shadow_hotspot: (context) => <EmptyHotspot {...context} />,
    bedrail_touch_hotspot: (context) => <EmptyHotspot {...context} />,
  },
  effectTypes: {
    slow_drip_floor_ripple: (context) => <SlowDripFloorRipple {...context} />,
    unseen_nurse_wall_shadow: (context) => <UnseenNurseWallShadow {...context} />,
    bedrail_line_tension: (context) => <BedrailLineTension {...context} />,
    window_frame_bottle_bend: (context) => <WindowFrameBottleBend {...context} />,
    post_transform_drip_loop: (context) => <PostTransformDripLoop {...context} />,
  },
};
