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
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {}) as Record<string, number>;
}

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return Object.prototype.hasOwnProperty.call(flagsOf(context), flag);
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

function ReadingRoomTideSystem(context: DreamObjectRenderContext) {
  const { scale, object } = context;
  const W = object.width * scale;
  const H = object.height * scale;

  const cardTaken = hasFlag(context, "card_taken");
  const drawerOpened = hasFlag(context, "drawer_opened");
  const doorApproached = hasFlag(context, "door_approached_with_card");

  const cardPushP = cardTaken ? clamp01(flagAge(context, "card_taken") / 1400) : 0;
  const drawerP = drawerOpened ? clamp01(flagAge(context, "drawer_opened") / 5200) : 0;
  const doorP = doorApproached ? clamp01(flagAge(context, "door_approached_with_card") / 5000) : 0;

  const tidePulse = (Math.sin(context.now / 450) + 1) * 0.5;
  const secondSwim = (Math.sin(context.now / 380) + 1) * 0.5;
  const lighthousePulse = 0.45 + 0.55 * ((Math.sin(context.now / 1100) + 1) * 0.5);

  const roomTop = H * 0.06;
  const floorTop = H * 0.62;

  const counter = { x: W * 0.03, y: H * 0.46, w: W * 0.2, h: H * 0.2 };
  const clock = { x: W * 0.38, y: H * 0.1, w: W * 0.1, h: H * 0.16 };
  const door = { x: W * 0.76, y: H * 0.2, w: W * 0.18, h: H * 0.5 };
  const shelfBaseX = W * 0.58 + drawerP * (W * 0.07);
  const shelf = { x: shelfBaseX, y: H * 0.26, w: W * 0.16, h: H * 0.4 };
  const drawer = { x: shelf.x + W * 0.01, y: shelf.y + shelf.h * 0.74, w: shelf.w * 0.9, h: shelf.h * 0.18 };

  const cardX0 = counter.x + counter.w * 0.24;
  const cardX1 = counter.x + counter.w * 0.68;
  const cardX = cardX0 + (cardX1 - cardX0) * cardPushP;

  const doorGapW = Math.max(W * 0.006, door.w * 0.06 + doorP * door.w * 0.55);

  return (
    <SpriteBox context={context}>
      <View style={{ width: W, height: H, overflow: "hidden", backgroundColor: "#14120f" }}>
        <View style={{ position: "absolute", left: 0, top: roomTop, width: W, height: floorTop - roomTop, backgroundColor: "#2a241f" }} />
        <View style={{ position: "absolute", left: 0, top: floorTop, width: W, height: H - floorTop, backgroundColor: "#3b2d1f" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View key={`floor-${i}`} style={{ position: "absolute", left: i * (W / 18), top: floorTop, width: Math.max(1, W * 0.004), height: H - floorTop, backgroundColor: i % 2 === 0 ? "#4e3a29" : "#463423" }} />
        ))}

        {Array.from({ length: 4 }).map((_, row) => {
          const y = H * (0.36 + row * 0.1);
          const depth = 1 - row * 0.16;
          const tableW = W * 0.36 * depth;
          const tableX = W * 0.22 - (tableW - W * 0.26) * 0.5;
          const wave = (0.004 + (cardTaken ? 0.008 : 0.003) + drawerP * 0.007) * H * tidePulse;
          return (
            <View key={`table-${row}`} style={{ position: "absolute", left: tableX, top: y, width: tableW, height: H * 0.055 }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: tableW, height: H * 0.02, backgroundColor: "#6c533b" }} />
              <View style={{ position: "absolute", left: 0, top: wave, width: tableW, height: H * 0.012, backgroundColor: "rgba(120,170,180,0.28)" }} />
              {Array.from({ length: 6 }).map((__, c) => (
                <View key={`leg-${row}-${c}`} style={{ position: "absolute", left: tableW * (0.05 + c * 0.16), top: H * 0.02, width: Math.max(1, W * 0.005), height: H * 0.04, backgroundColor: "#4a3727" }} />
              ))}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: counter.x, top: counter.y, width: counter.w, height: counter.h, backgroundColor: "#4a3726" }} />
        <View style={{ position: "absolute", left: counter.x, top: counter.y, width: counter.w, height: H * 0.03, backgroundColor: "#6d5239" }} />
        <View style={{ position: "absolute", left: counter.x + counter.w * 0.12, top: counter.y - H * 0.11, width: counter.w * 0.3, height: H * 0.11, backgroundColor: "#24201d" }} />
        <View style={{ position: "absolute", left: counter.x + counter.w * 0.2, top: counter.y - H * 0.07, width: counter.w * 0.14, height: H * 0.06, backgroundColor: "#191816" }} />
        <View style={{ position: "absolute", left: cardX, top: counter.y + H * 0.01, width: W * 0.045, height: H * 0.018, backgroundColor: "#d2c2a4" }} />

        <View style={{ position: "absolute", left: clock.x, top: clock.y, width: clock.w, height: clock.h, backgroundColor: "#3a2f25", borderRadius: clock.w * 0.05 }} />
        <View style={{ position: "absolute", left: clock.x + clock.w * 0.15, top: clock.y + clock.h * 0.13, width: clock.w * 0.7, height: clock.w * 0.7, borderRadius: clock.w * 0.35, backgroundColor: "#e8dfcb" }} />
        <View style={{ position: "absolute", left: clock.x + clock.w * 0.5 - W * 0.003, top: clock.y + clock.h * 0.2, width: W * 0.006, height: clock.w * 0.23, backgroundColor: "#2f2923" }} />
        <View style={{ position: "absolute", left: clock.x + clock.w * 0.5, top: clock.y + clock.h * 0.47, width: clock.w * 0.18, height: W * 0.005, backgroundColor: "#2f2923" }} />
        <View
          style={{
            position: "absolute",
            left: clock.x + clock.w * (0.27 + 0.36 * secondSwim),
            top: clock.y + clock.h * (0.25 + 0.2 * (1 - secondSwim)),
            width: W * 0.004,
            height: clock.w * 0.19,
            backgroundColor: "rgba(30,50,70,0.75)",
            transform: [{ rotate: `${-25 + secondSwim * 80}deg` }],
          }}
        />
        <View style={{ position: "absolute", left: clock.x + clock.w * 0.12, top: clock.y + clock.h * 0.1, width: clock.w * 0.76, height: clock.w * 0.76, borderRadius: clock.w * 0.38, backgroundColor: "rgba(160,190,210,0.1)" }} />

        <View style={{ position: "absolute", left: shelf.x, top: shelf.y, width: shelf.w, height: shelf.h, backgroundColor: "#4b3827" }} />
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={`shelf-plank-${i}`} style={{ position: "absolute", left: shelf.x + W * 0.004, top: shelf.y + shelf.h * (0.12 + i * 0.21), width: shelf.w - W * 0.008, height: H * 0.012, backgroundColor: "#6a4f38" }} />
        ))}
        {Array.from({ length: 30 }).map((_, i) => {
          const row = Math.floor(i / 8);
          const col = i % 8;
          const bx = shelf.x + W * 0.01 + col * (shelf.w * 0.11);
          const by = shelf.y + shelf.h * (0.03 + row * 0.21);
          return <View key={`book-${i}`} style={{ position: "absolute", left: bx, top: by, width: shelf.w * 0.08, height: shelf.h * 0.12, backgroundColor: i % 3 === 0 ? "#7f5f44" : i % 3 === 1 ? "#6b7a62" : "#5b6278" }} />;
        })}

        <View style={{ position: "absolute", left: drawer.x, top: drawer.y, width: drawer.w, height: drawer.h, backgroundColor: "#5e4631" }} />
        <View style={{ position: "absolute", left: drawer.x + drawer.w * 0.5 - W * 0.012, top: drawer.y + drawer.h * 0.45, width: W * 0.024, height: H * 0.01, backgroundColor: "#c7ad83" }} />
        <View style={{ position: "absolute", left: drawer.x, top: drawer.y, width: drawer.w * (0.06 + 0.42 * drawerP), height: drawer.h, backgroundColor: "#3e3023" }} />
        <View style={{ position: "absolute", left: drawer.x + drawer.w * 0.06, top: drawer.y + drawer.h * 0.12, width: drawer.w * 0.36, height: drawer.h * 0.72, backgroundColor: "rgba(25,25,28,0.65)" }} />
        {Array.from({ length: 7 }).map((_, i) => (
          <View key={`seep-${i}`} style={{ position: "absolute", left: shelf.x + shelf.w * (0.08 + i * 0.12), top: shelf.y + shelf.h * (0.16 + (i % 3) * 0.2), width: W * 0.004, height: H * (0.01 + drawerP * 0.024), backgroundColor: `rgba(80,120,140,${0.15 + drawerP * 0.5})` }} />
        ))}

        <View style={{ position: "absolute", left: door.x, top: door.y, width: door.w, height: door.h, backgroundColor: "#3b2d20" }} />
        <View style={{ position: "absolute", left: door.x + door.w * 0.06, top: door.y + door.h * 0.03, width: door.w * 0.88, height: door.h * 0.94, borderWidth: Math.max(1, W * 0.004), borderColor: "#6a5038" }} />
        <View style={{ position: "absolute", left: door.x + door.w * 0.5 - doorGapW * 0.5, top: door.y + door.h * 0.06, width: doorGapW, height: door.h * 0.9, backgroundColor: "rgba(3,4,8,0.95)" }} />
        <View style={{ position: "absolute", left: door.x + door.w * 0.5 - doorGapW * 0.5, top: door.y + door.h * (0.2 + 0.55 * tidePulse), width: doorGapW, height: H * 0.02, backgroundColor: "rgba(35,55,75,0.45)" }} />

        {doorApproached && (
          <>
            <View style={{ position: "absolute", left: door.x - door.w * 0.08, top: door.y - H * 0.03, width: door.w * 1.16, height: door.h * 1.04, borderWidth: Math.max(1, W * 0.008), borderColor: "#7a5d3f" }} />
            <View style={{ position: "absolute", left: door.x + door.w * 0.18, top: door.y + door.h * 0.95, width: door.w * (0.62 + 0.8 * doorP), height: H * 0.05, backgroundColor: "#5f482f" }} />
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={`dockplank-${i}`} style={{ position: "absolute", left: door.x + door.w * 0.2 + i * door.w * 0.16, top: door.y + door.h * 0.95, width: door.w * 0.12, height: H * 0.05, backgroundColor: i % 2 ? "#6c5238" : "#59432f" }} />
            ))}
            <View style={{ position: "absolute", left: door.x + door.w * 0.5, top: door.y + door.h * 0.16, width: W * 0.12, height: H * 0.18, backgroundColor: `rgba(220,230,180,${0.2 + 0.5 * lighthousePulse})` }} />
          </>
        )}

        <View style={{ position: "absolute", left: 0, top: 0, width: W, height: H * 0.04, backgroundColor: "rgba(0,0,0,0.28)" }} />
        <View style={{ position: "absolute", left: 0, top: H * 0.9, width: W, height: H * 0.1, backgroundColor: "rgba(0,0,0,0.22)" }} />

        <Text style={{ position: "absolute", left: -9999, top: -9999, color: "transparent" }}>reading_room_tide_system</Text>
      </View>
    </SpriteBox>
  );
}

function InvisibleHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ flex: 1, backgroundColor: "transparent" }} />
    </SpriteBox>
  );
}

function shallowTableTide(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = 0.3 + 0.7 * ((Math.sin(context.now / 500) + 1) * 0.5);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={i} style={{ position: "absolute", left: 0, top: h * (0.15 + i * 0.22) + h * 0.03 * p, width: w, height: h * 0.06, backgroundColor: "rgba(95,145,165,0.2)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function clockGlassSwim(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = (Math.sin(context.now / 380) + 1) * 0.5;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: w * 0.45 + w * 0.15 * t, top: h * 0.2 + h * 0.3 * (1 - t), width: Math.max(1, w * 0.04), height: h * 0.45, backgroundColor: "rgba(40,70,95,0.7)", transform: [{ rotate: `${-30 + 80 * t}deg` }] }} />
      </View>
    </EffectBox>
  );
}

function pageSeepAndShelfDrift(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = clamp01(flagAge(context, "drawer_opened") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={`s-${i}`} style={{ position: "absolute", left: w * (0.08 + i * 0.085) + w * 0.05 * p, top: h * (0.12 + (i % 4) * 0.18), width: Math.max(1, w * 0.012), height: h * (0.06 + p * 0.18), backgroundColor: `rgba(70,120,145,${0.2 + 0.45 * p})` }} />
        ))}
      </View>
    </EffectBox>
  );
}

function blackSeaPageSound(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = clamp01(flagAge(context, "door_approached_with_card") / 5000);
  const wave = (Math.sin(context.now / 520) + 1) * 0.5;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: h * (0.2 - 0.12 * p), width: w, height: h * (0.86 + 0.18 * p), backgroundColor: "rgba(4,7,14,0.72)" }} />
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={i} style={{ position: "absolute", left: w * (0.08 + i * 0.18), top: h * (0.28 + i * 0.08) + h * 0.04 * wave, width: w * 0.2, height: h * 0.015, backgroundColor: "rgba(120,130,155,0.22)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function doorframeDockRewrite(context: DreamEffectRenderContext) {
  const { scale, effect } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = clamp01(flagAge(context, "door_approached_with_card") / 5000);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: w * 0.08, top: h * 0.06, width: w * 0.84, height: h * 0.88, borderWidth: Math.max(1, w * 0.03), borderColor: `rgba(120,92,62,${0.25 + p * 0.6})` }} />
        <View style={{ position: "absolute", left: w * 0.25, top: h * 0.86, width: w * (0.5 + 0.55 * p), height: h * 0.12, backgroundColor: "rgba(98,74,50,0.75)" }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v623-stream-retest-extension-v1",
  gameId: "library-tide-drawer-v623-stream-retest-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id === "card_hotspot" || object.sprite === "card_hotspot") return "接过借书卡";
    if (object.id === "clock_inspect_hotspot" || object.sprite === "clock_inspect_hotspot") return "看墙钟";
    if (object.id === "desk_water_inspect_hotspot" || object.sprite === "desk_water_inspect_hotspot") return "看桌面水纹";
    if (object.id === "drawer_hotspot" || object.sprite === "drawer_hotspot") return "拉开底层抽屉";
    if (object.id === "door_gap_hotspot" || object.sprite === "door_gap_hotspot") return "持卡靠近门缝";
    return undefined;
  },
  objectSprites: {
    reading_room_tide_system: (context) => <ReadingRoomTideSystem {...context} />,
    card_hotspot: (context) => <InvisibleHotspot {...context} />,
    clock_inspect_hotspot: (context) => <InvisibleHotspot {...context} />,
    desk_water_inspect_hotspot: (context) => <InvisibleHotspot {...context} />,
    drawer_hotspot: (context) => <InvisibleHotspot {...context} />,
    door_gap_hotspot: (context) => <InvisibleHotspot {...context} />,
  },
  effectTypes: {
    shallow_table_tide: (context) => shallowTableTide(context),
    clock_glass_swim: (context) => clockGlassSwim(context),
    page_seep_and_shelf_drift: (context) => pageSeepAndShelfDrift(context),
    black_sea_page_sound: (context) => blackSeaPageSound(context),
    doorframe_dock_rewrite: (context) => doorframeDockRewrite(context),
  },
};
