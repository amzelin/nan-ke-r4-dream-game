import type {
  PixelDreamV2EffectSpec,
  PixelDreamV2GameSpec,
  PixelDreamV2LevelSpec,
  PixelDreamV2ObjectSpec,
  PixelDreamV2WalkableZoneSpec,
} from "./pixel-dream-v2-spec";

export type PixelDreamV3GeometryAnchorRole = "compositor" | "frame" | "surface" | "path" | "door" | "window" | "subject" | "hotspot" | "exit";

export interface PixelDreamV3GeometryAnchorSpec {
  id: string;
  role: PixelDreamV3GeometryAnchorRole;
  x: number;
  y: number;
  width: number;
  height: number;
  endY?: number;
  visibleWhenFlag?: string;
  hiddenWhenFlag?: string;
  debugLabel?: string;
}

export interface PixelDreamV3WalkableZoneSpec extends PixelDreamV2WalkableZoneSpec {
  anchorId?: string;
  oneWay?: boolean;
  dropThrough?: boolean;
  enableDelayMs?: number;
  debugLabel?: string;
}

export interface PixelDreamV3OccludingFrameSpec {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  debugLabel?: string;
  visibleWhenFlag?: string;
  hiddenWhenFlag?: string;
}

export interface PixelDreamV3ObjectSpec extends PixelDreamV2ObjectSpec {
  anchorId?: string;
}

export interface PixelDreamV3EffectSpec extends PixelDreamV2EffectSpec {
  anchorId?: string;
}

export type PixelDreamV3ExitSpec = PixelDreamV2LevelSpec["exit"] & {
  anchorId?: string;
};

export interface PixelDreamV3LevelSpec extends Omit<PixelDreamV2LevelSpec, "effects" | "exit" | "objects" | "walkableZones"> {
  geometryAnchors?: PixelDreamV3GeometryAnchorSpec[];
  walkableZones?: PixelDreamV3WalkableZoneSpec[];
  occludingFrames?: PixelDreamV3OccludingFrameSpec[];
  objects: PixelDreamV3ObjectSpec[];
  effects: PixelDreamV3EffectSpec[];
  exit: PixelDreamV3ExitSpec;
}

export interface PixelDreamV3GameSpec extends Omit<PixelDreamV2GameSpec, "levels"> {
  rendererVersion: "v3";
  levels: PixelDreamV3LevelSpec[];
}
