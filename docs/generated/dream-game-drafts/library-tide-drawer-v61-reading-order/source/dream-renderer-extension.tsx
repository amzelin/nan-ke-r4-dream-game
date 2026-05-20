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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function px(n: number, scale: number): number {
  return n * scale;
}

function ReadingRoomSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const tCard = clamp01(flagAge(context, "card_received") / 1200);
  const tDrawer = clamp01(flagAge(context, "drawer_opened") / 6000);
  const tDoor = clamp01(flagAge(context, "door_approached") / 5200);
  const tClock = clamp01(flagAge(context, "clock_inspected") / 1800);

  const shelfDrift = lerp(0, w * 0.11, tDrawer);
  const seaGap = lerp(w * 0.02, w * 0.12, tDrawer * 0.6 + tDoor * 0.4);
  const dockMorph = tDoor;
  const waterStrength = 0.2 + tDrawer * 0.6;

  const floorY = h * 0.72;
  const counterX = w * 0.05;
  const counterW = w * 0.22;
  const counterH = h * 0.24;

  const shelfXBase = w * 0.52;
  const shelfY = h * 0.34;
  const shelfW = w * 0.24;
  const shelfH = h * 0.4;
  const shelfX = shelfXBase + shelfDrift;

  const doorX = w * 0.82;
  const doorY = h * 0.2;
  const doorW = w * 0.13;
  const doorH = h * 0.56;

  const cardTravel = Math.sin((context.now % 1400) / 1400 * Math.PI);
  const cardPush = tCard * (0.25 + 0.75 * cardTravel);

  const secondFishX = (Math.sin(context.now / 680) * 0.35 + 0.5) * (w * 0.06);
  const secondFishY = (Math.cos(context.now / 540) * 0.25 + 0.5) * (h * 0.05);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), overflow: "hidden", backgroundColor: "#20252a" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h * 0.22, scale), backgroundColor: "#2d3339" }} />

        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={`wall-band-${i}`}
            style={{
              position: "absolute",
              left: px((i / 12) * w, scale),
              top: px(h * 0.22, scale),
              width: px(w / 24, scale),
              height: px(h * 0.5, scale),
              backgroundColor: i % 2 === 0 ? "#2a2f34" : "#262b30",
            }}
          />
        ))}

        <View style={{ position: "absolute", left: px(w * 0.88, scale), top: px(h * 0.1, scale), width: px(w * 0.08, scale), height: px(h * 0.14, scale), backgroundColor: `rgba(210,230,255,${0.18 + 0.55 * tDoor})` }} />
        <View style={{ position: "absolute", left: px(w * 0.89, scale), top: px(h * 0.11, scale), width: px(w * 0.06, scale), height: px(h * 0.12, scale), borderWidth: px(2, scale), borderColor: "#95a3b8" }} />

        <View style={{ position: "absolute", left: px(w * 0.43, scale), top: px(h * 0.08, scale), width: px(w * 0.08, scale), height: px(h * 0.12, scale), borderRadius: px(2, scale), backgroundColor: "#c8c1aa", borderWidth: px(2, scale), borderColor: "#4a4a4a" }} />
        <View style={{ position: "absolute", left: px(w * 0.47, scale), top: px(h * 0.14, scale), width: px(w * 0.0025, scale), height: px(h * 0.03, scale), backgroundColor: "#313131" }} />
        <View style={{ position: "absolute", left: px(w * 0.47 + secondFishX, scale), top: px(h * 0.11 + secondFishY, scale), width: px(w * 0.008, scale), height: px(h * 0.008, scale), borderRadius: px(2, scale), backgroundColor: tClock > 0 ? "#1e303f" : "#2e2e2e" }} />

        <View style={{ position: "absolute", left: px(counterX, scale), top: px(floorY - counterH, scale), width: px(counterW, scale), height: px(counterH, scale), backgroundColor: "#4b3c31" }} />
        <View style={{ position: "absolute", left: px(counterX, scale), top: px(floorY - counterH, scale), width: px(counterW, scale), height: px(h * 0.03, scale), backgroundColor: "#6a5444" }} />
        <View style={{ position: "absolute", left: px(counterX + counterW * 0.56, scale), top: px(floorY - counterH * 0.86, scale), width: px(counterW * 0.12, scale), height: px(counterH * 0.45, scale), backgroundColor: "#1d1f22" }} />
        <View style={{ position: "absolute", left: px(counterX + counterW * 0.52 + counterW * 0.22 * cardPush, scale), top: px(floorY - counterH * 0.14, scale), width: px(counterW * 0.12, scale), height: px(counterH * 0.08, scale), backgroundColor: "#d8cea8", borderWidth: px(1, scale), borderColor: "#665d43" }} />

        {Array.from({ length: 4 }).map((_, r) => {
          const ty = h * 0.5 + r * h * 0.09;
          const shimmer = Math.sin(context.now / 600 + r) * 0.5 + 0.5;
          return (
            <View key={`desk-${r}`} style={{ position: "absolute", left: px(w * 0.18, scale), top: px(ty, scale), width: px(w * 0.3, scale), height: px(h * 0.06, scale), backgroundColor: "#5d4938" }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: px(w * 0.3, scale), height: px(h * 0.018, scale), backgroundColor: `rgba(110,145,165,${0.15 + waterStrength * 0.25 + shimmer * 0.1})` }} />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: px(shelfX - w * 0.012, scale), top: px(shelfY, scale), width: px(w * 0.012, scale), height: px(shelfH, scale), backgroundColor: "#191d22" }} />
        <View style={{ position: "absolute", left: px(shelfX, scale), top: px(shelfY, scale), width: px(shelfW, scale), height: px(shelfH, scale), backgroundColor: "#4f4035" }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={`shelf-row-${i}`} style={{ position: "absolute", left: 0, top: px((i + 1) * (shelfH / 5), scale), width: px(shelfW, scale), height: px(2, scale), backgroundColor: "#2f241d" }} />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <View key={`book-${i}`} style={{ position: "absolute", left: px((i / 14) * shelfW, scale), top: px(shelfH * 0.06, scale), width: px(shelfW / 20, scale), height: px(shelfH * 0.68, scale), backgroundColor: i % 2 === 0 ? "#7b6a5a" : "#8a7968" }} />
          ))}
        </View>

        <View style={{ position: "absolute", left: px(shelfX + shelfW * 0.12, scale), top: px(shelfY + shelfH * 0.8, scale), width: px(shelfW * 0.7, scale), height: px(shelfH * 0.14, scale), backgroundColor: "#3a2e26", borderWidth: px(1, scale), borderColor: "#1f1a16" }}>
          <View style={{ position: "absolute", left: px(2 + tDrawer * shelfW * 0.18, scale), top: px(shelfH * 0.02, scale), width: px(shelfW * 0.06, scale), height: px(shelfH * 0.1, scale), backgroundColor: "#a78f79" }} />
        </View>

        {Array.from({ length: 5 }).map((_, i) => (
          <View
            key={`seep-${i}`}
            style={{
              position: "absolute",
              left: px(shelfX + shelfW * (0.18 + i * 0.12), scale),
              top: px(shelfY + shelfH * 0.92 + Math.sin(context.now / 350 + i) * h * 0.003, scale),
              width: px(shelfW * 0.03, scale),
              height: px(h * (0.01 + tDrawer * 0.03), scale),
              backgroundColor: `rgba(50,80,98,${0.2 + tDrawer * 0.5})`,
            }}
          />
        ))}

        <View style={{ position: "absolute", left: px(doorX, scale), top: px(doorY, scale), width: px(doorW, scale), height: px(doorH, scale), backgroundColor: dockMorph > 0.5 ? "#58493b" : "#453a31", borderWidth: px(3, scale), borderColor: dockMorph > 0.5 ? "#3c3126" : "#2d241d" }}>
          <View style={{ position: "absolute", left: px(doorW * 0.45, scale), top: 0, width: px(seaGap, scale), height: px(doorH, scale), backgroundColor: "#070b10" }} />
          <View style={{ position: "absolute", left: px(doorW * 0.45, scale), top: px(doorH * 0.2 + Math.sin(context.now / 300) * doorH * 0.02, scale), width: px(seaGap, scale), height: px(doorH * 0.08, scale), backgroundColor: `rgba(35,52,70,${0.22 + tDrawer * 0.3 + tDoor * 0.3})` }} />
          <View style={{ position: "absolute", left: px(doorW * 0.45, scale), top: px(doorH * (0.32 + ((context.now % 1200) / 1200) * 0.4), scale), width: px(seaGap, scale), height: px(doorH * 0.02, scale), backgroundColor: "rgba(195,205,214,0.25)" }} />
        </View>

        <View style={{ position: "absolute", left: px(doorX - w * 0.015, scale), top: px(doorY + doorH, scale), width: px(doorW + w * 0.03 + dockMorph * w * 0.09, scale), height: px(h * 0.03, scale), backgroundColor: dockMorph > 0.5 ? "#6a5a48" : "#3b322c" }} />
        {dockMorph > 0.1 &&
          Array.from({ length: 4 }).map((_, i) => (
            <View key={`dock-plank-${i}`} style={{ position: "absolute", left: px(doorX + doorW + i * w * 0.022, scale), top: px(doorY + doorH - h * 0.008, scale), width: px(w * 0.018, scale), height: px(h * 0.05, scale), backgroundColor: i % 2 === 0 ? "#7f6b54" : "#6f5d49" }} />
          ))}

        {Array.from({ length: 14 }).map((_, i) => (
          <View key={`floor-${i}`} style={{ position: "absolute", left: px((i / 14) * w, scale), top: px(floorY, scale), width: px(w / 28, scale), height: px(h * 0.28, scale), backgroundColor: i % 2 === 0 ? "#3e352e" : "#342d27" }} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <View key={`floor-line-${i}`} style={{ position: "absolute", left: 0, top: px(floorY + i * h * 0.03, scale), width: px(w, scale), height: px(1, scale), backgroundColor: "rgba(18,16,14,0.42)" }} />
        ))}

        <View style={{ position: "absolute", left: px(w * 0.14, scale), top: px(h * 0.58, scale), width: px(w * 0.2, scale), height: px(h * 0.28, scale), backgroundColor: "rgba(24,22,20,0.35)" }} />
        <View style={{ position: "absolute", right: px(w * 0.02, scale), top: px(h * 0.18, scale), width: px(w * 0.04, scale), height: px(h * 0.62, scale), backgroundColor: "rgba(20,18,16,0.5)" }} />
      </View>
    </SpriteBox>
  );
}

function TransparentHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }} />
    </SpriteBox>
  );
}

function ShallowTableTide(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const tDrawer = clamp01(flagAge(context, "drawer_opened") / 5000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), overflow: "hidden" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={`wave-${i}`}
            style={{
              position: "absolute",
              left: px(0, scale),
              top: px((i / 6) * h + Math.sin(context.now / 500 + i) * h * 0.03, scale),
              width: px(w, scale),
              height: px(h * 0.08, scale),
              backgroundColor: `rgba(90,126,150,${0.08 + tDrawer * 0.13})`,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

function ClockSecondHandSwim(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const x = cx + Math.sin(context.now / 620) * w * 0.28;
  const y = cy + Math.cos(context.now / 470) * h * 0.22;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale) }}>
        <View style={{ position: "absolute", left: px(x, scale), top: px(y, scale), width: px(w * 0.07, scale), height: px(h * 0.07, scale), borderRadius: px(2, scale), backgroundColor: "rgba(35,54,73,0.7)" }} />
      </View>
    </EffectBox>
  );
}

function PageSeepAndShelfDrift(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const t = clamp01(flagAge(context, "drawer_opened") / 6000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), overflow: "hidden" }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`drip-${i}`}
            style={{
              position: "absolute",
              left: px(w * (0.05 + i * 0.11), scale),
              top: px(h * 0.45 + Math.sin(context.now / 300 + i) * h * 0.02, scale),
              width: px(w * 0.025, scale),
              height: px(h * (0.1 + t * 0.25), scale),
              backgroundColor: `rgba(46,78,99,${0.12 + t * 0.35})`,
            }}
          />
        ))}
        <View style={{ position: "absolute", left: px(w * 0.02 + t * w * 0.12, scale), top: px(h * 0.72, scale), width: px(w * 0.9, scale), height: px(h * 0.08, scale), backgroundColor: "rgba(22,28,34,0.28)" }} />
      </View>
    </EffectBox>
  );
}

function BlackSeaDoorGap(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const t = clamp01((flagAge(context, "drawer_opened") * 0.5 + flagAge(context, "door_approached") * 0.8) / 5200);
  const gap = lerp(w * 0.15, w * 0.52, t);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px((w - gap) * 0.5, scale), top: 0, width: px(gap, scale), height: px(h, scale), backgroundColor: "rgba(5,8,12,0.84)" }}>
        <View style={{ position: "absolute", left: 0, top: px(h * (0.3 + Math.sin(context.now / 350) * 0.06), scale), width: px(gap, scale), height: px(h * 0.12, scale), backgroundColor: "rgba(48,70,90,0.32)" }} />
      </View>
    </EffectBox>
  );
}

function DockFrameRewrite(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const t = clamp01(flagAge(context, "door_approached") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale) }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h * 0.08, scale), backgroundColor: `rgba(98,82,65,${t * 0.8})` }} />
        <View style={{ position: "absolute", left: 0, bottom: 0, width: px(w, scale), height: px(h * 0.1, scale), backgroundColor: `rgba(112,94,74,${t * 0.85})` }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w * 0.1, scale), height: px(h, scale), backgroundColor: `rgba(90,74,58,${t * 0.8})` }} />
        <View style={{ position: "absolute", right: 0, top: 0, width: px(w * 0.1, scale), height: px(h, scale), backgroundColor: `rgba(90,74,58,${t * 0.8})` }} />
        {t > 0.15 &&
          Array.from({ length: 5 }).map((_, i) => (
            <View key={`plank-${i}`} style={{ position: "absolute", left: px(w * 0.12 + i * w * 0.14, scale), top: px(h * 0.85, scale), width: px(w * 0.1, scale), height: px(h * 0.14, scale), backgroundColor: i % 2 === 0 ? "rgba(120,100,79,0.8)" : "rgba(101,84,66,0.78)" }} />
          ))}
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v61-reading-order-extension-v1",
  gameId: "library-tide-drawer-v61-reading-order-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id === "borrow_card_hotspot" || object.sprite === "borrow_card_hotspot") return "接过借书卡";
    if (object.id === "lower_drawer_hotspot" || object.sprite === "lower_drawer_hotspot") return "拉开底层抽屉";
    if (object.id === "door_gap_hotspot" || object.sprite === "door_gap_hotspot") return "走向门缝";
    if (object.id === "clock_inspect_hotspot" || object.sprite === "clock_inspect_hotspot") return "看墙钟";
    return undefined;
  },
  objectSprites: {
    library_reading_room_system: (context) => <ReadingRoomSystem {...context} />,
    borrow_card_hotspot: (context) => <TransparentHotspot {...context} />,
    lower_drawer_hotspot: (context) => <TransparentHotspot {...context} />,
    door_gap_hotspot: (context) => <TransparentHotspot {...context} />,
    clock_inspect_hotspot: (context) => <TransparentHotspot {...context} />,
  },
  effectTypes: {
    shallow_table_tide: (context) => <ShallowTableTide {...context} />,
    clock_second_hand_swim: (context) => <ClockSecondHandSwim {...context} />,
    page_seep_and_shelf_drift: (context) => <PageSeepAndShelfDrift {...context} />,
    black_sea_door_gap: (context) => <BlackSeaDoorGap {...context} />,
    dock_frame_rewrite: (context) => <DockFrameRewrite {...context} />,
  },
};
