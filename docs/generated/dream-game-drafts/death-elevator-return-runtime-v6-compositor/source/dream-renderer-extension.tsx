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

type FlagMap = Record<string, number>;
const flagsOf = (context: DreamObjectRenderContext | DreamEffectRenderContext): FlagMap =>
  ((context as unknown as { activeFlags?: FlagMap }).activeFlags ?? {});

const flagAge = (context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number => {
  const startedAt = flagsOf(context)[flag];
  return typeof startedAt === "number" ? Math.max(0, context.now - startedAt) : -1;
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const normAge = (age: number, span: number) => (age < 0 ? 0 : clamp01(age / span));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getElevatorProgress(context: DreamObjectRenderContext | DreamEffectRenderContext) {
  const pAge = flagAge(context, "panel_pressed");
  const cAge = flagAge(context, "courier_seen");
  const gAge = flagAge(context, "grandmother_seen");
  const rAge = flagAge(context, "return_light_revealed");
  const aAge = flagAge(context, "return_accepted");

  const panel = normAge(pAge, 2200);
  const courier = normAge(cAge, 2200);
  const grandma = normAge(gAge, 2400);
  const ret = normAge(rAge, 2600);
  const accepted = normAge(aAge, 1800);

  const doorGap = clamp01(0.03 + panel * 0.12 - courier * 0.1 + grandma * 0.2 + ret * 0.22);
  const floorTicks = clamp01(panel * 0.9 + courier * 0.4);
  const coldDim = clamp01(panel * 0.35 + ret * 0.45 + accepted * 0.3);
  const warmPush = clamp01(ret * 0.9 + accepted * 0.8);

  return { panel, courier, grandma, ret, accepted, doorGap, floorTicks, coldDim, warmPush };
}

function ElevatorCompositor(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;
  const p = getElevatorProgress(context);

  const framePad = w * 0.06;
  const doorTop = h * 0.12;
  const doorBottom = h * 0.86;
  const doorHeight = doorBottom - doorTop;
  const doorOuterLeft = framePad * 1.2;
  const doorOuterRight = w - framePad * 1.2;
  const doorwayWidth = doorOuterRight - doorOuterLeft;
  const doorGapPx = doorwayWidth * p.doorGap;
  const halfGap = doorGapPx * 0.5;
  const centerX = w * 0.5;

  const leftDoorRight = centerX - halfGap;
  const rightDoorLeft = centerX + halfGap;

  const corridorX = leftDoorRight;
  const corridorW = Math.max(1, rightDoorLeft - leftDoorRight);

  const courierX = lerp(-w * 0.18, w * 1.02, p.courier);
  const courierVisible = p.courier > 0.02 && p.courier < 0.98;

  const grandmaAlpha = clamp01((p.grandma - 0.12) * 1.2);
  const grandmaWarm = clamp01((p.grandma - 0.35) * 1.5 + p.warmPush * 0.2);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", width: w, height: h, backgroundColor: "#11161c", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: `rgba(6,10,14,${0.25 + p.coldDim * 0.3})` }} />

        <View style={{ position: "absolute", left: framePad, top: h * 0.02, width: w - framePad * 2, height: h * 0.07, backgroundColor: "#1d2a35", borderWidth: 1 * scale, borderColor: "#5a6773" }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const litThreshold = (i + 1) / 7;
            const lit = p.floorTicks > litThreshold ? 1 : 0;
            return (
              <View
                key={`tick-${i}`}
                style={{
                  position: "absolute",
                  left: (w - framePad * 2) * (0.08 + i * 0.125),
                  top: h * 0.018,
                  width: (w - framePad * 2) * 0.08,
                  height: h * 0.028,
                  backgroundColor: lit ? `rgba(201,226,255,${0.45 + p.panel * 0.4})` : "#2a3540",
                  borderWidth: 1 * scale,
                  borderColor: lit ? "#a8c4dd" : "#4b5864",
                }}
              />
            );
          })}
        </View>

        <View
          style={{
            position: "absolute",
            left: corridorX,
            top: doorTop,
            width: corridorW,
            height: doorHeight,
            overflow: "hidden",
            backgroundColor: `rgba(${Math.round(22 + p.warmPush * 70)},${Math.round(26 + p.warmPush * 45)},${Math.round(30 + p.warmPush * 20)},1)`,
          }}
        >
          <View style={{ position: "absolute", left: 0, top: doorHeight * 0.78, width: corridorW, height: doorHeight * 0.22, backgroundColor: `rgba(${Math.round(26 + p.warmPush * 120)},${Math.round(28 + p.warmPush * 80)},${Math.round(33 + p.warmPush * 30)},1)` }} />
          <View style={{ position: "absolute", left: corridorW * 0.06, top: doorHeight * 0.78, width: corridorW * 0.88, height: 2 * scale, backgroundColor: `rgba(190,170,140,${0.22 + p.warmPush * 0.45})` }} />

          {courierVisible && (
            <View style={{ position: "absolute", left: courierX, top: doorHeight * 0.42, width: w * 0.12, height: doorHeight * 0.5 }}>
              <View style={{ position: "absolute", left: w * 0.01, top: 0, width: w * 0.045, height: w * 0.045, borderRadius: w * 0.022, backgroundColor: "#f0d7c2" }} />
              <View style={{ position: "absolute", left: 0, top: w * 0.04, width: w * 0.07, height: doorHeight * 0.19, backgroundColor: "#3a4f66" }} />
              <View style={{ position: "absolute", left: w * 0.045, top: w * 0.05, width: w * 0.05, height: doorHeight * 0.16, backgroundColor: "#ffd356", borderWidth: 1 * scale, borderColor: "#b58f2a" }} />
              <View style={{ position: "absolute", left: w * 0.012, top: doorHeight * 0.28, width: w * 0.02, height: doorHeight * 0.2, backgroundColor: "#1f2630" }} />
              <View style={{ position: "absolute", left: w * 0.042, top: doorHeight * 0.28, width: w * 0.02, height: doorHeight * 0.2, backgroundColor: "#1f2630" }} />
            </View>
          )}

          {p.grandma > 0.03 && (
            <View style={{ position: "absolute", left: corridorW * 0.56, top: doorHeight * (0.34 - p.grandma * 0.05), width: corridorW * 0.24, height: doorHeight * 0.52, opacity: grandmaAlpha }}>
              <View style={{ position: "absolute", left: corridorW * 0.07, top: 0, width: corridorW * 0.09, height: corridorW * 0.09, borderRadius: corridorW * 0.045, backgroundColor: `rgba(226,206,184,${0.65 + grandmaWarm * 0.35})` }} />
              <View style={{ position: "absolute", left: corridorW * 0.03, top: corridorW * 0.08, width: corridorW * 0.16, height: doorHeight * 0.28, backgroundColor: `rgba(${Math.round(86 + grandmaWarm * 80)},${Math.round(88 + grandmaWarm * 40)},${Math.round(92 + grandmaWarm * 30)},1)` }} />
              <View style={{ position: "absolute", left: corridorW * 0.18, top: corridorW * 0.1, width: 2 * scale, height: doorHeight * 0.32, backgroundColor: `rgba(170,155,120,${0.55 + grandmaWarm * 0.4})` }} />
            </View>
          )}
        </View>

        <View style={{ position: "absolute", left: doorOuterLeft, top: doorTop, width: leftDoorRight - doorOuterLeft, height: doorHeight, backgroundColor: "#6f7a84" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: 4 * scale, height: doorHeight, backgroundColor: "#8f99a3" }} />
          {Array.from({ length: 10 }).map((_, i) => (
            <View key={`l-strip-${i}`} style={{ position: "absolute", left: (leftDoorRight - doorOuterLeft) * (0.06 + i * 0.09), top: 0, width: 1 * scale, height: doorHeight, backgroundColor: "rgba(208,218,228,0.18)" }} />
          ))}
        </View>

        <View style={{ position: "absolute", left: rightDoorLeft, top: doorTop, width: doorOuterRight - rightDoorLeft, height: doorHeight, backgroundColor: "#6f7a84" }}>
          <View style={{ position: "absolute", right: 0, top: 0, width: 4 * scale, height: doorHeight, backgroundColor: "#8f99a3" }} />
          {Array.from({ length: 10 }).map((_, i) => (
            <View key={`r-strip-${i}`} style={{ position: "absolute", left: (doorOuterRight - rightDoorLeft) * (0.06 + i * 0.09), top: 0, width: 1 * scale, height: doorHeight, backgroundColor: "rgba(208,218,228,0.16)" }} />
          ))}
        </View>

        <View style={{ position: "absolute", left: 0, top: h * 0.9, width: w, height: h * 0.1, backgroundColor: `rgba(${Math.round(35 + p.warmPush * 80)},${Math.round(42 + p.warmPush * 60)},${Math.round(52 + p.warmPush * 30)},1)` }} />
        <View style={{ position: "absolute", left: doorOuterLeft, top: h * 0.86, width: doorwayWidth, height: h * 0.03, backgroundColor: "#4a525b" }} />
        <View style={{ position: "absolute", left: centerX - 1 * scale, top: h * 0.865, width: 2 * scale, height: h * 0.022, backgroundColor: `rgba(235,201,140,${0.2 + p.warmPush * 0.7})` }} />

        <View style={{ position: "absolute", right: framePad * 0.55, top: h * 0.18, width: w * 0.13, height: h * 0.56, backgroundColor: "#2a333c", borderWidth: 1 * scale, borderColor: "#65717d" }}>
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 2 }).map((_, c) => {
              const idx = r * 2 + c;
              const glow = clamp01(p.panel * 1.2 - idx * 0.09) * (1 - p.accepted * 0.7);
              return (
                <View
                  key={`btn-${idx}`}
                  style={{
                    position: "absolute",
                    left: w * 0.018 + c * w * 0.05,
                    top: h * 0.03 + r * h * 0.11,
                    width: w * 0.03,
                    height: w * 0.03,
                    borderRadius: w * 0.015,
                    backgroundColor: glow > 0.05 ? `rgba(186,214,245,${0.2 + glow * 0.7})` : "#49545f",
                    borderWidth: 1 * scale,
                    borderColor: glow > 0.05 ? "#abc4dc" : "#6a7682",
                  }}
                />
              );
            }),
          )}
          <View style={{ position: "absolute", left: w * 0.02, top: h * 0.5, width: w * 0.08, height: h * 0.012, backgroundColor: "#7e8a95" }} />
        </View>

        <View style={{ position: "absolute", left: framePad * 0.6, top: h * 0.58, width: w * 0.16, height: h * 0.012, backgroundColor: "#8e99a3" }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.12, backgroundColor: `rgba(20,34,46,${0.45 + p.coldDim * 0.3})` }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.08, height: h, backgroundColor: "rgba(5,8,12,0.35)" }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: w * 0.08, height: h, backgroundColor: "rgba(5,8,12,0.35)" }} />

        {p.accepted > 0.1 && (
          <Text style={{ position: "absolute", bottom: h * 0.05, alignSelf: "center", color: "rgba(245,222,180,0.85)", fontSize: 10 * scale }}>
            已抵达
          </Text>
        )}
      </View>
    </SpriteBox>
  );
}

function Hotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.001)" }} />
    </SpriteBox>
  );
}

function ColdVignetteEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: `rgba(18,30,42,${0.08 + p.coldDim * 0.18})` }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: w * 0.12, height: h, backgroundColor: `rgba(0,0,0,${0.15 + p.coldDim * 0.15})` }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: w * 0.12, height: h, backgroundColor: `rgba(0,0,0,${0.15 + p.coldDim * 0.15})` }} />
      </View>
    </EffectBox>
  );
}

function DoorSlideEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  const pulse = 0.08 + Math.abs(Math.sin((p.panel + p.grandma) * Math.PI * 2)) * 0.18;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: w * 0.5 - 1 * scale, top: h * 0.12, width: 2 * scale, height: h * 0.74, backgroundColor: `rgba(200,220,240,${pulse})` }} />
      </View>
    </EffectBox>
  );
}

function PassingCourierMaskEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  if (p.courier <= 0.02 || p.courier >= 0.98) return <EffectBox context={context}><View /></EffectBox>;
  const x = lerp(w * 0.42, w * 0.58, p.courier);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: x, top: h * 0.4, width: w * 0.02, height: h * 0.2, backgroundColor: "rgba(255,210,90,0.28)" }} />
      </View>
    </EffectBox>
  );
}

function GrandmotherRevealLightEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  const alpha = clamp01((p.grandma - 0.15) * 1.1);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: w * 0.56, top: h * 0.2, width: w * 0.16, height: h * 0.4, backgroundColor: `rgba(236,198,140,${alpha * 0.22})` }} />
      </View>
    </EffectBox>
  );
}

function ReturnLightThresholdEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  const push = p.warmPush;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: w * 0.2, top: h * (0.84 - push * 0.08), width: w * 0.6, height: h * (0.02 + push * 0.12), backgroundColor: `rgba(244,205,132,${0.1 + push * 0.45})` }} />
      </View>
    </EffectBox>
  );
}

function TerminalStillnessEffect(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = getElevatorProgress(context);
  const a = p.accepted;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: w, height: h }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: `rgba(240,210,170,${a * 0.08})` }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "death-elevator-return-runtime-v6-compositor-extension-v1",
  gameId: "death-elevator-return-runtime-v6-compositor-v2",
  needsContinuousClock: true,
  objectSprites: {
    death_elevator_compositor: (context) => <ElevatorCompositor {...context} />,
    panel_hotspot: (context) => <Hotspot {...context} />,
    door_gap_hotspot: (context) => <Hotspot {...context} />,
    floor_indicator_hotspot: (context) => <Hotspot {...context} />,
    threshold_hotspot: (context) => <Hotspot {...context} />,
  },
  effectTypes: {
    cold_vignette_overlay: (context) => <ColdVignetteEffect {...context} />,
    elevator_door_slide_effect: (context) => <DoorSlideEffect {...context} />,
    passing_courier_mask_effect: (context) => <PassingCourierMaskEffect {...context} />,
    grandmother_reveal_light_effect: (context) => <GrandmotherRevealLightEffect {...context} />,
    return_light_threshold_effect: (context) => <ReturnLightThresholdEffect {...context} />,
    terminal_stillness_effect: (context) => <TerminalStillnessEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("panel") || object.sprite === "panel_hotspot") return "按下按钮";
    if (object.id.includes("door") || object.sprite === "door_gap_hotspot") return "靠近门缝";
    if (object.id.includes("floor") || object.sprite === "floor_indicator_hotspot") return "看楼层灯";
    if (object.id.includes("threshold") || object.sprite === "threshold_hotspot") return "走向门槛";
    return undefined;
  },
};
