import React from "react";
import { View } from "react-native";
import {
  DreamRendererExtension,
  DreamEffectRenderContext,
  DreamObjectRenderContext,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3Oscillate,
  v3PendulumAngle,
  v3PointOnRotatedSegment,
  v3Progress,
  v3RotationAngle,
} from "../../pixel-dream-v3-motion";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visibleWhenFlag?: string;
};

type Zone = {
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
  visibleWhenFlag?: string;
  anchorId?: string;
};

const getAnchors = (context: DreamObjectRenderContext | DreamEffectRenderContext): Anchor[] =>
  ((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[];

const getZones = (context: DreamObjectRenderContext | DreamEffectRenderContext): Zone[] =>
  ((context.level.walkableZones ?? []) as Zone[]);

const anchorById = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
): Anchor | undefined => getAnchors(context).find((anchor) => anchor.id === id);

const zoneById = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
): Zone | undefined => getZones(context).find((zone) => zone.id === id);

const absoluteBox = (
  x: number,
  y: number,
  width: number,
  height: number,
  scale: number,
) => ({
  position: "absolute" as const,
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
});

const TheaterClockSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, now, activeFlags, helpers } = context;
  const bounds = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const clock = anchorById(context, "clock_face") ?? { id: "clock_face", x: 654, y: 56, width: 180, height: 180 };
  const boothWindow = anchorById(context, "booth_window") ?? { id: "booth_window", x: 96, y: 118, width: 88, height: 64 };
  const screenDoor = anchorById(context, "screen_door") ?? { id: "screen_door", x: 758, y: 126, width: 126, height: 252 };
  const shadowContacted = !!activeFlags.shadow_contacted;
  const stopPressed = !!activeFlags.stop_pressed;

  const secondAngle = shadowContacted
    ? v3RotationAngle({ now }, 2800, 360, 0, activeFlags.shadow_contacted ?? 0)
    : v3RotationAngle({ now }, 18000, 360, -24);
  const minuteAngle = shadowContacted
    ? v3RotationAngle({ now }, 42000, -360, 0, activeFlags.shadow_contacted ?? 0)
    : v3RotationAngle({ now }, 120000, 360, -90);

  const shadowTip = v3PointOnRotatedSegment(
    clock.x + clock.width * 0.5,
    clock.y + clock.height * 0.5,
    388,
    secondAngle,
    -90,
  );

  const rowProgress = [
    v3Progress({ activeFlags, now }, "shadow_contacted", { durationMs: 520, delayMs: 120 }),
    v3Progress({ activeFlags, now }, "shadow_contacted", { durationMs: 520, delayMs: 300 }),
    v3Progress({ activeFlags, now }, "shadow_contacted", { durationMs: 520, delayMs: 480 }),
    v3Progress({ activeFlags, now }, "shadow_contacted", { durationMs: 520, delayMs: 660 }),
  ].map(v3EaseInOut);

  const rows = [
    { x: 344, y: 392, width: 78, height: 46, p: rowProgress[0] },
    { x: 428, y: 388, width: 86, height: 50, p: rowProgress[1] },
    { x: 518, y: 384, width: 94, height: 54, p: rowProgress[2] },
    { x: 610, y: 380, width: 94, height: 58, p: rowProgress[3] },
  ];

  const aisleSegments = ["aisle_segment_1", "aisle_segment_2", "aisle_segment_3", "threshold_walk"]
    .map((id) => zoneById(context, id))
    .filter(Boolean) as Zone[];

  const boothReelAngle = stopPressed
    ? 24
    : v3RotationAngle({ now }, 5200, 360, 0);

  const handAngle = stopPressed
    ? 18
    : v3PendulumAngle({ now }, 2400, 14, 300);

  return (
    <View style={[bounds, { position: "absolute" }]}>
      <View
        style={[
          absoluteBox(0, 0, 960, 540, scale),
          { backgroundColor: "#16131a" },
        ]}
      />

      <View
        style={[
          absoluteBox(0, 0, 960, 540, scale),
          {
            backgroundColor: "transparent",
          },
        ]}
      >
        <View
          style={[
            absoluteBox(0, 0, 960, 540, scale),
            {
              backgroundColor: "transparent",
            },
          ]}
        />

        <View
          style={[
            absoluteBox(0, 300, 960, 156, scale),
            {
              backgroundColor: "#231d23",
            },
          ]}
        />
        <View
          style={[
            absoluteBox(720, 64, 180, 336, scale),
            {
              backgroundColor: "#d7d2c6",
              borderLeftWidth: 10 * scale,
              borderRightWidth: 10 * scale,
              borderTopWidth: 10 * scale,
              borderBottomWidth: 10 * scale,
              borderColor: "#6c635c",
              shadowColor: palette.shadow,
              shadowOpacity: 0.35,
              shadowRadius: 12 * scale,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(screenDoor.x, screenDoor.y, screenDoor.width, screenDoor.height, scale),
            {
              backgroundColor: "#ece6d9",
              borderWidth: 8 * scale,
              borderColor: "#5d534d",
              overflow: "hidden",
            },
          ]}
        >
          <View
            style={[
              absoluteBox(0, 0, screenDoor.width, screenDoor.height, scale),
              {
                backgroundColor: "#e7e0d2",
              },
            ]}
          />
          <View
            style={[
              absoluteBox(0, 0, screenDoor.width, screenDoor.height, scale),
              {
                borderLeftWidth: 4 * scale,
                borderTopWidth: 4 * scale,
                borderColor: "#f6f0e3",
              },
            ]}
          />
        </View>

        <View
          style={[
            absoluteBox(clock.x, clock.y, clock.width, clock.height, scale),
            {
              borderRadius: clock.width * 0.5 * scale,
              backgroundColor: "#f5efe1",
              borderWidth: 8 * scale,
              borderColor: "#403941",
              overflow: "hidden",
            },
          ]}
        >
          {Array.from({ length: 12 }).map((_, index) => {
            const angle = (index / 12) * 360;
            const outer = v3PointOnRotatedSegment(clock.width / 2, clock.height / 2, 76, angle, -90);
            const inner = v3PointOnRotatedSegment(clock.width / 2, clock.height / 2, index % 3 === 0 ? 58 : 64, angle, -90);
            const dx = outer.x - inner.x;
            const dy = outer.y - inner.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
            return (
              <View
                key={`mark-${index}`}
                style={[
                  absoluteBox(inner.x, inner.y, len, index % 3 === 0 ? 4 : 2, scale),
                  {
                    transform: [{ rotate: `${rot}deg` }],
                    transformOrigin: "left center",
                    backgroundColor: "#2f2b30",
                  } as never,
                ]}
              />
            );
          })}
          <View
            style={[
              absoluteBox(clock.width / 2 - 3, 20, 6, 70, scale),
              {
                backgroundColor: "#3a343a",
                borderRadius: 3 * scale,
                transform: [{ rotate: `${minuteAngle}deg` }],
                transformOrigin: "center 70px",
              } as never,
            ]}
          />
          <View
            style={[
              absoluteBox(clock.width / 2 - 2.5, 12, 5, 82, scale),
              {
                backgroundColor: "#0f0d10",
                borderRadius: 3 * scale,
                transform: [{ rotate: `${secondAngle}deg` }],
                transformOrigin: "center 82px",
              } as never,
            ]}
          />
          <View
            style={[
              absoluteBox(clock.width / 2 - 10, clock.height / 2 - 10, 20, 20, scale),
              {
                borderRadius: 10 * scale,
                backgroundColor: "#1a171c",
                borderWidth: 3 * scale,
                borderColor: "#b0a797",
              },
            ]}
          />
        </View>

        <View
          style={[
            {
              position: "absolute",
              left: (clock.x + clock.width * 0.5 - 8) * scale,
              top: (clock.y + clock.height * 0.5) * scale,
              width: 16 * scale,
              height: 398 * scale,
              backgroundColor: "rgba(10,10,14,0.28)",
              transform: [
                {
                  rotate: `${
                    (Math.atan2(
                      shadowTip.y - (clock.y + clock.height * 0.5),
                      shadowTip.x - (clock.x + clock.width * 0.5),
                    ) *
                      180) /
                      Math.PI +
                    90
                  }deg`,
                },
              ],
              transformOrigin: "center top",
              borderBottomLeftRadius: 9 * scale,
              borderBottomRightRadius: 9 * scale,
            } as never,
          ]}
        />

        <View
          style={[
            absoluteBox(246, 408, 490, 24, scale),
            {
              backgroundColor: "#4d403b",
              borderTopWidth: 2 * scale,
              borderTopColor: "#877363",
            },
          ]}
        />

        <View
          style={[
            absoluteBox(336, 404, 332, 20, scale),
            {
              backgroundColor: "#31292a",
            },
          ]}
        />

        {aisleSegments.map((zone) => {
          const reveal = shadowContacted
            ? v3EaseInOut(
                v3Progress(
                  { activeFlags, now },
                  "shadow_contacted",
                  { durationMs: 360, delayMs: zone.enableDelayMs ?? 0 },
                ),
              )
            : 0;
          const zoneHeight = zone.height ?? Math.max(0, (zone.endY ?? zone.y) - zone.y);
          return (
            <View
              key={zone.id}
              style={[
                absoluteBox(zone.x, zone.y, zone.width, zoneHeight, scale),
                {
                  backgroundColor: "#68584f",
                  borderTopWidth: 3 * scale,
                  borderTopColor: "#b89f8a",
                  opacity: reveal,
                },
              ]}
            />
          );
        })}

        <View
          style={[
            absoluteBox(222, 370, 120, 74, scale),
            {
              backgroundColor: "#2d262b",
              borderTopLeftRadius: 10 * scale,
              borderTopRightRadius: 10 * scale,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(236, 386, 120, 74, scale),
            {
              backgroundColor: "#3b3136",
              borderTopLeftRadius: 12 * scale,
              borderTopRightRadius: 12 * scale,
            },
          ]}
        />

        {rows.map((row, index) => {
          const p = row.p;
          const opening = 1 - p;
          return (
            <View key={`row-${index}`}>
              <View
                style={[
                  absoluteBox(row.x - 56, row.y + 6, 52, 14, scale),
                  {
                    backgroundColor: "#574b45",
                    borderTopWidth: 2 * scale,
                    borderTopColor: "#937b70",
                  },
                ]}
              />
              <View
                style={[
                  absoluteBox(row.x + row.width + 4, row.y + 6, 52, 14, scale),
                  {
                    backgroundColor: "#574b45",
                    borderTopWidth: 2 * scale,
                    borderTopColor: "#937b70",
                  },
                ]}
              />

              <View
                style={[
                  absoluteBox(row.x, row.y, row.width, row.height, scale),
                  {
                    alignItems: "center",
                    justifyContent: "flex-start",
                  },
                ]}
              >
                <View
                  style={[
                    {
                      width: (row.width * (0.3 + opening * 0.7)) * scale,
                      height: 12 * scale,
                      backgroundColor: "#6a5a56",
                      borderTopLeftRadius: 4 * scale,
                      borderTopRightRadius: 4 * scale,
                      borderWidth: 2 * scale,
                      borderColor: "#2b2327",
                    },
                  ]}
                />
                <View
                  style={[
                    {
                      marginTop: 2 * scale,
                      width: (row.width * (0.18 + opening * 0.62)) * scale,
                      height: 24 * scale,
                      backgroundColor: "#56484a",
                      borderWidth: 2 * scale,
                      borderColor: "#2b2327",
                      borderTopLeftRadius: 4 * scale,
                      borderTopRightRadius: 4 * scale,
                    },
                  ]}
                />
                <View
                  style={[
                    {
                      position: "absolute",
                      left: (row.width * 0.5 - 3) * scale,
                      top: 4 * scale,
                      width: 6 * scale,
                      height: 34 * scale,
                      backgroundColor: "#1b161b",
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}

        <View
          style={[
            absoluteBox(boothWindow.x - 4, boothWindow.y - 4, boothWindow.width + 8, boothWindow.height + 8, scale),
            {
              backgroundColor: "#3a3337",
              borderWidth: 4 * scale,
              borderColor: "#1d181c",
              overflow: "hidden",
            },
          ]}
        >
          <View
            style={[
              absoluteBox(0, 0, boothWindow.width + 8, boothWindow.height + 8, scale),
              {
                backgroundColor: "#cbc1b0",
                opacity: 0.5,
              },
            ]}
          />
          <View
            style={[
              absoluteBox(16, 10, 30, 30, scale),
              {
                borderRadius: 15 * scale,
                borderWidth: 3 * scale,
                borderColor: "#201b20",
                transform: [{ rotate: `${boothReelAngle}deg` }],
              },
            ]}
          >
            <View
              style={[
                absoluteBox(13, 0, 4, 30, scale),
                { backgroundColor: "#201b20" },
              ]}
            />
            <View
              style={[
                absoluteBox(0, 13, 30, 4, scale),
                { backgroundColor: "#201b20" },
              ]}
            />
          </View>
          <View
            style={[
              absoluteBox(42, 14, 26, 20, scale),
              {
                backgroundColor: "#161217",
                borderTopLeftRadius: 12 * scale,
                borderTopRightRadius: 12 * scale,
                borderBottomLeftRadius: 8 * scale,
                transform: [{ rotate: `${handAngle}deg` }],
                transformOrigin: "left center",
              } as never,
            ]}
          />
          <View
            style={[
              absoluteBox(52, 28, 18, 20, scale),
              {
                backgroundColor: "#161217",
                borderBottomLeftRadius: 8 * scale,
                borderBottomRightRadius: 8 * scale,
              },
            ]}
          />
        </View>

        <View
          style={[
            absoluteBox(164, 118, 620, 144, scale),
            {
              backgroundColor: "rgba(245,236,214,0.05)",
              transform: [{ skewY: "-7deg" }],
            } as never,
          ]}
        />
      </View>
    </View>
  );
};

const ShortHandHandle = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, now, activeFlags, helpers } = context;
  const bounds = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const turn = v3EaseInOut(
    v3Progress({ activeFlags, now }, "screen_door_open", { durationMs: 920, delayMs: 0 }),
  );
  const angle = turn * 360;
  const blinking = 0.75 + v3Oscillate({ now }, 1800, 0.18) * 0.5;

  return (
    <View style={[bounds, { position: "absolute" }]}>
      <View
        style={[
          absoluteBox(0, 0, object.width, object.height, scale),
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <View
          style={[
            absoluteBox(object.width * 0.5 - 5, object.height * 0.5 - 5, 10, 10, scale),
            {
              borderRadius: 5 * scale,
              backgroundColor: "#201b21",
              borderWidth: 2 * scale,
              borderColor: palette.accent,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(object.width * 0.5 - 5, 10, 10, 38, scale),
            {
              backgroundColor: "#463d42",
              borderRadius: 5 * scale,
              borderWidth: 2 * scale,
              borderColor: "#1c181d",
              transform: [{ rotate: `${angle}deg` }],
              transformOrigin: `center ${(object.height * 0.5 - 10) * scale}px`,
              shadowColor: palette.glow,
              shadowOpacity: activeFlags.aisle_revealed ? blinking * 0.28 : 0,
              shadowRadius: 10 * scale,
            } as never,
          ]}
        />
      </View>
    </View>
  );
};

const ProjectionRoomSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, now, activeFlags, helpers } = context;
  const bounds = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const entryDoor = anchorById(context, "entry_door") ?? { id: "entry_door", x: 44, y: 122, width: 118, height: 254 };
  const reelPair = anchorById(context, "reel_pair") ?? { id: "reel_pair", x: 640, y: 72, width: 230, height: 230 };
  const filmFrame = anchorById(context, "film_strip_anchor") ?? { id: "film_strip_anchor", x: 526, y: 116, width: 278, height: 118 };
  const projector = anchorById(context, "projector_body") ?? { id: "projector_body", x: 404, y: 248, width: 210, height: 154 };
  const stopPressed = !!activeFlags.stop_pressed;
  const reelAngle = stopPressed ? 56 : v3RotationAngle({ now }, 10000, 360, 0);
  const smallReelAngle = stopPressed ? 112 : v3RotationAngle({ now }, 8800, -360, 0);
  const filmDrift = stopPressed ? 0 : v3Loop({ now }, 2200) * 72;
  const indicatorGlow = stopPressed ? 0.22 : 0.65 + v3Oscillate({ now }, 1600, 0.18) * 0.3;

  return (
    <View style={[bounds, { position: "absolute" }]}>
      <View
        style={[
          absoluteBox(0, 0, 960, 540, scale),
          {
            backgroundColor: "#14181f",
          },
        ]}
      />
      <View
        style={[
          absoluteBox(0, 232, 960, 206, scale),
          {
            backgroundColor: "#22262e",
          },
        ]}
      />
      <View
        style={[
          absoluteBox(0, 406, 960, 34, scale),
          {
            backgroundColor: "#564d45",
            borderTopWidth: 3 * scale,
            borderTopColor: "#907f72",
          },
        ]}
      />

      <View
        style={[
          absoluteBox(entryDoor.x - 6, entryDoor.y - 6, entryDoor.width + 12, entryDoor.height + 12, scale),
          {
            backgroundColor: "#2e2a2f",
            borderWidth: 5 * scale,
            borderColor: "#110f13",
            overflow: "hidden",
          },
        ]}
      >
        <View
          style={[
            absoluteBox(0, 0, entryDoor.width + 12, entryDoor.height + 12, scale),
            {
              backgroundColor: "#c6beaf",
              opacity: stopPressed ? 0.14 : 0.24,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(8, 16, entryDoor.width - 12, entryDoor.height - 22, scale),
            {
              backgroundColor: stopPressed ? "#242730" : "#2f3540",
              borderWidth: 2 * scale,
              borderColor: "#928879",
            },
          ]}
        />
        <View
          style={[
            absoluteBox(26, 162, 60, 22, scale),
            {
              backgroundColor: stopPressed ? "#4f4f54" : "#5a4f4d",
            },
          ]}
        />
      </View>

      <View
        style={[
          absoluteBox(projector.x, projector.y, projector.width, projector.height, scale),
          {
            backgroundColor: "#46474f",
            borderWidth: 4 * scale,
            borderColor: "#1e2026",
            borderRadius: 10 * scale,
          },
        ]}
      >
        <View
          style={[
            absoluteBox(20, 20, 86, 54, scale),
            {
              backgroundColor: "#2d3038",
              borderWidth: 2 * scale,
              borderColor: "#17191f",
            },
          ]}
        />
        <View
          style={[
            absoluteBox(104, 26, 80, 36, scale),
            {
              backgroundColor: "#31343c",
              borderRadius: 18 * scale,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(154, 58, 22, 74, scale),
            {
              backgroundColor: "#262931",
            },
          ]}
        />
        <View
          style={[
            absoluteBox(184, 38, 18, 18, scale),
            {
              borderRadius: 9 * scale,
              backgroundColor: palette.glow,
              opacity: indicatorGlow,
            },
          ]}
        />
        <View
          style={[
            absoluteBox(194, 38, 52, 12, scale),
            {
              backgroundColor: "rgba(239,226,191,0.16)",
              transform: [{ skewY: "-10deg" }],
            } as never,
          ]}
        />
        <View
          style={[
            absoluteBox(196, 58, 18, 18, scale),
            {
              borderRadius: 9 * scale,
              backgroundColor: stopPressed ? "#6c1d1d" : "#aa3f36",
              borderWidth: 2 * scale,
              borderColor: "#28100f",
            },
          ]}
        />
      </View>

      {[0, 1].map((index) => {
        const x = reelPair.x + index * 118;
        const angle = index === 0 ? reelAngle : smallReelAngle;
        return (
          <View
            key={`reel-${index}`}
            style={[
              absoluteBox(x, reelPair.y + (index === 0 ? 8 : 0), 110, 110, scale),
              {
                borderRadius: 55 * scale,
                borderWidth: 7 * scale,
                borderColor: "#817764",
                backgroundColor: "#2d3138",
                transform: [{ rotate: `${angle}deg` }],
              } as never,
            ]}
          >
            <View
              style={[
                absoluteBox(51, 10, 8, 90, scale),
                { backgroundColor: "#b9ae92" },
              ]}
            />
            <View
              style={[
                absoluteBox(10, 51, 90, 8, scale),
                { backgroundColor: "#b9ae92" },
              ]}
            />
            <View
              style={[
                absoluteBox(34, 34, 42, 42, scale),
                {
                  borderRadius: 21 * scale,
                  backgroundColor: "#11151b",
                  borderWidth: 4 * scale,
                  borderColor: "#6f6656",
                },
              ]}
            />
          </View>
        );
      })}

      <View
        style={[
          absoluteBox(filmFrame.x, filmFrame.y, filmFrame.width, filmFrame.height, scale),
          {
            backgroundColor: "#16181d",
            borderWidth: 5 * scale,
            borderColor: "#403b36",
            overflow: "hidden",
          },
        ]}
      >
        <View
          style={[
            absoluteBox(-filmDrift, 18, filmFrame.width + 120, 68, scale),
            {
              flexDirection: "row",
            },
          ]}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <View
              key={`frame-${index}`}
              style={[
                absoluteBox(index * 64, 0, 56, 68, scale),
                {
                  backgroundColor: "#d7cfb9",
                  borderWidth: 2 * scale,
                  borderColor: "#453d35",
                },
              ]}
            >
              <View
                style={[
                  absoluteBox(6, 42, 44, 8, scale),
                  {
                    backgroundColor: "#544946",
                  },
                ]}
              />
              <View
                style={[
                  absoluteBox(16 + ((index + Math.floor(filmDrift / 12)) % 3) * 6, 22, 12, 20, scale),
                  {
                    backgroundColor: "#242127",
                  },
                ]}
              />
              <View
                style={[
                  absoluteBox(8, 6, 40, 10, scale),
                  { backgroundColor: "#312d33" },
                ]}
              />
            </View>
          ))}
        </View>
        {Array.from({ length: 12 }).map((_, index) => (
          <View
            key={`perf-top-${index}`}
            style={[
              absoluteBox(8 + index * 22, 4, 10, 6, scale),
              {
                backgroundColor: "#5a5248",
              },
            ]}
          />
        ))}
        {Array.from({ length: 12 }).map((_, index) => (
          <View
            key={`perf-bottom-${index}`}
            style={[
              absoluteBox(8 + index * 22, filmFrame.height - 10, 10, 6, scale),
              {
                backgroundColor: "#5a5248",
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const FilmSelfStrip = (context: DreamObjectRenderContext) => {
  const { object, scale, now, helpers } = context;
  const bounds = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const drift = v3Loop({ now }, 1800) * 96;
  return (
    <View style={[bounds, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={[
          absoluteBox(-drift, 12, object.width + 180, object.height - 24, scale),
          {},
        ]}
      >
        {Array.from({ length: 7 }).map((_, index) => {
          const actorX = 18 + (((index * 21 + Math.floor(drift / 7)) % 34));
          return (
            <View
              key={`strip-${index}`}
              style={[
                absoluteBox(index * 76, 0, 66, object.height - 24, scale),
                {
                  backgroundColor: "rgba(240,229,199,0.2)",
                  borderWidth: 2 * scale,
                  borderColor: "#665d51",
                },
              ]}
            >
              <View
                style={[
                  absoluteBox(10, object.height - 46, 46, 6, scale),
                  { backgroundColor: "#5f564c" },
                ]}
              />
              <View
                style={[
                  absoluteBox(actorX, object.height - 72, 10, 22, scale),
                  { backgroundColor: "#15171c" },
                ]}
              />
              <View
                style={[
                  absoluteBox(actorX + 1, object.height - 82, 8, 8, scale),
                  {
                    borderRadius: 4 * scale,
                    backgroundColor: "#15171c",
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
};

const ReverseDustBeamEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const loop = v3Loop({ now }, effect.durationMs || 2200);
  const count = effect.count ?? 28;

  return (
    <View
      style={[
        absoluteBox(effect.x, effect.y, effect.width, effect.height, scale),
        { overflow: "hidden" },
      ]}
    >
      <View
        style={[
          absoluteBox(0, 10, effect.width, effect.height - 20, scale),
          {
            backgroundColor: "rgba(230,223,209,0.06)",
            transform: [{ skewY: "-7deg" }],
          } as never,
        ]}
      />
      {Array.from({ length: count }).map((_, index) => {
        const t = (loop + index / count) % 1;
        const x = effect.width - t * (effect.width + 20);
        const y = 18 + ((index * 17) % Math.max(24, effect.height - 24));
        const size = 2 + (index % 3);
        return (
          <View
            key={`dust-${index}`}
            style={[
              absoluteBox(x, y, size, size, scale),
              {
                borderRadius: size * 0.5 * scale,
                backgroundColor: index % 4 === 0 ? secondary : color,
                opacity: 0.45 + (index % 5) * 0.08,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const SeatRowPivotBandsEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now, activeFlags } = context;
  const color = effect.color ?? context.palette.accent;
  const shadow = effect.secondaryColor ?? context.palette.shadow;
  const rowBands = [
    { x: 12, y: 56, delay: 120, width: 72 },
    { x: 96, y: 52, delay: 300, width: 82 },
    { x: 186, y: 48, delay: 480, width: 90 },
    { x: 278, y: 44, delay: 660, width: 92 },
  ];

  return (
    <View style={[absoluteBox(effect.x, effect.y, effect.width, effect.height, scale)]}>
      {rowBands.map((band, index) => {
        const p = v3EaseInOut(
          v3Progress({ activeFlags, now }, "shadow_contacted", {
            durationMs: 520,
            delayMs: band.delay,
          }),
        );
        return (
          <View key={`band-${index}`}>
            <View
              style={[
                absoluteBox(band.x, band.y, band.width, 3, scale),
                {
                  backgroundColor: shadow,
                  opacity: 0.16 + p * 0.1,
                },
              ]}
            />
            <View
              style={[
                absoluteBox(band.x + band.width * 0.45, band.y - 18, 18, 18, scale),
                {
                  borderRadius: 9 * scale,
                  borderWidth: 2 * scale,
                  borderColor: color,
                  opacity: 0.18 + p * 0.62,
                  transform: [{ scale: 0.7 + p * 0.8 }],
                } as never,
              ]}
            />
          </View>
        );
      })}
    </View>
  );
};

const DoorGapGlowEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now, activeFlags } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  const open = v3EaseInOut(
    v3Progress({ activeFlags, now }, "screen_door_open", { durationMs: effect.durationMs || 1600 }),
  );
  const shimmer = 0.7 + v3Oscillate({ now }, 1700, 0.18) * 0.4;

  return (
    <View
      style={[
        absoluteBox(effect.x, effect.y, effect.width, effect.height, scale),
        { overflow: "hidden" },
      ]}
    >
      <View
        style={[
          absoluteBox(6, 8, 10 + open * 22, effect.height - 16, scale),
          {
            backgroundColor: color,
            opacity: 0.14 + open * 0.32 * shimmer,
          },
        ]}
      />
      <View
        style={[
          absoluteBox(0, 0, effect.width, effect.height, scale),
          {
            borderLeftWidth: 2 * scale,
            borderLeftColor: secondary,
            opacity: 0.22 + open * 0.46,
          },
        ]}
      />
    </View>
  );
};

const StillnessCutEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.shadow;
  const cut = v3EaseInOut(
    v3Progress({ activeFlags, now }, "stop_pressed", { durationMs: effect.durationMs || 1400 }),
  );

  return (
    <View style={[absoluteBox(effect.x, effect.y, effect.width, effect.height, scale)]}>
      <View
        style={[
          absoluteBox(0, 0, effect.width, effect.height, scale),
          {
            backgroundColor: secondary,
            opacity: 0.08 + cut * 0.32,
            borderWidth: 2 * scale,
            borderColor: color,
          },
        ]}
      />
      {Array.from({ length: 5 }).map((_, index) => (
        <View
          key={`still-${index}`}
          style={[
            absoluteBox(14 + index * 36, 28 + (index % 2) * 34, 24, 6, scale),
            {
              backgroundColor: color,
              opacity: 0.08 + cut * 0.14,
            },
          ]}
        />
      ))}
    </View>
  );
};

const FilmSelfContinueEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.mid;
  const loop = v3Loop({ now }, effect.durationMs || 2600);
  const count = effect.count ?? 8;

  return (
    <View
      style={[
        absoluteBox(effect.x, effect.y, effect.width, effect.height, scale),
        { overflow: "hidden" },
      ]}
    >
      {Array.from({ length: count }).map((_, index) => {
        const offset = ((loop + index / count) % 1) * effect.width;
        return (
          <View
            key={`ghost-${index}`}
            style={[
              absoluteBox(offset - 20, 18 + (index % 3) * 8, 18, 44, scale),
              {
                backgroundColor: index % 2 === 0 ? color : secondary,
                opacity: 0.08 + (index / count) * 0.18,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "clock-theater-rotating-seats-v3-narrative-lab",
  gameId: "clock-theater-rotating-seats-v3-narrative-lab",
  needsContinuousClock: true,
  objectSprites: {
    theater_clock_system: (context) => <TheaterClockSystem {...context} />,
    short_hand_handle: (context) => <ShortHandHandle {...context} />,
    projection_room_system: (context) => <ProjectionRoomSystem {...context} />,
    film_self_strip: (context) => <FilmSelfStrip {...context} />,
  },
  effectTypes: {
    reverse_dust_beam: (context) => <ReverseDustBeamEffect {...context} />,
    seat_row_pivot_bands: (context) => <SeatRowPivotBandsEffect {...context} />,
    door_gap_glow: (context) => <DoorGapGlowEffect {...context} />,
    stillness_cut: (context) => <StillnessCutEffect {...context} />,
    film_self_continue: (context) => <FilmSelfContinueEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "shadow_contact_hotspot") return "触碰影子";
    if (object.id === "aisle_arrival_hotspot") return "走到门前";
    if (object.id === "short_hand_handle") return "转动短指针";
    if (object.id === "stop_button") return "按下停止键";
    return undefined;
  },
};
