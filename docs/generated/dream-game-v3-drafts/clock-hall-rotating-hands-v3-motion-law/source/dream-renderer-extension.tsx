import React from "react";
import { View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3PointOnRotatedSegment,
  v3Progress,
  v3RotationAngle,
} from "../../pixel-dream-v3-motion";

type Anchor = { id: string; x: number; y: number; width: number; height: number };
type Zone = {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
  visibleWhenFlag?: string;
};

const hasFlag = (context: { activeFlags: Record<string, number> }, flag: string) =>
  typeof context.activeFlags[flag] === "number";

const anchorsOf = (context: DreamObjectRenderContext): Anchor[] =>
  ((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []);

const anchorById = (context: DreamObjectRenderContext, id: string, fallback: Anchor): Anchor =>
  anchorsOf(context).find((anchor) => anchor.id === id) ?? fallback;

const zonesOf = (context: DreamObjectRenderContext): Zone[] =>
  (context.level.walkableZones ?? []) as Zone[];

const localRect = (context: DreamObjectRenderContext, x: number, y: number, width: number, height: number) => ({
  left: x * context.scale,
  top: y * context.scale,
  width: width * context.scale,
  height: height * context.scale,
});

const Hand = ({
  cx,
  cy,
  length,
  angle,
  color,
  thickness,
  scale,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  length: number;
  angle: number;
  color: string;
  thickness: number;
  scale: number;
  opacity?: number;
}) => {
  const tip = v3PointOnRotatedSegment(cx, cy, length, angle, -90);
  const midX = (cx + tip.x) / 2;
  const midY = (cy + tip.y) / 2;
  return (
    <View
      style={{
        position: "absolute",
        left: (midX - length / 2) * scale,
        top: (midY - thickness / 2) * scale,
        width: length * scale,
        height: thickness * scale,
        borderRadius: thickness * scale,
        backgroundColor: color,
        opacity,
        transform: [{ rotate: `${angle}deg` }],
      }}
    />
  );
};

const Tick = ({
  cx,
  cy,
  radiusX,
  radiusY,
  angle,
  color,
  scale,
  long = false,
}: {
  cx: number;
  cy: number;
  radiusX: number;
  radiusY: number;
  angle: number;
  color: string;
  scale: number;
  long?: boolean;
}) => {
  const radians = ((angle - 90) * Math.PI) / 180;
  const x = cx + Math.cos(radians) * radiusX;
  const y = cy + Math.sin(radians) * radiusY;
  return (
    <View
      style={{
        position: "absolute",
        left: (x - (long ? 2.5 : 1.5)) * scale,
        top: (y - (long ? 8 : 4)) * scale,
        width: (long ? 5 : 3) * scale,
        height: (long ? 16 : 8) * scale,
        borderRadius: 2 * scale,
        backgroundColor: color,
        transform: [{ rotate: `${angle}deg` }],
        opacity: long ? 0.95 : 0.7,
      }}
    />
  );
};

const SmallClock = ({
  x,
  y,
  baseHour,
  aimProgress,
  scale,
  palette,
}: {
  x: number;
  y: number;
  baseHour: number;
  aimProgress: number;
  scale: number;
  palette: DreamObjectRenderContext["palette"];
}) => {
  const baseAngle = baseHour * 30;
  const targetAngle = 94;
  const angle = baseAngle + (targetAngle - baseAngle) * v3EaseInOut(aimProgress);
  const minuteAngle = baseAngle + 130 + (targetAngle - (baseAngle + 130)) * v3EaseInOut(aimProgress);
  return (
    <View
      style={{
        position: "absolute",
        left: x * scale,
        top: y * scale,
        width: 54 * scale,
        height: 54 * scale,
        borderRadius: 27 * scale,
        borderWidth: 3 * scale,
        borderColor: palette.tileLight,
        backgroundColor: "#111827",
        shadowColor: palette.shadow,
        shadowOpacity: 0.8,
        shadowRadius: 4 * scale,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 24 * scale,
          top: 24 * scale,
          width: 6 * scale,
          height: 6 * scale,
          borderRadius: 3 * scale,
          backgroundColor: palette.glow,
        }}
      />
      <Hand cx={27} cy={27} length={18} angle={angle} color={palette.accent} thickness={3} scale={scale} />
      <Hand cx={27} cy={27} length={14} angle={minuteAngle} color="#bfdbfe" thickness={2} scale={scale} opacity={0.9} />
    </View>
  );
};

const RingSegment = ({
  x,
  y,
  width,
  height,
  progress,
  color,
  scale,
  delayIndex,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  progress: number;
  color: string;
  scale: number;
  delayIndex: number;
}) => {
  const p = v3EaseOut(Math.max(0, Math.min(1, progress)));
  return (
    <View
      style={{
        position: "absolute",
        left: x * scale,
        top: y * scale,
        width: width * scale * p,
        height: height * scale,
        overflow: "hidden",
        opacity: 0.2 + p * 0.8,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: (height * 0.18) * scale,
          width: width * scale,
          height: (height * 0.64) * scale,
          borderTopWidth: 2 * scale,
          borderBottomWidth: 2 * scale,
          borderColor: color,
          borderRadius: (height * 0.5) * scale,
          backgroundColor: delayIndex % 2 === 0 ? "rgba(245,158,11,0.08)" : "rgba(254,243,199,0.06)",
        }}
      />
    </View>
  );
};

const CafeteriaClockSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette } = context;
  const awakened = hasFlag(context, "floor_clock_awakened");
  const aimed = hasFlag(context, "rings_reached_door");
  const opened = hasFlag(context, "door_clock_opened");

  const floorClock = anchorById(context, "floor-clock-dial", { id: "floor-clock-dial", x: 330, y: 280, width: 300, height: 156 });
  const door = anchorById(context, "door-clock-frame", { id: "door-clock-frame", x: 756, y: 172, width: 116, height: 270 });
  const glass = anchorById(context, "door-glass-clock-pane", { id: "door-glass-clock-pane", x: 778, y: 206, width: 72, height: 96 });

  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const floorProgress = awakened ? v3Progress(context, "floor_clock_awakened", { durationMs: 1800 }) : 0;
  const aimProgress = aimed ? v3Progress(context, "rings_reached_door", { durationMs: 1150 }) : 0;
  const doorProgress = opened ? v3Progress(context, "door_clock_opened", { durationMs: 1250 }) : 0;

  const secondAngle = awakened ? v3RotationAngle({ now: context.now }, 760, 360, -18) : -18;
  const tickLoop = awakened ? v3Loop({ now: context.now }, 920) : 0;
  const minuteStep = awakened ? Math.floor(tickLoop * 12) : 0;
  const minuteAngle = 44 - minuteStep * 30;

  const glassAngle = aimed ? v3RotationAngle({ now: context.now }, 2500, 360, 0) : 0;
  const handleAngle = opened ? 360 * v3EaseInOut(Math.min(1, doorProgress / 0.78)) : 0;
  const panelOpen = opened ? v3EaseOut(Math.max(0, (doorProgress - 0.62) / 0.38)) : 0;

  const ringZones = zonesOf(context).filter((zone) => zone.anchorId === undefined ? zone.id.includes("grown-ring") : zone.id.includes("grown-ring"));

  return (
    <View pointerEvents="none" style={[rect, { position: "absolute", overflow: "hidden", backgroundColor: palette.skyTop }]}>
      <View style={{ position: "absolute", left: 0, top: 0, width: 960 * scale, height: 540 * scale, backgroundColor: "#111827" }} />
      <View style={{ position: "absolute", left: 0, top: 44 * scale, width: 960 * scale, height: 360 * scale, backgroundColor: "#172033" }} />
      <View style={{ position: "absolute", left: 0, top: 392 * scale, width: 960 * scale, height: 92 * scale, backgroundColor: palette.tileDark }} />

      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <View key={`v-tile-${i}`} style={{ position: "absolute", left: i * 96 * scale, top: 392 * scale, width: 1 * scale, height: 92 * scale, backgroundColor: "rgba(156,163,175,0.22)" }} />
      ))}
      {[0, 1, 2].map((i) => (
        <View key={`h-tile-${i}`} style={{ position: "absolute", left: 0, top: (424 + i * 32) * scale, width: 960 * scale, height: 1 * scale, backgroundColor: "rgba(156,163,175,0.2)" }} />
      ))}

      {[108, 480, 820].map((x, i) => (
        <View key={`lamp-${i}`} style={{ position: "absolute", left: (x - 60) * scale, top: 22 * scale, width: 120 * scale, height: 76 * scale, borderRadius: 50 * scale, backgroundColor: "rgba(254,243,199,0.11)" }} />
      ))}
      {[96, 116, 136, 680, 704].map((x, i) => (
        <View key={`stacked-table-${i}`} style={{ position: "absolute", left: x * scale, top: (332 + (i % 3) * 18) * scale, width: 72 * scale, height: 16 * scale, borderRadius: 5 * scale, backgroundColor: i < 3 ? "#6b4f32" : "#5b4631", borderWidth: 1 * scale, borderColor: "#9ca3af", opacity: 0.82 }} />
      ))}
      {[96, 680].map((x, i) => (
        <View key={`table-leg-${i}`} style={{ position: "absolute", left: (x + 8) * scale, top: 370 * scale, width: 90 * scale, height: 5 * scale, backgroundColor: "#374151", transform: [{ rotate: i === 0 ? "-10deg" : "10deg" }] }} />
      ))}

      <SmallClock x={132} y={98} baseHour={1} aimProgress={aimProgress} scale={scale} palette={palette} />
      <SmallClock x={224} y={94} baseHour={5} aimProgress={aimProgress} scale={scale} palette={palette} />
      <SmallClock x={318} y={100} baseHour={8} aimProgress={aimProgress} scale={scale} palette={palette} />
      <SmallClock x={412} y={95} baseHour={11} aimProgress={aimProgress} scale={scale} palette={palette} />
      <SmallClock x={506} y={99} baseHour={3} aimProgress={aimProgress} scale={scale} palette={palette} />
      <SmallClock x={600} y={94} baseHour={7} aimProgress={aimProgress} scale={scale} palette={palette} />

      <View style={{ position: "absolute", left: door.x * scale, top: door.y * scale, width: door.width * scale, height: door.height * scale, backgroundColor: "#0b1220", borderWidth: 7 * scale, borderColor: "#4b5563", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 16 * scale, top: 0, width: Math.max(10, (door.width - 32) * (1 - panelOpen * 0.72)) * scale, height: door.height * scale, backgroundColor: "#1f2937", borderRightWidth: 2 * scale, borderRightColor: "#9ca3af", transform: [{ translateX: panelOpen * 30 * scale }] }} />
        {opened && (
          <View style={{ position: "absolute", left: 18 * scale, top: 0, width: 82 * scale, height: 264 * scale, backgroundColor: "#030712", opacity: 0.45 + 0.55 * panelOpen }} />
        )}
        <View style={{ position: "absolute", left: (glass.x - door.x) * scale, top: (glass.y - door.y) * scale, width: glass.width * scale, height: glass.height * scale, overflow: "hidden", borderWidth: 3 * scale, borderColor: aimed ? "#bfdbfe" : "#64748b", backgroundColor: aimed ? "rgba(191,219,254,0.15)" : "rgba(15,23,42,0.75)" }}>
          <View style={{ position: "absolute", left: 6 * scale, top: 18 * scale, width: 60 * scale, height: 60 * scale, borderRadius: 30 * scale, borderWidth: 2 * scale, borderColor: aimed ? palette.glow : "#64748b", transform: [{ rotate: `${glassAngle}deg` }] }}>
            <Hand cx={30} cy={30} length={22} angle={glassAngle + 30} color={aimed ? palette.glow : "#64748b"} thickness={2} scale={scale} />
            <Hand cx={30} cy={30} length={16} angle={glassAngle - 90} color={aimed ? palette.accent : "#64748b"} thickness={2} scale={scale} />
          </View>
        </View>
      </View>

      <View style={{ position: "absolute", left: 742 * scale, top: 310 * scale, width: 88 * scale, height: 74 * scale }}>
        <View style={{ position: "absolute", left: 38 * scale, top: 33 * scale, width: 12 * scale, height: 12 * scale, borderRadius: 6 * scale, backgroundColor: aimed ? palette.glow : "#6b7280" }} />
        <Hand cx={44} cy={39} length={34} angle={handleAngle + 90} color={aimed ? palette.accent : "#9ca3af"} thickness={5} scale={scale} opacity={aimed ? 1 : 0.72} />
      </View>

      <View style={{ position: "absolute", left: floorClock.x * scale, top: floorClock.y * scale, width: floorClock.width * scale, height: floorClock.height * scale, borderRadius: 88 * scale, backgroundColor: "#111827", borderWidth: 8 * scale, borderColor: palette.tileLight, transform: [{ scaleY: 0.78 }] }} />
      <View style={{ position: "absolute", left: (floorClock.x + 18) * scale, top: (floorClock.y + 15) * scale, width: (floorClock.width - 36) * scale, height: (floorClock.height - 30) * scale, borderRadius: 74 * scale, borderWidth: 2 * scale, borderColor: "rgba(254,243,199,0.6)", transform: [{ scaleY: 0.78 }] }} />

      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
        <Tick key={`floor-tick-${angle}`} cx={480} cy={358} radiusX={128} radiusY={58} angle={angle} color={angle % 90 === 0 ? palette.glow : palette.tileLight} scale={scale} long={angle % 90 === 0} />
      ))}

      <Hand cx={480} cy={358} length={112} angle={secondAngle} color={palette.accent} thickness={3} scale={scale} opacity={awakened ? 1 : 0.86} />
      <Hand cx={480} cy={358} length={72} angle={minuteAngle} color="#93c5fd" thickness={6} scale={scale} opacity={0.95} />
      <View style={{ position: "absolute", left: 471 * scale, top: 349 * scale, width: 18 * scale, height: 18 * scale, borderRadius: 9 * scale, backgroundColor: palette.glow, borderWidth: 2 * scale, borderColor: palette.shadow }} />

      {ringZones.map((zone, index) => {
        const delayMs = zone.enableDelayMs ?? index * 220;
        const p = awakened ? v3Progress(context, "floor_clock_awakened", { durationMs: 920, delayMs }) : 0;
        return (
          <RingSegment
            key={zone.id}
            x={zone.x}
            y={zone.y - 5}
            width={zone.width}
            height={(zone.height ?? 16) + 10}
            progress={p}
            color={index === 2 ? palette.glow : palette.accent}
            scale={scale}
            delayIndex={index}
          />
        );
      })}

      {awakened && (
        <>
          <View style={{ position: "absolute", left: 292 * scale, top: 250 * scale, width: 376 * scale, height: 212 * scale, borderRadius: 106 * scale, borderWidth: 2 * scale, borderColor: `rgba(254,243,199,${0.16 + 0.34 * floorProgress})`, transform: [{ scaleY: 0.42 }] }} />
          <View style={{ position: "absolute", left: 250 * scale, top: 224 * scale, width: 460 * scale, height: 260 * scale, borderRadius: 130 * scale, borderWidth: 2 * scale, borderColor: `rgba(245,158,11,${0.08 + 0.28 * floorProgress})`, transform: [{ scaleY: 0.38 }] }} />
        </>
      )}

      <View style={{ position: "absolute", left: 0, top: 0, width: 960 * scale, height: 540 * scale, borderTopWidth: 20 * scale, borderColor: "rgba(3,7,18,0.45)" }} />
    </View>
  );
};

const effectWrapper = (context: DreamEffectRenderContext) => [
  context.helpers.rect(context.effect.y, context.effect.x, context.effect.width, context.effect.height, context.scale),
  { position: "absolute" as const, overflow: "hidden" as const },
];

export const dreamRendererExtension: DreamRendererExtension = {
  id: "clock-hall-rotating-hands-v3-motion-law-lab",
  gameId: "clock-hall-rotating-hands-v3-motion-law-lab",
  needsContinuousClock: true,
  objectSprites: {
    cafeteria_clock_system: CafeteriaClockSystem,
    v3_empty_hotspot: () => undefined,
  },
  effectTypes: {
    second_hand_sweep_blur: (context) => {
      const color = context.effect.color ?? context.palette.accent;
      const secondary = context.effect.secondaryColor ?? context.palette.glow;
      const angle = v3RotationAngle({ now: context.now }, 760, 360, -18);
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Hand key={i} cx={150} cy={78} length={112} angle={angle - i * 11} color={i === 0 ? color : secondary} thickness={2.2} scale={context.scale} opacity={0.38 - i * 0.055} />
          ))}
        </View>
      );
    },
    minute_hand_tick_snap: (context) => {
      const color = context.effect.color ?? "#93c5fd";
      const secondary = context.effect.secondaryColor ?? context.palette.mid;
      const loop = v3Loop({ now: context.now }, 920);
      const step = Math.floor(loop * 12);
      const snap = (loop * 12) % 1;
      const angle = 44 - step * 30 - (snap > 0.82 ? (snap - 0.82) * 36 : 0);
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          <Hand cx={150} cy={78} length={76} angle={angle} color={color} thickness={5} scale={context.scale} opacity={0.72} />
          <Hand cx={150} cy={78} length={76} angle={angle + 30} color={secondary} thickness={3} scale={context.scale} opacity={0.24} />
        </View>
      );
    },
    ring_draw_trace: (context) => {
      const color = context.effect.color ?? context.palette.glow;
      const secondary = context.effect.secondaryColor ?? context.palette.accent;
      const p = v3Progress(context, "floor_clock_awakened", { durationMs: context.effect.durationMs ?? 1800 });
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: i * 82 * context.scale,
                top: (8 + i * 2) * context.scale,
                width: (76 + i * 24) * context.scale * v3EaseOut(Math.max(0, p - i * 0.16)),
                height: (18 - i * 2) * context.scale,
                borderTopWidth: 2 * context.scale,
                borderBottomWidth: 2 * context.scale,
                borderColor: i === 1 ? secondary : color,
                borderRadius: 12 * context.scale,
                opacity: 0.25 + p * 0.55,
              }}
            />
          ))}
        </View>
      );
    },
    door_glass_clock_rotation: (context) => {
      const color = context.effect.color ?? "#bfdbfe";
      const secondary = context.effect.secondaryColor ?? context.palette.glow;
      const angle = v3RotationAngle({ now: context.now }, 1600, 360, 0);
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          <View style={{ position: "absolute", left: 6 * context.scale, top: 18 * context.scale, width: 60 * context.scale, height: 60 * context.scale, borderRadius: 30 * context.scale, borderWidth: 2 * context.scale, borderColor: color, transform: [{ rotate: `${angle}deg` }] }}>
            <Hand cx={30} cy={30} length={24} angle={angle + 20} color={secondary} thickness={2} scale={context.scale} />
            <Hand cx={30} cy={30} length={17} angle={angle - 100} color={color} thickness={2} scale={context.scale} />
          </View>
        </View>
      );
    },
    door_handle_clock_sweep: (context) => {
      const color = context.effect.color ?? context.palette.accent;
      const secondary = context.effect.secondaryColor ?? context.palette.shadow;
      const p = v3Progress(context, "door_clock_opened", { durationMs: context.effect.durationMs ?? 1250 });
      const angle = 90 + 360 * v3EaseInOut(Math.min(1, p));
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          <View style={{ position: "absolute", left: 38 * context.scale, top: 33 * context.scale, width: 12 * context.scale, height: 12 * context.scale, borderRadius: 6 * context.scale, backgroundColor: secondary, borderWidth: 2 * context.scale, borderColor: color }} />
          <Hand cx={44} cy={39} length={34} angle={angle} color={color} thickness={5} scale={context.scale} />
          <View style={{ position: "absolute", left: 8 * context.scale, top: 3 * context.scale, width: 72 * context.scale, height: 72 * context.scale, borderRadius: 36 * context.scale, borderWidth: 1.5 * context.scale, borderColor: color, opacity: 0.18 + 0.34 * p }} />
        </View>
      );
    },
    door_shadow_gap: (context) => {
      const color = context.effect.color ?? context.palette.shadow;
      const secondary = context.effect.secondaryColor ?? context.palette.mid;
      const p = v3Progress(context, "door_clock_opened", { durationMs: context.effect.durationMs ?? 900, delayMs: 520 });
      return (
        <View pointerEvents="none" style={effectWrapper(context)}>
          <View style={{ position: "absolute", left: 0, top: 0, width: context.effect.width * context.scale, height: context.effect.height * context.scale, backgroundColor: color, opacity: 0.18 + 0.76 * v3EaseOut(p) }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: 6 * context.scale, height: context.effect.height * context.scale, backgroundColor: secondary, opacity: 0.5 * p }} />
        </View>
      );
    },
  },
  getActionLabel: (object) => {
    if (object.id === "floor-clock-rim-hotspot") return "Wake the floor clock";
    if (object.id === "ring-route-door-focus-hotspot") return "Follow the rings to the door";
    if (object.id === "door-handle-pivot-hotspot") return "Rotate the handle like a hand";
    return undefined;
  },
};
