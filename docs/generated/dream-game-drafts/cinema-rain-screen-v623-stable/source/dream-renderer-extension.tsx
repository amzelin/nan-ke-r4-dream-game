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

const flagsOf = (context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, number> =>
  ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {});

const hasFlag = (context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): boolean =>
  Object.prototype.hasOwnProperty.call(flagsOf(context), flag);

const flagAge = (context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number => {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const OldCinemaScreenSystem = (context: DreamObjectRenderContext) => {
  const { scale, object } = context;
  const w = object.width * scale;
  const h = object.height * scale;

  const beamP = clamp01(flagAge(context, "beam_observed") / 2600);
  const rainP = clamp01(flagAge(context, "screen_rain_touched") / 3200);
  const ticketP = clamp01(flagAge(context, "ticket_torn") / 2800);
  const doorP = clamp01(flagAge(context, "screen_approached") / 3600);

  const isRain = hasFlag(context, "screen_rain_touched");
  const isDoor = hasFlag(context, "screen_approached");

  const screen = { x: w * 0.12, y: h * 0.1, w: w * 0.76, h: h * 0.46 };
  const floorY = h * 0.58;

  const jitter = ((context.now / 90) % 3 - 1) * (1 + beamP * 1.5) * scale;
  const rainInside = isRain ? 0.35 + rainP * 0.65 : 0.08;

  return (
    <SpriteBox context={context}>
      <View style={{ width: w, height: h, backgroundColor: "#1c1616", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.62, backgroundColor: "#241b1b" }} />
        <View style={{ position: "absolute", left: 0, top: floorY, width: w, height: h - floorY, backgroundColor: "#2a1f1a" }} />

        {Array.from({ length: 18 }).map((_, i) => (
          <View
            key={`floor-${i}`}
            style={{
              position: "absolute",
              left: (w / 18) * i,
              top: floorY + ((i % 2) * 2 + 2) * scale,
              width: 1 * scale,
              height: h - floorY,
              backgroundColor: "#3a2b24",
              opacity: 0.45,
            }}
          />
        ))}

        <View
          style={{
            position: "absolute",
            left: screen.x,
            top: screen.y,
            width: screen.w,
            height: screen.h,
            backgroundColor: "#8e7e72",
            borderWidth: 5 * scale,
            borderColor: isDoor ? "#4c4038" : "#6e5f56",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 6 * scale + doorP * 12 * scale,
              top: 6 * scale + doorP * 10 * scale,
              width: screen.w - 12 * scale - doorP * 24 * scale,
              height: screen.h - 12 * scale - doorP * 20 * scale,
              backgroundColor: "#4b4f57",
              overflow: "hidden",
            }}
          >
            <View style={{ position: "absolute", left: jitter, top: 0, width: screen.w, height: screen.h, backgroundColor: "#4d5560" }} />
            {Array.from({ length: 9 }).map((_, i) => (
              <View
                key={`scan-${i}`}
                style={{
                  position: "absolute",
                  left: 0,
                  top: ((screen.h - 20 * scale) / 9) * i,
                  width: screen.w,
                  height: 2 * scale,
                  backgroundColor: "#8a929a",
                  opacity: 0.12 + beamP * 0.12,
                }}
              />
            ))}
            <View style={{ position: "absolute", left: screen.w * 0.2, top: screen.h * 0.25, width: screen.w * 0.13, height: screen.h * 0.55, backgroundColor: "#626b73" }} />
            <View style={{ position: "absolute", left: screen.w * 0.52, top: screen.h * 0.2, width: screen.w * 0.1, height: screen.h * 0.6, backgroundColor: "#586068" }} />
            {Array.from({ length: 18 }).map((_, i) => (
              <View
                key={`rain-${i}`}
                style={{
                  position: "absolute",
                  left: ((screen.w - 12 * scale) / 18) * i + (i % 2) * scale,
                  top: (context.now / 35 + i * 7) % (screen.h * 0.72),
                  width: 1 * scale,
                  height: (5 + (i % 3) * 4) * scale,
                  backgroundColor: "#b9d0df",
                  opacity: rainInside,
                }}
              />
            ))}
          </View>
        </View>

        <View
          style={{
            position: "absolute",
            left: screen.x + 8 * scale,
            top: screen.y + screen.h - 3 * scale,
            width: screen.w - 16 * scale,
            height: (2 + rainP * 3) * scale,
            backgroundColor: "#c7dced",
            opacity: isRain ? 0.8 : 0.15,
          }}
        />

        {Array.from({ length: 3 }).map((_, i) => {
          const rx = screen.x + (0.22 + i * 0.2) * screen.w;
          const ry = floorY + 6 * scale;
          const seatW = 44 * scale;
          const seatH = 38 * scale;
          return (
            <View key={`seat-${i}`}>
              <View style={{ position: "absolute", left: rx, top: ry, width: seatW, height: seatH * 0.55, backgroundColor: "#8a2428" }} />
              <View style={{ position: "absolute", left: rx + 4 * scale, top: ry - 16 * scale, width: seatW - 8 * scale, height: 18 * scale, backgroundColor: "#9d2c31" }} />
              <View style={{ position: "absolute", left: rx + 3 * scale, top: ry + seatH * 0.55, width: 4 * scale, height: 11 * scale, backgroundColor: "#4d3632" }} />
              <View style={{ position: "absolute", left: rx + seatW - 7 * scale, top: ry + seatH * 0.55, width: 4 * scale, height: 11 * scale, backgroundColor: "#4d3632" }} />
              <View
                style={{
                  position: "absolute",
                  left: rx + 8 * scale,
                  top: ry + seatH + 2 * scale,
                  width: seatW - 16 * scale,
                  height: (8 + rainP * 34) * scale,
                  backgroundColor: "#201b1c",
                  opacity: isRain ? 0.35 + rainP * 0.4 : 0.22,
                }}
              />
            </View>
          );
        })}

        <View style={{ position: "absolute", left: w * 0.79, top: h * 0.33, width: w * 0.12, height: h * 0.3, borderWidth: 2 * scale, borderColor: "#5a4d45", backgroundColor: "#231b1a" }} />
        <View style={{ position: "absolute", left: w * 0.81, top: h * 0.38, width: 10 * scale, height: 44 * scale, backgroundColor: "#2f2a2a" }} />
        <View style={{ position: "absolute", left: w * 0.84, top: h * 0.39, width: 9 * scale, height: 30 * scale, backgroundColor: "#4d4a4a" }} />
        <View style={{ position: "absolute", left: w * 0.83, top: h * 0.46, width: (16 - ticketP * 8) * scale, height: 12 * scale, backgroundColor: "#9f9784" }} />
        <View style={{ position: "absolute", left: w * 0.83 + (12 + ticketP * 8) * scale, top: h * 0.46, width: (ticketP * 8) * scale, height: 12 * scale, backgroundColor: "#9f9784" }} />

        <View style={{ position: "absolute", left: w * 0.06, top: h * 0.08, width: w * 0.5, height: 2 * scale, backgroundColor: "#d9d0b8", opacity: 0.12 + beamP * 0.18 }} />
        <View style={{ position: "absolute", left: w * 0.06, top: h * 0.08, width: w * 0.44, height: h * 0.46, backgroundColor: "#d7c8a0", opacity: 0.05 + beamP * 0.06 }} />

        {isDoor && (
          <Text style={{ position: "absolute", left: w * 0.4, top: h * 0.62, color: "#8da0aa", fontSize: 10 * scale, opacity: 0.75 }}>
            门洞外仍映着红椅
          </Text>
        )}
      </View>
    </SpriteBox>
  );
};

const EmptyHotspot = (context: DreamObjectRenderContext) => (
  <SpriteBox context={context}>
    <View style={{ width: context.object.width * context.scale, height: context.object.height * context.scale, opacity: 0 }} />
  </SpriteBox>
);

const GenericEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const w = effect.width * scale;
  const h = effect.height * scale;
  return (
    <EffectBox context={context}>
      <View style={{ width: w, height: h, overflow: "hidden" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: ((i * 17) % effect.width) * scale,
              top: (((context.now / 60 + i * 9) % effect.height) as number) * scale,
              width: 2 * scale,
              height: (4 + (i % 4) * 2) * scale,
              backgroundColor: "#b8cad8",
              opacity: 0.2,
            }}
          />
        ))}
      </View>
    </EffectBox>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "cinema-rain-screen-v623-stable-extension-v1",
  gameId: "cinema-rain-screen-v623-stable-v2",
  needsContinuousClock: true,
  objectSprites: {
    old_cinema_screen_system: OldCinemaScreenSystem,
    beam_inspect_hotspot: EmptyHotspot,
    screen_lower_edge_hotspot: EmptyHotspot,
    side_door_ticket_hotspot: EmptyHotspot,
    screen_frame_approach_hotspot: EmptyHotspot,
    threshold_view_mask: EmptyHotspot,
  },
  effectTypes: {
    projector_dust_and_vhs_jitter: GenericEffect,
    screen_rain_spill: GenericEffect,
    chair_shadow_stretch: GenericEffect,
    wet_ticket_tear: GenericEffect,
    screen_frame_to_alley_doorway: GenericEffect,
  },
  getActionLabel: (object) => {
    if (object.id.includes("beam") || object.sprite === "beam_inspect_hotspot") return "看光束";
    if (object.id.includes("lower") || object.sprite === "screen_lower_edge_hotspot") return "摸水线";
    if (object.id.includes("ticket") || object.sprite === "side_door_ticket_hotspot") return "看撕票";
    if (object.id.includes("approach") || object.sprite === "screen_frame_approach_hotspot") return "靠近银幕";
    if (object.sprite === "threshold_view_mask") return "凝视门洞";
    return undefined;
  },
};
