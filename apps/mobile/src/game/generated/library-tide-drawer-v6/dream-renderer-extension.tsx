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

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const flags = flagsOf(context);
  const startedAt = flags[flag];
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

function ReadingRoomTideSystem(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const hasCard = hasFlag(context, "card_received");
  const hasDrawer = hasFlag(context, "drawer_opened");
  const hasShelf = hasFlag(context, "shelf_adrift") || hasDrawer;
  const hasDoor = hasFlag(context, "door_approached_with_card");

  const cardPush = clamp01(flagAge(context, "card_received") / 1300);
  const drawerProg = clamp01(flagAge(context, "drawer_opened") / 2400);
  const shelfProg = clamp01(flagAge(context, "shelf_adrift") / 5200);
  const doorProg = clamp01(flagAge(context, "door_approached_with_card") / 3200);

  const secSwim = ((context.now / 1000) % 3) / 3;
  const waterOsc = Math.sin(context.now / 700) * 0.5 + Math.sin(context.now / 1400) * 0.3;

  const deskTop = Math.floor(h * 0.56);
  const floorTop = Math.floor(h * 0.72);
  const counterW = Math.floor(w * 0.2);
  const doorX = Math.floor(w * 0.82);
  const doorW = Math.floor(w * 0.12);
  const doorH = Math.floor(h * 0.45);
  const doorY = floorTop - doorH;
  const shelfBaseX = Math.floor(w * 0.56);
  const shelfW = Math.floor(w * 0.24);
  const shelfOffset = Math.floor((hasShelf ? Math.max(drawerProg * 0.35, shelfProg) : 0) * w * 0.07);

  const cardStartX = Math.floor(counterW * 0.42);
  const cardEndX = Math.floor(counterW * 0.8);
  const cardX = hasCard ? Math.floor(cardStartX + (cardEndX - cardStartX) * cardPush) : cardStartX;

  const seamOpen = Math.floor((hasDoor ? doorProg : hasShelf ? 0.2 + drawerProg * 0.2 : 0) * doorW * 0.45);

  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden", backgroundColor: "#1f1c1a" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: "#2b2623" }} />

        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={`floor-${i}`}
            style={{
              position: "absolute",
              left: Math.floor((w / 12) * i),
              top: floorTop,
              width: Math.floor(w / 12) - 1,
              height: h - floorTop,
              backgroundColor: i % 2 ? "#4a3628" : "#3e2e23"
            }}
          />
        ))}

        <View style={{ position: "absolute", left: 0, top: floorTop, width: w, height: 2 * scale, backgroundColor: "#5b4939" }} />

        <View style={{ position: "absolute", left: 0, top: 0, width: counterW, height: floorTop, backgroundColor: "#3a2f27" }} />
        <View style={{ position: "absolute", left: 0, top: Math.floor(h * 0.5), width: counterW, height: Math.floor(h * 0.22), backgroundColor: "#4e3b2d" }} />
        <View style={{ position: "absolute", left: 0, top: Math.floor(h * 0.5), width: counterW, height: 3 * scale, backgroundColor: "#775942" }} />

        <View style={{ position: "absolute", left: Math.floor(counterW * 0.16), top: Math.floor(h * 0.43), width: Math.floor(counterW * 0.18), height: Math.floor(h * 0.07), backgroundColor: "#77624f" }} />
        <View style={{ position: "absolute", left: Math.floor(counterW * 0.12), top: Math.floor(h * 0.39), width: Math.floor(counterW * 0.26), height: Math.floor(h * 0.05), backgroundColor: "#8a6f5a" }} />
        <View style={{ position: "absolute", left: cardX, top: Math.floor(h * 0.505), width: Math.floor(counterW * 0.22), height: Math.floor(h * 0.03), backgroundColor: "#d5c6a3" }} />

        <View
          style={{
            position: "absolute",
            left: Math.floor(counterW * 0.48),
            top: Math.floor(h * 0.49),
            width: Math.floor(counterW * 0.18),
            height: Math.floor(h * 0.016),
            backgroundColor: "#8f6f4a",
            transform: [{ translateX: hasCard ? Math.floor((cardX - cardStartX) * 0.35) : 0 }]
          }}
        />

        {Array.from({ length: 4 }).map((_, r) => {
          const y = Math.floor(h * (0.57 + r * 0.06));
          return (
            <View key={`desk-row-${r}`} style={{ position: "absolute", left: Math.floor(w * 0.24 + r * 2 * scale), top: y, width: Math.floor(w * 0.5), height: Math.floor(h * 0.045) }}>
              {Array.from({ length: 5 }).map((__, c) => {
                const dw = Math.floor(w * 0.086);
                const dx = c * Math.floor(w * 0.1);
                return (
                  <View key={`desk-${r}-${c}`} style={{ position: "absolute", left: dx, top: 0, width: dw, height: Math.floor(h * 0.045) }}>
                    <View style={{ position: "absolute", left: 0, top: 0, width: dw, height: Math.floor(h * 0.018), backgroundColor: "#6c4f39" }} />
                    <View style={{ position: "absolute", left: 0, top: Math.floor(h * 0.018), width: dw, height: Math.floor(h * 0.01), backgroundColor: "rgba(78,112,128,0.38)" }} />
                    <View
                      style={{
                        position: "absolute",
                        left: 0,
                        top: Math.floor(h * 0.02),
                        width: dw,
                        height: Math.floor(h * 0.008),
                        backgroundColor: "rgba(145,188,207,0.28)",
                        transform: [{ translateX: Math.floor((waterOsc + r - c) * scale) }]
                      }}
                    />
                    <View style={{ position: "absolute", left: Math.floor(dw * 0.08), top: Math.floor(h * 0.03), width: 2 * scale, height: Math.floor(h * 0.015), backgroundColor: "#4a3a2d" }} />
                    <View style={{ position: "absolute", right: Math.floor(dw * 0.08), top: Math.floor(h * 0.03), width: 2 * scale, height: Math.floor(h * 0.015), backgroundColor: "#4a3a2d" }} />
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: Math.floor(w * 0.4), top: Math.floor(h * 0.12), width: Math.floor(w * 0.1), height: Math.floor(w * 0.1), borderRadius: Math.floor(w * 0.05), backgroundColor: "#3f3a36", borderWidth: 2 * scale, borderColor: "#92806c" }} />
        <View style={{ position: "absolute", left: Math.floor(w * 0.45), top: Math.floor(h * 0.17), width: 2 * scale, height: Math.floor(w * 0.024), backgroundColor: "#c8b48d" }} />
        <View style={{ position: "absolute", left: Math.floor(w * 0.45), top: Math.floor(h * 0.17), width: Math.floor(w * 0.03), height: 2 * scale, backgroundColor: "#c8b48d" }} />
        <View
          style={{
            position: "absolute",
            left: Math.floor(w * 0.45 + Math.cos(secSwim * Math.PI * 2) * w * 0.018),
            top: Math.floor(h * 0.17 + Math.sin(secSwim * Math.PI * 2) * h * 0.022),
            width: Math.floor(w * 0.026),
            height: 2 * scale,
            backgroundColor: "#9fd3df",
            transform: [{ rotate: `${secSwim * 360}deg` }]
          }}
        />

        <View style={{ position: "absolute", left: shelfBaseX + shelfOffset, top: Math.floor(h * 0.46), width: shelfW, height: Math.floor(h * 0.26), backgroundColor: "#493826" }} />
        {Array.from({ length: 3 }).map((_, i) => (
          <View key={`shelf-layer-${i}`} style={{ position: "absolute", left: shelfBaseX + shelfOffset, top: Math.floor(h * (0.49 + i * 0.07)), width: shelfW, height: 2 * scale, backgroundColor: "#725538" }} />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <View
            key={`book-${i}`}
            style={{
              position: "absolute",
              left: shelfBaseX + shelfOffset + Math.floor((i / 14) * shelfW),
              top: Math.floor(h * 0.52 + (i % 2) * 2 * scale),
              width: Math.max(2 * scale, Math.floor(shelfW / 18)),
              height: Math.floor(h * 0.09),
              backgroundColor: i % 3 === 0 ? "#876344" : i % 3 === 1 ? "#6f5138" : "#5c4634"
            }}
          />
        ))}

        <View
          style={{
            position: "absolute",
            left: shelfBaseX + shelfOffset + Math.floor(shelfW * 0.12),
            top: Math.floor(h * 0.66),
            width: Math.floor(shelfW * 0.56),
            height: Math.floor(h * 0.05),
            backgroundColor: "#3c2d20",
            transform: [{ translateX: Math.floor((hasDrawer ? drawerProg : 0) * shelfW * 0.38) }]
          }}
        />

        {hasDrawer && (
          <>
            {Array.from({ length: 6 }).map((_, i) => (
              <View
                key={`seep-${i}`}
                style={{
                  position: "absolute",
                  left: shelfBaseX + shelfOffset + Math.floor(shelfW * (0.08 + i * 0.14)),
                  top: Math.floor(h * 0.61),
                  width: Math.max(1, scale),
                  height: Math.floor(h * (0.06 + drawerProg * 0.08)),
                  backgroundColor: "rgba(35,45,55,0.58)"
                }}
              />
            ))}
          </>
        )}

        <View style={{ position: "absolute", left: shelfBaseX - Math.floor(w * 0.02), top: Math.floor(h * 0.46), width: Math.floor(w * 0.02) + shelfOffset, height: Math.floor(h * 0.26), backgroundColor: "rgba(10,12,14,0.32)" }} />

        <View style={{ position: "absolute", left: doorX, top: doorY, width: doorW, height: doorH, backgroundColor: "#3d3128" }} />
        <View style={{ position: "absolute", left: doorX + 2 * scale, top: doorY + 2 * scale, width: doorW - 4 * scale, height: doorH - 4 * scale, backgroundColor: "#221f1d" }} />

        <View style={{ position: "absolute", left: doorX + Math.floor(doorW * 0.5) - Math.floor(seamOpen / 2), top: doorY + 4 * scale, width: seamOpen, height: doorH - 8 * scale, backgroundColor: "#05070b" }} />
        <View style={{ position: "absolute", left: doorX + 3 * scale, top: doorY + doorH - 6 * scale, width: doorW - 6 * scale, height: 3 * scale, backgroundColor: hasShelf ? "rgba(18,29,36,0.8)" : "rgba(34,30,28,0.45)" }} />

        {hasDoor && (
          <>
            <View style={{ position: "absolute", left: doorX - 2 * scale, top: doorY, width: 4 * scale, height: doorH, backgroundColor: "#5f4934" }} />
            <View style={{ position: "absolute", right: w - (doorX + doorW + 2 * scale), top: doorY, width: 4 * scale, height: doorH, backgroundColor: "#5f4934" }} />
            <View style={{ position: "absolute", left: doorX, top: doorY, width: doorW, height: 3 * scale, backgroundColor: "#70573d" }} />
            <View style={{ position: "absolute", left: doorX + Math.floor(doorW * 0.58), top: doorY + Math.floor(doorH * 0.22), width: Math.floor(doorW * 0.12), height: Math.floor(doorH * 0.6), backgroundColor: "rgba(120,162,182,0.14)" }} />
          </>
        )}

        <View style={{ position: "absolute", left: Math.floor(w * 0.67), top: Math.floor(h * 0.16), width: Math.floor(w * 0.12), height: Math.floor(h * 0.17), backgroundColor: "#2f3338" }} />
        {Array.from({ length: 3 }).map((_, ry) =>
          Array.from({ length: 2 }).map((__, rx) => (
            <View
              key={`win-${ry}-${rx}`}
              style={{
                position: "absolute",
                left: Math.floor(w * 0.675 + rx * (w * 0.055)),
                top: Math.floor(h * (0.165 + ry * 0.055)),
                width: Math.floor(w * 0.048),
                height: Math.floor(h * 0.045),
                backgroundColor: hasDoor ? (ry + rx) % 2 ? "rgba(241,228,169,0.78)" : "rgba(208,196,140,0.58)" : "rgba(94,104,110,0.38)"
              }}
            />
          ))
        )}

        <View style={{ position: "absolute", left: Math.floor(counterW * 0.85), top: 0, width: Math.floor(w * 0.015), height: h, backgroundColor: "rgba(20,18,16,0.35)" }} />
      </View>
    </SpriteBox>
  );
}

function EmptyHotspot(context: DreamObjectRenderContext) {
  return (
    <SpriteBox context={context}>
      <View style={{ flex: 1 }} />
    </SpriteBox>
  );
}

function ShallowTableRipple(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const t = context.now / 700;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: Math.floor((h / 4) * i + Math.sin(t + i) * 2 * scale),
              width: w,
              height: Math.max(1, scale),
              backgroundColor: "rgba(142,188,205,0.25)"
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
}

function ClockGlassSwim(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const p = (context.now % 3000) / 3000;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: Math.floor(w * 0.4 + Math.cos(p * Math.PI * 2) * w * 0.15), top: Math.floor(h * 0.45 + Math.sin(p * Math.PI * 2) * h * 0.2), width: Math.floor(w * 0.22), height: Math.max(1, 2 * scale), backgroundColor: "rgba(156,214,227,0.7)", transform: [{ rotate: `${p * 360}deg` }] }} />
      </View>
    </EffectBox>
  );
}

function PageSeepage(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const prog = clamp01(flagAge(context, "drawer_opened") / 2400);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={i} style={{ position: "absolute", left: Math.floor((i / 8) * w), top: Math.floor(h * 0.15), width: Math.max(1, scale), height: Math.floor(h * (0.2 + prog * 0.75)), backgroundColor: "rgba(28,40,50,0.5)" }} />
        ))}
      </View>
    </EffectBox>
  );
}

function ShelfCastoffDrift(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const prog = clamp01(flagAge(context, "shelf_adrift") / 5200);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h }}>
        <View style={{ position: "absolute", left: Math.floor(w * 0.05), top: Math.floor(h * 0.35), width: Math.floor(w * (0.06 + prog * 0.5)), height: Math.floor(h * 0.3), backgroundColor: "rgba(6,10,14,0.36)" }} />
        <View style={{ position: "absolute", left: Math.floor(w * 0.1), top: Math.floor(h * 0.72), width: Math.floor(w * (0.16 + prog * 0.5)), height: Math.max(1, 2 * scale), backgroundColor: "rgba(93,139,160,0.33)" }} />
      </View>
    </EffectBox>
  );
}

function DoorframePierRewrite(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  const prog = clamp01(flagAge(context, "door_approached_with_card") / 3200);
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: Math.floor(w * 0.46 - w * 0.2 * prog), top: Math.floor(h * 0.06), width: Math.floor(w * 0.08 + w * 0.28 * prog), height: Math.floor(h * 0.86), backgroundColor: "rgba(7,12,18,0.6)" }} />
        <View style={{ position: "absolute", left: 0, top: Math.floor(h * (0.06 + 0.02 * prog)), width: Math.floor(w * 0.12), height: Math.floor(h * 0.86), backgroundColor: `rgba(106,84,61,${0.18 + prog * 0.52})` }} />
        <View style={{ position: "absolute", right: 0, top: Math.floor(h * (0.06 + 0.02 * prog)), width: Math.floor(w * 0.12), height: Math.floor(h * 0.86), backgroundColor: `rgba(106,84,61,${0.18 + prog * 0.52})` }} />
      </View>
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "library-tide-drawer-v6-extension-v1",
  gameId: "library-tide-drawer-v6-v2",
  needsContinuousClock: true,
  objectSprites: {
    reading_room_tide_system: (context) => <ReadingRoomTideSystem {...context} />,
    card_hotspot: (context) => <EmptyHotspot {...context} />,
    drawer_hotspot: (context) => <EmptyHotspot {...context} />,
    floor_reflection_probe: (context) => <EmptyHotspot {...context} />,
    door_gap_hotspot: (context) => <EmptyHotspot {...context} />,
    clock_inspect_hotspot: (context) => <EmptyHotspot {...context} />
  },
  effectTypes: {
    shallow_table_ripple: (context) => <ShallowTableRipple {...context} />,
    clock_glass_swim: (context) => <ClockGlassSwim {...context} />,
    page_seepage: (context) => <PageSeepage {...context} />,
    shelf_castoff_drift: (context) => <ShelfCastoffDrift {...context} />,
    doorframe_pier_rewrite: (context) => <DoorframePierRewrite {...context} />
  },
  getActionLabel: (object) => {
    if (object.id.includes("card") || object.sprite === "card_hotspot") return "接过借书卡";
    if (object.id.includes("drawer") || object.sprite === "drawer_hotspot") return "拉开底层抽屉";
    if (object.id.includes("door") || object.sprite === "door_gap_hotspot") return "持卡靠近门缝";
    if (object.id.includes("clock") || object.sprite === "clock_inspect_hotspot") return "看墙钟";
    if (object.id.includes("floor") || object.sprite === "floor_reflection_probe") return "看地面水影";
    return undefined;
  }
};
