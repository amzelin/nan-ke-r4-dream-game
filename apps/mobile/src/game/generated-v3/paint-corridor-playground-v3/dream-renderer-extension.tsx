import React, { ReactNode } from "react";
import { View } from "react-native";
import {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3Phase,
  v3Progress,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";
import {
  V3AttachedGlow,
  V3DriftingMotes,
  V3LightBeam,
  V3OccludingFrame,
  V3RisingMotes,
} from "../../pixel-dream-v3-primitives";
import { PixelDreamV2ObjectSpec } from "../../pixel-dream-v2-spec";

const classroomFrame = { x: 266, y: 68, width: 58, height: 86 };
const tinyDoorCrackFrame = { x: 474, y: 120, width: 22, height: 54 };
const tinyDoorOpenFrame = { x: 468, y: 112, width: 34, height: 70 };
const farDoorPaintingFrame = { x: 502, y: 118, width: 28, height: 44 };

function ClassroomPaintingFrame(context: DreamObjectRenderContext): ReactNode {
  const progress = v3Progress(
    { activeFlags: context.activeFlags, now: context.now },
    "classroom_frame_touched",
    { durationMs: 1800 }
  );

  return (
    <View style={{ position: "absolute", left: classroomFrame.x, top: classroomFrame.y, width: classroomFrame.width, height: classroomFrame.height, overflow: "hidden" }}>
      <V3OccludingFrame frame={{ x: 0, y: 0, width: classroomFrame.width, height: classroomFrame.height }} scale={context.scale} borderColor={context.palette.mid}>
        <View />
      </V3OccludingFrame>
      <V3DriftingMotes
        left={classroomFrame.x + 2}
        top={classroomFrame.y + 10}
        width={classroomFrame.width - 4}
        height={classroomFrame.height - 14}
        scale={context.scale}
        color={context.palette.accent}
        count={5}
      />
      <View style={{ position: "absolute", left: 7, top: 10 + (1 - v3EaseInOut(progress)) * 10, width: 44, height: 62 }}>
        <V3LightBeam
          color={context.palette.glow}
          left={classroomFrame.x + 20}
          top={classroomFrame.y + 8}
          width={16}
          height={64}
          scale={context.scale}
        />
      </View>
    </View>
  );
}

function TinyDoorCrack(context: DreamObjectRenderContext): ReactNode {
  const openProgress = v3Progress(
    { activeFlags: context.activeFlags, now: context.now },
    "corridor_tiny_door_reached",
    { durationMs: 2000 }
  );
  const pulse = v3Yoyo(v3Loop({ now: context.now }, 2400));

  return (
    <View style={{ position: "absolute", left: tinyDoorCrackFrame.x, top: tinyDoorCrackFrame.y, width: tinyDoorCrackFrame.width, height: tinyDoorCrackFrame.height, overflow: "hidden" }}>
      <V3OccludingFrame frame={{ x: 0, y: 0, width: tinyDoorCrackFrame.width, height: tinyDoorCrackFrame.height }} scale={context.scale} borderColor={context.palette.mid}>
        <View />
      </V3OccludingFrame>
      <V3AttachedGlow
        left={tinyDoorCrackFrame.x - 4}
        top={tinyDoorCrackFrame.y + 12 + (1 - v3EaseInOut(openProgress)) * 10}
        width={30}
        height={22}
        scale={context.scale}
        color={context.palette.glow}
      />
      <V3RisingMotes
        left={tinyDoorCrackFrame.x - 2}
        top={tinyDoorCrackFrame.y + 4}
        width={tinyDoorCrackFrame.width + 8}
        height={tinyDoorCrackFrame.height - 6}
        scale={context.scale}
        color={context.palette.glow}
        count={3}
      />
      <View
        style={{
          position: "absolute",
          left: -2,
          top: 4 + (1 - v3EaseInOut(openProgress)) * 10,
          width: tinyDoorCrackFrame.width + 4,
          height: tinyDoorCrackFrame.height - 8,
          opacity: 0.65 + pulse * 0.2,
        }}
      >
        <V3LightBeam
          color={context.palette.glow}
          left={tinyDoorCrackFrame.x + 7}
          top={tinyDoorCrackFrame.y + 3}
          width={8}
          height={42}
          scale={context.scale}
        />
      </View>
    </View>
  );
}

function TinyDoorOpen(context: DreamObjectRenderContext): ReactNode {
  const progress = v3Progress(
    { activeFlags: context.activeFlags, now: context.now },
    "corridor_tiny_door_reached",
    { durationMs: 2000 }
  );

  return (
    <View style={{ position: "absolute", left: tinyDoorOpenFrame.x, top: tinyDoorOpenFrame.y, width: tinyDoorOpenFrame.width, height: tinyDoorOpenFrame.height, overflow: "hidden" }}>
      <V3OccludingFrame frame={{ x: 0, y: 0, width: tinyDoorOpenFrame.width, height: tinyDoorOpenFrame.height }} scale={context.scale} borderColor={context.palette.mid}>
        <View />
      </V3OccludingFrame>
      <V3DriftingMotes
        left={tinyDoorOpenFrame.x}
        top={tinyDoorOpenFrame.y + 8}
        width={tinyDoorOpenFrame.width}
        height={tinyDoorOpenFrame.height - 10}
        scale={context.scale}
        color={context.palette.accent}
        count={4}
      />
      <View style={{ position: "absolute", left: 4, top: 2 + (1 - v3EaseInOut(progress)) * 8, width: 24, height: 56, opacity: 0.7 }}>
        <V3LightBeam
          color={context.palette.glow}
          left={tinyDoorOpenFrame.x + 4}
          top={tinyDoorOpenFrame.y + 12}
          width={16}
          height={46}
          scale={context.scale}
        />
      </View>
    </View>
  );
}

function FarDoorPaintingFrame(context: DreamObjectRenderContext): ReactNode {
  const tremor = v3Yoyo(v3Loop({ now: context.now }, 2400));
  return (
    <View style={{ position: "absolute", left: farDoorPaintingFrame.x, top: farDoorPaintingFrame.y, width: farDoorPaintingFrame.width, height: farDoorPaintingFrame.height, overflow: "hidden" }}>
      <V3OccludingFrame frame={{ x: 0, y: 0, width: farDoorPaintingFrame.width, height: farDoorPaintingFrame.height }} scale={context.scale} borderColor={context.palette.mid}>
        <View />
      </V3OccludingFrame>
      <View style={{ position: "absolute", left: 2, top: 2 + tremor * 2, width: 24, height: 40, opacity: 0.85 }}>
        <V3AttachedGlow
          left={farDoorPaintingFrame.x - 2}
          top={farDoorPaintingFrame.y - 2}
          width={32}
          height={46}
          scale={context.scale}
          color={context.palette.glow}
        />
      </View>
    </View>
  );
}

function PaintDrips(context: DreamEffectRenderContext): ReactNode {
  const loop = v3Loop({ now: context.now }, 2400);
  const rise = v3EaseInOut(v3Phase({ activeFlags: context.activeFlags, now: context.now }, "classroom_frame_touched", 0, 1800));
  return (
    <View style={{ position: "absolute", left: context.effect.x, top: context.effect.y, width: context.effect.width, height: context.effect.height, overflow: "hidden" }}>
      <V3DriftingMotes
        left={context.effect.x}
        top={context.effect.y}
        width={context.effect.width}
        height={context.effect.height}
        scale={context.scale}
        color={context.effect.color ?? context.palette.accent}
        count={7}
      />
      <View style={{ position: "absolute", left: 10, top: 0 + loop * 16, width: 20, height: 90, opacity: 0.75 - rise * 0.15 }}>
        <V3LightBeam color={context.effect.color ?? context.palette.accent} left={context.effect.x + 24} top={context.effect.y} width={10} height={96} scale={context.scale} />
      </View>
    </View>
  );
}

function WetFootprints(context: DreamEffectRenderContext): ReactNode {
  return (
    <View style={{ position: "absolute", left: context.effect.x, top: context.effect.y, width: context.effect.width, height: context.effect.height, overflow: "hidden" }}>
      <V3DriftingMotes
        left={context.effect.x}
        top={context.effect.y}
        width={context.effect.width}
        height={context.effect.height}
        scale={context.scale}
        color={context.effect.color ?? context.palette.accent}
        count={context.effect.count ?? 10}
      />
    </View>
  );
}

function WashedSky(context: DreamEffectRenderContext): ReactNode {
  const wave = v3Loop({ now: context.now }, 2400);
  return (
    <View style={{ position: "absolute", left: context.effect.x, top: context.effect.y, width: context.effect.width, height: context.effect.height, overflow: "hidden" }}>
      <V3DriftingMotes
        left={context.effect.x}
        top={context.effect.y}
        width={context.effect.width}
        height={context.effect.height}
        scale={context.scale}
        color={context.effect.color ?? context.palette.glow}
        count={context.effect.count ?? 5}
      />
      <View style={{ position: "absolute", left: 0, top: 10 + wave * 6, width: context.effect.width, height: 18, opacity: 0.6 }}>
        <V3LightBeam color={context.effect.color ?? context.palette.glow} left={context.effect.x} top={context.effect.y + 10} width={context.effect.width} height={14} scale={context.scale} />
      </View>
    </View>
  );
}

function GiantBrushDrip(context: DreamEffectRenderContext): ReactNode {
  const drop = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "playground_looked_back", { durationMs: 2200 }));
  return (
    <View style={{ position: "absolute", left: context.effect.x, top: context.effect.y, width: context.effect.width, height: context.effect.height, overflow: "hidden" }}>
      <V3AttachedGlow
        left={context.effect.x - 2}
        top={context.effect.y - 10 + drop * 20}
        width={context.effect.width + 8}
        height={context.effect.height}
        scale={context.scale}
        color={context.effect.color ?? context.palette.accent}
      />
      <V3RisingMotes
        left={context.effect.x}
        top={context.effect.y}
        width={context.effect.width}
        height={context.effect.height}
        scale={context.scale}
        color={context.effect.secondaryColor ?? context.effect.color ?? context.palette.accent}
        count={context.effect.count ?? 1}
      />
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-lab",
  gameId: "paint-corridor-playground-v3-lab",
  needsContinuousClock: true,
  objectSprites: {
    wet_painting_frame: ClassroomPaintingFrame,
    tiny_door_crack: TinyDoorCrack,
    tiny_door_open: TinyDoorOpen,
    far_door_painting_frame: FarDoorPaintingFrame,
  },
  effectTypes: {
    "paint-drips": PaintDrips,
    "wet-footprints": WetFootprints,
    "washed-sky": WashedSky,
    "giant-brush-drip": GiantBrushDrip,
    "classroom-light-recedes": GiantBrushDrip,
  },
  getActionLabel(object: PixelDreamV2ObjectSpec): string | undefined {
    if (object.sprite === "painting_frame") {
      return "触碰画框";
    }
    if (object.sprite === "tiny_door") {
      return "靠近小门";
    }
    if (object.sprite === "far_door") {
      return "回头看";
    }
    return undefined;
  },
};
