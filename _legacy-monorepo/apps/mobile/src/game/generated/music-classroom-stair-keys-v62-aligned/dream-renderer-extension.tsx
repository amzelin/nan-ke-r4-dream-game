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
  if (startedAt == null) return 0;
  return Math.max(0, context.now - startedAt);
}

function p(v: number, scale: number): number {
  return v * scale;
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function roomSprite(context: DreamObjectRenderContext) {
  const { object, scale, level } = context;
  const w = object.width;
  const h = object.height;

  const tPiano = clamp01(flagAge(context, "piano_touched") / 3600);
  const tBoard = clamp01(flagAge(context, "blackboard_observed") / 3200);
  const tRise = clamp01(flagAge(context, "key_stair_climbed") / 5200);

  const floorTop = h * 0.68;
  const backWallTop = h * 0.14;

  const pianoRect = {
    x: w * 0.08,
    y: h * 0.36,
    width: w * 0.34,
    height: h * 0.34,
  };

  const keyRoot = {
    x: pianoRect.x + pianoRect.width * 0.18,
    y: pianoRect.y + pianoRect.height * 0.77,
    width: pianoRect.width * 0.68,
    height: pianoRect.height * 0.18,
  };

  const boardRect = {
    x: w * 0.46,
    y: h * 0.24,
    width: w * 0.30,
    height: h * 0.20,
  };

  const windowRect = {
    x: w * 0.78,
    y: h * 0.16,
    width: w * 0.18,
    height: h * 0.38,
  };

  const chairsRect = {
    x: w * 0.61,
    y: h * 0.50,
    width: w * 0.14,
    height: h * 0.20,
  };

  const zones = level.walkableZones ?? [];

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: p(w, scale), height: p(h, scale), backgroundColor: "#121317", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: p(backWallTop, scale), width: p(w, scale), height: p(floorTop - backWallTop, scale), backgroundColor: "#1f2330" }} />

        {Array.from({ length: 14 }).map((_, i) => {
          const yy = floorTop + (h - floorTop) * (i / 13);
          const alpha = 0.14 + i * 0.02;
          return <View key={`fl-${i}`} style={{ position: "absolute", left: p(0, scale), top: p(yy, scale), width: p(w, scale), height: p(1.6, scale), backgroundColor: `rgba(88,67,46,${alpha})` }} />;
        })}

        <View style={{ position: "absolute", left: p(boardRect.x, scale), top: p(boardRect.y, scale), width: p(boardRect.width, scale), height: p(boardRect.height, scale), backgroundColor: "#2f3c2d", borderWidth: p(2, scale), borderColor: "#6d5f47" }} />
        {Array.from({ length: 5 }).map((_, i) => {
          const y = boardRect.y + boardRect.height * (0.18 + i * 0.15);
          return <View key={`staff-${i}`} style={{ position: "absolute", left: p(boardRect.x + boardRect.width * 0.08, scale), top: p(y, scale), width: p(boardRect.width * (0.22 + 0.62 * tBoard), scale), height: p(1.3, scale), backgroundColor: "rgba(233,233,224,0.8)" }} />;
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          const prog = clamp01((tBoard * 1.2) - i * 0.12);
          const nx = boardRect.x + boardRect.width * (0.12 + prog * 0.72);
          const ny = boardRect.y + boardRect.height * (0.60 - prog * 0.25 + (i % 2) * 0.08);
          return <View key={`note-${i}`} style={{ position: "absolute", left: p(nx, scale), top: p(ny, scale), width: p(5, scale), height: p(5, scale), borderRadius: p(2.5, scale), backgroundColor: "#efece0" }} />;
        })}

        <View style={{ position: "absolute", left: p(windowRect.x, scale), top: p(windowRect.y, scale), width: p(windowRect.width, scale), height: p(windowRect.height, scale), borderWidth: p(3, scale), borderColor: "#6a5f50", backgroundColor: "#0d1118", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: p(0, scale), top: p(windowRect.height * 0.66, scale), width: p(windowRect.width, scale), height: p(windowRect.height * 0.34, scale), backgroundColor: "#090d13" }} />
          <View style={{ position: "absolute", left: p(0, scale), top: p(windowRect.height * (0.70 - 0.32 * tRise), scale), width: p(windowRect.width, scale), height: p(windowRect.height * 0.36, scale), backgroundColor: "#2b2f37" }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.08, scale), top: p(windowRect.height * (0.63 - 0.28 * tRise), scale), width: p(windowRect.width * 0.22, scale), height: p(windowRect.height * 0.12, scale), borderTopWidth: p(2, scale), borderColor: "#1a1f25" }} />
          <View style={{ position: "absolute", left: p(windowRect.width * 0.52, scale), top: p(windowRect.height * (0.61 - 0.28 * tRise), scale), width: p(windowRect.width * 0.24, scale), height: p(windowRect.height * 0.14, scale), borderTopWidth: p(2, scale), borderColor: "#1a1f25" }} />
        </View>

        <View style={{ position: "absolute", left: p(chairsRect.x, scale), top: p(chairsRect.y, scale), width: p(chairsRect.width, scale), height: p(chairsRect.height, scale) }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <View key={`chair-${i}`} style={{ position: "absolute", left: p(i * 8, scale), top: p((2 - i) * 8, scale), width: p(26, scale), height: p(18, scale), borderWidth: p(2, scale), borderColor: "#4f4d4a", backgroundColor: "#2f3137" }} />
          ))}
        </View>

        <View style={{ position: "absolute", left: p(pianoRect.x, scale), top: p(pianoRect.y, scale), width: p(pianoRect.width, scale), height: p(pianoRect.height, scale), backgroundColor: "#2a2522", borderWidth: p(2, scale), borderColor: "#0f0d0d" }}>
          <View style={{ position: "absolute", left: p(pianoRect.width * 0.08, scale), top: p(pianoRect.height * 0.14, scale), width: p(pianoRect.width * 0.60, scale), height: p(pianoRect.height * 0.12, scale), backgroundColor: "#3a332e" }} />
          <View style={{ position: "absolute", left: p(pianoRect.width * 0.20, scale), top: p(pianoRect.height * 0.90, scale), width: p(4, scale), height: p(pianoRect.height * 0.12, scale), backgroundColor: "#7a6d53" }} />
          <View style={{ position: "absolute", left: p(pianoRect.width * 0.34, scale), top: p(pianoRect.height * 0.90, scale), width: p(4, scale), height: p(pianoRect.height * 0.12, scale), backgroundColor: "#7a6d53" }} />
          <View style={{ position: "absolute", left: p(pianoRect.width * 0.48, scale), top: p(pianoRect.height * 0.90, scale), width: p(4, scale), height: p(pianoRect.height * 0.12, scale), backgroundColor: "#7a6d53" }} />
        </View>

        <View style={{ position: "absolute", left: p(keyRoot.x, scale), top: p(keyRoot.y, scale), width: p(keyRoot.width, scale), height: p(keyRoot.height, scale), overflow: "visible" }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const keyW = keyRoot.width / 12;
            const ext = (16 + i * 5) * tPiano;
            const x = i * keyW;
            const y = (i % 2) * 1.2;
            return (
              <View
                key={`k-${i}`}
                style={{
                  position: "absolute",
                  left: p(x, scale),
                  top: p(y, scale),
                  width: p(keyW - 1.1 + ext, scale),
                  height: p(keyRoot.height - 0.8, scale),
                  backgroundColor: "#f2efe9",
                  borderWidth: p(1, scale),
                  borderColor: "#b5ada2",
                }}
              />
            );
          })}
          {Array.from({ length: 7 }).map((_, i) => {
            const keyW = keyRoot.width / 12;
            const x = (i * 2 + 1) * keyW - keyW * 0.24;
            const ext = (14 + i * 3) * tPiano;
            return <View key={`bk-${i}`} style={{ position: "absolute", left: p(x, scale), top: p(-1, scale), width: p(keyW * 0.44 + ext * 0.22, scale), height: p(keyRoot.height * 0.5, scale), backgroundColor: "#1f1f22" }} />;
          })}
        </View>

        {zones.map((z, i) => {
          const relX = z.x - object.x;
          const relY = z.y - object.y;
          const zoneHeight = z.height ?? 10;
          return (
            <View key={`zone-${i}`} style={{ position: "absolute", left: p(relX, scale), top: p(relY, scale), width: p(z.width, scale), height: p(zoneHeight, scale) }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: p(2, scale), backgroundColor: "rgba(255,247,220,0.55)" }} />
              <View style={{ position: "absolute", left: 0, top: p(2, scale), width: "100%", height: p(Math.max(1, zoneHeight - 2), scale), backgroundColor: "rgba(236,228,210,0.20)" }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: p(0, scale), top: p(0, scale), width: p(w, scale), height: p(h * 0.15, scale), backgroundColor: "rgba(0,0,0,0.25)" }} />
        <View style={{ position: "absolute", left: p(0, scale), top: p(h * 0.82, scale), width: p(w, scale), height: p(h * 0.20, scale), backgroundColor: "rgba(0,0,0,0.22)" }} />
      </View>
    </SpriteBox>
  );
}

function transparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} />
    </SpriteBox>
  );
}

function singleKeyDepress(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const beat = (context.now % 900) / 900;
  const dip = beat < 0.5 ? beat * 2 : (1 - beat) * 2;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: p(dip * 3, scale), width: p(effect.width, scale), height: p(effect.height, scale), backgroundColor: "rgba(245,239,228,0.45)", borderWidth: p(1, scale), borderColor: "rgba(150,145,136,0.7)" }} />
    </EffectBox>
  );
}

function whiteKeyStretch(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "piano_touched") / 3600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: p(effect.height * 0.35, scale), width: p(effect.width * (0.2 + 0.8 * t), scale), height: p(effect.height * 0.3, scale), backgroundColor: "rgba(244,239,226,0.65)" }} />
    </EffectBox>
  );
}

function chalkCrawl(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "blackboard_observed") / 3200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: p(effect.width * 0.08, scale), top: p(effect.height * (0.70 - 0.45 * t), scale), width: p(effect.width * (0.22 + 0.68 * t), scale), height: p(2, scale), backgroundColor: "rgba(241,238,232,0.8)" }} />
      <View style={{ position: "absolute", left: p(effect.width * (0.75 * t), scale), top: p(effect.height * (0.52 - 0.2 * t), scale), width: p(5, scale), height: p(5, scale), borderRadius: p(3, scale), backgroundColor: "#f1eee7" }} />
    </EffectBox>
  );
}

function playgroundRise(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "key_stair_climbed") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: p(effect.height * (0.72 - 0.34 * t), scale), width: p(effect.width, scale), height: p(effect.height * 0.34, scale), backgroundColor: "rgba(56,62,74,0.6)" }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-aligned-extension-v1",
  gameId: "music-classroom-stair-keys-v62-aligned-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触碰琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("climb") || object.sprite === "key_stair_climb_hotspot") return "爬白键阶";
    if (object.id.includes("window") || object.sprite === "window_watch_hotspot") return "看向窗外";
    return undefined;
  },
  objectSprites: {
    music_room_key_stair_system: (context) => roomSprite(context),
    piano_touch_hotspot: (context) => transparentHotspot(context),
    blackboard_observe_hotspot: (context) => transparentHotspot(context),
    key_stair_climb_hotspot: (context) => transparentHotspot(context),
    window_watch_hotspot: (context) => transparentHotspot(context),
  },
  effectTypes: {
    single_key_depress_loop: (context) => singleKeyDepress(context),
    white_key_stretch_effect: (context) => whiteKeyStretch(context),
    chalk_staff_crawl_effect: (context) => chalkCrawl(context),
    playground_stage_rise_effect: (context) => playgroundRise(context),
  },
};
