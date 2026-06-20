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

type ActiveFlagsCarrier = { activeFlags?: Record<string, number> };

const flagsOf = (context: { now: number } & ActiveFlagsCarrier) => context.activeFlags ?? {};
const flagAge = (context: { now: number } & ActiveFlagsCarrier, flag: string): number => {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const HeroRoomSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, level } = context;
  const width = object.width;
  const height = object.height;

  const touchedProgress = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "piano_touched") / 5000);
  const climbedProgress = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "keys_climbed") / 4500);
  const observedProgress = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "blackboard_observed") / 3500);

  const wallH = height * 0.58;
  const floorY = wallH;
  const floorH = height - floorY;

  const pianoRect = {
    x: width * 0.08,
    y: wallH * 0.34,
    w: width * 0.33,
    h: wallH * 0.47,
  };
  const keyBed = {
    x: pianoRect.x + pianoRect.w * 0.07,
    y: pianoRect.y + pianoRect.h * 0.58,
    w: pianoRect.w * 0.82,
    h: pianoRect.h * 0.16,
  };
  const boardRect = {
    x: width * 0.46,
    y: wallH * 0.12,
    w: width * 0.28,
    h: wallH * 0.28,
  };
  const windowRect = {
    x: width * 0.68,
    y: wallH * 0.1,
    w: width * 0.25,
    h: wallH * 0.44,
  };

  const stageRise = climbedProgress * (windowRect.h * 0.28);
  const chalkCrawl = Math.max(observedProgress, climbedProgress);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: width * scale, height: height * scale, overflow: "hidden", backgroundColor: "#161a27" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: width * scale, height: wallH * scale, backgroundColor: "#2a2d3a" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={`plank-${i}`}
            style={{
              position: "absolute",
              left: 0,
              top: (floorY + i * (floorH / 18)) * scale,
              width: width * scale,
              height: Math.max(1, floorH * 0.03 * scale),
              backgroundColor: i % 2 === 0 ? "#4f3b2a" : "#5a4430",
            }}
          />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={`gap-${i}`}
            style={{
              position: "absolute",
              left: (i * (width / 14)) * scale,
              top: floorY * scale,
              width: Math.max(1, width * 0.003 * scale),
              height: floorH * scale,
              backgroundColor: "#3a2a1d",
              opacity: 0.35,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: windowRect.x * scale, top: windowRect.y * scale, width: windowRect.w * scale, height: windowRect.h * scale, backgroundColor: "#0f1420" }}>
          <View
            style={{
              position: "absolute",
              left: 0,
              top: (windowRect.h * 0.66 - stageRise) * scale,
              width: windowRect.w * scale,
              height: (windowRect.h * 0.34 + stageRise) * scale,
              backgroundColor: "#1a1f2e",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: (windowRect.h * 0.75 - stageRise) * scale,
              width: windowRect.w * scale,
              height: Math.max(2, windowRect.h * 0.04 * scale),
              backgroundColor: "#69758f",
            }}
          />
          <View style={{ position: "absolute", left: 0, top: (windowRect.h * 0.62) * scale, width: windowRect.w * scale, height: Math.max(1, windowRect.h * 0.01 * scale), backgroundColor: "#4f5a73", opacity: 0.8 }} />
        </View>
        <View style={{ position: "absolute", left: (windowRect.x - width * 0.012) * scale, top: (windowRect.y - wallH * 0.02) * scale, width: (windowRect.w + width * 0.024) * scale, height: (windowRect.h + wallH * 0.04) * scale, borderWidth: Math.max(2, width * 0.006 * scale), borderColor: "#82818d" }} />
        <View style={{ position: "absolute", left: (windowRect.x + windowRect.w * 0.49) * scale, top: windowRect.y * scale, width: Math.max(2, windowRect.w * 0.02 * scale), height: windowRect.h * scale, backgroundColor: "#7f7f8c" }} />

        <View style={{ position: "absolute", left: boardRect.x * scale, top: boardRect.y * scale, width: boardRect.w * scale, height: boardRect.h * scale, backgroundColor: "#22312a" }} />
        <View style={{ position: "absolute", left: (boardRect.x - width * 0.008) * scale, top: (boardRect.y - wallH * 0.01) * scale, width: (boardRect.w + width * 0.016) * scale, height: (boardRect.h + wallH * 0.02) * scale, borderWidth: Math.max(2, width * 0.005 * scale), borderColor: "#8b744f" }} />

        {Array.from({ length: 6 }).map((_, i) => {
          const tx = boardRect.x + boardRect.w * (0.1 + i * 0.13 + chalkCrawl * 0.22);
          const ty = boardRect.y + boardRect.h * (0.75 - i * 0.1);
          return <Text key={`note-${i}`} style={{ position: "absolute", left: tx * scale, top: ty * scale, color: "#d8dfd4", fontSize: Math.max(8, width * 0.018 * scale) }}>♪</Text>;
        })}
        {Array.from({ length: 5 }).map((_, i) => (
          <View
            key={`staff-${i}`}
            style={{
              position: "absolute",
              left: (boardRect.x + boardRect.w * (0.28 + chalkCrawl * 0.18)) * scale,
              top: (boardRect.y + boardRect.h * (0.2 + i * 0.1)) * scale,
              width: boardRect.w * (0.65 + chalkCrawl * 0.2) * scale,
              height: Math.max(1, boardRect.h * 0.01 * scale),
              backgroundColor: "#d8dfd4",
              opacity: 0.75,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.w * scale, height: pianoRect.h * scale, backgroundColor: "#2e2a26" }} />
        <View style={{ position: "absolute", left: pianoRect.x * scale, top: pianoRect.y * scale, width: pianoRect.w * scale, height: Math.max(2, pianoRect.h * 0.06 * scale), backgroundColor: "#3b3530" }} />
        <View style={{ position: "absolute", left: (pianoRect.x + pianoRect.w * 0.08) * scale, top: (pianoRect.y + pianoRect.h * 0.14) * scale, width: pianoRect.w * 0.84 * scale, height: pianoRect.h * 0.06 * scale, backgroundColor: "#4c453f", opacity: 0.6 }} />

        {Array.from({ length: 3 }).map((_, i) => (
          <View
            key={`chair-${i}`}
            style={{
              position: "absolute",
              left: (width * 0.79 + i * width * 0.012) * scale,
              top: (wallH * (0.5 - i * 0.05)) * scale,
              width: width * 0.08 * scale,
              height: wallH * 0.25 * scale,
              borderWidth: Math.max(1, width * 0.003 * scale),
              borderColor: "#665649",
              backgroundColor: "#433831",
              opacity: 0.85,
            }}
          />
        ))}

        {Array.from({ length: 13 }).map((_, i) => {
          const pressPulse = Math.sin((context.now / 220) + i) * 0.5 + 0.5;
          const falling = (i === Math.floor((context.now / 220) % 13)) && touchedProgress < 0.05;
          const baseKeyW = keyBed.w / 13;
          const extension = touchedProgress * (width * 0.36 + i * width * 0.014);
          const lift = touchedProgress * (i * (wallH * 0.012));
          const keyX = keyBed.x + i * baseKeyW;
          const keyY = keyBed.y - (falling ? keyBed.h * 0.18 : 0) - lift;
          return (
            <View
              key={`white-key-${i}`}
              style={{
                position: "absolute",
                left: keyX * scale,
                top: keyY * scale,
                width: (baseKeyW * 0.95 + extension) * scale,
                height: (keyBed.h * 0.95) * scale,
                backgroundColor: "#f2efe8",
                borderWidth: Math.max(1, width * 0.0018 * scale),
                borderColor: "#cbc5ba",
              }}
            />
          );
        })}

        {Array.from({ length: 10 }).map((_, i) => {
          const baseKeyW = keyBed.w / 13;
          const idx = i + (i > 1 ? 1 : 0) + (i > 4 ? 1 : 0);
          const extension = touchedProgress * (width * 0.33 + i * width * 0.012);
          return (
            <View
              key={`black-key-${i}`}
              style={{
                position: "absolute",
                left: (keyBed.x + idx * baseKeyW - baseKeyW * 0.2) * scale,
                top: (keyBed.y - keyBed.h * 0.02) * scale,
                width: (baseKeyW * 0.4 + extension) * scale,
                height: (keyBed.h * 0.55) * scale,
                backgroundColor: "#1e1d1d",
              }}
            />
          );
        })}

        {(level?.walkableZones ?? []).map((z, i) => {
          const localX = z.x - object.x;
          const localY = z.y - object.y;
          const zoneHeight = z.height ?? 10;
          return (
            <View key={`zone-${i}`} style={{ position: "absolute", left: localX * scale, top: localY * scale, width: z.width * scale, height: Math.max(2, zoneHeight * scale), backgroundColor: "#efece4", borderTopWidth: Math.max(1, width * 0.0015 * scale), borderTopColor: "#ffffff", opacity: touchedProgress > 0.02 ? 0.95 : 0.2 }} />
          );
        })}

        <View style={{ position: "absolute", left: pianoRect.x * scale, top: (pianoRect.y + pianoRect.h * 0.72) * scale, width: pianoRect.w * scale, height: pianoRect.h * 0.3 * scale, backgroundColor: "#2a2622" }} />

        <View style={{ position: "absolute", left: 0, top: floorY * scale, width: width * 0.25 * scale, height: floorH * scale, backgroundColor: "#1d1a18", opacity: 0.2 + climbedProgress * 0.3 }} />
      </View>
    </SpriteBox>
  );
};

const TransparentHotspot = (context: DreamObjectRenderContext) => (
  <SpriteBox context={context}>
    <View />
  </SpriteBox>
);

const DustTremorEffect = (context: DreamEffectRenderContext) => {
  const { scale, now } = context;
  const pulse = (Math.sin(now / 130) + 1) / 2;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View
            key={`dust-${i}`}
            style={{
              position: "absolute",
              left: (6 + i * 9 + pulse * i) * scale,
              top: (4 + (i % 4) * 6 + pulse * 2) * scale,
              width: Math.max(1, 2 * scale),
              height: Math.max(1, 2 * scale),
              backgroundColor: "#d2c9b8",
              opacity: 0.25 + pulse * 0.35,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
};

const KeyGrowthEffect = (context: DreamEffectRenderContext) => {
  const p = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "piano_touched") / 5000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, borderTopWidth: Math.max(1, 2 * context.scale), borderTopColor: "#ffffff", opacity: 0.15 + p * 0.65 }} />
    </EffectBox>
  );
};

const ChalkCrawlEffect = (context: DreamEffectRenderContext) => {
  const p = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "blackboard_observed") / 3500);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`crawl-${i}`} style={{ position: "absolute", left: (4 + i * 10 + p * 24) * context.scale, top: (10 + i * 5) * context.scale, width: (12 + p * 10) * context.scale, height: Math.max(1, 2 * context.scale), backgroundColor: "#dde2d7", opacity: 0.4 + p * 0.4 }} />
        ))}
      </View>
    </EffectBox>
  );
};

const StageRiseEffect = (context: DreamEffectRenderContext) => {
  const p = clamp01(flagAge(context as unknown as { now: number } & ActiveFlagsCarrier, "keys_climbed") / 4500);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}>
        <View style={{ position: "absolute", left: 0, width: "100%", top: (42 - p * 20) * context.scale, height: (18 + p * 12) * context.scale, backgroundColor: "#2b3142", opacity: 0.85 }} />
        <View style={{ position: "absolute", left: 0, width: "100%", top: (54 - p * 20) * context.scale, height: Math.max(2, 2 * context.scale), backgroundColor: "#8c96ab", opacity: 0.9 }} />
      </View>
    </EffectBox>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-source-grown-local-extension-v1",
  gameId: "music-classroom-stair-keys-v62-source-grown-local-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "transparent_piano_touch_hotspot") return "触摸琴键";
    if (object.id.includes("blackboard") || object.sprite === "transparent_blackboard_observe_hotspot") return "看黑板";
    if (object.id.includes("stair") || object.sprite === "transparent_key_stair_climb_hotspot") return "沿键攀爬";
    if (object.id.includes("window") || object.sprite === "transparent_window_look_hotspot") return "望向窗外";
    if (object.sprite === "music_room_piano_window_system") return "靠近教室";
    return undefined;
  },
  objectSprites: {
    music_room_piano_window_system: HeroRoomSprite,
    transparent_piano_touch_hotspot: TransparentHotspot,
    transparent_blackboard_observe_hotspot: TransparentHotspot,
    transparent_key_stair_climb_hotspot: TransparentHotspot,
    transparent_window_look_hotspot: TransparentHotspot,
  },
  effectTypes: {
    key_press_dust_tremor: DustTremorEffect,
    white_key_stair_growth: KeyGrowthEffect,
    chalk_staff_crawl: ChalkCrawlEffect,
    playground_stage_rise: StageRiseEffect,
  },
};
