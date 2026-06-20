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

function hasFlag(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean {
  return typeof flagsOf(context)[flag] === "number";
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

function progressMs(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string, ms: number): number {
  return clamp01(flagAge(context, flag) / ms);
}

function px(v: number, scale: number): number {
  return v * scale;
}

function hotspotTransparent(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function ReadingRoomTideSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const pCard = progressMs(context, "card_received", 1200);
  const pDrawer = progressMs(context, "drawer_opened", 3200);
  const pDoor = progressMs(context, "door_approached_with_card", 2600);
  const pClock = hasFlag(context, "clock_observed") ? progressMs(context, "clock_observed", 900) : 0;
  const deskObserved = hasFlag(context, "desks_observed");

  const floorTop = h * 0.62;
  const backWallTop = h * 0.12;

  const shelfBaseX = w * 0.56 + w * 0.08 * pDrawer;
  const shelfBaseY = h * 0.34;
  const shelfW = w * 0.31;
  const shelfH = h * 0.36;

  const doorX = w * 0.80;
  const doorY = h * 0.21;
  const doorW = w * 0.13;
  const doorH = h * 0.56;

  const counterX = w * 0.10;
  const counterY = h * 0.49;
  const counterW = w * 0.22;
  const counterH = h * 0.18;

  const clockX = w * 0.47;
  const clockY = h * 0.17;
  const clockR = Math.min(w, h) * 0.05;

  const seaVisible = pDrawer > 0.35 || hasFlag(context, "door_gap_observed") || hasFlag(context, "door_approached_with_card");
  const seaRise = pDoor;

  const secSwim = Math.sin(context.now / 280) * 0.9 + Math.cos(context.now / 520) * 0.6;
  const deskWave = deskObserved ? Math.sin(context.now / 380) * 0.004 : Math.sin(context.now / 600) * 0.002;

  const drawerOpen = pDrawer;
  const drawerW = shelfW * 0.78;
  const drawerH = shelfH * 0.16;
  const drawerX = shelfBaseX + shelfW * 0.10;
  const drawerY = shelfBaseY + shelfH * 0.78;
  const drawerPull = drawerW * 0.28 * drawerOpen;

  const cardHeld = hasFlag(context, "card_received");

  const dockPlankLen = doorW * (0.15 + 1.15 * pDoor);

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), overflow: "hidden", backgroundColor: "#1a1715" }}>
        <View style={{ position: "absolute", left: 0, top: px(backWallTop, scale), width: px(w, scale), height: px(floorTop - backWallTop, scale), backgroundColor: "#2b2521" }} />

        <View style={{ position: "absolute", left: 0, top: px(floorTop, scale), width: px(w, scale), height: px(h - floorTop, scale), backgroundColor: "#3a2f27" }} />
        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={`floor-${i}`}
            style={{
              position: "absolute",
              left: px((i / 14) * w, scale),
              top: px(floorTop + ((i % 2) * 0.01 + i * 0.004) * h, scale),
              width: px(w * 0.09, scale),
              height: px(h * 0.38, scale),
              backgroundColor: i % 2 === 0 ? "#46372d" : "#4f3f34",
            }}
          />
        ))}

        {[0, 1, 2].map((r) => {
          const rowY = floorTop - h * (0.06 + r * 0.11);
          return (
            <View key={`desk-${r}`} style={{ position: "absolute", left: px(w * (0.18 + r * 0.19), scale), top: px(rowY, scale), width: px(w * 0.25, scale), height: px(h * 0.15, scale) }}>
              <View style={{ position: "absolute", left: 0, top: 0, width: px(w * 0.25, scale), height: px(h * 0.04, scale), backgroundColor: "#6a503e" }} />
              <View
                style={{
                  position: "absolute",
                  left: px(w * 0.006, scale),
                  top: px(h * 0.006 + deskWave * h, scale),
                  width: px(w * 0.238, scale),
                  height: px(h * 0.028, scale),
                  backgroundColor: "rgba(120,155,170,0.40)",
                }}
              />
              {[0.02, 0.20].map((lx, idx) => (
                <View key={`leg-${idx}`} style={{ position: "absolute", left: px(w * lx, scale), top: px(h * 0.04, scale), width: px(w * 0.015, scale), height: px(h * 0.11, scale), backgroundColor: "#5a4334" }} />
              ))}
              {[0.14, 0.33].map((cx, idx) => (
                <View key={`chair-${idx}`} style={{ position: "absolute", left: px(w * cx, scale), top: px(h * 0.045, scale), width: px(w * 0.05, scale), height: px(h * 0.085, scale), backgroundColor: idx % 2 ? "#4b3a2d" : "#574334" }} />
              ))}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: px(counterX, scale), top: px(counterY, scale), width: px(counterW, scale), height: px(counterH, scale), backgroundColor: "#4e392c" }} />
        <View style={{ position: "absolute", left: px(counterX, scale), top: px(counterY - h * 0.03, scale), width: px(counterW, scale), height: px(h * 0.03, scale), backgroundColor: "#6a4d3a" }} />
        <View style={{ position: "absolute", left: px(counterX + counterW * 0.35, scale), top: px(counterY - h * 0.11, scale), width: px(counterW * 0.20, scale), height: px(h * 0.08, scale), backgroundColor: "#2f2a2a" }} />
        <View style={{ position: "absolute", left: px(counterX + counterW * 0.30 + pCard * counterW * 0.42, scale), top: px(counterY - h * 0.015, scale), width: px(counterW * 0.15, scale), height: px(h * 0.02, scale), backgroundColor: "#c9b48e" }} />

        <View style={{ position: "absolute", left: px(clockX - clockR, scale), top: px(clockY - clockR, scale), width: px(clockR * 2, scale), height: px(clockR * 2, scale), borderRadius: px(clockR, scale), backgroundColor: "#d9d4c8", borderWidth: px(2, scale), borderColor: "#8c816d" }} />
        <View style={{ position: "absolute", left: px(clockX - px(1, 1), scale), top: px(clockY - clockR * 0.72, scale), width: px(2, scale), height: px(clockR * 0.72, scale), backgroundColor: "#4a4640" }} />
        <View style={{ position: "absolute", left: px(clockX, scale), top: px(clockY - px(1, 1), scale), width: px(clockR * 0.65, scale), height: px(2, scale), backgroundColor: "#4a4640" }} />
        <View
          style={{
            position: "absolute",
            left: px(clockX + Math.cos(context.now / 430 + pClock) * clockR * 0.55 + secSwim - 1.5, scale),
            top: px(clockY + Math.sin(context.now / 460 + pClock * 1.3) * clockR * 0.35 - 1.5, scale),
            width: px(3, scale),
            height: px(7, scale),
            backgroundColor: "#2f6f80",
          }}
        />
        <View style={{ position: "absolute", left: px(clockX - clockR * 0.82, scale), top: px(clockY - clockR * 0.82, scale), width: px(clockR * 1.64, scale), height: px(clockR * 1.64, scale), borderRadius: px(clockR * 0.82, scale), borderWidth: px(1, scale), borderColor: "rgba(170,205,220,0.35)" }} />

        <View style={{ position: "absolute", left: px(shelfBaseX, scale), top: px(shelfBaseY, scale), width: px(shelfW, scale), height: px(shelfH, scale), backgroundColor: "#3f3127" }} />
        {[0, 1, 2, 3].map((i) => (
          <View key={`shelf-board-${i}`} style={{ position: "absolute", left: px(shelfBaseX, scale), top: px(shelfBaseY + shelfH * (0.08 + i * 0.22), scale), width: px(shelfW, scale), height: px(shelfH * 0.03, scale), backgroundColor: "#5b4536" }} />
        ))}
        {Array.from({ length: 20 }).map((_, i) => {
          const bw = shelfW * 0.03;
          return (
            <View
              key={`book-${i}`}
              style={{
                position: "absolute",
                left: px(shelfBaseX + shelfW * 0.04 + i * bw * 1.4, scale),
                top: px(shelfBaseY + shelfH * (0.14 + (i % 3) * 0.18), scale),
                width: px(bw, scale),
                height: px(shelfH * (0.16 + (i % 2) * 0.03), scale),
                backgroundColor: i % 3 === 0 ? "#8e6c4f" : i % 3 === 1 ? "#74604a" : "#5d4f42",
              }}
            />
          );
        })}

        <View style={{ position: "absolute", left: px(drawerX + drawerPull, scale), top: px(drawerY, scale), width: px(drawerW, scale), height: px(drawerH, scale), backgroundColor: "#6b533f", borderWidth: px(1, scale), borderColor: "#4f3c2e" }} />
        <View style={{ position: "absolute", left: px(drawerX + drawerPull + drawerW * 0.44, scale), top: px(drawerY + drawerH * 0.42, scale), width: px(drawerW * 0.12, scale), height: px(drawerH * 0.2, scale), backgroundColor: "#b68b52" }} />

        {pDrawer > 0.12 &&
          Array.from({ length: 5 }).map((_, i) => (
            <View
              key={`seep-${i}`}
              style={{
                position: "absolute",
                left: px(drawerX + drawerPull + drawerW * (0.1 + i * 0.18), scale),
                top: px(drawerY + drawerH, scale),
                width: px(2, scale),
                height: px(h * (0.02 + 0.05 * pDrawer) * (0.6 + (i % 2) * 0.4), scale),
                backgroundColor: "rgba(45,78,88,0.65)",
              }}
            />
          ))}

        <View style={{ position: "absolute", left: px(doorX, scale), top: px(doorY, scale), width: px(doorW, scale), height: px(doorH, scale), backgroundColor: "#3d2f25", borderWidth: px(2, scale), borderColor: "#7a6049" }} />
        <View style={{ position: "absolute", left: px(doorX + doorW * 0.47, scale), top: px(doorY + doorH * 0.02, scale), width: px(doorW * 0.06, scale), height: px(doorH * 0.96, scale), backgroundColor: "#161518" }} />

        {seaVisible && (
          <View
            style={{
              position: "absolute",
              left: px(doorX + doorW * 0.48, scale),
              top: px(doorY + doorH * (0.78 - seaRise * 0.22), scale),
              width: px(doorW * 0.04, scale),
              height: px(doorH * (0.20 + seaRise * 0.20), scale),
              backgroundColor: "#0c1016",
            }}
          />
        )}

        {pDoor > 0.05 && (
          <View style={{ position: "absolute", left: px(doorX + doorW * 0.1, scale), top: px(doorY + doorH - h * 0.015, scale), width: px(dockPlankLen, scale), height: px(h * 0.03, scale), backgroundColor: "#6b543f" }} />
        )}

        {[0, 1, 2].map((i) => (
          <View key={`window-col-${i}`} style={{ position: "absolute", left: px(w * (0.90 + i * 0.025), scale), top: px(h * 0.15, scale), width: px(w * 0.018, scale), height: px(h * 0.12, scale), backgroundColor: pDoor > 0.6 ? "#e1dcae" : "#6a6f76" }} />
        ))}

        <View style={{ position: "absolute", left: 0, top: px(floorTop - h * 0.04, scale), width: px(w * 0.25, scale), height: px(h * 0.18, scale), backgroundColor: "#2e261f" }} />

        {cardHeld && (
          <View style={{ position: "absolute", left: px(w * 0.47, scale), top: px(h * 0.77, scale), width: px(w * 0.06, scale), height: px(h * 0.03, scale), backgroundColor: "#ccb78f", borderWidth: px(1, scale), borderColor: "#927b58" }} />
        )}
      </View>
    </SpriteBox>
  );
}

function HeldLibraryCard(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h, scale), backgroundColor: "#d4c098", borderWidth: px(1, scale), borderColor: "#8f7854" }} />
      <View style={{ position: "absolute", left: px(w * 0.08, scale), top: px(h * 0.25, scale), width: px(w * 0.84, scale), height: px(h * 0.08, scale), backgroundColor: "#9e8663" }} />
      <Text style={{ position: "absolute", left: px(w * 0.12, scale), top: px(h * 0.45, scale), color: "#5a4834", fontSize: px(Math.max(7, h * 0.28), scale) }}>借书卡</Text>
    </SpriteBox>
  );
}

function tabletopShallowTide(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const phase = context.now / 350;
  return (
    <EffectBox context={context}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View
          key={`tw-${i}`}
          style={{
            position: "absolute",
            left: px((i * 0.16 + ((Math.sin(phase + i) + 1) * 0.03)) * w, scale),
            top: px((0.2 + (i % 2) * 0.22) * h, scale),
            width: px(w * 0.26, scale),
            height: px(h * 0.16, scale),
            backgroundColor: "rgba(136,176,190,0.20)",
          }}
        />
      ))}
    </EffectBox>
  );
}

function clockGlassSwim(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const x = w * 0.5 + Math.cos(context.now / 420) * w * 0.22;
  const y = h * 0.5 + Math.sin(context.now / 500) * h * 0.18;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(x - w * 0.03, scale), top: px(y - h * 0.10, scale), width: px(w * 0.06, scale), height: px(h * 0.2, scale), backgroundColor: "rgba(36,104,124,0.75)" }} />
      <View style={{ position: "absolute", left: px(w * 0.06, scale), top: px(h * 0.06, scale), width: px(w * 0.88, scale), height: px(h * 0.88, scale), borderWidth: px(1, scale), borderColor: "rgba(170,205,220,0.35)", borderRadius: px(Math.min(w, h) * 0.44, scale) }} />
    </EffectBox>
  );
}

function cardCounterSlide(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = progressMs(context, "card_received", 1200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(w * (0.08 + p * 0.72), scale), top: px(h * 0.45, scale), width: px(w * 0.18, scale), height: px(h * 0.22, scale), backgroundColor: "#ccb690", borderWidth: px(1, scale), borderColor: "#8e7755" }} />
    </EffectBox>
  );
}

function drawerPageSeep(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = progressMs(context, "drawer_opened", 3000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(w * (0.12 + p * 0.20), scale), top: px(h * 0.25, scale), width: px(w * 0.62, scale), height: px(h * 0.32, scale), backgroundColor: "#6e5641" }} />
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={`drip-${i}`} style={{ position: "absolute", left: px(w * (0.2 + i * 0.09 + p * 0.16), scale), top: px(h * 0.57, scale), width: px(2, scale), height: px(h * (0.10 + (i % 3) * 0.08) * p, scale), backgroundColor: "rgba(42,80,92,0.75)" }} />
      ))}
    </EffectBox>
  );
}

function doorBlackSeaDock(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = progressMs(context, "door_approached_with_card", 2400);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: px(w * 0.44, scale), top: px(h * (0.70 - 0.18 * p), scale), width: px(w * 0.12, scale), height: px(h * (0.22 + 0.20 * p), scale), backgroundColor: "#0b1016" }} />
      <View style={{ position: "absolute", left: px(w * 0.16, scale), top: px(h * 0.88, scale), width: px(w * (0.20 + 0.52 * p), scale), height: px(h * 0.09, scale), backgroundColor: "#6b543f" }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v621-anchored-density-extension-v1",
  gameId: "library-tide-drawer-v621-anchored-density-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("desk") || object.sprite === "desk_surface_hotspot") return "观察桌面";
    if (object.id.includes("clock") || object.sprite === "clock_inspect_hotspot") return "看墙钟";
    if (object.id.includes("administrator") || object.sprite === "administrator_card_hotspot") return "接借书卡";
    if (object.id.includes("drawer") || object.sprite === "lower_drawer_hotspot") return "拉开抽屉";
    if (object.id.includes("door") || object.sprite === "door_gap_hotspot") return "走向门缝";
    if (object.id.includes("threshold") || object.sprite === "threshold_stop_marker") return "停在门边";
    if (object.sprite === "held_library_card") return "查看借书卡";
    return undefined;
  },
  objectSprites: {
    reading_room_tide_system: (context) => ReadingRoomTideSystem(context),
    desk_surface_hotspot: (context) => hotspotTransparent(context),
    clock_inspect_hotspot: (context) => hotspotTransparent(context),
    administrator_card_hotspot: (context) => hotspotTransparent(context),
    lower_drawer_hotspot: (context) => hotspotTransparent(context),
    door_gap_hotspot: (context) => hotspotTransparent(context),
    threshold_stop_marker: (context) => hotspotTransparent(context),
    held_library_card: (context) => HeldLibraryCard(context),
  },
  effectTypes: {
    tabletop_shallow_tide: (context) => tabletopShallowTide(context),
    clock_glass_swim: (context) => clockGlassSwim(context),
    card_counter_slide: (context) => cardCounterSlide(context),
    drawer_page_seep: (context) => drawerPageSeep(context),
    door_black_sea_dock: (context) => doorBlackSeaDock(context),
  },
};
