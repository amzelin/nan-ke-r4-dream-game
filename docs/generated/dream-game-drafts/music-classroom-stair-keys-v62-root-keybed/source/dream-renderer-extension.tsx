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

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return typeof flagsOf(context)[flag] === "number";
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function roomRenderer(context: DreamObjectRenderContext) {
  const { object, scale, level } = context;
  const w = object.width;
  const h = object.height;

  const touched = hasFlag(context, "piano_touched");
  const climbed = hasFlag(context, "key_stair_climbed");
  const observed = hasFlag(context, "blackboard_observed");

  const touchT = touched ? clamp01(flagAge(context, "piano_touched") / 5000) : 0;
  const boardT = observed ? clamp01(flagAge(context, "blackboard_observed") / 4200) : 0;
  const riseT = climbed ? clamp01(flagAge(context, "key_stair_climbed") / 5200) : 0;

  const zones = level.walkableZones ?? [];
  const rootZone = zones[0];

  const wallTop = Math.round(h * 0.12);
  const floorTop = Math.round(h * 0.63);
  const pianoRect = {
    x: Math.round(w * 0.1),
    y: Math.round(h * 0.43),
    width: Math.round(w * 0.35),
    height: Math.round(h * 0.3),
  };

  const keybedRoot = rootZone
    ? {
        x: rootZone.x - object.x,
        y: rootZone.y - object.y,
        width: rootZone.width,
        height: rootZone.height ?? Math.max(8, Math.round(h * 0.03)),
      }
    : {
        x: pianoRect.x + Math.round(pianoRect.width * 0.12),
        y: pianoRect.y + Math.round(pianoRect.height * 0.5),
        width: Math.round(pianoRect.width * 0.72),
        height: Math.max(8, Math.round(h * 0.03)),
      };

  const windowRect = {
    x: Math.round(w * 0.69),
    y: Math.round(h * 0.18),
    width: Math.round(w * 0.23),
    height: Math.round(h * 0.29),
  };

  const blackboardRect = {
    x: Math.round(w * 0.49),
    y: Math.round(h * 0.2),
    width: Math.round(w * 0.3),
    height: Math.round(h * 0.21),
  };

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: h * scale, overflow: "hidden", backgroundColor: "#0b0d13" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: floorTop * scale, backgroundColor: "#1b1f2a" }} />
        <View style={{ position: "absolute", left: 0, top: floorTop * scale, width: w * scale, height: (h - floorTop) * scale, backgroundColor: "#3b2d24" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={`floor-line-${i}`}
            style={{
              position: "absolute",
              left: (i * (w / 18)) * scale,
              top: floorTop * scale,
              width: Math.max(1, Math.round(scale)) ,
              height: (h - floorTop) * scale,
              backgroundColor: i % 2 === 0 ? "#4b392d" : "#33271f",
              opacity: 0.75,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: blackboardRect.x * scale, top: blackboardRect.y * scale, width: blackboardRect.width * scale, height: blackboardRect.height * scale, backgroundColor: "#142b1a", borderWidth: 3 * scale, borderColor: "#5f4a33" }} />
        <View style={{ position: "absolute", left: blackboardRect.x * scale, top: (blackboardRect.y + blackboardRect.height) * scale, width: blackboardRect.width * scale, height: 7 * scale, backgroundColor: "#7f6a50" }} />

        {Array.from({ length: 8 }).map((_, i) => {
          const drift = boardT * (i * 9 + 12);
          const nx = blackboardRect.x + 12 + i * 24 + drift;
          const ny = blackboardRect.y + 18 + (i % 3) * 10 + Math.sin((context.now / 240) + i) * 2;
          return (
            <View key={`note-${i}`} style={{ position: "absolute", left: nx * scale, top: ny * scale, width: 5 * scale, height: 5 * scale, backgroundColor: "#d9dfd4", borderRadius: 3 * scale, opacity: 0.9 }} />
          );
        })}
        {Array.from({ length: 5 }).map((_, i) => (
          <View
            key={`staff-${i}`}
            style={{
              position: "absolute",
              left: (blackboardRect.x + 8 + boardT * 40) * scale,
              top: (blackboardRect.y + 28 + i * 8) * scale,
              width: (blackboardRect.width - 24 + boardT * 85) * scale,
              height: Math.max(1, Math.round(scale)),
              backgroundColor: "#d3d7cb",
              opacity: 0.65 + boardT * 0.25,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.width * scale, height: pianoRect.height * scale, backgroundColor: "#302820" }} />
        <View style={{ position: "absolute", left: (pianoRect.x + 5) * scale, top: (pianoRect.y + 5) * scale, width: (pianoRect.width - 10) * scale, height: 9 * scale, backgroundColor: "#4a3b2e", opacity: 0.8 }} />
        <View style={{ position: "absolute", left: (pianoRect.x + 8) * scale, top: (pianoRect.y + pianoRect.height - 7) * scale, width: (pianoRect.width - 16) * scale, height: 7 * scale, backgroundColor: "#251d18" }} />

        <View style={{ position: "absolute", left: keybedRoot.x * scale, top: keybedRoot.y * scale, width: keybedRoot.width * scale, height: keybedRoot.height * scale, backgroundColor: "#d8d5c7" }} />

        {Array.from({ length: 10 }).map((_, i) => {
          const kx = keybedRoot.x + i * (keybedRoot.width / 10);
          const pulse = 0.5 + 0.5 * Math.sin(context.now / 200 + i * 1.1);
          const frontGrow = touched ? touchT * (i + 1) * 9 : pulse * 2;
          return (
            <View
              key={`white-key-${i}`}
              style={{
                position: "absolute",
                left: (kx + 1) * scale,
                top: (keybedRoot.y - frontGrow + i * -touchT * 1.2) * scale,
                width: (keybedRoot.width / 10 - 2) * scale,
                height: (keybedRoot.height + frontGrow) * scale,
                backgroundColor: "#efede1",
                borderWidth: 1 * scale,
                borderColor: "#bdb8a4",
              }}
            />
          );
        })}

        {Array.from({ length: 7 }).map((_, i) => (
          <View
            key={`black-key-${i}`}
            style={{
              position: "absolute",
              left: (keybedRoot.x + 11 + i * (keybedRoot.width / 7) + (i > 2 ? 3 : 0)) * scale,
              top: (keybedRoot.y - 9 - touchT * 6 - i * touchT) * scale,
              width: 8 * scale,
              height: 13 * scale,
              backgroundColor: "#13151a",
              opacity: 0.95,
            }}
          />
        ))}

        {zones.map((z, idx) => {
          const localX = z.x - object.x;
          const localY = z.y - object.y;
          const zoneHeight = z.height ?? 10;
          return (
            <View
              key={`zone-${idx}`}
              style={{
                position: "absolute",
                left: localX * scale,
                top: localY * scale,
                width: z.width * scale,
                height: zoneHeight * scale,
                backgroundColor: touched ? "#f3f0df" : "#cdc7b2",
                borderTopWidth: 1 * scale,
                borderTopColor: "#fff8df",
                borderBottomWidth: 1 * scale,
                borderBottomColor: "#9d957e",
                opacity: touched ? 0.95 : 0.75,
              }}
            />
          );
        })}

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.width * scale, height: windowRect.height * scale, backgroundColor: "#05070b", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: (windowRect.height * (0.66 - riseT * 0.36)) * scale, width: windowRect.width * scale, height: (windowRect.height * 0.5) * scale, backgroundColor: "#1a2030" }} />
          <View style={{ position: "absolute", left: 0, top: (windowRect.height * (0.74 - riseT * 0.4)) * scale, width: windowRect.width * scale, height: 3 * scale, backgroundColor: "#7f8ba2" }} />
          <View style={{ position: "absolute", left: (windowRect.width * 0.15) * scale, top: (windowRect.height * (0.76 - riseT * 0.39)) * scale, width: (windowRect.width * 0.7) * scale, height: (windowRect.height * 0.16) * scale, backgroundColor: "#333c52", opacity: 0.9 }} />
        </View>

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.width * scale, height: windowRect.height * scale, borderWidth: 5 * scale, borderColor: "#5f6670", backgroundColor: "transparent" }} />
        <View style={{ position: "absolute", left: (windowRect.x + windowRect.width * 0.5 - 2) * scale, top: windowRect.y * scale, width: 4 * scale, height: windowRect.height * scale, backgroundColor: "#5f6670" }} />
        <View style={{ position: "absolute", left: windowRect.x * scale, top: (windowRect.y + windowRect.height * 0.5 - 2) * scale, width: windowRect.width * scale, height: 4 * scale, backgroundColor: "#5f6670" }} />

        <View style={{ position: "absolute", left: (w * 0.8) * scale, top: (h * 0.5) * scale, width: 16 * scale, height: 42 * scale, backgroundColor: "#4a4036" }} />
        <View style={{ position: "absolute", left: (w * 0.84) * scale, top: (h * 0.47) * scale, width: 16 * scale, height: 45 * scale, backgroundColor: "#3d342c" }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: 14 * scale, backgroundColor: "#05060b", opacity: 0.9 }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: 16 * scale, height: h * scale, backgroundColor: "#05060b", opacity: 0.75 }} />
      </View>
    </SpriteBox>
  );
}

function hotspotRenderer(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function oneKeyPressEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const t = (context.now / 220) % 1;
  const idx = Math.floor((context.now / 180) % 8);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`pulse-${i}`}
            style={{
              position: "absolute",
              left: (i * (effect.width / 8)) * scale,
              top: ((i === idx ? 2 : 6) + Math.sin(t * 6.28 + i) * 1.2) * scale,
              width: (effect.width / 8 - 2) * scale,
              height: (i === idx ? 11 : 7) * scale,
              backgroundColor: i === idx ? "#f8f3d8" : "#d8d3c4",
              opacity: i === idx ? 0.95 : 0.45,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

function keyStretchEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "piano_touched") / 5000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const step = (i + 1) / 9;
          const len = p * step * effect.height * 0.9;
          return (
            <View
              key={`stretch-${i}`}
              style={{
                position: "absolute",
                left: (i * (effect.width / 9) + 1) * scale,
                top: (effect.height - len) * scale,
                width: (effect.width / 9 - 2) * scale,
                height: len * scale,
                backgroundColor: "#ece8d8",
                borderWidth: 1 * scale,
                borderColor: "#bbb39a",
                opacity: 0.6,
              }}
            />
          );
        })}
      </View>
    </EffectBox>
  );
}

function chalkCrawlEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "blackboard_observed") / 4200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View
            key={`line-${i}`}
            style={{
              position: "absolute",
              left: (4 + p * (effect.width * 0.3)) * scale,
              top: (8 + i * 9) * scale,
              width: (effect.width * (0.25 + p * 0.7)) * scale,
              height: Math.max(1, Math.round(scale)),
              backgroundColor: "#d9ddd0",
              opacity: 0.5 + p * 0.4,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

function stageRiseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "key_stair_climbed") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: (effect.height * (0.72 - p * 0.42)) * scale, width: effect.width * scale, height: (effect.height * 0.5) * scale, backgroundColor: "#252f45", opacity: 0.7 }} />
        <View style={{ position: "absolute", left: 0, top: (effect.height * (0.8 - p * 0.47)) * scale, width: effect.width * scale, height: 3 * scale, backgroundColor: "#95a1b8", opacity: 0.8 }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-root-keybed-extension-v1",
  gameId: "music-classroom-stair-keys-v62-root-keybed-v2",
  needsContinuousClock: true,
  objectSprites: {
    music_room_keybed_system: roomRenderer,
    piano_touch_hotspot: hotspotRenderer,
    blackboard_observe_hotspot: hotspotRenderer,
    window_top_hotspot: hotspotRenderer,
  },
  effectTypes: {
    one_key_at_time_press: oneKeyPressEffect,
    key_stretch_time_growth: keyStretchEffect,
    chalk_staff_crawl: chalkCrawlEffect,
    playground_stage_rise: stageRiseEffect,
  },
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触碰琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "观察黑板";
    if (object.id.includes("window") || object.sprite === "window_top_hotspot") return "望向窗外";
    return undefined;
  },
};
