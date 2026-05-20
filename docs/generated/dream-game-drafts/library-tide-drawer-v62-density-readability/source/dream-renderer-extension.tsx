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
  return typeof flagsOf(context)[flag] === "number";
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(n: number): number {
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function px(v: number, scale: number): number {
  return v * scale;
}

function ReadingRoomTideSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width;
  const h = object.height;

  const pClock = clamp01(flagAge(context, "clock_inspected") / 2600);
  const pCard = clamp01(flagAge(context, "card_received") / 2200);
  const pDrawer = clamp01(flagAge(context, "drawer_opened") / 4200);
  const pDoor = clamp01(flagAge(context, "door_approached") / 3800);

  const cardReceived = hasFlag(context, "card_received");
  const drawerOpened = hasFlag(context, "drawer_opened");
  const doorApproached = hasFlag(context, "door_approached");

  const shelfDrift = drawerOpened ? lerp(0, w * 0.085, pDrawer) : 0;
  const drawerPull = drawerOpened ? lerp(0, w * 0.04, pDrawer) : 0;
  const seaGap = drawerOpened ? lerp(w * 0.004, w * 0.022, pDrawer) : w * 0.003;
  const dockGrow = doorApproached ? lerp(0, 1, pDoor) : 0;

  const waterJitter = Math.sin(context.now / 420) * h * 0.006 + Math.sin(context.now / 980) * h * 0.004;
  const secondFishX = w * 0.76 + Math.sin(context.now / 430) * w * 0.018 + pClock * w * 0.01;
  const secondFishY = h * 0.17 + Math.cos(context.now / 350) * h * 0.012;

  const cardXStart = w * 0.23;
  const cardXEnd = w * 0.37;
  const cardX = cardReceived ? lerp(cardXStart, cardXEnd, pCard) : cardXStart;

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale), overflow: "hidden", backgroundColor: "#211c18" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: px(w, scale), height: px(h * 0.58, scale), backgroundColor: "#2a2420" }} />
        <View style={{ position: "absolute", left: 0, top: px(h * 0.58, scale), width: px(w, scale), height: px(h * 0.42, scale), backgroundColor: "#3a2c20" }} />

        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={`floor-${i}`}
            style={{
              position: "absolute",
              left: px((i / 14) * w, scale),
              top: px(h * 0.58, scale),
              width: px(w * 0.012, scale),
              height: px(h * 0.42, scale),
              backgroundColor: i % 2 ? "#493526" : "#422f22",
            }}
          />
        ))}

        <View style={{ position: "absolute", left: px(w * 0.04, scale), top: px(h * 0.2, scale), width: px(w * 0.16, scale), height: px(h * 0.31, scale), backgroundColor: "#3d2d22" }} />
        <View style={{ position: "absolute", left: px(w * 0.04, scale), top: px(h * 0.2, scale), width: px(w * 0.16, scale), height: px(h * 0.03, scale), backgroundColor: "#5b4534" }} />

        <View style={{ position: "absolute", left: px(w * 0.108, scale), top: px(h * 0.135, scale), width: px(w * 0.08, scale), height: px(w * 0.08, scale), borderRadius: px(w * 0.04, scale), backgroundColor: "#d7d0c4", borderWidth: px(w * 0.004, scale), borderColor: "#776a5f" }} />
        <View style={{ position: "absolute", left: px(w * 0.146, scale), top: px(h * 0.174, scale), width: px(w * 0.0028, scale), height: px(h * 0.032, scale), backgroundColor: "#3e3630" }} />
        <View style={{ position: "absolute", left: px(secondFishX, scale), top: px(secondFishY, scale), width: px(w * 0.012, scale), height: px(h * 0.005, scale), borderRadius: px(w * 0.003, scale), backgroundColor: "rgba(58,83,98,0.9)" }} />

        {Array.from({ length: 4 }).map((_, row) => {
          const y = h * (0.33 + row * 0.1);
          return (
            <View key={`desk-row-${row}`}>
              <View style={{ position: "absolute", left: px(w * 0.2, scale), top: px(y + waterJitter * (0.4 + row * 0.2), scale), width: px(w * 0.45, scale), height: px(h * 0.042, scale), backgroundColor: "#694c36" }} />
              <View style={{ position: "absolute", left: px(w * 0.2, scale), top: px(y + waterJitter * (0.5 + row * 0.2), scale), width: px(w * 0.45, scale), height: px(h * 0.012, scale), backgroundColor: "rgba(112,148,165,0.35)" }} />
              {Array.from({ length: 6 }).map((__, leg) => (
                <View
                  key={`leg-${row}-${leg}`}
                  style={{
                    position: "absolute",
                    left: px(w * (0.205 + leg * 0.075), scale),
                    top: px(y + h * 0.042, scale),
                    width: px(w * 0.009, scale),
                    height: px(h * 0.055, scale),
                    backgroundColor: "#4b3527",
                  }}
                />
              ))}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: px(w * (0.68 + shelfDrift / w), scale), top: px(h * 0.22, scale), width: px(w * 0.22, scale), height: px(h * 0.5, scale), backgroundColor: "#4a3527" }} />
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`shelf-${i}`} style={{ position: "absolute", left: px(w * (0.682 + shelfDrift / w), scale), top: px(h * (0.24 + i * 0.09), scale), width: px(w * 0.216, scale), height: px(h * 0.01, scale), backgroundColor: "#6b513e" }} />
        ))}
        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={`book-${i}`}
            style={{
              position: "absolute",
              left: px(w * (0.69 + shelfDrift / w) + (i % 9) * w * 0.022, scale),
              top: px(h * (0.255 + Math.floor(i / 9) * 0.18), scale),
              width: px(w * 0.015, scale),
              height: px(h * 0.06, scale),
              backgroundColor: i % 3 === 0 ? "#7b5c44" : i % 3 === 1 ? "#5f6a73" : "#8c725b",
            }}
          />
        ))}

        <View style={{ position: "absolute", left: px(w * (0.695 + shelfDrift / w) + drawerPull, scale), top: px(h * 0.645, scale), width: px(w * 0.19, scale), height: px(h * 0.058, scale), backgroundColor: "#5f4634" }} />
        <View style={{ position: "absolute", left: px(w * (0.78 + shelfDrift / w) + drawerPull, scale), top: px(h * 0.666, scale), width: px(w * 0.018, scale), height: px(h * 0.012, scale), backgroundColor: "#a48465" }} />

        {drawerOpened && (
          <>
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={`seep-${i}`} style={{ position: "absolute", left: px(w * (0.705 + shelfDrift / w) + i * w * 0.03, scale), top: px(h * (0.705 + (i % 2) * 0.01), scale), width: px(w * 0.005, scale), height: px(h * (0.03 + 0.01 * Math.sin(context.now / 400 + i)), scale), backgroundColor: "rgba(80,118,136,0.55)" }} />
            ))}
            <View style={{ position: "absolute", left: px(w * (0.68 + shelfDrift / w), scale), top: px(h * 0.72, scale), width: px(w * 0.22, scale), height: px(h * 0.02, scale), backgroundColor: "rgba(59,84,96,0.45)" }} />
          </>
        )}

        <View style={{ position: "absolute", left: px(w * 0.855, scale), top: px(h * 0.2, scale), width: px(w * 0.095, scale), height: px(h * 0.34, scale), backgroundColor: "#302720", borderWidth: px(w * 0.006, scale), borderColor: "#69513d" }} />
        <View style={{ position: "absolute", left: px(w * 0.899, scale), top: px(h * 0.2, scale), width: px(seaGap, scale), height: px(h * 0.34, scale), backgroundColor: drawerOpened ? "#0a0b10" : "#171513" }} />

        {drawerOpened && (
          <View style={{ position: "absolute", left: px(w * 0.899, scale), top: px(h * (0.36 + Math.sin(context.now / 600) * 0.01), scale), width: px(seaGap, scale), height: px(h * 0.04, scale), backgroundColor: "rgba(22,31,43,0.9)" }} />
        )}

        {cardReceived && (
          <View style={{ position: "absolute", left: px(cardX, scale), top: px(h * 0.226, scale), width: px(w * 0.05, scale), height: px(h * 0.02, scale), backgroundColor: "#d9c7a1", borderWidth: px(w * 0.002, scale), borderColor: "#9b8a6a" }} />
        )}

        <View style={{ position: "absolute", left: px(w * 0.17, scale), top: px(h * 0.202, scale), width: px(w * 0.025, scale), height: px(h * 0.055, scale), backgroundColor: "#4e4238" }} />
        <View style={{ position: "absolute", left: px(w * 0.164 + pCard * w * 0.045, scale), top: px(h * 0.225, scale), width: px(w * 0.04, scale), height: px(h * 0.01, scale), backgroundColor: "#6f5e50" }} />

        <View style={{ position: "absolute", left: px(w * 0.92, scale), top: px(h * 0.1, scale), width: px(w * 0.05, scale), height: px(h * 0.14, scale), backgroundColor: "#2e2a28" }} />
        <View style={{ position: "absolute", left: px(w * 0.925, scale), top: px(h * 0.105, scale), width: px(w * 0.04, scale), height: px(h * 0.13, scale), backgroundColor: doorApproached ? "rgba(219,229,190,0.95)" : "rgba(147,152,136,0.45)" }} />

        {dockGrow > 0 && (
          <>
            <View style={{ position: "absolute", left: px(w * 0.846, scale), top: px(h * 0.535, scale), width: px(w * (0.12 + 0.08 * dockGrow), scale), height: px(h * (0.04 + 0.04 * dockGrow), scale), backgroundColor: "#654a36" }} />
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={`dock-plank-${i}`} style={{ position: "absolute", left: px(w * (0.85 + i * 0.03), scale), top: px(h * 0.54, scale), width: px(w * 0.022, scale), height: px(h * (0.035 + 0.035 * dockGrow), scale), backgroundColor: i % 2 ? "#75563d" : "#5f432f" }} />
            ))}
          </>
        )}

        <View style={{ position: "absolute", left: 0, top: px(h * 0.78, scale), width: px(w * 0.28, scale), height: px(h * 0.22, scale), backgroundColor: "#2f241b" }} />
        <View style={{ position: "absolute", right: 0, top: px(h * 0.8, scale), width: px(w * 0.24, scale), height: px(h * 0.2, scale), backgroundColor: "#2b2119" }} />
      </View>
    </SpriteBox>
  );
}

function HotspotTransparent(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundColor: "transparent" }} />
    </SpriteBox>
  );
}

function ShallowDesktopTide(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale) }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={i} style={{ position: "absolute", left: px((i / 8) * w, scale), top: px(h * (0.25 + 0.08 * Math.sin(context.now / 500 + i)), scale), width: px(w * 0.22, scale), height: px(h * 0.08, scale), backgroundColor: "rgba(116,158,176,0.16)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function ClockSecondHandSwim(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = clamp01(flagAge(context, "clock_inspected") / 2000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale) }}>
        <View style={{ position: "absolute", left: px(w * (0.5 + 0.22 * Math.sin(context.now / 350) * (0.4 + p)), scale), top: px(h * (0.5 + 0.2 * Math.cos(context.now / 390) * (0.4 + p)), scale), width: px(w * 0.24, scale), height: px(h * 0.06, scale), borderRadius: px(h * 0.03, scale), backgroundColor: "rgba(58,86,101,0.8)" }} />
      </View>
    </EffectBox>
  );
}

function PageSeepShelfDrift(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = clamp01(flagAge(context, "drawer_opened") / 3600);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale) }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={{ position: "absolute", left: px(w * (0.08 + i * 0.15 + p * 0.05), scale), top: px(h * (0.2 + (i % 2) * 0.18), scale), width: px(w * 0.02, scale), height: px(h * (0.12 + 0.12 * p), scale), backgroundColor: "rgba(88,126,144,0.4)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function BlackSeaDoorGap(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = clamp01(flagAge(context, "door_approached") / 3200);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale), overflow: "hidden" }}>
        <View style={{ position: "absolute", left: px(w * 0.44, scale), top: px(h * 0.05, scale), width: px(w * (0.03 + 0.22 * p), scale), height: px(h * 0.9, scale), backgroundColor: "rgba(8,10,18,0.92)" }} />
        <View style={{ position: "absolute", left: px(w * 0.44, scale), top: px(h * (0.4 + 0.08 * Math.sin(context.now / 700)), scale), width: px(w * (0.03 + 0.22 * p), scale), height: px(h * 0.09, scale), backgroundColor: "rgba(28,42,56,0.85)" }} />
      </View>
    </EffectBox>
  );
}

function DockframeLighthouseWindow(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width;
  const h = effect.height;
  const p = clamp01(flagAge(context, "door_approached") / 3000);
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", width: px(w, scale), height: px(h, scale) }}>
        <View style={{ position: "absolute", left: px(w * 0.12, scale), top: px(h * 0.7, scale), width: px(w * 0.76, scale), height: px(h * 0.14, scale), backgroundColor: `rgba(111,82,58,${0.25 + 0.45 * p})` }} />
        <View style={{ position: "absolute", left: px(w * 0.8, scale), top: px(h * 0.16, scale), width: px(w * 0.1, scale), height: px(h * 0.28, scale), backgroundColor: `rgba(218,230,188,${0.25 + 0.75 * p})` }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v62-density-readability-extension-v1",
  gameId: "library-tide-drawer-v62-density-readability-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("clock") || object.sprite === "clock_inspect_hotspot") return "看钟";
    if (object.id.includes("card") || object.sprite === "card_receive_hotspot") return "接卡";
    if (object.id.includes("drawer") || object.sprite === "drawer_pull_hotspot") return "拉抽屉";
    if (object.id.includes("door") || object.sprite === "door_approach_hotspot") return "走向门缝";
    return undefined;
  },
  objectSprites: {
    reading_room_tide_system: (context) => <ReadingRoomTideSystem {...context} />,
    clock_inspect_hotspot: (context) => <HotspotTransparent {...context} />,
    card_receive_hotspot: (context) => <HotspotTransparent {...context} />,
    drawer_pull_hotspot: (context) => <HotspotTransparent {...context} />,
    door_approach_hotspot: (context) => <HotspotTransparent {...context} />,
  },
  effectTypes: {
    shallow_desktop_tide: (context) => <ShallowDesktopTide {...context} />,
    clock_second_hand_swim: (context) => <ClockSecondHandSwim {...context} />,
    page_seep_and_shelf_drift: (context) => <PageSeepShelfDrift {...context} />,
    black_sea_door_gap: (context) => <BlackSeaDoorGap {...context} />,
    dockframe_lighthouse_window: (context) => <DockframeLighthouseWindow {...context} />,
  },
};
