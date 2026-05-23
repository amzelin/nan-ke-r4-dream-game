import React from "react";
import { View } from "react-native";
import {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3Progress,
} from "../../pixel-dream-v3-motion";
import { V3OccludingFrame } from "../../pixel-dream-v3-primitives";

const getAnchors = (context: DreamObjectRenderContext) =>
  (
    (context.level as {
      geometryAnchors?: Array<{
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
      }>;
    }).geometryAnchors ?? []
  );

const getAnchor = (
  context: DreamObjectRenderContext,
  id: string,
): { id: string; x: number; y: number; width: number; height: number } | undefined =>
  getAnchors(context).find((anchor) => anchor.id === id);

const drawMask = ({
  left,
  top,
  width,
  height,
  scale,
  fill,
  edge,
  dripColor,
  eyeColor,
  tiltDeg = 0,
  opacity = 1,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  fill: string;
  edge: string;
  dripColor: string;
  eyeColor: string;
  tiltDeg?: number;
  opacity?: number;
}) => (
  <View
    style={{
      position: "absolute",
      left: left * scale,
      top: top * scale,
      width: width * scale,
      height: height * scale,
      opacity,
      transform: [{ rotate: `${tiltDeg}deg` }],
    }}
  >
    <View
      style={{
        position: "absolute",
        left: 4 * scale,
        top: 2 * scale,
        width: (width - 8) * scale,
        height: (height - 8) * scale,
        backgroundColor: fill,
        borderWidth: 2 * scale,
        borderColor: edge,
        borderRadius: 18 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        left: 12 * scale,
        top: 20 * scale,
        width: 10 * scale,
        height: 12 * scale,
        backgroundColor: eyeColor,
        borderRadius: 6 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        right: 12 * scale,
        top: 20 * scale,
        width: 10 * scale,
        height: 12 * scale,
        backgroundColor: eyeColor,
        borderRadius: 6 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        left: 28 * scale,
        top: 40 * scale,
        width: 8 * scale,
        height: 18 * scale,
        borderLeftWidth: 2 * scale,
        borderRightWidth: 2 * scale,
        borderBottomWidth: 2 * scale,
        borderColor: edge,
        borderBottomLeftRadius: 6 * scale,
        borderBottomRightRadius: 6 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        left: 7 * scale,
        bottom: -7 * scale,
        width: 4 * scale,
        height: 10 * scale,
        backgroundColor: dripColor,
        borderRadius: 3 * scale,
      }}
    />
    <View
      style={{
        position: "absolute",
        right: 8 * scale,
        bottom: -11 * scale,
        width: 5 * scale,
        height: 14 * scale,
        backgroundColor: dripColor,
        borderRadius: 3 * scale,
      }}
    />
  </View>
);

const renderBackstageMirrorSystem = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now, helpers } = context;
  const frameAnchor = getAnchor(context, "mirror-frame");
  const doorAnchor = getAnchor(context, "backstage-door");
  const chestAnchor = getAnchor(context, "lowest-mask-chest");
  const objectRect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const localMirror = frameAnchor
    ? {
        x: frameAnchor.x - object.x,
        y: frameAnchor.y - object.y,
        width: frameAnchor.width,
        height: frameAnchor.height,
      }
    : { x: 314, y: 30, width: 276, height: 252 };

  const localDoor = doorAnchor
    ? {
        x: doorAnchor.x - object.x,
        y: doorAnchor.y - object.y,
        width: doorAnchor.width,
        height: doorAnchor.height,
      }
    : { x: 740, y: 92, width: 92, height: 214 };

  const localChest = chestAnchor
    ? {
        x: chestAnchor.x - object.x,
        y: chestAnchor.y - object.y,
        width: chestAnchor.width,
        height: chestAnchor.height,
      }
    : { x: 316, y: 180, width: 72, height: 92 };

  const nearProgress = v3Progress(context, "near_mirror", { durationMs: 1200 });
  const touchTurn = v3Progress(context, "mask_touched", { durationMs: 1600, delayMs: 180 });
  const unrollProgress = v3Progress(context, "mirror_unrolled", { durationMs: 1700 });
  const bowProgress = v3Progress(context, "dragon_bowed", { durationMs: 1800 });

  const paradeLoopNow = v3Loop({ now }, 11000);
  const touchTime = activeFlags.mask_touched ?? now;
  const paradeLoopFrozen = v3Loop({ now: touchTime }, 11000);
  const paradeLoop = activeFlags.mask_touched ? paradeLoopFrozen : paradeLoopNow;

  const revealEase = v3EaseInOut(unrollProgress);
  const bowEase = v3EaseInOut(bowProgress);

  const revealEdgeLocalY = localMirror.y + localMirror.height - revealEase * localMirror.height;

  const paradePeople = new Array(7).fill(0).map((_, index) => {
    const lane = index % 3;
    const spacing = 40;
    const startX = -100 + index * spacing;
    const walkX = startX + paradeLoop * (localMirror.width + 180);
    const figureX = walkX;
    const figureY = 144 + lane * 20;
    const turnOffset = touchTurn * 2;
    const bodyWidth = 14 + (index % 2) * 2;
    const bodyHeight = 38 + lane * 4;
    return {
      key: `parade-${index}`,
      x: figureX,
      y: figureY,
      bodyWidth,
      bodyHeight,
      faceWidth: 18 + turnOffset * 7,
      faceHeight: 22,
      faceX: figureX - 2 - touchTurn * 2,
      tilt: activeFlags.mask_touched ? -2 + index * 0.4 : (index % 2 === 0 ? -4 : 3),
    };
  });

  const dragonHeadTop = 26 + bowEase * 28;
  const dragonHeadRotate = -1 + bowEase * 9;
  const faceOpacity = Math.max(0, bowEase * 1.2 - 0.15);

  return (
    <View style={[{ position: "absolute" }, objectRect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#544a56",
          borderRadius: 6 * scale,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: 92 * scale,
          backgroundColor: "#3b3240",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 272 * scale,
          width: object.width * scale,
          height: 82 * scale,
          backgroundColor: "#665964",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 20 * scale,
          top: 22 * scale,
          width: 230 * scale,
          height: 16 * scale,
          backgroundColor: "#6a6670",
          opacity: 0.35,
          borderRadius: 8 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 620 * scale,
          top: 18 * scale,
          width: 190 * scale,
          height: 14 * scale,
          backgroundColor: "#6a6670",
          opacity: 0.22,
          borderRadius: 8 * scale,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localDoor.x * scale,
          top: localDoor.y * scale,
          width: localDoor.width * scale,
          height: localDoor.height * scale,
          backgroundColor: "#5d4d51",
          borderWidth: 4 * scale,
          borderColor: "#34242b",
          borderTopLeftRadius: 8 * scale,
          borderTopRightRadius: 8 * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 14 * scale,
            top: 16 * scale,
            width: (localDoor.width - 28) * scale,
            height: (localDoor.height - 32) * scale,
            backgroundColor: "#725f64",
            borderWidth: 2 * scale,
            borderColor: "#443239",
          }}
        />
        <View
          style={{
            position: "absolute",
            right: 16 * scale,
            top: 108 * scale,
            width: 6 * scale,
            height: 6 * scale,
            backgroundColor: palette.text,
            borderRadius: 3 * scale,
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: 40 * scale,
          top: 54 * scale,
          width: 254 * scale,
          height: 170 * scale,
          backgroundColor: "#4b4049",
          borderWidth: 3 * scale,
          borderColor: "#3a3038",
          borderRadius: 6 * scale,
        }}
      />

      {drawMask({
        left: 58,
        top: 64,
        width: 48,
        height: 62,
        scale,
        fill: "#ddd4c8",
        edge: "#8a6f6b",
        dripColor: "#b6d6de",
        eyeColor: "#463d44",
        tiltDeg: -6,
      })}
      {drawMask({
        left: 104,
        top: 56,
        width: 50,
        height: 64,
        scale,
        fill: "#d8cfbf",
        edge: "#8c7164",
        dripColor: "#b6d6de",
        eyeColor: "#453942",
        tiltDeg: 2,
      })}
      {drawMask({
        left: 154,
        top: 60,
        width: 47,
        height: 60,
        scale,
        fill: "#e3d8ca",
        edge: "#87696a",
        dripColor: "#b6d6de",
        eyeColor: "#463943",
        tiltDeg: -1,
      })}
      {drawMask({
        left: 202,
        top: 54,
        width: 52,
        height: 66,
        scale,
        fill: "#d9cfc1",
        edge: "#8c726f",
        dripColor: "#b6d6de",
        eyeColor: "#44363e",
        tiltDeg: 5,
      })}
      {drawMask({
        left: 92,
        top: 126,
        width: 42,
        height: 54,
        scale,
        fill: "#d8c9bb",
        edge: "#8e7067",
        dripColor: "#b6d6de",
        eyeColor: "#483c42",
        tiltDeg: 3,
        opacity: 1 - nearProgress,
      })}

      <View
        style={{
          position: "absolute",
          left: 86 * scale,
          top: 177 * scale,
          width: 58 * scale,
          height: 6 * scale,
          backgroundColor: "#43353c",
          opacity: nearProgress * 0.85,
          borderRadius: 3 * scale,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localChest.x * scale,
          top: (localChest.y + localChest.height - 10) * scale,
          width: localChest.width * scale,
          height: 10 * scale,
          backgroundColor: "#201922",
          borderRadius: 5 * scale,
          opacity: activeFlags.near_mirror ? 0.25 : 0,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: localMirror.x * scale,
          top: localMirror.y * scale,
          width: localMirror.width * scale,
          height: localMirror.height * scale,
          backgroundColor: "#6c5d65",
          borderWidth: 6 * scale,
          borderColor: "#2b222a",
          borderRadius: 6 * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 8 * scale,
            width: (localMirror.width - 16) * scale,
            height: (localMirror.height - 16) * scale,
            backgroundColor: "#7c8592",
            opacity: 0.18,
          }}
        />
      </View>

      {(() => {
        const frame = {
          x: localMirror.x,
          y: localMirror.y,
          width: localMirror.width,
          height: localMirror.height,
        };
        return (
          <V3OccludingFrame frame={frame} scale={scale}>
            <View
              style={{
                position: "absolute",
                left: localMirror.x * scale,
                top: localMirror.y * scale,
                width: localMirror.width * scale,
                height: localMirror.height * scale,
                backgroundColor: "#50606b",
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: localMirror.width * scale,
                  height: 72 * scale,
                  backgroundColor: "#72808b",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 72 * scale,
                  width: localMirror.width * scale,
                  height: 48 * scale,
                  backgroundColor: "#7d8b94",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 120 * scale,
                  width: localMirror.width * scale,
                  height: 132 * scale,
                  backgroundColor: "#8b998d",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 150 * scale,
                  width: localMirror.width * scale,
                  height: 102 * scale,
                  backgroundColor: "#788363",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 18 * scale,
                  top: 130 * scale,
                  width: 240 * scale,
                  height: 3 * scale,
                  backgroundColor: "#676e58",
                  opacity: 0.5,
                }}
              />

              {paradePeople.map((person) => (
                <View
                  key={person.key}
                  style={{
                    position: "absolute",
                    left: person.x * scale,
                    top: person.y * scale,
                    width: 28 * scale,
                    height: 70 * scale,
                    transform: [{ rotate: `${person.tilt}deg` }],
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      left: 7 * scale,
                      top: 24 * scale,
                      width: person.bodyWidth * scale,
                      height: person.bodyHeight * scale,
                      backgroundColor: "#4d4249",
                      borderTopLeftRadius: 5 * scale,
                      borderTopRightRadius: 5 * scale,
                    }}
                  />
                  <View
                    style={{
                      position: "absolute",
                      left: person.faceX < person.x ? 0 : 4 * scale,
                      top: 8 * scale,
                      width: person.faceWidth * scale,
                      height: person.faceHeight * scale,
                      backgroundColor: "#e2d7ca",
                      borderWidth: 2 * scale,
                      borderColor: "#8f7068",
                      borderRadius: 8 * scale,
                    }}
                  >
                    <View
                      style={{
                        position: "absolute",
                        left: 4 * scale,
                        top: 6 * scale,
                        width: 3 * scale,
                        height: 4 * scale,
                        backgroundColor: "#433740",
                        borderRadius: 2 * scale,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        right: 4 * scale,
                        top: 6 * scale,
                        width: 3 * scale,
                        height: 4 * scale,
                        backgroundColor: "#433740",
                        borderRadius: 2 * scale,
                      }}
                    />
                  </View>
                </View>
              ))}

              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: dragonHeadTop * scale,
                  width: localMirror.width * scale,
                  height: 230 * scale,
                  opacity: revealEase,
                  transform: [{ rotate: `${dragonHeadRotate}deg` }],
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    left: 12 * scale,
                    top: 8 * scale,
                    width: 252 * scale,
                    height: 186 * scale,
                    backgroundColor: "#d4c5b6",
                    borderWidth: 4 * scale,
                    borderColor: "#8c6e61",
                    borderTopLeftRadius: 86 * scale,
                    borderTopRightRadius: 120 * scale,
                    borderBottomLeftRadius: 50 * scale,
                    borderBottomRightRadius: 36 * scale,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 162 * scale,
                    top: 12 * scale,
                    width: 82 * scale,
                    height: 52 * scale,
                    backgroundColor: "#d7cabd",
                    borderWidth: 3 * scale,
                    borderColor: "#8c6e61",
                    borderTopLeftRadius: 12 * scale,
                    borderTopRightRadius: 48 * scale,
                    borderBottomRightRadius: 12 * scale,
                    transform: [{ rotate: "18deg" }],
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 26 * scale,
                    top: 36 * scale,
                    width: 42 * scale,
                    height: 56 * scale,
                    backgroundColor: "#2a2327",
                    borderRadius: 22 * scale,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 104 * scale,
                    top: 58 * scale,
                    width: 48 * scale,
                    height: 64 * scale,
                    backgroundColor: "#241e23",
                    borderRadius: 25 * scale,
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      left: 7 * scale,
                      top: 8 * scale,
                      width: 34 * scale,
                      height: 46 * scale,
                      opacity: faceOpacity,
                    }}
                  >
                    <View
                      style={{
                        position: "absolute",
                        left: 8 * scale,
                        top: 2 * scale,
                        width: 18 * scale,
                        height: 18 * scale,
                        backgroundColor: "#d8d1c8",
                        borderRadius: 9 * scale,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        left: 12 * scale,
                        top: 18 * scale,
                        width: 10 * scale,
                        height: 18 * scale,
                        backgroundColor: "#c4b9aa",
                        borderBottomLeftRadius: 6 * scale,
                        borderBottomRightRadius: 6 * scale,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        left: 10 * scale,
                        top: 10 * scale,
                        width: 3 * scale,
                        height: 3 * scale,
                        backgroundColor: "#30272d",
                        borderRadius: 2 * scale,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        right: 10 * scale,
                        top: 10 * scale,
                        width: 3 * scale,
                        height: 3 * scale,
                        backgroundColor: "#30272d",
                        borderRadius: 2 * scale,
                      }}
                    />
                  </View>
                </View>
                <View
                  style={{
                    position: "absolute",
                    left: 56 * scale,
                    top: 114 * scale,
                    width: 142 * scale,
                    height: 40 * scale,
                    borderBottomWidth: 4 * scale,
                    borderColor: "#8c6e61",
                    borderBottomLeftRadius: 28 * scale,
                    borderBottomRightRadius: 38 * scale,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 76 * scale,
                    top: 134 * scale,
                    width: 72 * scale,
                    height: 18 * scale,
                    backgroundColor: "#b84d4f",
                    borderRadius: 9 * scale,
                    opacity: 0.75,
                  }}
                />
              </View>

              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: localMirror.width * scale,
                  height: Math.max(0, revealEdgeLocalY - localMirror.y) * scale,
                  backgroundColor: "#72808b",
                  opacity: unrollProgress > 0 ? 0.92 : 1,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: revealEdgeLocalY * scale - localMirror.y * scale,
                  width: localMirror.width * scale,
                  height: 14 * scale,
                  backgroundColor: "#d8d0c6",
                  borderTopWidth: 2 * scale,
                  borderBottomWidth: 2 * scale,
                  borderColor: "#7c6b6c",
                  opacity: unrollProgress > 0 ? 1 : 0,
                }}
              />
            </View>
          </V3OccludingFrame>
        );
      })()}

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 312 * scale,
          width: object.width * scale,
          height: 22 * scale,
          backgroundColor: "#4d434b",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 36 * scale,
          top: 314 * scale,
          width: 560 * scale,
          height: 7 * scale,
          backgroundColor: "#7aa2af",
          opacity: 0.55,
          borderRadius: 4 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 210 * scale,
          top: 316 * scale,
          width: 260 * scale,
          height: 4 * scale,
          backgroundColor: "#a7d1dc",
          opacity: 0.5,
          borderRadius: 2 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 548 * scale,
          top: 316 * scale,
          width: (36 + bowEase * 50) * scale,
          height: 10 * scale,
          backgroundColor: "#7aa2af",
          opacity: 0.72,
          borderRadius: 5 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 602 * scale,
          top: 310 * scale,
          width: (20 + bowEase * 28) * scale,
          height: 18 * scale,
          backgroundColor: "#7aa2af",
          opacity: 0.38 + bowEase * 0.18,
          borderRadius: 8 * scale,
        }}
      />
    </View>
  );
};

const renderLowestMaskHotspot = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const slide = v3EaseInOut(v3Progress(context, "near_mirror", { durationMs: 1200 }));
  const startWorldX = 130;
  const startWorldY = 206;
  const dx = startWorldX - object.x;
  const dy = startWorldY - object.y;
  const sway = Math.sin(context.now / 280) * 2.2;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: (object.width * 0.5 - 1) * scale,
          top: (-34 + (1 - slide) * dy) * scale,
          width: 2 * scale,
          height: (38 + slide * 8) * scale,
          backgroundColor: "#d0c6b8",
          opacity: 0.7,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (dx * (1 - slide) + sway) * scale,
          top: (dy * (1 - slide) + sway * 0.2) * scale,
          width: object.width * scale,
          height: object.height * scale,
          transform: [{ rotate: `${(1 - slide) * 4 + sway * 0.7}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 5 * scale,
            top: 4 * scale,
            width: (object.width - 10) * scale,
            height: (object.height - 14) * scale,
            backgroundColor: "#e2d8c9",
            borderWidth: 2 * scale,
            borderColor: "#8b6d66",
            borderRadius: 20 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 17 * scale,
            top: 26 * scale,
            width: 11 * scale,
            height: 12 * scale,
            backgroundColor: "#443940",
            borderRadius: 6 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            right: 17 * scale,
            top: 26 * scale,
            width: 11 * scale,
            height: 12 * scale,
            backgroundColor: "#443940",
            borderRadius: 6 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 31 * scale,
            top: 48 * scale,
            width: 8 * scale,
            height: 20 * scale,
            borderLeftWidth: 2 * scale,
            borderRightWidth: 2 * scale,
            borderBottomWidth: 2 * scale,
            borderColor: "#8b6d66",
            borderBottomLeftRadius: 6 * scale,
            borderBottomRightRadius: 6 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 11 * scale,
            bottom: 1 * scale,
            width: 5 * scale,
            height: 11 * scale,
            backgroundColor: palette.glow,
            borderRadius: 3 * scale,
            opacity: 0.8,
          }}
        />
        <View
          style={{
            position: "absolute",
            right: 12 * scale,
            bottom: -3 * scale,
            width: 5 * scale,
            height: 16 * scale,
            backgroundColor: palette.glow,
            borderRadius: 3 * scale,
            opacity: 0.92,
          }}
        />
      </View>
    </View>
  );
};

const renderMaskDripEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.accent;
  const count = effect.count ?? 14;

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
      {new Array(count).fill(0).map((_, index) => {
        const lane = index / Math.max(1, count - 1);
        const baseX = 12 + lane * (effect.width - 24);
        const dropLoop = v3Loop({ now: now + index * 160 }, 2600);
        const dropY = 12 + dropLoop * (effect.height - 26);
        const length = 10 + ((index * 7) % 18);
        return (
          <View key={`drip-${index}`}>
            <View
              style={{
                position: "absolute",
                left: baseX * scale,
                top: Math.max(0, dropY - length) * scale,
                width: 2 * scale,
                height: length * scale,
                backgroundColor: secondary,
                opacity: 0.18 + (1 - dropLoop) * 0.3,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (baseX - 2) * scale,
                top: dropY * scale,
                width: 6 * scale,
                height: 10 * scale,
                backgroundColor: color,
                borderRadius: 4 * scale,
                opacity: 0.55 + (1 - dropLoop) * 0.35,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderFloorRunoffEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.mid;
  const count = effect.count ?? 10;
  const stream = v3Loop({ now }, 3400);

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
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 18 * scale,
          width: effect.width * scale,
          height: 5 * scale,
          backgroundColor: secondary,
          borderRadius: 3 * scale,
          opacity: 0.32,
        }}
      />
      {new Array(count).fill(0).map((_, index) => {
        const lane = index / count;
        const x = (lane * effect.width + stream * 80 + index * 18) % effect.width;
        const width = 18 + (index % 3) * 12;
        return (
          <View
            key={`runoff-${index}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: (15 + (index % 3) * 3) * scale,
              width: width * scale,
              height: (4 + (index % 2)) * scale,
              backgroundColor: color,
              borderRadius: 3 * scale,
              opacity: 0.3 + ((count - index) / count) * 0.25,
            }}
          />
        );
      })}
    </View>
  );
};

const renderMirrorRevealEdgeEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, now } = context;
  const progress = v3Progress(context, "mask_touched", { durationMs: 1100 });
  const sweep = v3Loop({ now }, 1800);
  const color = effect.color ?? context.palette.text;
  const secondary = effect.secondaryColor ?? context.palette.shadow;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        opacity: progress,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 8 * scale,
          width: effect.width * scale,
          height: 8 * scale,
          backgroundColor: color,
          borderTopWidth: 2 * scale,
          borderBottomWidth: 2 * scale,
          borderColor: secondary,
          borderRadius: 4 * scale,
          opacity: 0.82,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: sweep * (effect.width - 26) * scale,
          top: 4 * scale,
          width: 26 * scale,
          height: 16 * scale,
          backgroundColor: context.palette.glow,
          borderRadius: 8 * scale,
          opacity: 0.3,
        }}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r2-mask-parade-mirror-lab",
  gameId: "r3r2-mask-parade-mirror-lab",
  needsContinuousClock: true,
  objectSprites: {
    backstage_mirror_space_system: renderBackstageMirrorSystem,
    lowest_mask_hotspot: renderLowestMaskHotspot,
  },
  effectTypes: {
    mask_drip_attached: renderMaskDripEffect,
    floor_runoff_attached: renderFloorRunoffEffect,
    mirror_reveal_edge: renderMirrorRevealEdgeEffect,
  },
  getActionLabel: (object) => {
    if (object.id === "mirror-approach-hotspot") return "靠近镜子";
    if (object.id === "lowest-mask-contact") return "摸面具";
    if (object.id === "mirror-lower-edge-contact") return "看镜面卷起";
    if (object.id === "dragon-eye-contact") return "望向空眼";
    return undefined;
  },
};
