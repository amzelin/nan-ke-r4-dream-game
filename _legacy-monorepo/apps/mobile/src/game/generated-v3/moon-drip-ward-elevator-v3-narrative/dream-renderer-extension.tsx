import React from "react";
import { View } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3Oscillate,
  v3Phase,
  v3Progress,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const hexToRgba = (hex: string, alpha: number) => {
  const safe = hex.replace("#", "");
  if (safe.length !== 6) {
    return hex;
  }
  const r = Number.parseInt(safe.slice(0, 2), 16);
  const g = Number.parseInt(safe.slice(2, 4), 16);
  const b = Number.parseInt(safe.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
};

const anchorRect = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
) => {
  const anchors =
    (
      (context.level as {
        geometryAnchors?: Array<{
          id: string;
          x: number;
          y: number;
          width: number;
          height: number;
          visibleWhenFlag?: string;
        }>;
      }).geometryAnchors ?? []
    );
  return anchors.find((anchor) => anchor.id === id);
};

const normalizedWalkableZones = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
) =>
  ((context.level.walkableZones ?? []) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height?: number;
    endY?: number;
    enableDelayMs?: number;
    anchorId?: string;
  }>);

const WardShellSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now } = context;
  const frame = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const closeRaw = v3Progress({ activeFlags, now }, "cabin_closed", { durationMs: 1800 });
  const closeProgress = v3EaseInOut(closeRaw);
  const railRaw = v3Progress({ activeFlags, now }, "rail_touched", { durationMs: 2200 });
  const railProgress = v3EaseInOut(railRaw);
  const wheelRaw = v3Progress({ activeFlags, now }, "wheel_rewound", { durationMs: 1800 });
  const wheelProgress = v3EaseInOut(wheelRaw);
  const ripple = v3Yoyo(v3Loop({ now }, 2400));

  const leftWallInset = lerp(0, 112, closeProgress);
  const rightWallInset = lerp(0, 126, closeProgress);
  const interiorLeft = 18 + leftWallInset;
  const interiorTop = 14;
  const interiorWidth = 724 - leftWallInset - rightWallInset;
  const interiorHeight = 314;

  const windowX = lerp(548, 586, closeProgress);
  const windowY = lerp(18, 44, closeProgress);
  const windowW = lerp(154, 92, closeProgress);
  const windowH = lerp(238, 92, closeProgress);
  const windowBend = railProgress * 14 * (1 - closeProgress * 0.5);

  const doorFrameX = lerp(22, 34, closeProgress);
  const doorFrameY = 106;
  const doorFrameW = lerp(60, 94, closeProgress);
  const doorFrameH = 204;
  const centerGapBase = lerp(12, 6, closeProgress);
  const centerGap = lerp(centerGapBase, 40, wheelProgress);
  const panelW = Math.max(0, (doorFrameW - centerGap) / 2 - 2);

  const bedX = lerp(126, 202, closeProgress);
  const bedY = 214;
  const bedW = lerp(190, 142, closeProgress);
  const bedH = 74;

  const standX = lerp(446, 420, closeProgress);
  const standY = lerp(124, 148, closeProgress);

  const blackDoorPreviewOpacity = clamp01(wheelProgress * 0.9);
  const litDoorOpacity = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 900, 1650) * (1 - wheelProgress * 0.6));
  const bedLitOpacity = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 0, 750) * (1 - litDoorOpacity * 0.2));
  const standLitOpacity = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 1600, 2400));

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: frame.width,
          height: frame.height,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 8,
            top: 8,
            width: 744,
            height: 330,
            backgroundColor: palette.tileDark,
            borderWidth: 4,
            borderColor: hexToRgba(palette.tileLight, 0.55),
            borderRadius: 6,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: interiorLeft,
            top: interiorTop,
            width: interiorWidth,
            height: interiorHeight,
            backgroundColor: hexToRgba(palette.mid, 0.16),
            borderRadius: 3,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 26,
            top: 18,
            width: 690,
            height: 18,
            backgroundColor: hexToRgba(palette.shadow, 0.28),
            borderRadius: 10,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 34,
            top: 330,
            width: 690,
            height: 12,
            backgroundColor: hexToRgba(palette.shadow, 0.45),
            borderRadius: 8,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 24,
            top: 20,
            width: leftWallInset,
            height: 314,
            backgroundColor: hexToRgba(palette.shadow, 0.5),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 724 - rightWallInset,
            top: 20,
            width: rightWallInset,
            height: 314,
            backgroundColor: hexToRgba(palette.shadow, 0.52),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 82,
            top: 348,
            width: 616,
            height: 8,
            backgroundColor: hexToRgba(palette.tileLight, 0.4),
            borderRadius: 6,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: doorFrameX,
            top: doorFrameY,
            width: doorFrameW,
            height: doorFrameH,
            borderWidth: 3,
            borderColor: hexToRgba(palette.tileLight, 0.55),
            backgroundColor: hexToRgba(palette.shadow, 0.32),
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: doorFrameW,
              height: doorFrameH,
              backgroundColor: litDoorOpacity > 0.05 ? hexToRgba(palette.accent, 0.08 + litDoorOpacity * 0.22) : "transparent",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 1,
              top: 0,
              width: panelW,
              height: doorFrameH,
              backgroundColor: hexToRgba(palette.shadow, 0.88),
            }}
          />
          <View
            style={{
              position: "absolute",
              right: 1,
              top: 0,
              width: panelW,
              height: doorFrameH,
              backgroundColor: hexToRgba(palette.shadow, 0.88),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: panelW + 2,
              top: 0,
              width: Math.max(0, centerGap),
              height: doorFrameH,
              backgroundColor: wheelProgress > 0.04 ? hexToRgba("#000000", 0.98 - wheelProgress * 0.25) : hexToRgba("#000000", 0.96),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: panelW + 3,
              top: 12,
              width: Math.max(0, centerGap - 6),
              height: doorFrameH - 24,
              opacity: blackDoorPreviewOpacity,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 78,
                width: Math.max(0, centerGap - 6),
                height: 58,
                backgroundColor: hexToRgba(palette.mid, 0.2),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 6,
                top: 24,
                width: Math.max(6, centerGap - 18),
                height: 6,
                backgroundColor: hexToRgba(palette.tileLight, 0.22),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 0,
                bottom: 18,
                width: Math.max(0, centerGap - 6),
                height: 24,
                backgroundColor: hexToRgba(palette.accent, 0.12),
              }}
            />
          </View>
        </View>

        <View
          style={{
            position: "absolute",
            left: windowX - 4,
            top: windowY - 4,
            width: windowW + 8,
            height: windowH + 8,
            borderWidth: 4,
            borderColor: hexToRgba(palette.tileLight, 0.62),
            backgroundColor: hexToRgba(palette.shadow, 0.55),
            overflow: "hidden",
            borderTopLeftRadius: 4 + windowBend,
            borderTopRightRadius: 4 - windowBend * 0.2,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 10,
              top: 10,
              width: windowW - 20,
              height: windowH - 20,
              backgroundColor: hexToRgba(palette.skyTop, 0.9),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: windowW - 30,
              top: -6,
              width: 20 + windowBend,
              height: 60,
              backgroundColor: hexToRgba(palette.tileDark, 0.82),
              transform: [{ rotate: `${-windowBend * 0.8}deg` }],
            }}
          />
        </View>

        <View
          style={{
            position: "absolute",
            left: windowX - 28,
            top: windowY + 90,
            width: 48,
            height: 18,
            borderRadius: 10,
            backgroundColor: hexToRgba(palette.glow, 0.2 + railProgress * 0.25),
            transform: [{ rotate: `${-8 - railProgress * 10}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: windowX - 56,
            top: windowY + 92,
            width: 68 + railProgress * 18,
            height: 6,
            borderRadius: 4,
            backgroundColor: hexToRgba(palette.tileLight, 0.28 + railProgress * 0.32),
            transform: [{ rotate: `${-10 - railProgress * 14}deg` }],
          }}
        />

        <View
          style={{
            position: "absolute",
            left: standX,
            top: standY,
            width: 46,
            height: 214,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 20,
              top: 8,
              width: 4,
              height: 146,
              backgroundColor: hexToRgba(palette.tileLight, 0.8),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 10,
              top: 0,
              width: 24,
              height: 10,
              borderRadius: 4,
              borderWidth: 2,
              borderColor: hexToRgba(palette.tileLight, 0.75),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 12,
              top: 36,
              width: 16,
              height: 36,
              borderRadius: 6,
              backgroundColor: hexToRgba(palette.accent, 0.22),
              borderWidth: 2,
              borderColor: hexToRgba(palette.tileLight, 0.5),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 18,
              top: 76,
              width: 8,
              height: 42,
              backgroundColor: hexToRgba(palette.glow, 0.55),
              borderRadius: 4,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 15,
              top: 156,
              width: 12,
              height: 40,
              backgroundColor: hexToRgba(palette.tileLight, 0.85),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 188,
              width: 46,
              height: 6,
              backgroundColor: hexToRgba(palette.tileLight, 0.72),
            }}
          />
          {[0, 1, 2, 3].map((index) => (
            <View
              key={`stand-wheel-${index}`}
              style={{
                position: "absolute",
                left: index < 2 ? 2 + index * 28 : 8 + (index - 2) * 22,
                top: index < 2 ? 190 : 198,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor:
                  standLitOpacity > 0.08
                    ? hexToRgba(palette.glow, 0.32 + standLitOpacity * 0.5)
                    : hexToRgba(palette.tileMid, 0.92),
                borderWidth: 1,
                borderColor: hexToRgba(palette.tileLight, 0.6),
              }}
            />
          ))}
          {closeProgress > 0.02 ? (
            <View
              style={{
                position: "absolute",
                left: 8,
                top: 170,
                width: 30,
                height: 30,
                borderRadius: 15,
                borderWidth: 3,
                borderColor: hexToRgba(palette.tileLight, 0.9),
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 13,
                  top: 1,
                  width: 2,
                  height: 24,
                  backgroundColor: hexToRgba(palette.accent, 0.8),
                  transform: [{ rotate: `${wheelProgress * 260}deg` }],
                }}
              />
            </View>
          ) : null}
        </View>

        <View
          style={{
            position: "absolute",
            left: bedX,
            top: bedY,
            width: bedW,
            height: bedH,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 8,
              top: 22,
              width: bedW - 16,
              height: 24,
              backgroundColor: hexToRgba(palette.tileLight, 0.76),
              borderWidth: 2,
              borderColor: hexToRgba(palette.shadow, 0.25),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 18,
              top: 12,
              width: 62,
              height: 18,
              backgroundColor: hexToRgba(palette.glow, 0.86),
              borderRadius: 10,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: bedW - 16,
              top: 0,
              width: 10,
              height: 56,
              borderRadius: 4,
              borderWidth: 3,
              borderColor: hexToRgba(palette.tileLight, 0.8),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: bedW - 10,
              top: 6,
              width: 16,
              height: 44,
              borderTopRightRadius: 8,
              borderBottomRightRadius: 8,
              borderWidth: 3,
              borderColor: hexToRgba(palette.tileLight, 0.76),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 6,
              top: 48,
              width: 6,
              height: 18,
              backgroundColor: hexToRgba(palette.tileLight, 0.8),
            }}
          />
          <View
            style={{
              position: "absolute",
              right: 6,
              top: 48,
              width: 6,
              height: 18,
              backgroundColor: hexToRgba(palette.tileLight, 0.8),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: bedW - 24,
              top: 46,
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor:
                bedLitOpacity > 0.05
                  ? hexToRgba(palette.glow, 0.24 + bedLitOpacity * 0.54)
                  : hexToRgba(palette.tileMid, 0.9),
            }}
          />
        </View>

        <View
          style={{
            position: "absolute",
            left: 86,
            top: 342,
            width: 594,
            height: 12,
            backgroundColor: hexToRgba(palette.accent, 0.08 + ripple * 0.06),
            borderRadius: 8,
            transform: [{ scaleY: 1 + ripple * 0.08 }],
          }}
        />

        <View
          style={{
            position: "absolute",
            left: 238,
            top: 300,
            width: 84,
            height: 106,
            borderRightWidth: 4,
            borderColor: hexToRgba(palette.tileLight, 0.42),
            backgroundColor: "transparent",
          }}
        />
      </View>
    </View>
  );
};

const MoonIvBagSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, palette, activeFlags, now, level } = context;
  const frame = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const isWard = level.id === "ward_shell";
  const railProgress = isWard
    ? v3EaseInOut(v3Progress({ activeFlags, now }, "rail_touched", { durationMs: 2200 }))
    : 0;
  const floatDrift = v3Oscillate({ now }, 3600, 3, 300);
  const bagDrop = isWard ? railProgress * 42 : floatDrift * 0.4;
  const glowStrength = isWard ? 0.18 + railProgress * 0.35 : 0.24 + (floatDrift + 3) / 18;
  const rewind = level.id === "ward_shell"
    ? v3EaseInOut(v3Progress({ activeFlags, now }, "wheel_rewound", { durationMs: 1800 }))
    : 0.22;

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: bagDrop,
          width: frame.width,
          height: frame.height - bagDrop,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.48,
            top: 0,
            width: 4,
            height: 22,
            backgroundColor: hexToRgba(palette.tileLight, 0.72),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.41,
            top: 18,
            width: frame.width * 0.18,
            height: 10,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: hexToRgba(palette.tileLight, 0.7),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.12,
            top: 26,
            width: frame.width * 0.76,
            height: frame.height * 0.72,
            borderRadius: frame.width * 0.34,
            backgroundColor: hexToRgba(palette.accent, glowStrength),
            borderWidth: 3,
            borderColor: hexToRgba(palette.tileLight, 0.72),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.2,
            top: 42,
            width: frame.width * 0.52,
            height: frame.height * 0.58,
            borderRadius: frame.width * 0.28,
            backgroundColor: hexToRgba(palette.glow, 0.86),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.38,
            top: frame.height * 0.2,
            width: frame.width * 0.24,
            height: frame.height * 0.36,
            borderRadius: frame.width * 0.16,
            backgroundColor: hexToRgba(palette.skyTop, 0.92),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.42,
            top: frame.height * 0.18,
            width: frame.width * 0.04,
            height: frame.height * 0.42,
            backgroundColor: hexToRgba(palette.glow, 0.78),
            transform: [{ rotate: `${rewind * -180}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.47,
            top: frame.height * 0.18,
            width: frame.width * 0.03,
            height: frame.height * 0.48,
            backgroundColor: hexToRgba(palette.glow, 0.62),
            transform: [{ rotate: `${rewind * -220}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: frame.width * 0.48,
            top: frame.height * 0.66,
            width: 8,
            height: frame.height * (isWard ? 0.46 : 0.34),
            backgroundColor: hexToRgba(palette.accent, 0.65),
            borderRadius: 4,
            transform: [{ rotate: `${isWard ? -10 - railProgress * 12 : -4}deg` }],
          }}
        />
      </View>
    </View>
  );
};

const NurseShadowSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, now, palette, activeFlags } = context;
  const frame = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const closeProgress = v3EaseInOut(v3Progress({ activeFlags, now }, "cabin_closed", { durationMs: 1800 }));
  const pass = v3Loop({ now }, 4200);
  const silhouetteX = lerp(-28, frame.width + 10, pass);
  const opacity = 0.22 + closeProgress * 0.28;

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 20,
          top: 0,
          width: 54,
          height: frame.height,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: silhouetteX,
            top: 18,
            width: 56,
            height: 116,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 16,
              top: 0,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: hexToRgba(palette.shadow, opacity),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 10,
              top: 18,
              width: 30,
              height: 54,
              borderTopLeftRadius: 14,
              borderTopRightRadius: 14,
              backgroundColor: hexToRgba(palette.shadow, opacity),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 12,
              top: 66,
              width: 8,
              height: 36,
              backgroundColor: hexToRgba(palette.shadow, opacity),
              transform: [{ rotate: "8deg" }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 28,
              top: 66,
              width: 8,
              height: 36,
              backgroundColor: hexToRgba(palette.shadow, opacity),
              transform: [{ rotate: "-8deg" }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 72,
              width: 56,
              height: 28,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 10,
                width: 34,
                height: 4,
                backgroundColor: hexToRgba(palette.shadow, opacity),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 32,
                top: 0,
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 3,
                borderColor: hexToRgba(palette.shadow, opacity),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 42,
                top: 0,
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 3,
                borderColor: hexToRgba(palette.shadow, opacity),
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const RooftopBedsSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, palette, now, activeFlags } = context;
  const frame = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const roofReached = clamp01(v3Progress({ activeFlags, now }, "roof_reached", { durationMs: 1200 }));
  const breeze = v3Oscillate({ now }, 5200, 4, 280);

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: frame.width,
          height: frame.height,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 26,
            top: 226,
            width: 676,
            height: 82,
            backgroundColor: hexToRgba(palette.tileDark, 0.92),
            borderTopWidth: 2,
            borderTopColor: hexToRgba(palette.tileLight, 0.3),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 50,
            top: 150,
            width: 108,
            height: 138,
            borderWidth: 4,
            borderColor: hexToRgba(palette.tileLight, 0.46),
            backgroundColor: hexToRgba("#000000", 0.5),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 62,
            top: 160,
            width: 82,
            height: 116,
            backgroundColor: hexToRgba(palette.shadow, 0.7),
          }}
        />

        {[0, 1, 2, 3].map((index) => {
          const baseX = 198 + index * 136;
          const top = 106 + (index % 2) * 14;
          const sheetSag = breeze * (0.4 + index * 0.08);
          return (
            <View
              key={`bed-row-${index}`}
              style={{
                position: "absolute",
                left: baseX,
                top,
                width: 124,
                height: 150,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 10,
                  top: 76,
                  width: 104,
                  height: 8,
                  backgroundColor: hexToRgba(palette.tileLight, 0.5),
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 10,
                  top: 24,
                  width: 8,
                  height: 104,
                  backgroundColor: hexToRgba(palette.tileLight, 0.45),
                }}
              />
              <View
                style={{
                  position: "absolute",
                  right: 10,
                  top: 24,
                  width: 8,
                  height: 104,
                  backgroundColor: hexToRgba(palette.tileLight, 0.45),
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 18,
                  top: 20,
                  width: 88,
                  height: 44,
                  backgroundColor: hexToRgba(palette.glow, 0.9),
                  borderWidth: 2,
                  borderColor: hexToRgba(palette.tileLight, 0.55),
                  transform: [{ skewX: `${sheetSag * 0.2}deg` }],
                  opacity: 0.84 + roofReached * 0.12,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 28,
                  top: 64,
                  width: 68,
                  height: 12,
                  backgroundColor: hexToRgba(palette.glow, 0.72),
                  borderBottomLeftRadius: 10,
                  borderBottomRightRadius: 10,
                  transform: [{ scaleY: 1 + sheetSag * 0.02 }],
                }}
              />
            </View>
          );
        })}

        {[0, 1, 2].map((index) => (
          <View
            key={`antenna-${index}`}
            style={{
              position: "absolute",
              left: 520 + index * 66,
              top: 38 + index * 8,
              width: 6,
              height: 176 - index * 18,
              backgroundColor: hexToRgba(palette.tileLight, 0.28),
            }}
          >
            <View
              style={{
                position: "absolute",
                left: -18,
                top: 28 + index * 10,
                width: 42,
                height: 2,
                backgroundColor: hexToRgba(palette.tileLight, 0.28),
              }}
            />
          </View>
        ))}

        <View
          style={{
            position: "absolute",
            left: 612,
            top: 220,
            width: 174,
            height: 88,
            opacity: 0.72,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 4,
              top: 28,
              width: 136,
              height: 8,
              backgroundColor: hexToRgba(palette.tileLight, 0.42),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 18,
              top: 0,
              width: 10,
              height: 82,
              backgroundColor: hexToRgba(palette.tileLight, 0.38),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 126,
              top: 0,
              width: 10,
              height: 82,
              backgroundColor: hexToRgba(palette.tileLight, 0.38),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 28,
              top: 8,
              width: 96,
              height: 38,
              backgroundColor: hexToRgba(palette.glow, 0.88),
              borderWidth: 2,
              borderColor: hexToRgba(palette.tileLight, 0.52),
            }}
          />
        </View>
      </View>
    </View>
  );
};

const FloorDripRippleEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const loop = v3Loop({ now }, effect.durationMs ?? 2400);
  const ripple = v3Yoyo(loop);
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.glow;

  return (
    <View style={[{ position: "absolute" }, frame]}>
      {[0, 1, 2].map((index) => {
        const phase = (loop + index * 0.24) % 1;
        const widthScale = 0.2 + v3Yoyo(phase) * 0.7;
        const alpha = 0.08 + (1 - phase) * 0.22;
        return (
          <View
            key={`floor-ripple-${index}`}
            style={{
              position: "absolute",
              left: 24 + index * 194,
              top: 8 - v3Yoyo(phase) * 2,
              width: 110 * widthScale,
              height: 8 + ripple * 4,
              borderRadius: 10,
              backgroundColor: hexToRgba(index % 2 === 0 ? color : secondary, alpha),
            }}
          />
        );
      })}
    </View>
  );
};

const MoonlightStepMarksEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, activeFlags, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const primary = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const p1 = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 0, 750));
  const p2 = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 850, 1550));
  const p3 = clamp01(v3Phase({ activeFlags, now }, "rail_touched", 1600, 2400));

  const blocks = [
    { left: 36, top: 82, width: 92, height: 26, progress: p1 },
    { left: 168, top: 78, width: 70, height: 32, progress: p2 },
    { left: 328, top: 90, width: 76, height: 24, progress: p3 },
  ];

  return (
    <View style={[{ position: "absolute" }, frame]}>
      {blocks.map((block, index) => (
        <View
          key={`step-mark-${index}`}
          style={{
            position: "absolute",
            left: block.left,
            top: block.top - block.progress * 3,
            width: block.width,
            height: block.height,
            backgroundColor: hexToRgba(index === 1 ? secondary : primary, 0.06 + block.progress * 0.36),
            borderRadius: 4,
            borderWidth: 1,
            borderColor: hexToRgba(primary, block.progress * 0.42),
          }}
        />
      ))}
    </View>
  );
};

const TubeTensionGlowEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, activeFlags, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const primary = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const progress = v3EaseOut(v3Progress({ activeFlags, now }, "rail_touched", { durationMs: effect.durationMs ?? 2200 }));

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 88,
          top: 120,
          width: 128 + progress * 22,
          height: 6,
          borderRadius: 4,
          backgroundColor: hexToRgba(primary, 0.22 + progress * 0.42),
          transform: [{ rotate: `${-9 - progress * 12}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 112,
          top: 42 + progress * 24,
          width: 12,
          height: 136,
          borderRadius: 6,
          backgroundColor: hexToRgba(secondary, 0.14 + progress * 0.26),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 124 + progress * 4,
          top: 104,
          width: 56,
          height: 28,
          borderRadius: 14,
          backgroundColor: hexToRgba(primary, 0.12 + progress * 0.24),
        }}
      />
    </View>
  );
};

const WardToCabinCloseEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, activeFlags, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const shade = effect.color ?? palette.shadow;
  const line = effect.secondaryColor ?? palette.accent;
  const progress = v3EaseInOut(v3Progress({ activeFlags, now }, "cabin_closed", { durationMs: effect.durationMs ?? 1800 }));

  return (
    <View style={[{ position: "absolute" }, frame]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 120 * progress,
          height: frame.height,
          backgroundColor: hexToRgba(shade, 0.1 + progress * 0.26),
        }}
      />
      <View
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: 132 * progress,
          height: frame.height,
          backgroundColor: hexToRgba(shade, 0.12 + progress * 0.28),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 586,
          top: 42,
          width: 98 * progress,
          height: 96 * progress,
          borderWidth: 2,
          borderColor: hexToRgba(line, progress * 0.5),
        }}
      />
    </View>
  );
};

const WheelRewindOpenEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, activeFlags, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const primary = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const progress = v3EaseInOut(v3Progress({ activeFlags, now }, "wheel_rewound", { durationMs: effect.durationMs ?? 1800 }));
  const loop = v3Loop({ now }, 1100);

  return (
    <View style={[{ position: "absolute" }, frame]}>
      {[0, 1, 2, 3].map((index) => {
        const size = 26 + index * 12 + progress * 20;
        const alpha = Math.max(0, 0.36 - index * 0.08);
        return (
          <View
            key={`rewind-ring-${index}`}
            style={{
              position: "absolute",
              left: frame.width / 2 - size / 2,
              top: frame.height / 2 - size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 2,
              borderColor: hexToRgba(index % 2 === 0 ? primary : secondary, alpha * progress),
              transform: [{ rotate: `${loop * 360 * (index % 2 === 0 ? -1 : 1)}deg` }],
            }}
          />
        );
      })}
    </View>
  );
};

const SheetLightSnowEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, helpers, palette, activeFlags, now } = context;
  const frame = helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const count = effect.count ?? 28;
  const primary = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const started = clamp01(v3Progress({ activeFlags, now }, "roof_reached", { durationMs: 1200 }));

  return (
    <View style={[{ position: "absolute" }, frame]}>
      {Array.from({ length: count }).map((_, index) => {
        const loop = v3Loop({ now }, 4200 + (index % 5) * 260, index * 137);
        const x = ((index * 41) % Math.max(1, frame.width - 16)) + (index % 3) * 6;
        const y = -12 + loop * (frame.height + 24);
        const size = 3 + (index % 4);
        return (
          <View
            key={`sheet-snow-${index}`}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: 8 + (index % 3) * 4,
              borderRadius: 4,
              backgroundColor: hexToRgba(index % 2 === 0 ? primary : secondary, started * (0.16 + (1 - loop) * 0.28)),
            }}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "moon-drip-ward-elevator-v3-narrative-lab",
  gameId: "moon-drip-ward-elevator-v3-narrative-lab",
  needsContinuousClock: true,
  objectSprites: {
    ward_elevator_shell: (context) => {
      normalizedWalkableZones(context);
      anchorRect(context, "ward_shell_anchor");
      return <WardShellSprite {...context} />;
    },
    moon_iv_bag: (context) => {
      anchorRect(context, context.level.id === "ward_shell" ? "moon_iv_anchor" : "roof_moon_anchor");
      return <MoonIvBagSprite {...context} />;
    },
    nurse_shadow_wheelchair: (context) => {
      anchorRect(context, "door_slit_anchor");
      return <NurseShadowSprite {...context} />;
    },
    rooftop_bed_rows: (context) => {
      normalizedWalkableZones(context);
      anchorRect(context, "rooftop_anchor");
      return <RooftopBedsSprite {...context} />;
    },
  },
  effectTypes: {
    floor_drip_ripple: (context) => {
      normalizedWalkableZones(context);
      return <FloorDripRippleEffect {...context} />;
    },
    moonlight_step_marks: (context) => <MoonlightStepMarksEffect {...context} />,
    tube_tension_glow: (context) => <TubeTensionGlowEffect {...context} />,
    ward_to_cabin_close: (context) => <WardToCabinCloseEffect {...context} />,
    wheel_rewind_open: (context) => <WheelRewindOpenEffect {...context} />,
    sheet_light_snow: (context) => <SheetLightSnowEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "bed_rail_hotspot") return "触摸";
    if (object.id === "door_slit_hotspot") return "靠近";
    if (object.id === "drip_wheel_hotspot") return "转动";
    if (object.id === "roof_threshold_mark") return "迈出";
    return undefined;
  },
};
