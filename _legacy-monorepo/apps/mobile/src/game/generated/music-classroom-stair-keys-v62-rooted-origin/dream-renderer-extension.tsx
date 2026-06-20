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

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): Set<string> {
  const activeFlags = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  return new Set(Object.keys(activeFlags));
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const activeFlags = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  const startedAt = activeFlags[flag];
  if (startedAt == null) return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function roomSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale, level } = context;
  const w = object.width;
  const h = object.height;
  const px = (n: number) => n * scale;

  const tPiano = clamp01(flagAge(context, "piano_touched") / 3200);
  const tClimbed = clamp01(flagAge(context, "key_stair_climbed") / 3600);
  const tBoard = clamp01(flagAge(context, "blackboard_observed") / 1800);

  const f = flagsOf(context);
  const touched = f.has("piano_touched");
  const climbed = f.has("key_stair_climbed");

  const wallY = 0;
  const wallH = h * 0.58;
  const floorY = wallH;
  const floorH = h - floorY;

  const piano = {
    x: w * 0.07,
    y: h * 0.38,
    width: w * 0.43,
    height: h * 0.50,
  };
  const keyboardRoot = {
    x: piano.x + piano.width * 0.16,
    y: piano.y + piano.height * 0.56,
    width: piano.width * 0.74,
    height: piano.height * 0.10,
  };

  const windows = [0, 1, 2].map((i) => ({
    x: w * (0.52 + i * 0.14),
    y: h * 0.16,
    width: w * 0.11,
    height: h * 0.26,
  }));

  const zones = level.walkableZones ?? [];
  const rootZone = zones[0];

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w), height: px(h), overflow: "hidden", backgroundColor: "#111217" }}>
        <View style={{ position: "absolute", left: 0, top: px(wallY), width: px(w), height: px(wallH), backgroundColor: "#1b1d24" }} />
        <View style={{ position: "absolute", left: 0, top: px(floorY), width: px(w), height: px(floorH), backgroundColor: "#2a1f1a" }} />

        {Array.from({ length: 14 }).map((_, i) => {
          const yy = floorY + (i / 14) * floorH;
          return <View key={`floor-${i}`} style={{ position: "absolute", left: px(w * 0.02), top: px(yy), width: px(w * 0.96), height: px(1), backgroundColor: i % 2 ? "#3b2c24" : "#34271f" }} />;
        })}

        <View style={{ position: "absolute", left: px(w * 0.52), top: px(h * 0.27), width: px(w * 0.2), height: px(h * 0.20), backgroundColor: "#233026", borderWidth: px(2), borderColor: "#685f4d" }} />

        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`board-line-${i}`} style={{ position: "absolute", left: px(w * 0.535), top: px(h * (0.30 + i * 0.028)), width: px(w * 0.17), height: px(1), backgroundColor: "#39453c" }} />
        ))}

        {Array.from({ length: 3 }).map((_, stack) => {
          const sx = w * (0.73 + stack * 0.05);
          const sy = h * (0.50 - stack * 0.035);
          return (
            <View key={`chair-${stack}`} style={{ position: "absolute", left: px(sx), top: px(sy), width: px(w * 0.07), height: px(h * 0.16) }}>
              <View style={{ position: "absolute", left: 0, top: px(h * 0.07), width: px(w * 0.07), height: px(h * 0.04), backgroundColor: "#5a493d" }} />
              <View style={{ position: "absolute", left: px(w * 0.01), top: px(h * 0.01), width: px(w * 0.05), height: px(h * 0.08), backgroundColor: "#4d3d33" }} />
              <View style={{ position: "absolute", left: px(w * 0.01), top: px(h * 0.11), width: px(2), height: px(h * 0.05), backgroundColor: "#3f3129" }} />
              <View style={{ position: "absolute", left: px(w * 0.06), top: px(h * 0.11), width: px(2), height: px(h * 0.05), backgroundColor: "#3f3129" }} />
            </View>
          );
        })}

        {windows.map((win, i) => {
          const rise = (climbed ? tClimbed : 0) * h * 0.12;
          const outsideBase = win.y + win.height * 0.72;
          return (
            <View key={`window-${i}`} style={{ position: "absolute", left: px(win.x), top: px(win.y), width: px(win.width), height: px(win.height), borderWidth: px(3), borderColor: "#5f5b62", overflow: "hidden", backgroundColor: "#0d1018" }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: px(win.width), height: px(win.height), backgroundColor: "#111722" }} />
              <View style={{ position: "absolute", left: 0, top: px(outsideBase - rise), width: px(win.width), height: px(win.height), backgroundColor: "#27313f" }} />
              <View style={{ position: "absolute", left: 0, top: px(outsideBase - rise - h * 0.01), width: px(win.width), height: px(2), backgroundColor: "#a1a7b3" }} />
              <View style={{ position: "absolute", left: 0, top: px(outsideBase - rise + h * 0.04), width: px(win.width), height: px(1), backgroundColor: "#657080" }} />
              <View style={{ position: "absolute", left: px(win.width * 0.47), top: 0, width: px(2), height: px(win.height), backgroundColor: "#5f5b62" }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: px(piano.x), top: px(piano.y), width: px(piano.width), height: px(piano.height) }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: px(piano.width), height: px(piano.height), backgroundColor: "#2b241e" }} />
          <View style={{ position: "absolute", left: px(piano.width * 0.03), top: px(piano.height * 0.03), width: px(piano.width * 0.94), height: px(piano.height * 0.2), backgroundColor: "#3a3029" }} />
          <View style={{ position: "absolute", left: px(piano.width * 0.08), top: px(piano.height * 0.13), width: px(piano.width * 0.84), height: px(piano.height * 0.1), borderWidth: px(1), borderColor: "#55473d" }} />
          <View style={{ position: "absolute", left: px(piano.width * 0.04), top: px(piano.height * 0.5), width: px(piano.width * 0.92), height: px(piano.height * 0.16), backgroundColor: "#1e1a17" }} />

          {Array.from({ length: 3 }).map((_, i) => (
            <View key={`pedal-${i}`} style={{ position: "absolute", left: px(piano.width * (0.35 + i * 0.12)), top: px(piano.height * 0.9), width: px(piano.width * 0.04), height: px(piano.height * 0.06), backgroundColor: "#8a7752" }} />
          ))}
        </View>

        {Array.from({ length: 18 }).map((_, i) => {
          const keyW = keyboardRoot.width / 18;
          const bounce = !touched ? ((context.now / 130 + i) % 18 < 1.2 ? h * 0.008 : 0) : 0;
          const extend = touched ? tPiano * (i / 17) * w * 0.22 : 0;
          const lift = touched ? tPiano * (i / 17) * h * 0.22 : 0;
          const xx = keyboardRoot.x + i * keyW;
          const yy = keyboardRoot.y + bounce - lift;
          return (
            <View key={`base-key-${i}`} style={{ position: "absolute", left: px(xx), top: px(yy), width: px(keyW - 1), height: px(keyboardRoot.height + extend * 0.07), backgroundColor: i % 2 ? "#f2f1ea" : "#e8e7df", borderWidth: px(0.5), borderColor: "#bfbdb3" }} />
          );
        })}

        {Array.from({ length: 12 }).map((_, i) => {
          const bw = keyboardRoot.width / 24;
          return <View key={`black-key-${i}`} style={{ position: "absolute", left: px(keyboardRoot.x + bw * (i * 1.9 + 0.8)), top: px(keyboardRoot.y - h * 0.02), width: px(bw), height: px(h * 0.045), backgroundColor: "#17181d" }} />;
        })}

        {rootZone && (
          <View style={{ position: "absolute", left: px(rootZone.x - object.x), top: px(rootZone.y - object.y), width: px(rootZone.width), height: px(rootZone.height ?? 10), borderWidth: px(1), borderColor: "#cfc9bb", backgroundColor: "#f1eee3" }} />
        )}

        {zones.map((z, i) => {
          const localX = z.x - object.x;
          const localY = z.y - object.y;
          const zoneHeight = z.height ?? 10;
          const shade = 240 - Math.min(80, i * 7);
          return (
            <View key={`zone-${i}`} style={{ position: "absolute", left: px(localX), top: px(localY), width: px(z.width), height: px(zoneHeight), backgroundColor: `rgb(${shade},${shade},${shade - 8})`, borderWidth: px(1), borderColor: "#beb8ab" }} />
          );
        })}

        {Array.from({ length: 9 }).map((_, i) => {
          const startX = w * 0.56 + i * w * 0.019;
          const progress = touched ? tPiano : tBoard;
          const y = h * (0.33 - i * 0.012 - progress * 0.06);
          const toWindow = w * 0.24 * progress;
          return (
            <View key={`note-${i}`} style={{ position: "absolute", left: px(startX + toWindow), top: px(y), width: px(3), height: px(3), backgroundColor: "#cfd8c8" }} />
          );
        })}

        {Array.from({ length: 5 }).map((_, i) => {
          const progress = touched ? tPiano : tBoard * 0.4;
          const lx = w * 0.57;
          const ly = h * (0.315 + i * 0.028 - progress * 0.03);
          const len = w * (0.12 + progress * 0.2);
          return <View key={`staff-${i}`} style={{ position: "absolute", left: px(lx), top: px(ly), width: px(len), height: px(1), backgroundColor: "#b6c2af" }} />;
        })}

        <View style={{ position: "absolute", left: px(w * 0.48), top: px(h * 0.37), width: px(w * 0.03), height: px(h * 0.52), backgroundColor: "#201a16" }} />

        <View style={{ position: "absolute", left: px(w * 0.5), top: 0, width: px(1), height: px(h), backgroundColor: "rgba(255,255,255,0.03)" }} />

        <Text style={{ position: "absolute", left: px(w * 0.02), top: px(h * 0.02), color: "rgba(230,230,230,0.25)", fontSize: px(8) }}>♪</Text>
      </View>
    </SpriteBox>
  );
}

function transparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: context.object.width * context.scale, height: context.object.height * context.scale }} />
    </SpriteBox>
  );
}

function singleKeySelfPlayEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const age = (context.now / 100) % 18;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const on = Math.abs((i * 3) - age) < 1.5;
          return <View key={`tap-${i}`} style={{ position: "absolute", left: (i / 6) * effect.width * scale, top: (on ? 0.18 : 0.25) * effect.height * scale, width: (effect.width / 10) * scale, height: (on ? 0.55 : 0.42) * effect.height * scale, backgroundColor: on ? "rgba(250,248,238,0.6)" : "rgba(210,208,198,0.35)" }} />;
        })}
      </View>
    </EffectBox>
  );
}

function keyStretchEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "piano_touched") / 3200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const p = i / 13;
          const y = (0.8 - p * 0.55 * t) * effect.height;
          const hSeg = (0.12 + t * (0.2 + p * 0.5)) * effect.height;
          return <View key={`stretch-${i}`} style={{ position: "absolute", left: (i / 14) * effect.width * scale, top: y * scale, width: (effect.width / 15) * scale, height: hSeg * scale, backgroundColor: "rgba(245,243,235,0.35)" }} />;
        })}
      </View>
    </EffectBox>
  );
}

function chalkStaffEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(Math.max(flagAge(context, "piano_touched"), flagAge(context, "blackboard_observed")) / 2600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`line-${i}`} style={{ position: "absolute", left: effect.width * 0.06 * scale, top: (effect.height * (0.24 + i * 0.12 - t * 0.08)) * scale, width: (effect.width * (0.16 + t * 0.74)) * scale, height: 1 * scale, backgroundColor: "rgba(219,228,213,0.5)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function stageRiseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = clamp01(flagAge(context, "key_stair_climbed") / 3600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: "rgba(14,18,28,0.55)" }} />
        <View style={{ position: "absolute", left: 0, top: (effect.height * (0.72 - t * 0.4)) * scale, width: effect.width * scale, height: effect.height * scale, backgroundColor: "rgba(52,63,81,0.65)" }} />
        <View style={{ position: "absolute", left: 0, top: (effect.height * (0.70 - t * 0.4)) * scale, width: effect.width * scale, height: 2 * scale, backgroundColor: "rgba(178,188,206,0.75)" }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-rooted-origin-extension-v1",
  gameId: "music-classroom-stair-keys-v62-rooted-origin-v2",
  needsContinuousClock: true,
  objectSprites: {
    music_room_key_stair_system: roomSystemSprite,
    piano_touch_hotspot: transparentHotspot,
    blackboard_observe_hotspot: transparentHotspot,
    window_end_hotspot: transparentHotspot,
  },
  effectTypes: {
    single_key_self_play: singleKeySelfPlayEffect,
    white_keys_stretch_stair: keyStretchEffect,
    chalk_notes_to_staff: chalkStaffEffect,
    playground_stage_rise: stageRiseEffect,
  },
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("window") || object.sprite === "window_end_hotspot") return "望向窗外";
    return undefined;
  },
};
