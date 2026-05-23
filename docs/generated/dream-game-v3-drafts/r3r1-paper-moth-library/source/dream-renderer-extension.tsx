import { View } from "react-native";
import {
  DreamRendererExtension,
  DreamEffectRenderContext,
  DreamObjectRenderContext,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3EaseOut, v3Loop, v3Oscillate, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";
import { V3DriftingMotes, V3LightBeam, V3RisingMotes } from "../../pixel-dream-v3-primitives";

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

const getAnchors = (context: DreamObjectRenderContext | DreamEffectRenderContext): Anchor[] =>
  ((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[];

const getWalkableZones = (context: DreamObjectRenderContext): WalkableZone[] =>
  ((context.level.walkableZones ?? []) as WalkableZone[]);

const findAnchor = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
): Anchor | undefined => getAnchors(context).find((anchor) => anchor.id === id);

const flagOn = (flags: Record<string, number>, flag: string | undefined): boolean =>
  Boolean(flag && flags[flag] != null);

const ShelfColumn = ({
  left,
  top,
  width,
  height,
  tint,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  tint: string;
}) => {
  const rows = Math.max(4, Math.floor(height / 42));
  return (
    <View
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        backgroundColor: tint,
        borderLeftWidth: 2,
        borderRightWidth: 2,
        borderColor: "#1b1620",
      }}
    >
      {Array.from({ length: rows }).map((_, index) => {
        const y = 12 + index * ((height - 28) / rows);
        const windowH = Math.min(24, Math.max(16, (height - 40) / rows - 8));
        return (
          <View
            key={`spine-${index}`}
            style={{
              position: "absolute",
              left: 8,
              right: 8,
              top: y,
              height: windowH,
              borderRadius: 2,
              backgroundColor: index % 2 === 0 ? "#6d5960" : "#8d7668",
              opacity: 0.82,
              borderWidth: 1,
              borderColor: "#3b3137",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 4,
                top: 3,
                width: 6,
                height: windowH - 6,
                backgroundColor: "#d7c4a1",
                opacity: 0.22,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const BottleLamp = ({
  left,
  top,
  width,
  height,
  scale,
  sway,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  sway: number;
}) => {
  const chainX = width * 0.5;
  return (
    <View
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        transform: [{ rotate: `${sway}deg` }],
      }}
    >
      <View
        style={{
          position: "absolute",
          left: chainX - 1.5,
          top: -40 * scale,
          width: 3 * scale,
          height: 44 * scale,
          backgroundColor: "#4d4c59",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: width * 0.18,
          top: 18 * scale,
          width: width * 0.64,
          height: height * 0.72,
          borderTopLeftRadius: 28 * scale,
          borderTopRightRadius: 28 * scale,
          borderBottomLeftRadius: 18 * scale,
          borderBottomRightRadius: 18 * scale,
          backgroundColor: "rgba(212,197,152,0.14)",
          borderWidth: 2 * scale,
          borderColor: "#bcae8b",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: width * 0.36,
          top: 8 * scale,
          width: width * 0.28,
          height: 18 * scale,
          borderRadius: 10 * scale,
          backgroundColor: "#8e785c",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: width * 0.29,
          top: 34 * scale,
          width: width * 0.42,
          height: height * 0.36,
          borderRadius: 30 * scale,
          backgroundColor: "rgba(243,229,177,0.18)",
        }}
      />
      <V3LightBeam
        left={width * 0.23}
        top={56 * scale}
        width={width * 0.54}
        height={height * 0.62}
        scale={scale}
        color="#f3e5b1"
        opacity={0.28}
      />
    </View>
  );
};

const PaperTread = ({
  left,
  top,
  width,
  progress,
}: {
  left: number;
  top: number;
  width: number;
  progress: number;
}) => {
  const eased = v3EaseOut(progress);
  const visibleWidth = Math.max(8, width * eased);
  const lift = (1 - eased) * 16;
  return (
    <View
      style={{
        position: "absolute",
        left,
        top: top - lift,
        width,
        height: 26,
        opacity: Math.max(0.18, eased),
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 10,
          width: visibleWidth,
          height: 8,
          backgroundColor: "#efe5d4",
          borderTopWidth: 1,
          borderTopColor: "#fff8eb",
          borderBottomWidth: 1,
          borderBottomColor: "#b7a28a",
          transform: [{ skewX: "-18deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: Math.max(0, visibleWidth - 8),
          top: 12,
          width: 10,
          height: 10,
          backgroundColor: "#d7c3ad",
          transform: [{ rotate: "35deg" }],
          opacity: eased,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 6,
          top: 17,
          width: Math.max(6, visibleWidth - 16),
          height: 3,
          backgroundColor: "#c7b196",
          opacity: 0.8,
        }}
      />
    </View>
  );
};

const LedgerSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, activeFlags } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const open = v3Progress(context, "ledger_opened", { durationMs: 1200 });
  const leftCover = -34 * v3EaseInOut(open);
  const rightPage = 10 * v3EaseInOut(open);
  const flutter = flagOn(activeFlags, "ledger_opened") ? v3Oscillate({ now: context.now }, 180, 2) : 0;

  return (
    <View style={[rect, { position: "absolute" }]}>
      <View
        style={{
          position: "absolute",
          left: 8 * scale,
          right: 6 * scale,
          bottom: 2 * scale,
          height: 10 * scale,
          borderRadius: 10 * scale,
          backgroundColor: "rgba(11,13,20,0.35)",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 12 * scale,
          top: 12 * scale,
          width: 82 * scale,
          height: 42 * scale,
          backgroundColor: "#5a4338",
          borderRadius: 6 * scale,
          borderWidth: 2 * scale,
          borderColor: "#2e2320",
          transform: [{ rotate: `${-4 + flutter}deg` }, { translateX: leftCover * scale }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 6 * scale,
            top: 4 * scale,
            width: 8 * scale,
            bottom: 4 * scale,
            backgroundColor: "#785a4a",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: (42 + rightPage) * scale,
          top: 14 * scale,
          width: 48 * scale,
          height: 38 * scale,
          backgroundColor: "#f1e5d1",
          borderRadius: 2 * scale,
          borderWidth: 1 * scale,
          borderColor: "#d0bea6",
          transform: [{ rotate: `${3 - open * 7}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 6 * scale,
            right: 8 * scale,
            top: 8 * scale,
            height: 1 * scale,
            backgroundColor: "#cebba3",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 6 * scale,
            right: 10 * scale,
            top: 14 * scale,
            height: 1 * scale,
            backgroundColor: "#d8c7b2",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 6 * scale,
            right: 12 * scale,
            top: 20 * scale,
            height: 1 * scale,
            backgroundColor: "#d8c7b2",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 50 * scale,
          top: 16 * scale,
          width: 4 * scale,
          height: 32 * scale,
          backgroundColor: "#dccab4",
          opacity: 0.9,
        }}
      />
    </View>
  );
};

const LibraryRoomSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, palette, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const anchors = getAnchors(context);
  const zones = getWalkableZones(context);
  const roomY = object.y;
  const swayMain = v3Oscillate({ now }, 4200, 2.2);
  const swayFar = v3Oscillate({ now }, 5200, 1.4, 800);
  const loop = v3Loop({ now }, 3600);
  const figureCross = 1 - Math.abs(loop * 2 - 1);
  const lowWater = 0.18 + v3Yoyo(v3Loop({ now }, 8000)) * 0.12;

  const lampAnchor = anchors.find((a) => a.id === "lamp-bottle-main");
  const windowAnchor = anchors.find((a) => a.id === "window-frame");
  const treads = zones.filter((zone) => zone.anchorId?.startsWith("paper-tread-") || zone.anchorId === "window-ledge");

  return (
    <View style={[rect, { position: "absolute" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#171b28",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 98 * scale,
          backgroundColor: "#131723",
        }}
      />

      <ShelfColumn left={58 * scale} top={54 * scale} width={118 * scale} height={310 * scale} tint="#342d38" />
      <ShelfColumn left={182 * scale} top={34 * scale} width={128 * scale} height={332 * scale} tint="#3c3240" />
      <ShelfColumn left={472 * scale} top={48 * scale} width={138 * scale} height={318 * scale} tint="#342d39" />
      <ShelfColumn left={618 * scale} top={42 * scale} width={128 * scale} height={324 * scale} tint="#403547" />
      <ShelfColumn left={820 * scale} top={58 * scale} width={74 * scale} height={290 * scale} tint="#382f3d" />

      <View
        style={{
          position: "absolute",
          left: 140 * scale,
          top: 308 * scale,
          width: 214 * scale,
          height: 72 * scale,
          backgroundColor: "#5a4339",
          borderTopWidth: 6 * scale,
          borderTopColor: "#7b6152",
          borderLeftWidth: 2 * scale,
          borderRightWidth: 2 * scale,
          borderColor: "#3a2a24",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 10 * scale,
            right: 10 * scale,
            top: 12 * scale,
            height: 4 * scale,
            backgroundColor: "#8c6e5b",
            opacity: 0.6,
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 154 * scale,
          top: 374 * scale,
          width: 10 * scale,
          height: 58 * scale,
          backgroundColor: "#4a362e",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 316 * scale,
          top: 374 * scale,
          width: 10 * scale,
          height: 58 * scale,
          backgroundColor: "#4a362e",
        }}
      />

      {lampAnchor ? (
        <BottleLamp
          left={(lampAnchor.x - object.x + 8) * scale}
          top={(lampAnchor.y - roomY) * scale}
          width={lampAnchor.width * scale}
          height={lampAnchor.height * scale}
          scale={scale}
          sway={swayMain}
        />
      ) : null}

      <BottleLamp left={602 * scale} top={62 * scale} width={78 * scale} height={138 * scale} scale={scale} sway={swayFar} />

      {treads.map((zone) => {
        if (zone.visibleWhenFlag && !flagOn(activeFlags, zone.visibleWhenFlag)) {
          return null;
        }
        const progress = zone.anchorId === "window-ledge"
          ? v3Progress(context, "ledger_opened", { durationMs: 220, delayMs: zone.enableDelayMs ?? 1180 })
          : v3Progress(context, "ledger_opened", { durationMs: 220, delayMs: zone.enableDelayMs ?? 0 });
        if (progress <= 0.001) {
          return null;
        }
        return (
          <PaperTread
            key={zone.id}
            left={(zone.x - object.x) * scale}
            top={(zone.y - roomY) * scale}
            width={zone.width * scale}
            progress={progress}
          />
        );
      })}

      {windowAnchor ? (
        <View
          style={{
            position: "absolute",
            left: (windowAnchor.x - object.x) * scale,
            top: (windowAnchor.y - roomY) * scale,
            width: windowAnchor.width * scale,
            height: windowAnchor.height * scale,
            backgroundColor: "#1f2736",
            borderWidth: 6 * scale,
            borderColor: "#8b7a68",
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: windowAnchor.height * scale * lowWater,
              backgroundColor: "rgba(108,143,163,0.32)",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: windowAnchor.height * scale * 0.18,
              width: windowAnchor.width * scale,
              height: 2 * scale,
              backgroundColor: "rgba(201,219,228,0.22)",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: (14 + figureCross * 46) * scale,
              top: 40 * scale,
              width: 20 * scale,
              height: 66 * scale,
              opacity: flagOn(activeFlags, "double_revealed") ? 0.18 : 0.42,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 4 * scale,
                top: 0,
                width: 12 * scale,
                height: 12 * scale,
                borderRadius: 6 * scale,
                backgroundColor: "#c8d1d8",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 6 * scale,
                top: 12 * scale,
                width: 8 * scale,
                height: 24 * scale,
                backgroundColor: "#c8d1d8",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 22 * scale,
                width: 20 * scale,
                height: 6 * scale,
                backgroundColor: "#c8d1d8",
                opacity: 0.7,
              }}
            />
          </View>
          <View
            style={{
              position: "absolute",
              left: 28 * scale,
              top: 0,
              width: 4 * scale,
              height: windowAnchor.height * scale,
              backgroundColor: "#78695b",
              opacity: 0.9,
            }}
          />
        </View>
      ) : null}

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 32 * scale,
          width: 52 * scale,
          height: 392 * scale,
          backgroundColor: "#100f16",
          opacity: 0.82,
        }}
      />
      <View
        style={{
          position: "absolute",
          right: 0,
          top: 44 * scale,
          width: 56 * scale,
          height: 380 * scale,
          backgroundColor: "#121119",
          opacity: 0.86,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 70 * scale,
          backgroundColor: palette.shadow,
          opacity: 0.18,
        }}
      />
    </View>
  );
};

const PaperMothStream = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const release = v3Progress(context, "ledger_opened", { durationMs: 1400 });
  const crawl = Math.min(1, release * 1.5);
  const rise = v3EaseInOut(Math.max(0, (release - 0.25) / 0.75));
  const flutter = v3Oscillate({ now }, 420, 5);

  const moths = Array.from({ length: 10 }).map((_, index) => {
    const t = ((v3Loop({ now }, 2400, index * 170) + index * 0.07) % 1);
    const localX = 22 + t * 148 + Math.sin((now + index * 80) / 240) * 8;
    const localY = 146 - rise * t * 128 - Math.cos((now + index * 120) / 280) * 6;
    const opacity = 0.25 + t * 0.6;
    const size = 8 + (index % 3) * 2;
    return (
      <View
        key={`moth-${index}`}
        style={{
          position: "absolute",
          left: localX * scale,
          top: localY * scale,
          width: size * scale,
          height: (size - 2) * scale,
          opacity,
          transform: [{ rotate: `${flutter + index * 13}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 1 * scale,
            width: (size * 0.56) * scale,
            height: (size * 0.48) * scale,
            backgroundColor: "#f8f5ec",
            borderRadius: 8 * scale,
            transform: [{ rotate: "-22deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            right: 0,
            top: 1 * scale,
            width: (size * 0.56) * scale,
            height: (size * 0.48) * scale,
            backgroundColor: "#f8f5ec",
            borderRadius: 8 * scale,
            transform: [{ rotate: "22deg" }],
          }}
        />
      </View>
    );
  });

  return (
    <View style={[rect, { position: "absolute" }]}>
      <View
        style={{
          position: "absolute",
          left: 6 * scale,
          top: 156 * scale,
          width: 64 * scale,
          height: 24 * scale,
          opacity: crawl,
        }}
      >
        {Array.from({ length: 5 }).map((_, index) => {
          const phase = (now / 180 + index * 0.7) % 1;
          return (
            <View
              key={`crawl-${index}`}
              style={{
                position: "absolute",
                left: (8 + phase * 42) * scale,
                top: (8 + Math.sin(now / 220 + index) * 4) * scale,
                width: 8 * scale,
                height: 5 * scale,
                transform: [{ rotate: `${-10 + index * 7}deg` }],
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  width: 4 * scale,
                  height: 4 * scale,
                  borderRadius: 4 * scale,
                  backgroundColor: "#f6f2e7",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  right: 0,
                  width: 4 * scale,
                  height: 4 * scale,
                  borderRadius: 4 * scale,
                  backgroundColor: "#f6f2e7",
                }}
              />
            </View>
          );
        })}
      </View>

      <V3LightBeam
        left={92 * scale}
        top={0}
        width={84 * scale}
        height={164 * scale}
        scale={scale}
        color="#f3e5b1"
        opacity={0.18 + rise * 0.12}
      />

      {moths}
    </View>
  );
};

const WindowSelfReturningBook = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const reveal = v3Progress(context, "double_revealed", { durationMs: 1800 });
  const ease = v3EaseInOut(reveal);
  const water = 0.22 + ease * 0.34 + v3Oscillate({ now }, 6400, 2) / 100;

  return (
    <View style={[rect, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: "#243041",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: object.height * scale * water,
          backgroundColor: "rgba(108,143,163,0.5)",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 8 * scale,
          top: 42 * scale,
          width: 30 * scale,
          height: 84 * scale,
          opacity: 0.92,
          transform: [{ translateX: (1 - ease) * 12 * scale }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 0,
            width: 14 * scale,
            height: 14 * scale,
            borderRadius: 7 * scale,
            backgroundColor: "#d6dce0",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 10 * scale,
            top: 12 * scale,
            width: 10 * scale,
            height: 34 * scale,
            backgroundColor: "#d6dce0",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 4 * scale,
            top: 24 * scale,
            width: 26 * scale,
            height: 6 * scale,
            backgroundColor: "#d6dce0",
            transform: [{ rotate: `${12 - ease * 18}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 16 * scale,
            top: 22 * scale,
            width: 22 * scale,
            height: 14 * scale,
            backgroundColor: "#c5a980",
            borderWidth: 1 * scale,
            borderColor: "#8c7356",
            opacity: 0.95,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 12 * scale,
            top: 44 * scale,
            width: 6 * scale,
            height: 22 * scale,
            backgroundColor: "#d6dce0",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 20 * scale,
            top: 44 * scale,
            width: 6 * scale,
            height: 22 * scale,
            backgroundColor: "#d6dce0",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 48 * scale,
          top: 34 * scale,
          width: 12 * scale,
          height: 62 * scale,
          backgroundColor: "#7c6f67",
          opacity: 0.42,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 62 * scale,
          top: 28 * scale,
          width: 12 * scale,
          height: 70 * scale,
          backgroundColor: "#6a5f58",
          opacity: 0.28,
        }}
      />
    </View>
  );
};

const LedgerSeamFlutterEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  const progress = v3Progress(context, effect.triggerFlag ?? "ledger_opened", { durationMs: effect.durationMs ?? 1400 });

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        opacity: 0.25 + progress * 0.75,
      }}
    >
      {Array.from({ length: 8 }).map((_, index) => {
        const t = ((v3Loop({ now: context.now }, 900, index * 110) + index * 0.09) % 1);
        return (
          <View
            key={`peel-${index}`}
            style={{
              position: "absolute",
              left: (20 + t * 34) * scale,
              top: (18 - t * 10 + Math.sin(context.now / 120 + index) * 2) * scale,
              width: 10 * scale,
              height: 5 * scale,
              backgroundColor: index % 2 === 0 ? color : secondary,
              borderRadius: 5 * scale,
              transform: [{ rotate: `${-20 + index * 8}deg` }],
              opacity: 0.35 + (1 - t) * 0.45,
            }}
          />
        );
      })}
    </View>
  );
};

const PaperMothsRiseEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;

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
      <V3LightBeam
        left={48 * scale}
        top={0}
        width={86 * scale}
        height={effect.height * scale}
        scale={scale}
        color={secondary}
        opacity={0.22}
      />
      <V3RisingMotes
        left={0}
        top={0}
        width={effect.width * scale}
        height={effect.height * scale}
        scale={scale}
        color={color}
        count={effect.count ?? 22}
      />
    </View>
  );
};

const CorridorWaterRiseEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const rise = v3Progress(context, effect.triggerFlag ?? "double_revealed", { durationMs: effect.durationMs ?? 2200 });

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
          left: 0,
          right: 0,
          bottom: 0,
          height: effect.height * scale * (0.14 + rise * 0.76),
          backgroundColor: color,
          opacity: 0.38,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: effect.height * scale * (0.14 + rise * 0.76),
          height: 2 * scale,
          backgroundColor: secondary,
          opacity: 0.7,
        }}
      />
      <V3DriftingMotes
        left={0}
        top={0}
        width={effect.width * scale}
        height={effect.height * scale}
        scale={scale}
        color={secondary}
        count={effect.count ?? 6}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r1-paper-moth-library-lab",
  gameId: "r3r1-paper-moth-library-lab",
  needsContinuousClock: true,
  objectSprites: {
    library_room_system: (context) => <LibraryRoomSystem {...context} />,
    borrowing_ledger: (context) => <LedgerSprite {...context} />,
    paper_moth_stream: (context) => <PaperMothStream {...context} />,
    window_self_returning_book: (context) => <WindowSelfReturningBook {...context} />,
  },
  effectTypes: {
    ledger_seam_flutter: (context) => <LedgerSeamFlutterEffect {...context} />,
    paper_moths_rise: (context) => <PaperMothsRiseEffect {...context} />,
    corridor_water_rise: (context) => <CorridorWaterRiseEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "ledger-open-hotspot") {
      return "翻开";
    }
    if (object.id === "window-inspect-hotspot") {
      return "贴近";
    }
    return undefined;
  },
};
