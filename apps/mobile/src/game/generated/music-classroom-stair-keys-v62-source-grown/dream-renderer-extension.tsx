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

type FlagCtx = { activeFlags?: Record<string, number>; now: number };
const flagsOf = (context: FlagCtx) => context.activeFlags ?? {};
const hasFlag = (context: FlagCtx, flag: string) => flagsOf(context)[flag] !== undefined;
const flagAge = (context: FlagCtx, flag: string) => {
  const startedAt = flagsOf(context)[flag];
  if (startedAt === undefined) return 0;
  return Math.max(0, context.now - startedAt);
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function MusicRoomSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale, level, now } = context;
  const w = object.width;
  const h = object.height;

  const touchedAge = flagAge(context as unknown as FlagCtx, "piano_touched");
  const boardAge = flagAge(context as unknown as FlagCtx, "blackboard_observed");
  const climbedAge = flagAge(context as unknown as FlagCtx, "key_stair_climbed");

  const stairP = clamp01(touchedAge / 3500);
  const boardP = clamp01(boardAge / 3200);
  const stageP = clamp01(climbedAge / 3800);

  const roomRect = { x: 0, y: 0, width: w, height: h };
  const wallTop = Math.floor(h * 0.08);
  const floorY = Math.floor(h * 0.72);
  const horizonY = Math.floor(h * 0.58);

  const pianoRect = {
    x: Math.floor(w * 0.23),
    y: Math.floor(h * 0.43),
    width: Math.floor(w * 0.43),
    height: Math.floor(h * 0.33),
  };
  const keyboardRect = {
    x: pianoRect.x + Math.floor(pianoRect.width * 0.09),
    y: pianoRect.y + Math.floor(pianoRect.height * 0.52),
    width: Math.floor(pianoRect.width * 0.78),
    height: Math.floor(pianoRect.height * 0.14),
  };

  const boardRect = {
    x: Math.floor(w * 0.08),
    y: Math.floor(h * 0.16),
    width: Math.floor(w * 0.46),
    height: Math.floor(h * 0.22),
  };

  const windowRect = {
    x: Math.floor(w * 0.72),
    y: Math.floor(h * 0.17),
    width: Math.floor(w * 0.2),
    height: Math.floor(h * 0.33),
  };

  const zones = (level.walkableZones ?? []).slice(0, 12);

  const autoKeyCount = 9;
  const autoStep = Math.floor((now / 360) % autoKeyCount);
  const autoDown = Math.floor((Math.sin(now / 110) * 0.5 + 0.5) * 3);

  const stageRise = Math.floor(stageP * windowRect.height * 0.44);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: roomRect.x * scale, top: roomRect.y * scale, width: roomRect.width * scale, height: roomRect.height * scale, overflow: "hidden", backgroundColor: "#0e1117" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: floorY * scale, backgroundColor: "#1a2230" }} />
        <View style={{ position: "absolute", left: 0, top: floorY * scale, width: w * scale, height: (h - floorY) * scale, backgroundColor: "#35261c" }} />

        {Array.from({ length: 16 }).map((_, i) => {
          const py = floorY + Math.floor(((i + 1) / 16) * (h - floorY));
          return <View key={`floor-${i}`} style={{ position: "absolute", left: 0, top: py * scale, width: w * scale, height: Math.max(1, Math.floor(scale)), backgroundColor: i % 2 ? "#463024" : "#51382a", opacity: 0.55 }} />;
        })}

        {Array.from({ length: 9 }).map((_, i) => {
          const x = Math.floor((i / 9) * w);
          const x2 = Math.floor(((i + 1) / 9) * w);
          return <View key={`persp-${i}`} style={{ position: "absolute", left: x * scale, top: floorY * scale, width: Math.max(1, x2 - x) * scale, height: (h - floorY) * scale, borderRightWidth: Math.max(1, scale), borderRightColor: "#281b14", opacity: 0.35 }} />;
        })}

        <View style={{ position: "absolute", left: boardRect.x * scale, top: boardRect.y * scale, width: boardRect.width * scale, height: boardRect.height * scale, backgroundColor: "#1c3a2a", borderWidth: 3 * scale, borderColor: "#5a4a33" }} />
        <View style={{ position: "absolute", left: boardRect.x * scale, top: (boardRect.y + boardRect.height - 6) * scale, width: boardRect.width * scale, height: 6 * scale, backgroundColor: "#6f5b3f" }} />

        {Array.from({ length: 5 }).map((_, i) => {
          const ly = boardRect.y + Math.floor(boardRect.height * 0.25) + i * Math.floor(boardRect.height * 0.11);
          const len = Math.floor(boardRect.width * (0.55 + i * 0.08 * boardP));
          return <View key={`staff-${i}`} style={{ position: "absolute", left: (boardRect.x + 14) * scale, top: ly * scale, width: len * scale, height: Math.max(1, scale), backgroundColor: "#cfd3cf", opacity: 0.35 + boardP * 0.35 }} />;
        })}

        {Array.from({ length: 8 }).map((_, i) => {
          const t = (i + boardP * 5) / 8;
          const nx = boardRect.x + 18 + Math.floor(t * boardRect.width * 0.72);
          const ny = boardRect.y + 18 + ((i % 3) * 8) - Math.floor(boardP * 20);
          return <View key={`note-${i}`} style={{ position: "absolute", left: nx * scale, top: ny * scale, width: 6 * scale, height: 6 * scale, borderRadius: 3 * scale, backgroundColor: "#eceeea", opacity: 0.4 + boardP * 0.5 }} />;
        })}

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.width * scale, height: windowRect.height * scale, backgroundColor: "#0a1019", overflow: "hidden" }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: windowRect.width * scale, height: windowRect.height * scale, backgroundColor: "#0c1623" }} />
          <View style={{ position: "absolute", left: 0, top: (windowRect.height * 0.7 - stageRise) * scale, width: windowRect.width * scale, height: (windowRect.height * 0.3 + stageRise) * scale, backgroundColor: "#111b2b" }} />
          <View style={{ position: "absolute", left: (windowRect.width * 0.03) * scale, top: (windowRect.height * 0.76 - stageRise) * scale, width: (windowRect.width * 0.94) * scale, height: 2 * scale, backgroundColor: "#758296", opacity: 0.45 }} />
          <View style={{ position: "absolute", left: (windowRect.width * 0.04) * scale, top: (windowRect.height * 0.84 - stageRise) * scale, width: (windowRect.width * 0.92) * scale, height: 2 * scale, backgroundColor: "#5f6b7d", opacity: 0.4 + stageP * 0.3 }} />
          <View style={{ position: "absolute", left: (windowRect.width * 0.08) * scale, top: (windowRect.height * 0.56 - stageRise) * scale, width: (windowRect.width * 0.84) * scale, height: Math.max(2, Math.floor(scale * 2)), backgroundColor: "#2f3648", opacity: 0.2 + stageP * 0.6 }} />
        </View>

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.width * scale, height: windowRect.height * scale, borderWidth: 4 * scale, borderColor: "#4f4534", backgroundColor: "transparent" }} />
        <View style={{ position: "absolute", left: (windowRect.x + windowRect.width * 0.48) * scale, top: windowRect.y * scale, width: 4 * scale, height: windowRect.height * scale, backgroundColor: "#504532" }} />

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.width * scale, height: pianoRect.height * scale, backgroundColor: "#2a221d", borderWidth: 3 * scale, borderColor: "#4a3a2f" }} />
        <View style={{ position: "absolute", left: (pianoRect.x + 6) * scale, top: (pianoRect.y + 8) * scale, width: (pianoRect.width - 12) * scale, height: 5 * scale, backgroundColor: "#5d4a3d", opacity: 0.6 }} />
        <View style={{ position: "absolute", left: (pianoRect.x + pianoRect.width * 0.7) * scale, top: (pianoRect.y + 4) * scale, width: 14 * scale, height: 8 * scale, backgroundColor: "#7a6f62", opacity: 0.45 }} />

        <View style={{ position: "absolute", left: keyboardRect.x * scale, top: keyboardRect.y * scale, width: keyboardRect.width * scale, height: keyboardRect.height * scale, backgroundColor: "#d6d8d3", borderWidth: 2 * scale, borderColor: "#555" }} />

        {Array.from({ length: 18 }).map((_, i) => {
          const keyW = keyboardRect.width / 18;
          const kx = keyboardRect.x + keyW * i;
          const isAuto = i % autoKeyCount === autoStep;
          const dip = !hasFlag(context as unknown as FlagCtx, "piano_touched") && isAuto ? autoDown : 0;
          return <View key={`wkey-${i}`} style={{ position: "absolute", left: Math.floor(kx * scale), top: Math.floor((keyboardRect.y + dip) * scale), width: Math.max(2, Math.floor(keyW * scale - 1)), height: Math.max(3, Math.floor((keyboardRect.height - dip) * scale)), backgroundColor: "#eceeea", borderRightWidth: Math.max(1, Math.floor(scale)), borderRightColor: "#878985" }} />;
        })}

        {Array.from({ length: 12 }).map((_, i) => {
          const step = keyboardRect.width / 12;
          const bx = keyboardRect.x + step * i + step * 0.65;
          const isGap = i % 7 === 2 || i % 7 === 6;
          if (isGap) return null;
          return <View key={`bkey-${i}`} style={{ position: "absolute", left: Math.floor(bx * scale), top: keyboardRect.y * scale, width: Math.max(2, Math.floor(step * 0.32 * scale)), height: Math.max(3, Math.floor(keyboardRect.height * 0.58 * scale)), backgroundColor: "#16171a" }} />;
        })}

        {zones.map((z, i) => {
          const zoneHeight = z.height ?? 10;
          const grow = stairP;
          const zoneBottom = z.endY ?? z.y + zoneHeight;
          const stairTop = z.endY === undefined ? z.y : z.y - Math.floor((1 - grow) * (zoneBottom - z.y));
          const seamAlpha = Math.max(0.25, grow);
          return (
            <View key={`zone-${i}`}>
              <View style={{ position: "absolute", left: z.x * scale, top: stairTop * scale, width: z.width * scale, height: Math.max(2, (zoneBottom - stairTop) * scale), backgroundColor: "#f1f3ef", opacity: 0.92 }} />
              <View style={{ position: "absolute", left: z.x * scale, top: (zoneBottom - 2) * scale, width: z.width * scale, height: 2 * scale, backgroundColor: "#0f1115", opacity: 0.55 }} />
              <View style={{ position: "absolute", left: z.x * scale, top: zoneBottom * scale, width: z.width * scale, height: zoneHeight * scale, backgroundColor: "#c8cbc4", opacity: 0.5 }} />
              <View style={{ position: "absolute", left: z.x * scale, top: (z.y + 1) * scale, width: 2 * scale, height: Math.max(2, (zoneBottom - z.y) * scale), backgroundColor: "#101217", opacity: seamAlpha }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: (keyboardRect.y - 2) * scale, width: (keyboardRect.x - pianoRect.x + 2) * scale, height: (pianoRect.y + pianoRect.height - keyboardRect.y + 4) * scale, backgroundColor: "#2a221d" }} />

        {Array.from({ length: 3 }).map((_, i) => {
          const sx = Math.floor(w * (0.58 + i * 0.04));
          const sh = Math.floor(h * (0.11 + i * 0.05));
          return <View key={`chair-${i}`} style={{ position: "absolute", left: sx * scale, top: (floorY - sh) * scale, width: 20 * scale, height: sh * scale, borderWidth: 2 * scale, borderColor: "#665646", backgroundColor: "#4a3b30", opacity: 0.8 - i * 0.12 }} />;
        })}

        <View style={{ position: "absolute", left: 0, top: 0, width: w * scale, height: wallTop * scale, backgroundColor: "#0b0d12", opacity: 0.4 }} />

        <Text style={{ position: "absolute", left: 8 * scale, top: (h - 16) * scale, color: "#8f8b7e", fontSize: Math.max(8, 7 * scale), opacity: 0.5 }}> </Text>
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

function KeyPulseEffect(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const t = (Math.sin(now / 180) + 1) * 0.5;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, backgroundColor: "transparent" }}>
        <View style={{ position: "absolute", left: 0, top: (effect.height * 0.2) * scale, width: effect.width * scale, height: Math.max(1, Math.floor(2 * scale)), backgroundColor: "#e5e7dd", opacity: 0.15 + t * 0.4 }} />
      </View>
    </EffectBox>
  );
}

function DustShiverEffect(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: effect.width * scale, height: effect.height * scale }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const px = ((i * 37) % effect.width) * scale;
          const py = (((i * 19 + Math.floor(now / 100)) % effect.height) as number) * scale;
          return <View key={i} style={{ position: "absolute", left: px, top: py, width: Math.max(1, scale), height: Math.max(1, scale), backgroundColor: "#cbc4b5", opacity: 0.2 }} />;
        })}
      </View>
    </EffectBox>
  );
}

function KeyStretchGrowthEffect(context: DreamEffectRenderContext) {
  const p = clamp01(flagAge(context as unknown as FlagCtx, "piano_touched") / 3500);
  const { effect, scale } = context;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: 0, top: (effect.height * (1 - p)) * scale, width: effect.width * scale, height: Math.max(2, effect.height * p * scale), backgroundColor: "#f0f2ee", opacity: 0.35 }} />
      </View>
    </EffectBox>
  );
}

function ChalkCrawlEffect(context: DreamEffectRenderContext) {
  const p = clamp01(flagAge(context as unknown as FlagCtx, "blackboard_observed") / 3200);
  const { effect, scale } = context;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: effect.width * scale, height: effect.height * scale }}>
        <View style={{ position: "absolute", left: 0, top: (effect.height * 0.45) * scale, width: (effect.width * p) * scale, height: Math.max(1, scale), backgroundColor: "#eceeea", opacity: 0.65 }} />
      </View>
    </EffectBox>
  );
}

function StageRiseEffect(context: DreamEffectRenderContext) {
  const p = clamp01(flagAge(context as unknown as FlagCtx, "key_stair_climbed") / 3800);
  const { effect, scale } = context;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: effect.width * scale, height: effect.height * scale, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: (effect.height * (0.7 - 0.45 * p)) * scale, width: effect.width * scale, height: (effect.height * 0.5) * scale, backgroundColor: "#1a2435", opacity: 0.35 + 0.35 * p }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-source-grown-extension-v1",
  gameId: "music-classroom-stair-keys-v62-source-grown-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸琴键";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("window") || object.sprite === "window_reach_hotspot") return "靠近高窗";
    return undefined;
  },
  objectSprites: {
    music_room_piano_window_system: (context) => <MusicRoomSystemSprite {...context} />,
    piano_touch_hotspot: (context) => <TransparentHotspot {...context} />,
    blackboard_observe_hotspot: (context) => <TransparentHotspot {...context} />,
    window_reach_hotspot: (context) => <TransparentHotspot {...context} />,
  },
  effectTypes: {
    self_playing_key_pulse: (context) => <KeyPulseEffect {...context} />,
    dust_and_key_shiver_overlay: (context) => <DustShiverEffect {...context} />,
    white_key_stretch_growth: (context) => <KeyStretchGrowthEffect {...context} />,
    chalk_staff_crawl: (context) => <ChalkCrawlEffect {...context} />,
    playground_stage_rise: (context) => <StageRiseEffect {...context} />,
  },
};
