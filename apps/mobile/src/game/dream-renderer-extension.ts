import type { ReactNode } from "react";
import type {
  PixelDreamV2EffectSpec,
  PixelDreamV2LevelSpec,
  PixelDreamV2ObjectSpec,
  PixelDreamV2Palette,
} from "./pixel-dream-v2-spec";

export interface DreamRendererHelpers {
  rect: (top: number, left: number, width: number, height: number, scale: number) => {
    height: number;
    left: number;
    top: number;
    width: number;
  };
  clamp: (value: number, min: number, max: number) => number;
}

export interface DreamObjectRenderContext {
  object: PixelDreamV2ObjectSpec;
  level: PixelDreamV2LevelSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  activeFlags: Record<string, number>;
  now: number;
  playerCenterX: number;
  helpers: DreamRendererHelpers;
}

export interface DreamEffectRenderContext {
  effect: PixelDreamV2EffectSpec;
  level: PixelDreamV2LevelSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  activeFlags: Record<string, number>;
  activatedAt: number;
  now: number;
  elapsed: number;
  duration: number;
  progress: number;
  helpers: DreamRendererHelpers;
}

export type DreamObjectRenderer = (context: DreamObjectRenderContext) => ReactNode | undefined;
export type DreamEffectRenderer = (context: DreamEffectRenderContext) => ReactNode | undefined;

export interface DreamRendererExtension {
  id: string;
  gameId: string;
  needsContinuousClock?: boolean;
  objectSprites?: Record<string, DreamObjectRenderer>;
  effectTypes?: Record<string, DreamEffectRenderer>;
  getActionLabel?: (object: PixelDreamV2ObjectSpec) => string | undefined;
}
