import React from "react";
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
  v3PendulumAngle,
  v3Phase,
  v3PointOnRotatedSegment,
  v3Progress,
} from "../../pixel-dream-v3-motion";

const hasFlag = (flags: Record<string, number>, flag: string) => typeof flags[flag] === "number";

const getAnchors = (
  context: DreamObjectRenderContext,
): Array<{ id: string; x: number; y: number; width: number; height: number; visibleWhenFlag?: string }> =>
  ((context.level as {
    geometryAnchors?: Array<{
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
      visibleWhenFlag?: string;
    }>;
  }).geometryAnchors ?? []);

const anchorById = (
  context: DreamObjectRenderContext,
  id: string,
): { id: string; x: number; y: number; width: number; height: number; visibleWhenFlag?: string } | undefined =>
  getAnchors(context).find((anchor) => anchor.id === id);

const abs = (left: number, top: number, width: number, height: number) => ({
  position: "absolute" as const,
  left,
  top,
  width,
  height,
});

const scaleRect = (x: number, y: number, width: number, height: number, scale: number) => ({
  position: "absolute" as const,
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
});

const parcelFace = (
  left: number,
  top: number,
  width: number,
  height: number,
  palette: DreamObjectRenderContext["palette"],
  wet: boolean,
  key: string,
) => {
  const tape = wet ? "#d9d1bc" : "#c9b492";
  const base = wet ? "#79634f" : "#8b7058";
  const edge = wet ? "#5f4d3f" : "#6e5846";
  const label = wet ? "#d8eef5" : "#efe7db";
  return (
    <View key={key} style={abs(left, top, width, height)}>
      <View
        style={[
          abs(0, 0, width, height),
          {
            backgroundColor: base,
            borderColor: edge,
            borderWidth: 2,
            borderRadius: 3,
          },
        ]}
      />
      <View style={[abs(width * 0.43, 0, width * 0.16, height), { backgroundColor: tape, opacity: 0.85 }]} />
      <View
        style={[
          abs(width * 0.18, height * 0.22, width * 0.42, height * 0.34),
          {
            backgroundColor: label,
            borderColor: wet ? palette.glow : palette.shadow,
            borderWidth: 1,
            transform: [{ rotate: "-4deg" }],
          },
        ]}
      />
      <View
        style={[
          abs(width * 0.1, height * 0.7, width * 0.7, height * 0.12),
          {
            backgroundColor: wet ? palette.glow : "#5e5348",
            opacity: wet ? 0.32 : 0.18,
            borderRadius: height * 0.06,
          },
        ]}
      />
    </View>
  );
};

const renderBooks = (count: number, left: number, top: number, shelfWidth: number, shelfHeight: number, key: string) => {
  const items: React.ReactNode[] = [];
  const bookWidth = shelfWidth / count;
  for (let index = 0; index < count; index += 1) {
    const h = shelfHeight * (0.74 + ((index * 17) % 20) / 100);
    items.push(
      <View
        key={`${key}-${index}`}
        style={[
          abs(left + index * bookWidth, top + (shelfHeight - h), bookWidth - 2, h),
          {
            backgroundColor: index % 4 === 0 ? "#8f6b4d" : index % 4 === 1 ? "#5d4e65" : index % 4 === 2 ? "#6d7f58" : "#7a4e49",
            borderColor: "#2b2020",
            borderWidth: 1,
          },
        ]}
      />,
    );
  }
  return items;
};

const renderBookstoreShell = (context: DreamObjectRenderContext) => {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const stampLoop = v3Loop({ now: context.now }, 900);
  const stampY = 6 + v3YoyoLocal(stampLoop) * 7;
  return (
    <View style={[rect, { position: "absolute" }]}>
      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: "#3a2e2b" }]} />
      <View
        style={[
          abs(0, 0, object.width, 74),
          {
            backgroundColor: palette.skyTop,
            opacity: 0.15,
          },
        ]}
      />
      <View style={[abs(0, 290, object.width, 140), { backgroundColor: "#4f3a2d" }]} />
      <View style={[abs(0, 356, object.width, 74), { backgroundColor: "#6f523b" }]} />

      <View style={[abs(48, 18, 166, 286), { backgroundColor: "#654a35", borderColor: "#2a1f1a", borderWidth: 3 }]}>
        {renderBooks(11, 10, 16, 146, 58, "left-shelf-0")}
        {renderBooks(10, 10, 88, 146, 60, "left-shelf-1")}
        {renderBooks(11, 10, 160, 146, 64, "left-shelf-2")}
        {renderBooks(10, 10, 234, 146, 42, "left-shelf-3")}
      </View>

      <View style={[abs(232, 0, 184, 304), { backgroundColor: "#70523a", borderColor: "#2a1f1a", borderWidth: 3 }]}>
        {renderBooks(13, 12, 14, 160, 62, "mid-shelf-0")}
        {renderBooks(12, 12, 92, 160, 60, "mid-shelf-1")}
        {renderBooks(12, 12, 168, 160, 64, "mid-shelf-2")}
        {renderBooks(11, 12, 246, 160, 46, "mid-shelf-3")}
      </View>

      <View style={[abs(434, 34, 110, 270), { backgroundColor: "#634833", borderColor: "#2a1f1a", borderWidth: 3 }]}>
        {renderBooks(8, 8, 18, 94, 56, "narrow-shelf-0")}
        {renderBooks(8, 8, 92, 94, 56, "narrow-shelf-1")}
        {renderBooks(8, 8, 164, 94, 56, "narrow-shelf-2")}
      </View>

      <View style={[abs(508, 194, 130, 92), { backgroundColor: "#704f39", borderColor: "#38261b", borderWidth: 3 }]}>
        <View style={[abs(0, 0, 130, 16), { backgroundColor: "#886548" }]} />
        <View style={[abs(20, 18, 42, 60), { backgroundColor: "#cdb8a6", borderColor: "#4a3528", borderWidth: 2 }]} />
        <View style={[abs(48, 32 + stampY, 12, 16), { backgroundColor: "#8e3b33", borderColor: "#4f1f1a", borderWidth: 2 }]} />
        <View style={[abs(72, 22, 44, 8), { backgroundColor: "#efe4d6" }]} />
        <View style={[abs(68, 36, 52, 8), { backgroundColor: "#d8c6b2" }]} />
        <View style={[abs(64, 50, 46, 8), { backgroundColor: "#efe4d6" }]} />
      </View>

      <View style={[abs(556, 132, 38, 72), { backgroundColor: "#413430", borderColor: "#261d1b", borderWidth: 2 }]}>
        <View style={[abs(8, 8, 22, 28), { backgroundColor: "#c8b79a", borderRadius: 11 }]} />
        <View style={[abs(4, 34, 30, 22), { backgroundColor: "#2d2624", borderTopLeftRadius: 8, borderTopRightRadius: 8 }]} />
      </View>

      <View
        style={[
          abs(618, 70, 70, 206),
          {
            backgroundColor: "#674d38",
            borderColor: "#2a1f1a",
            borderWidth: 3,
          },
        ]}
      />
      {renderBooks(5, 626, 88, 54, 160, "door-side-books")}
      <View style={[abs(734, 38, 58, 280), { backgroundColor: palette.skyBottom, opacity: 0.18, borderColor: "#b27e56", borderWidth: 2 }]} />
      <View style={[abs(796, 56, 28, 248), { backgroundColor: "#4e403b" }]} />
      <View style={[abs(0, 304, 640, 18), { backgroundColor: "#291e1a", opacity: 0.38 }]} />
      <View style={[abs(498, 286, 170, 10), { backgroundColor: "#22191a", opacity: 0.28, borderRadius: 5 }]} />
    </View>
  );
};

const renderLockerSystemBookstore = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const openProgress = v3EaseOut(v3Progress({ activeFlags, now }, "locker_opened", { durationMs: 900 }));
  const leakPulse = 0.72 + v3Oscillate({ now }, 1800, 0.18);
  const slitAnchor = anchorById(context, "locker-slit-anchor");
  const slitLocal = slitAnchor
    ? { left: slitAnchor.x - object.x, top: slitAnchor.y - object.y, width: slitAnchor.width, height: slitAnchor.height }
    : { left: 22, top: 170, width: 112, height: 64 };

  return (
    <View style={[rect, { position: "absolute" }]}>
      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: "#65707b", borderColor: "#2b3239", borderWidth: 4 }]} />
      {[0, 1, 2].map((row) => (
        <View key={`locker-row-${row}`} style={abs(12, 12 + row * 80, 180, 68)}>
          {[0, 1].map((col) => (
            <View
              key={`locker-cell-${row}-${col}`}
              style={[
                abs(col * 88, 0, 84, 66),
                {
                  backgroundColor: row === 2 && col === 0 ? "#56626d" : "#74818d",
                  borderColor: "#3f4851",
                  borderWidth: 2,
                },
              ]}
            >
              <View style={[abs(8, 8, 52, 7), { backgroundColor: "#94a0ab", opacity: 0.5 }]} />
              <View style={[abs(62, 24, 10, 16), { backgroundColor: "#29323c", borderRadius: 2 }]} />
            </View>
          ))}
        </View>
      ))}

      <View
        style={[
          abs(22, 170, 84, 66),
          {
            backgroundColor: "#6d7985",
            borderColor: "#31414d",
            borderWidth: 2,
            transform: [{ rotate: `${-openProgress * 14}deg` }],
            transformOrigin: "left center" as never,
          },
        ]}
      />
      <View
        style={[
          abs(26, 226, 78, 8),
          {
            backgroundColor: palette.shadow,
            opacity: 0.35,
            borderRadius: 4,
          },
        ]}
      />
      <View
        style={[
          abs(24, 208, 88, 12),
          {
            backgroundColor: "#27495f",
            opacity: 0.28 + openProgress * 0.36,
            borderRadius: 6,
          },
        ]}
      />
      <View
        style={[
          abs(20, 208, 96, 10),
          {
            backgroundColor: "#2b6784",
            opacity: leakPulse * (1 - openProgress * 0.15),
            borderRadius: 5,
          },
        ]}
      />

      {openProgress > 0.02 ? (
        <View
          style={[
            abs(slitLocal.left, slitLocal.top, slitLocal.width, slitLocal.height),
            {
              overflow: "hidden",
              backgroundColor: "#08131f",
              borderColor: "#23435e",
              borderWidth: 1,
            },
          ]}
        >
          <View style={[abs(0, 0, slitLocal.width, slitLocal.height), { backgroundColor: "#081726" }]} />
          <View
            style={[
              abs(0, 0, slitLocal.width, slitLocal.height),
              {
                backgroundColor: "#1a5b86",
                opacity: 0.18 + openProgress * 0.2 + v3Oscillate({ now }, 2400, 0.08),
              },
            ]}
          />
          <View
            style={[
              abs(10, 8, slitLocal.width - 20, slitLocal.height - 22),
              {
                borderColor: "#6c8194",
                borderWidth: 2,
                backgroundColor: "#203244",
              },
            ]}
          />
          {[0, 1, 2].map((i) => (
            <View
              key={`mini-porthole-${i}`}
              style={[
                abs(18 + i * 26, 18 + (i % 2) * 8, 16, 16),
                {
                  borderRadius: 8,
                  borderColor: "#b7ceda",
                  borderWidth: 2,
                  backgroundColor: "#17334d",
                },
              ]}
            >
              <View
                style={[
                  abs(3 + ((v3Loop({ now }, 2600, i * 400) * 5) as number), 8 - ((i % 2) * 2), 6, 3),
                  { backgroundColor: "#d8aa6a", opacity: 0.85 },
                ]}
              />
            </View>
          ))}
        </View>
      ) : null}

      <View style={[abs(154, 76, 18, 38), { backgroundColor: "#2a3440", borderRadius: 2 }]}>
        <View style={[abs(3, 4, 12, 4), { backgroundColor: "#7ca0bc" }]} />
        <View style={[abs(3, 12, 12, 20), { backgroundColor: "#89a1b1", opacity: 0.45 }]} />
      </View>
    </View>
  );
};

const renderLockerSystemCorridor = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const loop = v3Loop({ now }, 3600);
  const lightDrift = loop * 46;
  const doorProgress = v3EaseInOut(v3Progress({ activeFlags, now }, "kitchen_reflection_door_shown", { durationMs: 1000 }));
  return (
    <View style={[rect, { position: "absolute" }]}>
      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: "#1b2c3e" }]} />
      <View
        style={[
          abs(44, 40, 870, 236),
          {
            overflow: "hidden",
            borderColor: "#45576b",
            borderWidth: 4,
            backgroundColor: "#24374b",
          },
        ]}
      >
        <View
          style={[
            abs(0, 20, 870, 196),
            {
              backgroundColor: "#1d3144",
            },
          ]}
        />
        <View
          style={[
            abs(0, 170, 870, 66),
            {
              backgroundColor: "#334353",
            },
          ]}
        />
        <View
          style={[
            abs(90, 160, 650, 48),
            {
              backgroundColor: "#5e5d6a",
              borderColor: "#777989",
              borderWidth: 2,
            },
          ]}
        />
        <View style={[abs(112, 176, 604, 8), { backgroundColor: palette.glow, opacity: 0.08, borderRadius: 4 }]} />
        <View
          style={[
            abs(390, 6, 90, 148),
            {
              backgroundColor: "#d6d9dc",
              opacity: 0.22 + doorProgress * 0.2,
              transform: [{ scaleX: 0.34 + doorProgress * 0.66 }, { scaleY: 0.4 + doorProgress * 0.6 }],
            },
          ]}
        />

        {[0, 1, 2, 3].map((i) => {
          const x = 122 + i * 178;
          return (
            <View
              key={`porthole-${i}`}
              style={[
                abs(x, 42, 92, 92),
                {
                  borderRadius: 46,
                  borderColor: "#d7e2ea",
                  borderWidth: 5,
                  backgroundColor: "#1a3449",
                  overflow: "hidden",
                },
              ]}
            >
              <View style={[abs(0, 0, 92, 92), { backgroundColor: "#15334d" }]} />
              <View style={[abs(-20 + lightDrift * 0.3, 22 + i * 4, 24, 10), { backgroundColor: "#f6c17e", opacity: 0.75 }]} />
              <View style={[abs(18 + lightDrift * 0.22, 46 - i * 2, 32, 8), { backgroundColor: "#ffdca3", opacity: 0.56 }]} />
              <View style={[abs(46 + lightDrift * 0.18, 64, 16, 8), { backgroundColor: "#e39b63", opacity: 0.45 }]} />
              <View style={[abs(0, 60, 92, 32), { backgroundColor: "#0b2234", opacity: 0.28 }]} />
            </View>
          );
        })}

        <View
          style={[
            abs(788, 78, 102, 136),
            {
              borderRadius: 44,
              overflow: "hidden",
              borderColor: "#dde7ef",
              borderWidth: 4,
              backgroundColor: "#21384c",
            },
          ]}
        >
          <View style={[abs(0, 0, 102, 136), { backgroundColor: "#163248" }]} />
          <View
            style={[
              abs(21, 22, 60, 92),
              {
                backgroundColor: "#f3f7fb",
                opacity: doorProgress,
                borderColor: "#d8e0e8",
                borderWidth: 2,
              },
            ]}
          />
          <View style={[abs(65, 65, 6, 6), { backgroundColor: "#aeb8c0", opacity: doorProgress, borderRadius: 3 }]} />
          <View style={[abs(0, 92, 102, 44), { backgroundColor: "#0b2234", opacity: 0.22 }]} />
        </View>
      </View>
      <View style={[abs(92, 284, 746, 16), { backgroundColor: "#09111b", opacity: 0.26, borderRadius: 8 }]} />
    </View>
  );
};

const renderLockerSystem = (context: DreamObjectRenderContext) => {
  if (context.level.id === "bookstore-front") {
    return renderLockerSystemBookstore(context);
  }
  return renderLockerSystemCorridor(context);
};

const renderWetParcel = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, level, now, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);

  if (level.id === "locker-ship-corridor") {
    const slide = v3Loop({ now }, 3000);
    const travel = (1 - slide) * 420;
    const bob = v3Oscillate({ now }, 1200, 2.5);
    return (
      <View style={[rect, { position: "absolute", overflow: "visible" }]}>
        {parcelFace(-travel, bob, object.width, object.height, palette, true, "corridor-parcel")}
        <View
          style={[
            abs(-travel + 8, object.height - 6 + bob, object.width * 0.82, 8),
            {
              backgroundColor: palette.glow,
              opacity: 0.28,
              borderRadius: 4,
            },
          ]}
        />
      </View>
    );
  }

  if (level.id === "childhood-kitchen") {
    const released = hasFlag(activeFlags, "jellyfish_released");
    const sinkPulse = hasFlag(activeFlags, "home_label_fixed")
      ? 0
      : v3Phase({ activeFlags, now }, "jellyfish_released", 200, 1500);
    return (
      <View style={[rect, { position: "absolute" }]}>
        {parcelFace(0, released ? 18 : 0, object.width, object.height, palette, true, "kitchen-parcel")}
        {!released ? (
          <View
            style={[
              abs(10, object.height + 6, object.width * 0.74, 10),
              {
                backgroundColor: palette.glow,
                opacity: 0.14,
                borderRadius: 5,
              },
            ]}
          />
        ) : null}
        {released ? (
          <View
            style={[
              abs(10, 8, object.width * 0.72, 12),
              {
                backgroundColor: "#d5e8f1",
                opacity: 0.45 - sinkPulse * 0.2,
                borderRadius: 3,
              },
            ]}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={[rect, { position: "absolute" }]}>
      {parcelFace(0, 0, object.width, object.height, palette, true, "bookstore-gap-parcel")}
    </View>
  );
};

const renderKitchenShell = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const reverseProgress = v3EaseInOut(v3Progress({ activeFlags, now }, "home_label_fixed", { durationMs: 1600 }));
  return (
    <View style={[rect, { position: "absolute" }]}>
      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: "#e8eef0" }]} />
      <View style={[abs(0, 0, object.width, 172), { backgroundColor: "#d6e3ea" }]} />
      <View style={[abs(0, 172, object.width, 220), { backgroundColor: "#eff6f8" }]} />
      <View style={[abs(0, 290, object.width, 102), { backgroundColor: "#edf5f8" }]} />
      <View style={[abs(0, 306, object.width, 86), { backgroundColor: "#edf5f8" }]} />

      {Array.from({ length: 10 }).map((_, row) =>
        Array.from({ length: 18 }).map((__, col) => (
          <View
            key={`tile-${row}-${col}`}
            style={[
              abs(col * 54, 292 + row * 28, 52, 26),
              {
                backgroundColor: (row + col) % 2 === 0 ? "#f3fafc" : "#e7f1f5",
                borderColor: "#c8d8df",
                borderWidth: 1,
              },
            ]}
          />
        )),
      )}

      <View style={[abs(372, 150, 238, 26), { backgroundColor: "#89654b", borderColor: "#5c4333", borderWidth: 3 }]} />
      <View style={[abs(392, 176, 198, 98), { backgroundColor: "#8a644a", borderColor: "#5c4333", borderWidth: 3 }]} />
      <View style={[abs(410, 178, 162, 12), { backgroundColor: "#a77b5b" }]} />

      <View style={[abs(664, 116, 154, 128), { backgroundColor: "#c8d9df", borderColor: "#718692", borderWidth: 3 }]}>
        <View style={[abs(12, 24, 62, 44), { backgroundColor: "#dcebef", borderColor: "#8ba0aa", borderWidth: 2 }]} />
        <View style={[abs(78, 24, 62, 44), { backgroundColor: "#dcebef", borderColor: "#8ba0aa", borderWidth: 2 }]} />
        <View style={[abs(32, 76, 90, 24), { backgroundColor: "#8b969d", borderColor: "#65747f", borderWidth: 2 }]} />
      </View>

      <View style={[abs(146, 82, 114, 196), { backgroundColor: "#dce6eb", borderColor: "#8fa0ab", borderWidth: 3 }]}>
        <View style={[abs(12, 26, 90, 6), { backgroundColor: "#bdcad1" }]} />
        <View style={[abs(12, 98, 90, 6), { backgroundColor: "#bdcad1" }]} />
      </View>

      <View style={[abs(166, 242, 70, 10), { backgroundColor: "#1f3a48", opacity: reverseProgress, borderRadius: 5 }]} />
      <View style={[abs(390, 278, 170, 14), { backgroundColor: palette.glow, opacity: 0.12 + reverseProgress * 0.1, borderRadius: 7 }]} />
      <View style={[abs(640, 246, 176, 14), { backgroundColor: palette.glow, opacity: 0.08 + reverseProgress * 0.06, borderRadius: 7 }]} />
    </View>
  );
};

const renderJellyfish = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const releaseProgress = hasFlag(activeFlags, "jellyfish_released")
    ? v3EaseOut(v3Progress({ activeFlags, now }, "jellyfish_released", { durationMs: 1200 }))
    : 0;
  const settleProgress = hasFlag(activeFlags, "home_label_fixed")
    ? v3EaseInOut(v3Progress({ activeFlags, now }, "home_label_fixed", { durationMs: 1400 }))
    : 0;
  const bob = v3Oscillate({ now }, 2200, 4);
  const pivotX = 94;
  const pivotY = 82 + bob;
  const tentacleAngle = v3PendulumAngle({ now }, 2800, 10, 240) + settleProgress * 10;
  const tip = v3PointOnRotatedSegment(pivotX, pivotY + 24, 132, tentacleAngle, 10);

  return (
    <View style={[rect, { position: "absolute", overflow: "visible" }]}>
      <View
        style={[
          abs(30, 20 + bob - releaseProgress * 8, 76, 58),
          {
            borderRadius: 32,
            backgroundColor: "#dff8ff",
            opacity: 0.26,
            borderColor: "#a4eff8",
            borderWidth: 2,
          },
        ]}
      />
      <View
        style={[
          abs(40, 28 + bob - releaseProgress * 8, 56, 42),
          {
            borderRadius: 24,
            backgroundColor: "#f3fdff",
            opacity: 0.22,
          },
        ]}
      />

      {[0, 1, 2, 3].map((i) => {
        const localAngle = tentacleAngle - 18 + i * 12;
        const end = v3PointOnRotatedSegment(pivotX - 20 + i * 12, pivotY + 18, 84 + i * 8, localAngle, 18);
        return (
          <View
            key={`jelly-tentacle-${i}`}
            style={[
              {
                position: "absolute",
                left: (pivotX - 20 + i * 12),
                top: pivotY + 18,
                width: 3,
                height: Math.max(10, end.y - (pivotY + 18)),
                backgroundColor: "#a7edf6",
                opacity: 0.52,
                transform: [{ rotate: `${localAngle}deg` }],
                transformOrigin: "top center" as never,
              },
            ]}
          />
        );
      })}

      <View
        style={[
          {
            position: "absolute",
            left: pivotX,
            top: pivotY + 22,
            width: 4,
            height: Math.max(16, tip.y - (pivotY + 22)),
            backgroundColor: "#c7fbff",
            opacity: 0.8,
            transform: [{ rotate: `${tentacleAngle}deg` }],
            transformOrigin: "top center" as never,
          },
        ]}
      />
      <View style={[abs(tip.x - 5, tip.y - 5, 10, 10), { backgroundColor: palette.glow, borderRadius: 5, opacity: 0.65 + settleProgress * 0.2 }]} />
    </View>
  );
};

const renderSeawaterLeakFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const loop = v3Loop({ now }, 2200);
  const bead = 4 + loop * 18;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  return (
    <View style={scaleRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`leak-drop-${i}`}
          style={[
            abs(8 + i * 22, 2 + ((bead + i * 5) % 16), 6, 12 + (i % 3) * 5),
            {
              backgroundColor: color,
              opacity: 0.58,
              borderRadius: 3,
            },
          ]}
        />
      ))}
      <View style={[abs(0, 0, effect.width, 4), { backgroundColor: secondary, opacity: 0.45, borderRadius: 2 }]} />
      <View style={[abs(2, 14, effect.width - 10, 10), { backgroundColor: color, opacity: 0.3, borderRadius: 5 }]} />
    </View>
  );
};

const renderBlueWaterlightFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const pulse = 0.22 + v3Oscillate({ now }, 1800, 0.16);
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.shadow;
  return (
    <View style={scaleRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      <View style={[abs(0, 0, effect.width, effect.height), { backgroundColor: secondary, opacity: 0.5 }]} />
      <View style={[abs(4, 4, effect.width - 8, effect.height - 8), { backgroundColor: color, opacity: pulse, borderRadius: 6 }]} />
      <View style={[abs(12, 10, effect.width - 24, effect.height * 0.34), { backgroundColor: "#9fdcff", opacity: 0.12 + pulse * 0.3 }]} />
    </View>
  );
};

const renderTrailFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const parcelLoop = v3Loop({ now }, 3000);
  const parcelX = effect.width - 54 - parcelLoop * (effect.width - 90);
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  return (
    <View style={scaleRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = parcelX + 10 + i * 26;
        const alpha = Math.max(0.08, 0.36 - i * 0.045);
        return (
          <View
            key={`trail-seg-${i}`}
            style={[
              abs(x, 28 + (i % 2) * 2, 38, 8),
              {
                backgroundColor: i % 2 === 0 ? color : secondary,
                opacity: alpha,
                borderRadius: 4,
              },
            ]}
          />
        );
      })}
      {[0, 1, 2, 3].map((i) => (
        <View
          key={`trail-mote-${i}`}
          style={[
            abs(parcelX + 22 + i * 12, 18 - i * 2, 6, 6),
            {
              backgroundColor: secondary,
              opacity: 0.42,
              borderRadius: 3,
            },
          ]}
        />
      ))}
    </View>
  );
};

const renderReverseWaterFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now, activeFlags } = context;
  const progress = v3EaseInOut(v3Progress({ activeFlags, now }, "home_label_fixed", { durationMs: 1800 }));
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  return (
    <View style={scaleRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const startX = 18 + i * 72;
        const width = Math.max(8, 86 - progress * (40 + i * 4));
        return (
          <View
            key={`reverse-line-${i}`}
            style={[
              abs(startX + progress * (120 + i * 8), 30 + (i % 3) * 26, width, 6),
              {
                backgroundColor: i % 2 === 0 ? color : secondary,
                opacity: 0.32 + (1 - progress) * 0.15,
                borderRadius: 3,
              },
            ]}
          />
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`reverse-drop-${i}`}
          style={[
            abs(84 + progress * 220 + i * 34, 24 + i * 28, 8, 8),
            {
              backgroundColor: secondary,
              opacity: 0.4,
              borderRadius: 4,
            },
          ]}
        />
      ))}
    </View>
  );
};

const v3YoyoLocal = (value: number) => (value <= 0.5 ? value * 2 : (1 - value) * 2);

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3lite-bookstore-parcel-three-scenes-lab",
  gameId: "r3lite-bookstore-parcel-three-scenes-lab",
  needsContinuousClock: true,
  objectSprites: {
    bookstore_shell: renderBookstoreShell,
    parcel_locker_ship_system: renderLockerSystem,
    wet_parcel: renderWetParcel,
    childhood_kitchen_shell: renderKitchenShell,
    transparent_jellyfish: renderJellyfish,
  },
  effectTypes: {
    seawater_leak_fx: renderSeawaterLeakFx,
    blue_waterlight_fx: renderBlueWaterlightFx,
    glowing_wet_trail_fx: renderTrailFx,
    reverse_water_fx: renderReverseWaterFx,
  },
  getActionLabel: (object) => {
    if (object.id === "pickup-keypad") return "输入取件码";
    if (object.id === "wet-parcel-gap") return "伸手取包裹";
    if (object.id === "sliding-parcel") return "追到尽头";
    if (object.id === "reflected-kitchen-door") return "碰白门";
    if (object.id === "kitchen-parcel") return "打开包裹";
    if (object.id === "sink-contact") return "让触须碰水槽";
    return undefined;
  },
};
