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

type FlagsCarrier = { activeFlags?: Record<string, number> };

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext) {
  return ((context as unknown as FlagsCarrier).activeFlags ?? {}) as Record<string, number>;
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string) {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function progression(context: DreamObjectRenderContext | DreamEffectRenderContext) {
  const p1 = clamp01(flagAge(context, "bell_press_1") / 2200);
  const p2 = clamp01(flagAge(context, "bell_press_2") / 2200);
  const p3 = clamp01(flagAge(context, "bell_press_3") / 2400);
  const p4 = clamp01(flagAge(context, "final_bell_pressed") / 2600);
  const level = 0.14 + 0.18 * p1 + 0.16 * p2 + 0.2 * p3 + 0.27 * p4;
  const dark = clamp01(p4);
  return { p1, p2, p3, p4, level: clamp01(level), dark };
}

function BusWindowCompositor(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  const w = object.width * scale;
  const h = object.height * scale;
  const t = now / 1000;
  const { level, p2, p3, p4, dark } = progression(context);

  const seatW = Math.max(18 * scale, w * 0.11);
  const aisleX = w * 0.42;
  const windowX = w * 0.48;
  const windowW = w * 0.48;
  const windowY = h * 0.12;
  const windowH = h * 0.68;
  const seaTop = windowY + windowH * (1 - level);
  const scroll = ((t * 30) % (windowW + 80 * scale)) - 80 * scale;
  const buoyScroll = ((t * 40) % (windowW + 120 * scale)) - 120 * scale;

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", width: w, height: h, backgroundColor: "#0f1420" }} />

      <View style={{ position: "absolute", left: 0, top: h * 0.06, width: w, height: h * 0.08, backgroundColor: dark > 0.8 ? "#141822" : "#c9d6e7", opacity: 0.15 + (1 - dark) * 0.35 }} />
      <View style={{ position: "absolute", left: 0, top: h * 0.15, width: w, height: h * 0.01, backgroundColor: "#6f7a8f", opacity: 0.5 }} />

      {Array.from({ length: 6 }).map((_, i) => (
        <View key={`ring-${i}`} style={{ position: "absolute", left: (0.12 + i * 0.12) * w, top: h * 0.18, width: 10 * scale, height: 20 * scale, borderWidth: 2 * scale, borderColor: "#8ea0b6", borderRadius: 6 * scale, opacity: 0.35 }} />
      ))}

      <View style={{ position: "absolute", left: 0, top: h * 0.76, width: w, height: h * 0.24, backgroundColor: "#202838" }} />
      <View style={{ position: "absolute", left: aisleX - 8 * scale, top: h * 0.5, width: 16 * scale, height: h * 0.5, backgroundColor: "#2a3142" }} />

      {Array.from({ length: 4 }).map((_, i) => (
        <View key={`seat-left-${i}`} style={{ position: "absolute", left: 4 * scale, top: h * (0.58 - i * 0.12), width: seatW, height: h * 0.16, backgroundColor: "#33435f", borderTopWidth: 2 * scale, borderTopColor: "#5d6f8c", opacity: 0.95 - i * 0.15 }} />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <View key={`seat-right-${i}`} style={{ position: "absolute", left: aisleX + 12 * scale, top: h * (0.58 - i * 0.12), width: seatW, height: h * 0.16, backgroundColor: "#33435f", borderTopWidth: 2 * scale, borderTopColor: "#5d6f8c", opacity: 0.95 - i * 0.15 }} />
      ))}

      <View style={{ position: "absolute", left: w * 0.86, top: h * 0.28, width: w * 0.08, height: h * 0.33, backgroundColor: "#111623", borderLeftWidth: 2 * scale, borderLeftColor: "#5c6476" }}>
        <View style={{ position: "absolute", left: w * 0.018, top: h * 0.08, width: w * 0.035, height: h * 0.16, backgroundColor: "#20283a", borderTopLeftRadius: 8 * scale, borderTopRightRadius: 8 * scale }} />
      </View>

      <View style={{ position: "absolute", left: w * 0.73, top: h * 0.2, width: w * 0.09, height: h * 0.05, backgroundColor: "#1c2433", borderWidth: 1 * scale, borderColor: "#5e6d85", opacity: 0.9 }}>
        <Text style={{ color: "#cde2ff", fontSize: 8 * scale, letterSpacing: 0.5 * scale, opacity: 0.4 + p2 * 0.5 }}>
          忘·站·名
        </Text>
      </View>

      <View style={{ position: "absolute", left: windowX, top: windowY, width: windowW, height: windowH, backgroundColor: "#0a0f1a", borderWidth: 5 * scale, borderColor: "#3d475d", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: windowW, height: windowH, backgroundColor: "#0a1323" }} />

        {Array.from({ length: 5 }).map((_, i) => (
          <View
            key={`sea-band-${i}`}
            style={{
              position: "absolute",
              left: -windowW + scroll + i * (windowW * 0.6),
              top: seaTop + 8 * scale + ((i % 2) * 6 + Math.sin(t * 1.6 + i) * 2) * scale,
              width: windowW * 0.9,
              height: 10 * scale,
              backgroundColor: i % 2 ? "#6fa6c9" : "#4f89b0",
              opacity: 0.2 + 0.1 * i,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: 0, top: seaTop, width: windowW, height: windowH - (seaTop - windowY), backgroundColor: "#27486a", opacity: 0.68 + p3 * 0.12 + p4 * 0.12 }} />
        <View style={{ position: "absolute", left: 0, top: seaTop - 2 * scale, width: windowW, height: 4 * scale, backgroundColor: "#9fd7ff", opacity: 0.55 }} />

        {Array.from({ length: 4 }).map((_, i) => {
          const x = -40 * scale + buoyScroll + i * (windowW * 0.36);
          return (
            <View key={`buoy-${i}`} style={{ position: "absolute", left: x, top: seaTop - 26 * scale - (i % 2) * 8 * scale, width: 3 * scale, height: 30 * scale, backgroundColor: "#5c6f82", opacity: 0.7 }}>
              <View style={{ position: "absolute", left: -5 * scale, top: -6 * scale, width: 12 * scale, height: 8 * scale, backgroundColor: "#f4d687", borderRadius: 4 * scale, opacity: 0.8 }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", right: 16 * scale, top: seaTop - 18 * scale, width: 8 * scale, height: 24 * scale, backgroundColor: "#6d7384", opacity: 0.95 * p4 }}>
          <View style={{ position: "absolute", left: -8 * scale, top: -8 * scale, width: 24 * scale, height: 10 * scale, backgroundColor: "#f9efb0", opacity: 0.95 }} />
        </View>

        {Array.from({ length: 3 }).map((_, i) => (
          <View key={`reflection-${i}`} style={{ position: "absolute", left: (0.08 + i * 0.26) * windowW, top: 0, width: 3 * scale, height: windowH, backgroundColor: "#e2f0ff", opacity: 0.07 + p3 * 0.03 + dark * 0.05 }} />
        ))}
      </View>

      {Array.from({ length: 3 }).map((_, i) => (
        <View key={`win-div-${i}`} style={{ position: "absolute", left: windowX + (i + 1) * (windowW / 4) - 2 * scale, top: windowY, width: 4 * scale, height: windowH, backgroundColor: "#38435a", opacity: 0.95 }} />
      ))}

      <View style={{ position: "absolute", left: 0, top: h * 0.83, width: w, height: h * 0.17, backgroundColor: "#0a0d14", opacity: 0.35 + dark * 0.5 }} />
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: "#03050a", opacity: 0.08 + dark * 0.62 }} />
    </SpriteBox>
  );
}

function subtleHotspot(context: DreamObjectRenderContext, alpha = 0.08) {
  const { object, scale } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: object.width * scale, height: object.height * scale, borderWidth: 1 * scale, borderColor: `rgba(220,240,255,${alpha})`, backgroundColor: `rgba(160,200,240,${alpha * 0.4})` }} />
    </SpriteBox>
  );
}

function SeaLevelRiseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const { p1, p2, p3, p4 } = progression(context);
  const intensity = clamp01(p1 * 0.4 + p2 * 0.7 + p3 * 0.9 + p4);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: effect.height * scale * (0.8 - intensity * 0.55), width: effect.width * scale, height: effect.height * scale * 0.22, backgroundColor: "#77c6ff", opacity: 0.12 + intensity * 0.18 }} />
    </EffectBox>
  );
}

function BuoyLampScrollEffect(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const t = now / 1000;
  const w = effect.width * scale;
  const h = effect.height * scale;
  return (
    <EffectBox context={context}>
      {Array.from({ length: 4 }).map((_, i) => {
        const x = (((t * 36 + i * 60) % (w + 40 * scale)) - 40 * scale);
        return <View key={i} style={{ position: "absolute", left: w - x, top: h * (0.55 + (i % 2) * 0.12), width: 8 * scale, height: 8 * scale, borderRadius: 4 * scale, backgroundColor: "#f4df9a", opacity: 0.18 }} />;
      })}
    </EffectBox>
  );
}

function ForgottenAnnouncerEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const a = clamp01(flagAge(context, "announcer_heard") / 1400);
  return (
    <EffectBox context={context}>
      <Text style={{ color: "#d9ebff", fontSize: 9 * scale, opacity: 0.1 + a * 0.25, letterSpacing: 1 * scale }}>忘记的站名</Text>
    </EffectBox>
  );
}

function BusLightsOutEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "final_bell_pressed") / 2600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: "#02040a", opacity: p * 0.7 }} />
    </EffectBox>
  );
}

function UnturningDriverStillnessEffect(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const pulse = 0.08 + Math.sin(now / 450) * 0.02;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: effect.width * scale * 0.4, top: effect.height * scale * 0.2, width: effect.width * scale * 0.22, height: effect.height * scale * 0.6, backgroundColor: "#0f1420", borderLeftWidth: 2 * scale, borderLeftColor: "#536077", opacity: pulse }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "night-bus-sea-window-runtime-v6-extension-v1",
  gameId: "night-bus-sea-window-runtime-v6-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("bell") || object.sprite === "stop_bell_hotspot") return "按铃";
    if (object.id.includes("window") || object.sprite === "window_inspect_hotspot") return "看窗外";
    if (object.id.includes("announcer") || object.sprite === "announcer_inspect_hotspot") return "听报站";
    if (object.id.includes("driver") || object.sprite === "driver_inspect_hotspot") return "看司机";
    return undefined;
  },
  objectSprites: {
    night_bus_window_compositor: (context) => <BusWindowCompositor {...context} />,
    window_inspect_hotspot: (context) => subtleHotspot(context, 0.04),
    stop_bell_hotspot: (context) => subtleHotspot(context, 0.12),
    announcer_inspect_hotspot: (context) => subtleHotspot(context, 0.05),
    driver_inspect_hotspot: (context) => subtleHotspot(context, 0.05),
    seat_edge_shadow: (context) => (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: context.object.width * context.scale, height: context.object.height * context.scale, backgroundColor: "#03060f", opacity: 0.4 }} />
      </SpriteBox>
    ),
  },
  effectTypes: {
    sea_level_rise_effect: (context) => <SeaLevelRiseEffect {...context} />,
    buoy_lamp_scroll_effect: (context) => <BuoyLampScrollEffect {...context} />,
    forgotten_announcer_effect: (context) => <ForgottenAnnouncerEffect {...context} />,
    bus_lights_out_effect: (context) => <BusLightsOutEffect {...context} />,
    unturning_driver_stillness_effect: (context) => <UnturningDriverStillnessEffect {...context} />,
  },
};
