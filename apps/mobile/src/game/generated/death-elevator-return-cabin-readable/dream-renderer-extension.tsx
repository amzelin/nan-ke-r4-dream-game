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

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, boolean> {
  const activeFlags = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  const flags: Record<string, boolean> = {};
  Object.keys(activeFlags).forEach((key) => {
    flags[key] = true;
  });
  return flags;
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string) {
  const activeFlags = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  const startedAt = activeFlags[flag];
  return startedAt === undefined ? 0 : Math.max(0, context.now - startedAt);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function P({
  x,
  y,
  w,
  h,
  s,
  color,
  opacity = 1,
  radius = 0,
  extra,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
  color: string;
  opacity?: number;
  radius?: number;
  extra?: object;
}) {
  return <View style={[{ position: "absolute", left: x * s, top: y * s, width: w * s, height: h * s, backgroundColor: color, opacity, borderRadius: radius * s }, extra]} />;
}

function LabelText({ children, x, y, w, h, s, color = "#fff4cf" }: { children: ReactNode; x: number; y: number; w: number; h: number; s: number; color?: string }) {
  return (
    <Text
      style={{
        color,
        fontSize: Math.max(10, h * 0.58 * s),
        fontWeight: "900",
        height: h * s,
        left: x * s,
        lineHeight: h * s,
        position: "absolute",
        textAlign: "center",
        textShadowColor: "#05060a",
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 0,
        top: y * s,
        width: w * s,
      }}
    >
      {children}
    </Text>
  );
}

function ReadableCabinShell(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const dim = f.grandmother_seen ? 0.12 : 0;

  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden", backgroundColor: "#11131a" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#11131a" />
        <P x={28} y={22} w={w - 56} h={h - 96} s={scale} color="#252a34" radius={4} />
        <P x={64} y={56} w={w - 128} h={h - 168} s={scale} color="#303642" opacity={0.82} radius={3} />
        <P x={0} y={0} w={w} h={54} s={scale} color="#0b0d12" />
        <P x={70} y={18} w={w - 140} h={12} s={scale} color="#dde7ef" opacity={0.34 - dim} radius={8} />
        <P x={96} y={h - 124} w={w - 192} h={5} s={scale} color="#939aa5" opacity={0.46 - dim} />
        <P x={0} y={h - 104} w={w} h={104} s={scale} color="#171920" />
        <P x={70} y={h - 88} w={w - 140} h={2} s={scale} color="#777d88" opacity={0.5} />
        <P x={150} y={h - 48} w={w - 300} h={2} s={scale} color="#5d6370" opacity={0.38} />
        <P x={48} y={60} w={96} h={h - 190} s={scale} color="#12151d" opacity={0.36} />
        <P x={w - 144} y={60} w={96} h={h - 190} s={scale} color="#12151d" opacity={0.36} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <P key={i} x={94 + i * 148} y={h - 95 + (i % 2) * 8} w={92} h={2} s={scale} color="#414753" opacity={0.4} extra={{ transform: [{ skewX: "-18deg" }] }} />
        ))}
        {f.panel_pressed ? <P x={250} y={h - 112} w={w - 500} h={18} s={scale} color="#e14c36" opacity={0.08} /> : null}
        {f.return_opened ? <P x={250} y={78} w={w - 500} h={h - 140} s={scale} color="#ffe9a6" opacity={0.08} radius={10} /> : null}
      </View>
    </SpriteBox>
  );
}

function drawDeliveryRider(w: number, h: number, scale: number, context: DreamObjectRenderContext) {
  const move = clamp(flagAge(context, "panel_pressed") / 28, 0, 74);
  const x0 = w * 0.27 + move;
  const y0 = h * 0.44;
  return (
    <>
      <P x={x0 - 20} y={h * 0.72} w={185} h={4} s={scale} color="#05060a" opacity={0.9} />
      <P x={x0 + 5} y={h * 0.62} w={50} h={50} s={scale} color="#05060a" radius={50} />
      <P x={x0 + 18} y={h * 0.65} w={24} h={24} s={scale} color="#313741" radius={30} />
      <P x={x0 + 126} y={h * 0.62} w={50} h={50} s={scale} color="#05060a" radius={50} />
      <P x={x0 + 139} y={h * 0.65} w={24} h={24} s={scale} color="#313741" radius={30} />
      <P x={x0 + 43} y={h * 0.66} w={104} h={4} s={scale} color="#101218" />
      <P x={x0 + 72} y={y0 - 78} w={34} h={34} s={scale} color="#181a20" radius={22} />
      <P x={x0 + 66} y={y0 - 83} w={48} h={15} s={scale} color="#ff7746" radius={5} />
      <P x={x0 + 59} y={y0 - 42} w={50} h={76} s={scale} color="#1f232b" radius={4} />
      <P x={x0 + 96} y={y0 - 38} w={96} h={66} s={scale} color="#b73b2d" radius={4} />
      <P x={x0 + 101} y={y0 - 27} w={86} h={12} s={scale} color="#ff8b4d" opacity={0.9} />
      <LabelText x={x0 + 104} y={y0 - 8} w={78} h={30} s={scale} color="#ffe6c2">
        外卖
      </LabelText>
      <P x={x0 + 32} y={y0 + 8} w={58} h={8} s={scale} color="#111318" extra={{ transform: [{ rotate: "-20deg" }] }} />
      <P x={x0 + 82} y={y0 + 32} w={70} h={8} s={scale} color="#111318" extra={{ transform: [{ rotate: "18deg" }] }} />
    </>
  );
}

function drawGrandmother(w: number, h: number, scale: number, context: DreamObjectRenderContext) {
  const step = clamp(flagAge(context, "delivery_seen") / 80, 0, 22);
  const x0 = w * 0.46 - step;
  const y0 = h * 0.28;
  return (
    <>
      <P x={x0 - 42} y={h * 0.76} w={150} h={16} s={scale} color="#05060a" opacity={0.55} />
      <P x={x0 + 8} y={y0} w={54} h={48} s={scale} color="#f0eadf" radius={28} />
      <P x={x0 - 3} y={y0 - 8} w={44} h={34} s={scale} color="#fff8ea" radius={28} />
      <P x={x0 - 10} y={y0 + 58} w={76} h={126} s={scale} color="#c9c0b3" radius={10} extra={{ transform: [{ skewX: "-9deg" }] }} />
      <P x={x0 - 34} y={y0 + 82} w={58} h={16} s={scale} color="#9f9486" extra={{ transform: [{ rotate: "-18deg" }] }} />
      <P x={x0 + 54} y={y0 + 105} w={72} h={12} s={scale} color="#ede3d3" extra={{ transform: [{ rotate: "18deg" }] }} />
      <P x={x0 + 103} y={y0 + 108} w={4} h={118} s={scale} color="#f3ead7" />
      <P x={x0 + 91} y={y0 + 224} w={38} h={4} s={scale} color="#f3ead7" />
      <P x={x0 - 10} y={y0 + 180} w={24} h={54} s={scale} color="#5e5854" />
      <P x={x0 + 38} y={y0 + 180} w={24} h={54} s={scale} color="#5e5854" />
    </>
  );
}

function drawReturnRoom(w: number, h: number, scale: number, context: DreamObjectRenderContext) {
  const open = flagsOf(context).return_opened ? 1 : clamp(flagAge(context, "grandmother_seen") / 1200, 0, 1);
  return (
    <>
      <P x={w * 0.22} y={h * 0.08} w={w * 0.56} h={h * 0.78} s={scale} color="#ffe4a0" opacity={0.28 + open * 0.22} radius={8} />
      <P x={w * 0.28} y={h * 0.16} w={w * 0.44} h={h * 0.56} s={scale} color="#fff5cf" opacity={0.34 + open * 0.28} radius={6} />
      <P x={w * 0.2} y={h * 0.08} w={18} h={h * 0.82} s={scale} color="#9b7650" opacity={0.75} />
      <P x={w * 0.77} y={h * 0.08} w={18} h={h * 0.82} s={scale} color="#9b7650" opacity={0.75} />
      <P x={w * 0.2} y={h * 0.08} w={w * 0.6} h={18} s={scale} color="#b78d5b" opacity={0.84} />
      <P x={w * 0.42} y={h * 0.34} w={w * 0.16} h={h * 0.18} s={scale} color="#7e5e3c" opacity={0.5} radius={4} />
      <P x={w * 0.45} y={h * 0.29} w={w * 0.1} h={h * 0.08} s={scale} color="#fff0b7" opacity={0.76} radius={18} />
      <P x={w * 0.34} y={h * 0.76} w={w * 0.32} h={h * 0.12} s={scale} color="#fff1b7" opacity={0.44 + open * 0.2} extra={{ transform: [{ skewX: "-12deg" }] }} />
      {[0, 1, 2, 3].map((i) => (
        <P key={i} x={w * (0.34 + i * 0.05)} y={h * (0.67 + i * 0.045)} w={w * (0.34 - i * 0.04)} h={2} s={scale} color="#8a6a44" opacity={0.22} />
      ))}
    </>
  );
}

function ReadableElevatorDoors(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const stage = f.return_opened ? 4 : f.grandmother_seen ? 3 : f.delivery_seen ? 2 : f.panel_pressed ? 1 : 0;
  const frame = 18;
  const track = 10;
  const innerX = frame;
  const innerY = frame + track;
  const innerW = w - frame * 2;
  const innerH = h - frame * 2 - track;
  const targetGap = stage === 4 ? innerW * 0.68 : stage === 3 ? innerW * 0.54 : stage === 2 ? innerW * 0.4 : stage === 1 ? innerW * 0.34 : innerW * 0.018;
  const flagForMotion = stage === 4 ? "return_opened" : stage === 3 ? "grandmother_seen" : stage === 2 ? "delivery_seen" : stage === 1 ? "panel_pressed" : "";
  const motion = flagForMotion ? clamp(flagAge(context, flagForMotion) / 700, 0, 1) : 1;
  const closedGap = innerW * 0.018;
  const gap = stage === 0 ? targetGap : closedGap + (targetGap - closedGap) * motion;
  const panelW = (innerW - gap) / 2;
  const gapX = innerX + panelW;

  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#151820" />
        <P x={6} y={6} w={w - 12} h={h - 12} s={scale} color="#525a66" />
        <P x={frame} y={frame} w={innerW} h={track} s={scale} color="#9aa3ad" opacity={0.7} />
        <P x={frame} y={h - frame} w={innerW} h={frame} s={scale} color="#0d1015" />
        <P x={innerX} y={innerY} w={innerW} h={innerH} s={scale} color="#000000" />
        <View style={{ position: "absolute", left: innerX * scale, top: innerY * scale, width: innerW * scale, height: innerH * scale, overflow: "hidden" }}>
          {stage === 1 ? drawDeliveryRider(innerW, innerH, scale, context) : null}
          {stage === 2 ? drawGrandmother(innerW, innerH, scale, context) : null}
          {stage >= 3 ? drawReturnRoom(innerW, innerH, scale, context) : null}
        </View>
        <P x={innerX} y={innerY} w={panelW} h={innerH} s={scale} color="#444b57" />
        <P x={innerX + panelW + gap} y={innerY} w={panelW} h={innerH} s={scale} color="#3b424f" />
        <P x={innerX + 10} y={innerY + 8} w={panelW - 20} h={innerH - 16} s={scale} color="#2b303a" opacity={0.24} />
        <P x={innerX + panelW + gap + 10} y={innerY + 8} w={panelW - 20} h={innerH - 16} s={scale} color="#272d37" opacity={0.24} />
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={`l-${i}`} x={innerX + 14 + i * 28} y={innerY} w={2} h={innerH} s={scale} color={i % 2 === 0 ? "#5d6674" : "#252b35"} opacity={0.52} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={`r-${i}`} x={innerX + panelW + gap + 14 + i * 28} y={innerY} w={2} h={innerH} s={scale} color={i % 2 === 0 ? "#586170" : "#232a34"} opacity={0.52} />
        ))}
        <P x={innerX + panelW - 4} y={innerY} w={4} h={innerH} s={scale} color="#b7c0ca" opacity={0.56} />
        <P x={innerX + panelW + gap} y={innerY} w={4} h={innerH} s={scale} color="#0a0c10" opacity={0.76} />
        <P x={gapX} y={innerY} w={gap} h={innerH} s={scale} color={stage >= 3 ? "#ffe9a6" : stage === 1 ? "#e14c36" : "#dde7ef"} opacity={stage === 0 ? 0.06 : stage >= 3 ? 0.14 : 0.08} />
        <P x={frame + 8} y={innerY + innerH * 0.6} w={innerW - 16} h={4} s={scale} color="#a6adb8" opacity={0.3} />
        <P x={frame + 16} y={innerY + innerH * 0.6 - 2} w={innerW - 32} h={1} s={scale} color="#ffffff" opacity={0.26} />
        <P x={0} y={0} w={w} h={8} s={scale} color="#c3cbd5" opacity={0.26} />
        <P x={10} y={10} w={w - 20} h={4} s={scale} color="#eef4f7" opacity={0.18} />
      </View>
    </SpriteBox>
  );
}

function ReadableFloorPanel(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const text = f.return_opened ? "OPEN" : f.grandmother_seen ? "0" : f.delivery_seen ? "1" : f.panel_pressed ? "..." : "-";
  const glow = f.return_opened ? "#ffe9a6" : f.panel_pressed ? "#e14c36" : "#b8c6d6";
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden", backgroundColor: "#0a0d12", borderColor: "#5c6470", borderWidth: Math.max(1, 2 * scale), borderRadius: 4 * scale }}>
        <P x={8} y={8} w={w - 16} h={42} s={scale} color="#141922" radius={3} />
        <LabelText x={8} y={10} w={w - 16} h={34} s={scale} color={glow}>
          {text}
        </LabelText>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <P key={i} x={18 + (i % 2) * 32} y={64 + Math.floor(i / 2) * 30} w={20} h={20} s={scale} color={i === 0 && f.panel_pressed ? "#e14c36" : "#6d7582"} opacity={0.86} radius={20} />
        ))}
        <P x={w - 17} y={0} w={4} h={h} s={scale} color="#ffffff" opacity={0.12} />
      </View>
    </SpriteBox>
  );
}

function DoorHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ width: context.object.width * context.scale, height: context.object.height * context.scale }} />
    </SpriteBox>
  );
}

function ReturnHint(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * 0.2} y={h * 0.7} w={w * 0.6} h={h * 0.12} s={scale} color="#ffe9a6" opacity={0.18} extra={{ transform: [{ skewX: "-12deg" }] }} />
      </View>
    </SpriteBox>
  );
}

function RedFloorSweep(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * progress - 120} y={h * 0.18} w={240} h={h * 0.38} s={scale} color="#e14c36" opacity={0.24 * (1 - progress)} extra={{ transform: [{ skewX: "-18deg" }] }} />
        <P x={0} y={h * 0.58} w={w} h={3} s={scale} color="#ff8b4d" opacity={0.18 * (1 - progress)} />
      </View>
    </EffectBox>
  );
}

function CabinDim(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#000000" opacity={0.12 + progress * 0.1} />
        {[0, 1, 2, 3].map((i) => (
          <P key={i} x={w * 0.1} y={h * (0.22 + i * 0.13)} w={w * 0.8} h={1} s={scale} color="#e9e0cf" opacity={(1 - progress) * 0.1} />
        ))}
      </View>
    </EffectBox>
  );
}

function WarmDoorBloom(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const w = effect.width;
  const h = effect.height;
  const fade = 1 - progress * 0.55;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * 0.24} y={0} w={w * 0.52} h={h} s={scale} color="#ffe9a6" opacity={0.28 * fade} radius={8} />
        <P x={w * 0.34} y={h * 0.06} w={w * 0.32} h={h * 0.78} s={scale} color="#ffffff" opacity={0.22 * fade} radius={10} />
        <P x={w * 0.18} y={h * 0.72} w={w * 0.64} h={h * 0.12} s={scale} color="#fff0b7" opacity={0.2 * fade} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "death-elevator-return-cabin-readable-extension-v1",
  gameId: "death-elevator-return-cabin-readable-v1",
  needsContinuousClock: true,
  objectSprites: {
    readable_cabin_shell: ReadableCabinShell,
    readable_elevator_doors: ReadableElevatorDoors,
    readable_floor_panel: ReadableFloorPanel,
    readable_door_hotspot: DoorHotspot,
    readable_return_hint: ReturnHint,
  },
  effectTypes: {
    readable_red_floor_sweep: RedFloorSweep,
    readable_cabin_dim: CabinDim,
    readable_warm_door_bloom: WarmDoorBloom,
  },
  getActionLabel: (object) => {
    if (object.sprite === "readable_floor_panel") return "按楼层";
    if (object.id.includes("delivery")) return "看外卖员";
    if (object.id.includes("grandmother")) return "看老奶奶";
    if (object.id.includes("return")) return "确认归处";
    return undefined;
  },
};
