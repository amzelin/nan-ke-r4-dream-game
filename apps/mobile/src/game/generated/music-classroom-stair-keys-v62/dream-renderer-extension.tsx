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

type FlagMap = Record<string, number>;

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): FlagMap {
  return ((context as unknown as { activeFlags?: FlagMap }).activeFlags ?? {}) as FlagMap;
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function rhythmPhase(now: number): number {
  return (now % 1800) / 1800;
}

function transparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function MusicClassroomSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const pianoTouchedAge = flagAge(context, "piano_touched");
  const climbedAge = flagAge(context, "key_stair_climbed");
  const boardObservedAge = flagAge(context, "blackboard_observed");
  const windowObservedAge = flagAge(context, "window_observed");

  const keyExtendT = Math.max(0, Math.min(1, pianoTouchedAge / 7600));
  const chalkT = Math.max(0, Math.min(1, pianoTouchedAge / 6200));
  const climbT = Math.max(0, Math.min(1, climbedAge / 6800));
  const selfPlay = rhythmPhase(context.now);

  const worldToLocalX = (worldX: number) => (worldX - object.x) * scale;
  const worldToLocalY = (worldY: number) => (worldY - object.y) * scale;

  const floorTop = worldToLocalY(context.level.groundY);
  const backWallTop = h * 0.12;
  const backWallHeight = floorTop - backWallTop;

  const windowRect = {
    x: worldToLocalX(950),
    y: worldToLocalY(122),
    width: 350 * scale,
    height: 205 * scale,
  };

  const blackboardRect = {
    x: worldToLocalX(720),
    y: worldToLocalY(160),
    width: 270 * scale,
    height: 115 * scale,
  };

  const pianoRect = {
    x: worldToLocalX(420),
    y: worldToLocalY(258),
    width: 275 * scale,
    height: 160 * scale,
  };

  const keyboardRect = {
    x: worldToLocalX(468),
    y: worldToLocalY(348),
    width: 196 * scale,
    height: 34 * scale,
  };

  const stairZones = (context.level.walkableZones ?? [])
    .filter((zone) => zone.id.includes("key-stair-step"))
    .sort((first, second) => first.x - second.x);

  const playLiftBase = windowObservedAge > 0 ? 0.18 : 0;
  const playgroundLift = Math.max(playLiftBase, climbT * 0.46);

  const chalkBoost = boardObservedAge > 0 ? 0.16 : 0;
  const chalkActive = Math.min(1, Math.max(chalkT, chalkBoost));

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: "#0f1118", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: backWallTop, backgroundColor: "#0a0c12" }} />
        <View style={{ position: "absolute", left: 0, top: backWallTop, width: w, height: backWallHeight, backgroundColor: "#1c202a" }} />

        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={`wall-band-${i}`}
            style={{
              position: "absolute",
              left: 0,
              top: backWallTop + (i * backWallHeight) / 14,
              width: w,
              height: Math.max(1, h * 0.003),
              backgroundColor: i % 2 === 0 ? "#202633" : "#181d27",
              opacity: 0.52,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: 0, top: floorTop, width: w, height: h - floorTop, backgroundColor: "#3a2d22" }} />
        {Array.from({ length: 16 }).map((_, i) => (
          <View
            key={`plank-${i}`}
            style={{
              position: "absolute",
              left: 0,
              top: floorTop + ((h - floorTop) * i) / 16,
              width: w,
              height: Math.max(1, h * 0.0045),
              backgroundColor: i % 2 === 0 ? "#4a3829" : "#332519",
              opacity: 0.75,
            }}
          />
        ))}
        {Array.from({ length: 22 }).map((_, i) => (
          <View
            key={`floor-persp-${i}`}
            style={{
              position: "absolute",
              left: (w * i) / 22,
              top: floorTop,
              width: Math.max(1, w * 0.0018),
              height: h - floorTop,
              backgroundColor: "#2b2017",
              opacity: 0.35,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: blackboardRect.x, top: blackboardRect.y, width: blackboardRect.width, height: blackboardRect.height, backgroundColor: "#1f352a", borderWidth: Math.max(1, 2 * scale), borderColor: "#694f2f" }} />
        <View style={{ position: "absolute", left: blackboardRect.x + blackboardRect.width * 0.03, top: blackboardRect.y + blackboardRect.height * 0.86, width: blackboardRect.width * 0.94, height: blackboardRect.height * 0.09, backgroundColor: "#6f5940" }} />

        {Array.from({ length: 5 }).map((_, line) => {
          const y = blackboardRect.y + blackboardRect.height * (0.24 + line * 0.10);
          const startX = blackboardRect.x + blackboardRect.width * (0.18 + line * 0.04 * chalkActive);
          const len = blackboardRect.width * (0.45 + 0.35 * chalkActive);
          return <View key={`staff-${line}`} style={{ position: "absolute", left: startX, top: y, width: len, height: Math.max(1, h * 0.0036), backgroundColor: "#d7d4c8", opacity: 0.45 + 0.45 * chalkActive }} />;
        })}

        {Array.from({ length: 8 }).map((_, i) => {
          const t = chalkActive;
          const nx = blackboardRect.x + blackboardRect.width * (0.08 + (0.78 * (i + t * 2)) / 9);
          const ny = blackboardRect.y + blackboardRect.height * (0.68 - (0.34 * Math.min(1, (i + 1) / 8 + t * 0.65)));
          return <View key={`note-${i}`} style={{ position: "absolute", left: nx, top: ny, width: blackboardRect.width * 0.03, height: blackboardRect.height * 0.06, backgroundColor: "#ece8dc", opacity: 0.3 + 0.65 * t }} />;
        })}
        <View
          style={{
            position: "absolute",
            left: blackboardRect.x + blackboardRect.width * (0.80 - chalkActive * 0.02),
            top: blackboardRect.y + blackboardRect.height * (0.40 - chalkActive * 0.10),
            width: blackboardRect.width * (0.12 + 0.20 * chalkActive),
            height: Math.max(1, h * 0.005),
            backgroundColor: "#e6e3d7",
            transform: [{ rotate: "-18deg" }],
            opacity: 0.25 + 0.7 * chalkActive,
          }}
        />

        <View style={{ position: "absolute", left: pianoRect.x, top: pianoRect.y, width: pianoRect.width, height: pianoRect.height, backgroundColor: "#2c2421", borderWidth: Math.max(1, 2 * scale), borderColor: "#1a1412" }} />
        <View style={{ position: "absolute", left: pianoRect.x + pianoRect.width * 0.05, top: pianoRect.y + pianoRect.height * 0.09, width: pianoRect.width * 0.9, height: pianoRect.height * 0.17, backgroundColor: "#3d312b" }} />
        <View style={{ position: "absolute", left: pianoRect.x + pianoRect.width * 0.03, top: pianoRect.y + pianoRect.height * 0.70, width: pianoRect.width * 0.94, height: pianoRect.height * 0.24, backgroundColor: "#261f1d" }} />

        <View style={{ position: "absolute", left: keyboardRect.x, top: keyboardRect.y, width: keyboardRect.width, height: keyboardRect.height, backgroundColor: "#d9d4cb" }} />
        {Array.from({ length: 14 }).map((_, i) => {
          const keyW = keyboardRect.width / 14;
          const cycle = Math.floor(selfPlay * 14);
          const press = i === cycle ? 1 : 0;
          return (
            <View
              key={`key-${i}`}
              style={{
                position: "absolute",
                left: keyboardRect.x + i * keyW + keyW * 0.04,
                top: keyboardRect.y + keyboardRect.height * (0.02 + press * 0.12),
                width: keyW * 0.9,
                height: keyboardRect.height * (0.95 - press * 0.08),
                backgroundColor: press ? "#c8c2b7" : "#f4f2ee",
                borderWidth: Math.max(1, scale),
                borderColor: "#b8b3a8",
              }}
            />
          );
        })}
        {Array.from({ length: 10 }).map((_, i) => {
          const keyW = keyboardRect.width / 14;
          const bx = keyboardRect.x + (i + 0.6 + Math.floor(i / 2) * 0.3) * keyW;
          return <View key={`black-key-${i}`} style={{ position: "absolute", left: bx, top: keyboardRect.y, width: keyW * 0.46, height: keyboardRect.height * 0.58, backgroundColor: "#1b1b1d" }} />;
        })}

        {pianoTouchedAge > 0 ? (
          <View
            style={{
              position: "absolute",
              left: keyboardRect.x + keyboardRect.width * 0.34,
              top: keyboardRect.y + keyboardRect.height * 0.72,
              width: worldToLocalX(585) - (keyboardRect.x + keyboardRect.width * 0.34),
              height: Math.max(2, 6 * scale),
              backgroundColor: "#f2eee6",
              opacity: 0.72,
              transform: [{ rotate: "18deg" }],
            }}
          />
        ) : null}

        {pianoTouchedAge > 0 ? stairZones.map((zone, i) => {
          const stepT = stairZones.length <= 1 ? 1 : i / (stairZones.length - 1);
          const lit = stepT <= keyExtendT;
          const sx = worldToLocalX(zone.x);
          const sy = worldToLocalY(zone.y);
          const sw = zone.width * scale;
          const sh = 20 * scale;
          const lift = lit ? 0 : 5 * scale;
          return (
            <View key={`stair-${i}`}>
              <View style={{ position: "absolute", left: sx - 3 * scale, top: sy + 15 * scale, width: sw + 14 * scale, height: 7 * scale, backgroundColor: "#0b0b0d", opacity: 0.26 }} />
              <View style={{ position: "absolute", left: sx, top: sy + lift, width: sw, height: sh, backgroundColor: lit ? "#f5f1e9" : "#d7d1c8", borderWidth: Math.max(1, scale), borderColor: lit ? "#c8c1b7" : "#9f988e", opacity: lit ? 1 : 0.62 }} />
              <View style={{ position: "absolute", left: sx, top: sy + lift + sh * 0.72, width: sw, height: sh * 0.28, backgroundColor: lit ? "#d8d0c4" : "#aaa299", opacity: lit ? 1 : 0.58 }} />
              <View style={{ position: "absolute", left: sx + sw * 0.08, top: sy + lift + sh * 0.18, width: sw * 0.5, height: Math.max(1, 2 * scale), backgroundColor: "#fffaf0", opacity: lit ? 0.5 : 0.2 }} />
              {i % 3 === 1 ? <View style={{ position: "absolute", left: sx + sw * 0.62, top: sy + lift - sh * 0.38, width: sw * 0.28, height: sh * 0.45, backgroundColor: "#17181a", opacity: lit ? 1 : 0.5 }} /> : null}
            </View>
          );
        }) : null}

        <View style={{ position: "absolute", left: windowRect.x, top: windowRect.y, width: windowRect.width, height: windowRect.height, backgroundColor: "#090d14", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: windowRect.width, height: windowRect.height, backgroundColor: "#0b1120" }} />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: windowRect.height * (0.72 - playgroundLift),
              width: windowRect.width,
              height: windowRect.height * 0.5,
              backgroundColor: "#202735",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: windowRect.width * 0.14,
              top: windowRect.height * (0.62 - playgroundLift),
              width: windowRect.width * 0.18,
              height: windowRect.height * 0.23,
              borderWidth: Math.max(1, 2 * scale),
              borderColor: "#69758f",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: windowRect.width * 0.43,
              top: windowRect.height * (0.66 - playgroundLift),
              width: windowRect.width * 0.44,
              height: Math.max(1, h * 0.006),
              backgroundColor: "#8893aa",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: windowRect.width * 0.08,
              top: windowRect.height * (0.70 - playgroundLift),
              width: windowRect.width * 0.84,
              height: Math.max(1, h * 0.01),
              backgroundColor: "#586175",
            }}
          />
        </View>

        <View style={{ position: "absolute", left: windowRect.x, top: windowRect.y, width: windowRect.width, height: windowRect.height, borderWidth: Math.max(1, 4 * scale), borderColor: "#4e4539", pointerEvents: "none" }} />
        <View style={{ position: "absolute", left: windowRect.x + windowRect.width * 0.48, top: windowRect.y, width: Math.max(1, 3 * scale), height: windowRect.height, backgroundColor: "#5a4f42" }} />
        <View style={{ position: "absolute", left: windowRect.x, top: windowRect.y + windowRect.height * 0.48, width: windowRect.width, height: Math.max(1, 3 * scale), backgroundColor: "#5a4f42" }} />

        <View
          style={{
            position: "absolute",
            left: windowRect.x + windowRect.width * 0.12,
            top: windowRect.y + windowRect.height * 0.14,
            width: windowRect.width * 0.66,
            height: windowRect.height * 0.06,
            backgroundColor: "#d9e7ff",
            opacity: 0.14 + 0.16 * (windowObservedAge > 0 ? 1 : 0),
            transform: [{ rotate: "-22deg" }],
          }}
        />
        {pianoTouchedAge > 0 ? (
          <View
            style={{
              position: "absolute",
              left: worldToLocalX(650),
              top: worldToLocalY(392),
              width: 500 * keyExtendT * scale,
              height: h * 0.02,
              backgroundColor: "#b8c8e2",
              opacity: 0.08 + 0.22 * keyExtendT,
              transform: [{ rotate: "-12deg" }],
            }}
          />
        ) : null}

        {Array.from({ length: 4 }).map((_, stack) => {
          const cx = blackboardRect.x + blackboardRect.width + w * 0.035 + stack * w * 0.023;
          const ch = h * (0.08 + stack * 0.017);
          return <View key={`chair-${stack}`} style={{ position: "absolute", left: cx, top: floorTop - ch, width: w * 0.028, height: ch, borderWidth: Math.max(1, 2 * scale), borderColor: "#6b5f53", backgroundColor: "#7d7163" }} />;
        })}

        <View style={{ position: "absolute", left: 0, top: h * 0.90, width: w, height: h * 0.10, backgroundColor: "#0f0b0a", opacity: 0.45 }} />
      </View>
    </SpriteBox>
  );
}

function SingleKeyPressRhythmEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = rhythmPhase(context.now);
  const idx = Math.floor(p * 8);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: 0.45 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`rhythm-${i}`}
            style={{
              position: "absolute",
              left: (w * i) / 8 + w * 0.03,
              top: h * (i === idx ? 0.18 : 0.26),
              width: w * 0.07,
              height: h * (i === idx ? 0.30 : 0.18),
              backgroundColor: i === idx ? "#ddd6cb" : "#6d665d",
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

function KeyStairExtensionEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: 0 }} />
    </EffectBox>
  );
}

function ChalkStaffCrawlEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = Math.max(0, Math.min(1, flagAge(context, "piano_touched") / 6200));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: 0.7 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`line-${i}`} style={{ position: "absolute", left: w * (0.12 + i * 0.02 * t), top: h * (0.24 + i * 0.09), width: w * (0.35 + 0.48 * t), height: Math.max(1, h * 0.018), backgroundColor: "#ddd8ca" }} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`note-c-${i}`} style={{ position: "absolute", left: w * (0.08 + i * 0.12 + 0.08 * t), top: h * (0.72 - i * 0.08 - 0.22 * t), width: w * 0.05, height: h * 0.08, backgroundColor: "#ece7da", opacity: 0.3 + 0.6 * t }} />
        ))}
      </View>
    </EffectBox>
  );
}

function PlaygroundStageRiseEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = Math.max(0, Math.min(1, flagAge(context, "key_stair_climbed") / 6800));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: h * (0.78 - 0.52 * t), width: w, height: h * 0.42, backgroundColor: "#2c3344" }} />
        <View style={{ position: "absolute", left: w * 0.18, top: h * (0.72 - 0.5 * t), width: w * 0.16, height: h * 0.2, borderWidth: Math.max(1, 2 * scale), borderColor: "#7f8aa3" }} />
        <View style={{ position: "absolute", left: w * 0.45, top: h * (0.76 - 0.5 * t), width: w * 0.44, height: Math.max(1, h * 0.03), backgroundColor: "#9ba7c1" }} />
      </View>
    </EffectBox>
  );
}

function FloorLeftBehindParallaxEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = Math.max(0, Math.min(1, flagAge(context, "key_stair_climbed") / 5200));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: 0.65 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const y = h * (0.52 + i * 0.045 + t * 0.2);
          return <View key={`par-${i}`} style={{ position: "absolute", left: 0, top: y, width: w, height: Math.max(1, h * 0.01), backgroundColor: i % 2 === 0 ? "#4a392a" : "#2e2118" }} />;
        })}
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-extension-v1",
  gameId: "music-classroom-stair-keys-v62-v2",
  needsContinuousClock: true,
  objectSprites: {
    music_classroom_window_piano_system: (context) => <MusicClassroomSystemSprite {...context} />,
    piano_touch_hotspot: (context) => transparentHotspot(context),
    blackboard_observe_hotspot: (context) => transparentHotspot(context),
    window_observe_hotspot: (context) => transparentHotspot(context),
    key_stair_climb_hotspot: (context) => transparentHotspot(context),
  },
  effectTypes: {
    single_key_press_rhythm: (context) => <SingleKeyPressRhythmEffect {...context} />,
    key_stair_extension: (context) => <KeyStairExtensionEffect {...context} />,
    chalk_staff_crawl: (context) => <ChalkStaffCrawlEffect {...context} />,
    playground_stage_rise: (context) => <PlaygroundStageRiseEffect {...context} />,
    floor_left_behind_parallax: (context) => <FloorLeftBehindParallaxEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸钢琴";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("window") || object.sprite === "window_observe_hotspot") return "看窗外";
    if (object.id.includes("stair") || object.sprite === "key_stair_climb_hotspot") return "爬上琴键";
    return undefined;
  },
};
