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

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return typeof flagsOf(context)[flag] === "number";
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function convenienceFreezerSpaceSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const inspected = hasFlag(context, "freezer_inspected");
  const opened = hasFlag(context, "freezer_opened");
  const pathFollowed = hasFlag(context, "snow_path_followed");
  const lookedBack = hasFlag(context, "counter_looked_back");
  const windowObserved = hasFlag(context, "window_observed");

  const openProg = opened ? clamp01(flagAge(context, "freezer_opened") / 2600) : 0;
  const pathProg = pathFollowed ? clamp01(flagAge(context, "snow_path_followed") / 2600) : 0;
  const darkProg = lookedBack ? clamp01(0.35 + flagAge(context, "counter_looked_back") / 3600) : 0;
  const inspectPulse = inspected ? (Math.sin(context.now / 170) + 1) * 0.5 : 0;
  const warmProg = windowObserved ? clamp01(0.35 + flagAge(context, "window_observed") / 2200) : 0;

  const aisleFloorTop = h * 0.66;
  const freezerRect = { x: w * 0.45, y: h * 0.12, width: w * 0.5, height: h * 0.73 };
  const innerRect = {
    x: freezerRect.x + freezerRect.width * 0.06,
    y: freezerRect.y + freezerRect.height * 0.08,
    width: freezerRect.width * 0.82,
    height: freezerRect.height * 0.8,
  };
  const counterRect = { x: w * 0.03, y: h * 0.48, width: w * 0.26, height: h * 0.41 };

  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden", backgroundColor: "#0f1319" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.36, backgroundColor: "#1a1f28" }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`fluor-${i}`} style={{ position: "absolute", left: w * (0.07 + i * 0.18), top: h * 0.06 + ((i % 2) * h) / 260, width: w * 0.13, height: h * 0.018, backgroundColor: `rgba(220,236,255,${0.22 + (i % 2) * 0.06})` }} />
        ))}

        {[0, 1, 2].map((shelf) => (
          <View key={`shelf-${shelf}`} style={{ position: "absolute", left: w * 0.33, top: h * (0.24 + shelf * 0.15), width: w * 0.12, height: h * 0.11, backgroundColor: "#242a34" }}>
            {[0, 1, 2, 3].map((r) => (
              <View key={`rack-${shelf}-${r}`} style={{ position: "absolute", left: 0, top: (r * h * 0.11) / 4, width: w * 0.12, height: h * 0.008, backgroundColor: "#303949" }} />
            ))}
          </View>
        ))}

        <View style={{ position: "absolute", left: counterRect.x, top: counterRect.y, width: counterRect.width, height: counterRect.height, backgroundColor: "#3a414f" }} />
        <View style={{ position: "absolute", left: counterRect.x, top: counterRect.y, width: counterRect.width, height: h * 0.03, backgroundColor: "#5a6578" }} />
        <View style={{ position: "absolute", left: counterRect.x + counterRect.width * 0.16, top: counterRect.y + counterRect.height * 0.18, width: counterRect.width * 0.18, height: counterRect.height * 0.1, backgroundColor: "#778399" }} />

        <View style={{ position: "absolute", left: 0, top: aisleFloorTop, width: w, height: h - aisleFloorTop, backgroundColor: "#2f3744" }} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <View key={`tile-v-${i}`} style={{ position: "absolute", left: (i * w) / 9, top: aisleFloorTop, width: 1 * scale, height: h - aisleFloorTop, backgroundColor: "rgba(180,196,220,0.18)" }} />
        ))}
        {[0, 1, 2, 3].map((j) => (
          <View key={`tile-h-${j}`} style={{ position: "absolute", left: 0, top: aisleFloorTop + ((j + 1) * (h - aisleFloorTop)) / 5, width: w, height: 1 * scale, backgroundColor: "rgba(180,196,220,0.14)" }} />
        ))}

        <View style={{ position: "absolute", left: freezerRect.x, top: freezerRect.y, width: freezerRect.width, height: freezerRect.height, backgroundColor: "#5f6c7d" }} />
        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.03, top: freezerRect.y + freezerRect.height * 0.04, width: freezerRect.width * 0.92, height: freezerRect.height * 0.9, backgroundColor: "#1f2833", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: innerRect.x - freezerRect.x, top: innerRect.y - freezerRect.y, width: innerRect.width, height: innerRect.height, backgroundColor: "#111922" }} />

          {[0, 1, 2, 3, 4].map((row) => (
            <View key={`pack-row-${row}`} style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.06, top: innerRect.y - freezerRect.y + innerRect.height * (0.1 + row * 0.16), width: innerRect.width * 0.78, height: innerRect.height * 0.1 }}>
              {[0, 1, 2, 3, 4].map((col) => {
                const pulse = inspected ? ((row + col) % 3 === 0 ? inspectPulse : inspectPulse * 0.45) : 0;
                return (
                  <View key={`pack-${row}-${col}`} style={{ position: "absolute", left: (col * innerRect.width * 0.15), top: 0, width: innerRect.width * 0.12, height: innerRect.height * 0.09, backgroundColor: "#c6d0e0" }}>
                    <View style={{ position: "absolute", left: innerRect.width * 0.012, top: innerRect.height * 0.014, width: innerRect.width * 0.022, height: innerRect.height * 0.022, backgroundColor: "#5b6678" }} />
                    <View style={{ position: "absolute", left: innerRect.width * 0.037, top: innerRect.height * 0.014, width: innerRect.width * 0.022, height: innerRect.height * 0.022, backgroundColor: "#5b6678" }} />
                    <View style={{ position: "absolute", left: innerRect.width * 0.027, top: innerRect.height * 0.04, width: innerRect.width * 0.032, height: innerRect.height * 0.014, backgroundColor: "#5b6678" }} />
                    {inspected && (
                      <View style={{ position: "absolute", left: innerRect.width * 0.075, top: innerRect.height * 0.03 - pulse * innerRect.height * 0.01, width: innerRect.width * 0.02, height: innerRect.height * 0.01, backgroundColor: `rgba(240,245,255,${0.25 + pulse * 0.6})` }} />
                    )}
                  </View>
                );
              })}
            </View>
          ))}

          {opened && (
            <>
              {[0, 1, 2, 3, 4].map((f) => {
                const widthF = innerRect.width * (0.26 + f * 0.11 + openProg * 0.26);
                return <View key={`fog-${f}`} style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.06, top: innerRect.y - freezerRect.y + innerRect.height * (0.76 + f * 0.04), width: widthF, height: innerRect.height * (0.06 + f * 0.008), backgroundColor: `rgba(230,238,248,${0.2 - f * 0.025})` }} />;
              })}
              {[0, 1, 2, 3, 4, 5].map((s) => {
                const len = w * (0.08 + s * 0.1 + openProg * 0.11 + pathProg * 0.08);
                return <View key={`snow-${s}`} style={{ position: "absolute", left: w * 0.4 - freezerRect.x + s * w * 0.03, top: aisleFloorTop - freezerRect.y + s * h * 0.03, width: len, height: h * 0.022, backgroundColor: `rgba(226,236,246,${0.2 + s * 0.05})` }} />;
              })}
            </>
          )}

          {(opened || pathFollowed) && (
            <>
              <View style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.71, top: innerRect.y - freezerRect.y + innerRect.height * 0.18, width: innerRect.width * 0.2, height: innerRect.height * 0.62, backgroundColor: "#c7d3e3" }} />
              <View style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.76, top: innerRect.y - freezerRect.y + innerRect.height * 0.29, width: innerRect.width * 0.11, height: innerRect.height * 0.18, backgroundColor: "#544b44" }} />
              <View style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.78, top: innerRect.y - freezerRect.y + innerRect.height * 0.32, width: innerRect.width * 0.07, height: innerRect.height * 0.09, backgroundColor: `rgba(255,211,89,${0.28 + warmProg * 0.62 + pathProg * 0.2})` }} />
              <View style={{ position: "absolute", left: innerRect.x - freezerRect.x + innerRect.width * 0.76, top: innerRect.y - freezerRect.y + innerRect.height * 0.42, width: innerRect.width * (0.09 + warmProg * 0.08), height: innerRect.height * 0.03, backgroundColor: `rgba(255,209,116,${0.16 + warmProg * 0.28})` }} />
            </>
          )}
        </View>

        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.04, top: freezerRect.y + freezerRect.height * 0.06, width: freezerRect.width * 0.8, height: freezerRect.height * 0.82, backgroundColor: "rgba(170,196,230,0.15)" }} />
        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.1, top: freezerRect.y + freezerRect.height * 0.08, width: freezerRect.width * 0.013, height: freezerRect.height * 0.76, backgroundColor: "#c3d4ea" }} />

        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.86, top: freezerRect.y + freezerRect.height * 0.12, width: freezerRect.width * 0.06, height: freezerRect.height * 0.74, backgroundColor: "#bac8db", transform: [{ rotate: `${-12 * openProg}deg` }], transformOrigin: "top left" as never }} />
        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.89 - openProg * freezerRect.width * 0.08, top: freezerRect.y + freezerRect.height * 0.38, width: freezerRect.width * 0.016, height: freezerRect.height * 0.22, backgroundColor: "#7e8ea4" }} />

        <View style={{ position: "absolute", left: freezerRect.x + freezerRect.width * 0.02, top: freezerRect.y + freezerRect.height * 0.86, width: freezerRect.width * 0.93, height: freezerRect.height * 0.09, backgroundColor: "#2c3542" }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <View key={`grille-${i}`} style={{ position: "absolute", left: freezerRect.width * 0.02 + i * freezerRect.width * 0.12, top: freezerRect.height * 0.01, width: freezerRect.width * 0.06, height: freezerRect.height * 0.06, backgroundColor: "#3e4a59" }} />
          ))}
        </View>

        {darkProg > 0 && (
          <View style={{ position: "absolute", left: 0, top: h * 0.36, width: w * 0.45, height: h * 0.64, backgroundColor: `rgba(5,7,10,${0.15 + darkProg * 0.6})` }} />
        )}
        {darkProg > 0.35 && <View style={{ position: "absolute", left: counterRect.x, top: counterRect.y, width: counterRect.width, height: counterRect.height, backgroundColor: `rgba(10,12,16,${0.25 + darkProg * 0.45})` }} />}

        <View style={{ position: "absolute", left: 0, top: h * 0.88, width: w, height: h * 0.12, backgroundColor: "rgba(5,8,12,0.28)" }} />
        <Text style={{ position: "absolute", left: w * 0.02, top: h * 0.02, color: "rgba(225,236,255,0.18)", fontSize: Math.max(8, 9 * scale) }}>嗡——</Text>
      </View>
    </SpriteBox>
  );
}

function hotspotSprite(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ width: context.object.width * context.scale, height: context.object.height * context.scale }} />
    </SpriteBox>
  );
}

function fluorescentFlickerCold(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = (Math.sin(context.now / 220) + Math.sin(context.now / 530)) * 0.5;
  const a = 0.08 + (t + 1) * 0.06;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: `rgba(210,230,255,${a})` }} />
        <View style={{ position: "absolute", left: w * 0.1, top: h * 0.06, width: w * 0.18, height: h * 0.015, backgroundColor: `rgba(235,244,255,${a + 0.08})` }} />
      </View>
    </EffectBox>
  );
}

function printedPeopleTapLoop(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const inspected = hasFlag(context, "freezer_inspected");
  const pulse = inspected ? (Math.sin(context.now / 170) + 1) * 0.5 : 0.2;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`tap-${i}`} style={{ position: "absolute", left: w * (0.12 + i * 0.16), top: h * (0.24 + (i % 2) * 0.18), width: w * 0.03, height: h * 0.03, backgroundColor: `rgba(240,246,255,${0.12 + pulse * 0.38})` }} />
        ))}
      </View>
    </EffectBox>
  );
}

function freezerFogToSnow(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const opened = hasFlag(context, "freezer_opened");
  const prog = opened ? clamp01(flagAge(context, "freezer_opened") / 2600) : 0;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={`flow-${i}`} style={{ position: "absolute", left: w * (0.06 + i * 0.1), top: h * (0.48 + i * 0.06), width: w * (0.14 + prog * 0.3), height: h * 0.06, backgroundColor: `rgba(226,236,247,${0.1 + prog * 0.2 - i * 0.012})` }} />
        ))}
      </View>
    </EffectBox>
  );
}

function warmWindowReveal(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const pathProg = hasFlag(context, "snow_path_followed") ? clamp01(flagAge(context, "snow_path_followed") / 2500) : 0;
  const warmProg = hasFlag(context, "window_observed") ? clamp01(0.4 + flagAge(context, "window_observed") / 2100) : 0;
  const a = 0.1 + pathProg * 0.28 + warmProg * 0.4;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", right: w * 0.12, top: h * 0.28, width: w * 0.06, height: h * 0.11, backgroundColor: `rgba(255,210,96,${a})` }} />
        <View style={{ position: "absolute", right: w * 0.13, top: h * 0.38, width: w * (0.07 + warmProg * 0.06), height: h * 0.03, backgroundColor: `rgba(255,211,122,${a * 0.72})` }} />
      </View>
    </EffectBox>
  );
}

function counterDarkeningLookback(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const prog = hasFlag(context, "counter_looked_back") ? clamp01(0.3 + flagAge(context, "counter_looked_back") / 3200) : 0;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: h * 0.4, width: w * 0.45, height: h * 0.6, backgroundColor: `rgba(4,5,8,${prog * 0.68})` }} />
        <View style={{ position: "absolute", left: w * 0.06, top: h * 0.53, width: w * 0.2, height: h * 0.33, backgroundColor: `rgba(7,9,14,${prog * 0.52})` }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "freezer-snow-house-v60-extension-v1",
  gameId: "freezer-snow-house-v60-v2",
  needsContinuousClock: true,
  objectSprites: {
    convenience_freezer_space_system: (context) => convenienceFreezerSpaceSystem(context),
    glass_people_hotspot: (context) => hotspotSprite(context),
    freezer_handle_hotspot: (context) => hotspotSprite(context),
    snow_path_hotspot: (context) => hotspotSprite(context),
    counter_lookback_hotspot: (context) => hotspotSprite(context),
    yellow_window_hotspot: (context) => hotspotSprite(context),
  },
  effectTypes: {
    fluorescent_flicker_cold: (context) => fluorescentFlickerCold(context),
    printed_people_tap_loop: (context) => printedPeopleTapLoop(context),
    freezer_fog_to_snow: (context) => freezerFogToSnow(context),
    warm_window_reveal: (context) => warmWindowReveal(context),
    counter_darkening_lookback: (context) => counterDarkeningLookback(context),
  },
  getActionLabel: (object) => {
    if (object.id.includes("freezer") || object.sprite === "freezer_handle_hotspot") return "拉开冷柜";
    if (object.id.includes("glass") || object.sprite === "glass_people_hotspot") return "贴近玻璃";
    if (object.id.includes("snow") || object.sprite === "snow_path_hotspot") return "沿雪路走";
    if (object.id.includes("counter") || object.sprite === "counter_lookback_hotspot") return "回头看柜台";
    if (object.id.includes("window") || object.sprite === "yellow_window_hotspot") return "看黄窗";
    return undefined;
  },
};
