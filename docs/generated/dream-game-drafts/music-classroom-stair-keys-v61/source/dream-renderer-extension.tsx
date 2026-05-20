import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, number> {
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {});
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function px(v: number, scale: number): number {
  return v * scale;
}

function MusicClassroomSpace({ context }: { context: DreamObjectRenderContext }) {
  const { object, scale, now } = context;
  const w = object.width;
  const h = object.height;

  const tTouch = clamp01(flagAge(context, "piano_touched") / 9000);
  const tBoard = clamp01(flagAge(context, "blackboard_observed") / 5000);
  const tClimb = clamp01(flagAge(context, "key_stair_climbed") / 7000);

  const roomRect = { x: 0, y: 0, w, h };
  const floorH = h * (0.33 - 0.12 * tClimb);
  const floorTop = h - floorH;

  const pianoRect = { x: w * 0.08, y: h * 0.45, w: w * 0.32, h: h * 0.38 };
  const boardRect = { x: w * 0.48, y: h * 0.24, w: w * 0.28, h: h * 0.23 };
  const windowWallRect = { x: w * 0.74, y: h * 0.11, w: w * 0.24, h: h * 0.56 };
  const windowInnerRect = { x: windowWallRect.x + windowWallRect.w * 0.08, y: windowWallRect.y + windowWallRect.h * 0.08, w: windowWallRect.w * 0.84, h: windowWallRect.h * 0.78 };

  const playgroundRise = tClimb * windowInnerRect.h * 0.45;
  const keyCount = 11;

  const autoKeyStep = Math.floor((now / 550) % 5);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(roomRect.w, scale), height: px(roomRect.h, scale), backgroundColor: "#141925" }} />

      <View style={{ position: "absolute", left: 0, top: px(h * 0.06, scale), width: px(w, scale), height: px(h * 0.58, scale), backgroundColor: "#1d2432" }} />

      <View style={{ position: "absolute", left: 0, top: px(floorTop, scale), width: px(w, scale), height: px(floorH, scale), backgroundColor: "#2a1f1a" }} />
      {Array.from({ length: 18 }).map((_, i) => {
        const yy = floorTop + i * (floorH / 18);
        return <View key={`fl-${i}`} style={{ position: "absolute", left: 0, top: px(yy, scale), width: px(w, scale), height: px(1, scale), backgroundColor: i % 2 ? "#3a2b22" : "#32251f" }} />;
      })}

      <View style={{ position: "absolute", left: px(boardRect.x, scale), top: px(boardRect.y, scale), width: px(boardRect.w, scale), height: px(boardRect.h, scale), backgroundColor: "#253129", borderColor: "#7a6048", borderWidth: px(2, scale) }} />
      {Array.from({ length: 5 }).map((_, i) => {
        const yy = boardRect.y + boardRect.h * (0.26 + i * 0.12);
        return <View key={`staff-${i}`} style={{ position: "absolute", left: px(boardRect.x + boardRect.w * 0.08, scale), top: px(yy, scale), width: px(boardRect.w * (0.52 + 0.36 * tBoard), scale), height: px(1, scale), backgroundColor: "#cfd2d8" }} />;
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const prog = clamp01(tBoard * 1.2 - i * 0.12);
        const nx = boardRect.x + boardRect.w * (0.08 + 0.45 * prog);
        const ny = boardRect.y + boardRect.h * (0.72 - 0.42 * prog) + Math.sin(now / 320 + i) * 1.5;
        return (
          <View key={`note-${i}`} style={{ position: "absolute", left: px(nx, scale), top: px(ny, scale), width: px(4, scale), height: px(4, scale), borderRadius: px(2, scale), backgroundColor: "#e4e7ee" }} />
        );
      })}
      <View style={{ position: "absolute", left: px(boardRect.x + boardRect.w * 0.66, scale), top: px(boardRect.y + boardRect.h * 0.46, scale), width: px(16 * tBoard, scale), height: px(2, scale), backgroundColor: "#e4e7ee", transform: [{ rotate: "-20deg" }] }} />

      <View style={{ position: "absolute", left: px(windowWallRect.x, scale), top: px(windowWallRect.y, scale), width: px(windowWallRect.w, scale), height: px(windowWallRect.h, scale), backgroundColor: "#263042", borderColor: "#647083", borderWidth: px(2, scale) }} />
      <View style={{ position: "absolute", left: px(windowInnerRect.x, scale), top: px(windowInnerRect.y, scale), width: px(windowInnerRect.w, scale), height: px(windowInnerRect.h, scale), backgroundColor: "#0d1220", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: px(windowInnerRect.h * (0.72 - 0.34 * tClimb), scale), width: px(windowInnerRect.w, scale), height: px(windowInnerRect.h, scale), backgroundColor: "#1f2533" }} />
        <View style={{ position: "absolute", left: px(windowInnerRect.w * 0.56, scale), top: px(windowInnerRect.h * (0.52 - 0.34 * tClimb), scale), width: px(2, scale), height: px(windowInnerRect.h * 0.22, scale), backgroundColor: "#0f141f" }} />
        <View style={{ position: "absolute", left: px(windowInnerRect.w * 0.51, scale), top: px(windowInnerRect.h * (0.52 - 0.34 * tClimb), scale), width: px(windowInnerRect.w * 0.1, scale), height: px(2, scale), backgroundColor: "#0f141f" }} />
        <View style={{ position: "absolute", left: 0, top: px(windowInnerRect.h - playgroundRise * 0.22, scale), width: px(windowInnerRect.w, scale), height: px(2, scale), backgroundColor: "#5d6779" }} />
      </View>
      <View style={{ position: "absolute", left: px(windowWallRect.x + windowWallRect.w * 0.48, scale), top: px(windowWallRect.y, scale), width: px(2, scale), height: px(windowWallRect.h, scale), backgroundColor: "#717f92" }} />
      <View style={{ position: "absolute", left: px(windowWallRect.x, scale), top: px(windowWallRect.y + windowWallRect.h * 0.52, scale), width: px(windowWallRect.w, scale), height: px(2, scale), backgroundColor: "#717f92" }} />

      <View style={{ position: "absolute", left: px(pianoRect.x, scale), top: px(pianoRect.y, scale), width: px(pianoRect.w, scale), height: px(pianoRect.h, scale), backgroundColor: "#2f2320", borderColor: "#493730", borderWidth: px(2, scale) }} />
      <View style={{ position: "absolute", left: px(pianoRect.x + pianoRect.w * 0.06, scale), top: px(pianoRect.y + pianoRect.h * 0.1, scale), width: px(pianoRect.w * 0.88, scale), height: px(pianoRect.h * 0.16, scale), backgroundColor: "#3b2c26" }} />
      <View style={{ position: "absolute", left: px(pianoRect.x + pianoRect.w * 0.04, scale), top: px(pianoRect.y + pianoRect.h * 0.52, scale), width: px(pianoRect.w * 0.92, scale), height: px(pianoRect.h * 0.22, scale), backgroundColor: "#201714" }} />

      {Array.from({ length: keyCount }).map((_, i) => {
        const keyW = pianoRect.w * 0.078;
        const baseX = pianoRect.x + pianoRect.w * 0.07 + i * keyW * 1.02;
        const press = i % 5 === autoKeyStep ? 2 : 0;
        const stretch = tTouch * (w * 0.34) * ((i + 2) / (keyCount + 2));
        const lift = tTouch * (h * 0.22) * ((i + 1) / keyCount);
        const stairX = baseX + stretch;
        const stairY = pianoRect.y + pianoRect.h * 0.54 - press - lift;
        return (
          <View key={`k-${i}`} style={{ position: "absolute", left: px(stairX, scale), top: px(stairY, scale), width: px(keyW * 0.95, scale), height: px(8, scale), backgroundColor: "#eceff3", borderColor: "#bcc3cd", borderWidth: px(1, scale) }} />
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const keyW = pianoRect.w * 0.078;
        const bx = pianoRect.x + pianoRect.w * 0.11 + i * keyW * 1.24;
        return <View key={`bk-${i}`} style={{ position: "absolute", left: px(bx, scale), top: px(pianoRect.y + pianoRect.h * 0.54 - tTouch * 3, scale), width: px(keyW * 0.58, scale), height: px(5, scale), backgroundColor: "#0f1216" }} />;
      })}

      <View style={{ position: "absolute", left: px(pianoRect.x + pianoRect.w * 0.16, scale), top: px(pianoRect.y + pianoRect.h * 0.88, scale), width: px(3, scale), height: px(7, scale), backgroundColor: "#8f775a" }} />
      <View style={{ position: "absolute", left: px(pianoRect.x + pianoRect.w * 0.48, scale), top: px(pianoRect.y + pianoRect.h * 0.88, scale), width: px(3, scale), height: px(7, scale), backgroundColor: "#8f775a" }} />
      <View style={{ position: "absolute", left: px(pianoRect.x + pianoRect.w * 0.8, scale), top: px(pianoRect.y + pianoRect.h * 0.88, scale), width: px(3, scale), height: px(7, scale), backgroundColor: "#8f775a" }} />

      {Array.from({ length: 3 }).map((_, c) => {
        const cx = w * (0.41 + c * 0.06);
        const cy = h * (0.62 - c * 0.03 + tClimb * 0.08);
        return (
          <View key={`ch-${c}`} style={{ position: "absolute", left: px(cx, scale), top: px(cy, scale), width: px(18, scale), height: px(26, scale), backgroundColor: "#3a2f2a", borderColor: "#5a4d45", borderWidth: px(1, scale) }} />
        );
      })}

      <View style={{ position: "absolute", left: 0, top: px(h * 0.12, scale), width: px(w * 0.58, scale), height: px(1, scale), backgroundColor: "rgba(200,215,255,0.18)", transform: [{ rotate: "20deg" }] }} />
      <View style={{ position: "absolute", left: px(w * 0.18, scale), top: px(h * 0.22, scale), width: px(w * 0.54, scale), height: px(1, scale), backgroundColor: "rgba(200,215,255,0.12)", transform: [{ rotate: "18deg" }] }} />

      <View style={{ position: "absolute", left: px(windowWallRect.x - 2, scale), top: px(windowWallRect.y - 2, scale), width: px(windowWallRect.w + 4, scale), height: px(6, scale), backgroundColor: "#1a2130" }} />
      <View style={{ position: "absolute", left: px(windowWallRect.x - 2, scale), top: px(windowWallRect.y + windowWallRect.h - 5, scale), width: px(windowWallRect.w + 4, scale), height: px(7, scale), backgroundColor: "#1b2230" }} />

      <Text style={{ position: "absolute", left: px(4, scale), top: px(4, scale), fontSize: px(1, scale), color: "transparent" }}>.</Text>
    </SpriteBox>
  );
}

function HotspotSprite({ context }: { context: DreamObjectRenderContext }) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function keyPulse(effect: DreamEffectRenderContext): number {
  return (Math.sin(effect.now / 260) + 1) * 0.5;
}

const effectTypes: DreamRendererExtension["effectTypes"] = {
  single_key_self_play: (context) => {
    const { effect, scale } = context;
    const p = keyPulse(context);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(effect.width * 0.15, scale), top: px(effect.height * (0.55 - p * 0.2), scale), width: px(effect.width * 0.7, scale), height: px(effect.height * 0.12, scale), backgroundColor: "rgba(240,245,255,0.55)" }} />
      </EffectBox>
    );
  },
  dust_moonbeam_overlay: (context) => {
    const { effect, scale, now } = context;
    return (
      <EffectBox context={context}>
        {Array.from({ length: 16 }).map((_, i) => {
          const dx = (i * 17) % effect.width;
          const dy = ((i * 23 + Math.floor(now / 90)) % effect.height);
          return <View key={`d-${i}`} style={{ position: "absolute", left: px(dx, scale), top: px(dy, scale), width: px(1, scale), height: px(1, scale), backgroundColor: "rgba(220,230,255,0.38)" }} />;
        })}
      </EffectBox>
    );
  },
  white_keys_stretch_stair: (context) => {
    const { effect, scale } = context;
    const t = clamp01(flagAge(context, "piano_touched") / 9000);
    return (
      <EffectBox context={context}>
        {Array.from({ length: 9 }).map((_, i) => {
          const kx = effect.width * (0.08 + i * 0.095 + t * 0.42 * (i / 9));
          const ky = effect.height * (0.72 - t * 0.42 * (i / 9));
          return <View key={`wk-${i}`} style={{ position: "absolute", left: px(kx, scale), top: px(ky, scale), width: px(effect.width * 0.075, scale), height: px(5, scale), backgroundColor: "rgba(245,248,255,0.75)" }} />;
        })}
      </EffectBox>
    );
  },
  moonlight_on_key_stair: (context) => {
    const { effect, scale } = context;
    const t = clamp01(flagAge(context, "piano_touched") / 9000);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: px(effect.width * (0.22 + 0.4 * t), scale), top: px(effect.height * (0.48 - 0.2 * t), scale), width: px(effect.width * 0.48, scale), height: px(effect.height * 0.08, scale), backgroundColor: "rgba(201,221,255,0.22)", transform: [{ rotate: "-25deg" }] }} />
      </EffectBox>
    );
  },
  chalk_notes_crawl_staff: (context) => {
    const { effect, scale, now } = context;
    const t = clamp01(flagAge(context, "blackboard_observed") / 5000);
    return (
      <EffectBox context={context}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={`sl-${i}`} style={{ position: "absolute", left: px(effect.width * 0.1, scale), top: px(effect.height * (0.25 + i * 0.13), scale), width: px(effect.width * (0.28 + 0.58 * t), scale), height: px(1, scale), backgroundColor: "rgba(235,238,245,0.68)" }} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => {
          const p = clamp01(t * 1.2 - i * 0.16);
          return <View key={`cn-${i}`} style={{ position: "absolute", left: px(effect.width * (0.12 + p * 0.66), scale), top: px(effect.height * (0.7 - p * 0.42) + Math.sin(now / 260 + i) * 1.2, scale), width: px(3, scale), height: px(3, scale), borderRadius: px(2, scale), backgroundColor: "rgba(250,252,255,0.85)" }} />;
        })}
      </EffectBox>
    );
  },
  playground_stage_rise: (context) => {
    const { effect, scale } = context;
    const t = clamp01(flagAge(context, "key_stair_climbed") / 7000);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: px(effect.height * (0.7 - 0.34 * t), scale), width: px(effect.width, scale), height: px(effect.height * 0.5, scale), backgroundColor: "rgba(84,95,116,0.45)" }} />
        <View style={{ position: "absolute", left: px(effect.width * 0.58, scale), top: px(effect.height * (0.56 - 0.34 * t), scale), width: px(2, scale), height: px(effect.height * 0.2, scale), backgroundColor: "rgba(24,30,42,0.6)" }} />
      </EffectBox>
    );
  },
  floor_distance_mask: (context) => {
    const { effect, scale } = context;
    const t = clamp01(flagAge(context, "key_stair_climbed") / 7000);
    return (
      <EffectBox context={context}>
        <View style={{ position: "absolute", left: 0, top: px(effect.height * (0.66 + 0.18 * t), scale), width: px(effect.width, scale), height: px(effect.height * 0.45, scale), backgroundColor: "rgba(20,14,12,0.48)" }} />
      </EffectBox>
    );
  },
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v61-extension-v1",
  gameId: "music-classroom-stair-keys-v61-v2",
  needsContinuousClock: true,
  objectSprites: {
    music_classroom_space_system: (context) => <MusicClassroomSpace context={context} />,
    piano_touch_hotspot: (context) => <HotspotSprite context={context} />,
    blackboard_observe_hotspot: (context) => <HotspotSprite context={context} />,
    key_stair_climb_hotspot: (context) => <HotspotSprite context={context} />,
    window_threshold_hotspot: (context) => <HotspotSprite context={context} />,
  },
  effectTypes,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("stair") || object.sprite === "key_stair_climb_hotspot") return "沿琴键上行";
    if (object.id.includes("window") || object.sprite === "window_threshold_hotspot") return "靠近高窗";
    return undefined;
  },
};
