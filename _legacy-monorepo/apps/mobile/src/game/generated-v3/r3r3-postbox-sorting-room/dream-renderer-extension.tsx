import React from "react";
import { Text, View } from "react-native";
import {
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
  v3Yoyo,
} from "../../pixel-dream-v3-motion";

type RectLike = { x: number; y: number; width: number; height: number };
type WalkableZoneLike = {
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
  anchorId?: string;
  visibleWhenFlag?: string;
};
type AnchorLike = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};
type FrameLike = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const getWalkableZones = (context: DreamObjectRenderContext | DreamEffectRenderContext): WalkableZoneLike[] =>
  ((context.level.walkableZones ?? []) as WalkableZoneLike[]);

const getAnchors = (context: DreamObjectRenderContext | DreamEffectRenderContext): AnchorLike[] =>
  (((context.level as { geometryAnchors?: AnchorLike[] }).geometryAnchors ?? []) as AnchorLike[]);

const getFrames = (context: DreamObjectRenderContext | DreamEffectRenderContext): FrameLike[] =>
  (((context.level as { occludingFrames?: FrameLike[] }).occludingFrames ?? []) as FrameLike[]);

const findAnchor = (context: DreamObjectRenderContext | DreamEffectRenderContext, id: string) =>
  getAnchors(context).find((anchor) => anchor.id === id);

const findFrame = (context: DreamObjectRenderContext | DreamEffectRenderContext, id: string) =>
  getFrames(context).find((frame) => frame.id === id);

const localize = (rect: RectLike, parent: { x: number; y: number }) => ({
  left: rect.x - parent.x,
  top: rect.y - parent.y,
  width: rect.width,
  height: rect.height,
});

const EnvelopeFish = ({
  left,
  top,
  width,
  height,
  color,
  border,
  scale,
  tiltDeg = 0,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
  border: string;
  scale: number;
  tiltDeg?: number;
}) => (
  <View
    style={{
      position: "absolute",
      left: left * scale,
      top: top * scale,
      width: width * scale,
      height: height * scale,
      transform: [{ rotate: `${tiltDeg}deg` }],
    }}
  >
    <View
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: width * 0.76 * scale,
        height: height * scale,
        backgroundColor: color,
        borderWidth: Math.max(1, scale),
        borderColor: border,
        borderRadius: 2 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        width: width * 0.34 * scale,
        height: height * scale,
        backgroundColor: color,
        borderTopWidth: Math.max(1, scale),
        borderRightWidth: Math.max(1, scale),
        borderBottomWidth: Math.max(1, scale),
        borderColor: border,
        transform: [{ skewY: "-28deg" }],
      }}
    />
  </View>
);

const HallShellSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#655d57",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 18 * scale,
          width: object.width * scale,
          height: 118 * scale,
          backgroundColor: "#7d746c",
          opacity: 0.35,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 32 * scale,
          top: 92 * scale,
          width: 48 * scale,
          height: 258 * scale,
          backgroundColor: "#524844",
          borderRadius: 14 * scale,
          opacity: 0.8,
        }}
      />
      <View
        style={{
          position: "absolute",
          right: 40 * scale,
          top: 84 * scale,
          width: 34 * scale,
          height: 270 * scale,
          backgroundColor: "#564a44",
          borderRadius: 12 * scale,
          opacity: 0.72,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 154 * scale,
          width: object.width * scale,
          height: 170 * scale,
          backgroundColor: "#6d635b",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 172 * scale,
          top: 286 * scale,
          width: 322 * scale,
          height: 110 * scale,
          backgroundColor: palette.tileLight,
          borderTopWidth: 6 * scale,
          borderColor: "#8f6e5b",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 168 * scale,
          top: 378 * scale,
          width: 334 * scale,
          height: 16 * scale,
          backgroundColor: "#5c463c",
          opacity: 0.72,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 196 * scale,
          top: 298 * scale,
          width: 90 * scale,
          height: 8 * scale,
          backgroundColor: "#eadfcf",
          opacity: 0.65,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 430 * scale,
          width: object.width * scale,
          height: 110 * scale,
          backgroundColor: "#433634",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 444 * scale,
          width: object.width * scale,
          height: 12 * scale,
          backgroundColor: "#2e2323",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 78 * scale,
          height: object.height * scale,
          backgroundColor: "#3c3433",
          opacity: 0.2,
        }}
      />
      <View
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: 70 * scale,
          height: object.height * scale,
          backgroundColor: "#2f2929",
          opacity: 0.22,
        }}
      />
    </View>
  );
};

const MouthWallSystemSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const inhale = v3Progress({ activeFlags, now }, "stamp_raised", { durationMs: 850 });
  const inhalePulse = v3Yoyo(v3Loop({ now }, 1600));
  const slitOpen = v3Progress({ activeFlags, now }, "slit_revealed", { durationMs: 900 });
  const flipProgress = v3Progress({ activeFlags, now }, "wall_flipped", { durationMs: 1300 });
  const revealFish = clamp01(v3Phase({ activeFlags, now }, "slit_revealed", 220, 1100));
  const mouthFrame = findFrame(context, "mouth-wall-frame") ?? {
    id: "mouth-wall-frame",
    x: 430,
    y: 88,
    width: 346,
    height: 288,
  };
  const slitAnchor = findAnchor(context, "slit-threshold-anchor") ?? {
    id: "slit-threshold-anchor",
    x: 500,
    y: 214,
    width: 176,
    height: 70,
  };
  const slitLocal = localize(slitAnchor, { x: object.x, y: object.y });
  const frameLocal = localize(mouthFrame, { x: object.x, y: object.y });
  const zones = getWalkableZones(context);
  const steps = zones.filter((zone) => zone.id.startsWith("flipped-wall-step"));
  const seamNarrow = 1 - 0.08 * inhale * (0.6 + 0.4 * inhalePulse);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#8f2726",
          borderRadius: 16 * scale,
          borderWidth: 6 * scale,
          borderColor: "#6b1718",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 18 * scale,
          width: (object.width - 36) * scale,
          height: (object.height - 20) * scale,
          backgroundColor: "#a9302d",
          borderRadius: 14 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 30 * scale,
          top: 34 * scale,
          width: 236 * scale,
          height: 88 * scale,
          backgroundColor: "#c05d42",
          opacity: 0.16,
          borderRadius: 44 * scale,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 36 * scale,
          top: 226 * scale,
          width: 296 * scale,
          height: 16 * scale,
          backgroundColor: "#6d1717",
          opacity: 0.36 + 0.34 * (1 - flipProgress),
          borderRadius: 8 * scale,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: frameLocal.left * scale,
          top: frameLocal.top * scale,
          width: frameLocal.width * scale,
          height: frameLocal.height * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 44 * scale,
            top: 54 * scale,
            width: 238 * scale,
            height: 92 * scale,
            backgroundColor: "#bc3a31",
            opacity: 0.12,
            borderRadius: 46 * scale,
          }}
        />

        <View
          style={{
            position: "absolute",
            left: (slitLocal.left + 6) * scale,
            top: (slitLocal.top + 22 - 3 * inhale) * scale,
            width: (slitLocal.width - 12) * scale,
            height: Math.max(8, 18 * seamNarrow + 26 * slitOpen) * scale,
            backgroundColor: slitOpen > 0.02 ? palette.glow : "#5b1014",
            borderRadius: 18 * scale,
            borderWidth: slitOpen > 0.02 ? 2 * scale : 1 * scale,
            borderColor: slitOpen > 0.02 ? "#fff0a3" : "#7a1216",
            opacity: 0.88 + 0.1 * inhale,
            shadowColor: palette.glow,
            shadowOpacity: 0.5,
            shadowRadius: 12 * scale,
          }}
        />

        {slitOpen > 0.01 ? (
          <View
            style={{
              position: "absolute",
              left: (slitLocal.left + 10) * scale,
              top: (slitLocal.top + 18) * scale,
              width: (slitLocal.width - 20) * scale,
              height: (slitLocal.height - 20) * scale,
              overflow: "hidden",
            }}
          >
            {Array.from({ length: 7 }).map((_, index) => {
              const loop = v3Loop({ now }, 2400, index * 240);
              const x = -34 + loop * 220;
              const y = 4 + (index % 3) * 10 + ((index + 1) % 2) * 4;
              const opacity = 0.25 + 0.65 * revealFish;
              return (
                <View
                  key={`slit-envelope-${index}`}
                  style={{
                    position: "absolute",
                    left: x * scale,
                    top: y * scale,
                    opacity,
                  }}
                >
                  <EnvelopeFish
                    left={0}
                    top={0}
                    width={22 + (index % 2) * 5}
                    height={10}
                    color={index % 2 === 0 ? "#f7e6b4" : "#f2d980"}
                    border="#9f6f1a"
                    scale={scale}
                    tiltDeg={index % 2 === 0 ? -3 : 3}
                  />
                </View>
              );
            })}
          </View>
        ) : null}

        <View
          style={{
            position: "absolute",
            left: 60 * scale,
            top: 126 * scale,
            width: 220 * scale,
            height: 10 * scale,
            backgroundColor: "#6a1115",
            borderRadius: 5 * scale,
            transform: [{ scaleX: seamNarrow }],
            opacity: 1 - slitOpen * 0.45,
          }}
        />
      </View>

      {flipProgress > 0.01 ? (
        <>
          <View
            style={{
              position: "absolute",
              left: 44 * scale,
              top: 198 * scale,
              width: 282 * scale,
              height: 94 * scale,
              backgroundColor: "#6d1a1a",
              opacity: 0.18 + 0.34 * flipProgress,
              transform: [{ skewX: "-24deg" }, { translateX: 28 * scale * flipProgress }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 72 * scale,
              top: 134 * scale,
              width: 206 * scale,
              height: 110 * scale,
              backgroundColor: "#571214",
              opacity: 0.18 + 0.52 * flipProgress,
              borderRadius: 10 * scale,
            }}
          />
          {steps.map((zone) => {
            const stepLocal = localize(
              { x: zone.x, y: zone.y, width: zone.width, height: zone.height ?? 12 },
              { x: object.x, y: object.y },
            );
            const stepReveal = v3Progress({ activeFlags, now }, "wall_flipped", {
              durationMs: 820,
              delayMs: zone.enableDelayMs ?? 0,
            });
            const eased = v3EaseOut(stepReveal);
            return (
              <View
                key={zone.id}
                style={{
                  position: "absolute",
                  left: stepLocal.left * scale,
                  top: (stepLocal.top + (1 - eased) * 14) * scale,
                  width: stepLocal.width * scale,
                  height: stepLocal.height * scale,
                  backgroundColor: "#9b362c",
                  borderTopWidth: 3 * scale,
                  borderTopColor: "#e0a27f",
                  borderBottomWidth: 2 * scale,
                  borderBottomColor: "#5d1719",
                  opacity: eased,
                }}
              />
            );
          })}
        </>
      ) : null}

      <View
        style={{
          position: "absolute",
          left: 336 * scale,
          top: 14 * scale,
          width: 16 * scale,
          height: 280 * scale,
          backgroundColor: "#5d1c1c",
          opacity: 0.42 * (1 - flipProgress),
        }}
      />
    </View>
  );
};

const PostcardStackSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const lifted = clamp01(v3Phase({ activeFlags, now }, "stamp_raised", 0, 650));
  const slit = clamp01(v3Phase({ activeFlags, now }, "slit_revealed", 0, 500));
  const tremble = v3Oscillate({ now }, 150, 1.8);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      {Array.from({ length: 4 }).map((_, index) => {
        const wobble = lifted > 0 ? tremble * (1 + index * 0.12) : 0;
        return (
          <View
            key={`card-${index}`}
            style={{
              position: "absolute",
              left: (index * 4 + wobble) * scale,
              top: (10 + index * 3 - wobble * 0.18) * scale,
              width: (52 + (index % 2) * 2) * scale,
              height: 28 * scale,
              backgroundColor: index === 0 && slit > 0.3 ? "#efe0b2" : "#f3ece3",
              borderWidth: Math.max(1, scale),
              borderColor: "#bbaea0",
              borderRadius: 2 * scale,
              transform: [{ rotate: `${wobble * 0.8}deg` }],
            }}
          >
            {index === 0 && slit > 0.12 ? (
              <View
                style={{
                  position: "absolute",
                  right: 7 * scale,
                  top: 8 * scale,
                  width: 14 * scale,
                  height: 14 * scale,
                  borderRadius: 7 * scale,
                  borderWidth: 2 * scale,
                  borderColor: palette.accent,
                  opacity: slit,
                }}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
};

const RoundStampSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const lift = v3Progress({ activeFlags, now }, "stamp_raised", { durationMs: 700 });
  const settle = 1 - 0.1 * v3Yoyo(v3Loop({ now }, 2000));
  const riseY = 20 * v3EaseOut(lift);
  const tilt = -12 * v3EaseInOut(lift);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 16 * scale,
          top: (22 - riseY) * scale,
          width: 50 * scale,
          height: 58 * scale,
          transform: [{ rotate: `${tilt}deg` }, { scaleY: settle }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 16 * scale,
            top: 0,
            width: 18 * scale,
            height: 28 * scale,
            backgroundColor: "#7b5636",
            borderRadius: 8 * scale,
            borderWidth: Math.max(1, scale),
            borderColor: "#5f3e24",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 22 * scale,
            width: 34 * scale,
            height: 12 * scale,
            backgroundColor: "#946a43",
            borderRadius: 6 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 28 * scale,
            width: 50 * scale,
            height: 28 * scale,
            backgroundColor: "#615d64",
            borderRadius: 14 * scale,
            borderWidth: Math.max(1, scale),
            borderColor: "#3c3940",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 7 * scale,
            top: 34 * scale,
            width: 36 * scale,
            height: 12 * scale,
            backgroundColor: "#8d8892",
            borderRadius: 6 * scale,
            opacity: 0.58,
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 10 * scale,
          top: 74 * scale,
          width: 56 * scale,
          height: 8 * scale,
          backgroundColor: "#21191b",
          opacity: 0.22 * (1 - lift) + 0.18,
          borderRadius: 4 * scale,
        }}
      />
    </View>
  );
};

const SortingRoomSystemSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const nameReveal = v3Progress({ activeFlags, now }, "name_envelope_arrived", { durationMs: 1600 });
  const beltLoop = v3Loop({ now }, 2200);
  const frame = findFrame(context, "shell-mouth-frame") ?? {
    id: "shell-mouth-frame",
    x: 54,
    y: 76,
    width: 850,
    height: 326,
  };
  const frameLocal = localize(frame, { x: object.x, y: object.y });
  const outletAnchor = findAnchor(context, "outlet-lip-anchor") ?? {
    id: "outlet-lip-anchor",
    x: 758,
    y: 254,
    width: 116,
    height: 118,
  };
  const outletLocal = localize(outletAnchor, { x: object.x, y: object.y });
  const zones = getWalkableZones(context);
  const beltEdges = zones.filter((zone) => zone.id.startsWith("belt-edge-zone"));

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#6d2a28",
          borderRadius: 24 * scale,
          borderWidth: 8 * scale,
          borderColor: "#8f3733",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 20 * scale,
          top: 20 * scale,
          width: (object.width - 40) * scale,
          height: (object.height - 40) * scale,
          backgroundColor: "#4d1f21",
          borderRadius: 18 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: frameLocal.left * scale,
          top: frameLocal.top * scale,
          width: frameLocal.width * scale,
          height: frameLocal.height * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 44 * scale,
            top: 24 * scale,
            width: 660 * scale,
            height: 56 * scale,
            backgroundColor: palette.glow,
            opacity: 0.08,
            borderRadius: 28 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 40 * scale,
            top: 180 * scale,
            width: 646 * scale,
            height: 84 * scale,
            backgroundColor: "#111215",
            borderTopWidth: 3 * scale,
            borderTopColor: "#4a4b50",
            borderBottomWidth: 3 * scale,
            borderBottomColor: "#08090b",
          }}
        />
        {Array.from({ length: 16 }).map((_, index) => {
          const x = ((beltLoop * 96 + index * 54) % 920) - 80;
          return (
            <View
              key={`belt-band-${index}`}
              style={{
                position: "absolute",
                left: x * scale,
                top: 214 * scale,
                width: 26 * scale,
                height: 8 * scale,
                backgroundColor: index % 2 === 0 ? "#2e3136" : "#1d2024",
                opacity: 0.7,
                transform: [{ skewX: "-28deg" }],
              }}
            />
          );
        })}

        {Array.from({ length: 9 }).map((_, index) => {
          const loop = v3Loop({ now }, 3400, index * 300);
          const baseX = 74 + loop * 600;
          const laneY = index % 3 === 0 ? 170 : index % 3 === 1 ? 188 : 205;
          const push = nameReveal > 0 ? 18 * nameReveal * ((index % 3) - 1) : 0;
          const color = index % 3 === 0 ? "#dcb96d" : index % 3 === 1 ? "#e8e3d5" : "#c5847e";
          return (
            <EnvelopeFish
              key={`belt-envelope-${index}`}
              left={baseX}
              top={laneY + push}
              width={28}
              height={13}
              color={color}
              border="#6f4c3a"
              scale={scale}
              tiltDeg={index % 2 === 0 ? -2 : 2}
            />
          );
        })}

        <View
          style={{
            position: "absolute",
            left: outletLocal.left * scale,
            top: (outletLocal.top + 18) * scale,
            width: outletLocal.width * scale,
            height: 98 * scale,
            backgroundColor: "#2f1716",
            borderLeftWidth: 4 * scale,
            borderLeftColor: "#91443b",
            borderTopWidth: 3 * scale,
            borderTopColor: "#b95d4e",
          }}
        />

        <EnvelopeFish
          left={560 + (1 - nameReveal) * 164}
          top={188 - 8 * v3EaseOut(nameReveal)}
          width={34}
          height={15}
          color="#f3e8c7"
          border="#896940"
          scale={scale}
          tiltDeg={-2}
        />

        {nameReveal > 0.18 ? (
          <View
            style={{
              position: "absolute",
              left: (724 + (1 - nameReveal) * 10) * scale,
              top: 184 * scale,
              width: 44 * scale,
              height: 18 * scale,
              opacity: v3EaseOut(nameReveal),
            }}
          >
            <Text
              style={{
                color: "#5d4031",
                fontSize: 7 * scale,
                lineHeight: 8 * scale,
                textAlign: "center",
              }}
            >
              你的名字
            </Text>
          </View>
        ) : null}
      </View>

      {beltEdges.map((zone, index) => {
        const local = localize(
          { x: zone.x, y: zone.y, width: zone.width, height: zone.height ?? 12 },
          { x: object.x, y: object.y },
        );
        return (
          <View
            key={zone.id}
            style={{
              position: "absolute",
              left: local.left * scale,
              top: local.top * scale,
              width: local.width * scale,
              height: local.height * scale,
              backgroundColor: index === 2 ? "#4e555f" : "#434a53",
              borderTopWidth: 3 * scale,
              borderTopColor: "#8c949d",
            }}
          />
        );
      })}

      <View
        style={{
          position: "absolute",
          left: 704 * scale,
          top: 212 * scale,
          width: 128 * scale,
          height: 70 * scale,
          backgroundColor: "#7c312c",
          opacity: 0.18,
          borderRadius: 12 * scale,
        }}
      />
    </View>
  );
};

const PaperSuctionEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3Progress({ activeFlags, now }, "stamp_raised", { durationMs: 1200 });
  const glow = effect.color ?? palette.text;
  const pull = effect.secondaryColor ?? palette.accent;
  const loop = v3Loop({ now }, 460);

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {Array.from({ length: effect.count ?? 10 }).map((_, index) => {
        const phase = ((loop + index / (effect.count ?? 10)) % 1);
        const localX = 10 + index * 10 + phase * 8;
        const localY = 18 + (index % 4) * 10;
        const lean = progress * (8 + (index % 3) * 5);
        return (
          <View
            key={`paper-tremble-${index}`}
            style={{
              position: "absolute",
              left: localX * scale,
              top: localY * scale,
              width: 18 * scale,
              height: 2 * scale,
              backgroundColor: glow,
              opacity: 0.22 + 0.55 * progress,
              transform: [{ translateX: lean * scale }, { rotate: `${-9 - index * 0.4}deg` }],
            }}
          >
            <View
              style={{
                position: "absolute",
                right: -2 * scale,
                top: -1 * scale,
                width: 4 * scale,
                height: 4 * scale,
                borderRadius: 2 * scale,
                backgroundColor: pull,
                opacity: 0.45,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const SlitGlowEnvelopeFlowEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3Progress({ activeFlags, now }, "slit_revealed", { durationMs: 1100 });
  const glow = effect.color ?? palette.glow;
  const light = effect.secondaryColor ?? "#fff1a8";

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 6 * scale,
          top: 20 * scale,
          width: (effect.width - 12) * scale,
          height: 36 * scale,
          backgroundColor: glow,
          borderRadius: 18 * scale,
          opacity: 0.3 + 0.5 * progress,
          shadowColor: glow,
          shadowOpacity: 0.5,
          shadowRadius: 10 * scale,
        }}
      />
      {Array.from({ length: effect.count ?? 8 }).map((_, index) => {
        const loop = v3Loop({ now }, 2400, index * 220);
        return (
          <EnvelopeFish
            key={`effect-slit-envelope-${index}`}
            left={-32 + loop * (effect.width + 40)}
            top={18 + (index % 3) * 12}
            width={20 + (index % 2) * 4}
            height={10}
            color={light}
            border="#9a7621"
            scale={scale}
            tiltDeg={index % 2 === 0 ? -3 : 3}
          />
        );
      })}
    </View>
  );
};

const WallFlipEntryEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3Progress({ activeFlags, now }, "wall_flipped", { durationMs: effect.durationMs ?? 1400 });
  const color = effect.color ?? palette.accent;
  const shadow = effect.secondaryColor ?? palette.shadow;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {Array.from({ length: effect.count ?? 6 }).map((_, index) => {
        const p = clamp01(progress - index * 0.07);
        return (
          <View
            key={`flip-sweep-${index}`}
            style={{
              position: "absolute",
              left: (18 + index * 32 + (1 - p) * 24) * scale,
              top: (32 + index * 6) * scale,
              width: 84 * scale,
              height: 18 * scale,
              backgroundColor: index % 2 === 0 ? color : shadow,
              opacity: 0.08 + 0.24 * p,
              transform: [{ rotate: `${-18 + index * 2}deg` }],
              borderRadius: 6 * scale,
            }}
          />
        );
      })}
    </View>
  );
};

const BeltSortingPressureEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3Progress({ activeFlags, now }, "name_envelope_arrived", { durationMs: 1500 });
  const dark = effect.color ?? "#1b1c1f";
  const glow = effect.secondaryColor ?? palette.glow;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const pulse = 0.45 + 0.55 * v3Yoyo(v3Loop({ now }, 1800, index * 180));
        const x = 84 + index * 118;
        const targetY = index % 3 === 0 ? 48 : index % 3 === 1 ? 64 : 84;
        return (
          <View
            key={`sorting-press-${index}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: targetY * scale,
              width: 18 * scale,
              height: (40 + progress * 38) * scale,
              backgroundColor: dark,
              opacity: 0.12 + 0.2 * pulse,
              borderRadius: 9 * scale,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: -10 * scale,
                bottom: -8 * scale,
                width: 38 * scale,
                height: 8 * scale,
                backgroundColor: glow,
                opacity: 0.14 + 0.18 * progress,
                borderRadius: 4 * scale,
              }}
            />
          </View>
        );
      })}

      {Array.from({ length: 9 }).map((_, index) => {
        const lane = index % 3;
        const loop = v3Loop({ now }, 2600, index * 180);
        const x = ((loop * (effect.width + 60)) % (effect.width + 60)) - 40;
        const y = lane === 0 ? 102 : lane === 1 ? 118 : 134;
        return (
          <View
            key={`belt-streak-${index}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: y * scale,
              width: 36 * scale,
              height: 4 * scale,
              backgroundColor: glow,
              opacity: 0.08 + 0.12 * progress,
              transform: [{ skewX: "-28deg" }],
            }}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r3-postbox-sorting-room-lab",
  gameId: "r3r3-postbox-sorting-room-lab",
  needsContinuousClock: true,
  objectSprites: {
    hall_shell: HallShellSprite,
    mouth_wall_system: MouthWallSystemSprite,
    postcard_stack: PostcardStackSprite,
    round_stamp: RoundStampSprite,
    sorting_room_system: SortingRoomSystemSprite,
  },
  effectTypes: {
    paper_suction_tremble: PaperSuctionEffect,
    slit_glow_envelope_flow: SlitGlowEnvelopeFlowEffect,
    wall_flip_entry: WallFlipEntryEffect,
    belt_sorting_pressure: BeltSortingPressureEffect,
  },
  getActionLabel: (object) => {
    switch (object.id) {
      case "round-stamp":
        return "举起邮戳";
      case "postcard-stack":
        return "给明信片盖章";
      case "slit-threshold-hotspot":
        return "靠近黄灯缝";
      case "named-envelope-hotspot":
        return "看那封最小的信";
      default:
        return undefined;
    }
  },
};
