import React from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3OrbitPoint,
  v3Oscillate,
  v3Phase,
  v3Progress,
} from "../../pixel-dream-v3-motion";
import { V3OccludingFrame } from "../../pixel-dream-v3-primitives";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  endY?: number;
  visibleWhenFlag?: string;
};

type WalkableZone = {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  oneWay?: boolean;
  enableDelayMs?: number;
  visibleWhenFlag?: string;
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const getAnchors = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
): Anchor[] =>
  (((level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[]);

const getWalkableZones = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
): WalkableZone[] =>
  ((level.walkableZones ?? []) as WalkableZone[]);

const colorWithAlpha = (hex: string, alphaHex: string) =>
  `${hex}${alphaHex}`.replace("##", "#");

const drawSegmentLocal = ({
  x1,
  y1,
  x2,
  y2,
  thickness,
  color,
  gloss,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
  color: string;
  gloss?: string;
}) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <View
      style={{
        position: "absolute",
        left: x1,
        top: y1 - thickness / 2,
        width: length,
        height: thickness,
        transform: [{ rotate: `${angleDeg}deg` }],
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: length,
          height: thickness,
          backgroundColor: color,
          borderRadius: thickness / 2,
          borderWidth: 1,
          borderColor: colorWithAlpha("#8f7b58", "88"),
        }}
      />
      {gloss ? (
        <View
          style={{
            position: "absolute",
            left: 6,
            top: 1,
            width: Math.max(0, length - 12),
            height: Math.max(1, thickness * 0.28),
            backgroundColor: gloss,
            borderRadius: thickness / 4,
            opacity: 0.7,
          }}
        />
      ) : null}
    </View>
  );
};

const BowlWindowSystem = (context: DreamObjectRenderContext) => {
  const { object, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, context.scale);
  const anchors = getAnchors(context.level);
  const zones = getWalkableZones(context.level);

  const localX = (worldX: number) => worldX - object.x;
  const localY = (worldY: number) => worldY - object.y;

  const anchorById = (id: string) => anchors.find((anchor) => anchor.id === id);
  const bowl = anchorById("bowl-subject");
  const soup = anchorById("soup-surface");
  const windowFrame = anchorById("serving-window-frame");
  const rimStart = anchorById("bowl-rim-start");
  const windowLedge = anchorById("window-ledge");

  if (!bowl || !soup || !windowFrame || !rimStart || !windowLedge) {
    return undefined;
  }

  const bowlApproachedAt = activeFlags.bowl_approached ?? 0;
  const bridgeGrown = !!activeFlags.bridge_grown;
  const windowReached = !!activeFlags.window_reached;
  const spoonKnocked = !!activeFlags.spoon_knocked;

  const overallGrowth = bridgeGrown
    ? 1
    : v3Progress({ activeFlags, now }, "bowl_approached", { durationMs: 1700, delayMs: 260 });

  const sheenPhase = bowlApproachedAt
    ? 1 - v3Phase({ activeFlags, now }, "bowl_approached", 900, 1700)
    : 0;

  const bridgeSway = bridgeGrown ? v3Oscillate({ now }, 2200, 5, 180) : 0;
  const soupLoop = v3Loop({ now }, 3200);

  const bridgeZones = zones.filter(
    (zone) => zone.id.startsWith("noodle-walk-") && typeof zone.endY === "number",
  );

  const bridgeSegments = bridgeZones.map((zone) => {
    const progress = bridgeGrown
      ? 1
      : v3Progress(
          { activeFlags, now },
          "bowl_approached",
          { durationMs: 700, delayMs: zone.enableDelayMs ?? 0 },
        );
    const x1 = localX(zone.x);
    const y1 = localY(zone.y);
    const x2 = localX(zone.x + zone.width);
    const y2 = localY(zone.endY ?? zone.y);
    const currentX2 = x1 + (x2 - x1) * progress;
    const currentY2 = y1 + (y2 - y1) * progress;
    return { zone, progress, x1, y1, x2: currentX2, y2: currentY2, fullX2: x2, fullY2: y2 };
  });

  const ticketDrift = v3Oscillate({ now }, 3600, 4, 120);
  const scallionFloat = v3Oscillate({ now }, 2400, 2, 500);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: rect.width,
          height: rect.height,
          backgroundColor: palette.far,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: rect.width,
          height: 126 * context.scale,
          backgroundColor: colorWithAlpha(palette.glow, "18"),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 64 * context.scale,
          width: rect.width,
          height: 10 * context.scale,
          backgroundColor: colorWithAlpha(palette.shadow, "66"),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 24 * context.scale,
          top: 110 * context.scale,
          width: 170 * context.scale,
          height: 170 * context.scale,
        }}
      >
        {[0, 1, 2].map((i) => (
          <View
            key={`left-table-${i}`}
            style={{
              position: "absolute",
              left: (8 + i * 12) * context.scale,
              top: (48 - i * 18) * context.scale,
              width: 112 * context.scale,
              height: 10 * context.scale,
              backgroundColor: palette.mid,
              borderRadius: 4 * context.scale,
              opacity: 0.9 - i * 0.12,
            }}
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <View
            key={`left-chair-${i}`}
            style={{
              position: "absolute",
              left: (18 + i * 24) * context.scale,
              top: (66 - (i % 2) * 10) * context.scale,
              width: 10 * context.scale,
              height: 56 * context.scale,
              backgroundColor: palette.shadow,
              opacity: 0.74,
            }}
          />
        ))}
      </View>

      <View
        style={{
          position: "absolute",
          right: 40 * context.scale,
          top: 116 * context.scale,
          width: 190 * context.scale,
          height: 170 * context.scale,
        }}
      >
        {[0, 1, 2].map((i) => (
          <View
            key={`right-table-${i}`}
            style={{
              position: "absolute",
              right: (12 + i * 12) * context.scale,
              top: (44 - i * 16) * context.scale,
              width: 118 * context.scale,
              height: 10 * context.scale,
              backgroundColor: palette.mid,
              borderRadius: 4 * context.scale,
              opacity: 0.88 - i * 0.12,
            }}
          />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={`right-chair-${i}`}
            style={{
              position: "absolute",
              right: (18 + i * 22) * context.scale,
              top: (68 - (i % 2) * 8) * context.scale,
              width: 10 * context.scale,
              height: 60 * context.scale,
              backgroundColor: palette.shadow,
              opacity: 0.76,
            }}
          />
        ))}
      </View>

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 320 * context.scale,
          width: rect.width,
          height: 72 * context.scale,
          backgroundColor: palette.tileMid,
        }}
      />
      {Array.from({ length: 18 }).map((_, i) => (
        <View
          key={`tile-line-v-${i}`}
          style={{
            position: "absolute",
            left: (i * 54) * context.scale,
            top: 320 * context.scale,
            width: 2 * context.scale,
            height: 72 * context.scale,
            backgroundColor: colorWithAlpha(palette.tileDark, "46"),
          }}
        />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={`tile-line-h-${i}`}
          style={{
            position: "absolute",
            left: 0,
            top: (320 + i * 18) * context.scale,
            width: rect.width,
            height: 2 * context.scale,
            backgroundColor: colorWithAlpha(palette.tileLight, "44"),
          }}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: localX(windowFrame.x) * context.scale,
          top: localY(windowFrame.y) * context.scale,
          width: windowFrame.width * context.scale,
          height: windowFrame.height * context.scale,
          backgroundColor: "#3f4658",
          borderWidth: 8 * context.scale,
          borderColor: "#7f7362",
          borderBottomWidth: 14 * context.scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 10 * context.scale,
            top: 10 * context.scale,
            width: (windowFrame.width - 20) * context.scale,
            height: (windowFrame.height - 26) * context.scale,
            backgroundColor: "#1c1f29",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: windowFrame.width * context.scale,
            height: 10 * context.scale,
            backgroundColor: colorWithAlpha(palette.glow, "28"),
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: localX(windowLedge.x) * context.scale,
          top: localY(windowLedge.y) * context.scale,
          width: windowLedge.width * context.scale,
          height: windowLedge.height * context.scale,
          backgroundColor: "#8b7b64",
          borderRadius: 3 * context.scale,
          opacity: bridgeGrown || overallGrowth > 0.88 ? 1 : 0.25,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localX(bowl.x) * context.scale,
          top: localY(bowl.y) * context.scale,
          width: bowl.width * context.scale,
          height: bowl.height * context.scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 22 * context.scale,
            width: bowl.width * context.scale,
            height: (bowl.height - 18) * context.scale,
            backgroundColor: "#f0eee7",
            borderRadius: 100 * context.scale,
            borderWidth: 4 * context.scale,
            borderColor: "#b6b3af",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 18 * context.scale,
            top: 4 * context.scale,
            width: (bowl.width - 36) * context.scale,
            height: 48 * context.scale,
            backgroundColor: "#fbfaf6",
            borderRadius: 48 * context.scale,
            borderWidth: 4 * context.scale,
            borderColor: "#d7d3cd",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 38 * context.scale,
            top: 24 * context.scale,
            width: (soup.width + 4) * context.scale,
            height: (soup.height + 2) * context.scale,
            backgroundColor: "#cab078",
            borderRadius: 24 * context.scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 44 * context.scale,
            top: 28 * context.scale,
            width: (soup.width - 8) * context.scale,
            height: (soup.height - 8) * context.scale,
            backgroundColor: "#d8be86",
            borderRadius: 20 * context.scale,
          }}
        />

        {Array.from({ length: 4 }).map((_, i) => {
          const angle = i * 90 + soupLoop * 360;
          const point = v3OrbitPoint(120, 44, 56, 10, angle);
          return (
            <View
              key={`soup-scallion-${i}`}
              style={{
                position: "absolute",
                left: point.x * context.scale,
                top: (point.y + (i % 2 === 0 ? scallionFloat : -scallionFloat)) * context.scale,
                width: 12 * context.scale,
                height: 5 * context.scale,
                backgroundColor: palette.accent,
                borderRadius: 3 * context.scale,
                transform: [{ rotate: `${20 - i * 12}deg` }],
              }}
            />
          );
        })}

        {[0, 1].map((i) => (
          <View
            key={`ticket-${i}`}
            style={{
              position: "absolute",
              left: (78 + i * 30 + (i === 0 ? ticketDrift : -ticketDrift)) * context.scale,
              top: (38 + i * 4) * context.scale,
              width: 18 * context.scale,
              height: 10 * context.scale,
              backgroundColor: "#f7e9ba",
              borderRadius: 2 * context.scale,
              transform: [{ rotate: `${i === 0 ? -12 : 9}deg` }],
              borderWidth: 1 * context.scale,
              borderColor: "#c6b27a",
            }}
          />
        ))}

        {sheenPhase > 0 ? (
          <View
            style={{
              position: "absolute",
              left: 36 * context.scale,
              top: 22 * context.scale,
              width: 170 * context.scale,
              height: 36 * context.scale,
              borderRadius: 20 * context.scale,
              borderWidth: 3 * context.scale,
              borderColor: colorWithAlpha(palette.glow, "88"),
              opacity: 0.25 + 0.4 * sheenPhase,
              transform: [{ rotate: `${v3Loop({ now }, 1800) * 360}deg` }],
            }}
          />
        ) : null}
      </View>

      {drawSegmentLocal({
        x1: localX(rimStart.x) * context.scale,
        y1: localY(rimStart.y) * context.scale,
        x2: localX(rimStart.x + rimStart.width) * context.scale,
        y2: localY(rimStart.y + 1) * context.scale,
        thickness: 10 * context.scale,
        color: "#e7dbc0",
        gloss: colorWithAlpha("#fff8e4", "cc"),
      })}

      {bridgeSegments.map((segment, index) => {
        if (segment.progress <= 0.02) {
          return null;
        }
        const swayOffset =
          bridgeGrown && index > 0 && index < bridgeSegments.length
            ? bridgeSway * (0.3 + index * 0.14) * context.scale
            : 0;
        return (
          <React.Fragment key={segment.zone.id}>
            {drawSegmentLocal({
              x1: segment.x1 * context.scale,
              y1: segment.y1 * context.scale,
              x2: segment.x2 * context.scale,
              y2: (segment.y2 + swayOffset / context.scale) * context.scale,
              thickness: 9 * context.scale,
              color: "#eadfc7",
              gloss: colorWithAlpha("#fff8eb", "cc"),
            })}
            {drawSegmentLocal({
              x1: (segment.x1 + 2) * context.scale,
              y1: (segment.y1 + 3) * context.scale,
              x2: (segment.x2 + 2) * context.scale,
              y2: (segment.y2 + 3 + swayOffset / context.scale) * context.scale,
              thickness: 5 * context.scale,
              color: "#d7c29f",
              gloss: colorWithAlpha("#f7e6c1", "aa"),
            })}
          </React.Fragment>
        );
      })}

      {(bridgeGrown || overallGrowth > 0.25) && (
        <View
          style={{
            position: "absolute",
            left: 300 * context.scale,
            top: 372 * context.scale,
            width: 180 * context.scale,
            height: 72 * context.scale,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 12 * context.scale,
              width: 180 * context.scale,
              height: 60 * context.scale,
              backgroundColor: "#eeece5",
              borderTopLeftRadius: 22 * context.scale,
              borderTopRightRadius: 22 * context.scale,
              borderBottomLeftRadius: 76 * context.scale,
              borderBottomRightRadius: 76 * context.scale,
              borderTopWidth: 3 * context.scale,
              borderTopColor: "#c9c4bc",
            }}
          />
        </View>
      )}

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 310 * context.scale,
          width: rect.width,
          height: 10 * context.scale,
          backgroundColor: colorWithAlpha(palette.shadow, "20"),
        }}
      />

      {(windowReached || spoonKnocked) && (
        <View
          style={{
            position: "absolute",
            left: 720 * context.scale,
            top: 206 * context.scale,
            width: 54 * context.scale,
            height: 6 * context.scale,
            backgroundColor: colorWithAlpha(palette.glow, spoonKnocked ? "66" : "33"),
            borderRadius: 4 * context.scale,
          }}
        />
      )}
    </View>
  );
};

const WindowSpoonSprite = (context: DreamObjectRenderContext) => {
  const { object, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, context.scale);
  const isAfterimage = object.id === "window-spoon-afterimage";
  const frame = { x: 0, y: 0, width: object.width, height: object.height };

  const knockA = v3Phase({ activeFlags, now }, "window_reached", 80, 240);
  const knockB = v3Phase({ activeFlags, now }, "window_reached", 360, 540);
  const knockC = v3Phase({ activeFlags, now }, "window_reached", 660, 860);
  const knockPulse = Math.max(knockA, knockB, knockC);
  const settle = v3Phase({ activeFlags, now }, "window_reached", 860, 1200);

  const spoonOffsetX = isAfterimage ? 8 : 18 + (1 - settle) * 12 - knockPulse * 10;
  const spoonOffsetY = isAfterimage ? 14 : 22 - knockPulse * 8;
  const spoonAngle = isAfterimage ? -18 : -8 - knockPulse * 24 + settle * 12;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <V3OccludingFrame
        frame={frame}
        scale={context.scale}
      >
        <View
          style={{
            position: "absolute",
            left: 8 * context.scale,
            top: 8 * context.scale,
            width: (rect.width / context.scale - 16) * context.scale,
            height: (rect.height / context.scale - 16) * context.scale,
            backgroundColor: "#161920",
          }}
        />

        <View
          style={{
            position: "absolute",
            left: spoonOffsetX * context.scale,
            top: spoonOffsetY * context.scale,
            width: 56 * context.scale,
            height: 14 * context.scale,
            transform: [{ rotate: `${spoonAngle}deg` }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 5 * context.scale,
              width: 40 * context.scale,
              height: 4 * context.scale,
              backgroundColor: isAfterimage
                ? colorWithAlpha(palette.glow, "88")
                : "#c8cbd1",
              borderRadius: 3 * context.scale,
              opacity: isAfterimage ? 0.7 : 1,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 34 * context.scale,
              top: 0,
              width: 22 * context.scale,
              height: 14 * context.scale,
              backgroundColor: isAfterimage ? "transparent" : "#dbdee4",
              borderRadius: 10 * context.scale,
              borderWidth: isAfterimage ? 2 * context.scale : 1 * context.scale,
              borderColor: isAfterimage
                ? colorWithAlpha(palette.glow, "99")
                : "#babdc4",
              opacity: isAfterimage ? 0.65 : 1,
            }}
          />
        </View>

        {!isAfterimage && knockPulse > 0.02 ? (
          <View
            style={{
              position: "absolute",
              left: 4 * context.scale,
              top: 26 * context.scale,
              width: (16 + knockPulse * 24) * context.scale,
              height: 3 * context.scale,
              backgroundColor: colorWithAlpha(palette.glow, "bb"),
              borderRadius: 2 * context.scale,
              opacity: 0.3 + knockPulse * 0.7,
            }}
          />
        ) : null}
      </V3OccludingFrame>
    </View>
  );
};

const SoupOilSheenEffect = (context: DreamEffectRenderContext) => {
  const loop = v3Loop({ now: context.now }, 1800);
  const strength = 1 - v3Phase({ activeFlags: context.activeFlags, now: context.now }, "bowl_approached", 900, 1800);
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? "#ffffff";

  return (
    <View
      style={{
        position: "absolute",
        left: context.effect.x * context.scale,
        top: context.effect.y * context.scale,
        width: context.effect.width * context.scale,
        height: context.effect.height * context.scale,
        opacity: 0.2 + 0.55 * strength,
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const point = v3OrbitPoint(
          context.effect.width / 2,
          context.effect.height / 2,
          58 - i * 6,
          13 - i,
          loop * 360 + i * 52,
        );
        return (
          <View
            key={`sheen-${i}`}
            style={{
              position: "absolute",
              left: (point.x - 10) * context.scale,
              top: (point.y - 2) * context.scale,
              width: 20 * context.scale,
              height: 4 * context.scale,
              backgroundColor: i % 2 === 0 ? color : secondary,
              borderRadius: 3 * context.scale,
              transform: [{ rotate: `${loop * 360 + i * 32}deg` }],
            }}
          />
        );
      })}
    </View>
  );
};

const NoodleWetSwayEffect = (context: DreamEffectRenderContext) => {
  const effect = context.effect;
  const gloss = effect.secondaryColor ?? context.palette.glow;
  const line = effect.color ?? "#efe5c7";
  const swing = v3Oscillate({ now: context.now }, 2200, 6, 90);

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * context.scale,
        top: effect.y * context.scale,
        width: effect.width * context.scale,
        height: effect.height * context.scale,
        opacity: 0.7,
      }}
    >
      {[0, 1, 2].map((i) => {
        const y = 116 - i * 8 + swing * (0.18 + i * 0.08);
        return (
          <React.Fragment key={`wet-line-${i}`}>
            {drawSegmentLocal({
              x1: (18 + i * 4) * context.scale,
              y1: y * context.scale,
              x2: (effect.width - 20 + i * 2) * context.scale,
              y2: (22 + i * 2 + swing * (0.42 + i * 0.08)) * context.scale,
              thickness: (3 + i) * context.scale,
              color: colorWithAlpha(line, "88"),
              gloss: colorWithAlpha(gloss, "aa"),
            })}
          </React.Fragment>
        );
      })}
    </View>
  );
};

const ScallionSlideLightsEffect = (context: DreamEffectRenderContext) => {
  const effect = context.effect;
  const count = effect.count ?? 8;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * context.scale,
        top: effect.y * context.scale,
        width: effect.width * context.scale,
        height: effect.height * context.scale,
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const t = (v3Loop({ now: context.now }, 2400, i * 220) + i * 0.07) % 1;
        const x = 14 + t * (effect.width - 34);
        const y = 10 + (1 - t) * (effect.height - 36) + Math.sin((t + i * 0.12) * Math.PI * 2) * 5;
        return (
          <View
            key={`scallion-slide-${i}`}
            style={{
              position: "absolute",
              left: x * context.scale,
              top: y * context.scale,
              width: (8 + (i % 2)) * context.scale,
              height: 4 * context.scale,
              backgroundColor: i % 3 === 0 ? secondary : color,
              borderRadius: 3 * context.scale,
              opacity: 0.55 + 0.35 * v3EaseInOut(1 - Math.abs(0.5 - t) * 2),
              transform: [{ rotate: "-18deg" }],
            }}
          />
        );
      })}
    </View>
  );
};

const SpoonKnockEchoEffect = (context: DreamEffectRenderContext) => {
  const effect = context.effect;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#ffffff";
  const phases = [
    v3Phase({ activeFlags: context.activeFlags, now: context.now }, "window_reached", 80, 240),
    v3Phase({ activeFlags: context.activeFlags, now: context.now }, "window_reached", 360, 540),
    v3Phase({ activeFlags: context.activeFlags, now: context.now }, "window_reached", 660, 860),
  ];

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * context.scale,
        top: effect.y * context.scale,
        width: effect.width * context.scale,
        height: effect.height * context.scale,
      }}
    >
      {phases.map((phase, i) => {
        if (phase <= 0.01) {
          return null;
        }
        const width = 26 + phase * 78;
        const height = 10 + phase * 26;
        return (
          <View
            key={`knock-echo-${i}`}
            style={{
              position: "absolute",
              left: (26 + i * 6) * context.scale,
              top: (56 - i * 4) * context.scale,
              width: width * context.scale,
              height: height * context.scale,
              borderRadius: 40 * context.scale,
              borderWidth: 2 * context.scale,
              borderColor: i % 2 === 0 ? color : secondary,
              opacity: 0.9 - phase * 0.7,
            }}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r1-soup-bridge-canteen-lab",
  gameId: "r3r1-soup-bridge-canteen-lab",
  needsContinuousClock: true,
  objectSprites: {
    canteen_bowl_window_system: (context) => <BowlWindowSystem {...context} />,
    window_spoon: (context) => <WindowSpoonSprite {...context} />,
  },
  effectTypes: {
    soup_oil_sheen: (context) => <SoupOilSheenEffect {...context} />,
    noodle_wet_sway: (context) => <NoodleWetSwayEffect {...context} />,
    scallion_slide_lights: (context) => <ScallionSlideLightsEffect {...context} />,
    spoon_knock_echo: (context) => <SpoonKnockEchoEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "bowl-rim-trigger") {
      return "靠近碗沿";
    }
    if (object.id === "window-arrival-trigger") {
      return "走到窗口前";
    }
    if (object.id === "window-knock-trigger") {
      return "听勺子敲三下";
    }
    return undefined;
  },
};
