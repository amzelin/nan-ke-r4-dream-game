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

const flagsOf = (context: unknown) => ((context as { activeFlags?: Record<string, number> }).activeFlags ?? {});
const hasFlag = (context: unknown, flag: string) => typeof flagsOf(context)[flag] === "number";
const flagAge = (context: { now: number } & unknown, flag: string) => {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function ReadingRoomTideSystem(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  const W = object.width * scale;
  const H = object.height * scale;

  const pCard = clamp01(flagAge({ ...context, now }, "card_taken") / 1200);
  const pDrawer = clamp01(flagAge({ ...context, now }, "drawer_opened") / 2600);
  const pDoor = clamp01(flagAge({ ...context, now }, "door_approached_with_card") / 2600);

  const roomTop = 0;
  const floorY = H * 0.72;
  const wallH = floorY - roomTop;

  const shelfDrift = W * 0.08 * pDrawer;
  const gapOpen = W * (0.01 + 0.05 * pDoor);

  const wave = Math.sin(now / 450) * scale * (0.8 + pDrawer * 1.2);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden", backgroundColor: "#1f1d1a" }}>
        <View style={{ position: "absolute", left: 0, top: roomTop, width: W, height: wallH, backgroundColor: "#3a342d" }} />
        <View style={{ position: "absolute", left: 0, top: floorY, width: W, height: H - floorY, backgroundColor: "#5a4735" }} />

        {Array.from({ length: 14 }).map((_, i) => (
          <View key={`floor-${i}`} style={{ position: "absolute", left: (i / 14) * W, top: floorY, width: 1 * scale, height: H - floorY, backgroundColor: i % 2 ? "#6a5440" : "#4d3d2f", opacity: 0.8 }} />
        ))}

        <View style={{ position: "absolute", left: W * 0.12, top: H * 0.12, width: W * 0.1, height: W * 0.1, borderRadius: W * 0.05, backgroundColor: "#d9d2bf", borderWidth: 2 * scale, borderColor: "#6f6558" }} />
        <View style={{ position: "absolute", left: W * 0.169, top: H * 0.132, width: 2 * scale, height: W * 0.028, backgroundColor: "#4a433b" }} />
        <View style={{ position: "absolute", left: W * 0.169, top: H * 0.162, width: W * 0.028, height: 2 * scale, backgroundColor: "#4a433b" }} />
        <View style={{ position: "absolute", left: W * (0.164 + Math.sin(now / 320) * 0.01), top: H * (0.148 + Math.cos(now / 420) * 0.008), width: W * 0.02, height: 1.4 * scale, backgroundColor: "#2f2f2f", transform: [{ rotate: `${20 + Math.sin(now / 270) * 50}deg` }] }} />

        {Array.from({ length: 3 }).map((_, r) => {
          const y = H * (0.36 + r * 0.13);
          return (
            <View key={`deskRow-${r}`} style={{ position: "absolute", left: W * 0.08, top: y, width: W * 0.42, height: H * 0.08 }}>
              {Array.from({ length: 4 }).map((__, c) => {
                const x = (c / 4) * W * 0.42;
                return (
                  <View key={`desk-${r}-${c}`} style={{ position: "absolute", left: x, top: 0, width: W * 0.09, height: H * 0.08 }}>
                    <View style={{ position: "absolute", left: 0, top: H * 0.03, width: W * 0.09, height: H * 0.028, backgroundColor: "#7c6148" }} />
                    <View style={{ position: "absolute", left: 0, top: H * 0.03 + wave * 0.15, width: W * 0.09, height: H * 0.02, backgroundColor: "#6da0a9", opacity: 0.2 + 0.2 * (1 - pDoor) }} />
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: W * 0.52, top: H * 0.35, width: W * 0.16, height: H * 0.16, backgroundColor: "#5a4b3e" }} />
        <View style={{ position: "absolute", left: W * 0.53, top: H * 0.32, width: W * 0.14, height: H * 0.05, backgroundColor: "#4a3d31" }} />
        <View style={{ position: "absolute", left: W * (0.54 + 0.07 * pCard), top: H * 0.36, width: W * 0.035, height: H * 0.02, backgroundColor: "#dfd2a8", borderWidth: 1 * scale, borderColor: "#7e7354" }} />
        <View style={{ position: "absolute", left: W * (0.535 + 0.07 * pCard), top: H * 0.355, width: W * 0.03, height: H * 0.03, backgroundColor: "#8f7d6b" }} />

        <View style={{ position: "absolute", left: W * (0.7 + shelfDrift), top: H * 0.31, width: W * 0.16, height: H * 0.28, backgroundColor: "#4d3f32", borderWidth: 1 * scale, borderColor: "#2f2822" }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={`shelf-${i}`} style={{ position: "absolute", left: 0, top: (i / 4) * H * 0.28, width: W * 0.16, height: 1 * scale, backgroundColor: "#2e261f" }} />
          ))}
          <View style={{ position: "absolute", left: W * 0.03, top: H * (0.31 + 0.2) + (H * 0.06) * (1 - pDrawer), width: W * 0.1, height: H * 0.05, backgroundColor: "#5f4b38" }} />
          <View style={{ position: "absolute", left: W * 0.076, top: H * (0.31 + 0.225) + (H * 0.06) * (1 - pDrawer), width: W * 0.012, height: H * 0.008, backgroundColor: "#c0ac7a" }} />
          <View style={{ position: "absolute", left: W * 0.01, top: H * 0.24, width: W * 0.14, height: H * 0.02 * pDrawer, backgroundColor: "#1f2d35", opacity: 0.6 }} />
        </View>

        <View style={{ position: "absolute", left: W * (0.69 + shelfDrift), top: H * 0.31, width: W * 0.008, height: H * 0.28, backgroundColor: "#201a15", opacity: 0.2 + 0.6 * pDrawer }} />

        <View style={{ position: "absolute", left: W * 0.88, top: H * 0.24, width: W * 0.1, height: H * 0.48, backgroundColor: "#3f3328", borderWidth: 2 * scale, borderColor: "#6a5743" }}>
          <View style={{ position: "absolute", left: W * 0.045 - gapOpen / 2, top: H * 0.02, width: gapOpen, height: H * 0.44, backgroundColor: "#0a0f14" }} />
          <View style={{ position: "absolute", left: W * 0.045 - gapOpen / 2, top: H * (0.2 + Math.sin(now / 500) * 0.01), width: gapOpen, height: H * (0.26 + 0.12 * pDoor), backgroundColor: "#121c25", opacity: 0.55 + 0.3 * pDoor }} />
        </View>

        <View style={{ position: "absolute", left: W * 0.885, top: floorY - H * 0.015, width: W * (0.09 + 0.07 * pDoor), height: H * 0.02, backgroundColor: "#6b543e" }} />

        <View style={{ position: "absolute", left: W * 0.945, top: H * 0.14, width: W * 0.04, height: H * 0.08, backgroundColor: "#222a33", borderWidth: 1 * scale, borderColor: "#4d5b67" }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <View key={`win-v-${i}`} style={{ position: "absolute", left: (i / 3) * W * 0.04, top: 0, width: 1 * scale, height: H * 0.08, backgroundColor: "#4a5966", opacity: 0.5 }} />
          ))}
          <View style={{ position: "absolute", left: 0, top: 0, width: W * 0.04, height: H * 0.08, backgroundColor: "#e7f4d0", opacity: 0.15 + 0.5 * pDoor + Math.max(0, Math.sin(now / 250)) * 0.2 * pDoor }} />
        </View>

        <View style={{ position: "absolute", left: 0, top: H * 0.64, width: W * 0.14, height: H * 0.2, backgroundColor: "#2e271f", opacity: 0.8 }} />
      </View>
    </SpriteBox>
  );
}

const EmptyHotspot = (context: DreamObjectRenderContext) => (
  <SpriteBox context={context}>
    <View style={{ position: "absolute", left: 0, top: 0, width: context.object.width * context.scale, height: context.object.height * context.scale }} />
  </SpriteBox>
);

function GenericEffect(context: DreamEffectRenderContext, tint: string, alpha = 0.2) {
  const { effect, scale, now } = context;
  const W = effect.width * scale;
  const H = effect.height * scale;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: (i / 6) * W,
              top: H * (0.35 + 0.08 * Math.sin(now / 500 + i)),
              width: W * 0.3,
              height: H * 0.25,
              backgroundColor: tint,
              opacity: alpha,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v622-threshold-stable-extension-v1",
  gameId: "library-tide-drawer-v622-threshold-stable-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("clock") || object.sprite === "clock_inspect_hotspot") return "看钟";
    if (object.id.includes("card") || object.sprite === "card_pickup_hotspot") return "拿卡";
    if (object.id.includes("drawer") || object.sprite === "drawer_pull_hotspot") return "拉抽屉";
    if (object.id.includes("door") || object.sprite === "door_gap_hotspot") return "看门缝";
    return undefined;
  },
  objectSprites: {
    reading_room_tide_system: (context) => <ReadingRoomTideSystem {...context} />,
    clock_inspect_hotspot: (context) => <EmptyHotspot {...context} />,
    card_pickup_hotspot: (context) => <EmptyHotspot {...context} />,
    drawer_pull_hotspot: (context) => <EmptyHotspot {...context} />,
    door_gap_hotspot: (context) => <EmptyHotspot {...context} />,
    threshold_camera_mask: (context) => <EmptyHotspot {...context} />,
  },
  effectTypes: {
    tabletop_shallow_water: (context) => GenericEffect(context, "#6da0a9", 0.16),
    clock_second_hand_swim: (context) => GenericEffect(context, "#9aa8b3", 0.12),
    page_seep_and_floor_wetness: (context) => GenericEffect(context, "#2a4450", 0.2),
    shelf_adrift_motion: (context) => GenericEffect(context, "#38444c", 0.14),
    door_black_sea_dock_rewrite: (context) => GenericEffect(context, "#101820", 0.24),
  },
};
