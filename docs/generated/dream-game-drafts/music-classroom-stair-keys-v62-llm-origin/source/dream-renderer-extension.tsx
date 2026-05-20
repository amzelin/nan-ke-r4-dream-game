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

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return typeof flagsOf(context)[flag] === "number";
}

function drawHotspot(context: DreamObjectRenderContext) {
  return <SpriteBox context={context}><View /></SpriteBox>;
}

function renderMusicClassroomSystem(context: DreamObjectRenderContext) {
  const { object, scale, level } = context;
  const w = object.width;
  const h = object.height;

  const pianoTouchedAge = flagAge(context, "piano_touched");
  const boardAge = flagAge(context, "blackboard_observed");
  const climbAge = flagAge(context, "key_stair_climbed");

  const stairProgress = hasFlag(context, "piano_touched") ? clamp01(pianoTouchedAge / 3600) : 0;
  const boardProgress = hasFlag(context, "blackboard_observed") ? clamp01(boardAge / 4200) : 0;
  const stageProgress = hasFlag(context, "key_stair_climbed") ? clamp01(climbAge / 3800) : 0;

  const wallRect = { x: 0, y: 0, w, h: Math.floor(h * 0.68) };
  const floorRect = { x: 0, y: Math.floor(h * 0.68), w, h: Math.ceil(h * 0.32) };

  const blackboardRect = {
    x: Math.floor(w * 0.05),
    y: Math.floor(h * 0.14),
    w: Math.floor(w * 0.33),
    h: Math.floor(h * 0.26),
  };

  const windowRect = {
    x: Math.floor(w * 0.67),
    y: Math.floor(h * 0.12),
    w: Math.floor(w * 0.27),
    h: Math.floor(h * 0.34),
  };

  const pianoRect = {
    x: Math.floor(w * 0.23),
    y: Math.floor(h * 0.38),
    w: Math.floor(w * 0.34),
    h: Math.floor(h * 0.3),
  };

  const keyboardRect = {
    x: pianoRect.x + Math.floor(pianoRect.w * 0.08),
    y: pianoRect.y + Math.floor(pianoRect.h * 0.42),
    w: Math.floor(pianoRect.w * 0.84),
    h: Math.floor(pianoRect.h * 0.2),
  };

  const zones = level.walkableZones ?? [];

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: h * scale, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: wallRect.x * scale, top: wallRect.y * scale, width: wallRect.w * scale, height: wallRect.h * scale, backgroundColor: "#273247" }} />
        {Array.from({ length: 14 }).map((_, i) => (
          <View key={`wall-strip-${i}`} style={{ position: "absolute", left: (i * (w / 14)) * scale, top: (wallRect.y + (i % 2) * 3) * scale, width: Math.ceil(w / 14) * scale, height: wallRect.h * scale, backgroundColor: i % 2 === 0 ? "#2d3950" : "#263246" }} />
        ))}

        <View style={{ position: "absolute", left: floorRect.x * scale, top: floorRect.y * scale, width: floorRect.w * scale, height: floorRect.h * scale, backgroundColor: "#4f3a2d" }} />
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={`plank-${i}`} style={{ position: "absolute", left: (i * (w / 18)) * scale, top: floorRect.y * scale, width: Math.max(2, Math.floor(w / 20)) * scale, height: floorRect.h * scale, backgroundColor: i % 2 === 0 ? "#5f4736" : "#463428" }} />
        ))}

        <View style={{ position: "absolute", left: blackboardRect.x * scale, top: blackboardRect.y * scale, width: blackboardRect.w * scale, height: blackboardRect.h * scale, backgroundColor: "#1b362e", borderWidth: 3 * scale, borderColor: "#6c553f" }} />
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`staff-${i}`} style={{ position: "absolute", left: (blackboardRect.x + 10) * scale, top: (blackboardRect.y + 20 + i * 12) * scale, width: (blackboardRect.w - 20) * scale, height: 2 * scale, backgroundColor: "#93a88b" }} />
        ))}

        {Array.from({ length: 10 }).map((_, i) => {
          const t = clamp01((boardProgress * 1.25) - i * 0.08);
          const startX = blackboardRect.x + 14 + (i % 4) * 20;
          const startY = blackboardRect.y + 16 + ((i * 9) % (blackboardRect.h - 32));
          const targetX = blackboardRect.x + blackboardRect.w - 26 - i * 4;
          const targetY = blackboardRect.y + 34 + ((i % 5) * 11);
          const noteX = Math.floor(startX + (targetX - startX) * t);
          const noteY = Math.floor(startY + (targetY - startY) * t);
          return (
            <View key={`note-${i}`} style={{ position: "absolute", left: noteX * scale, top: noteY * scale, width: 7 * scale, height: 7 * scale, borderRadius: 4 * scale, backgroundColor: "#d6e2d0" }} />
          );
        })}

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.w * scale, height: windowRect.h * scale, backgroundColor: "#1a1f2f", borderWidth: 4 * scale, borderColor: "#7d7464", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: windowRect.w * scale, height: windowRect.h * scale, backgroundColor: "#0d1320" }} />
          <View style={{ position: "absolute", left: 0, top: (windowRect.h * 0.66 - stageProgress * windowRect.h * 0.38) * scale, width: windowRect.w * scale, height: (windowRect.h * 0.6) * scale, backgroundColor: "#2c2f37" }} />
          <View style={{ position: "absolute", left: 0, top: (windowRect.h * 0.7 - stageProgress * windowRect.h * 0.38) * scale, width: windowRect.w * scale, height: 4 * scale, backgroundColor: "#88838a" }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: 5 * scale, height: windowRect.h * scale, backgroundColor: "#6d665a" }} />
          <View style={{ position: "absolute", right: 0, top: 0, width: 5 * scale, height: windowRect.h * scale, backgroundColor: "#6d665a" }} />
        </View>

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.w * scale, height: pianoRect.h * scale, backgroundColor: "#352821" }} />
        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.w * scale, height: (pianoRect.h * 0.22) * scale, backgroundColor: "#47352a" }} />
        <View style={{ position: "absolute", left: (pianoRect.x + 8) * scale, top: (pianoRect.y + pianoRect.h - 8) * scale, width: (pianoRect.w - 16) * scale, height: 6 * scale, backgroundColor: "#221814" }} />

        <View style={{ position: "absolute", left: keyboardRect.x * scale, top: keyboardRect.y * scale, width: keyboardRect.w * scale, height: keyboardRect.h * scale, backgroundColor: "#d8d4c9" }} />
        {Array.from({ length: 12 }).map((_, i) => {
          const keyW = Math.floor(keyboardRect.w / 12);
          const pulse = hasFlag(context, "piano_touched") ? 0 : ((context.now / 220 + i) % 6 < 1 ? 4 : 0);
          const extend = stairProgress * (8 + i * 5);
          return (
            <View
              key={`white-key-${i}`}
              style={{
                position: "absolute",
                left: (keyboardRect.x + i * keyW + 1) * scale,
                top: (keyboardRect.y + pulse) * scale,
                width: (keyW - 2) * scale,
                height: (keyboardRect.h + extend) * scale,
                backgroundColor: "#f1ede1",
                borderLeftWidth: 1 * scale,
                borderLeftColor: "#b8b2a8",
              }}
            />
          );
        })}

        {Array.from({ length: 9 }).map((_, i) => {
          const keyW = Math.floor(keyboardRect.w / 12);
          const blackPattern = [0, 1, 3, 4, 5, 7, 8, 10, 11][i];
          return (
            <View
              key={`black-key-${i}`}
              style={{
                position: "absolute",
                left: (keyboardRect.x + blackPattern * keyW + Math.floor(keyW * 0.65)) * scale,
                top: keyboardRect.y * scale,
                width: Math.floor(keyW * 0.35) * scale,
                height: Math.floor(keyboardRect.h * 0.58) * scale,
                backgroundColor: "#1b1818",
              }}
            />
          );
        })}

        {zones.map((z, i) => {
          const localX = z.x - object.x;
          const localY = z.y - object.y;
          const zoneHeight = z.height ?? 10;
          return (
            <View key={`zone-${i}`} style={{ position: "absolute", left: localX * scale, top: localY * scale, width: z.width * scale, height: Math.max(4, zoneHeight) * scale, backgroundColor: i % 2 === 0 ? "#efe7d4" : "#e1d8c3", borderTopWidth: 1 * scale, borderTopColor: "#ffffff", borderBottomWidth: 1 * scale, borderBottomColor: "#9b907f" }} />
          );
        })}

        <View style={{ position: "absolute", left: (pianoRect.x - 18) * scale, top: (pianoRect.y + pianoRect.h - 20) * scale, width: 36 * scale, height: 18 * scale, backgroundColor: "#4a3a30" }} />
        <View style={{ position: "absolute", left: (blackboardRect.x + blackboardRect.w + 14) * scale, top: (floorRect.y - 44) * scale, width: 20 * scale, height: 44 * scale, backgroundColor: "#66584b" }} />
        <View style={{ position: "absolute", left: (blackboardRect.x + blackboardRect.w + 20) * scale, top: (floorRect.y - 58) * scale, width: 20 * scale, height: 58 * scale, backgroundColor: "#5a4e44" }} />

        <View style={{ position: "absolute", left: 0, top: (h - 10) * scale, width: w * scale, height: 10 * scale, backgroundColor: "#2f231c" }} />
      </View>
    </SpriteBox>
  );
}

function renderEffect(context: DreamEffectRenderContext, color: string, growMs: number) {
  const { effect, scale } = context;
  const age = effect.triggerFlag ? flagAge(context, effect.triggerFlag) : 0;
  const p = clamp01(age / growMs);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, opacity: 0.35 + p * 0.45 }}>
        <View style={{ position: "absolute", left: 0, top: (1 - p) * effect.height * 0.2 * scale, width: effect.width * scale, height: Math.max(2, effect.height * (0.2 + p * 0.8)) * scale, backgroundColor: color }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-llm-origin-extension-v1",
  gameId: "music-classroom-stair-keys-v62-llm-origin-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("window") || object.sprite === "window_arrival_hotspot") return "望向窗外";
    if (object.sprite === "player_key_stair_marker") return "沿琴键前进";
    return undefined;
  },
  objectSprites: {
    music_classroom_key_stair_system: (context) => renderMusicClassroomSystem(context),
    piano_touch_hotspot: (context) => drawHotspot(context),
    blackboard_observe_hotspot: (context) => drawHotspot(context),
    window_arrival_hotspot: (context) => drawHotspot(context),
    player_key_stair_marker: (context) => (
      <SpriteBox context={context}>
        <View style={{ position: "absolute", left: 0, top: 0, width: context.object.width * context.scale, height: context.object.height * context.scale, opacity: 0.001 }} />
      </SpriteBox>
    ),
  },
  effectTypes: {
    self_playing_key_pulse: (context) => renderEffect(context, "#f5edd7", 1400),
    white_key_stretch: (context) => renderEffect(context, "#efe3c2", 2200),
    chalk_note_crawl: (context) => renderEffect(context, "#d9e4cf", 2800),
    playground_stage_rise: (context) => renderEffect(context, "#6f7480", 2600),
  },
};
