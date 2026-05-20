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

const getFlags = (context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, number> =>
  ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {});

const hasFlag = (context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean =>
  Object.prototype.hasOwnProperty.call(getFlags(context), flag);

const flagAge = (context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number => {
  const v = getFlags(context)[flag];
  if (typeof v !== "number") return 0;
  return Math.max(0, context.now - v);
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

const HeroStoreSprite = (context: DreamObjectRenderContext) => {
  const { object, scale } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const bellPressed = hasFlag(context, "bell_pressed");
  const receiptFollowed = hasFlag(context, "receipt_followed");
  const tBell = clamp01(flagAge(context, "bell_pressed") / 8000);
  const tReceipt = clamp01(flagAge(context, "receipt_followed") / 5000);

  const coolWhite = bellPressed ? Math.floor(242 + 10 * tBell) : 242;
  const shelfRetreat = bellPressed ? tBell : 0;
  const faceAlpha = bellPressed ? 0.15 + 0.75 * tBell : 0;
  const receiptLen = bellPressed ? Math.min(1, tBell * 1.35) : 0;
  const outsideReveal = receiptFollowed ? tReceipt : 0;

  const floorTop = h * 0.56;
  const counterX = w * 0.52;
  const counterY = h * 0.48;
  const counterW = w * 0.34;
  const counterH = h * 0.27;

  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden", backgroundColor: `rgb(${coolWhite},${coolWhite},${coolWhite})` }}>
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: floorTop, backgroundColor: "rgb(246,246,248)" }} />
        <View style={{ position: "absolute", left: 0, right: 0, top: floorTop, bottom: 0, backgroundColor: "rgb(220,222,226)" }} />

        {Array.from({ length: 10 }).map((_, i) => {
          const y = floorTop + (h - floorTop) * (i / 10);
          return <View key={`tile-h-${i}`} style={{ position: "absolute", left: 0, width: w, top: y, height: Math.max(1, scale), backgroundColor: "rgba(150,156,166,0.35)" }} />;
        })}
        {Array.from({ length: 18 }).map((_, i) => {
          const x = (w / 18) * i + (i % 2 ? 0 : w * 0.005);
          return <View key={`tile-v-${i}`} style={{ position: "absolute", top: floorTop, height: h - floorTop, left: x, width: Math.max(1, scale), backgroundColor: "rgba(160,166,175,0.22)" }} />;
        })}

        {Array.from({ length: 5 }).map((_, i) => {
          const lx = (w * 0.1) + i * w * 0.18;
          return <View key={`light-${i}`} style={{ position: "absolute", left: lx, top: h * 0.05, width: w * 0.12, height: h * 0.03, backgroundColor: receiptFollowed ? "rgb(255,255,255)" : "rgb(252,252,250)", borderRadius: 2 * scale }} />;
        })}

        <View style={{ position: "absolute", right: w * 0.03, top: h * 0.17, width: w * 0.18, height: h * 0.3, backgroundColor: "rgb(206,214,220)", borderWidth: Math.max(1, scale), borderColor: "rgb(120,132,140)" }}>
          <View style={{ position: "absolute", left: w * 0.015, right: w * 0.015, top: h * 0.02, bottom: h * 0.02, backgroundColor: "rgba(235,245,255,0.52)" }} />
          <View style={{ position: "absolute", left: w * 0.04, top: h * 0.08, width: w * 0.1, height: h * 0.1, borderRadius: w * 0.05, backgroundColor: "rgba(240,244,255,0.9)" }} />
        </View>

        {[0, 1, 2].map((si) => {
          const depth = si / 2;
          const shift = shelfRetreat * (w * 0.16) * (0.5 + depth * 0.5);
          const lw = w * (0.18 - depth * 0.03);
          const lh = h * (0.34 - depth * 0.05);
          const ly = h * (0.32 + depth * 0.07);
          const lx = w * 0.04 + depth * w * 0.07 + shift;
          const rx = w * 0.78 + depth * w * 0.04 + shift * 0.7;
          const renderShelf = (x: number, key: string) => (
            <View key={key} style={{ position: "absolute", left: x, top: ly, width: lw, height: lh, backgroundColor: "rgb(194,199,205)", borderColor: "rgb(128,135,144)", borderWidth: Math.max(1, scale) }}>
              {[0, 1, 2, 3].map((r) => (
                <View key={`${key}-row-${r}`} style={{ position: "absolute", left: 0, right: 0, top: (lh / 4) * r, height: Math.max(1, scale), backgroundColor: "rgb(136,145,154)" }} />
              ))}
              {Array.from({ length: 10 }).map((_, bi) => {
                const bw = lw * 0.07;
                const bh = lh * (0.09 + (bi % 3) * 0.03);
                const bx = lw * 0.04 + (bi % 5) * lw * 0.17;
                const by = lh * 0.05 + Math.floor(bi / 5) * lh * 0.48;
                return (
                  <View key={`${key}-pkg-${bi}`} style={{ position: "absolute", left: bx, top: by, width: bw, height: bh, backgroundColor: bi % 2 ? "rgb(228,182,134)" : "rgb(132,176,228)" }}>
                    {faceAlpha > 0.02 ? (
                      <>
                        <View style={{ position: "absolute", left: bw * 0.2, top: bh * 0.3, width: bw * 0.2, height: Math.max(1, scale), backgroundColor: `rgba(30,30,30,${faceAlpha})` }} />
                        <View style={{ position: "absolute", right: bw * 0.2, top: bh * 0.3, width: bw * 0.2, height: Math.max(1, scale), backgroundColor: `rgba(30,30,30,${faceAlpha})` }} />
                        <View style={{ position: "absolute", left: bw * 0.47, top: bh * 0.45, width: Math.max(1, scale), height: bh * 0.2, backgroundColor: `rgba(45,45,45,${faceAlpha * 0.7})` }} />
                      </>
                    ) : null}
                  </View>
                );
              })}
            </View>
          );
          return (
            <View key={`shelf-pair-${si}`}>
              {renderShelf(lx, `left-${si}`)}
              {renderShelf(rx, `right-${si}`)}
            </View>
          );
        })}

        <View style={{ position: "absolute", left: counterX, top: counterY, width: counterW, height: counterH, backgroundColor: "rgb(182,186,192)", borderColor: "rgb(108,116,124)", borderWidth: Math.max(1, scale) }}>
          <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.04, backgroundColor: "rgb(212,216,222)" }} />
          <View style={{ position: "absolute", left: counterW * 0.55, top: counterH * 0.08, width: counterW * 0.24, height: counterH * 0.2, backgroundColor: "rgb(155,162,170)" }} />
          <View style={{ position: "absolute", left: counterW * 0.63, top: counterH * 0.12, width: counterW * 0.1, height: counterH * 0.03, backgroundColor: "rgb(244,246,248)" }} />

          <View style={{ position: "absolute", left: counterW * 0.14, top: counterH * 0.07, width: counterW * 0.12, height: counterW * 0.12, borderRadius: counterW * 0.06, backgroundColor: "rgb(188,58,58)", borderWidth: Math.max(1, scale), borderColor: "rgb(115,26,26)", transform: [{ translateY: bellPressed ? 1.5 * scale : 0 }] }} />
          <View style={{ position: "absolute", left: counterW * 0.14, top: counterH * 0.19, width: counterW * 0.12, height: Math.max(2, scale * 2), backgroundColor: "rgb(104,104,112)" }} />
        </View>

        {receiptLen > 0.01 ? (
          <>
            <View style={{ position: "absolute", left: counterX + counterW * 0.68, top: counterY + counterH * 0.15, width: counterW * 0.08, height: h * 0.12 * Math.min(1, receiptLen * 1.5), backgroundColor: "rgb(252,252,252)" }} />
            <View style={{ position: "absolute", left: counterX + counterW * 0.72, top: floorTop + h * 0.01, width: w * 0.05, height: h * 0.38 * receiptLen, backgroundColor: "rgb(251,251,251)", transform: [{ skewX: "-18deg" }] }} />
            <View style={{ position: "absolute", left: counterX + counterW * 0.74, top: floorTop + h * 0.02, width: w * 0.05, height: h * 0.38 * receiptLen, borderLeftWidth: Math.max(1, scale), borderColor: "rgba(200,200,200,0.55)", transform: [{ skewX: "-18deg" }] }} />
          </>
        ) : null}

        <View style={{ position: "absolute", left: w * 0.33, top: h * 0.16, width: w * 0.3, height: h * 0.35, borderWidth: Math.max(2, scale), borderColor: "rgb(130,140,150)", backgroundColor: "rgba(215,220,228,0.3)" }}>
          <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(2, scale), backgroundColor: "rgb(120,130,140)" }} />
          <View style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: Math.max(2, scale), backgroundColor: "rgb(120,130,140)" }} />

          <View style={{ position: "absolute", left: w * 0.005, right: w * 0.005, top: h * 0.01, bottom: h * 0.01, backgroundColor: "rgba(35,40,48,0.45)" }} />
          {outsideReveal > 0.01 ? (
            <View style={{ position: "absolute", left: w * 0.01, right: w * 0.01, top: h * 0.01, bottom: h * 0.01, backgroundColor: `rgba(255,255,255,${0.2 + 0.65 * outsideReveal})` }}>
              <View style={{ position: "absolute", left: "8%", right: "8%", top: "10%", height: "8%", backgroundColor: "rgb(255,255,255)" }} />
              <View style={{ position: "absolute", left: "18%", top: "46%", width: "64%", height: "38%", backgroundColor: "rgb(210,216,224)", borderColor: "rgb(132,140,150)", borderWidth: Math.max(1, scale) }} />
              <View style={{ position: "absolute", left: "10%", top: "28%", width: "20%", height: "42%", backgroundColor: "rgb(196,202,210)" }} />
              <View style={{ position: "absolute", right: "10%", top: "28%", width: "20%", height: "42%", backgroundColor: "rgb(196,202,210)" }} />
            </View>
          ) : null}
        </View>

        <View style={{ position: "absolute", left: 0, top: h * 0.5, width: w * 0.22, height: h * 0.5, backgroundColor: "rgba(132,138,146,0.22)" }} />
      </View>
    </SpriteBox>
  );
};

const InvisibleHotspot = (context: DreamObjectRenderContext) => (
  <SpriteBox context={context}>
    <View style={{ flex: 1, opacity: 0 }} />
  </SpriteBox>
);

const SimpleEffect = (context: DreamEffectRenderContext, color: string, alpha = 0.35) => {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: color, opacity: alpha }} />
    </EffectBox>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "convenience-store-receipt-road-v623-stable-extension-v1",
  gameId: "convenience-store-receipt-road-v623-stable-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("bell") || object.sprite === "bell_hotspot") return "按铃";
    if (object.id.includes("moon") || object.sprite === "freezer_moon_hotspot") return "看月亮";
    if (object.id.includes("shelf") || object.sprite === "shelf_gaze_hotspot") return "看货架";
    if (object.id.includes("receipt") || object.sprite === "receipt_road_hotspot") return "沿收据走";
    if (object.sprite === "cash_register_audio_marker") return "听铃声";
    return undefined;
  },
  objectSprites: {
    convenience_store_room_system: HeroStoreSprite,
    bell_hotspot: InvisibleHotspot,
    freezer_moon_hotspot: InvisibleHotspot,
    shelf_gaze_hotspot: InvisibleHotspot,
    receipt_road_hotspot: InvisibleHotspot,
    cash_register_audio_marker: InvisibleHotspot,
  },
  effectTypes: {
    bell_resonance_lines: (context) => SimpleEffect(context, "rgb(255,255,255)", 0.08),
    shelf_retreat_parallax: (context) => SimpleEffect(context, "rgb(210,220,230)", 0.12),
    package_sleep_face_develop: (context) => SimpleEffect(context, "rgb(150,150,165)", 0.08),
    receipt_paper_unroll: (context) => SimpleEffect(context, "rgb(255,255,255)", 0.15),
    duplicate_store_whitening: (context) => SimpleEffect(context, "rgb(255,255,255)", 0.2),
    white_light_overlay: (context) => {
      const { effect, scale } = context;
      const w = effect.width * scale;
      const h = effect.height * scale;
      const p = clamp01(flagAge(context, "receipt_followed") / 5000);
      return (
        <EffectBox context={context}>
          <View style={{ width: w, height: h, backgroundColor: "rgb(255,255,255)", opacity: 0.08 + 0.24 * p }} />
          <Text style={{ position: "absolute", right: 4 * scale, bottom: 2 * scale, fontSize: 8 * scale, color: "rgba(255,255,255,0.22)" }}> </Text>
        </EffectBox>
      );
    },
  },
};
