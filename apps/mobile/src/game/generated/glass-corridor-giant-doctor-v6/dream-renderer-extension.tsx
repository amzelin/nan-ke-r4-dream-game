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

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return Object.prototype.hasOwnProperty.call(flagsOf(context), flag);
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function corridorSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const isCalled = hasFlag(context, "call_pressed");
  const bedAge = hasFlag(context, "bed_passed") ? flagAge(context, "bed_passed") : context.now % 7000;
  const bedT = clamp01(bedAge / 4800);
  const numbersT = clamp01(flagAge(context, "numbers_flipped") / 1400);
  const eyeT = clamp01((isCalled ? flagAge(context, "call_pressed") : 0) / 2100);
  const doorT = clamp01((isCalled ? flagAge(context, "call_pressed") : 0) / 3600);
  const giantT = clamp01((hasFlag(context, "giant_bent_watching_numbers") ? flagAge(context, "giant_bent_watching_numbers") : context.now % 8000) / 4800);
  const tileT = clamp01((hasFlag(context, "playground_tiles_hospital") ? flagAge(context, "playground_tiles_hospital") : isCalled ? flagAge(context, "call_pressed") : 0) / 3200);

  const corridorH = h * 0.78;
  const floorTop = h * 0.6;
  const horizon = h * 0.3;

  const giantY = h * (0.16 + giantT * 0.24);
  const coatSway = Math.sin(context.now / 350) * (w * 0.01);

  const bedX = -w * 0.18 + bedT * (w * 1.32);
  const doorGap = Math.max(w * 0.006, w * 0.006 + doorT * (w * 0.08));

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", width: w, height: h, overflow: "hidden", backgroundColor: "#141922" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: "#1b2430" }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: horizon, backgroundColor: "#584b66" }} />
        <View style={{ position: "absolute", left: 0, top: horizon * 0.45, width: w, height: horizon * 0.55, backgroundColor: "#8a5d5b" }} />

        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={`building-${i}`}
            style={{
              position: "absolute",
              left: w * 0.62 + i * (w * 0.034),
              top: h * 0.08,
              width: w * 0.028,
              height: h * 0.28,
              backgroundColor: i % 2 === 0 ? "#2f3648" : "#343c50"
            }}
          />
        ))}

        <View style={{ position: "absolute", left: 0, top: h * 0.43, width: w, height: h * 0.17, backgroundColor: "#6f4e4f" }} />
        {Array.from({ length: 9 }).map((_, i) => (
          <View key={`track-${i}`} style={{ position: "absolute", left: i * (w / 8), top: h * 0.51 + (i % 2) * 1 * scale, width: w * 0.06, height: 2 * scale, backgroundColor: "#e8dcb7", opacity: 0.55 }} />
        ))}

        <View style={{ position: "absolute", left: w * 0.69, top: giantY - h * 0.02, width: w * 0.22, height: h * 0.5, backgroundColor: "#dfe7ee" }} />
        <View style={{ position: "absolute", left: w * 0.61, top: giantY + h * 0.03, width: w * 0.3, height: h * 0.2, backgroundColor: "#f3f7fb", transform: [{ skewX: "-10deg" }, { translateX: coatSway }] }} />
        <View style={{ position: "absolute", left: w * 0.68, top: giantY - h * 0.08, width: w * 0.1, height: h * 0.1, backgroundColor: "#eddccf", borderRadius: w * 0.03 }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: corridorH, backgroundColor: "rgba(175,195,220,0.1)" }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.12, height: corridorH, backgroundColor: "#2c3344" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: w * 0.12, height: corridorH, backgroundColor: "#2c3344" }} />

        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`glass-left-${i}`} style={{ position: "absolute", left: w * (0.12 + i * 0.1), top: 0, width: 2 * scale, height: corridorH, backgroundColor: "rgba(218,230,244,0.35)" }} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`glass-right-${i}`} style={{ position: "absolute", right: w * (0.12 + i * 0.1), top: 0, width: 2 * scale, height: corridorH, backgroundColor: "rgba(218,230,244,0.3)" }} />
        ))}

        <View style={{ position: "absolute", left: 0, top: floorTop, width: w, height: h - floorTop, backgroundColor: "#b9c2ca" }} />
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={`tile-v-${i}`} style={{ position: "absolute", left: i * (w / 18), top: floorTop, width: 1 * scale, height: h - floorTop, backgroundColor: "#99a3ad", opacity: 0.7 }} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <View key={`tile-h-${i}`} style={{ position: "absolute", left: 0, top: floorTop + i * ((h - floorTop) / 7), width: w, height: 1 * scale, backgroundColor: "#8f99a5", opacity: 0.55 }} />
        ))}

        <View style={{ position: "absolute", left: bedX, top: h * 0.5, width: w * 0.32, height: h * 0.09, backgroundColor: "#dce4ea", borderColor: "#6f7d8b", borderWidth: 2 * scale }} />
        <View style={{ position: "absolute", left: bedX + w * 0.01, top: h * 0.49, width: w * 0.03, height: h * 0.12, backgroundColor: "#c3d0db" }} />
        <View style={{ position: "absolute", left: bedX + w * 0.28, top: h * 0.49, width: w * 0.03, height: h * 0.12, backgroundColor: "#c3d0db" }} />
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={`wheel-${i}`} style={{ position: "absolute", left: bedX + w * (0.02 + i * 0.08), top: h * 0.595, width: w * 0.02, height: w * 0.02, borderRadius: w * 0.01, backgroundColor: "#3a4653" }} />
        ))}
        <View style={{ position: "absolute", left: bedX - w * 0.08, top: h * 0.58, width: w * 0.11, height: h * 0.06, backgroundColor: "rgba(245,245,248,0.88)", transform: [{ skewX: "-25deg" }] }} />

        {Array.from({ length: 5 }).map((_, i) => {
          const dw = w * 0.08;
          const dx = w * (0.18 + i * 0.12);
          const dy = h * 0.35;
          const flip = numbersT > 0 ? Math.max(0.12, Math.abs(Math.cos(numbersT * Math.PI * 1.2))) : 1;
          return (
            <View key={`door-${i}`}>
              <View style={{ position: "absolute", left: dx, top: h * 0.27, width: dw, height: h * 0.34, backgroundColor: "#6b7485", borderColor: "#47505f", borderWidth: 2 * scale }} />
              <View style={{ position: "absolute", left: dx + dw * 0.12, top: dy, width: dw * 0.76 * flip, height: h * 0.05, backgroundColor: numbersT < 0.5 ? "#ece9d8" : "#5f6672" }} />
              <Text style={{ position: "absolute", left: dx + dw * 0.35, top: dy + h * 0.01, color: "#2e333a", fontSize: Math.max(8, 10 * scale), opacity: numbersT < 0.45 ? 0.9 : 0.2 }}>0{i + 1}</Text>
            </View>
          );
        })}

        <View style={{ position: "absolute", left: w * 0.14, top: h * 0.37, width: w * 0.06, height: h * 0.08, backgroundColor: "#4f5866", borderWidth: 2 * scale, borderColor: "#2d333d" }} />
        <View style={{ position: "absolute", left: w * 0.149, top: h * 0.387, width: w * 0.042, height: h * 0.021, backgroundColor: "#7a1f22" }} />
        <View style={{ position: "absolute", left: w * 0.158, top: h * 0.414 + (isCalled ? h * 0.006 : 0), width: w * 0.025, height: h * 0.018, backgroundColor: isCalled ? "#a9adb4" : "#d8dce1", borderRadius: 2 * scale }} />

        {eyeT > 0.02 && (
          <View style={{ position: "absolute", left: w * 0.48, top: h * 0.06, width: w * (0.5 * eyeT), height: h * (0.36 * eyeT + 0.06), borderRadius: w * 0.2, backgroundColor: "rgba(237,230,221,0.95)" }}>
            <View style={{ position: "absolute", left: "25%", top: "30%", width: "45%", height: "45%", borderRadius: 999, backgroundColor: "#7d8f9a" }}>
              <View style={{ position: "absolute", left: "33%", top: "28%", width: "34%", height: "44%", borderRadius: 999, backgroundColor: "#1f2933" }} />
            </View>
          </View>
        )}

        <View style={{ position: "absolute", left: w * 0.82, top: h * 0.25, width: w * 0.14, height: h * 0.36, backgroundColor: "#4c5668", borderColor: "#2f3744", borderWidth: 2 * scale }} />
        <View style={{ position: "absolute", left: w * 0.82, top: h * 0.25, width: w * 0.07 - doorGap / 2, height: h * 0.36, backgroundColor: "#677284" }} />
        <View style={{ position: "absolute", left: w * 0.89 + doorGap / 2, top: h * 0.25, width: w * 0.07 - doorGap / 2, height: h * 0.36, backgroundColor: "#677284" }} />
        <View style={{ position: "absolute", left: w * 0.89 - doorGap / 2, top: h * 0.25, width: doorGap, height: h * 0.36, backgroundColor: "#8d6a5a" }} />

        <View style={{ position: "absolute", left: w * 0.89 - doorGap / 2, top: h * 0.46, width: doorGap, height: h * 0.22, overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.25, height: h * 0.22, backgroundColor: "#76595b" }} />
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={`out-line-${i}`} style={{ position: "absolute", left: i * (w * 0.03), top: h * 0.03 + (i % 2) * h * 0.01, width: w * 0.02, height: 2 * scale, backgroundColor: "#d7c79d", opacity: 0.55 }} />
          ))}
          {Array.from({ length: 8 }).map((_, i) => {
            const p = i / 8;
            const active = tileT > p;
            return <View key={`rewrite-${i}`} style={{ position: "absolute", left: i * (w * 0.03), bottom: 0, width: w * 0.03, height: h * 0.07, backgroundColor: active ? "#b8c1ca" : "#6f5d62", borderRightWidth: 1 * scale, borderColor: "#8a8f98" }} />;
          })}
        </View>

        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: corridorH, backgroundColor: "rgba(210,230,245,0.08)" }} />
      </View>
    </SpriteBox>
  );
}

function transparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ flex: 1 }} />
    </SpriteBox>
  );
}

function mistEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const drift = ((context.now / 90) % 40) * scale;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: -drift, top: h * 0.3, width: w * 0.7, height: h * 0.35, backgroundColor: "rgba(230,236,243,0.14)", borderRadius: h * 0.2 }} />
        <View style={{ position: "absolute", left: w * 0.4 - drift * 0.6, top: h * 0.45, width: w * 0.68, height: h * 0.28, backgroundColor: "rgba(242,245,250,0.12)", borderRadius: h * 0.16 }} />
      </View>
    </EffectBox>
  );
}

function windEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const shift = Math.sin(context.now / 180) * (w * 0.06);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`wind-${i}`} style={{ position: "absolute", left: w * (0.05 + i * 0.18) + shift, top: h * (0.18 + (i % 3) * 0.2), width: w * 0.12, height: 2 * scale, backgroundColor: "rgba(233,240,248,0.28)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function shimmerEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const pulse = 0.12 + (Math.sin(context.now / 260) + 1) * 0.12;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: `rgba(215,230,248,${pulse.toFixed(3)})` }} />
    </EffectBox>
  );
}

function pulseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = (Math.sin(context.now / 220) + 1) / 2;
  const rw = w * (0.2 + p * 0.6);
  const rh = h * (0.15 + p * 0.4);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: (w - rw) / 2, top: (h - rh) / 2, width: rw, height: rh, borderColor: "rgba(196,214,235,0.35)", borderWidth: 2 * scale, borderRadius: Math.max(rw, rh) }} />
      </View>
    </EffectBox>
  );
}

function vignetteEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.12, backgroundColor: "rgba(8,10,14,0.36)" }} />
        <View style={{ position: "absolute", left: 0, bottom: 0, width: w, height: h * 0.16, backgroundColor: "rgba(8,10,14,0.42)" }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.08, height: h, backgroundColor: "rgba(8,10,14,0.28)" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: w * 0.08, height: h, backgroundColor: "rgba(8,10,14,0.28)" }} />
      </View>
    </EffectBox>
  );
}

function scanEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const y = ((context.now / 12) % h);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: y, width: w, height: 2 * scale, backgroundColor: "rgba(210,230,247,0.25)" }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "glass-corridor-giant-doctor-v6-extension-v1",
  gameId: "glass-corridor-giant-doctor-v6-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("call_machine") || object.sprite === "call_machine_hotspot") return "按叫号机";
    if (object.id.includes("door_number") || object.sprite === "door_number_inspect_hotspot") return "看门牌";
    if (object.id.includes("glass_giant") || object.sprite === "glass_giant_inspect_hotspot") return "看玻璃外";
    if (object.id.includes("end_door") || object.sprite === "end_door_threshold_hotspot") return "靠近尽头门";
    if (object.sprite === "corridor_floor_walk_mask") return "沿连廊走";
    return undefined;
  },
  objectSprites: {
    glass_corridor_system: (context) => corridorSystemSprite(context),
    glass_giant_inspect_hotspot: (context) => transparentHotspot(context),
    corridor_floor_walk_mask: (context) => transparentHotspot(context),
    call_machine_hotspot: (context) => transparentHotspot(context),
    door_number_inspect_hotspot: (context) => transparentHotspot(context),
    end_door_threshold_hotspot: (context) => transparentHotspot(context)
  },
  effectTypes: {
    mist: (context) => mistEffect(context),
    wind: (context) => windEffect(context),
    shimmer: (context) => shimmerEffect(context),
    pulse: (context) => pulseEffect(context),
    vignette: (context) => vignetteEffect(context),
    scan: (context) => scanEffect(context)
  }
};
