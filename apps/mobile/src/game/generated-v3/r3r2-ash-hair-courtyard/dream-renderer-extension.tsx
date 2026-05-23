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
  v3Progress,
} from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const getAnchors = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
) =>
  (
    (level as {
      geometryAnchors?: Array<{
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
      }>;
    }).geometryAnchors ?? []
  ) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;

const getAnchor = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
  id: string,
) => getAnchors(level).find((anchor) => anchor.id === id);

const wetLineDropProgress = (
  context: Pick<DreamObjectRenderContext, "activeFlags" | "now">,
  floorIndex: number,
) =>
  v3EaseInOut(
    v3Progress(context, "tongs_touched", {
      durationMs: 2800,
      delayMs: floorIndex * 420,
    }),
  );

const localColor = (value: string | undefined, fallback: string) => value ?? fallback;

const CourtyardSpaceSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now, playerCenterX } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const balconyWall = getAnchor(context.level, "balcony_wall") ?? {
    x: 118,
    y: 54,
    width: 572,
    height: 282,
  };
  const doorFrame = getAnchor(context.level, "door_frame") ?? {
    x: 734,
    y: 246,
    width: 82,
    height: 132,
  };
  const stoveAnchor = getAnchor(context.level, "stove_anchor") ?? {
    x: 410,
    y: 292,
    width: 132,
    height: 146,
  };

  const doorHold = activeFlags.door_holds ? 1 : 0;
  const approach = clamp01((playerCenterX - 620) / 150);
  const recedeFlag = v3Progress(context, "door_recedes", { durationMs: 1100 });
  const doorRetreat = (1 - doorHold) * Math.max(approach * 0.55, recedeFlag) * 30;
  const warmPulse = 0.65 + 0.35 * v3EaseInOut(v3Loop({ now }, 2400));

  const floorDrops = [0, 1, 2].map((index) => wetLineDropProgress(context, index));

  const foregroundNearDrop =
    activeFlags.tongs_touched !== undefined
      ? v3EaseOut(v3Progress(context, "tongs_touched", { durationMs: 3200, delayMs: 1080 }))
      : 0;

  const slitWidth = 12;
  const slitLeft = 26;
  const slitTop = 16;
  const slitHeight = 98;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: palette.skyBottom,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 252 * scale,
          width: object.width * scale,
          height: 210 * scale,
          backgroundColor: "#4e4a47",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 92 * scale,
          top: 46 * scale,
          width: 628 * scale,
          height: 304 * scale,
          backgroundColor: "#44464b",
          borderLeftWidth: 10 * scale,
          borderRightWidth: 12 * scale,
          borderTopWidth: 8 * scale,
          borderColor: "#2a2c30",
        }}
      />

      {[
        { top: 88, height: 52 },
        { top: 152, height: 52 },
        { top: 216, height: 52 },
      ].map((tier, index) => (
        <React.Fragment key={`balcony-tier-${index}`}>
          <View
            style={{
              position: "absolute",
              left: balconyWall.x * scale,
              top: tier.top * scale,
              width: balconyWall.width * scale,
              height: tier.height * scale,
              backgroundColor: index === 0 ? "#55585d" : index === 1 ? "#51545a" : "#4d5056",
            }}
          />
          {Array.from({ length: 7 }).map((_, bay) => (
            <View
              key={`balcony-post-${index}-${bay}`}
              style={{
                position: "absolute",
                left: (balconyWall.x + 22 + bay * 76) * scale,
                top: (tier.top + 2) * scale,
                width: 8 * scale,
                height: 48 * scale,
                backgroundColor: "#3a3c40",
              }}
            />
          ))}
          <View
            style={{
              position: "absolute",
              left: balconyWall.x * scale,
              top: (tier.top + 38) * scale,
              width: balconyWall.width * scale,
              height: 8 * scale,
              backgroundColor: "#232427",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: balconyWall.x * scale,
              top: (tier.top + 46) * scale,
              width: balconyWall.width * scale,
              height: 6 * scale,
              backgroundColor: "#6e706f",
              opacity: 0.28,
            }}
          />
        </React.Fragment>
      ))}

      <View
        style={{
          position: "absolute",
          left: balconyWall.x * scale,
          top: 76 * scale,
          width: balconyWall.width * scale,
          height: 252 * scale,
          overflow: "hidden",
        }}
      >
        {[0, 1, 2].map((floorIndex) => {
          const baseY = 12 + floorIndex * 64;
          const drop = floorDrops[floorIndex] * (104 + floorIndex * 16);
          return Array.from({ length: 8 }).map((_, strandIndex) => {
            const offsetX = 18 + strandIndex * 66 + ((floorIndex + strandIndex) % 3) * 8;
            const width = strandIndex % 3 === 0 ? 5 : strandIndex % 3 === 1 ? 4 : 3;
            const length = 42 + ((floorIndex + strandIndex) % 4) * 16 + drop;
            const sway = v3Oscillate({ now }, 3100 + strandIndex * 170, 1.5, floorIndex * 210 + strandIndex * 120);
            return (
              <React.Fragment key={`strand-${floorIndex}-${strandIndex}`}>
                <View
                  style={{
                    position: "absolute",
                    left: (offsetX + sway) * scale,
                    top: baseY * scale,
                    width: width * scale,
                    height: length * scale,
                    backgroundColor: "#121114",
                    borderRadius: 3 * scale,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: (offsetX + width) * scale,
                    top: (baseY + Math.max(12, length - 18)) * scale,
                    width: 2 * scale,
                    height: 8 * scale,
                    backgroundColor: "#8e9197",
                    opacity: 0.16 + 0.12 * floorDrops[floorIndex],
                    borderRadius: 1 * scale,
                  }}
                />
              </React.Fragment>
            );
          });
        })}
      </View>

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 430 * scale,
          width: object.width * scale,
          height: 2 * scale,
          backgroundColor: "#1d1c1f",
          opacity: 0.5,
        }}
      />

      {Array.from({ length: 60 }).map((_, index) => {
        const x = index * 16;
        return (
          <View
            key={`tile-v-${index}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: 432 * scale,
              width: 1 * scale,
              height: 108 * scale,
              backgroundColor: index % 4 === 0 ? "#3d3936" : "#504b47",
              opacity: index % 4 === 0 ? 0.55 : 0.28,
            }}
          />
        );
      })}

      {Array.from({ length: 6 }).map((_, row) => (
        <View
          key={`tile-h-${row}`}
          style={{
            position: "absolute",
            left: 0,
            top: (432 + row * 16) * scale,
            width: object.width * scale,
            height: 1 * scale,
            backgroundColor: row % 2 === 0 ? "#6d6762" : "#433f3c",
            opacity: row % 2 === 0 ? 0.22 : 0.18,
          }}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: (stoveAnchor.x + 52) * scale,
          top: (stoveAnchor.y + 82) * scale,
          width: 8 * scale,
          height: 66 * scale,
          backgroundColor: "#2a2628",
          opacity: 0.34,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: (doorFrame.x - doorRetreat) * scale,
          top: doorFrame.y * scale,
          width: doorFrame.width * scale,
          height: doorFrame.height * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 82 * scale,
            height: 132 * scale,
            backgroundColor: "#2b292d",
            borderWidth: 6 * scale,
            borderColor: "#1b1a1d",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 8 * scale,
            width: 66 * scale,
            height: 116 * scale,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 22 * scale,
              top: 0,
              width: 52 * scale,
              height: 116 * scale,
              backgroundColor: "#3e3428",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: slitLeft * scale,
              top: slitTop * scale,
              width: slitWidth * scale,
              height: slitHeight * scale,
              backgroundColor: palette.glow,
              opacity: 0.58 + 0.18 * warmPulse,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: (slitLeft - 8) * scale,
              top: 76 * scale,
              width: 30 * scale,
              height: 34 * scale,
              backgroundColor: palette.accent,
              opacity: 0.16 + 0.16 * warmPulse,
            }}
          />
        </View>
        <View
          style={{
            position: "absolute",
            left: 16 * scale,
            top: 118 * scale,
            width: 54 * scale,
            height: 6 * scale,
            backgroundColor: "#2b2218",
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: (doorFrame.x - 28 - doorRetreat) * scale,
          top: (doorFrame.y + 124) * scale,
          width: 112 * scale,
          height: 16 * scale,
          backgroundColor: palette.glow,
          opacity: 0.08 + 0.08 * warmPulse,
        }}
      />

      {[0, 1, 2].map((index) => (
        <View
          key={`near-line-${index}`}
          style={{
            position: "absolute",
            left: (88 + index * 34) * scale,
            top: (48 + index * 18) * scale,
            width: (5 - index) * scale,
            height: (86 + foregroundNearDrop * 128 + index * 24) * scale,
            backgroundColor: "#151317",
            opacity: 0.34 + index * 0.08,
            borderRadius: 3 * scale,
          }}
        />
      ))}
    </View>
  );
};

const StoveBody = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 20 * scale,
          width: 96 * scale,
          height: 108 * scale,
          backgroundColor: "#4a4441",
          borderWidth: 5 * scale,
          borderColor: "#272326",
          borderRadius: 6 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 32 * scale,
          top: 0,
          width: 66 * scale,
          height: 34 * scale,
          backgroundColor: "#3e3937",
          borderWidth: 4 * scale,
          borderColor: "#232124",
          borderRadius: 18 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 42 * scale,
          top: 10 * scale,
          width: 46 * scale,
          height: 12 * scale,
          backgroundColor: "#151316",
          borderRadius: 8 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 10 * scale,
          top: 122 * scale,
          width: 112 * scale,
          height: 14 * scale,
          backgroundColor: "#201e21",
          borderRadius: 6 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 24 * scale,
          top: 36 * scale,
          width: 16 * scale,
          height: 70 * scale,
          backgroundColor: "#59524d",
          opacity: 0.32,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 74 * scale,
          top: 48 * scale,
          width: 20 * scale,
          height: 42 * scale,
          borderWidth: 3 * scale,
          borderColor: palette.shadow,
          borderRadius: 12 * scale,
        }}
      />
    </View>
  );
};

const AshStream = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const intensified = v3EaseInOut(v3Progress(context, "tongs_touched", { durationMs: 2600 }));
  const dripLoop = v3Loop({ now }, 1700);
  const falling = 8 + dripLoop * 20;
  const widthPulse = 1 + 2 * v3EaseInOut(v3Loop({ now }, 2200, 300));

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 16 * scale,
          top: 0,
          width: 8 * scale,
          height: 38 * scale,
          backgroundColor: "#2b282b",
          borderRadius: 4 * scale,
          opacity: 0.8,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (18 - widthPulse * 0.5) * scale,
          top: 20 * scale,
          width: widthPulse * scale,
          height: 30 * scale,
          backgroundColor: "#171518",
          opacity: 0.9,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 17 * scale,
          top: falling * scale,
          width: 3 * scale,
          height: 10 * scale,
          backgroundColor: "#363235",
          borderRadius: 2 * scale,
          opacity: 0.58,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 9 * scale,
          top: 44 * scale,
          width: 22 * scale,
          height: 10 * scale,
          backgroundColor: "#222023",
          borderRadius: 5 * scale,
          opacity: 0.72 + intensified * 0.2,
        }}
      />
      {activeFlags.tongs_touched !== undefined && (
        <>
          <View
            style={{
              position: "absolute",
              left: 12 * scale,
              top: 52 * scale,
              width: (6 + intensified * 14) * scale,
              height: 3 * scale,
              backgroundColor: "#242124",
              opacity: 0.9,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 14 * scale,
              top: 58 * scale,
              width: (10 + intensified * 18) * scale,
              height: 2 * scale,
              backgroundColor: "#3b3534",
              opacity: 0.6,
            }}
          />
        </>
      )}
    </View>
  );
};

const IronTongs = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const touched = activeFlags.tongs_touched !== undefined;
  const highlight = touched ? 0.18 : 0.08;
  const tilt = touched ? -8 : -18 + v3Oscillate({ now }, 4200, 1.2, 600);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 8 * scale,
          width: 44 * scale,
          height: 3 * scale,
          backgroundColor: "#2c2a2d",
          transform: [{ rotate: `${tilt}deg` }],
          transformOrigin: "left center" as never,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 13 * scale,
          width: 42 * scale,
          height: 3 * scale,
          backgroundColor: "#403b3e",
          transform: [{ rotate: `${tilt + 5}deg` }],
          transformOrigin: "left center" as never,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 46 * scale,
          top: 1 * scale,
          width: 10 * scale,
          height: 10 * scale,
          borderWidth: 2 * scale,
          borderColor: "#5e5654",
          borderRadius: 5 * scale,
          opacity: 0.7,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 8 * scale,
          top: 16 * scale,
          width: 30 * scale,
          height: 8 * scale,
          backgroundColor: "#8a7b66",
          opacity: highlight,
          borderRadius: 4 * scale,
        }}
      />
    </View>
  );
};

const SlippersPair = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const step = v3EaseOut(v3Progress(context, "slippers_revealed", { durationMs: 1200 }));
  const stride = 10 * step;
  const rise = 3 * step;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: (7 + stride * 0.4) * scale,
          top: (24 - rise * 0.5) * scale,
          width: 18 * scale,
          height: 28 * scale,
          backgroundColor: "#c8baa2",
          borderRadius: 9 * scale,
          borderTopLeftRadius: 5 * scale,
          borderTopRightRadius: 5 * scale,
          borderWidth: 2 * scale,
          borderColor: "#6f6256",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (28 + stride) * scale,
          top: (22 - rise) * scale,
          width: 18 * scale,
          height: 28 * scale,
          backgroundColor: "#c3b59d",
          borderRadius: 9 * scale,
          borderTopLeftRadius: 5 * scale,
          borderTopRightRadius: 5 * scale,
          borderWidth: 2 * scale,
          borderColor: "#695d52",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 4 * scale,
          top: 46 * scale,
          width: 46 * scale,
          height: 6 * scale,
          backgroundColor: "#2d241a",
          opacity: 0.22 + 0.2 * step,
          borderRadius: 3 * scale,
        }}
      />
    </View>
  );
};

const WarmDoorGlow = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, palette } = context;
  const progress = v3EaseInOut(
    v3Progress(context, "door_recedes", { durationMs: effect.durationMs ?? 1800 }),
  );
  const width = effect.width * scale;
  const height = effect.height * scale;
  const color = localColor(effect.color, palette.glow);
  const secondary = localColor(effect.secondaryColor, palette.accent);

  const doorHold = activeFlags.door_holds ? 1 : 0;
  const retreat = (1 - doorHold) * progress * 30;

  return (
    <View
      style={{
        position: "absolute",
        left: (effect.x - retreat) * scale,
        top: effect.y * scale,
        width,
        height,
        pointerEvents: "none",
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 26 * scale,
          width: 72 * scale,
          height: 128 * scale,
          backgroundColor: color,
          opacity: 0.1 + 0.1 * progress,
          borderRadius: 18 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 36 * scale,
          top: 42 * scale,
          width: 24 * scale,
          height: 94 * scale,
          backgroundColor: color,
          opacity: 0.2 + 0.18 * progress,
          borderRadius: 8 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 20 * scale,
          top: 120 * scale,
          width: 84 * scale,
          height: 18 * scale,
          backgroundColor: secondary,
          opacity: 0.12 + 0.1 * progress,
          borderRadius: 10 * scale,
        }}
      />
    </View>
  );
};

const AshSeamDarkening = (context: DreamEffectRenderContext) => {
  const { effect, scale, palette, now } = context;
  const progress = v3EaseInOut(
    v3Progress(context, "tongs_touched", { durationMs: effect.durationMs ?? 2600 }),
  );
  const color = localColor(effect.color, palette.shadow);
  const secondary = localColor(effect.secondaryColor, palette.tileMid);
  const pulse = v3EaseInOut(v3Loop({ now }, 2400, 200));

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
      {[
        { left: 0, top: 18, width: 56, thickness: 4 },
        { left: 48, top: 34, width: 64, thickness: 4 },
        { left: 106, top: 48, width: 72, thickness: 4 },
        { left: 174, top: 62, width: 64, thickness: 4 },
        { left: 232, top: 76, width: 58, thickness: 4 },
      ].map((segment, index) => {
        const segProgress = clamp01((progress - index * 0.12) / 0.58);
        return (
          <React.Fragment key={`ash-segment-${index}`}>
            <View
              style={{
                position: "absolute",
                left: segment.left * scale,
                top: segment.top * scale,
                width: segment.width * segProgress * scale,
                height: segment.thickness * scale,
                backgroundColor: color,
                opacity: 0.88,
                borderRadius: 2 * scale,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (segment.left + 2) * scale,
                top: (segment.top + 1) * scale,
                width: Math.max(0, segment.width * segProgress - 6) * scale,
                height: 1.5 * scale,
                backgroundColor: secondary,
                opacity: 0.22 + 0.06 * pulse,
              }}
            />
          </React.Fragment>
        );
      })}
      <View
        style={{
          position: "absolute",
          left: (8 + progress * 252) * scale,
          top: (14 + progress * 62) * scale,
          width: 8 * scale,
          height: 8 * scale,
          backgroundColor: color,
          opacity: 0.28 + 0.18 * pulse,
          borderRadius: 4 * scale,
        }}
      />
    </View>
  );
};

const WetLineDripSheen = (context: DreamEffectRenderContext) => {
  const { effect, scale, palette, now } = context;
  const progress = v3EaseInOut(
    v3Progress(context, "tongs_touched", { durationMs: effect.durationMs ?? 3200 }),
  );
  const dark = localColor(effect.color, palette.shadow);
  const sheen = localColor(effect.secondaryColor, palette.tileLight);
  const count = effect.count ?? 18;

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
      {Array.from({ length: count }).map((_, index) => {
        const lane = index % 6;
        const tier = Math.floor(index / 6);
        const localPhase = clamp01((progress - tier * 0.18) / 0.66);
        const drift = v3Loop({ now }, 1600 + index * 70, index * 90);
        const drop = localPhase * (22 + tier * 16) + drift * 6;
        const x = 14 + lane * 88 + (index % 2) * 12;
        const y = 10 + tier * 64;
        return (
          <React.Fragment key={`drip-sheen-${index}`}>
            <View
              style={{
                position: "absolute",
                left: x * scale,
                top: (y + drop) * scale,
                width: 2 * scale,
                height: (10 + tier * 6) * scale,
                backgroundColor: dark,
                opacity: 0.42 + 0.22 * localPhase,
                borderRadius: 1 * scale,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (x + 2) * scale,
                top: (y + drop + 2) * scale,
                width: 1 * scale,
                height: (8 + tier * 5) * scale,
                backgroundColor: sheen,
                opacity: 0.12 + 0.12 * localPhase,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (x - 1) * scale,
                top: (y + drop + 12 + tier * 4) * scale,
                width: 4 * scale,
                height: 4 * scale,
                backgroundColor: sheen,
                opacity: 0.08 + 0.12 * localPhase,
                borderRadius: 2 * scale,
              }}
            />
          </React.Fragment>
        );
      })}
    </View>
  );
};

const ThresholdHushGlow = (context: DreamEffectRenderContext) => {
  const { effect, scale, palette } = context;
  const progress = v3EaseOut(
    v3Progress(context, "slippers_revealed", { durationMs: effect.durationMs ?? 1400 }),
  );
  const color = localColor(effect.color, palette.glow);
  const secondary = localColor(effect.secondaryColor, palette.text);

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
          left: 6 * scale,
          top: 24 * scale,
          width: 56 * scale,
          height: 28 * scale,
          backgroundColor: color,
          opacity: 0.12 + 0.16 * progress,
          borderRadius: 14 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 12 * scale,
          width: 26 * scale,
          height: 18 * scale,
          backgroundColor: secondary,
          opacity: 0.06 + 0.08 * progress,
          borderRadius: 9 * scale,
        }}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r2-ash-hair-courtyard-lab",
  gameId: "r3r2-ash-hair-courtyard-lab",
  needsContinuousClock: true,
  objectSprites: {
    courtyard_space_system: (context) => <CourtyardSpaceSystem {...context} />,
    stove_body: (context) => <StoveBody {...context} />,
    ash_stream: (context) => <AshStream {...context} />,
    iron_tongs: (context) => <IronTongs {...context} />,
    slippers_pair: (context) => <SlippersPair {...context} />,
  },
  effectTypes: {
    warm_door_glow: (context) => <WarmDoorGlow {...context} />,
    ash_seam_darkening: (context) => <AshSeamDarkening {...context} />,
    wet_line_drip_sheen: (context) => <WetLineDripSheen {...context} />,
    threshold_hush_glow: (context) => <ThresholdHushGlow {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "iron-tongs") return "触碰";
    if (object.id === "door-recede-approach") return "靠近";
    if (object.id === "door-hold-range") return "等待";
    if (object.id === "slippers-threshold-hotspot") return "注视";
    return undefined;
  },
};
