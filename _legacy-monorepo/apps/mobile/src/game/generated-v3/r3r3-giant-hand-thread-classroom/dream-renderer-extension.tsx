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
  v3RotationAngle,
} from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * clamp01(t);

const getAnchors = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
): Array<{ id: string; x: number; y: number; width: number; height: number }> =>
  ((context.level as {
    geometryAnchors?: Array<{ id: string; x: number; y: number; width: number; height: number }>;
  }).geometryAnchors ?? []);

const getAnchor = (
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
): { id: string; x: number; y: number; width: number; height: number } | undefined =>
  getAnchors(context).find((anchor) => anchor.id === id);

const localPoint = (
  object: { x: number; y: number },
  worldX: number,
  worldY: number,
) => ({
  x: worldX - object.x,
  y: worldY - object.y,
});

const lineSegment = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  thickness: number,
  opacity = 1,
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <View
      key={`${x1}-${y1}-${x2}-${y2}-${color}-${thickness}`}
      style={{
        position: "absolute",
        left: x1,
        top: y1 - thickness / 2,
        width: length,
        height: thickness,
        backgroundColor: color,
        opacity,
        borderRadius: thickness / 2,
        transform: [{ rotate: `${angle}deg` }],
      }}
    />
  );
};

const ellipse = (
  left: number,
  top: number,
  width: number,
  height: number,
  backgroundColor: string,
  extra?: Record<string, unknown>,
) => (
  <View
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      backgroundColor,
      borderRadius: Math.max(width, height),
      ...(extra ?? {}),
    }}
  />
);

const ClassroomCompositor = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const windowAnchor = getAnchor(context, "window-frame") ?? {
    x: 560,
    y: 122,
    width: 250,
    height: 190,
  };
  const boardAnchor = getAnchor(context, "blackboard-eye-zone") ?? {
    x: 270,
    y: 154,
    width: 188,
    height: 118,
  };
  const bustAnchor = getAnchor(context, "bust-table-subject") ?? {
    x: 646,
    y: 286,
    width: 138,
    height: 132,
  };
  const threadGap = getAnchor(context, "window-thread-gap") ?? {
    x: 540,
    y: 264,
    width: 58,
    height: 86,
  };

  const win = localPoint(object, windowAnchor.x, windowAnchor.y);
  const board = localPoint(object, boardAnchor.x, boardAnchor.y);
  const bust = localPoint(object, bustAnchor.x, bustAnchor.y);
  const gap = localPoint(object, threadGap.x, threadGap.y);

  const witnessed = activeFlags.stitch_cycle_seen ? 1 : 0;
  const stitchPulse = activeFlags.stitch_cycle_seen
    ? 1 - v3Phase(context, "stitch_cycle_seen", 0, 1100)
    : 0;
  const finalPull = v3Progress(context, "thread_touched", { durationMs: 2600 });
  const finalEase = v3EaseInOut(finalPull);
  const handTwistRead = v3EaseOut(v3Progress(context, "thread_touched", { durationMs: 1700, delayMs: 180 }));
  const feedLoop = v3Loop({ now }, 2400);
  const feedEase = v3EaseInOut(feedLoop < 0.5 ? feedLoop * 2 : (1 - feedLoop) * 2);

  const furniturePull = witnessed * 4 + stitchPulse * 3 + finalEase * 9;
  const chairSkew = witnessed * 2 + stitchPulse * 2 + finalEase * 4;
  const boardEyeProgress = activeFlags.stitch_cycle_seen
    ? v3Progress(context, "stitch_cycle_seen", { durationMs: 700, delayMs: 180 })
    : 0;
  const blinkWindow = activeFlags.stitch_cycle_seen
    ? clamp01(v3Phase(context, "stitch_cycle_seen", 380, 780))
    : 0;
  const blinkClose = blinkWindow <= 0 ? 0 : blinkWindow < 0.5 ? blinkWindow * 2 : (1 - blinkWindow) * 2;
  const bustTurn = finalEase;
  const wrinkleAmount = handTwistRead;

  const deskDefs = [
    { x: 380, y: 242, w: 118, h: 18, legOffset: 12, drift: 0.55 },
    { x: 512, y: 248, w: 126, h: 18, legOffset: 13, drift: 0.85 },
    { x: 646, y: 254, w: 116, h: 18, legOffset: 11, drift: 1.15 },
  ];

  const chairDefs = [
    { x: 354, y: 264, w: 36, h: 58, drift: 0.45 },
    { x: 486, y: 270, w: 34, h: 54, drift: 0.72 },
    { x: 624, y: 276, w: 34, h: 52, drift: 1.0 },
    { x: 744, y: 282, w: 34, h: 48, drift: 1.18 },
  ];

  const eyeCenter = {
    x: board.x + boardAnchor.width * 0.52,
    y: board.y + boardAnchor.height * 0.5,
  };

  const bustMouth = {
    x: bust.x + 56 + bustTurn * 10,
    y: bust.y + 74,
  };

  const seamTop = {
    x: win.x + 12 + feedEase * 8,
    y: win.y + 46 + feedEase * 16,
  };
  const seamMid = {
    x: win.x + 20,
    y: win.y + 104,
  };
  const boardThread = {
    x: eyeCenter.x + 18,
    y: eyeCenter.y + 6,
  };
  const looseTip = {
    x: gap.x + 26 + v3Oscillate(context, 2200, 4, 200),
    y: gap.y + 52 + v3Oscillate(context, 2600, 5, 700),
  };

  const tautPivotX = win.x + 20;
  const tautPivotY = win.y + 150;
  const tautAngle = mix(88, 132, finalEase);
  const tautThreadPoint = v3PointOnRotatedSegment(
    tautPivotX,
    tautPivotY,
    186 + finalEase * 40,
    tautAngle,
    0,
  );

  const wrinkleLines = Array.from({ length: 6 }).map((_, index) => {
    const t = index / 5;
    const baseX = win.x + 8 + t * (windowAnchor.width - 20);
    const crest = Math.sin(t * Math.PI * 2 + wrinkleAmount * 1.5) * 9 * wrinkleAmount;
    return (
      <View
        key={`wrinkle-${index}`}
        style={{
          position: "absolute",
          left: baseX,
          top: win.y - 4 + index * 4,
          width: 2,
          height: 22 + Math.abs(crest),
          backgroundColor: "#8f96a8",
          opacity: 0.2 + wrinkleAmount * 0.45,
          transform: [{ rotate: `${crest}deg` }],
        }}
      />
    );
  });

  return (
    <View style={[rect, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#342d30",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 264 * scale,
          width: object.width * scale,
          height: 156 * scale,
          backgroundColor: "#4d443f",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 330 * scale,
          width: object.width * scale,
          height: 90 * scale,
          backgroundColor: "#65584f",
          opacity: 0.45,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 32 * scale,
          top: 52 * scale,
          width: 440 * scale,
          height: 206 * scale,
          backgroundColor: "#3f444f",
          borderWidth: 8 * scale,
          borderColor: "#7f746a",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 54 * scale,
          top: 78 * scale,
          width: 396 * scale,
          height: 152 * scale,
          backgroundColor: "#2c3a35",
          borderWidth: 3 * scale,
          borderColor: "#8c8a82",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: win.x * scale,
          top: win.y * scale,
          width: windowAnchor.width * scale,
          height: windowAnchor.height * scale,
          borderWidth: 12 * scale,
          borderColor: mix(0, 1, wrinkleAmount) > 0 ? "#868597" : "#7d736e",
          backgroundColor: "rgba(110,120,145,0.08)",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (win.x + 116) * scale,
          top: win.y * scale,
          width: 10 * scale,
          height: windowAnchor.height * scale,
          backgroundColor: "#726864",
          opacity: 0.9,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: win.x * scale,
          top: (win.y + 88) * scale,
          width: windowAnchor.width * scale,
          height: 8 * scale,
          backgroundColor: "#716965",
          opacity: 0.9,
        }}
      />

      {wrinkleLines}

      <View
        style={{
          position: "absolute",
          left: (board.x + 36) * scale,
          top: (board.y + 24) * scale,
          width: 112 * scale,
          height: 64 * scale,
          borderWidth: 4 * scale,
          borderColor: "#d9e0d4",
          borderRadius: 999,
        }}
      />
      {boardEyeProgress > 0 ? (
        <>
          <View
            style={{
              position: "absolute",
              left: (eyeCenter.x - 50) * scale,
              top: (eyeCenter.y - (20 * (1 - blinkClose) + 2)) * scale,
              width: 100 * scale,
              height: (40 * (1 - blinkClose) + 4) * scale,
              backgroundColor: "#d9e0d4",
              borderRadius: 999,
              opacity: 0.85,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: (eyeCenter.x - 36) * scale,
              top: (eyeCenter.y - (14 * (1 - blinkClose) + 1)) * scale,
              width: 72 * scale,
              height: (28 * (1 - blinkClose) + 2) * scale,
              backgroundColor: "#283430",
              borderRadius: 999,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: (eyeCenter.x - 10 - boardEyeProgress * 2) * scale,
              top: (eyeCenter.y - 10) * scale,
              width: 20 * scale,
              height: 20 * scale,
              backgroundColor: "#89c59b",
              borderRadius: 999,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: (eyeCenter.x - 3) * scale,
              top: (eyeCenter.y - 10) * scale,
              width: 6 * scale,
              height: 20 * scale,
              backgroundColor: "#111319",
              borderRadius: 999,
            }}
          />
        </>
      ) : null}

      {deskDefs.map((desk, index) => {
        const shiftX = furniturePull * desk.drift;
        const shiftY = -Math.abs(stitchPulse) * 0.5 * desk.drift + finalEase * 1.2;
        return (
          <React.Fragment key={`desk-${index}`}>
            <View
              style={{
                position: "absolute",
                left: (desk.x + shiftX) * scale,
                top: (desk.y + shiftY) * scale,
                width: desk.w * scale,
                height: desk.h * scale,
                backgroundColor: "#7b685b",
                borderWidth: 2 * scale,
                borderColor: "#5e5046",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (desk.x + 10 + shiftX) * scale,
                top: (desk.y + desk.h + shiftY) * scale,
                width: 6 * scale,
                height: 76 * scale,
                backgroundColor: "#5e5046",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (desk.x + desk.w - 16 + shiftX) * scale,
                top: (desk.y + desk.h + shiftY) * scale,
                width: 6 * scale,
                height: 76 * scale,
                backgroundColor: "#5e5046",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (desk.x + 24 + shiftX) * scale,
                top: (desk.y - 16 + shiftY) * scale,
                width: 24 * scale,
                height: 16 * scale,
                backgroundColor: "#e2ddd6",
                borderTopLeftRadius: 16 * scale,
                borderTopRightRadius: 16 * scale,
                opacity: 0.85,
              }}
            />
          </React.Fragment>
        );
      })}

      {chairDefs.map((chair, index) => {
        const shiftX = chairSkew * chair.drift;
        return (
          <React.Fragment key={`chair-${index}`}>
            <View
              style={{
                position: "absolute",
                left: (chair.x + shiftX) * scale,
                top: chair.y * scale,
                width: chair.w * scale,
                height: 8 * scale,
                backgroundColor: "#6f5b51",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (chair.x + 4 + shiftX) * scale,
                top: (chair.y - 24) * scale,
                width: (chair.w - 8) * scale,
                height: 28 * scale,
                backgroundColor: "#755f54",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (chair.x + 4 + shiftX) * scale,
                top: (chair.y + 8) * scale,
                width: 4 * scale,
                height: 48 * scale,
                backgroundColor: "#5b4b43",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (chair.x + chair.w - 8 + shiftX) * scale,
                top: (chair.y + 8) * scale,
                width: 4 * scale,
                height: 48 * scale,
                backgroundColor: "#5b4b43",
              }}
            />
          </React.Fragment>
        );
      })}

      <View
        style={{
          position: "absolute",
          left: bust.x * scale,
          top: (bust.y + 26) * scale,
          width: 98 * scale,
          height: 52 * scale,
          backgroundColor: "#78675b",
          borderWidth: 2 * scale,
          borderColor: "#544740",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: (bust.x + 34) * scale,
          top: (bust.y + 4) * scale,
          width: 56 * scale,
          height: 74 * scale,
          backgroundColor: "#d8d5cf",
          borderRadius: 28 * scale,
          borderWidth: 2 * scale,
          borderColor: "#b6b0a7",
          opacity: finalEase < 0.02 ? 0.92 : 0.45,
        }}
      />

      {lineSegment(
        seamTop.x * scale,
        seamTop.y * scale,
        boardThread.x * scale,
        boardThread.y * scale,
        palette.accent,
        4 * scale,
        0.9,
      )}
      {finalPull < 0.98
        ? lineSegment(
            boardThread.x * scale,
            boardThread.y * scale,
            looseTip.x * scale,
            looseTip.y * scale,
            palette.accent,
            3 * scale,
            0.82,
          )
        : null}
      {finalPull > 0.02
        ? lineSegment(
            tautPivotX * scale,
            tautPivotY * scale,
            tautThreadPoint.x * scale,
            tautThreadPoint.y * scale,
            palette.glow,
            4 * scale,
            0.75 * finalEase,
          )
        : null}
      {finalPull > 0.08
        ? lineSegment(
            tautThreadPoint.x * scale,
            tautThreadPoint.y * scale,
            bustMouth.x * scale,
            bustMouth.y * scale,
            palette.accent,
            4 * scale,
            0.85,
          )
        : lineSegment(
            boardThread.x * scale,
            boardThread.y * scale,
            (bust.x + 56) * scale,
            (bust.y + 78) * scale,
            palette.accent,
            3 * scale,
            0.35,
          )}

      <View
        style={{
          position: "absolute",
          left: (win.x + 10) * scale,
          top: (win.y + 134) * scale,
          width: 8 * scale,
          height: 8 * scale,
          backgroundColor: palette.glow,
          borderRadius: 999,
          opacity: 0.6 + feedEase * 0.4,
        }}
      />

      {Array.from({ length: 7 }).map((_, index) => {
        const startX = 284 + index * 58 + finalEase * 6;
        const startY = 348 + (index % 2) * 8;
        const len = 20 + index * 2;
        const angle = -14 - index * 3;
        return (
          <View
            key={`mark-${index}`}
            style={{
              position: "absolute",
              left: startX * scale,
              top: startY * scale,
              width: len * scale,
              height: 2 * scale,
              backgroundColor: "#4d5a43",
              opacity: 0.14 + (witnessed * 0.22 + finalEase * 0.2),
              transform: [{ rotate: `${angle}deg` }],
            }}
          />
        );
      })}
    </View>
  );
};

const GiantHandOutside = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, palette } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const finalPull = v3Progress(context, "thread_touched", { durationMs: 2600 });
  const pullEase = v3EaseInOut(finalPull);
  const feedLoop = v3Loop({ now: context.now }, 2400);
  const feedEase = v3EaseInOut(feedLoop < 0.5 ? feedLoop * 2 : (1 - feedLoop) * 2);
  const wristAngle = v3RotationAngle(context, 9000, 4, -8, 0) + pullEase * 22;
  const pinchOpen = mix(10, 4, feedEase);
  const handDriftY = v3Oscillate(context, 5200, 4, 300);

  const clipLeft = 30;
  const clipTop = 36;
  const clipWidth = 250;
  const clipHeight = 190;
  const wristPivot = { x: 182, y: 116 + handDriftY };

  const finger1 = v3PointOnRotatedSegment(wristPivot.x, wristPivot.y, 88, wristAngle - 16, 0);
  const finger2 = v3PointOnRotatedSegment(wristPivot.x, wristPivot.y, 96, wristAngle - 2, 0);
  const thumb = v3PointOnRotatedSegment(wristPivot.x, wristPivot.y, 58, wristAngle + 52, 0);

  return (
    <View style={[rect, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: clipLeft * scale,
          top: clipTop * scale,
          width: clipWidth * scale,
          height: clipHeight * scale,
          overflow: "hidden",
          backgroundColor: "rgba(17,24,39,0.35)",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: (-18 - pullEase * 16) * scale,
            top: (12 + handDriftY * 0.2) * scale,
            width: 340 * scale,
            height: 184 * scale,
            borderRadius: 200 * scale,
            backgroundColor: "#151924",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: (76 - pullEase * 10) * scale,
            top: (70 + handDriftY) * scale,
            width: 150 * scale,
            height: 88 * scale,
            backgroundColor: "#9c8390",
            borderRadius: 52 * scale,
            transform: [{ rotate: `${wristAngle}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: (142 - pullEase * 18) * scale,
            top: (90 + handDriftY * 0.6) * scale,
            width: 110 * scale,
            height: 38 * scale,
            backgroundColor: "#8e7380",
            borderRadius: 22 * scale,
            transform: [{ rotate: `${wristAngle - 4}deg` }],
          }}
        />

        {ellipse((finger1.x - 16) * scale, (finger1.y - 10) * scale, 66 * scale, 20 * scale, "#b798a3", {
          transform: [{ rotate: `${wristAngle - 18}deg` }],
        })}
        {ellipse((finger2.x - 18) * scale, (finger2.y - 10) * scale, 76 * scale, 22 * scale, "#b1939d", {
          transform: [{ rotate: `${wristAngle - 4}deg` }],
        })}
        {ellipse((thumb.x - 10) * scale, (thumb.y - 10) * scale, 52 * scale, 20 * scale, "#a68592", {
          transform: [{ rotate: `${wristAngle + 48}deg` }],
        })}

        <View
          style={{
            position: "absolute",
            left: (finger1.x + 34) * scale,
            top: (finger1.y + pinchOpen) * scale,
            width: 24 * scale,
            height: 8 * scale,
            backgroundColor: palette.accent,
            borderRadius: 999,
            opacity: 0.95,
            transform: [{ rotate: `${wristAngle - 10}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: (finger2.x + 40) * scale,
            top: (finger2.y - pinchOpen) * scale,
            width: 26 * scale,
            height: 8 * scale,
            backgroundColor: palette.glow,
            borderRadius: 999,
            opacity: 0.85,
            transform: [{ rotate: `${wristAngle - 8}deg` }],
          }}
        />
      </View>
    </View>
  );
};

const LooseThreadHotspot = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const touched = !!context.activeFlags.thread_touched;
  const swayAngle = touched ? mix(0, 26, v3Progress(context, "thread_touched", { durationMs: 700 })) : v3PendulumAngle(context, 1800, 8, 220);
  const pivotX = object.width / 2;
  const pivotY = 6;
  const tip = v3PointOnRotatedSegment(pivotX, pivotY, 64, swayAngle, 90);

  return (
    <View style={[rect, { position: "absolute", overflow: "visible" }]}>
      {lineSegment(
        pivotX * scale,
        pivotY * scale,
        tip.x * scale,
        tip.y * scale,
        palette.accent,
        3 * scale,
        touched ? 0.98 : 0.82,
      )}
      <View
        style={{
          position: "absolute",
          left: (tip.x - 5) * scale,
          top: (tip.y - 5) * scale,
          width: 10 * scale,
          height: 10 * scale,
          backgroundColor: palette.glow,
          borderRadius: 999,
          opacity: touched ? 0.95 : 0.7,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (tip.x - 12) * scale,
          top: (tip.y - 12) * scale,
          width: 24 * scale,
          height: 24 * scale,
          borderWidth: touched ? 2 * scale : 1 * scale,
          borderColor: palette.glow,
          borderRadius: 999,
          opacity: touched ? 0.5 : 0.24,
        }}
      />
    </View>
  );
};

const PlasterBustFocus = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const turn = v3EaseInOut(v3Progress(context, "thread_touched", { durationMs: 2400, delayMs: 280 }));

  return (
    <View style={[rect, { position: "absolute", overflow: "visible" }]}>
      <View
        style={{
          position: "absolute",
          left: 20 * scale,
          top: 98 * scale,
          width: 82 * scale,
          height: 28 * scale,
          backgroundColor: "#d2cdc6",
          borderRadius: 14 * scale,
          borderWidth: 2 * scale,
          borderColor: "#b1aba2",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (34 + turn * 8) * scale,
          top: 24 * scale,
          width: 56 * scale,
          height: 74 * scale,
          backgroundColor: "#ddd8d1",
          borderRadius: 28 * scale,
          borderWidth: 2 * scale,
          borderColor: "#b6b0a7",
          transform: [{ rotate: `${turn * 18}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (50 + turn * 10) * scale,
          top: 44 * scale,
          width: 8 * scale,
          height: 8 * scale,
          backgroundColor: "#bdb6ad",
          borderRadius: 999,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (60 + turn * 10) * scale,
          top: 68 * scale,
          width: 14 * scale,
          height: 4 * scale,
          backgroundColor: "#8a7b74",
          borderRadius: 999,
          opacity: 0.85,
        }}
      />
      {lineSegment(
        (74 + turn * 8) * scale,
        72 * scale,
        110 * scale,
        56 * scale,
        palette.accent,
        3 * scale,
        0.9,
      )}
      <View
        style={{
          position: "absolute",
          left: 106 * scale,
          top: 52 * scale,
          width: 10 * scale,
          height: 10 * scale,
          backgroundColor: palette.glow,
          borderRadius: 999,
          opacity: 0.8,
        }}
      />
    </View>
  );
};

const ThreadPassGlint = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const progress = v3Progress(context, "stitch_cycle_seen", { durationMs: 1800 });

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
      {Array.from({ length: effect.count ?? 6 }).map((_, index) => {
        const t = index / Math.max(1, (effect.count ?? 6) - 1);
        const y = 10 + t * (effect.height - 20);
        const x = 8 + Math.sin(t * 8 + progress * Math.PI * 2) * 6;
        return (
          <React.Fragment key={`glint-${index}`}>
            <View
              style={{
                position: "absolute",
                left: x * scale,
                top: y * scale,
                width: 20 * scale,
                height: 3 * scale,
                backgroundColor: color,
                opacity: 0.28 + progress * 0.45,
                transform: [{ rotate: `${-26 + index * 4}deg` }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (x + 6) * scale,
                top: (y - 3) * scale,
                width: 8 * scale,
                height: 8 * scale,
                backgroundColor: secondary,
                borderRadius: 999,
                opacity: 0.22 + progress * 0.45,
              }}
            />
          </React.Fragment>
        );
      })}
    </View>
  );
};

const DragMarkScrape = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.secondaryColor ?? context.palette.shadow;
  const accent = effect.color ?? context.palette.accent;
  const progress = v3Progress(context, "stitch_cycle_seen", { durationMs: 2200 });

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
      {Array.from({ length: effect.count ?? 8 }).map((_, index) => {
        const t = index / Math.max(1, (effect.count ?? 8) - 1);
        return (
          <View
            key={`scrape-${index}`}
            style={{
              position: "absolute",
              left: (18 + t * (effect.width - 54) + progress * 10) * scale,
              top: (14 + (index % 3) * 14) * scale,
              width: (16 + index * 2) * scale,
              height: 2 * scale,
              backgroundColor: index % 2 === 0 ? accent : color,
              opacity: 0.18 + progress * 0.32,
              transform: [{ rotate: `${-18 - index * 3}deg` }],
            }}
          />
        );
      })}
    </View>
  );
};

const BlinkPulse = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.text;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const progress = v3Progress(context, "stitch_cycle_seen", { durationMs: 1200 });
  const blink = clamp01(v3Phase(context, "stitch_cycle_seen", 320, 760));
  const close = blink < 0.5 ? blink * 2 : (1 - blink) * 2;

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
          left: 38 * scale,
          top: (42 + close * 14) * scale,
          width: 96 * scale,
          height: (38 - close * 26) * scale,
          borderWidth: 2 * scale,
          borderColor: color,
          borderRadius: 999,
          opacity: 0.45 + progress * 0.4,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 76 * scale,
          top: 56 * scale,
          width: 22 * scale,
          height: 22 * scale,
          backgroundColor: secondary,
          borderRadius: 999,
          opacity: 0.28 + progress * 0.55,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (64 - progress * 8) * scale,
          top: (46 - progress * 4) * scale,
          width: (46 + progress * 16) * scale,
          height: (46 + progress * 16) * scale,
          borderWidth: 1.5 * scale,
          borderColor: secondary,
          borderRadius: 999,
          opacity: 0.34 * (1 - progress),
        }}
      />
    </View>
  );
};

const FrameWrinklePull = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const border = effect.color ?? "#8791a8";
  const thread = effect.secondaryColor ?? context.palette.accent;
  const progress = v3EaseInOut(v3Progress(context, "thread_touched", { durationMs: 2600 }));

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
      {Array.from({ length: effect.count ?? 7 }).map((_, index) => {
        const t = index / Math.max(1, (effect.count ?? 7) - 1);
        const x = 12 + t * (effect.width - 24);
        const h = 26 + Math.sin(t * Math.PI * 3 + progress * 4) * 12 * progress;
        return (
          <View
            key={`wr-${index}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: 6 * scale,
              width: 2 * scale,
              height: Math.abs(h) * scale,
              backgroundColor: border,
              opacity: 0.18 + progress * 0.38,
              transform: [{ rotate: `${-18 + index * 6 + progress * 8}deg` }],
            }}
          />
        );
      })}
      <View
        style={{
          position: "absolute",
          left: 10 * scale,
          top: (effect.height - 24) * scale,
          width: (effect.width - 20) * scale,
          height: 3 * scale,
          backgroundColor: thread,
          opacity: 0.18 + progress * 0.36,
        }}
      />
    </View>
  );
};

const ThreadReroute = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const progress = v3EaseOut(v3Progress(context, "thread_touched", { durationMs: 2400 }));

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
      {lineSegment(28 * scale, 62 * scale, (56 + progress * 20) * scale, 58 * scale, color, 3 * scale, 0.95)}
      {lineSegment(
        (56 + progress * 20) * scale,
        58 * scale,
        94 * scale,
        (34 - progress * 10) * scale,
        color,
        3 * scale,
        0.92,
      )}
      <View
        style={{
          position: "absolute",
          left: (50 + progress * 18) * scale,
          top: 52 * scale,
          width: 10 * scale,
          height: 10 * scale,
          backgroundColor: secondary,
          borderRadius: 999,
          opacity: 0.45 + progress * 0.4,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (44 + progress * 12) * scale,
          top: 46 * scale,
          width: 24 * scale,
          height: 24 * scale,
          borderWidth: 1.5 * scale,
          borderColor: secondary,
          borderRadius: 999,
          opacity: 0.25 * (1 - progress * 0.4),
        }}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r3-giant-hand-thread-classroom-lab",
  gameId: "r3r3-giant-hand-thread-classroom-lab",
  needsContinuousClock: true,
  objectSprites: {
    classroom_window_wall_system: (context) => <ClassroomCompositor {...context} />,
    giant_hand_outside: (context) => <GiantHandOutside {...context} />,
    loose_thread_hotspot: (context) => <LooseThreadHotspot {...context} />,
    plaster_bust_focus: (context) => <PlasterBustFocus {...context} />,
  },
  effectTypes: {
    thread_pass_glint: (context) => <ThreadPassGlint {...context} />,
    drag_mark_scrape: (context) => <DragMarkScrape {...context} />,
    blink_pulse: (context) => <BlinkPulse {...context} />,
    frame_wrinkle_pull: (context) => <FrameWrinklePull {...context} />,
    thread_reroute: (context) => <ThreadReroute {...context} />,
  },
  getActionLabel: (object) => {
    if (object.sprite === "loose_thread_hotspot") {
      return "Touch thread";
    }
    if (object.id === "stitch-cycle-witness") {
      return "Watch stitch";
    }
    return undefined;
  },
};
