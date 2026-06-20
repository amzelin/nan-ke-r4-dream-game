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
  const raw = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  return new Set(Object.keys(raw));
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const raw = (context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {};
  const startedAt = raw[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function HotspotSprite(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function MusicRoomKeyStairSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  const s = scale;
  const hasTouch = flagsOf(context).has("piano_touched");
  const hasClimb = flagsOf(context).has("key_stair_climbed");

  const touchAge = flagAge(context, "piano_touched");
  const climbAge = flagAge(context, "key_stair_climbed");

  const touchProgress = hasTouch ? clamp01(touchAge / 3600) : 0;
  const climbProgress = hasClimb ? clamp01(climbAge / 3200) : 0;

  const selfPlayLoop = (context.now % 1600) / 1600;
  const selfPlayIndex = Math.floor(selfPlayLoop * 4) % 4;
  const selfPlayPress = 1 - Math.abs(((selfPlayLoop * 4) % 1) * 2 - 1);

  const room = { x: 0, y: 0, w, h };
  const backWall = { x: 0, y: h * 0.08, w, h: h * 0.52 };
  const floorTop = h * 0.56;
  const piano = { x: w * 0.08, y: h * 0.36, w: w * 0.28, h: h * 0.42 };
  const keyboard = { x: piano.x + piano.w * 0.08, y: piano.y + piano.h * 0.44, w: piano.w * 0.84, h: piano.h * 0.1 };
  const windows = { x: w * 0.58, y: h * 0.14, w: w * 0.34, h: h * 0.34 };
  const board = { x: w * 0.36, y: h * 0.18, w: w * 0.2, h: h * 0.2 };
  const chairs = { x: w * 0.76, y: h * 0.56, w: w * 0.16, h: h * 0.3 };

  const keyCount = 11;

  const stairTopYBase = keyboard.y + keyboard.h * 0.2;
  const stairReachX = windows.x + windows.w * 0.08;
  const dxTotal = stairReachX - (keyboard.x + keyboard.w * 0.18);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: room.x * s, top: room.y * s, width: room.w * s, height: room.h * s, overflow: "hidden", backgroundColor: "#10131a" }}>
        <View style={{ position: "absolute", left: 0, top: backWall.y * s, width: backWall.w * s, height: backWall.h * s, backgroundColor: "#1a1f2b" }} />

        {[...Array(10)].map((_, i) => (
          <View key={`wall-band-${i}`} style={{ position: "absolute", left: 0, top: (backWall.y + i * (backWall.h / 10)) * s, width: backWall.w * s, height: Math.max(1, (backWall.h / 20) * s), backgroundColor: i % 2 === 0 ? "#19202c" : "#1d2431", opacity: 0.5 }} />
        ))}

        <View style={{ position: "absolute", left: board.x * s, top: board.y * s, width: board.w * s, height: board.h * s, backgroundColor: "#263340", borderColor: "#675942", borderWidth: 2 * s }} />

        {[...Array(6)].map((_, i) => {
          const crawl = touchProgress;
          const nx = board.x + board.w * (0.12 + i * 0.12 + crawl * 0.16);
          const ny = board.y + board.h * (0.25 + (i % 3) * 0.22 - crawl * 0.08);
          return <View key={`note-${i}`} style={{ position: "absolute", left: nx * s, top: ny * s, width: 4 * s, height: 4 * s, backgroundColor: "#c8d0d8" }} />;
        })}

        {[...Array(5)].map((_, i) => {
          const lineProg = touchProgress;
          const lineW = board.w * (0.16 + lineProg * 0.74);
          return <View key={`staff-${i}`} style={{ position: "absolute", left: (board.x + board.w * 0.08) * s, top: (board.y + board.h * (0.18 + i * 0.14)) * s, width: lineW * s, height: 1.5 * s, backgroundColor: "#d7dee7", opacity: 0.65 }} />;
        })}

        <View style={{ position: "absolute", left: windows.x * s, top: windows.y * s, width: windows.w * s, height: windows.h * s, backgroundColor: "#0d121a" }}>
          <View style={{ position: "absolute", left: 0, top: (windows.h * (0.7 - 0.32 * climbProgress)) * s, width: windows.w * s, height: (windows.h * 0.34) * s, backgroundColor: "#2b3544" }} />
          <View style={{ position: "absolute", left: 0, top: (windows.h * (0.82 - 0.32 * climbProgress)) * s, width: windows.w * s, height: 2 * s, backgroundColor: "#7f8ea0", opacity: 0.7 }} />
          {[...Array(5)].map((_, i) => (
            <View key={`field-${i}`} style={{ position: "absolute", left: (windows.w * (0.05 + i * 0.18)) * s, top: (windows.h * (0.86 - 0.32 * climbProgress)) * s, width: (windows.w * 0.12) * s, height: 1.5 * s, backgroundColor: "#90a2b6", opacity: 0.45 }} />
          ))}
        </View>

        {[0, 1, 2].map((i) => {
          const paneX = windows.x + (windows.w / 3) * i;
          return <View key={`win-v-${i}`} style={{ position: "absolute", left: paneX * s, top: windows.y * s, width: 3 * s, height: windows.h * s, backgroundColor: "#3f4a5b" }} />;
        })}
        <View style={{ position: "absolute", left: windows.x * s, top: (windows.y + windows.h * 0.5) * s, width: windows.w * s, height: 3 * s, backgroundColor: "#3f4a5b" }} />
        <View style={{ position: "absolute", left: windows.x * s, top: windows.y * s, width: windows.w * s, height: windows.h * s, borderColor: "#4c5668", borderWidth: 3 * s, backgroundColor: "transparent" }} />

        <View style={{ position: "absolute", left: 0, top: floorTop * s, width: w * s, height: (h - floorTop) * s, backgroundColor: "#2c2018" }} />
        {[...Array(16)].map((_, i) => (
          <View key={`floor-seam-${i}`} style={{ position: "absolute", left: 0, top: (floorTop + i * ((h - floorTop) / 16)) * s, width: w * s, height: 1.5 * s, backgroundColor: "#3a2a20", opacity: 0.6 }} />
        ))}

        <View style={{ position: "absolute", left: piano.x * s, top: piano.y * s, width: piano.w * s, height: piano.h * s, backgroundColor: "#2d251f" }} />
        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.03) * s, top: (piano.y + piano.h * 0.03) * s, width: piano.w * 0.94 * s, height: piano.h * 0.24 * s, backgroundColor: "#3a3028" }} />
        <View style={{ position: "absolute", left: (piano.x + piano.w * 0.02) * s, top: (piano.y + piano.h * 0.82) * s, width: piano.w * 0.96 * s, height: piano.h * 0.08 * s, backgroundColor: "#201915" }} />

        <View style={{ position: "absolute", left: keyboard.x * s, top: keyboard.y * s, width: keyboard.w * s, height: keyboard.h * s, backgroundColor: "#d7d4cc" }} />

        {[...Array(keyCount)].map((_, i) => {
          const baseW = keyboard.w / keyCount;
          const keyX = keyboard.x + i * baseW + baseW * 0.05;
          const keyW = baseW * 0.88;
          const isActiveSelf = !hasTouch && i === selfPlayIndex;
          const depress = isActiveSelf ? selfPlayPress * keyboard.h * 0.24 : 0;
          const extendFactor = touchProgress > i * 0.06 ? clamp01((touchProgress - i * 0.06) / 0.55) : 0;
          const extLen = dxTotal * extendFactor;
          const keyY = stairTopYBase - i * (h * 0.009) - depress;

          return (
            <View key={`white-key-${i}`}>
              <View
                style={{
                  position: "absolute",
                  left: keyX * s,
                  top: keyY * s,
                  width: (keyW + extLen) * s,
                  height: (keyboard.h * 0.82) * s,
                  backgroundColor: "#f1efea",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: keyX * s,
                  top: (keyY + keyboard.h * 0.78) * s,
                  width: (keyW + extLen) * s,
                  height: (keyboard.h * 0.2) * s,
                  backgroundColor: "#c0bbb2",
                  opacity: 0.9,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: (keyX + keyW + extLen * 0.98) * s,
                  top: (keyY + keyboard.h * 0.1) * s,
                  width: Math.max(1, keyboard.h * 0.18) * s,
                  height: (keyboard.h * 0.62) * s,
                  backgroundColor: "#8d867a",
                  opacity: extLen > 0 ? 0.7 : 0,
                }}
              />
            </View>
          );
        })}

        {[...Array(8)].map((_, i) => {
          const bx = keyboard.x + keyboard.w * (0.07 + i * 0.11);
          return <View key={`black-key-${i}`} style={{ position: "absolute", left: bx * s, top: (keyboard.y - keyboard.h * 0.05) * s, width: keyboard.w * 0.045 * s, height: keyboard.h * 0.56 * s, backgroundColor: "#22252b" }} />;
        })}

        <View style={{ position: "absolute", left: chairs.x * s, top: chairs.y * s, width: chairs.w * s, height: chairs.h * s }}>
          {[0, 1, 2].map((i) => (
            <View key={`chair-${i}`} style={{ position: "absolute", left: (i * chairs.w * 0.16) * s, top: (i * chairs.h * 0.12) * s, width: chairs.w * 0.4 * s, height: chairs.h * 0.68 * s, borderColor: "#5e4f3f", borderWidth: 2 * s }} />
          ))}
        </View>

        <View style={{ position: "absolute", left: 0, top: 0, width: w * s, height: h * s, borderColor: "#4b3f33", borderWidth: 3 * s, opacity: 0.65 }} />
      </View>
    </SpriteBox>
  );
}

function SingleKeyAutoplayMotion(context: DreamEffectRenderContext) {
  const { scale } = context;
  const pulse = (context.now % 900) / 900;
  const alpha = 0.12 + 0.22 * (1 - Math.abs(pulse * 2 - 1));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: context.effect.width * scale, height: context.effect.height * scale, backgroundColor: `rgba(230,230,240,${alpha})` }} />
    </EffectBox>
  );
}

function WhiteKeyStairGrowth(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "piano_touched") / 3600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * p * scale, height: effect.height * scale, backgroundColor: "rgba(248,244,235,0.22)" }} />
    </EffectBox>
  );
}

function ChalkStaffCrawl(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "piano_touched") / 2600);
  return (
    <EffectBox context={context}>
      <View>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ position: "absolute", left: 0, top: (i * (effect.height / 5)) * scale, width: effect.width * p * scale, height: 1.2 * scale, backgroundColor: "rgba(215,223,235,0.5)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function PlaygroundStageRise(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const p = clamp01(flagAge(context, "key_stair_climbed") / 3200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: (effect.height * (1 - p)) * scale, width: effect.width * scale, height: (effect.height * p) * scale, backgroundColor: "rgba(94,112,136,0.3)" }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-continuous-extension-v1",
  gameId: "music-classroom-stair-keys-v62-continuous-v2",
  needsContinuousClock: true,
  objectSprites: {
    music_room_key_stair_system: (context) => <MusicRoomKeyStairSystem {...context} />,
    piano_touch_hotspot: (context) => <HotspotSprite {...context} />,
    key_stair_climb_hotspot: (context) => <HotspotSprite {...context} />,
    window_watch_hotspot: (context) => <HotspotSprite {...context} />,
    blackboard_observe_hotspot: (context) => <HotspotSprite {...context} />,
  },
  effectTypes: {
    single_key_autoplay_motion: (context) => <SingleKeyAutoplayMotion {...context} />,
    white_key_stair_growth: (context) => <WhiteKeyStairGrowth {...context} />,
    chalk_staff_crawl: (context) => <ChalkStaffCrawl {...context} />,
    playground_stage_rise: (context) => <PlaygroundStageRise {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸钢琴";
    if (object.id.includes("climb") || object.sprite === "key_stair_climb_hotspot") return "爬上琴键";
    if (object.id.includes("window") || object.sprite === "window_watch_hotspot") return "看向窗外";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "观察黑板";
    return undefined;
  },
};
