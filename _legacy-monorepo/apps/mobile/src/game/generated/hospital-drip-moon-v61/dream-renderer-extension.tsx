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

function p(v: number, scale: number): number {
  return v * scale;
}

function CorridorSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const dripAge = flagAge(context, "observed_drip_window");
  const shadowAge = flagAge(context, "watched_shadow_wall");
  const pullAge = flagAge(context, "touched_bed_rail");

  const dripCycle = ((dripAge % 6200) / 6200);
  const shadowCycle = ((shadowAge % 5200) / 5200);
  const bend = Math.min(1, pullAge / 4200);
  const lineWarp = bend * 0.18;

  const floorTop = h * 0.7;
  const windowRect = { x: w * 0.77, y: h * 0.2, width: w * 0.2, height: h * 0.52 };
  const wallMid = h * 0.44;

  const dripY = windowRect.y + windowRect.height * (0.1 + dripCycle * 0.78);
  const rippleStrength = dripCycle > 0.72 ? (dripCycle - 0.72) / 0.28 : 0;
  const dimPulse = dripCycle > 0.46 && dripCycle < 0.68 ? 0.26 : 0;

  const shadowX = w * (0.06 + shadowCycle * 0.82);
  const shadowFade = shadowCycle > 0.88 ? (1 - (shadowCycle - 0.88) / 0.12) : 1;
  const shadowStretch = 1 + bend * 0.6;

  const tubeStart = { x: windowRect.x + windowRect.width * 0.62, y: windowRect.y + windowRect.height * 0.08 };
  const tubeMid = {
    x: w * (0.62 + (1 - bend) * 0.08),
    y: h * (0.42 - bend * 0.03),
  };
  const railRect = { x: w * 0.42, y: h * 0.6, width: w * 0.19, height: h * 0.18 };

  const frameInset = 6;
  const frameBendPx = p(bend * 14, scale);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: p(w, scale), height: p(h, scale), backgroundColor: "#0d111b", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: p(w, scale), height: p(floorTop, scale), backgroundColor: "#151c2b" }} />
        <View style={{ position: "absolute", left: 0, top: p(floorTop, scale), width: p(w, scale), height: p(h - floorTop, scale), backgroundColor: "#1a2233" }} />

        {Array.from({ length: 8 }).map((_, i) => {
          const lx = w * (0.06 + i * 0.11);
          const wy = wallMid + (i % 2 === 0 ? -2 : 2) + (bend * (i - 3) * 1.4);
          return <View key={`wall-line-${i}`} style={{ position: "absolute", left: p(lx, scale), top: p(wy, scale), width: p(w * 0.08, scale), height: p(2, scale), backgroundColor: "#2a3449", opacity: 0.7 }} />;
        })}

        {Array.from({ length: 14 }).map((_, i) => {
          const x = i * (w / 14);
          const drift = (i - 6) * lineWarp * h * 0.22;
          return <View key={`tile-v-${i}`} style={{ position: "absolute", left: p(x, scale), top: p(floorTop + drift, scale), width: p(1.6, scale), height: p(h - floorTop, scale), backgroundColor: "#2f3a52", opacity: 0.45 }} />;
        })}

        {Array.from({ length: 5 }).map((_, i) => {
          const y = floorTop + i * ((h - floorTop) / 5) + bend * i * 1.8;
          return <View key={`tile-h-${i}`} style={{ position: "absolute", left: 0, top: p(y, scale), width: p(w, scale), height: p(1.6, scale), backgroundColor: "#3a4764", opacity: 0.35 }} />;
        })}

        {Array.from({ length: 5 }).map((_, i) => {
          const lx = w * (0.08 + i * 0.17);
          return (
            <View key={`ceiling-${i}`} style={{ position: "absolute", left: p(lx, scale), top: p(24 + bend * 2, scale), width: p(w * 0.1, scale), height: p(6, scale), backgroundColor: "#b8c5d6", opacity: 0.2 - dimPulse * 0.3 }} />
          );
        })}

        <View style={{ position: "absolute", left: p(railRect.x, scale), top: p(railRect.y, scale), width: p(railRect.width, scale), height: p(railRect.height, scale) }}>
          <View style={{ position: "absolute", left: p(4, scale), top: p(8, scale), width: p(railRect.width - 8, scale), height: p(3, scale), backgroundColor: "#66748a" }} />
          <View style={{ position: "absolute", left: p(4, scale), top: p(22, scale), width: p(railRect.width - 8, scale), height: p(3, scale), backgroundColor: "#72839a" }} />
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={`rail-post-${i}`} style={{ position: "absolute", left: p(6 + i * ((railRect.width - 16) / 5), scale), top: p(8, scale), width: p(2, scale), height: p(22, scale), backgroundColor: "#7c8ea7" }} />
          ))}
          <View style={{ position: "absolute", left: 0, top: p(34, scale), width: p(railRect.width, scale), height: p(2, scale), backgroundColor: "#4f5d71" }} />
          <View style={{ position: "absolute", left: p(8 + bend * 4, scale), top: p(8, scale), width: p(railRect.width * (0.2 + bend * 0.65), scale), height: p(2, scale), backgroundColor: "#dce9ff", opacity: 0.25 + bend * 0.55 }} />
        </View>

        <View style={{ position: "absolute", left: p(windowRect.x, scale), top: p(windowRect.y, scale), width: p(windowRect.width, scale), height: p(windowRect.height, scale), backgroundColor: "#0a1221", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: p(windowRect.width * 0.04, scale), top: p(windowRect.height * 0.06, scale), width: p(windowRect.width * 0.45, scale), height: p(windowRect.height * 0.52, scale), borderRadius: p(70, scale), backgroundColor: "#d7e4f6", opacity: 0.62 }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.08, scale), top: p(windowRect.height * 0.06, scale), width: p(windowRect.width * 0.37, scale), height: p(windowRect.height * 0.42, scale), borderRadius: p(60, scale), borderWidth: p(2, scale), borderColor: "#b9c7de", opacity: 0.65 }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.13, scale), top: p(windowRect.height * 0.17, scale), width: p(windowRect.width * 0.27, scale), height: p(windowRect.height * 0.02, scale), backgroundColor: "#b7c6de", opacity: 0.5 }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.13, scale), top: p(windowRect.height * 0.24, scale), width: p(windowRect.width * 0.27, scale), height: p(windowRect.height * 0.02, scale), backgroundColor: "#b7c6de", opacity: 0.5 }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.29, scale), top: p(windowRect.height * 0.49, scale), width: p(3, scale), height: p(3, scale), borderRadius: p(2, scale), backgroundColor: "#ebf4ff", opacity: 0.9 }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.2, scale), top: p(dripY - windowRect.y, scale), width: p(2, scale), height: p(2, scale), borderRadius: p(2, scale), backgroundColor: "#e6f3ff", opacity: 0.95 }} />

          {Array.from({ length: 4 }).map((_, i) => {
            const bx = windowRect.width * (0.5 + i * 0.12);
            return <View key={`building-${i}`} style={{ position: "absolute", left: p(bx, scale), top: p(windowRect.height * 0.48, scale), width: p(windowRect.width * 0.1, scale), height: p(windowRect.height * 0.45, scale), backgroundColor: "#1a2a3f", opacity: 0.9 }} />;
          })}
        </View>

        <View style={{ position: "absolute", left: p(windowRect.x - frameInset, scale), top: p(windowRect.y - frameInset + bend * 3, scale), width: p(windowRect.width + frameInset * 2, scale), height: p(frameInset, scale), backgroundColor: "#4e5868" }} />
        <View style={{ position: "absolute", left: p(windowRect.x - frameInset + bend * 2, scale), top: p(windowRect.y + windowRect.height, scale), width: p(windowRect.width + frameInset * 2, scale), height: p(frameInset, scale), backgroundColor: "#5a6577" }} />
        <View style={{ position: "absolute", left: p(windowRect.x - frameInset + bend * 1.2, scale), top: p(windowRect.y - frameInset + bend * 1.4, scale), width: p(frameInset, scale), height: p(windowRect.height + frameInset * 2 - bend * 0.6, scale), backgroundColor: "#5f6b7f" }} />
        <View style={{ position: "absolute", left: p(windowRect.x + windowRect.width, scale), top: p(windowRect.y - frameInset + bend * 3.2, scale), width: p(frameInset + bend * 2, scale), height: p(windowRect.height + frameInset * 2 - bend * 1.2, scale), backgroundColor: "#4b5567" }} />

        <View style={{ position: "absolute", left: p(tubeStart.x, scale), top: p(tubeStart.y, scale), width: p(Math.max(2, tubeMid.x - tubeStart.x), scale), height: p(2, scale), backgroundColor: "#adc4e6", opacity: 0.6 + bend * 0.2, transform: [{ rotate: `${(-9 + bend * 7)}deg` }] }} />
        <View style={{ position: "absolute", left: p(tubeMid.x, scale), top: p(tubeMid.y, scale), width: p(Math.max(2, railRect.x - tubeMid.x + railRect.width * 0.1), scale), height: p(2, scale), backgroundColor: "#d8ecff", opacity: 0.45 + bend * 0.5, transform: [{ rotate: `${(8 - bend * 8)}deg` }] }} />

        <View style={{ position: "absolute", left: p(shadowX, scale), top: p(h * 0.36 - bend * 6, scale), width: p(18 * shadowStretch, scale), height: p(44 * shadowStretch, scale), backgroundColor: "#0d1421", opacity: 0.42 * shadowFade }} />
        <View style={{ position: "absolute", left: p(shadowX + 2, scale), top: p(h * 0.33 - bend * 6, scale), width: p(13 * shadowStretch, scale), height: p(9, scale), backgroundColor: "#0b111d", opacity: 0.5 * shadowFade }} />

        {rippleStrength > 0.01 && (
          <>
            <View style={{ position: "absolute", left: p(w * 0.62 - 26 * rippleStrength, scale), top: p(floorTop + 6 - 5 * rippleStrength + bend * 3, scale), width: p(54 * rippleStrength, scale), height: p(10 * rippleStrength, scale), borderRadius: p(20, scale), borderWidth: p(1.5, scale), borderColor: "#9fc2ea", opacity: 0.42 }} />
            <View style={{ position: "absolute", left: p(w * 0.58 - 44 * rippleStrength, scale), top: p(floorTop + 11 - 7 * rippleStrength + bend * 4, scale), width: p(90 * rippleStrength, scale), height: p(16 * rippleStrength, scale), borderRadius: p(24, scale), borderWidth: p(1.5, scale), borderColor: "#7fa3cc", opacity: 0.32 }} />
          </>
        )}

        <View style={{ position: "absolute", left: p(windowRect.x + windowRect.width - 6, scale), top: p(windowRect.y - 4, scale), width: frameBendPx, height: p(windowRect.height + 10, scale), backgroundColor: "#1b2435", opacity: 0.5 }} />
      </View>
    </SpriteBox>
  );
}

function EmptyHotspotSprite(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function SlowDripFloorRippleEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context, "observed_drip_window");
  const t = (age % 6200) / 6200;
  const r = t > 0.74 ? (t - 0.74) / 0.26 : 0;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: p(effect.width, scale), height: p(effect.height, scale) }}>
        {r > 0.01 && (
          <>
            <View style={{ position: "absolute", left: p(effect.width * 0.32 - 20 * r, scale), top: p(effect.height * 0.32 - 4 * r, scale), width: p(42 * r, scale), height: p(10 * r, scale), borderRadius: p(14, scale), borderWidth: p(1.4, scale), borderColor: "#9abce4", opacity: 0.35 }} />
            <View style={{ position: "absolute", left: p(effect.width * 0.3 - 34 * r, scale), top: p(effect.height * 0.35 - 5 * r, scale), width: p(72 * r, scale), height: p(14 * r, scale), borderRadius: p(20, scale), borderWidth: p(1.2, scale), borderColor: "#7f9fc5", opacity: 0.28 }} />
          </>
        )}
      </View>
    </EffectBox>
  );
}

function WallShadowPassEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = flagAge(context, "watched_shadow_wall");
  const t = (age % 5200) / 5200;
  const x = effect.width * (0.04 + t * 0.88);
  const fade = t > 0.9 ? (1 - (t - 0.9) / 0.1) : 1;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: p(x, scale), top: p(effect.height * 0.2, scale), width: p(14, scale), height: p(effect.height * 0.62, scale), backgroundColor: "#0f1725", opacity: 0.4 * fade }} />
    </EffectBox>
  );
}

function TubeTensionPullEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const bend = Math.min(1, flagAge(context, "touched_bed_rail") / 4200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: p(effect.width * 0.12, scale), top: p(effect.height * (0.46 - bend * 0.06), scale), width: p(effect.width * (0.72 + bend * 0.14), scale), height: p(2, scale), backgroundColor: "#d5e7ff", opacity: 0.35 + bend * 0.5, transform: [{ rotate: `${-12 + bend * 10}deg` }] }} />
    </EffectBox>
  );
}

function WindowCorridorBendEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const bend = Math.min(1, flagAge(context, "touched_bed_rail") / 4200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: p(effect.width * 0.72 + bend * 8, scale), top: p(effect.height * 0.1 + bend * 4, scale), width: p(3 + bend * 6, scale), height: p(effect.height * 0.78, scale), backgroundColor: "#2a3448", opacity: 0.4 }} />
      <View style={{ position: "absolute", left: p(effect.width * 0.58, scale), top: p(effect.height * (0.74 + bend * 0.03), scale), width: p(effect.width * 0.38, scale), height: p(2 + bend * 2, scale), backgroundColor: "#334057", opacity: 0.36 }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "hospital-drip-moon-v61-extension-v1",
  gameId: "hospital-drip-moon-v61-v2",
  needsContinuousClock: true,
  objectSprites: {
    hospital_corridor_window_system: (context) => <CorridorSystemSprite {...context} />,
    window_observe_hotspot: (context) => <EmptyHotspotSprite {...context} />,
    shadow_wall_observe_hotspot: (context) => <EmptyHotspotSprite {...context} />,
    bed_rail_touch_hotspot: (context) => <EmptyHotspotSprite {...context} />,
    corridor_walk_bounds: (context) => <EmptyHotspotSprite {...context} />,
  },
  effectTypes: {
    slow_drip_floor_ripple: (context) => <SlowDripFloorRippleEffect {...context} />,
    wall_shadow_pass: (context) => <WallShadowPassEffect {...context} />,
    tube_tension_pull: (context) => <TubeTensionPullEffect {...context} />,
    window_corridor_bend: (context) => <WindowCorridorBendEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("bed_rail") || object.sprite === "bed_rail_touch_hotspot") return "触摸栏杆";
    if (object.id.includes("shadow") || object.sprite === "shadow_wall_observe_hotspot") return "观察影子";
    if (object.id.includes("window") || object.sprite === "window_observe_hotspot") return "观察窗外";
    return undefined;
  },
};
