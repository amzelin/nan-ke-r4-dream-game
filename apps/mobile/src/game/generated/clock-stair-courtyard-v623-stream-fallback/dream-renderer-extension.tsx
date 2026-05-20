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

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function heroSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const stair1 = hasFlag(context, "stair_climbed_once");
  const stair2 = hasFlag(context, "stair_climbed_twice");
  const doorOpened = hasFlag(context, "low_door_opened");
  const tableApproached = hasFlag(context, "table_approached");

  const p1 = clamp01(flagAge(context, "stair_climbed_once") / 2600);
  const p2 = clamp01(flagAge(context, "stair_climbed_twice") / 2800);
  const pDoor = clamp01(flagAge(context, "low_door_opened") / 2200);
  const pTable = clamp01(flagAge(context, "table_approached") / 4300);

  const slowFactor = stair2 ? 0.88 : stair1 ? 0.52 : 0;
  const freeze = tableApproached && pTable > 0.86;
  const t = context.now / 1000;

  const wallRect = { x: 0, y: 0, w, h };
  const stairRect = { x: w * 0.08, y: h * 0.52, w: w * 0.56, h: h * 0.44 };
  const upperLandingY = h * (0.2 + (1 - p2) * 0.18);
  const doorRect = { x: w * 0.62, y: upperLandingY, w: w * 0.18, h: h * 0.28 };
  const doorOpen = doorOpened ? pDoor : 0;
  const leftPanelW = doorRect.w * (0.5 - 0.34 * doorOpen);
  const rightPanelW = doorRect.w * (0.5 - 0.34 * doorOpen);
  const gapW = Math.max(doorRect.w - leftPanelW - rightPanelW, doorRect.w * 0.02);

  const courtyardRect = {
    x: doorRect.x + doorRect.w * 0.04,
    y: doorRect.y + doorRect.h * 0.08,
    w: w * 0.34,
    h: h * 0.58,
  };

  const tableRect = {
    x: courtyardRect.x + courtyardRect.w * 0.22,
    y: courtyardRect.y + courtyardRect.h * 0.46,
    w: courtyardRect.w * 0.56,
    h: courtyardRect.h * 0.32,
  };
  const plateRect = {
    x: tableRect.x + tableRect.w * 0.26,
    y: tableRect.y + tableRect.h * 0.08,
    w: tableRect.w * 0.48,
    h: tableRect.h * 0.2,
  };

  const grow = tableApproached ? pTable : 0;
  const microStairBase = plateRect.w * 0.17;
  const grownStepW = microStairBase + grow * w * 0.16;
  const grownStepH = plateRect.h * 0.56 + grow * h * 0.18;

  const pointerAlign = freeze ? 0.2 : undefined;

  const clocks = Array.from({ length: 14 }, (_, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const size = (w * 0.04 + (i % 3) * w * 0.004) * (1 - row * 0.03);
    const cx = w * (0.16 + col * 0.12 + (row % 2) * 0.02);
    const cy = h * (0.16 + row * 0.11);
    const phase = i * 0.7;
    const base = Math.sin(t * (1.9 - slowFactor * 1.3) + phase);
    const angle = pointerAlign !== undefined ? pointerAlign : base * (0.8 - slowFactor * 0.55) + phase * 0.1;
    const pendulum = freeze ? 0 : Math.sin(t * (2.3 - slowFactor * 1.6) + phase) * (size * (0.18 - slowFactor * 0.09));
    return { cx, cy, size, angle, pendulum };
  });

  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden", backgroundColor: "#1f2026" }}>
        <View style={{ position: "absolute", left: wallRect.x, top: wallRect.y, width: wallRect.w, height: wallRect.h, backgroundColor: "#2b2b30" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={`brick-${i}`}
            style={{
              position: "absolute",
              left: ((i * 37) % 100) * 0.01 * w,
              top: (0.08 + ((i * 53) % 88) * 0.01) * h,
              width: w * 0.14,
              height: h * 0.024,
              backgroundColor: i % 2 ? "#3a393f" : "#34343a",
              opacity: 0.45,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: stairRect.x, top: stairRect.y, width: stairRect.w, height: stairRect.h }}>
          {Array.from({ length: 11 }).map((_, i) => {
            const stepY = stairRect.h - (i + 1) * (stairRect.h / 12);
            const stepW = stairRect.w * (0.8 - i * 0.035);
            return (
              <View
                key={`step-${i}`}
                style={{
                  position: "absolute",
                  left: 0,
                  top: stepY,
                  width: stepW,
                  height: stairRect.h * 0.072,
                  backgroundColor: i % 2 ? "#666164" : "#5a5659",
                  borderTopWidth: Math.max(1, scale),
                  borderTopColor: "#8a8588",
                }}
              />
            );
          })}
        </View>

        <View style={{ position: "absolute", left: stairRect.x + stairRect.w * 0.02, top: stairRect.y - h * 0.08, width: stairRect.w * 0.07, height: stairRect.h * 1.06, backgroundColor: "#6f4f38" }} />

        {clocks.map((clock, i) => {
          const handLen = clock.size * 0.34;
          const hx = Math.cos(clock.angle) * handLen;
          const hy = Math.sin(clock.angle) * handLen;
          return (
            <View key={`clock-${i}`} style={{ position: "absolute", left: clock.cx - clock.size / 2, top: clock.cy - clock.size / 2, width: clock.size, height: clock.size }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: clock.size, height: clock.size, borderRadius: clock.size / 2, backgroundColor: "#e6dcc8", borderWidth: Math.max(1, scale), borderColor: "#6c645e" }} />
              <View style={{ position: "absolute", left: clock.size / 2 - scale, top: clock.size / 2 - scale, width: Math.max(2, 2 * scale), height: Math.max(2, 2 * scale), borderRadius: 99, backgroundColor: "#463f39" }} />
              <View style={{ position: "absolute", left: clock.size / 2, top: clock.size / 2, width: Math.max(2, scale), height: handLen, backgroundColor: "#463f39", transform: [{ translateX: hx * 0.5 }, { translateY: hy * 0.5 }] }} />
              <View style={{ position: "absolute", left: clock.size * 0.46, top: clock.size * 0.9, width: Math.max(1, scale), height: clock.size * 0.3, backgroundColor: "#7f776f", transform: [{ translateX: clock.pendulum }] }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: doorRect.x, top: doorRect.y, width: doorRect.w, height: doorRect.h, borderWidth: Math.max(2, scale), borderColor: "#5f4534", backgroundColor: "#2a2522" }}>
          <View style={{ position: "absolute", left: leftPanelW, top: 0, width: gapW, height: doorRect.h, backgroundColor: "#9ca3aa", opacity: 0.65 }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: leftPanelW, height: doorRect.h, backgroundColor: "#6a4a34" }} />
          <View style={{ position: "absolute", right: 0, top: 0, width: rightPanelW, height: doorRect.h, backgroundColor: "#6a4a34" }} />
        </View>

        {doorOpened && (
          <View style={{ position: "absolute", left: courtyardRect.x, top: courtyardRect.y, width: courtyardRect.w, height: courtyardRect.h, overflow: "hidden" }}>
            <View style={{ position: "absolute", left: 0, top: 0, width: courtyardRect.w, height: courtyardRect.h, backgroundColor: "#6f7780" }} />
            <View style={{ position: "absolute", left: 0, top: courtyardRect.h * 0.65, width: courtyardRect.w, height: courtyardRect.h * 0.35, backgroundColor: "#8a8582" }} />
            {Array.from({ length: 7 }).map((_, i) => (
              <View key={`tile-${i}`} style={{ position: "absolute", left: (i % 4) * (courtyardRect.w * 0.24), top: courtyardRect.h * 0.68 + Math.floor(i / 4) * courtyardRect.h * 0.14, width: courtyardRect.w * 0.22, height: courtyardRect.h * 0.12, borderWidth: 1, borderColor: "#77716e", backgroundColor: "#8f8a87" }} />
            ))}

            <View style={{ position: "absolute", left: tableRect.x - courtyardRect.x, top: tableRect.y - courtyardRect.y, width: tableRect.w, height: tableRect.h }}>
              <View style={{ position: "absolute", left: 0, top: tableRect.h * 0.1, width: tableRect.w, height: tableRect.h * 0.26, backgroundColor: "#5b4436" }} />
              <View style={{ position: "absolute", left: tableRect.w * 0.1, top: tableRect.h * 0.34, width: tableRect.w * 0.08, height: tableRect.h * 0.6, backgroundColor: "#4a372c" }} />
              <View style={{ position: "absolute", right: tableRect.w * 0.12, top: tableRect.h * 0.34, width: tableRect.w * 0.08, height: tableRect.h * 0.6, backgroundColor: "#4a372c" }} />

              <View style={{ position: "absolute", left: plateRect.x - tableRect.x, top: plateRect.y - tableRect.y, width: plateRect.w, height: plateRect.h, borderRadius: plateRect.h * 0.5, backgroundColor: "#d8d4cb", borderWidth: 1, borderColor: "#9f988d" }}>
                <View style={{ position: "absolute", left: plateRect.w * 0.1, top: plateRect.h * 0.2, width: plateRect.w * 0.8, height: plateRect.h * 0.6, borderRadius: plateRect.h * 0.4, backgroundColor: "#c7c2b7" }} />
              </View>

              <View
                style={{
                  position: "absolute",
                  left: plateRect.x - tableRect.x + plateRect.w * 0.5 - grownStepW * 0.24,
                  top: plateRect.y - tableRect.y + plateRect.h * 0.5 - grownStepH * 0.2,
                  width: grownStepW,
                  height: grownStepH,
                  transform: [{ rotate: `${(freeze ? 0.05 : t * 0.8 * (1 - grow))}rad` }],
                }}
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <View
                    key={`micro-step-${i}`}
                    style={{
                      position: "absolute",
                      left: i * grownStepW * 0.07,
                      top: grownStepH - (i + 1) * grownStepH * 0.1,
                      width: grownStepW * (0.45 + i * 0.04),
                      height: Math.max(2, grownStepH * 0.085),
                      backgroundColor: i % 2 ? "#747173" : "#646163",
                      borderTopWidth: 1,
                      borderTopColor: "#9a9698",
                    }}
                  />
                ))}
              </View>

              {tableApproached && (
                <View
                  style={{
                    position: "absolute",
                    left: plateRect.x - tableRect.x + plateRect.w * 0.62,
                    top: plateRect.y - tableRect.y - grow * tableRect.h * 0.35,
                    width: grownStepW * 1.15,
                    height: grownStepH * 0.95,
                    opacity: 0.9,
                  }}
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <View
                      key={`bridge-${i}`}
                      style={{
                        position: "absolute",
                        left: i * grownStepW * 0.09,
                        top: grownStepH * 0.6 - i * grownStepH * 0.065,
                        width: grownStepW * 0.54,
                        height: Math.max(2, grownStepH * 0.08),
                        backgroundColor: "#6e6b6d",
                      }}
                    />
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        <View style={{ position: "absolute", left: 0, top: h * 0.82, width: w, height: h * 0.18, backgroundColor: "#18191d", opacity: 0.45 }} />
      </View>
    </SpriteBox>
  );
}

function hotspotSprite(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ width: context.object.width * context.scale, height: context.object.height * context.scale, backgroundColor: "transparent" }} />
    </SpriteBox>
  );
}

function clockSlowOverlay(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;
  const p = hasFlag(context, "stair_climbed_once") ? clamp01(0.2 + flagAge(context, "stair_climbed_once") / 3600) : 0;
  const p2 = hasFlag(context, "stair_climbed_twice") ? clamp01(0.35 + flagAge(context, "stair_climbed_twice") / 3400) : 0;
  const f = Math.max(p, p2);
  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, justifyContent: "center", alignItems: "center" }}>
        <View style={{ width: w * 0.9, height: h * 0.7, borderRadius: w, borderWidth: Math.max(1, scale), borderColor: "#c9d8ff", opacity: 0.12 + f * 0.2 }} />
        <Text style={{ position: "absolute", color: "#cad6f0", opacity: 0.35 + f * 0.35, fontSize: Math.max(10, 9 * scale) }}>滴答变慢</Text>
      </View>
    </SpriteBox>
  );
}

function plateGrowthSprite(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;
  const g = hasFlag(context, "table_approached") ? clamp01(flagAge(context, "table_approached") / 4200) : 0;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: "transparent" }}>
        <View style={{ position: "absolute", left: w * 0.12, top: h * 0.62, width: w * (0.26 + g * 0.58), height: h * 0.12, backgroundColor: "#6c696b" }} />
        <View style={{ position: "absolute", left: w * 0.26, top: h * (0.56 - g * 0.28), width: w * 0.16, height: h * (0.22 + g * 0.3), backgroundColor: "#797679" }} />
      </View>
    </SpriteBox>
  );
}

function finalVignette(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;
  const done = hasFlag(context, "table_approached") ? clamp01(flagAge(context, "table_approached") / 5000) : 0;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: "transparent" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderWidth: Math.max(2, scale), borderColor: `rgba(22,22,28,${0.2 + done * 0.5})` }} />
        <Text style={{ position: "absolute", right: w * 0.06, bottom: h * 0.08, color: "#d7d3ca", opacity: done * 0.85, fontSize: Math.max(10, 8 * scale) }}>所有指针同向停住</Text>
      </View>
    </SpriteBox>
  );
}

function backdropEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const cool = hasFlag(context, "stair_climbed_twice") ? clamp01(flagAge(context, "stair_climbed_twice") / 2600) : 0;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: cool > 0.1 ? "#202630" : "#2a252a" }} />
    </EffectBox>
  );
}

function foregroundEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const end = hasFlag(context, "table_approached") ? clamp01(flagAge(context, "table_approached") / 4300) : 0;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: "transparent" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.12, height: h, backgroundColor: "#18171d", opacity: 0.55 }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: w * 0.1, height: h, backgroundColor: "#18171d", opacity: 0.45 }} />
        <View style={{ position: "absolute", left: 0, bottom: 0, width: w, height: h * 0.14, backgroundColor: "#111216", opacity: 0.35 + end * 0.25 }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "clock-stair-courtyard-v623-stream-fallback-extension-v1",
  gameId: "clock-stair-courtyard-v623-stream-fallback-v2",
  needsContinuousClock: true,
  objectSprites: {
    clock_tower_stair_courtyard_system: heroSystemSprite,
    stair_climb_hotspot: hotspotSprite,
    wall_clock_inspect_hotspot: hotspotSprite,
    low_door_hotspot: hotspotSprite,
    table_approach_hotspot: hotspotSprite,
    clock_sound_slowing_overlay: clockSlowOverlay,
    plate_stair_growth: plateGrowthSprite,
    final_stillness_vignette: finalVignette,
  },
  effectTypes: {
    foreground: foregroundEffect,
    backdrop: backdropEffect,
  },
  getActionLabel: (object) => {
    if (object.id.includes("stair") || object.sprite === "stair_climb_hotspot") return "继续上楼";
    if (object.id.includes("clock") || object.sprite === "wall_clock_inspect_hotspot") return "看小钟";
    if (object.id.includes("door") || object.sprite === "low_door_hotspot") return "推开矮门";
    if (object.id.includes("table") || object.sprite === "table_approach_hotspot") return "靠近餐桌";
    return undefined;
  },
};
