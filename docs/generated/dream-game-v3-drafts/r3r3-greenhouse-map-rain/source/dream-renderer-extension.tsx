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
  v3OrbitPoint,
  v3Progress,
} from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const worldRect = (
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
        endY?: number;
      }>;
    }).geometryAnchors ?? []
  );

const getOccludingFrames = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
) =>
  (
    (level as {
      occludingFrames?: Array<{
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
      }>;
    }).occludingFrames ?? []
  );

const findAnchor = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
  id: string,
) => getAnchors(level).find((anchor) => anchor.id === id);

const findFrame = (
  level: DreamObjectRenderContext["level"] | DreamEffectRenderContext["level"],
  id: string,
) => getOccludingFrames(level).find((frame) => frame.id === id);

const renderLine = ({
  lineKey,
  x1,
  y1,
  x2,
  y2,
  thickness,
  color,
  opacity = 1,
  scale,
}: {
  lineKey?: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
  color: string;
  opacity?: number;
  scale: number;
}) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <View
      key={lineKey}
      style={{
        position: "absolute",
        left: x1 * scale,
        top: y1 * scale,
        width: length * scale,
        height: thickness * scale,
        backgroundColor: color,
        opacity,
        borderRadius: (thickness * scale) / 2,
        transform: [{ rotate: `${angle}deg` }],
        transformOrigin: "left center",
      }}
    />
  );
};

const renderRoofDroplets = ({
  x,
  y,
  width,
  height,
  scale,
  color,
  highlight,
  now,
  rainProgress,
  count,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  color: string;
  highlight: string;
  now: number;
  rainProgress: number;
  count: number;
}) => {
  const nodes: React.ReactNode[] = [];
  const drift = v3EaseInOut(rainProgress);
  for (let i = 0; i < count; i += 1) {
    const seed = i * 97;
    const col = (seed * 37) % width;
    const row = 8 + ((seed * 19) % Math.max(12, height - 18));
    const localLoop = v3Loop({ now: now + i * 83 }, 2200 + (i % 5) * 180);
    const jitter = (localLoop - 0.5) * 6;
    const targetX =
      col +
      (col < width * 0.48
        ? -24 - (i % 6) * 5
        : 24 + ((i + 3) % 6) * 5);
    const currentX = col + (targetX - col) * drift + jitter * drift;
    const dropW = 3 + (i % 3);
    const dropH = 6 + (i % 4);
    nodes.push(
      <View
        key={`drop-${i}`}
        style={{
          position: "absolute",
          left: (x + currentX) * scale,
          top: (y + row + ((i % 4) - 1.5) * 1.8) * scale,
          width: dropW * scale,
          height: dropH * scale,
          borderRadius: 3 * scale,
          backgroundColor: i % 4 === 0 ? highlight : color,
          opacity: 0.38 + (1 - rainProgress) * 0.22,
        }}
      />,
    );
  }
  return nodes;
};

const renderMapHairRivers = ({
  mapX,
  mapY,
  mapW,
  mapH,
  scale,
  color,
  glow,
}: {
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
  scale: number;
  color: string;
  glow: string;
}) => {
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < 11; i += 1) {
    const x = mapX + 24 + i * 16;
    const top = mapY + 22 + (i % 3) * 9;
    const bottom = mapY + mapH - 32 - (i % 4) * 6;
    const midShift = i % 2 === 0 ? -14 : 10;
    nodes.push(
      renderLine({
        lineKey: `map-river-a-${i}`,
        x1: x,
        y1: top,
        x2: x + midShift,
        y2: (top + bottom) / 2,
        thickness: 2,
        color: glow,
        opacity: 0.55,
        scale,
      }),
    );
    nodes.push(
      renderLine({
        lineKey: `map-river-b-${i}`,
        x1: x + midShift,
        y1: (top + bottom) / 2,
        x2: x + (i % 2 === 0 ? 8 : -6),
        y2: bottom,
        thickness: 2,
        color,
        opacity: 0.9,
        scale,
      }),
    );
  }
  return nodes;
};

const renderWetThreads = ({
  mapX,
  mapY,
  mapW,
  mapH,
  ringCenterX,
  ringCenterY,
  riverProgress,
  scale,
  color,
  glow,
}: {
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
  ringCenterX: number;
  ringCenterY: number;
  riverProgress: number;
  scale: number;
  color: string;
  glow: string;
}) => {
  const nodes: React.ReactNode[] = [];
  const eased = v3EaseInOut(riverProgress);
  const starts = [
    { x: mapX + 28, y: mapY + mapH - 22 },
    { x: mapX + 68, y: mapY + 32 },
    { x: mapX + 110, y: mapY + mapH - 38 },
    { x: mapX + 154, y: mapY + 46 },
    { x: mapX + 198, y: mapY + mapH - 28 },
    { x: mapX + mapW - 18, y: mapY + 54 },
  ];

  starts.forEach((start, i) => {
    const angle = 220 + i * 24;
    const ringPoint = v3OrbitPoint(ringCenterX, ringCenterY, 114, 50, angle);
    const bulgeX = start.x + (ringPoint.x - start.x) * eased * 0.58 + (i % 2 === 0 ? 12 : -12);
    const bulgeY = start.y + (ringPoint.y - start.y) * eased * 0.4 + 10;
    const endX = start.x + (ringPoint.x - start.x) * eased;
    const endY = start.y + (ringPoint.y - start.y) * eased;

    nodes.push(
      renderLine({
        lineKey: `wet-thread-a-${i}`,
        x1: start.x,
        y1: start.y,
        x2: bulgeX,
        y2: bulgeY,
        thickness: 3,
        color: glow,
        opacity: 0.45 + eased * 0.22,
        scale,
      }),
    );
    nodes.push(
      renderLine({
        lineKey: `wet-thread-b-${i}`,
        x1: bulgeX,
        y1: bulgeY,
        x2: endX,
        y2: endY,
        thickness: 4,
        color,
        opacity: 0.68 + eased * 0.28,
        scale,
      }),
    );
  });

  return nodes;
};

const renderRingSegments = ({
  centerX,
  centerY,
  progress,
  scale,
  color,
  glow,
}: {
  centerX: number;
  centerY: number;
  progress: number;
  scale: number;
  color: string;
  glow: string;
}) => {
  const nodes: React.ReactNode[] = [];
  const eased = v3EaseOut(progress);
  const radiusX = 118 - 36 * eased;
  const radiusY = 56 - 16 * eased;
  const total = 18;
  const visibleCount = Math.max(1, Math.floor(total * eased));

  for (let i = 0; i < visibleCount; i += 1) {
    const angle = (360 / total) * i + 8;
    const point = v3OrbitPoint(centerX, centerY, radiusX, radiusY, angle);
    nodes.push(
      <View
        key={`ring-${i}`}
        style={{
          position: "absolute",
          left: (point.x - 10) * scale,
          top: (point.y - 2) * scale,
          width: 20 * scale,
          height: 5 * scale,
          borderRadius: 3 * scale,
          backgroundColor: i % 3 === 0 ? glow : color,
          opacity: 0.52 + eased * 0.35,
          transform: [{ rotate: `${angle}deg` }],
        }}
      />,
    );
  }

  return nodes;
};

const GreenhouseRoomSystem = (context: DreamObjectRenderContext) => {
  const { object, level, scale, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const isEnding = level.id === "ending-observation";
  const rainProgress = isEnding
    ? 1
    : v3Progress(context, "badge_touched", { durationMs: 2600 });
  const riverProgress = isEnding
    ? 1
    : v3Progress(context, "rain_redirected", { durationMs: 3200 });
  const growthProgress = isEnding
    ? 1
    : v3Progress(context, "river_ring_closed", { durationMs: 2800 });

  const rainTouched = isEnding || Boolean(activeFlags.badge_touched);
  const riversReleased = isEnding || Boolean(activeFlags.rain_redirected);
  const ringClosed = isEnding || Boolean(activeFlags.river_ring_closed);

  const ambient = v3Loop({ now }, 2400);
  const roofFrame = findFrame(level, isEnding ? "ending-roof-occlusion" : "roof_occlusion") ?? {
    id: "roof-fallback",
    x: 82,
    y: 48,
    width: 794,
    height: 144,
  };
  const potRimFrame = findFrame(level, isEnding ? "ending-pot-rim-occlusion" : "pot_rim_occlusion") ?? {
    id: "pot-fallback",
    x: 396,
    y: 304,
    width: 170,
    height: 44,
  };

  const roofAnchor = findAnchor(level, "roof_glass_field") ?? {
    id: "roof_glass_field",
    x: 86,
    y: 54,
    width: 786,
    height: 130,
  };
  const mapAnchor = findAnchor(level, "map_wall_frame") ?? {
    id: "map_wall_frame",
    x: 206,
    y: 116,
    width: 242,
    height: 154,
  };
  const potAnchor =
    findAnchor(level, isEnding ? "ending_room_compositor" : "pot_subject") ??
    findAnchor(level, "pot_subject") ?? {
      id: "pot_subject",
      x: 390,
      y: 284,
      width: 182,
      height: 146,
    };

  const localRoof = {
    x: roofAnchor.x - object.x,
    y: roofAnchor.y - object.y,
    width: roofAnchor.width,
    height: roofAnchor.height,
  };
  const localMap = {
    x: mapAnchor.x - object.x,
    y: mapAnchor.y - object.y,
    width: mapAnchor.width,
    height: mapAnchor.height,
  };
  const localPot = {
    x: 390 - object.x,
    y: 284 - object.y,
    width: 182,
    height: 146,
  };
  const localRoofFrame = {
    x: roofFrame.x - object.x,
    y: roofFrame.y - object.y,
    width: roofFrame.width,
    height: roofFrame.height,
  };
  const localPotRimFrame = {
    x: potRimFrame.x - object.x,
    y: potRimFrame.y - object.y,
    width: potRimFrame.width,
    height: potRimFrame.height,
  };

  const potCenterX = localPot.x + localPot.width / 2;
  const potCenterY = localPot.y + 72;

  const tinyFieldProgress = v3EaseOut(growthProgress);
  const fieldHeight = 10 + tinyFieldProgress * 36;
  const poleVisibleHeight = 20 + tinyFieldProgress * 300;

  return (
    <View style={[rect, { position: "absolute", overflow: "visible" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#314248",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: 270 * scale,
          backgroundColor: "#44545a",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 270 * scale,
          width: object.width * scale,
          height: 154 * scale,
          backgroundColor: "#53635f",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 44 * scale,
          top: 18 * scale,
          width: 800 * scale,
          height: 164 * scale,
          backgroundColor: "#86a4b233",
          borderColor: "#aac7d4",
          borderWidth: 2 * scale,
          transform: [{ skewX: "-12deg" }],
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={`roof-beam-${i}`}
            style={{
              position: "absolute",
              left: (86 + i * 156) * scale,
              top: 20 * scale,
              width: 14 * scale,
              height: 178 * scale,
              backgroundColor: palette.tileDark,
              opacity: 0.88,
              transform: [{ rotate: `${10 - i * 1.2}deg` }],
            }}
          />
        ))}
        <View
          style={{
            position: "absolute",
            left: 54 * scale,
            top: 184 * scale,
            width: 786 * scale,
            height: 10 * scale,
            backgroundColor: palette.tileDark,
            opacity: 0.95,
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: localRoof.x * scale,
          top: localRoof.y * scale,
          width: localRoof.width * scale,
          height: localRoof.height * scale,
          backgroundColor: "#b7d1df1f",
        }}
      />

      {renderRoofDroplets({
        x: localRoof.x,
        y: localRoof.y,
        width: localRoof.width,
        height: localRoof.height,
        scale,
        color: "#c6e4ff",
        highlight: "#e5f5ff",
        now,
        rainProgress,
        count: isEnding ? 30 : 54,
      })}

      <View
        style={{
          position: "absolute",
          left: 118 * scale,
          top: 78 * scale,
          width: 360 * scale,
          height: 208 * scale,
          backgroundColor: "#425157",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 118 * scale,
          top: 78 * scale,
          width: 360 * scale,
          height: 208 * scale,
          borderColor: "#6d7b72",
          borderWidth: 6 * scale,
        }}
      />

      {[0, 1, 2, 3].map((i) => (
        <View
          key={`wall-plank-${i}`}
          style={{
            position: "absolute",
            left: (146 + i * 82) * scale,
            top: 84 * scale,
            width: 6 * scale,
            height: 196 * scale,
            backgroundColor: "#55645f",
            opacity: 0.7,
          }}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: localMap.x * scale,
          top: localMap.y * scale,
          width: localMap.width * scale,
          height: localMap.height * scale,
          backgroundColor: "#c5b89a",
          borderColor: "#786b57",
          borderWidth: 6 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (localMap.x + 8) * scale,
          top: (localMap.y + 8) * scale,
          width: (localMap.width - 16) * scale,
          height: (localMap.height - 16) * scale,
          backgroundColor: "#d9ccaf",
        }}
      />
      {renderMapHairRivers({
        mapX: localMap.x,
        mapY: localMap.y,
        mapW: localMap.width,
        mapH: localMap.height,
        scale,
        color: palette.accent,
        glow: palette.glow,
      })}
      {[0, 1, 2, 3].map((i) => (
        <View
          key={`pin-${i}`}
          style={{
            position: "absolute",
            left: (localMap.x + (i < 2 ? 10 : localMap.width - 18)) * scale,
            top: (localMap.y + (i % 2 === 0 ? 10 : localMap.height - 18)) * scale,
            width: 8 * scale,
            height: 8 * scale,
            borderRadius: 4 * scale,
            backgroundColor: "#85745f",
          }}
        />
      ))}

      {rainTouched && (
        <View>
          <View
            style={{
              position: "absolute",
              left: (localMap.x - 8) * scale,
              top: (localMap.y - 8) * scale,
              width: (localMap.width + 16) * scale,
              height: (localMap.height + 16) * scale,
              borderColor: "#d6efff",
              borderWidth: 2 * scale,
              opacity: 0.25 + 0.45 * v3EaseInOut(rainProgress),
            }}
          />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const edgeX = i < 4 ? localMap.x - 6 : localMap.x + localMap.width + 2;
            const edgeY = localMap.y + 18 + (i % 4) * 30;
            return (
              <View
                key={`sink-drop-${i}`}
                style={{
                  position: "absolute",
                  left: edgeX * scale,
                  top: edgeY * scale,
                  width: 8 * scale,
                  height: 8 * scale,
                  borderRadius: 4 * scale,
                  backgroundColor: "#e4f4ff",
                  opacity: 0.22 + v3EaseInOut(rainProgress) * 0.46,
                }}
              />
            );
          })}
        </View>
      )}

      <View
        style={{
          position: "absolute",
          left: 764 * scale,
          top: 198 * scale,
          width: 82 * scale,
          height: 194 * scale,
          backgroundColor: "#44595d",
          borderColor: "#6e827d",
          borderWidth: 5 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 786 * scale,
          top: 230 * scale,
          width: 38 * scale,
          height: 126 * scale,
          backgroundColor: "#93a8aa33",
          borderColor: "#b6ccd4",
          borderWidth: 2 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 600 * scale,
          top: 330 * scale,
          width: 92 * scale,
          height: 18 * scale,
          backgroundColor: "#405053",
          opacity: 0.45,
          transform: [{ skewX: "-18deg" }],
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localPot.x * scale,
          top: localPot.y * scale,
          width: localPot.width * scale,
          height: localPot.height * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 12 * scale,
            top: 18 * scale,
            width: 158 * scale,
            height: 34 * scale,
            borderRadius: 18 * scale,
            backgroundColor: "#8f6f4e",
            borderColor: "#ba9670",
            borderWidth: 4 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 30 * scale,
            top: 34 * scale,
            width: 122 * scale,
            height: 42 * scale,
            borderRadius: 22 * scale,
            backgroundColor: "#394445",
            opacity: 0.82,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 28 * scale,
            top: 44 * scale,
            width: 126 * scale,
            height: 52 * scale,
            borderRadius: 28 * scale,
            backgroundColor: "#232f31",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 18 * scale,
            top: 42 * scale,
            width: 146 * scale,
            height: 84 * scale,
            borderBottomLeftRadius: 24 * scale,
            borderBottomRightRadius: 24 * scale,
            backgroundColor: "#7a5d42",
            borderColor: "#5f4835",
            borderWidth: 4 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 42 * scale,
            top: 104 * scale,
            width: 96 * scale,
            height: 12 * scale,
            backgroundColor: "#5e4530",
            opacity: 0.32,
            borderRadius: 6 * scale,
          }}
        />
      </View>

      {riversReleased &&
        renderWetThreads({
          mapX: localMap.x,
          mapY: localMap.y,
          mapW: localMap.width,
          mapH: localMap.height,
          ringCenterX: potCenterX,
          ringCenterY: potCenterY,
          riverProgress,
          scale,
          color: palette.accent,
          glow: palette.glow,
        })}

      {riversReleased &&
        renderRingSegments({
          centerX: potCenterX,
          centerY: potCenterY,
          progress: riverProgress,
          scale,
          color: palette.accent,
          glow: palette.glow,
        })}

      {!rainTouched && (
        <View
          style={{
            position: "absolute",
            left: (localPot.x + 72) * scale,
            top: (localPot.y + 58) * scale,
            width: 38 * scale,
            height: 24 * scale,
            backgroundColor: "#d7b44a",
            borderColor: "#8e6c17",
            borderWidth: 2 * scale,
            borderRadius: 4 * scale,
            transform: [{ rotate: "-8deg" }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 12 * scale,
              top: 5 * scale,
              width: 14 * scale,
              height: 14 * scale,
              borderRadius: 7 * scale,
              backgroundColor: "#784b1f",
              opacity: 0.5,
            }}
          />
        </View>
      )}

      <View
        style={{
          position: "absolute",
          left: (localPot.x + 34) * scale,
          top: (localPot.y + 42) * scale,
          width: 114 * scale,
          height: 76 * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 4 * scale,
            top: (66 - fieldHeight) * scale,
            width: 106 * scale,
            height: fieldHeight * scale,
            borderRadius: 18 * scale,
            backgroundColor: ringClosed ? "#6fa173" : "#4a5b4c",
            opacity: ringClosed ? 0.95 : 0,
            transform: [{ scaleY: 0.78 + tinyFieldProgress * 0.22 }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 16 * scale,
            top: (76 - fieldHeight + 10) * scale,
            width: 82 * scale,
            height: Math.max(0, fieldHeight - 16) * scale,
            borderRadius: 14 * scale,
            borderColor: "#cf7d70",
            borderWidth: ringClosed ? 3 * scale : 0,
            opacity: clamp01(growthProgress * 1.1),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 50 * scale,
            top: (74 - fieldHeight + 8) * scale,
            width: 3 * scale,
            height: Math.max(10, fieldHeight - 10) * scale,
            backgroundColor: "#eef7ff",
            opacity: clamp01(growthProgress * 1.2),
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: localPotRimFrame.x * scale,
          top: localPotRimFrame.y * scale,
          width: localPotRimFrame.width * scale,
          height: localPotRimFrame.height * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: (potCenterX - localPotRimFrame.x - 1.5) * scale,
            top: (potCenterY - poleVisibleHeight - localPotRimFrame.y + 10) * scale,
            width: 3 * scale,
            height: poleVisibleHeight * scale,
            backgroundColor: "#edf4fb",
            opacity: clamp01(growthProgress * 1.15),
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: (potCenterX - 1.5) * scale,
          top: (potCenterY - Math.min(160, poleVisibleHeight)) * scale,
          width: 3 * scale,
          height: Math.min(160, poleVisibleHeight) * scale,
          backgroundColor: "#edf4fb",
          opacity: clamp01(growthProgress * 1.15),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localRoofFrame.x * scale,
          top: localRoofFrame.y * scale,
          width: localRoofFrame.width * scale,
          height: localRoofFrame.height * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: (potCenterX - localRoofFrame.x - 1.5) * scale,
            top: (potCenterY - poleVisibleHeight - localRoofFrame.y) * scale,
            width: 3 * scale,
            height: poleVisibleHeight * scale,
            backgroundColor: "#edf4fb",
            opacity: clamp01(growthProgress * 1.15),
          }}
        />
          <View
            style={{
              position: "absolute",
              left: (potCenterX - localRoofFrame.x + 2) * scale,
              top: Math.max(6, potCenterY - poleVisibleHeight - localRoofFrame.y + 18) * scale,
              width: 20 * scale,
              height: 12 * scale,
              backgroundColor: "#c74f4b",
              opacity: clamp01(growthProgress - 0.15),
            }}
          />
      </View>

      <View
        style={{
          position: "absolute",
          left: localPot.x * scale,
          top: (localPot.y + 18) * scale,
          width: localPot.width * scale,
          height: 36 * scale,
          borderRadius: 18 * scale,
          borderColor: "#d8b28a",
          borderWidth: 3 * scale,
          backgroundColor: "#9c7856",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: (localPot.x + 24) * scale,
          top: (localPot.y + 22) * scale,
          width: 134 * scale,
          height: 22 * scale,
          borderRadius: 12 * scale,
          backgroundColor: "#b78a63",
          opacity: 0.8,
        }}
      />

      {ringClosed && (
        <View
          style={{
            position: "absolute",
            left: (localPot.x + 30) * scale,
            top: (localPot.y + 96) * scale,
            width: 120 * scale,
            height: 10 * scale,
            backgroundColor: palette.shadow,
            opacity: 0.22 + ambient * 0.08,
            borderRadius: 5 * scale,
          }}
        />
      )}

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 340 * scale,
          width: object.width * scale,
          height: 84 * scale,
          backgroundColor: "#61716b",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 336 * scale,
          width: object.width * scale,
          height: 8 * scale,
          backgroundColor: "#74857f",
          opacity: 0.8,
        }}
      />
    </View>
  );
};

const RoofRainCrawlFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now, palette } = context;
  const progress =
    context.level.id === "ending-observation"
      ? 1
      : v3Progress(context, "badge_touched", { durationMs: effect.durationMs ?? 2600 });
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.text;
  const count = effect.count ?? 24;

  return (
    <View style={worldRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {Array.from({ length: count }).map((_, i) => {
        const loop = v3Loop({ now: now + i * 67 }, 1700 + (i % 4) * 170);
        const baseX = (i * 31) % Math.max(1, effect.width - 10);
        const y = 4 + ((i * 17) % Math.max(8, effect.height - 10));
        const shift = (loop - 0.5) * (20 + progress * 36) + (i % 2 === 0 ? -18 : 18) * progress;
        return (
          <View
            key={`fx-rain-${i}`}
            style={{
              position: "absolute",
              left: (baseX + shift) * scale,
              top: y * scale,
              width: (2 + (i % 3)) * scale,
              height: (5 + (i % 4)) * scale,
              borderRadius: 3 * scale,
              backgroundColor: i % 3 === 0 ? secondary : color,
              opacity: 0.24 + progress * 0.52,
            }}
          />
        );
      })}
    </View>
  );
};

const MapRiverWetlineFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, palette } = context;
  const progress = v3Progress(context, "rain_redirected", {
    durationMs: effect.durationMs ?? 3200,
  });
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.glow;
  const eased = v3EaseInOut(progress);

  const starts = [
    { x: 26, y: 120 },
    { x: 84, y: 36 },
    { x: 134, y: 146 },
    { x: 196, y: 50 },
    { x: 246, y: 150 },
    { x: 212, y: 88 },
  ];

  return (
    <View style={worldRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      {starts.map((start, i) => {
        const end = v3OrbitPoint(234, 212, 118 - eased * 24, 58 - eased * 8, 208 + i * 22);
        return (
          <React.Fragment key={`wetline-${i}`}>
            {renderLine({
              x1: start.x,
              y1: start.y,
              x2: start.x + (end.x - start.x) * eased * 0.52 + (i % 2 === 0 ? 10 : -10),
              y2: start.y + (end.y - start.y) * eased * 0.34,
              thickness: 3,
              color: secondary,
              opacity: 0.34 + eased * 0.18,
              scale,
            })}
            {renderLine({
              x1: start.x + (end.x - start.x) * eased * 0.52 + (i % 2 === 0 ? 10 : -10),
              y1: start.y + (end.y - start.y) * eased * 0.34,
              x2: start.x + (end.x - start.x) * eased,
              y2: start.y + (end.y - start.y) * eased,
              thickness: 4,
              color,
              opacity: 0.46 + eased * 0.34,
              scale,
            })}
          </React.Fragment>
        );
      })}
    </View>
  );
};

const PotGrowthFx = (context: DreamEffectRenderContext) => {
  const { effect, scale, now, palette } = context;
  const progress = v3Progress(context, "river_ring_closed", {
    durationMs: effect.durationMs ?? 2800,
  });
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.glow;
  const count = effect.count ?? 12;
  const eased = v3EaseOut(progress);

  return (
    <View style={worldRect(effect.x, effect.y, effect.width, effect.height, scale)}>
      <View
        style={{
          position: "absolute",
          left: 22 * scale,
          top: (52 - eased * 18) * scale,
          width: 110 * scale,
          height: (18 + eased * 20) * scale,
          borderRadius: 18 * scale,
          backgroundColor: secondary,
          opacity: 0.08 + eased * 0.18,
        }}
      />
      {Array.from({ length: count }).map((_, i) => {
        const loop = v3Loop({ now: now + i * 91 }, 1600 + (i % 5) * 140);
        const x = 20 + ((i * 11) % 108);
        const rise = eased * 28 + loop * 10;
        return (
          <View
            key={`growth-${i}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: (74 - rise - (i % 3) * 4) * scale,
              width: (4 + (i % 3)) * scale,
              height: (4 + (i % 3)) * scale,
              borderRadius: 4 * scale,
              backgroundColor: i % 2 === 0 ? secondary : color,
              opacity: 0.14 + eased * 0.38,
            }}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r3-greenhouse-map-rain-lab",
  gameId: "r3r3-greenhouse-map-rain-lab",
  needsContinuousClock: true,
  objectSprites: {
    greenhouse_room_system: GreenhouseRoomSystem,
  },
  effectTypes: {
    roof_rain_crawl_fx: RoofRainCrawlFx,
    map_river_wetline_fx: MapRiverWetlineFx,
    pot_growth_fx: PotGrowthFx,
  },
  getActionLabel: (object) => {
    switch (object.id) {
      case "school_badge_touch":
        return "Touch badge";
      case "map_edge_convergence":
        return "Follow rain";
      case "river_ring_closure":
        return "Watch ring";
      case "blocked_flagpole_inspection":
      case "ending_flagpole_read":
        return "Inspect";
      default:
        return undefined;
    }
  },
};
