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

function flagsOf(context: { activeFlags?: Record<string, number> }) {
  return context.activeFlags ?? {};
}

function flagAge(context: { now: number; activeFlags?: Record<string, number> }, flag: string) {
  const startedAt = flagsOf(context)[flag];
  if (startedAt == null) return 0;
  return Math.max(0, context.now - startedAt);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(v: number) {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function FreezerSpaceSystem(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  const w = object.width;
  const h = object.height;

  const inspectedAge = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "freezer_inspected");
  const openedAge = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "freezer_opened");
  const counterOnceAge = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "counter_looked_once");
  const counterTwiceAge = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "counter_looked_twice");
  const followedAge = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "snow_path_followed");

  const inspectT = clamp01(inspectedAge / 2200);
  const openT = clamp01(openedAge / 3600);
  const counter1T = clamp01(counterOnceAge / 1800);
  const counter2T = clamp01(counterTwiceAge / 1600);
  const followT = clamp01(followedAge / 2800);

  const aisleRect = { x: 0, y: 0, width: w, height: h };
  const freezerRect = { x: w * 0.06, y: h * 0.3, width: w * 0.66, height: h * 0.48 };
  const counterRect = { x: w * 0.73, y: h * 0.42, width: w * 0.23, height: h * 0.32 };
  const floorRect = { x: 0, y: h * 0.74, width: w, height: h * 0.26 };

  const doorOpenPx = freezerRect.width * 0.22 * openT;
  const fogLen = freezerRect.width * (0.08 + 0.9 * openT);
  const fogHeight = h * (0.02 + 0.09 * openT);
  const snowCoverage = clamp01((openedAge - 800) / 2600);
  const windowReveal = clamp01((openedAge - 1200) / 2200);
  const syncPulse = 0.5 + 0.5 * Math.sin((now / 170) * (0.8 + inspectT * 0.8));

  const counterDark = clamp01(counter1T * 0.58 + counter2T * 0.42);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: h * scale, overflow: "hidden", backgroundColor: "#0d1020" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: aisleRect.width * scale, height: aisleRect.height * scale, backgroundColor: "#15192b" }} />

        <View
          style={{
            position: "absolute",
            left: w * 0.02 * scale,
            top: h * 0.08 * scale,
            width: w * 0.96 * scale,
            height: h * 0.05 * scale,
            backgroundColor: `rgba(210,225,255,${0.22 + 0.18 * syncPulse})`,
          }}
        />

        {Array.from({ length: 11 }).map((_, i) => (
          <View
            key={`tile-${i}`}
            style={{
              position: "absolute",
              left: (i * (w / 11)) * scale,
              top: floorRect.y * scale,
              width: (w / 11 - 1) * scale,
              height: floorRect.height * scale,
              borderWidth: 1 * scale,
              borderColor: "#394258",
              backgroundColor: "#6e7586",
            }}
          />
        ))}

        <View style={{ position: "absolute", left: 0, top: h * 0.2 * scale, width: w * 0.16 * scale, height: h * 0.62 * scale, backgroundColor: "#2a3346" }} />
        <View style={{ position: "absolute", left: 0, top: h * 0.2 * scale, width: w * 0.16 * scale, height: h * 0.62 * scale, borderRightWidth: 3 * scale, borderColor: "#20283a" }} />
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`ls-${i}`} style={{ position: "absolute", left: w * 0.01 * scale, top: (h * (0.24 + i * 0.09)) * scale, width: w * 0.13 * scale, height: h * 0.01 * scale, backgroundColor: "#46526e" }} />
        ))}

        <View style={{ position: "absolute", left: freezerRect.x * scale, top: freezerRect.y * scale, width: freezerRect.width * scale, height: freezerRect.height * scale, backgroundColor: "#20283a", borderWidth: 3 * scale, borderColor: "#68758f", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: freezerRect.width * scale, height: freezerRect.height * scale, backgroundColor: "#0a0f19" }} />

          {Array.from({ length: 5 }).map((_, row) => (
            <View key={`shelf-${row}`} style={{ position: "absolute", left: freezerRect.width * 0.03 * scale, top: freezerRect.height * (0.12 + row * 0.17) * scale, width: freezerRect.width * 0.9 * scale, height: freezerRect.height * 0.015 * scale, backgroundColor: "#7182a0" }} />
          ))}

          {Array.from({ length: 4 }).map((_, row) =>
            Array.from({ length: 9 }).map((__, col) => {
              const px = freezerRect.width * (0.08 + col * 0.09);
              const py = freezerRect.height * (0.16 + row * 0.17);
              const tapWave = Math.sin(now / 120 + col * 0.9 + row * 0.6);
              const tapAmp = inspectT * (tapWave > 0.35 ? 1 : 0.25);
              const handX = px + freezerRect.width * 0.045 * tapAmp;
              return (
                <View key={`pack-${row}-${col}`} style={{ position: "absolute", left: px * scale, top: py * scale, width: freezerRect.width * 0.065 * scale, height: freezerRect.height * 0.11 * scale, backgroundColor: row % 2 === 0 ? "#b7c5df" : "#9db0cf", borderWidth: 1 * scale, borderColor: "#7e8ea8" }}>
                  <View style={{ position: "absolute", left: freezerRect.width * 0.016 * scale, top: freezerRect.height * 0.028 * scale, width: freezerRect.width * 0.018 * scale, height: freezerRect.height * 0.03 * scale, backgroundColor: "#2a3550" }} />
                  <View style={{ position: "absolute", left: handX * 0.001 * scale, top: freezerRect.height * 0.05 * scale, width: freezerRect.width * 0.018 * scale, height: freezerRect.height * 0.012 * scale, backgroundColor: `rgba(238,245,255,${0.2 + 0.7 * tapAmp})` }} />
                </View>
              );
            })
          )}

          <View style={{ position: "absolute", left: freezerRect.width * 0.8 * scale, top: freezerRect.height * 0.34 * scale, width: freezerRect.width * 0.15 * scale, height: freezerRect.height * 0.2 * scale, backgroundColor: "#3a2f35", borderWidth: 1 * scale, borderColor: "#7b6b70", opacity: windowReveal }}>
            <View style={{ position: "absolute", left: freezerRect.width * 0.03 * scale, top: freezerRect.height * 0.04 * scale, width: freezerRect.width * 0.08 * scale, height: freezerRect.height * 0.08 * scale, backgroundColor: `rgba(255,220,110,${0.45 + 0.45 * (0.5 + 0.5 * Math.sin(now / 500))})` }} />
          </View>

          <View style={{ position: "absolute", left: freezerRect.width * 0.01 * scale, top: freezerRect.height * 0.01 * scale, width: freezerRect.width * 0.98 * scale, height: freezerRect.height * 0.98 * scale, borderWidth: 2 * scale, borderColor: "rgba(220,240,255,0.25)" }} />
        </View>

        <View
          style={{
            position: "absolute",
            left: (freezerRect.x + freezerRect.width - freezerRect.width * 0.28 + doorOpenPx) * scale,
            top: freezerRect.y * scale,
            width: freezerRect.width * 0.28 * scale,
            height: freezerRect.height * scale,
            backgroundColor: "rgba(170,205,235,0.18)",
            borderWidth: 2 * scale,
            borderColor: "#86a0c0",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: (freezerRect.x + freezerRect.width - freezerRect.width * 0.03 + doorOpenPx) * scale,
            top: (freezerRect.y + freezerRect.height * 0.3) * scale,
            width: freezerRect.width * 0.014 * scale,
            height: freezerRect.height * 0.34 * scale,
            backgroundColor: "#c9d2df",
          }}
        />

        {openT > 0.01 && (
          <>
            <View
              style={{
                position: "absolute",
                left: (freezerRect.x + freezerRect.width - freezerRect.width * 0.12) * scale,
                top: (freezerRect.y + freezerRect.height * 0.84) * scale,
                width: fogLen * scale,
                height: fogHeight * scale,
                backgroundColor: `rgba(230,240,255,${0.2 + 0.45 * openT})`,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (freezerRect.x + freezerRect.width * 0.45) * scale,
                top: (h * 0.78) * scale,
                width: (w * 0.48 * snowCoverage) * scale,
                height: (h * (0.16 + 0.04 * followT)) * scale,
                backgroundColor: `rgba(232,238,245,${0.35 + 0.45 * snowCoverage})`,
              }}
            />
            {Array.from({ length: 7 }).map((_, i) => (
              <View
                key={`snow-line-${i}`}
                style={{
                  position: "absolute",
                  left: (w * (0.5 + i * 0.06)) * scale,
                  top: (h * (0.79 + (i % 2) * 0.01)) * scale,
                  width: (w * (0.045 - i * 0.004) * (0.7 + 0.3 * snowCoverage)) * scale,
                  height: (h * 0.006) * scale,
                  backgroundColor: "rgba(245,250,255,0.7)",
                }}
              />
            ))}
          </>
        )}

        <View style={{ position: "absolute", left: counterRect.x * scale, top: counterRect.y * scale, width: counterRect.width * scale, height: counterRect.height * scale, backgroundColor: "#2f3646", borderWidth: 2 * scale, borderColor: "#59617a" }}>
          <View style={{ position: "absolute", left: counterRect.width * 0.08 * scale, top: counterRect.height * 0.1 * scale, width: counterRect.width * 0.22 * scale, height: counterRect.height * 0.14 * scale, backgroundColor: "#8ea0c4" }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: counterRect.width * scale, height: counterRect.height * scale, backgroundColor: `rgba(5,7,12,${counterDark * 0.9})` }} />
        </View>

        <View style={{ position: "absolute", left: (counterRect.x - w * 0.03) * scale, top: (counterRect.y - h * 0.08) * scale, width: (counterRect.width + w * 0.05) * scale, height: h * 0.06 * scale, backgroundColor: `rgba(190,210,255,${0.18 * (1 - counterDark)})` }} />

        <View style={{ position: "absolute", left: 0, top: h * 0.82 * scale, width: w * 0.3 * scale, height: h * 0.18 * scale, backgroundColor: "#253145" }} />
      </View>
    </SpriteBox>
  );
}

function HotspotTransparent(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: context.object.width * context.scale, height: context.object.height * context.scale, backgroundColor: "transparent" }} />
    </SpriteBox>
  );
}

function GlassTapRipple(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const w = effect.width;
  const h = effect.height;
  const t = (now % 900) / 900;
  const r1 = lerp(0.08, 0.42, t);
  const r2 = lerp(0.02, 0.26, t);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: h * scale }}>
        <View style={{ position: "absolute", left: (w * (0.5 - r1 / 2)) * scale, top: (h * (0.5 - r1 / 2)) * scale, width: (w * r1) * scale, height: (h * r1) * scale, borderWidth: 1 * scale, borderColor: `rgba(220,240,255,${0.35 * (1 - t)})` }} />
        <View style={{ position: "absolute", left: (w * (0.5 - r2 / 2)) * scale, top: (h * (0.5 - r2 / 2)) * scale, width: (w * r2) * scale, height: (h * r2) * scale, borderWidth: 1 * scale, borderColor: `rgba(240,250,255,${0.55 * (1 - t)})` }} />
      </View>
    </EffectBox>
  );
}

function FloorFogToSnow(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "freezer_opened");
  const t = clamp01(age / 3600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: 0, top: effect.height * 0.2 * scale, width: (effect.width * (0.2 + 0.8 * t)) * scale, height: effect.height * 0.36 * scale, backgroundColor: `rgba(228,238,248,${0.25 + 0.35 * t})` }} />
        <View style={{ position: "absolute", left: effect.width * 0.15 * scale, top: effect.height * 0.5 * scale, width: (effect.width * (0.1 + 0.82 * t)) * scale, height: effect.height * 0.42 * scale, backgroundColor: `rgba(240,245,252,${0.2 + 0.55 * t})` }} />
      </View>
    </EffectBox>
  );
}

function CounterDarkeningPush(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "counter_looked_once");
  const t = clamp01(age / 1700);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: `rgba(8,10,16,${0.08 + 0.52 * t})` }} />
    </EffectBox>
  );
}

function CounterSecondBlackout(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "counter_looked_twice");
  const t = clamp01(age / 1500);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: `rgba(2,3,7,${0.12 + 0.78 * t})` }} />
    </EffectBox>
  );
}

function YellowWindowBreath(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const age = flagAge(context as unknown as { now: number; activeFlags?: Record<string, number> }, "freezer_opened");
  const show = clamp01((age - 1000) / 1800);
  const pulse = 0.5 + 0.5 * Math.sin(now / 480);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: effect.width * 0.18 * scale, top: effect.height * 0.24 * scale, width: effect.width * 0.28 * scale, height: effect.height * 0.4 * scale, backgroundColor: `rgba(255,220,110,${(0.25 + pulse * 0.4) * show})` }} />
        <Text style={{ position: "absolute", left: effect.width * 0.54 * scale, top: effect.height * 0.66 * scale, color: `rgba(255,238,180,${0.65 * show})`, fontSize: 8 * scale }}> </Text>
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "freezer-snow-house-v61-extension-v1",
  gameId: "freezer-snow-house-v61-v2",
  needsContinuousClock: true,
  objectSprites: {
    convenience_freezer_space_system: (context) => <FreezerSpaceSystem {...context} />,
    glass_tapping_hotspot: (context) => <HotspotTransparent {...context} />,
    freezer_handle_hotspot: (context) => <HotspotTransparent {...context} />,
    counter_glance_hotspot: (context) => <HotspotTransparent {...context} />,
    snow_path_hotspot: (context) => <HotspotTransparent {...context} />,
  },
  effectTypes: {
    glass_tap_ripple: (context) => <GlassTapRipple {...context} />,
    floor_fog_to_snow: (context) => <FloorFogToSnow {...context} />,
    counter_darkening_push: (context) => <CounterDarkeningPush {...context} />,
    counter_second_blackout: (context) => <CounterSecondBlackout {...context} />,
    yellow_window_breath: (context) => <YellowWindowBreath {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("freezer_handle") || object.sprite === "freezer_handle_hotspot") return "拉开冷柜门";
    if (object.id.includes("glass_tapping") || object.sprite === "glass_tapping_hotspot") return "看敲玻璃";
    if (object.id.includes("counter_glance") || object.sprite === "counter_glance_hotspot") return "回头看收银台";
    if (object.id.includes("snow_path") || object.sprite === "snow_path_hotspot") return "沿雪路靠近";
    if (object.sprite === "convenience_freezer_space_system") return "观察冷柜";
    return undefined;
  },
};
