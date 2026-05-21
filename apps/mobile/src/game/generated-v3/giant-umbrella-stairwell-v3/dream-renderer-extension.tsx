import React from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const WINDOW_FRAMES = [
  { id: "lower", x: 278, y: 264, width: 112, height: 112 },
  { id: "middle", x: 466, y: 150, width: 112, height: 112 },
  { id: "top", x: 650, y: 56, width: 124, height: 124 },
] as const;

const absRect = (x: number, y: number, width: number, height: number, scale: number) => ({
  position: "absolute" as const,
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
});

const scaled = (value: number, scale: number) => value * scale;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

type V3ReadableGeometryAnchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const normalizeGeometryAnchors = (context: DreamObjectRenderContext) =>
  ((context.level as { geometryAnchors?: V3ReadableGeometryAnchor[] }).geometryAnchors ?? []);

const findAnchor = (
  context: DreamObjectRenderContext,
  id: string,
): { x: number; y: number; width: number; height: number } | undefined =>
  normalizeGeometryAnchors(context).find((anchor) => anchor.id === id);

const normalizeWalkableZones = (context: DreamObjectRenderContext) =>
  (context.level.walkableZones ?? []) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height?: number;
    endY?: number;
    enableDelayMs?: number;
    visibleWhenFlag?: string;
    oneWay?: boolean;
    anchorId?: string;
  }>;

const StairwellWindow = ({
  scale,
  x,
  y,
  width,
  height,
  palette,
  now,
  activeFlags,
  isTop,
}: {
  scale: number;
  x: number;
  y: number;
  width: number;
  height: number;
  palette: DreamObjectRenderContext["palette"];
  now: number;
  activeFlags: Record<string, number>;
  isTop?: boolean;
}) => {
  const loop = v3Loop({ now }, 2400, isTop ? 380 : x);
  const ribShift = loop * (width * 1.25);
  const rainStill = activeFlags.rain_stilled ? v3Progress({ activeFlags, now }, "rain_stilled", { durationMs: 1400 }) : 0;
  const topReached = activeFlags.top_window_reached
    ? v3Progress({ activeFlags, now }, "top_window_reached", { durationMs: 1800 })
    : 0;
  const foldProgress = isTop ? clamp01(Math.max(topReached, rainStill)) : 0;
  const birdHold = v3EaseInOut(foldProgress);
  const umbrellaOpacity = isTop ? 1 - birdHold * 0.92 : 1;

  return (
    <View
      style={[
        absRect(x, y, width, height, scale),
        {
          overflow: "hidden",
          backgroundColor: "#96a0aa",
          borderWidth: scaled(8, scale),
          borderColor: "#4d4a48",
          shadowColor: "#000000",
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: scaled(width, scale),
          height: scaled(height, scale),
          backgroundColor: palette.skyBottom,
          opacity: 0.65,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(-20 + ribShift - width * 0.35, scale),
          top: scaled(-8, scale),
          width: scaled(width * 1.55, scale),
          height: scaled(height * 1.24, scale),
          borderTopLeftRadius: scaled(width * 0.95, scale),
          borderTopRightRadius: scaled(width * 0.95, scale),
          borderBottomLeftRadius: scaled(width * 0.34, scale),
          borderBottomRightRadius: scaled(width * 0.34, scale),
          backgroundColor: "#11141a",
          opacity: umbrellaOpacity,
          transform: [{ rotate: isTop ? `${mix(-6, 8, loop)}deg` : `${mix(-4, 5, loop)}deg` }],
        }}
      />
      {[0.12, 0.28, 0.46, 0.65, 0.84].map((fraction, index) => (
        <View
          key={`rib-${index}`}
          style={{
            position: "absolute",
            left: scaled(-36 + ribShift + width * fraction, scale),
            top: scaled(-16, scale),
            width: scaled(10, scale),
            height: scaled(height + 36, scale),
            backgroundColor: "#232a33",
            opacity: 0.78 * umbrellaOpacity,
            transform: [{ rotate: `${mix(8, -10, fraction)}deg` }],
          }}
        />
      ))}
      <View
        style={{
          position: "absolute",
          left: scaled(width * 0.12, scale),
          top: scaled(height * 0.08, scale),
          width: scaled(width * 0.76, scale),
          height: scaled(height * 0.76, scale),
          borderWidth: scaled(1.5, scale),
          borderColor: "rgba(220,230,240,0.18)",
        }}
      />
      {isTop ? (
        <>
          <View
            style={{
              position: "absolute",
              left: scaled(mix(width * 0.55, width * 0.44, birdHold), scale),
              top: scaled(mix(height * 0.12, height * 0.34, birdHold), scale),
              width: scaled(mix(width * 0.18, width * 0.22, birdHold), scale),
              height: scaled(mix(height * 0.58, height * 0.2, birdHold), scale),
              backgroundColor: "#090b10",
              opacity: birdHold,
              borderRadius: scaled(18, scale),
              transform: [{ rotate: `${mix(-18, 10, birdHold)}deg` }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: scaled(mix(width * 0.25, width * 0.18, birdHold), scale),
              top: scaled(mix(height * 0.16, height * 0.33, birdHold), scale),
              width: scaled(mix(width * 0.5, width * 0.36, birdHold), scale),
              height: scaled(mix(height * 0.26, height * 0.12, birdHold), scale),
              backgroundColor: "#0b0d12",
              opacity: birdHold,
              borderTopLeftRadius: scaled(60, scale),
              borderBottomLeftRadius: scaled(18, scale),
              borderTopRightRadius: scaled(12, scale),
              borderBottomRightRadius: scaled(40, scale),
              transform: [{ rotate: `${mix(0, -24, birdHold)}deg` }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: scaled(mix(width * 0.44, width * 0.48, birdHold), scale),
              top: scaled(mix(height * 0.18, height * 0.36, birdHold), scale),
              width: scaled(mix(width * 0.4, width * 0.3, birdHold), scale),
              height: scaled(mix(height * 0.3, height * 0.1, birdHold), scale),
              backgroundColor: "#0b0d12",
              opacity: birdHold,
              borderTopLeftRadius: scaled(18, scale),
              borderBottomLeftRadius: scaled(40, scale),
              borderTopRightRadius: scaled(60, scale),
              borderBottomRightRadius: scaled(18, scale),
              transform: [{ rotate: `${mix(0, 26, birdHold)}deg` }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: scaled(width * 0.63, scale),
              top: scaled(height * 0.43, scale),
              width: scaled(width * 0.12, scale),
              height: scaled(height * 0.03, scale),
              backgroundColor: "#0b0d12",
              opacity: birdHold,
              transform: [{ rotate: "14deg" }],
            }}
          />
        </>
      ) : null}
      <View
        style={{
          position: "absolute",
          left: scaled(6, scale),
          top: scaled(6, scale),
          width: scaled(width - 12, scale),
          height: scaled(height - 12, scale),
          borderWidth: scaled(3, scale),
          borderColor: "rgba(20,24,30,0.38)",
        }}
      />
    </View>
  );
};

const renderStairwellVerticalSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, now, activeFlags, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const railTouched = activeFlags.rail_touched ? v3Progress({ activeFlags, now }, "rail_touched", { durationMs: 2400 }) : 0;
  const railEase = v3EaseInOut(railTouched);
  const topReached = activeFlags.top_window_reached
    ? v3Progress({ activeFlags, now }, "top_window_reached", { durationMs: 1700 })
    : 0;
  const rainStill = activeFlags.rain_stilled ? v3Progress({ activeFlags, now }, "rain_stilled", { durationMs: 1400 }) : 0;
  const dampHead = 452 - 298 * railEase;
  const zones = normalizeWalkableZones(context);
  const shadowZones = zones.filter((zone) => zone.id.startsWith("shadow-step-"));
  const topWindowAnchor = findAnchor(context, "top_window");

  return (
    <View
      style={[
        rect,
        {
          position: "absolute",
          overflow: "hidden",
          backgroundColor: "#2a2e36",
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: scaled(960, scale),
          height: scaled(540, scale),
          backgroundColor: palette.far,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(28, scale),
          top: scaled(18, scale),
          width: scaled(880, scale),
          height: scaled(492, scale),
          backgroundColor: "#5e5752",
          borderLeftWidth: scaled(22, scale),
          borderRightWidth: scaled(18, scale),
          borderTopWidth: scaled(16, scale),
          borderBottomWidth: scaled(14, scale),
          borderColor: "#3b3533",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(46, scale),
          top: scaled(28, scale),
          width: scaled(844, scale),
          height: scaled(474, scale),
          backgroundColor: "#756861",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(94, scale),
          top: scaled(54, scale),
          width: scaled(706, scale),
          height: scaled(410, scale),
          backgroundColor: "#6f625d",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(128, scale),
          top: scaled(38, scale),
          width: scaled(28, scale),
          height: scaled(438, scale),
          backgroundColor: "#504a46",
          opacity: 0.46,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(416, scale),
          top: scaled(24, scale),
          width: scaled(24, scale),
          height: scaled(468, scale),
          backgroundColor: "#4f4945",
          opacity: 0.38,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(738, scale),
          top: scaled(42, scale),
          width: scaled(22, scale),
          height: scaled(430, scale),
          backgroundColor: "#4f4945",
          opacity: 0.33,
        }}
      />

      {WINDOW_FRAMES.map((windowFrame) => (
        <StairwellWindow
          key={windowFrame.id}
          scale={scale}
          x={windowFrame.x}
          y={windowFrame.y}
          width={windowFrame.width}
          height={windowFrame.height}
          palette={palette}
          now={now}
          activeFlags={activeFlags}
          isTop={windowFrame.id === "top"}
        />
      ))}

      {[
        { x: 60, y: 450, width: 250, height: 28 },
        { x: 318, y: 336, width: 190, height: 24 },
        { x: 568, y: 150, width: 236, height: 28, opacity: 0.5 + railEase * 0.5 },
      ].map((landing, index) => (
        <View
          key={`landing-${index}`}
          style={{
            position: "absolute",
            left: scaled(landing.x, scale),
            top: scaled(landing.y, scale),
            width: scaled(landing.width, scale),
            height: scaled(landing.height, scale),
            backgroundColor: palette.tileMid,
            borderTopWidth: scaled(5, scale),
            borderColor: "#9d8b80",
            opacity: landing.opacity ?? 1,
          }}
        >
          {Array.from({ length: Math.floor(landing.width / 24) }).map((_, tileIndex) => (
            <View
              key={`tile-${tileIndex}`}
              style={{
                position: "absolute",
                left: scaled(tileIndex * 24, scale),
                top: 0,
                width: scaled(22, scale),
                height: scaled(landing.height, scale),
                borderRightWidth: scaled(1, scale),
                borderRightColor: "rgba(22,24,28,0.22)",
              }}
            />
          ))}
        </View>
      ))}

      {[
        { x: 242, y: 350, width: 94, height: 18, rotate: -26 },
        { x: 492, y: 228, width: 94, height: 18, rotate: -26 },
      ].map((flight, index) => (
        <View
          key={`flight-${index}`}
          style={{
            position: "absolute",
            left: scaled(flight.x, scale),
            top: scaled(flight.y, scale),
            width: scaled(flight.width, scale),
            height: scaled(flight.height, scale),
            backgroundColor: "#61564f",
            transform: [{ rotate: `${flight.rotate}deg` }],
            borderTopWidth: scaled(4, scale),
            borderTopColor: "#99877c",
          }}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: scaled(184, scale),
          top: scaled(360, scale),
          width: scaled(12, scale),
          height: scaled(82, scale),
          backgroundColor: "#7e4c3c",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(240, scale),
          top: scaled(352, scale),
          width: scaled(12, scale),
          height: scaled(66, scale),
          backgroundColor: "#7e4c3c",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(176, scale),
          top: scaled(382, scale),
          width: scaled(96, scale),
          height: scaled(8, scale),
          backgroundColor: "#8a4d39",
          transform: [{ rotate: "-22deg" }],
        }}
      />

      <View
        style={{
          position: "absolute",
          left: scaled(162, scale),
          top: scaled(138, scale),
          width: scaled(10, scale),
          height: scaled(312, scale),
          backgroundColor: "#565d67",
          opacity: 0.36 + railEase * 0.18,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(214, scale),
          top: scaled(130, scale),
          width: scaled(10, scale),
          height: scaled(324, scale),
          backgroundColor: "#606874",
          opacity: 0.28 + railEase * 0.22,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(270, scale),
          top: scaled(150, scale),
          width: scaled(8, scale),
          height: scaled(300, scale),
          backgroundColor: "#68717a",
          opacity: 0.24 + railEase * 0.18,
        }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const head = dampHead - i * 36;
        return (
          <View
            key={`damp-bead-${i}`}
            style={{
              position: "absolute",
              left: scaled(163 + (i % 2) * 53, scale),
              top: scaled(clamp01((460 - head) / 460) * head + (1 - clamp01((460 - head) / 460)) * 452, scale),
              width: scaled(10 - (i % 3), scale),
              height: scaled(14 + (i % 2) * 6, scale),
              backgroundColor: "#b8c5cf",
              opacity: railTouched > 0 ? 0.18 + railEase * 0.34 : 0.12,
              borderRadius: scaled(8, scale),
            }}
          />
        );
      })}

      <View
        style={{
          position: "absolute",
          left: scaled(154, scale),
          top: scaled(dampHead, scale),
          width: scaled(130, scale),
          height: scaled(8, scale),
          backgroundColor: "#c6d3dd",
          opacity: railEase * 0.42,
        }}
      />

      {shadowZones.map((zone, index) => {
        const zoneHeight = zone.height ?? 10;
        const stepProgress = clamp01((railTouched * shadowZones.length - index * 0.92) / 1.2);
        const eased = v3EaseInOut(stepProgress);
        return (
          <View
            key={zone.id}
            style={{
              position: "absolute",
              left: scaled(zone.x, scale),
              top: scaled(mix(zone.y + 22, zone.y, eased), scale),
              width: scaled(zone.width, scale),
              height: scaled(zoneHeight, scale),
              backgroundColor: "#0c0f14",
              opacity: 0.12 + eased * 0.86,
              borderTopWidth: scaled(2, scale),
              borderTopColor: "rgba(70,78,91,0.6)",
              shadowColor: "#000000",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: scaled(zoneHeight, scale),
                width: scaled(zone.width * 0.92, scale),
                height: scaled(4 + index * 0.18, scale),
                backgroundColor: "#181d24",
                opacity: 0.36 * eased,
              }}
            />
          </View>
        );
      })}

      {shadowZones.length > 0 ? (
        <View
          style={{
            position: "absolute",
            left: scaled(244, scale),
            top: scaled(178, scale),
            width: scaled(360, scale),
            height: scaled(270, scale),
            opacity: 0.18 + railEase * 0.42,
          }}
        >
          {shadowZones.map((zone) => (
            <View
              key={`back-shadow-${zone.id}`}
              style={{
                position: "absolute",
                left: scaled(zone.x - 246, scale),
                top: scaled(zone.y - 166, scale),
                width: scaled(zone.width + 18, scale),
                height: scaled((zone.height ?? 10) + 12, scale),
                backgroundColor: "#0b0e13",
                opacity: 0.42 * railEase,
                transform: [{ skewX: "-18deg" }],
              }}
            />
          ))}
        </View>
      ) : null}

      {topWindowAnchor ? (
        <View
          style={{
            position: "absolute",
            left: scaled(topWindowAnchor.x - 24, scale),
            top: scaled(topWindowAnchor.y - 10, scale),
            width: scaled(topWindowAnchor.width + 56, scale),
            height: scaled(topWindowAnchor.height + 34, scale),
            borderColor: "rgba(240,244,248,0.22)",
            borderWidth: scaled(1.5, scale),
            opacity: 0.18 + 0.3 * topReached + 0.32 * rainStill,
          }}
        />
      ) : null}

      {rainStill > 0 ? (
        <>
          {WINDOW_FRAMES.map((frame, frameIndex) =>
            Array.from({ length: frameIndex === 2 ? 7 : 5 }).map((_, dropIndex) => {
              const localX = 12 + ((dropIndex * 17 + frameIndex * 7) % (frame.width - 22));
              const localY = 10 + ((dropIndex * 21 + frameIndex * 11) % (frame.height - 26));
              return (
                <View
                  key={`held-drop-${frame.id}-${dropIndex}`}
                  style={{
                    position: "absolute",
                    left: scaled(frame.x + localX, scale),
                    top: scaled(frame.y + localY, scale),
                    width: scaled(dropIndex % 2 === 0 ? 4 : 5, scale),
                    height: scaled(dropIndex % 3 === 0 ? 8 : 6, scale),
                    backgroundColor: "#dce8f2",
                    opacity: 0.12 + 0.72 * rainStill,
                    borderRadius: scaled(5, scale),
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: scaled(2, scale),
                      height: scaled(2, scale),
                      backgroundColor: "#ffffff",
                      opacity: 0.7,
                      borderRadius: scaled(2, scale),
                    }}
                  />
                </View>
              );
            }),
          )}
        </>
      ) : null}
    </View>
  );
};

const renderRainSheetOutside = (context: DreamEffectRenderContext) => {
  const { effect, palette, scale, activeFlags, now } = context;
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.far;
  const rainStill = activeFlags.rain_stilled ? v3Progress({ activeFlags, now }, "rain_stilled", { durationMs: 1400 }) : 0;
  const loopA = v3Loop({ now }, 800);
  const loopB = v3Loop({ now }, 1000, 240);
  const count = Math.max(24, effect.count ?? 64);

  return (
    <View
      pointerEvents="none"
      style={[
        absRect(effect.x, effect.y, effect.width, effect.height, scale),
        {
          opacity: 1 - rainStill * 0.94,
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: scaled(effect.width, scale),
          height: scaled(effect.height, scale),
          backgroundColor: secondary,
          opacity: 0.14,
        }}
      />
      {Array.from({ length: count }).map((_, index) => {
        const lane = index % 24;
        const row = Math.floor(index / 24);
        const x = lane * (effect.width / 24) + ((row * 9) % 14);
        const phase = index % 2 === 0 ? loopA : loopB;
        const y = ((row * 36 + phase * 48 + lane * 7) % (effect.height + 20)) - 20;
        return (
          <View
            key={`rain-${index}`}
            style={{
              position: "absolute",
              left: scaled(x, scale),
              top: scaled(y, scale),
              width: scaled(2, scale),
              height: scaled(18 + (index % 3) * 6, scale),
              backgroundColor: color,
              opacity: 0.34 + ((index % 5) / 10),
              transform: [{ rotate: "12deg" }],
            }}
          />
        );
      })}
    </View>
  );
};

const renderWallDampClimb = (context: DreamEffectRenderContext) => {
  const { effect, palette, scale, activeFlags, now } = context;
  const color = effect.color ?? palette.mid;
  const secondary = effect.secondaryColor ?? palette.glow;
  const progress = v3Progress({ activeFlags, now }, "rail_touched", { durationMs: effect.durationMs ?? 2200 });
  const head = mix(effect.height - 16, 8, v3EaseInOut(progress));
  const shimmer = v3Yoyo(v3Loop({ now }, 1200));

  return (
    <View pointerEvents="none" style={absRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {[0.08, 0.34, 0.67].map((fraction, index) => {
        const lineHeight = effect.height * clamp01(progress * 1.16 - index * 0.08);
        return (
          <View
            key={`wet-line-${index}`}
            style={{
              position: "absolute",
              left: scaled(effect.width * fraction, scale),
              top: scaled(effect.height - lineHeight, scale),
              width: scaled(index === 1 ? 10 : 7, scale),
              height: scaled(lineHeight, scale),
              backgroundColor: color,
              opacity: 0.22 + 0.36 * progress,
            }}
          />
        );
      })}
      {Array.from({ length: 10 }).map((_, index) => {
        const beadProgress = clamp01(progress * 1.15 - index * 0.06);
        const y = mix(effect.height - 12, head - (index % 3) * 12, beadProgress);
        return (
          <View
            key={`wet-bead-${index}`}
            style={{
              position: "absolute",
              left: scaled(12 + ((index * 19) % (effect.width - 24)), scale),
              top: scaled(y, scale),
              width: scaled(index % 2 === 0 ? 8 : 6, scale),
              height: scaled(index % 2 === 0 ? 12 : 9, scale),
              backgroundColor: secondary,
              opacity: 0.18 + 0.46 * beadProgress,
              borderRadius: scaled(8, scale),
              transform: [{ scaleY: 0.9 + shimmer * 0.18 }],
            }}
          />
        );
      })}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: scaled(head, scale),
          width: scaled(effect.width, scale),
          height: scaled(10, scale),
          backgroundColor: secondary,
          opacity: 0.12 + 0.32 * progress,
        }}
      />
    </View>
  );
};

const renderShadowStepEdge = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const color = effect.color ?? palette.shadow;
  const secondary = effect.secondaryColor ?? palette.mid;
  const progress = v3Progress({ activeFlags, now }, "rail_touched", { durationMs: effect.durationMs ?? 2400 });

  return (
    <View pointerEvents="none" style={absRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {Array.from({ length: 9 }).map((_, index) => {
        const stepProgress = clamp01((progress * 9 - index * 0.82) / 1.25);
        const eased = v3EaseInOut(stepProgress);
        const x = 8 + index * 36;
        const y = 254 - index * 30;
        return (
          <View key={`edge-${index}`}>
            <View
              style={{
                position: "absolute",
                left: scaled(x, scale),
                top: scaled(y, scale),
                width: scaled(54, scale),
                height: scaled(3, scale),
                backgroundColor: secondary,
                opacity: 0.1 + 0.65 * eased,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: scaled(x + 2, scale),
                top: scaled(y + 3, scale),
                width: scaled(50, scale),
                height: scaled(8, scale),
                backgroundColor: color,
                opacity: 0.1 + 0.7 * eased,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderUmbrellaFoldAndBird = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const color = effect.color ?? palette.shadow;
  const secondary = effect.secondaryColor ?? palette.mid;
  const phase = v3Progress({ activeFlags, now }, "top_window_reached", { durationMs: effect.durationMs ?? 1800 });
  const foldA = v3Phase({ activeFlags, now }, "top_window_reached", 0, 700);
  const foldB = v3Phase({ activeFlags, now }, "top_window_reached", 700, 1800);
  const wingEase = v3EaseInOut(foldB);

  return (
    <View
      pointerEvents="none"
      style={[
        absRect(effect.x, effect.y, effect.width, effect.height, scale),
        {
          overflow: "hidden",
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: scaled(mix(-20, 42, phase), scale),
          top: scaled(mix(-6, 30, phase), scale),
          width: scaled(mix(154, 44, v3EaseInOut(foldA)), scale),
          height: scaled(mix(122, 34, v3EaseInOut(foldA)), scale),
          backgroundColor: color,
          opacity: 0.5 + 0.4 * (1 - wingEase),
          borderTopLeftRadius: scaled(90, scale),
          borderTopRightRadius: scaled(90, scale),
          borderBottomLeftRadius: scaled(44, scale),
          borderBottomRightRadius: scaled(44, scale),
          transform: [{ rotate: `${mix(-5, -18, phase)}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(mix(36, 26, wingEase), scale),
          top: scaled(mix(28, 46, wingEase), scale),
          width: scaled(mix(68, 54, wingEase), scale),
          height: scaled(mix(18, 11, wingEase), scale),
          backgroundColor: color,
          opacity: wingEase,
          borderTopLeftRadius: scaled(30, scale),
          borderBottomLeftRadius: scaled(12, scale),
          borderTopRightRadius: scaled(8, scale),
          borderBottomRightRadius: scaled(24, scale),
          transform: [{ rotate: `${mix(0, -24, wingEase)}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(mix(54, 58, wingEase), scale),
          top: scaled(mix(34, 50, wingEase), scale),
          width: scaled(mix(64, 46, wingEase), scale),
          height: scaled(mix(20, 11, wingEase), scale),
          backgroundColor: color,
          opacity: wingEase,
          borderTopLeftRadius: scaled(8, scale),
          borderBottomLeftRadius: scaled(24, scale),
          borderTopRightRadius: scaled(30, scale),
          borderBottomRightRadius: scaled(12, scale),
          transform: [{ rotate: `${mix(0, 26, wingEase)}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(mix(76, 64, wingEase), scale),
          top: scaled(mix(28, 46, wingEase), scale),
          width: scaled(mix(18, 20, wingEase), scale),
          height: scaled(mix(48, 22, wingEase), scale),
          backgroundColor: secondary,
          opacity: 0.18 + 0.42 * phase,
          borderRadius: scaled(20, scale),
        }}
      />
    </View>
  );
};

const renderFrozenDropletGlint = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const hold = v3Progress({ activeFlags, now }, "rain_stilled", { durationMs: 1200 });
  const pulse = v3Yoyo(v3Loop({ now }, 2600));
  const count = Math.max(10, effect.count ?? 22);

  return (
    <View
      pointerEvents="none"
      style={[
        absRect(effect.x, effect.y, effect.width, effect.height, scale),
        {
          opacity: hold,
        },
      ]}
    >
      {Array.from({ length: count }).map((_, index) => {
        const x = 8 + ((index * 31) % Math.max(20, effect.width - 16));
        const y = 8 + ((index * 47) % Math.max(24, effect.height - 16));
        const twinkle = index % 3 === 0 ? pulse : 1 - pulse * 0.5;
        return (
          <View
            key={`glint-${index}`}
            style={{
              position: "absolute",
              left: scaled(x, scale),
              top: scaled(y, scale),
              width: scaled(4 + (index % 2), scale),
              height: scaled(4 + (index % 2), scale),
              backgroundColor: color,
              opacity: 0.18 + 0.52 * twinkle,
              borderRadius: scaled(4, scale),
            }}
          >
            <View
              style={{
                position: "absolute",
                left: scaled(-2, scale),
                top: scaled(1, scale),
                width: scaled(8, scale),
                height: scaled(1, scale),
                backgroundColor: secondary,
                opacity: 0.34,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: scaled(1, scale),
                top: scaled(-2, scale),
                width: scaled(1, scale),
                height: scaled(8, scale),
                backgroundColor: secondary,
                opacity: 0.34,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderUmbrellaBirdWindowSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const seen = activeFlags.window_space_seen
    ? v3Progress({ activeFlags, now }, "window_space_seen", { durationMs: 1400 })
    : 0;
  const pulse = v3Yoyo(v3Loop({ now }, 5200));
  const glow = 0.22 + seen * 0.58 + pulse * 0.12;

  return (
    <View
      pointerEvents="none"
      style={[
        rect,
        {
          position: "absolute",
          overflow: "hidden",
          backgroundColor: "#141a22",
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: scaled(52, scale),
          top: scaled(40, scale),
          width: scaled(856, scale),
          height: scaled(424, scale),
          borderWidth: scaled(18, scale),
          borderColor: "#070a0f",
          backgroundColor: "#1d2834",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: scaled(90, scale),
          top: scaled(78, scale),
          width: scaled(780, scale),
          height: scaled(348, scale),
          backgroundColor: "#18222d",
          borderWidth: scaled(2, scale),
          borderColor: "rgba(176,205,230,0.2)",
        }}
      />
      {[0, 1, 2, 3].map((index) => (
        <View
          key={`memory-window-${index}`}
          style={{
            position: "absolute",
            left: scaled(158 + index * 52, scale),
            top: scaled(112 + (index % 2) * 42, scale),
            width: scaled(36, scale),
            height: scaled(36, scale),
            borderWidth: scaled(3, scale),
            borderColor: "#91b2ca",
            backgroundColor: "#344755",
            opacity: 0.28 + seen * 0.36,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: scaled(14, scale),
              top: 0,
              width: scaled(3, scale),
              height: scaled(30, scale),
              backgroundColor: "#151b22",
              opacity: 0.7,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: scaled(14, scale),
              width: scaled(30, scale),
              height: scaled(3, scale),
              backgroundColor: "#151b22",
              opacity: 0.7,
            }}
          />
        </View>
      ))}
      {Array.from({ length: 18 }).map((_, index) => {
        const column = index % 6;
        const row = Math.floor(index / 6);
        const left = 154 + column * 48 + (row % 2) * 14;
        const top = 92 + row * 78 + (column % 2) * 12;
        return (
          <View
            key={`held-drop-${index}`}
            style={{
              position: "absolute",
              left: scaled(left, scale),
              top: scaled(top, scale),
              width: scaled(8, scale),
              height: scaled(14, scale),
              borderRadius: scaled(8, scale),
              backgroundColor: palette.glow,
              opacity: glow * (0.55 + (index % 3) * 0.12),
              borderWidth: scaled(1, scale),
              borderColor: "rgba(238,246,255,0.65)",
            }}
          />
        );
      })}
      <View
        style={{
          position: "absolute",
          left: scaled(510, scale),
          top: scaled(148, scale),
          width: scaled(280, scale),
          height: scaled(152, scale),
          transform: [{ rotate: "-7deg" }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: scaled(56, scale),
            top: scaled(48, scale),
            width: scaled(94, scale),
            height: scaled(58, scale),
            borderRadius: scaled(50, scale),
            backgroundColor: "#030407",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: scaled(34 - seen * 14, scale),
            width: scaled(148, scale),
            height: scaled(46, scale),
            backgroundColor: "#020308",
            borderTopLeftRadius: scaled(120, scale),
            transform: [{ rotate: `${-12 - seen * 10}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: scaled(110, scale),
            top: scaled(32 - seen * 16, scale),
            width: scaled(162, scale),
            height: scaled(48, scale),
            backgroundColor: "#020308",
            borderTopRightRadius: scaled(130, scale),
            transform: [{ rotate: `${14 + seen * 12}deg` }],
          }}
        />
        {[0, 1, 2, 3, 4].map((index) => (
          <View
            key={`rib-${index}`}
            style={{
              position: "absolute",
              left: scaled(64 + index * 31, scale),
              top: scaled(58, scale),
              width: scaled(3, scale),
              height: scaled(104, scale),
              backgroundColor: "#2c3340",
              opacity: 0.65,
              transform: [{ rotate: `${-32 + index * 16}deg` }],
            }}
          />
        ))}
        <View
          style={{
            position: "absolute",
            left: scaled(218, scale),
            top: scaled(64 - seen * 4, scale),
            width: 0,
            height: 0,
            borderTopWidth: scaled(10, scale),
            borderBottomWidth: scaled(10, scale),
            borderLeftWidth: scaled(38, scale),
            borderTopColor: "transparent",
            borderBottomColor: "transparent",
            borderLeftColor: "#030407",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: scaled(456, scale),
          width: scaled(960, scale),
          height: scaled(84, scale),
          backgroundColor: "#10151c",
          borderTopWidth: scaled(4, scale),
          borderTopColor: "rgba(180,210,235,0.26)",
        }}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "giant-umbrella-stairwell-v3-lab",
  gameId: "giant-umbrella-stairwell-v3-lab",
  needsContinuousClock: true,
  objectSprites: {
    stairwell_vertical_system: renderStairwellVerticalSystem,
    umbrella_bird_window_system: renderUmbrellaBirdWindowSystem,
  },
  effectTypes: {
    rain_sheet_outside: renderRainSheetOutside,
    wall_damp_climb: renderWallDampClimb,
    shadow_step_edge: renderShadowStepEdge,
    umbrella_fold_and_bird: renderUmbrellaFoldAndBird,
    frozen_droplet_glint: renderFrozenDropletGlint,
  },
  getActionLabel: (object) => {
    if (object.id === "rail-touch-hotspot") return "Touch rail";
    if (object.id === "top-landing-arrival-hotspot") return "Step closer";
    if (object.id === "top-window-hotspot") return "Face window";
    if (object.id === "bird-window-hotspot") return "Face bird";
    return undefined;
  },
};
