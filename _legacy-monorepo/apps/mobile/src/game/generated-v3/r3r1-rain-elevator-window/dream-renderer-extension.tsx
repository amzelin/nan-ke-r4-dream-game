import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3Oscillate,
  v3Phase,
  v3Progress,
} from "../../pixel-dream-v3-motion";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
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
  enableDelayMs?: number;
  visibleWhenFlag?: string;
};

function getAnchors(context: DreamObjectRenderContext): Anchor[] {
  return (
    (context.level as {
      geometryAnchors?: Anchor[];
    }).geometryAnchors ?? []
  );
}

function getAnchor(context: DreamObjectRenderContext, id: string): Anchor | undefined {
  return getAnchors(context).find((anchor) => anchor.id === id);
}

function getZones(context: DreamObjectRenderContext): WalkableZone[] {
  return (context.level.walkableZones ?? []) as WalkableZone[];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function alpha(hex: string, opacity: number): string {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) {
    return hex;
  }
  const channel = Math.round(clamp01(opacity) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${normalized}${channel}`;
}

function localFromWorld(
  object: { x: number; y: number },
  target: { x: number; y: number; width: number; height: number },
) {
  return {
    left: target.x - object.x,
    top: target.y - object.y,
    width: target.width,
    height: target.height,
  };
}

function renderElevatorWindowShaftSystem(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const frameTouched = v3Progress({ activeFlags, now }, "frame_touched", {
    durationMs: 1100,
  });
  const stairForm = v3EaseOut(frameTouched);
  const photoReveal = v3Progress({ activeFlags, now }, "player_on_stair", {
    durationMs: 900,
  });
  const umbrellaFreeze = v3EaseInOut(photoReveal);

  const windowAnchor = getAnchor(context, "window-frame-slit") ?? {
    id: "window-frame-slit",
    x: 644,
    y: 146,
    width: 84,
    height: 214,
  };
  const shaftAnchor = getAnchor(context, "shaft-view-channel") ?? {
    id: "shaft-view-channel",
    x: 652,
    y: 154,
    width: 68,
    height: 198,
  };
  const seamAnchor = getAnchor(context, "door-seam-line-origin") ?? {
    id: "door-seam-line-origin",
    x: 626,
    y: 132,
    width: 10,
    height: 246,
  };
  const footprintAnchor = getAnchor(context, "footprint-trail-path") ?? {
    id: "footprint-trail-path",
    x: 214,
    y: 390,
    width: 344,
    height: 28,
  };
  const umbrellaAnchor = getAnchor(context, "umbrella-photo-subject") ?? {
    id: "umbrella-photo-subject",
    x: 656,
    y: 214,
    width: 62,
    height: 94,
  };
  const stairZones = getZones(context).filter(
    (zone) =>
      zone.anchorId === "rain-stair-route" &&
      (zone.id === "walk-window-threshold" ||
        zone.id === "walk-rain-tread-1" ||
        zone.id === "walk-rain-tread-2" ||
        zone.id === "walk-rain-tread-3"),
  );

  const windowLocal = localFromWorld(object, windowAnchor);
  const shaftLocal = localFromWorld(object, shaftAnchor);
  const seamLocal = localFromWorld(object, seamAnchor);
  const footprintLocal = localFromWorld(object, footprintAnchor);
  const umbrellaLocal = localFromWorld(object, umbrellaAnchor);

  const shaftLoop = v3Loop({ now }, 2600);
  const umbrellaLoop = v3Loop({ now }, 3200);
  const umbrellaTravelY = 162 - umbrellaLoop * 214;
  const frozenUmbrellaY = umbrellaLocal.top + 34;
  const activeUmbrellaY =
    umbrellaLocal.top + umbrellaTravelY * (1 - umbrellaFreeze) + (frozenUmbrellaY - umbrellaLocal.top) * umbrellaFreeze;
  const umbrellaBob = v3Oscillate({ now }, 2100, 2, 140) * (1 - umbrellaFreeze * 0.9);

  const printCount = 7;
  const printSpacing = footprintLocal.width / (printCount + 0.6);

  return (
    <View
      style={[
        {
          position: "absolute",
        },
        rect,
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: palette.shadow,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 16 * scale,
          top: 6 * scale,
          width: 560 * scale,
          height: 308 * scale,
          backgroundColor: palette.mid,
          borderLeftWidth: 10 * scale,
          borderRightWidth: 6 * scale,
          borderTopWidth: 8 * scale,
          borderBottomWidth: 4 * scale,
          borderColor: alpha(palette.tileDark, 0.92),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 22 * scale,
          top: 12 * scale,
          width: 548 * scale,
          height: 294 * scale,
          backgroundColor: "#454d58",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 40 * scale,
          top: 18 * scale,
          width: 10 * scale,
          height: 258 * scale,
          backgroundColor: alpha("#8c929a", 0.18),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 76 * scale,
          top: 20 * scale,
          width: 6 * scale,
          height: 248 * scale,
          backgroundColor: alpha("#9ca3ad", 0.12),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 496 * scale,
          top: 40 * scale,
          width: 28 * scale,
          height: 180 * scale,
          backgroundColor: alpha(palette.tileDark, 0.9),
          borderLeftWidth: 2 * scale,
          borderRightWidth: 2 * scale,
          borderColor: alpha("#000000", 0.25),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: seamLocal.left * scale,
          top: seamLocal.top * scale,
          width: seamLocal.width * scale,
          height: seamLocal.height * scale,
          backgroundColor: alpha("#aab4c0", 0.18),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (seamLocal.left + seamLocal.width / 2 - 1) * scale,
          top: (seamLocal.top + 2) * scale,
          width: 2 * scale,
          height: (seamLocal.height - 4) * scale,
          backgroundColor: alpha("#d7dde6", 0.28),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 126 * scale,
          top: 62 * scale,
          width: 14 * scale,
          height: 14 * scale,
          borderRadius: 7 * scale,
          backgroundColor: alpha("#1e2126", 0.95),
          borderWidth: 1 * scale,
          borderColor: alpha("#69717a", 0.35),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 148 * scale,
          top: 62 * scale,
          width: 14 * scale,
          height: 14 * scale,
          borderRadius: 7 * scale,
          backgroundColor: alpha("#1e2126", 0.95),
          borderWidth: 1 * scale,
          borderColor: alpha("#69717a", 0.35),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 170 * scale,
          top: 62 * scale,
          width: 14 * scale,
          height: 14 * scale,
          borderRadius: 7 * scale,
          backgroundColor: alpha("#1e2126", 0.95),
          borderWidth: 1 * scale,
          borderColor: alpha("#69717a", 0.35),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: windowLocal.left * scale,
          top: windowLocal.top * scale,
          width: windowLocal.width * scale,
          height: windowLocal.height * scale,
          backgroundColor: "#1e242d",
          borderWidth: 4 * scale,
          borderColor: "#818891",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 8 * scale,
            width: (windowLocal.width - 16) * scale,
            height: (windowLocal.height - 16) * scale,
            backgroundColor: "#0e1520",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: (shaftLocal.left - windowLocal.left) * scale,
            top: (shaftLocal.top - windowLocal.top) * scale,
            width: shaftLocal.width * scale,
            height: shaftLocal.height * scale,
            overflow: "hidden",
            backgroundColor: "#111821",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 12 * scale,
              height: shaftLocal.height * scale,
              backgroundColor: "#202b37",
            }}
          />
          <View
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: 12 * scale,
              height: shaftLocal.height * scale,
              backgroundColor: "#202b37",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 6 * scale,
              top: 0,
              width: 4 * scale,
              height: shaftLocal.height * scale,
              backgroundColor: alpha("#7bb9f0", 0.16),
            }}
          />
          <View
            style={{
              position: "absolute",
              right: 7 * scale,
              top: 0,
              width: 3 * scale,
              height: shaftLocal.height * scale,
              backgroundColor: alpha("#7bb9f0", 0.14),
            }}
          />

          {Array.from({ length: 12 }).map((_, index) => {
            const laneX = 6 + (index % 4) * 15 + (index > 7 ? 2 : 0);
            const streakHeight = 34 + (index % 3) * 12;
            const cycleOffset = (index * 0.09) % 1;
            const loop = (shaftLoop + cycleOffset) % 1;
            const y = (1 - loop) * (shaftAnchor.height + streakHeight) - streakHeight;
            return (
              <View
                key={`rain-${index}`}
                style={{
                  position: "absolute",
                  left: laneX * scale,
                  top: y * scale,
                  width: (index % 2 === 0 ? 2 : 1.5) * scale,
                  height: streakHeight * scale,
                  backgroundColor: alpha(palette.glow, index % 2 === 0 ? 0.58 : 0.36),
                  borderRadius: 2 * scale,
                }}
              />
            );
          })}

          {Array.from({ length: 6 }).map((_, index) => {
            const x = 4 + (index % 3) * 20 + (index > 2 ? 8 : 0);
            const h = 52 + (index % 2) * 30;
            const y = ((1 - ((shaftLoop * 1.2 + index * 0.17) % 1)) * (shaftAnchor.height + h)) - h;
            return (
              <View
                key={`wall-rain-${index}`}
                style={{
                  position: "absolute",
                  left: x * scale,
                  top: y * scale,
                  width: 1 * scale,
                  height: h * scale,
                  backgroundColor: alpha("#d8f6ff", 0.22),
                }}
              />
            );
          })}

          {stairZones.map((zone, index) => {
            const treadProgress = v3Progress({ activeFlags, now }, "frame_touched", {
              durationMs: 980,
              delayMs: zone.enableDelayMs ?? 0,
            });
            if (treadProgress <= 0.01) {
              return null;
            }
            const local = {
              left: zone.x - shaftAnchor.x,
              top: zone.y - shaftAnchor.y,
              width: zone.width,
              height: zone.height ?? 16,
            };
            const grow = v3EaseOut(treadProgress);
            return (
              <View key={zone.id}>
                <View
                  style={{
                    position: "absolute",
                    left: local.left * scale,
                    top: (local.top + (1 - grow) * 8) * scale,
                    width: local.width * grow * scale,
                    height: local.height * scale,
                    backgroundColor: alpha("#d8f7ff", 0.18 + 0.18 * grow),
                    borderTopWidth: 1.5 * scale,
                    borderBottomWidth: 1 * scale,
                    borderColor: alpha("#f3fdff", 0.7),
                    borderRadius: 3 * scale,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: (local.left + 4) * scale,
                    top: (local.top + 3) * scale,
                    width: Math.max(0, local.width * grow - 8) * scale,
                    height: 2 * scale,
                    backgroundColor: alpha(palette.glow, 0.48 + 0.18 * Math.sin((now + index * 170) / 200)),
                  }}
                />
              </View>
            );
          })}

          {stairForm > 0.02 && (
            <>
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: (210 - 120 * stairForm) * scale,
                  width: (156 * stairForm) * scale,
                  height: 1.5 * scale,
                  backgroundColor: alpha("#f4ffff", 0.78),
                  transform: [{ rotate: `${-26}deg` }],
                  transformOrigin: "left center" as never,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: (210 - 120 * stairForm) * scale,
                  width: (156 * stairForm) * scale,
                  height: 4 * scale,
                  backgroundColor: alpha(palette.glow, 0.12),
                  transform: [{ rotate: `${-26}deg` }],
                  transformOrigin: "left center" as never,
                }}
              />
            </>
          )}

          <View
            style={{
              position: "absolute",
              left: 16 * scale,
              top: activeUmbrellaY * scale,
              width: 38 * scale,
              height: 54 * scale,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 1 * scale,
                top: 0,
                width: 36 * scale,
                height: 20 * scale,
                backgroundColor: palette.accent,
                borderTopLeftRadius: 18 * scale,
                borderTopRightRadius: 18 * scale,
                borderBottomLeftRadius: 7 * scale,
                borderBottomRightRadius: 7 * scale,
                transform: [{ translateY: umbrellaBob * scale }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 18 * scale,
                top: 16 * scale,
                width: 2 * scale,
                height: 26 * scale,
                backgroundColor: "#43282a",
                transform: [{ translateY: umbrellaBob * scale }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 18 * scale,
                top: 37 * scale,
                width: 9 * scale,
                height: 10 * scale,
                borderBottomWidth: 2 * scale,
                borderRightWidth: 2 * scale,
                borderColor: "#43282a",
                borderBottomRightRadius: 7 * scale,
                transform: [{ translateY: umbrellaBob * scale }],
              }}
            />

            <View
              style={{
                position: "absolute",
                left: 9 * scale,
                top: (25 + umbrellaFreeze * 7) * scale,
                width: 20 * scale,
                height: (26 * umbrellaFreeze) * scale,
                opacity: umbrellaFreeze,
                backgroundColor: "#edf3fb",
                borderWidth: 1 * scale,
                borderColor: alpha("#b4c1cd", 0.9),
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 5 * scale,
                  top: 5 * scale,
                  width: 10 * scale,
                  height: 14 * scale,
                  backgroundColor: alpha("#d7e0ea", 0.7),
                }}
              />
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 304 * scale,
          width: 586 * scale,
          height: 70 * scale,
          backgroundColor: palette.tileDark,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 306 * scale,
          width: 586 * scale,
          height: 14 * scale,
          backgroundColor: alpha("#9198a1", 0.18),
        }}
      />

      {Array.from({ length: 17 }).map((_, index) => (
        <View
          key={`tile-${index}`}
          style={{
            position: "absolute",
            left: (26 + index * 32) * scale,
            top: 344 * scale,
            width: 32 * scale,
            height: 30 * scale,
            borderRightWidth: 1 * scale,
            borderTopWidth: 1 * scale,
            borderColor: alpha("#8b9199", 0.18),
            backgroundColor: index % 2 === 0 ? "#2f343b" : "#333941",
          }}
        />
      ))}

      {Array.from({ length: printCount }).map((_, index) => {
        const cycle = v3Loop({ now: now + index * 180 }, 1260);
        const travelingGlow = v3YoyoLocal(cycle);
        const litAge = activeFlags.footprints_lit
          ? v3Phase({ activeFlags, now }, "footprints_lit", index * 120, index * 120 + 580)
          : 0;
        const brightness = Math.max(0.18, 0.22 + travelingGlow * 0.16, litAge * 0.82);
        const x = footprintLocal.left + 14 + index * printSpacing;
        const y = footprintLocal.top + (index % 2 === 0 ? 8 : 5);
        return (
          <View key={`footprint-${index}`}>
            <View
              style={{
                position: "absolute",
                left: x * scale,
                top: y * scale,
                width: 18 * scale,
                height: 11 * scale,
                borderRadius: 8 * scale,
                backgroundColor: alpha(palette.glow, brightness),
                transform: [{ rotate: `${index % 2 === 0 ? -12 : 8}deg` }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (x + 11) * scale,
                top: (y - 6) * scale,
                width: 7 * scale,
                height: 7 * scale,
                borderRadius: 4 * scale,
                backgroundColor: alpha(palette.glow, brightness * 0.85),
              }}
            />
          </View>
        );
      })}

      <View
        style={{
          position: "absolute",
          left: (windowLocal.left - 6) * scale,
          top: (windowLocal.top - 4) * scale,
          width: 10 * scale,
          height: (windowLocal.height + 8) * scale,
          backgroundColor: alpha("#d1d7df", 0.25),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (windowLocal.left + windowLocal.width - 4) * scale,
          top: (windowLocal.top - 4) * scale,
          width: 8 * scale,
          height: (windowLocal.height + 8) * scale,
          backgroundColor: alpha("#11161d", 0.72),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (windowLocal.left - 4) * scale,
          top: (windowLocal.top - 4) * scale,
          width: (windowLocal.width + 8) * scale,
          height: 8 * scale,
          backgroundColor: alpha("#c1c7cf", 0.2),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (windowLocal.left - 4) * scale,
          top: (windowLocal.top + windowLocal.height - 2) * scale,
          width: (windowLocal.width + 8) * scale,
          height: 8 * scale,
          backgroundColor: alpha("#10151b", 0.8),
        }}
      />
    </View>
  );
}

function v3YoyoLocal(value: number): number {
  return value < 0.5 ? value * 2 : (1 - value) * 2;
}

function renderFootprintGlowChain(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, "footprints_lit", {
    durationMs: effect.durationMs ?? 1400,
  });
  if (progress <= 0) {
    return undefined;
  }
  const count = effect.count ?? 7;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#ffffff";

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        pointerEvents: "none",
      }}
    >
      {Array.from({ length: count }).map((_, index) => {
        const phase = v3Phase(
          { activeFlags, now },
          "footprints_lit",
          index * 110,
          index * 110 + 520,
        );
        const glow = Math.max(0, phase);
        const x = 18 + index * (effect.width / (count + 0.45));
        return (
          <View key={index}>
            <View
              style={{
                position: "absolute",
                left: x * scale,
                top: (8 + (index % 2 === 0 ? 5 : 1)) * scale,
                width: (32 * glow) * scale,
                height: 8 * scale,
                borderRadius: 8 * scale,
                backgroundColor: alpha(color, 0.18 + glow * 0.34),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (x + 8) * scale,
                top: (7 + (index % 2 === 0 ? 2 : 0)) * scale,
                width: (10 + glow * 8) * scale,
                height: 3 * scale,
                borderRadius: 2 * scale,
                backgroundColor: alpha(secondary, 0.16 + glow * 0.48),
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

function renderLineTensionSheen(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, "frame_touched", {
    durationMs: effect.durationMs ?? 1200,
  });
  if (progress <= 0) {
    return undefined;
  }
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#ffffff";
  const pull = v3EaseOut(progress);
  const shimmer = v3Loop({ now }, 900);

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: (78 - 56 * pull) * scale,
          width: (effect.width * pull) * scale,
          height: 1.5 * scale,
          backgroundColor: alpha(secondary, 0.9),
          transform: [{ rotate: `${-26}deg` }],
          transformOrigin: "left center" as never,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (effect.width * shimmer * pull) * scale,
          top: (72 - 48 * pull) * scale,
          width: 18 * scale,
          height: 5 * scale,
          backgroundColor: alpha(color, 0.5),
          transform: [{ rotate: `${-26}deg` }],
          borderRadius: 3 * scale,
        }}
      />
    </View>
  );
}

function renderGlassStairHold(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#ffffff";
  const progress = v3Progress({ activeFlags, now }, "frame_touched", {
    durationMs: effect.durationMs ?? 1800,
  });
  if (progress <= 0) {
    return undefined;
  }

  const treadRects = [
    { x: 0, y: 88, width: 34, height: 16, delay: 220 },
    { x: 12, y: 64, width: 48, height: 16, delay: 380 },
    { x: 58, y: 36, width: 48, height: 16, delay: 560 },
    { x: 104, y: 8, width: 52, height: 16, delay: 760 },
  ];

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        pointerEvents: "none",
      }}
    >
      {treadRects.map((tread, index) => {
        const treadProgress = v3Progress({ activeFlags, now }, "frame_touched", {
          durationMs: 900,
          delayMs: tread.delay,
        });
        if (treadProgress <= 0) {
          return null;
        }
        const glow = 0.4 + 0.3 * v3YoyoLocal(v3Loop({ now: now + index * 180 }, 1300));
        return (
          <View key={index}>
            <View
              style={{
                position: "absolute",
                left: tread.x * scale,
                top: tread.y * scale,
                width: tread.width * scale,
                height: tread.height * scale,
                backgroundColor: alpha(color, 0.12 + 0.12 * treadProgress),
                borderTopWidth: 1 * scale,
                borderBottomWidth: 1 * scale,
                borderColor: alpha(secondary, 0.5 + 0.3 * treadProgress),
                borderRadius: 3 * scale,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (tread.x + 4) * scale,
                top: (tread.y + 4) * scale,
                width: (tread.width - 8) * scale,
                height: 2 * scale,
                backgroundColor: alpha(secondary, glow),
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

function renderUmbrellaFreezePhotoReveal(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, "player_on_stair", {
    durationMs: effect.durationMs ?? 1200,
  });
  if (progress <= 0) {
    return undefined;
  }
  const accent = effect.color ?? context.palette.accent;
  const reveal = effect.secondaryColor ?? "#ffffff";
  const eased = v3EaseInOut(progress);
  const pulse = 0.35 + 0.25 * v3YoyoLocal(v3Loop({ now }, 1400));

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        pointerEvents: "none",
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 16 * scale,
          top: 42 * scale,
          width: 34 * scale,
          height: (26 * eased) * scale,
          backgroundColor: alpha(reveal, 0.12 + 0.18 * eased),
          borderWidth: 1 * scale,
          borderColor: alpha(reveal, 0.36 + 0.36 * eased),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 4 * scale,
          top: 14 * scale,
          width: 58 * scale,
          height: 24 * scale,
          borderRadius: 18 * scale,
          backgroundColor: alpha(accent, pulse),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 22 * scale,
          top: 56 * scale,
          width: 22 * scale,
          height: 22 * scale,
          borderRadius: 11 * scale,
          backgroundColor: alpha(reveal, 0.08 + 0.12 * eased),
        }}
      />
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r1-rain-elevator-window-lab",
  gameId: "r3r1-rain-elevator-window-lab",
  needsContinuousClock: true,
  objectSprites: {
    elevator_window_shaft_system: renderElevatorWindowShaftSystem,
  },
  effectTypes: {
    footprint_glow_chain: renderFootprintGlowChain,
    line_tension_sheen: renderLineTensionSheen,
    glass_stair_hold: renderGlassStairHold,
    umbrella_freeze_photo_reveal: renderUmbrellaFreezePhotoReveal,
  },
  getActionLabel(object) {
    if (object.id === "footprint-trail-hotspot") {
      return "跟着脚印";
    }
    if (object.id === "window-frame-touch-hotspot") {
      return "摸窗框";
    }
    if (object.id === "highest-tread-photo-hotspot") {
      return "踏上台阶";
    }
    return undefined;
  },
};
