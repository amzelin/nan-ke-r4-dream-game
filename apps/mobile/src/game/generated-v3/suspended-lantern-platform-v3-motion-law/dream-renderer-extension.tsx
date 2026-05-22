import React from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3PendulumAngle,
  v3Phase,
  v3PointOnRotatedSegment,
  v3Progress,
  v3Yoyo
} from "../../pixel-dream-v3-motion";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visibleWhenFlag?: string;
  debugLabel?: string;
};

type WalkableZone = {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  visibleWhenFlag?: string;
  enableDelayMs?: number;
  debugLabel?: string;
};

const px = (value: number, scale: number) => value * scale;

const getAnchors = (context: DreamObjectRenderContext): Anchor[] =>
  (((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[]);

const getWalkableZones = (context: DreamObjectRenderContext): WalkableZone[] =>
  ((context.level.walkableZones ?? []) as WalkableZone[]);

const hasFlag = (context: { activeFlags: Record<string, number> }, flag: string): boolean =>
  typeof context.activeFlags[flag] === "number";

function SegmentLine({
  x1,
  y1,
  x2,
  y2,
  color,
  opacity,
  thickness,
  scale
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  opacity?: number;
  thickness?: number;
  scale: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
  return (
    <View
      style={{
        position: "absolute",
        left: px((x1 + x2) / 2 - (thickness ?? 1) / 2, scale),
        top: px((y1 + y2) / 2 - length / 2, scale),
        width: px(thickness ?? 1, scale),
        height: px(length, scale),
        backgroundColor: color,
        opacity: opacity ?? 1,
        transform: [{ rotate: `${angle}deg` }]
      }}
    />
  );
}

function PlatformSlabs({ scale }: { scale: number }) {
  const slabs = [
    { x: 32, y: 424, width: 382, height: 64 },
    { x: 810, y: 424, width: 128, height: 64 }
  ];

  return (
    <>
      {slabs.map((slab, slabIndex) => (
        <View
          key={`platform-${slabIndex}`}
          style={{
            position: "absolute",
            left: px(slab.x, scale),
            top: px(slab.y, scale),
            width: px(slab.width, scale),
            height: px(slab.height, scale),
            backgroundColor: "#202637",
            borderTopWidth: px(3, scale),
            borderTopColor: "#626a80",
            borderBottomWidth: px(4, scale),
            borderBottomColor: "#070911"
          }}
        >
          {Array.from({ length: Math.ceil(slab.width / 32) }).map((_, i) => (
            <View
              key={`slab-line-${i}`}
              style={{
                position: "absolute",
                left: px(i * 32, scale),
                top: 0,
                width: px(1, scale),
                height: px(64, scale),
                backgroundColor: "#101522",
                opacity: 0.75
              }}
            />
          ))}
          <View
            style={{
              position: "absolute",
              left: 0,
              top: px(17, scale),
              width: px(slab.width, scale),
              height: px(1, scale),
              backgroundColor: "#343b50",
              opacity: 0.75
            }}
          />
        </View>
      ))}
      <View
        style={{
          position: "absolute",
          left: px(24, scale),
          top: px(438, scale),
          width: px(898, scale),
          height: px(28, scale),
          backgroundColor: "#090b12",
          borderTopWidth: px(2, scale),
          borderTopColor: "#4d5366",
          opacity: 0.96
        }}
      />
    </>
  );
}

function WaterAndWind({ context }: { context: DreamObjectRenderContext }) {
  const scale = context.scale;
  const loop = v3Loop({ now: context.now }, 2600);
  return (
    <>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: px(452, scale),
          width: px(960, scale),
          height: px(88, scale),
          backgroundColor: "#02040a"
        }}
      />
      {Array.from({ length: 18 }).map((_, i) => {
        const x = 18 + i * 54;
        const y = 468 + ((i * 9 + loop * 40) % 34);
        return (
          <View
            key={`water-sheen-${i}`}
            style={{
              position: "absolute",
              left: px(x, scale),
              top: px(y, scale),
              width: px(26 + (i % 4) * 12, scale),
              height: px(1, scale),
              backgroundColor: i % 3 === 0 ? "#193154" : "#0b1b31",
              opacity: 0.25 + 0.18 * v3Yoyo((loop + i * 0.07) % 1)
            }}
          />
        );
      })}
      {Array.from({ length: 26 }).map((_, i) => {
        const local = (loop + i * 0.061) % 1;
        const rise = v3EaseOut(local);
        return (
          <View
            key={`rising-water-wind-${i}`}
            style={{
              position: "absolute",
              left: px(34 + ((i * 37) % 890), scale),
              top: px(452 - rise * 74, scale),
              width: px(1, scale),
              height: px(20 + (i % 5) * 7, scale),
              backgroundColor: "#1a2944",
              opacity: 0.1 + 0.28 * (1 - rise)
            }}
          />
        );
      })}
    </>
  );
}

function Canopy({ scale }: { scale: number }) {
  return (
    <>
      <View
        style={{
          position: "absolute",
          left: px(48, scale),
          top: px(58, scale),
          width: px(852, scale),
          height: px(22, scale),
          backgroundColor: "#20283b",
          borderTopWidth: px(3, scale),
          borderTopColor: "#4b5369",
          borderBottomWidth: px(3, scale),
          borderBottomColor: "#080a12"
        }}
      />
      <View
        style={{
          position: "absolute",
          left: px(62, scale),
          top: px(80, scale),
          width: px(820, scale),
          height: px(26, scale),
          backgroundColor: "#121927",
          borderBottomWidth: px(4, scale),
          borderBottomColor: "#05070d"
        }}
      />
      {[74, 250, 426, 602, 778].map((x) => (
        <View
          key={`canopy-rib-${x}`}
          style={{
            position: "absolute",
            left: px(x, scale),
            top: px(54, scale),
            width: px(8, scale),
            height: px(94, scale),
            backgroundColor: "#111827",
            opacity: 0.9
          }}
        />
      ))}
      <View
        style={{
          position: "absolute",
          left: px(48, scale),
          top: px(96, scale),
          width: px(852, scale),
          height: px(10, scale),
          backgroundColor: "#05070d",
          opacity: 0.98
        }}
      />
    </>
  );
}

function Lantern({
  context,
  pivotX,
  pivotY,
  length,
  bodyWidth,
  bodyHeight,
  index,
  final
}: {
  context: DreamObjectRenderContext;
  pivotX: number;
  pivotY: number;
  length: number;
  bodyWidth: number;
  bodyHeight: number;
  index: number;
  final?: boolean;
}) {
  const scale = context.scale;
  const readProgress = hasFlag(context, "nearest_lantern_read")
    ? v3Progress(context, "nearest_lantern_read", { durationMs: 1150, delayMs: index * 190 })
    : 0;
  const swingStrength = 0.16 + 0.84 * v3EaseInOut(readProgress);
  const angle =
    v3PendulumAngle({ now: context.now }, 2850 + index * 95, final ? 10 : 13, index * 260) *
    swingStrength;
  const top = v3PointOnRotatedSegment(pivotX, pivotY, length, angle, 90);
  const glowPulse = 0.5 + 0.5 * v3Yoyo(v3Loop({ now: context.now }, 2100 + index * 110, index * 160));
  const revealRoom = final
    ? Math.max(
        v3Progress(context, "end_lantern_reached", { durationMs: 900 }),
        v3Progress(context, "waiting_room_revealed", { durationMs: 900 })
      )
    : 0;
  const roomFull = final ? v3Progress(context, "waiting_room_revealed", { durationMs: 1000 }) : 0;
  const chairAngle =
    final && roomFull > 0
      ? v3PendulumAngle({ now: context.now }, 2850 + index * 95, 7, index * 260)
      : 0;
  const stairInside = index === 0 && (hasFlag(context, "nearest_lantern_read") || hasFlag(context, "shadow_steps_cast"));
  const stairSharp = Math.max(
    v3Phase(context, "nearest_lantern_read", 350, 1250),
    v3Progress(context, "shadow_steps_cast", { durationMs: 650 })
  );

  return (
    <>
      <SegmentLine
        x1={pivotX}
        y1={pivotY}
        x2={top.x}
        y2={top.y}
        color="#8d91a1"
        opacity={0.72}
        thickness={1}
        scale={scale}
      />
      <View
        style={{
          position: "absolute",
          left: px(top.x - bodyWidth / 2, scale),
          top: px(top.y, scale),
          width: px(bodyWidth, scale),
          height: px(bodyHeight, scale),
          borderRadius: px(bodyWidth / 2, scale),
          overflow: "hidden",
          backgroundColor: final
            ? `rgba(255, 217, 138, ${0.28 + 0.18 * glowPulse * (1 - revealRoom)})`
            : `rgba(255, 217, 138, ${0.34 + 0.28 * glowPulse})`,
          borderWidth: px(2, scale),
          borderColor: final && revealRoom > 0.2 ? "#c99b58" : "#8f693b",
          transform: [{ rotate: `${angle * 0.32}deg` }]
        }}
      >
        <View
          style={{
            position: "absolute",
            left: px(5, scale),
            top: px(9, scale),
            width: px(bodyWidth - 10, scale),
            height: px(1, scale),
            backgroundColor: "#5c4128",
            opacity: 0.65
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(4, scale),
            top: px(bodyHeight - 12, scale),
            width: px(bodyWidth - 8, scale),
            height: px(2, scale),
            backgroundColor: "#5c4128",
            opacity: 0.75
          }}
        />
        {[0.28, 0.5, 0.72].map((f) => (
          <View
            key={`paper-rib-${f}`}
            style={{
              position: "absolute",
              left: px(bodyWidth * f, scale),
              top: px(5, scale),
              width: px(1, scale),
              height: px(bodyHeight - 10, scale),
              backgroundColor: "#6a4b2e",
              opacity: 0.38
            }}
          />
        ))}
        {stairInside ? (
          <View
            style={{
              position: "absolute",
              left: px(15, scale),
              top: px(31, scale),
              opacity: 0.18 + 0.78 * stairSharp
            }}
          >
            {[0, 1, 2, 3].map((step) => (
              <View
                key={`inner-stair-${step}`}
                style={{
                  position: "absolute",
                  left: px(step * 8, scale),
                  top: px(22 - step * 6, scale),
                  width: px(18, scale),
                  height: px(4, scale),
                  backgroundColor: "#02040a"
                }}
              />
            ))}
          </View>
        ) : null}
        {final ? (
          <View
            style={{
              position: "absolute",
              left: px(9, scale),
              top: px(28, scale),
              width: px(bodyWidth - 18, scale),
              height: px(bodyHeight - 44, scale),
              backgroundColor: "#151625",
              borderWidth: px(1, scale),
              borderColor: "#e0b76b",
              opacity: revealRoom
            }}
          >
            <View
              style={{
                position: "absolute",
                left: px(3, scale),
                top: px(8, scale),
                width: px(bodyWidth - 24, scale),
                height: px(1, scale),
                backgroundColor: "#453b34"
              }}
            />
            <View
              style={{
                position: "absolute",
                left: px(0, scale),
                top: px(bodyHeight - 65, scale),
                width: px(bodyWidth - 18, scale),
                height: px(14, scale),
                backgroundColor: "#27202a",
                borderTopWidth: px(1, scale),
                borderTopColor: "#b58a55"
              }}
            />
            <View
              style={{
                position: "absolute",
                left: px(22, scale),
                top: px(50, scale),
                width: px(18, scale),
                height: px(24, scale),
                transform: [{ rotate: `${chairAngle}deg` }]
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: px(2, scale),
                  top: 0,
                  width: px(14, scale),
                  height: px(14, scale),
                  borderWidth: px(1, scale),
                  borderColor: "#f2d18a",
                  backgroundColor: "#322638"
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: px(13, scale),
                  width: px(18, scale),
                  height: px(5, scale),
                  backgroundColor: "#f2d18a"
                }}
              />
              {[2, 14].map((x) => (
                <View
                  key={`chair-leg-${x}`}
                  style={{
                    position: "absolute",
                    left: px(x, scale),
                    top: px(17, scale),
                    width: px(2, scale),
                    height: px(9, scale),
                    backgroundColor: "#caa56b"
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}
      </View>
      <View
        style={{
          position: "absolute",
          left: px(top.x - bodyWidth / 2 + 8, scale),
          top: px(top.y + bodyHeight - 2, scale),
          width: px(bodyWidth - 16, scale),
          height: px(6, scale),
          borderRadius: px(6, scale),
          backgroundColor: "#1b1420",
          opacity: 0.85,
          transform: [{ rotate: `${angle * 0.32}deg` }]
        }}
      />
    </>
  );
}

function ShadowTreads({ context }: { context: DreamObjectRenderContext }) {
  const scale = context.scale;
  const zones = getWalkableZones(context).filter((zone) => zone.visibleWhenFlag === "shadow_steps_cast");
  const cast = v3Progress(context, "shadow_steps_cast", { durationMs: 1350 });
  const preCast = v3Progress(context, "nearest_lantern_read", { durationMs: 1600, delayMs: 340 });
  if (cast <= 0 && preCast <= 0) {
    return null;
  }

  return (
    <>
      {cast > 0 && cast < 1 ? (
        <View
          style={{
            position: "absolute",
            left: px(240, scale),
            top: px(254, scale),
            width: px(210 + cast * 350, scale),
            height: px(14, scale),
            backgroundColor: "#03050c",
            opacity: 0.16 * (1 - cast),
            transform: [{ rotate: `${18 - cast * 31}deg` }]
          }}
        />
      ) : null}
      {zones.map((zone, i) => {
        const local = Math.max(0, Math.min(1, (cast - i * 0.095) / 0.42));
        const eased = v3EaseOut(local);
        const h = zone.height ?? 14;
        const tremble = v3PendulumAngle({ now: context.now }, 2850, 1.2, i * 120);
        return (
          <View
            key={zone.id}
            style={{
              position: "absolute",
              left: px(zone.x, scale),
              top: px(zone.y - (1 - eased) * 32, scale),
              width: px(zone.width, scale),
              height: px(h, scale),
              backgroundColor: "#02040a",
              borderTopWidth: px(1, scale),
              borderTopColor: "#2f3548",
              borderBottomWidth: px(2, scale),
              borderBottomColor: "#000000",
              opacity: cast > 0 ? 0.2 + 0.8 * eased : 0.14 * preCast,
              transform: [{ skewX: "-10deg" }, { rotate: `${tremble * 0.08}deg` }]
            }}
          >
            <View
              style={{
                position: "absolute",
                left: px(4, scale),
                top: px(2, scale),
                width: px(zone.width - 8, scale),
                height: px(1, scale),
                backgroundColor: "#3b4052",
                opacity: 0.55
              }}
            />
          </View>
        );
      })}
    </>
  );
}

function DebugAnchors({ context }: { context: DreamObjectRenderContext }) {
  const anchors = getAnchors(context);
  if (!hasFlag(context, "debug_geometry_anchors")) {
    return null;
  }
  return (
    <>
      {anchors.map((anchor) => (
        <View
          key={`debug-${anchor.id}`}
          style={{
            position: "absolute",
            left: px(anchor.x, context.scale),
            top: px(anchor.y, context.scale),
            width: px(anchor.width, context.scale),
            height: px(anchor.height, context.scale),
            borderWidth: px(1, context.scale),
            borderColor: anchor.visibleWhenFlag ? "#d9b46a" : "#68a7ff",
            opacity: 0.45
          }}
        />
      ))}
    </>
  );
}

function SuspendedLanternStationSystem(context: DreamObjectRenderContext) {
  const { object, palette, scale } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const lanterns = [
    { pivotX: 228, pivotY: 104, length: 78, width: 52, height: 82 },
    { pivotX: 330, pivotY: 100, length: 86, width: 48, height: 74 },
    { pivotX: 436, pivotY: 102, length: 82, width: 50, height: 78 },
    { pivotX: 542, pivotY: 100, length: 90, width: 47, height: 72 },
    { pivotX: 648, pivotY: 103, length: 84, width: 48, height: 76 },
    { pivotX: 748, pivotY: 101, length: 86, width: 48, height: 74 }
  ];

  return (
    <View style={[rect, { position: "absolute", overflow: "hidden", backgroundColor: palette.skyTop }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: px(960, scale),
          height: px(540, scale),
          backgroundColor: palette.skyBottom
        }}
      />
      {Array.from({ length: 38 }).map((_, i) => (
        <View
          key={`star-${i}`}
          style={{
            position: "absolute",
            left: px((i * 73 + 41) % 930, scale),
            top: px(20 + ((i * 31) % 180), scale),
            width: px(i % 5 === 0 ? 2 : 1, scale),
            height: px(i % 5 === 0 ? 2 : 1, scale),
            backgroundColor: "#dfe6ff",
            opacity: 0.18 + (i % 4) * 0.08
          }}
        />
      ))}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: px(242, scale),
          width: px(960, scale),
          height: px(86, scale),
          backgroundColor: "#101728",
          opacity: 0.62
        }}
      />
      <View
        style={{
          position: "absolute",
          left: px(170, scale),
          top: px(70, scale),
          width: px(520, scale),
          height: px(52, scale),
          borderRadius: px(28, scale),
          backgroundColor: "#1a2340",
          opacity: 0.34
        }}
      />
      <WaterAndWind context={context} />
      <PlatformSlabs scale={scale} />
      <Canopy scale={scale} />
      {lanterns.map((lantern, i) => (
        <Lantern
          key={`lantern-${i}`}
          context={context}
          pivotX={lantern.pivotX}
          pivotY={lantern.pivotY}
          length={lantern.length}
          bodyWidth={lantern.width}
          bodyHeight={lantern.height}
          index={i}
        />
      ))}
      <Lantern
        context={context}
        pivotX={823}
        pivotY={104}
        length={86}
        bodyWidth={72}
        bodyHeight={128}
        index={6}
        final
      />
      <ShadowTreads context={context} />
      <View
        style={{
          position: "absolute",
          left: px(88, scale),
          top: px(384, scale),
          width: px(20, scale),
          height: px(40, scale),
          opacity: 0.7
        }}
      >
        <View
          style={{
            position: "absolute",
            left: px(6, scale),
            top: 0,
            width: px(10, scale),
            height: px(10, scale),
            borderRadius: px(5, scale),
            backgroundColor: "#05070d",
            borderWidth: px(1, scale),
            borderColor: "#6b7185"
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(8, scale),
            top: px(10, scale),
            width: px(6, scale),
            height: px(20, scale),
            backgroundColor: "#05070d"
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(2, scale),
            top: px(30, scale),
            width: px(18, scale),
            height: px(3, scale),
            backgroundColor: "#05070d"
          }}
        />
      </View>
      <DebugAnchors context={context} />
    </View>
  );
}

function EmptyHotspot() {
  return undefined;
}

function UnderwaterWindRise(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.accent;
  const count = (effect as { count?: number }).count ?? 28;
  const loop = v3Loop({ now: context.now }, (effect as { durationMs?: number }).durationMs ?? 2600);
  return (
    <View pointerEvents="none" style={[rect, { position: "absolute", overflow: "hidden" }]}>
      {Array.from({ length: count }).map((_, i) => {
        const p = (loop + i / count) % 1;
        return (
          <View
            key={`underwater-wind-${i}`}
            style={{
              position: "absolute",
              left: px((i * 41) % Math.max(1, effect.width), scale),
              top: px(effect.height - v3EaseOut(p) * effect.height, scale),
              width: px(1, scale),
              height: px(18 + (i % 6) * 7, scale),
              backgroundColor: color,
              opacity: 0.08 + 0.32 * (1 - p)
            }}
          />
        );
      })}
    </View>
  );
}

function PaperLanternGlowPulse(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.glow;
  const count = (effect as { count?: number }).count ?? 7;
  const loop = v3Loop({ now: context.now }, (effect as { durationMs?: number }).durationMs ?? 4200);
  return (
    <View pointerEvents="none" style={[rect, { position: "absolute" }]}>
      {Array.from({ length: count }).map((_, i) => {
        const pulse = 0.35 + 0.65 * v3Yoyo((loop + i * 0.11) % 1);
        return (
          <View
            key={`lantern-glow-pulse-${i}`}
            style={{
              position: "absolute",
              left: px(24 + i * 100 - pulse * 9, scale),
              top: px(44 + (i % 2) * 4 - pulse * 7, scale),
              width: px(62 + pulse * 18, scale),
              height: px(78 + pulse * 24, scale),
              borderRadius: px(42, scale),
              backgroundColor: color,
              opacity: 0.05 + pulse * 0.12
            }}
          />
        );
      })}
    </View>
  );
}

function ShadowProjectionRibbon(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.shadow;
  const duration = (effect as { durationMs?: number }).durationMs ?? 1900;
  const p = v3Progress(context, "shadow_steps_cast", { durationMs: duration });
  if (p <= 0 || p >= 1) {
    return undefined;
  }
  return (
    <View pointerEvents="none" style={[rect, { position: "absolute", overflow: "hidden" }]}>
      {Array.from({ length: 5 }).map((_, i) => (
        <View
          key={`shadow-ribbon-${i}`}
          style={{
            position: "absolute",
            left: px(10 + i * 74, scale),
            top: px(18 + i * 14 + p * 76, scale),
            width: px(250 + p * 120 - i * 18, scale),
            height: px(4 + i, scale),
            backgroundColor: color,
            opacity: (0.22 - i * 0.026) * (1 - p),
            transform: [{ rotate: `${14 - p * 28}deg` }, { skewX: "-16deg" }]
          }}
        />
      ))}
    </View>
  );
}

function ChairSwaySync(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.accent;
  const secondaryColor = effect.secondaryColor ?? context.palette.shadow;
  const reveal = v3Progress(context, "waiting_room_revealed", { durationMs: 900 });
  const angle = v3PendulumAngle({ now: context.now }, 3450, 6, 1560);
  return (
    <View pointerEvents="none" style={[rect, { position: "absolute", opacity: reveal }]}>
      <View
        style={{
          position: "absolute",
          left: px(6, scale),
          top: px(4, scale),
          width: px(effect.width - 12, scale),
          height: px(effect.height - 8, scale),
          borderRadius: px(10, scale),
          borderWidth: px(1, scale),
          borderColor: color,
          backgroundColor: secondaryColor,
          opacity: 0.18
        }}
      />
      <View
        style={{
          position: "absolute",
          left: px(25, scale),
          top: px(31, scale),
          width: px(22, scale),
          height: px(34, scale),
          transform: [{ rotate: `${angle}deg` }]
        }}
      >
        <View
          style={{
            position: "absolute",
            left: px(4, scale),
            top: 0,
            width: px(14, scale),
            height: px(15, scale),
            borderWidth: px(1, scale),
            borderColor: color
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(1, scale),
            top: px(15, scale),
            width: px(20, scale),
            height: px(5, scale),
            backgroundColor: color
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(4, scale),
            top: px(20, scale),
            width: px(2, scale),
            height: px(12, scale),
            backgroundColor: color
          }}
        />
        <View
          style={{
            position: "absolute",
            left: px(16, scale),
            top: px(20, scale),
            width: px(2, scale),
            height: px(12, scale),
            backgroundColor: color
          }}
        />
      </View>
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "suspended-lantern-platform-v3-motion-law-lab",
  gameId: "suspended-lantern-platform-v3-motion-law-lab",
  needsContinuousClock: true,
  objectSprites: {
    suspended_lantern_station_system: SuspendedLanternStationSystem,
    v3_empty_hotspot: EmptyHotspot
  },
  effectTypes: {
    underwater_wind_rise: UnderwaterWindRise,
    paper_lantern_glow_pulse: PaperLanternGlowPulse,
    shadow_projection_ribbon: ShadowProjectionRibbon,
    chair_sway_sync: ChairSwaySync
  },
  getActionLabel: (object) => {
    if (object.id === "nearest-lantern-rhythm-marker") {
      return "Follow the swing";
    }
    if (object.id === "nearest-lantern-high-point-wait") {
      return "Wait for the shadow";
    }
    if (object.id === "last-shadow-tread-contact") {
      return "Stand on last tread";
    }
    if (object.id === "final-lantern-interior-hotspot") {
      return "Face the tiny room";
    }
    return undefined;
  }
};
