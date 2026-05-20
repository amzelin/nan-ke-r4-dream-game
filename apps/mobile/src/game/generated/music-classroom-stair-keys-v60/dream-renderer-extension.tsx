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
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {}) as Record<string, number>;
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

function ClassroomCompositor(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const pianoTouchedT = clamp01(flagAge(context, "piano_touched") / 5200);
  const boardObservedT = clamp01(flagAge(context, "blackboard_observed") / 4200);
  const stairClimbedT = clamp01(flagAge(context, "key_stair_climbed") / 6000);

  const stillLoop = ((context.now / 650) % 8 + 8) % 8;
  const activeKey = Math.floor(stillLoop);
  const keyPress = stillLoop - activeKey;

  const room = { x: 0, y: 0, w, h };
  const floorTop = h * 0.62 - stairClimbedT * h * 0.1;
  const backWall = { x: w * 0.03, y: h * 0.11, w: w * 0.94, h: h * 0.53 };
  const board = { x: w * 0.43, y: h * 0.2, w: w * 0.28, h: h * 0.22 };
  const piano = { x: w * 0.1, y: h * 0.36, w: w * 0.32, h: h * 0.3 };
  const keyboard = { x: piano.x + piano.w * 0.08, y: piano.y + piano.h * 0.33, w: piano.w * 0.8, h: piano.h * 0.14 };
  const windowFrame = { x: w * 0.72, y: h * 0.14, w: w * 0.22, h: h * 0.42 };
  const windowInner = { x: windowFrame.x + w * 0.012, y: windowFrame.y + h * 0.02, w: windowFrame.w - w * 0.024, h: windowFrame.h - h * 0.04 };

  const outsideRise = stairClimbedT;
  const stageY = windowInner.y + windowInner.h * (0.95 - 0.52 * outsideRise);
  const floorRetreat = stairClimbedT;

  const keyCount = 11;
  const keyW = keyboard.w / keyCount;
  const keyH = keyboard.h;

  const stairLen = w * (0.04 + 0.35 * pianoTouchedT);
  const stairLift = h * (0.02 + 0.16 * pianoTouchedT);

  const chalkStart = { x: board.x + board.w * 0.12, y: board.y + board.h * 0.72 };
  const chalkEnd = { x: windowFrame.x + windowFrame.w * 0.08, y: windowFrame.y + windowFrame.h * 0.48 };

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: room.w * scale, height: room.h * scale, overflow: "hidden", backgroundColor: "#0d1320" }}>
        <View style={{ position: "absolute", left: backWall.x * scale, top: backWall.y * scale, width: backWall.w * scale, height: backWall.h * scale, backgroundColor: "#1a2230" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View key={`wall-band-${i}`} style={{ position: "absolute", left: (backWall.x + (i * backWall.w) / 18) * scale, top: backWall.y * scale, width: (backWall.w / 36) * scale, height: backWall.h * scale, backgroundColor: i % 2 === 0 ? "#1f2a39" : "#172130" }} />
        ))}

        <View style={{ position: "absolute", left: windowInner.x * scale, top: windowInner.y * scale, width: windowInner.w * scale, height: windowInner.h * scale, backgroundColor: "#070d16", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: stageY * scale - windowInner.y * scale, width: windowInner.w * scale, height: (windowInner.y + windowInner.h - stageY) * scale, backgroundColor: "#243347" }} />
          <View style={{ position: "absolute", left: windowInner.w * 0.03 * scale, top: (stageY - windowInner.y + windowInner.h * 0.02) * scale, width: windowInner.w * 0.94 * scale, height: windowInner.h * 0.02 * scale, backgroundColor: "#60758b" }} />
          <View style={{ position: "absolute", left: windowInner.w * 0.62 * scale, top: (stageY - windowInner.y - windowInner.h * 0.12) * scale, width: windowInner.w * 0.06 * scale, height: windowInner.h * 0.14 * scale, backgroundColor: "#3e4f63" }} />
          <View style={{ position: "absolute", left: windowInner.w * 0.56 * scale, top: (stageY - windowInner.y - windowInner.h * 0.02) * scale, width: windowInner.w * 0.2 * scale, height: windowInner.h * 0.02 * scale, backgroundColor: "#42576d" }} />
        </View>

        <View style={{ position: "absolute", left: windowFrame.x * scale, top: windowFrame.y * scale, width: windowFrame.w * scale, height: windowFrame.h * scale, borderWidth: Math.max(2, Math.floor(scale * 2)), borderColor: "#3d4654", backgroundColor: "transparent" }} />
        <View style={{ position: "absolute", left: (windowFrame.x + windowFrame.w * 0.47) * scale, top: windowFrame.y * scale, width: (windowFrame.w * 0.06) * scale, height: windowFrame.h * scale, backgroundColor: "#343d4a" }} />

        <View style={{ position: "absolute", left: board.x * scale, top: board.y * scale, width: board.w * scale, height: board.h * scale, backgroundColor: "#213126", borderWidth: Math.max(2, Math.floor(scale * 2)), borderColor: "#6c5948" }} />
        <View style={{ position: "absolute", left: board.x * scale, top: (board.y + board.h) * scale, width: board.w * scale, height: (h * 0.018) * scale, backgroundColor: "#7f6a53" }} />

        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`staff-${i}`} style={{ position: "absolute", left: (board.x + board.w * 0.12) * scale, top: (board.y + board.h * (0.26 + i * 0.08)) * scale, width: (board.w * 0.76) * scale, height: Math.max(1, scale), backgroundColor: "#b8c9b9" }} />
        ))}

        {Array.from({ length: 6 }).map((_, i) => {
          const t = clamp01(boardObservedT * 1.2 - i * 0.12);
          const nx = chalkStart.x + (chalkEnd.x - chalkStart.x) * t;
          const ny = chalkStart.y + (chalkEnd.y - chalkStart.y) * t - Math.sin(i) * h * 0.01;
          return <View key={`note-${i}`} style={{ position: "absolute", left: (nx - w * 0.007) * scale, top: (ny - h * 0.01) * scale, width: (w * 0.014) * scale, height: (h * 0.02) * scale, borderRadius: 99, backgroundColor: "#d8e2d9" }} />;
        })}

        <View style={{ position: "absolute", left: piano.x * scale, top: piano.y * scale, width: piano.w * scale, height: piano.h * scale, backgroundColor: "#3f2e24" }} />
        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.02) * scale, top: (piano.y + piano.h * 0.04) * scale, width: (piano.w * 0.96) * scale, height: (piano.h * 0.09) * scale, backgroundColor: "#564033" }} />

        <View style={{ position: "absolute", left: keyboard.x * scale, top: keyboard.y * scale, width: keyboard.w * scale, height: keyboard.h * scale, backgroundColor: "#dbd7cb" }} />
        {Array.from({ length: keyCount }).map((_, i) => {
          const isPlaying = i === activeKey;
          const pressOffset = isPlaying && pianoTouchedT < 0.06 ? keyH * Math.min(0.4, keyPress) : 0;
          const ext = stairLen * clamp01((pianoTouchedT - i * 0.045) * 1.7);
          const lift = stairLift * clamp01((pianoTouchedT - i * 0.05) * 1.8);
          const ky = keyboard.y + pressOffset - lift;
          return (
            <View
              key={`white-key-${i}`}
              style={{
                position: "absolute",
                left: (keyboard.x + i * keyW) * scale,
                top: ky * scale,
                width: (keyW * 0.92 + ext) * scale,
                height: (keyH + lift * 0.3) * scale,
                backgroundColor: "#efeee9",
                borderWidth: Math.max(1, Math.floor(scale)),
                borderColor: "#b4b1a8"
              }}
            />
          );
        })}

        {Array.from({ length: keyCount - 2 }).map((_, i) => {
          if (i % 2 === 0 && i !== 2 && i !== 6) {
            return (
              <View
                key={`black-key-${i}`}
                style={{
                  position: "absolute",
                  left: (keyboard.x + (i + 0.7) * keyW) * scale,
                  top: (keyboard.y + keyH * 0.02) * scale,
                  width: (keyW * 0.56) * scale,
                  height: (keyH * 0.65) * scale,
                  backgroundColor: "#1f232a"
                }}
              />
            );
          }
          return null;
        })}

        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.2) * scale, top: (piano.y + piano.h * 0.92) * scale, width: (piano.w * 0.07) * scale, height: (piano.h * 0.06) * scale, backgroundColor: "#8d6b4a" }} />
        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.44) * scale, top: (piano.y + piano.h * 0.92) * scale, width: (piano.w * 0.07) * scale, height: (piano.h * 0.06) * scale, backgroundColor: "#8d6b4a" }} />
        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.68) * scale, top: (piano.y + piano.h * 0.92) * scale, width: (piano.w * 0.07) * scale, height: (piano.h * 0.06) * scale, backgroundColor: "#8d6b4a" }} />

        {Array.from({ length: 7 }).map((_, i) => (
          <View key={`chair-${i}`} style={{ position: "absolute", left: (w * (0.77 + (i % 2) * 0.02)) * scale, top: (h * (0.42 - i * 0.035)) * scale, width: (w * 0.06) * scale, height: (h * 0.028) * scale, backgroundColor: i % 2 ? "#4a5566" : "#59667a" }} />
        ))}

        <View style={{ position: "absolute", left: 0, top: floorTop * scale, width: w * scale, height: (h - floorTop) * scale, backgroundColor: "#2b2520" }} />
        {Array.from({ length: 22 }).map((_, i) => {
          const base = (i * w) / 22;
          const shrink = 1 - floorRetreat * 0.5;
          const x = w * 0.5 + (base - w * 0.5) * shrink;
          return <View key={`floor-line-${i}`} style={{ position: "absolute", left: x * scale, top: floorTop * scale, width: Math.max(1, scale), height: (h - floorTop) * scale, backgroundColor: i % 2 ? "#3b322c" : "#352d27" }} />;
        })}

        <View style={{ position: "absolute", left: 0, top: (h * 0.58) * scale, width: w * scale, height: (h * 0.05) * scale, backgroundColor: "rgba(7,11,18,0.35)" }} />
      </View>
    </SpriteBox>
  );
}

function TransparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function SingleKeyLoopEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = ((context.now / 900) % 1 + 1) % 1;
  const y = effect.height * (0.75 - t * 0.6);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: effect.width * 0.46 * scale, top: y * scale, width: effect.width * 0.08 * scale, height: effect.height * 0.16 * scale, borderRadius: 99, backgroundColor: "rgba(232,236,245,0.8)" }} />
        <View style={{ position: "absolute", left: effect.width * 0.54 * scale, top: (y - effect.height * 0.14) * scale, width: effect.width * 0.012 * scale, height: effect.height * 0.16 * scale, backgroundColor: "rgba(232,236,245,0.8)" }} />
      </View>
    </EffectBox>
  );
}

function WhiteKeyExtensionEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "piano_touched") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 8 }).map((_, i) => {
          const seg = clamp01((t - i * 0.08) * 2);
          return <View key={`ext-${i}`} style={{ position: "absolute", left: effect.width * (0.06 + i * 0.1) * scale, top: effect.height * (0.74 - seg * 0.5) * scale, width: effect.width * (0.08 + seg * 0.16) * scale, height: effect.height * 0.08 * scale, backgroundColor: "rgba(244,242,233,0.75)", borderWidth: Math.max(1, Math.floor(scale)), borderColor: "rgba(180,176,166,0.8)" }} />;
        })}
      </View>
    </EffectBox>
  );
}

function ChalkCrawlEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "blackboard_observed") / 4200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`line-${i}`} style={{ position: "absolute", left: effect.width * 0.1 * scale, top: effect.height * (0.2 + i * 0.12) * scale, width: effect.width * 0.62 * scale, height: Math.max(1, scale), backgroundColor: "rgba(219,230,220,0.65)" }} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => {
          const p = clamp01(t * 1.15 - i * 0.12);
          return <View key={`crawl-${i}`} style={{ position: "absolute", left: effect.width * (0.14 + p * 0.74) * scale, top: effect.height * (0.72 - p * 0.42 + (i % 2) * 0.03) * scale, width: effect.width * 0.03 * scale, height: effect.height * 0.05 * scale, borderRadius: 99, backgroundColor: "rgba(235,241,235,0.9)" }} />;
        })}
      </View>
    </EffectBox>
  );
}

function PlaygroundRiseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "key_stair_climbed") / 6000);
  const y = effect.height * (0.9 - t * 0.55);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: effect.width * 0.03 * scale, top: y * scale, width: effect.width * 0.94 * scale, height: effect.height * 0.5 * scale, backgroundColor: "rgba(49,68,91,0.7)" }} />
        <View style={{ position: "absolute", left: effect.width * 0.06 * scale, top: (y + effect.height * 0.03) * scale, width: effect.width * 0.88 * scale, height: effect.height * 0.02 * scale, backgroundColor: "rgba(126,150,170,0.8)" }} />
      </View>
    </EffectBox>
  );
}

function QuietWindowHoldEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const pulse = 0.35 + 0.2 * Math.sin(context.now / 900);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: `rgba(20,30,44,${pulse})` }}>
        <Text style={{ color: "rgba(205,215,228,0.45)", fontSize: Math.max(8, Math.floor(scale * 8)), position: "absolute", left: effect.width * 0.08 * scale, top: effect.height * 0.08 * scale }}>静</Text>
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v60-extension-v1",
  gameId: "music-classroom-stair-keys-v60-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id === "piano_touch_hotspot" || object.sprite === "piano_touch_hotspot") return "触摸钢琴";
    if (object.id === "blackboard_observe_hotspot" || object.sprite === "blackboard_observe_hotspot") return "观察黑板";
    if (object.id === "key_stair_climb_hotspot" || object.sprite === "key_stair_climb_hotspot") return "沿键梯攀爬";
    if (object.id === "window_watch_hotspot" || object.sprite === "window_watch_hotspot") return "看向窗外";
    return undefined;
  },
  objectSprites: {
    music_classroom_window_piano_system: (context) => <ClassroomCompositor {...context} />,
    piano_touch_hotspot: (context) => <TransparentHotspot {...context} />,
    blackboard_observe_hotspot: (context) => <TransparentHotspot {...context} />,
    key_stair_climb_hotspot: (context) => <TransparentHotspot {...context} />,
    window_watch_hotspot: (context) => <TransparentHotspot {...context} />
  },
  effectTypes: {
    single_key_self_play_loop: (context) => <SingleKeyLoopEffect {...context} />,
    white_key_stair_extension: (context) => <WhiteKeyExtensionEffect {...context} />,
    chalk_notes_crawl_to_staff: (context) => <ChalkCrawlEffect {...context} />,
    playground_stage_rise: (context) => <PlaygroundRiseEffect {...context} />,
    quiet_window_hold: (context) => <QuietWindowHoldEffect {...context} />
  }
};
