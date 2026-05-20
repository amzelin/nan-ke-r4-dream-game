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
  const c = context as unknown as { flags?: Record<string, boolean>; state?: { flags?: Record<string, boolean> }; gameState?: { flags?: Record<string, boolean> } };
  return c.flags || c.state?.flags || c.gameState?.flags || {};
}

function P({ x, y, w, h, s, color, opacity = 1, radius = 0, extra }: { x: number; y: number; w: number; h: number; s: number; color: string; opacity?: number; radius?: number; extra?: object }) {
  return <View style={[{ position: "absolute", left: x * s, top: y * s, width: w * s, height: h * s, backgroundColor: color, opacity, borderRadius: radius * s }, extra]} />;
}

function LineTexture({ w, h, s, tone = "wall" }: { w: number; h: number; s: number; tone?: "wall" | "door" | "floor" }) {
  const rows = [];
  const base = tone === "door" ? "#34373d" : tone === "floor" ? "#27282d" : "#2d3036";
  const hi = tone === "door" ? "#555a63" : tone === "floor" ? "#42434a" : "#464a52";
  const low = tone === "door" ? "#202229" : tone === "floor" ? "#191a1f" : "#20232a";
  for (let i = 0; i < 15; i += 1) {
    rows.push(<P key={`r${i}`} x={(i % 3) * 3} y={(h / 15) * i} w={w - (i % 4) * 5} h={1} s={s} color={i % 2 === 0 ? hi : low} opacity={0.12 + (i % 3) * 0.05} />);
  }
  for (let i = 0; i < 10; i += 1) {
    rows.push(<P key={`v${i}`} x={(w / 10) * i} y={0} w={1} h={h} s={s} color={base} opacity={0.28} />);
  }
  return <>{rows}</>;
}

function ElevatorCabinShell(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const sunk = f.seen_grandmother ? 10 : f.seen_delivery ? 4 : 0;
  const returnGlow = f.reached_return ? 1 : 0;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden", backgroundColor: "#17191f" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#17191f" />
        <P x={w * 0.04} y={h * 0.04 + sunk} w={w * 0.92} h={h * 0.74} s={scale} color="#252932" radius={2} />
        <LineTexture w={w} h={h * 0.78} s={scale} tone="wall" />
        <P x={w * 0.06} y={h * 0.08 + sunk} w={w * 0.16} h={h * 0.56} s={scale} color="#dbe4f2" opacity={0.05 + returnGlow * 0.07} />
        <P x={w * 0.75} y={h * 0.08 + sunk} w={w * 0.14} h={h * 0.56} s={scale} color="#dbe4f2" opacity={0.04 + returnGlow * 0.1} />
        <P x={w * 0.02} y={h * 0.76 + sunk} w={w * 0.96} h={h * 0.24} s={scale} color="#1f2026" />
        <P x={w * 0.14} y={h * 0.81 + sunk} w={w * 0.72} h={2} s={scale} color="#5f636e" opacity={0.45} />
        <P x={w * 0.24} y={h * 0.88 + sunk} w={w * 0.52} h={1} s={scale} color="#8b8f98" opacity={0.25} />
        <P x={w * 0.36} y={h * 0.77 + sunk} w={w * 0.28} h={h * 0.23} s={scale} color="#0e1015" opacity={0.16} extra={{ transform: [{ skewX: "-18deg" }] }} />
        <P x={w * 0.08} y={h * 0.58 + sunk} w={w * 0.84} h={4} s={scale} color="#3d414b" radius={2} />
        <P x={w * 0.09} y={h * 0.575 + sunk} w={w * 0.82} h={1} s={scale} color="#aeb7c5" opacity={0.28} />
        <P x={w * 0.79} y={h * 0.22 + sunk} w={w * 0.11} h={h * 0.34} s={scale} color="#151820" radius={2} />
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={i} x={w * 0.815} y={h * 0.255 + i * h * 0.045 + sunk} w={w * 0.045} h={w * 0.045} s={scale} color={f.seen_grandmother && i > 1 ? "#22242b" : "#5b6470"} opacity={f.reached_return ? 0.18 : 0.75} radius={8} />
        ))}
        {f.seen_delivery ? <P x={w * 0.24} y={h * 0.72 + sunk} w={w * 0.48} h={5} s={scale} color="#b43c2d" opacity={0.22} /> : null}
        {f.seen_grandmother ? <P x={w * 0.11} y={h * 0.5 + sunk} w={w * 0.78} h={h * 0.2} s={scale} color="#06070a" opacity={0.22} /> : null}
        {f.reached_return ? <P x={w * 0.18} y={h * 0.12} w={w * 0.64} h={h * 0.78} s={scale} color="#fff4cb" opacity={0.16} radius={8} /> : null}
      </View>
    </SpriteBox>
  );
}

function GiantElevatorDoors(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const stage = f.reached_return ? 3 : f.seen_grandmother ? 2 : f.seen_delivery ? 1 : 0;
  const gap = stage === 3 ? w * 0.56 : stage === 2 ? w * 0.13 : stage === 1 ? w * 0.07 : w * 0.018;
  const panelW = (w - gap) / 2;
  const light = stage === 3 ? "#fff2bb" : stage === 2 ? "#d8dde8" : stage === 1 ? "#c55337" : "#aeb8c8";
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#11141a" />
        <P x={0} y={0} w={panelW} h={h} s={scale} color="#30343d" />
        <P x={panelW + gap} y={0} w={panelW} h={h} s={scale} color="#292d35" />
        <LineTexture w={panelW} h={h} s={scale} tone="door" />
        <View style={{ position: "absolute", left: (panelW + gap) * scale, top: 0, width: panelW * scale, height: h * scale, overflow: "hidden" }}>
          <LineTexture w={panelW} h={h} s={scale} tone="door" />
        </View>
        <P x={panelW - 2} y={0} w={2} h={h} s={scale} color="#6e737d" opacity={0.45} />
        <P x={panelW + gap} y={0} w={2} h={h} s={scale} color="#090a0e" opacity={0.7} />
        <P x={panelW} y={0} w={gap} h={h} s={scale} color={light} opacity={stage === 3 ? 0.88 : 0.5} />
        <P x={panelW + gap * 0.35} y={h * 0.08} w={Math.max(1, gap * 0.18)} h={h * 0.72} s={scale} color="#ffffff" opacity={stage === 3 ? 0.55 : 0.22} />
        {stage === 1 ? <P x={panelW} y={h * 0.58} w={gap + w * 0.1} h={h * 0.08} s={scale} color="#d64b34" opacity={0.32} /> : null}
        {stage === 2 ? <P x={panelW + gap * 0.18} y={h * 0.14} w={gap * 0.58} h={h * 0.7} s={scale} color="#f1eee3" opacity={0.2} radius={3} /> : null}
        {stage === 3 ? (
          <>
            <P x={w * 0.1} y={h * 0.72} w={w * 0.8} h={h * 0.04} s={scale} color="#fff6d4" opacity={0.5} />
            <P x={w * 0.25} y={h * 0.76} w={w * 0.5} h={h * 0.24} s={scale} color="#fff0b6" opacity={0.32} extra={{ transform: [{ skewX: "-10deg" }] }} />
          </>
        ) : null}
      </View>
    </SpriteBox>
  );
}

function FloorNumberPanel(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  const txt = f.reached_return ? "" : f.seen_grandmother ? "—" : f.seen_delivery ? "…" : "↓";
  const glow = f.reached_return ? "#fff2bd" : f.seen_delivery ? "#e85b40" : "#aab7c8";
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, backgroundColor: "#0c0e13", borderRadius: 3 * scale, overflow: "hidden", borderWidth: Math.max(1, scale), borderColor: "#3d4350" }}>
        <P x={2} y={2} w={w - 4} h={h - 4} s={scale} color="#171a22" />
        <P x={4} y={h * 0.18} w={w - 8} h={1} s={scale} color={glow} opacity={0.35} />
        <Text style={{ position: "absolute", left: 0, top: -2 * scale, width: w * scale, height: h * scale, color: glow, opacity: f.reached_return ? 0.25 : 0.9, fontSize: Math.max(10, h * 0.58 * scale), lineHeight: h * scale, textAlign: "center", fontWeight: "700" }}>{txt}</Text>
        {f.reached_return ? <P x={w * 0.12} y={h * 0.38} w={w * 0.76} h={h * 0.18} s={scale} color="#fff6d1" opacity={0.72} radius={2} /> : null}
      </View>
    </SpriteBox>
  );
}

function PlayerFaintReflection(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const f = flagsOf(context);
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, opacity: f.reached_return ? 0.18 : 0.42 }}>
        <P x={w * 0.42} y={h * 0.08} w={w * 0.16} h={w * 0.16} s={scale} color="#cfd8e6" opacity={0.22} radius={20} />
        <P x={w * 0.36} y={h * 0.24} w={w * 0.28} h={h * 0.42} s={scale} color="#d7deea" opacity={0.13} radius={5} />
        <P x={w * 0.31} y={h * 0.34} w={w * 0.08} h={h * 0.28} s={scale} color="#d7deea" opacity={0.08} />
        <P x={w * 0.61} y={h * 0.34} w={w * 0.08} h={h * 0.28} s={scale} color="#d7deea" opacity={0.08} />
        <P x={w * 0.32} y={h * 0.66} w={w * 0.13} h={h * 0.28} s={scale} color="#d7deea" opacity={0.07} />
        <P x={w * 0.55} y={h * 0.66} w={w * 0.13} h={h * 0.28} s={scale} color="#d7deea" opacity={0.07} />
        <P x={w * 0.2} y={h * 0.04} w={w * 0.6} h={1} s={scale} color="#ffffff" opacity={0.12} />
      </View>
    </SpriteBox>
  );
}

function DeliveryRiderSilhouette(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={h * 0.56} w={w} h={h * 0.16} s={scale} color="#cf4b34" opacity={0.24} />
        <P x={w * 0.48} y={h * 0.18} w={w * 0.1} h={w * 0.1} s={scale} color="#111318" radius={8} />
        <P x={w * 0.44} y={h * 0.29} w={w * 0.16} h={h * 0.28} s={scale} color="#111318" radius={2} />
        <P x={w * 0.59} y={h * 0.33} w={w * 0.25} h={h * 0.2} s={scale} color="#a93428" radius={2} />
        <P x={w * 0.62} y={h * 0.36} w={w * 0.18} h={h * 0.05} s={scale} color="#f06b3e" opacity={0.75} />
        <P x={w * 0.34} y={h * 0.48} w={w * 0.18} h={h * 0.08} s={scale} color="#111318" extra={{ transform: [{ rotate: "-18deg" }] }} />
        <P x={w * 0.52} y={h * 0.55} w={w * 0.22} h={h * 0.07} s={scale} color="#111318" extra={{ transform: [{ rotate: "16deg" }] }} />
        <P x={w * 0.18} y={h * 0.73} w={w * 0.14} h={w * 0.14} s={scale} color="#0c0e12" radius={20} />
        <P x={w * 0.66} y={h * 0.73} w={w * 0.14} h={w * 0.14} s={scale} color="#0c0e12" radius={20} />
        <P x={w * 0.28} y={h * 0.77} w={w * 0.42} h={2} s={scale} color="#0c0e12" />
      </View>
    </SpriteBox>
  );
}

function GrandmotherSilhouette(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * 0.44} y={h * 0.11} w={w * 0.17} h={w * 0.17} s={scale} color="#ece8dc" opacity={0.36} radius={20} />
        <P x={w * 0.34} y={h * 0.27} w={w * 0.27} h={h * 0.42} s={scale} color="#f0eadc" opacity={0.28} radius={8} extra={{ transform: [{ skewX: "-9deg" }] }} />
        <P x={w * 0.57} y={h * 0.46} w={w * 0.2} h={h * 0.07} s={scale} color="#eee8dc" opacity={0.24} extra={{ transform: [{ rotate: "18deg" }] }} />
        <P x={w * 0.26} y={h * 0.64} w={w * 0.58} h={h * 0.08} s={scale} color="#0a0b0f" opacity={0.32} />
        <P x={w * 0.64} y={h * 0.47} w={2} h={h * 0.38} s={scale} color="#f4eedf" opacity={0.36} />
        <P x={w * 0.62} y={h * 0.84} w={w * 0.08} h={2} s={scale} color="#f4eedf" opacity={0.28} />
        <P x={w * 0.26} y={h * 0.21} w={w * 0.52} h={h * 0.62} s={scale} color="#ffffff" opacity={0.05} radius={9} />
      </View>
    </SpriteBox>
  );
}

function ReturnLightThreshold(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={0} w={w} h={h} s={scale} color="#fff1b8" opacity={0.72} />
        <P x={w * 0.12} y={0} w={w * 0.76} h={h} s={scale} color="#fffbea" opacity={0.62} radius={10} />
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={i} x={w * (0.18 + i * 0.12)} y={h * (0.58 + i * 0.035)} w={w * (0.52 - i * 0.06)} h={2} s={scale} color="#8b7c55" opacity={0.16} />
        ))}
        <P x={w * 0.05} y={h * 0.05} w={w * 0.1} h={h * 0.9} s={scale} color="#ffffff" opacity={0.25} />
        <P x={w * 0.85} y={h * 0.05} w={w * 0.1} h={h * 0.9} s={scale} color="#ffffff" opacity={0.25} />
      </View>
    </SpriteBox>
  );
}

function TerminalBreathVignette(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={0} y={0} w={w} h={h * 0.18} s={scale} color="#020309" opacity={0.48} />
        <P x={0} y={h * 0.82} w={w} h={h * 0.18} s={scale} color="#020309" opacity={0.55} />
        <P x={0} y={0} w={w * 0.16} h={h} s={scale} color="#020309" opacity={0.5} />
        <P x={w * 0.84} y={0} w={w * 0.16} h={h} s={scale} color="#020309" opacity={0.5} />
        <P x={w * 0.08} y={h * 0.08} w={w * 0.84} h={h * 0.84} s={scale} color="#ffffff" opacity={0.03} radius={18} />
      </View>
    </EffectBox>
  );
}

function DoorSlitLightSweep(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const f = flagsOf(context);
  const w = effect.width;
  const h = effect.height;
  const color = f.seen_delivery && !f.seen_grandmother ? "#e34b34" : f.seen_grandmother ? "#e8e2d7" : "#b9c7da";
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * 0.47} y={0} w={w * 0.06} h={h} s={scale} color={color} opacity={0.34} />
        <P x={w * 0.35} y={h * 0.55} w={w * 0.3} h={h * 0.08} s={scale} color={color} opacity={0.22} extra={{ transform: [{ skewX: "-18deg" }] }} />
        <P x={w * 0.1} y={h * 0.74} w={w * 0.8} h={2} s={scale} color="#ffffff" opacity={0.16} />
      </View>
    </EffectBox>
  );
}

function SlowCabinSink(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <P key={i} x={w * 0.08} y={h * (0.18 + i * 0.12)} w={w * 0.84} h={1} s={scale} color="#000000" opacity={0.13 + i * 0.025} />
        ))}
        <P x={w * 0.18} y={h * 0.06} w={w * 0.64} h={h * 0.88} s={scale} color="#05060a" opacity={0.12} />
      </View>
    </EffectBox>
  );
}

function ReturnOverexposureOpen(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ width: w * scale, height: h * scale, overflow: "hidden" }}>
        <P x={w * 0.18} y={0} w={w * 0.64} h={h} s={scale} color="#fff5c9" opacity={0.55} radius={8} />
        <P x={w * 0.28} y={0} w={w * 0.44} h={h} s={scale} color="#ffffff" opacity={0.45} radius={10} />
        <P x={0} y={h * 0.64} w={w} h={h * 0.18} s={scale} color="#fff0aa" opacity={0.28} />
        <P x={w * 0.36} y={h * 0.18} w={w * 0.28} h={h * 0.68} s={scale} color="#ffffff" opacity={0.28} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "death-elevator-return-source-tight-extension-v1",
  gameId: "death-elevator-return-source-tight-v2",
  objectSprites: {
    elevator_cabin_shell: ElevatorCabinShell,
    giant_elevator_doors: GiantElevatorDoors,
    floor_number_panel: FloorNumberPanel,
    player_faint_reflection: PlayerFaintReflection,
    delivery_rider_silhouette: DeliveryRiderSilhouette,
    grandmother_silhouette: GrandmotherSilhouette,
    return_light_threshold: ReturnLightThreshold,
  },
  effectTypes: {
    terminal_breath_vignette: TerminalBreathVignette,
    door_slit_light_sweep: DoorSlitLightSweep,
    slow_cabin_sink: SlowCabinSink,
    return_overexposure_open: ReturnOverexposureOpen,
  },
  getActionLabel: (object) => {
    if (object.id.includes("threshold") || object.sprite === "return_light_threshold") return "走入亮处";
    if (object.id.includes("door") || object.sprite === "giant_elevator_doors") return "确认停靠";
    if (object.id.includes("panel") || object.sprite === "floor_number_panel") return "看楼层";
    if (object.sprite === "delivery_rider_silhouette") return "看外卖员";
    if (object.sprite === "grandmother_silhouette") return "看老奶奶";
    if (object.sprite === "player_faint_reflection") return "看倒影";
    return undefined;
  },
};
