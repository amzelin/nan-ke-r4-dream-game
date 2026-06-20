import React from "react";
import { View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

type Anchor = { id: string; x: number; y: number; width: number; height: number; endY?: number; visibleWhenFlag?: string };
type WalkableZone = {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  visibleWhenFlag?: string;
  enableDelayMs?: number;
};

const getAnchors = (context: DreamObjectRenderContext | DreamEffectRenderContext): Anchor[] =>
  (((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[]);

const getWalkableZones = (context: DreamObjectRenderContext | DreamEffectRenderContext): WalkableZone[] =>
  ((context.level.walkableZones ?? []) as WalkableZone[]);

const flagOn = (flags: Record<string, number>, flag: string) => flags[flag] !== undefined;

const absRect = (context: DreamObjectRenderContext, x: number, y: number, width: number, height: number) => ({
  position: "absolute" as const,
  ...context.helpers.rect(y, x, width, height, context.scale),
});

const effectRect = (context: DreamEffectRenderContext) => ({
  position: "absolute" as const,
  left: context.effect.x * context.scale,
  top: context.effect.y * context.scale,
  width: context.effect.width * context.scale,
  height: context.effect.height * context.scale,
});

const local = (x: number, y: number, width: number, height: number, scale: number) => ({
  position: "absolute" as const,
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
});

function ExteriorPlaygroundSystem(context: DreamObjectRenderContext) {
  const { object, palette, activeFlags, now, scale } = context;
  const beatOne = flagOn(activeFlags, "swing_beat_one");
  const beatTwo = flagOn(activeFlags, "swing_beat_two");
  const beatThree = flagOn(activeFlags, "swing_beat_three");
  const roadTouched = flagOn(activeFlags, "moonlight_road_unlocked");
  const p1 = v3EaseInOut(v3Progress({ activeFlags, now }, "swing_beat_one", { durationMs: 760 }));
  const p2 = v3EaseInOut(v3Progress({ activeFlags, now }, "swing_beat_two", { durationMs: 760 }));
  const p3 = v3EaseInOut(v3Progress({ activeFlags, now }, "swing_beat_three", { durationMs: 920 }));
  const beatCount = (beatOne ? 1 : 0) + (beatTwo ? 1 : 0) + (beatThree ? 1 : 0);
  const activeSwing = beatThree ? p3 : beatTwo ? p2 : beatOne ? p1 : 0;
  const swingArc = Math.sin(activeSwing * Math.PI * 2) * (beatThree ? 8 : 11);
  const shadowStep = beatCount;
  const roadGrow = beatThree ? v3EaseInOut(v3Progress({ activeFlags, now }, "swing_beat_three", { durationMs: 1500, delayMs: 160 })) : 0;
  const roadGlow = roadTouched ? 0.92 + v3Yoyo(v3Loop({ now }, 2600)) * 0.08 : 0.82;
  const windowRows = [0, 1, 2, 3];
  const windowCols = [0, 1, 2, 3, 4, 5];
  const roadZones = getWalkableZones(context).filter((zone) => zone.anchorId === "anchor-narrow-moonlight-road");
  const anchors = getAnchors(context);
  const building = anchors.find((a) => a.id === "anchor-teaching-building-facade") ?? { x: 548, y: 138, width: 330, height: 318 };
  const door = anchors.find((a) => a.id === "anchor-roof-door-threshold") ?? { x: 732, y: 150, width: 72, height: 92 };

  return (
    <View style={[absRect(context, object.x, object.y, object.width, object.height), { overflow: "hidden", backgroundColor: palette.skyTop }]}>
      <View style={local(0, 0, 960, 540, scale)}>
        <View style={[local(0, 0, 960, 540, scale), { backgroundColor: palette.skyTop }]} />
        <View
          style={[
            local(0, 0, 960, 270, scale),
            { backgroundColor: palette.skyBottom, opacity: 0.62, borderBottomLeftRadius: 120 * scale, borderBottomRightRadius: 120 * scale },
          ]}
        />
        {Array.from({ length: 34 }).map((_, i) => (
          <View
            key={`star-${i}`}
            style={[
              local((i * 71) % 930, 18 + ((i * 37) % 176), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, scale),
              { backgroundColor: "#e8f2ff", borderRadius: 2 * scale, opacity: 0.35 + (i % 4) * 0.12 },
            ]}
          />
        ))}

        <View
          style={[
            local(456, -42, 430, 430, scale),
            {
              backgroundColor: "#f5efbc",
              borderRadius: 215 * scale,
              opacity: 0.98,
              shadowColor: palette.glow,
              shadowOpacity: 0.9,
              shadowRadius: 30 * scale,
            },
          ]}
        />
        <View style={[local(524, 118, 392, 350, scale), { backgroundColor: palette.skyTop, opacity: 0.18 }]} />

        <View style={[local(0, 438, 960, 102, scale), { backgroundColor: "#11192b" }]} />
        <View style={[local(0, 456, 960, 84, scale), { backgroundColor: palette.tileDark }]} />
        {Array.from({ length: 13 }).map((_, i) => (
          <View key={`court-v-${i}`} style={[local(34 + i * 68, 456, 1.5, 84, scale), { backgroundColor: "#394764", opacity: 0.56 }]} />
        ))}
        {[474, 502].map((y) => (
          <View key={`court-h-${y}`} style={[local(0, y, 960, 1.5, scale), { backgroundColor: "#394764", opacity: 0.55 }]} />
        ))}
        <View style={[local(286, 394, 482, 82, scale), { borderColor: "#33425e", borderWidth: 1 * scale, opacity: 0.55 }]} />
        {[0, 1, 2].map((i) => {
          const visible = shadowStep > i;
          const slide = visible ? v3EaseInOut(v3Phase({ activeFlags, now }, i === 0 ? "swing_beat_one" : i === 1 ? "swing_beat_two" : "swing_beat_three", 0, 620)) : 0;
          return (
            <View
              key={`shadow-cell-${i}`}
              style={[
                local(302 + i * 96, 398 + i * 6 + slide * 18, 86, 58, scale),
                { backgroundColor: "#050814", opacity: visible ? 0.42 + slide * 0.22 : 0, borderRadius: 5 * scale },
              ]}
            />
          );
        })}

        {roadZones.map((zone, i) => {
          const growThreshold = (i + 1) / Math.max(roadZones.length, 1);
          const visible = Math.min(1, Math.max(0, roadGrow * roadZones.length - i));
          const topY = zone.endY ?? zone.y;
          const left = zone.x;
          const top = Math.min(zone.y, topY);
          const height = Math.abs(zone.y - topY) + (zone.height ?? 10);
          return (
            <View
              key={zone.id}
              style={[
                local(left, top, zone.width, height, scale),
                {
                  opacity: roadGrow >= growThreshold - 0.28 ? visible * roadGlow : 0,
                  transform: [{ skewY: "-28deg" }],
                },
              ]}
            >
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  width: zone.width * scale,
                  height: 10 * scale,
                  backgroundColor: "#fff8d8",
                  borderRadius: 8 * scale,
                  shadowColor: "#fff8d8",
                  shadowOpacity: 0.9,
                  shadowRadius: 10 * scale,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  left: 4 * scale,
                  bottom: 3 * scale,
                  width: Math.max(8, zone.width - 8) * scale,
                  height: 2 * scale,
                  backgroundColor: "#b9d7ff",
                  opacity: 0.72,
                }}
              />
            </View>
          );
        })}

        <View style={[local(132, 286, 10, 170, scale), { backgroundColor: "#b8c5e3", opacity: 0.72 }]} />
        <View style={[local(142, 294, 44, 26, scale), { backgroundColor: "#1c2945", borderColor: "#b8c5e3", borderWidth: 1 * scale }]} />
        <View style={[local(128, 456, 28, 8, scale), { backgroundColor: "#080b14", borderRadius: 14 * scale, opacity: 0.75 }]} />

        <View style={[local(548, 138, 330, 318, scale), { backgroundColor: "#233250", borderColor: "#425070", borderWidth: 3 * scale }]}>
          <View style={[local(0, 0, 330, 24, scale), { backgroundColor: "#101827" }]} />
          <View style={[local(10, 28, 310, 5, scale), { backgroundColor: "#65708b", opacity: 0.55 }]} />
          {windowRows.map((row) =>
            windowCols.map((col) => {
              const x = 30 + col * 46;
              const y = 48 + row * 46;
              const closed = beatCount > row || (row === 3 && beatThree);
              const closeProgress = closed
                ? v3EaseInOut(
                    v3Phase(
                      { activeFlags, now },
                      row === 0 ? "swing_beat_one" : row === 1 ? "swing_beat_two" : "swing_beat_three",
                      100 + row * 120,
                      760 + row * 180,
                    ),
                  )
                : 0;
              return (
                <View
                  key={`window-${row}-${col}`}
                  style={[
                    local(x, y, 28, 28, scale),
                    { backgroundColor: "#c8d3ec", borderColor: "#0b1020", borderWidth: 2 * scale, overflow: "hidden", opacity: 0.9 },
                  ]}
                >
                  <View style={[local(8, 6, 12, 18, scale), { backgroundColor: "#03050b", borderRadius: 8 * scale }]} />
                  <View
                    style={[
                      local(6, 10, 16, 3 + closeProgress * 9, scale),
                      { backgroundColor: "#03050b", borderRadius: 5 * scale, opacity: 0.96 },
                    ]}
                  />
                  <View style={[local(9, 11, 3, Math.max(0, 3 - closeProgress * 3), scale), { backgroundColor: "#dfeaff", borderRadius: 2 * scale }]} />
                  <View style={[local(16, 11, 3, Math.max(0, 3 - closeProgress * 3), scale), { backgroundColor: "#dfeaff", borderRadius: 2 * scale }]} />
                </View>
              );
            }),
          )}
          <View style={[local(184, 12, 88, 18, scale), { backgroundColor: "#0c1221", borderTopLeftRadius: 8 * scale, borderTopRightRadius: 8 * scale }]} />
          <View style={[local(190, 0, 76, 36, scale), { borderColor: "#5f6880", borderWidth: 2 * scale, opacity: beatThree ? 0.95 : 0.55 }]} />
        </View>

        <View style={[local(door.x, door.y, door.width, door.height, scale), { backgroundColor: "#0a0d18", borderColor: "#94a0bd", borderWidth: 3 * scale }]}>
          <View style={[local(8, 8, 56, 76, scale), { backgroundColor: beatThree ? "#151d30" : "#060812" }]} />
          <View style={[local(54, 42, 5, 5, scale), { backgroundColor: "#f8f2c8", borderRadius: 3 * scale, opacity: beatThree ? 0.9 : 0.36 }]} />
        </View>

        <View style={[local(248, 335, 168, 104, scale), { opacity: 0.98 }]}>
          {[0, 1, 2].map((i) => (
            <View key={`swing-frame-${i}`}>
              <View style={[local(16 + i * 50, 0, 4, 88, scale), { backgroundColor: "#909bb8", transform: [{ rotate: "-8deg" }] }]} />
              <View style={[local(58 + i * 50, 0, 4, 88, scale), { backgroundColor: "#909bb8", transform: [{ rotate: "8deg" }] }]} />
              <View style={[local(16 + i * 50, 2, 46, 4, scale), { backgroundColor: "#bac3dc" }]} />
            </View>
          ))}
          <View style={[local(52 + swingArc, 24, 3, 54, scale), { backgroundColor: "#d5ddeb", transform: [{ rotate: `${swingArc * 0.9}deg` }] }]} />
          <View style={[local(84 + swingArc, 24, 3, 54, scale), { backgroundColor: "#d5ddeb", transform: [{ rotate: `${swingArc * 0.9}deg` }] }]} />
          <View
            style={[
              local(48 + swingArc, 76, 44, 9, scale),
              {
                backgroundColor: "#f0e8ad",
                borderRadius: 5 * scale,
                transform: [{ rotate: `${swingArc * 0.5}deg` }],
                shadowColor: "#fff8d8",
                shadowOpacity: beatThree ? 0.8 : 0.2,
                shadowRadius: 8 * scale,
              },
            ]}
          />
          <View style={[local(42, 96, 62, 8, scale), { backgroundColor: "#060813", borderRadius: 24 * scale, opacity: 0.55 }]} />
        </View>

        <View style={[local(170, 398, 18, 58, scale), { backgroundColor: "#090c16", borderRadius: 9 * scale }]} />
        <View style={[local(164, 384, 30, 28, scale), { backgroundColor: "#090c16", borderRadius: 15 * scale }]} />
        <View style={[local(162, 456, 42, 7, scale), { backgroundColor: "#03050a", borderRadius: 18 * scale, opacity: 0.72 }]} />

        <View style={[local(0, 520, 960, 20, scale), { backgroundColor: "#05070e", opacity: 0.7 }]} />
      </View>
    </View>
  );
}

function RoofDoorFrame(context: DreamObjectRenderContext) {
  const { object, palette, activeFlags, now, scale } = context;
  const open = flagOn(activeFlags, "fragments_swayed") ? 1 : 0.92;
  const pulse = v3Yoyo(v3Loop({ now }, 3200)) * 0.12;
  return (
    <View style={[absRect(context, object.x, object.y, object.width, object.height), { overflow: "visible" }]}>
      <View style={[local(14, 14, 188, 318, scale), { backgroundColor: "#070b15", borderColor: "#7b86a2", borderWidth: 6 * scale }]}>
        <View style={[local(22, 22, 132, 254, scale), { backgroundColor: "#0b1222" }]} />
        <View
          style={[
            local(108, 32, 68, 246, scale),
            {
              backgroundColor: "#1e2941",
              borderColor: "#a7b0c8",
              borderWidth: 2 * scale,
              transform: [{ perspective: 400 }, { rotateY: `${-42 * open}deg` }],
              opacity: 0.9,
            },
          ]}
        >
          <View style={[local(48, 112, 7, 7, scale), { backgroundColor: palette.glow, borderRadius: 5 * scale }]} />
          <View style={[local(8, 20, 44, 2, scale), { backgroundColor: "#56627e", opacity: 0.7 }]} />
          <View style={[local(8, 196, 44, 2, scale), { backgroundColor: "#56627e", opacity: 0.7 }]} />
        </View>
        <View style={[local(0, 0, 188, 16, scale), { backgroundColor: "#03050b" }]} />
        <View style={[local(-18, 300, 224, 18, scale), { backgroundColor: "#0b1020" }]} />
        <View style={[local(40, 276, 110, 10, scale), { backgroundColor: "#f8f2c8", opacity: 0.22 + pulse }]} />
      </View>
    </View>
  );
}

function SmallRoofGym(context: DreamObjectRenderContext) {
  const { object, palette, scale } = context;
  return (
    <View style={[absRect(context, object.x, object.y, object.width, object.height), { overflow: "hidden" }]}>
      <View style={[local(0, 0, object.width, object.height, scale), { backgroundColor: "#141a29", borderColor: "#5b637c", borderWidth: 4 * scale }]}>
        <View style={[local(0, 0, object.width, 42, scale), { backgroundColor: "#090e1a" }]} />
        <View style={[local(18, 34, object.width - 36, 220, scale), { backgroundColor: "#202a43", borderColor: "#3e4964", borderWidth: 2 * scale }]} />
        <View style={[local(30, 286, 392, 40, scale), { backgroundColor: "#574531", borderTopColor: "#d7c08a", borderTopWidth: 2 * scale }]} />
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={`gym-floor-line-${i}`} style={[local(42 + i * 76, 294, 2, 32, scale), { backgroundColor: "#f3eac7", opacity: 0.55 }]} />
        ))}
        <View style={[local(180, 292, 74, 30, scale), { borderColor: "#f3eac7", borderWidth: 2 * scale, opacity: 0.45, borderRadius: 16 * scale }]} />
        <View style={[local(34, 78, 74, 52, scale), { borderColor: "#8c96b7", borderWidth: 2 * scale, opacity: 0.55 }]} />
        <View style={[local(352, 80, 72, 50, scale), { borderColor: "#8c96b7", borderWidth: 2 * scale, opacity: 0.45 }]} />
        <View style={[local(0, 318, object.width, 8, scale), { backgroundColor: palette.shadow, opacity: 0.45 }]} />
      </View>
    </View>
  );
}

function HangingMoonFragments(context: DreamObjectRenderContext) {
  const { object, palette, activeFlags, now, scale } = context;
  const touched = flagOn(activeFlags, "fragments_swayed");
  const progress = touched ? v3EaseInOut(v3Progress({ activeFlags, now }, "fragments_swayed", { durationMs: 900 })) : 0;
  const loop = v3Loop({ now }, 3600);
  const fragments = [
    [28, 16, 34, 96, 0],
    [76, 42, 22, 118, 1],
    [118, 10, 46, 112, 2],
    [178, 34, 28, 138, 3],
    [222, 20, 38, 104, 4],
    [274, 52, 24, 126, 5],
    [52, 102, 26, 86, 6],
    [146, 98, 32, 92, 7],
    [244, 112, 30, 80, 8],
  ];
  return (
    <View style={[absRect(context, object.x, object.y, object.width, object.height), { overflow: "hidden" }]}>
      {fragments.map(([x, y, size, cord, idx]) => {
        const sway = touched ? Math.sin(loop * Math.PI * 2 + idx * 0.74) * (5 + (idx % 3) * 2) * progress : 0;
        return (
          <View key={`fragment-${idx}`} style={[local(x + sway, y, size, cord, scale), { overflow: "visible" }]}>
            <View style={[local(size / 2, 0, 1.5, cord - size * 0.55, scale), { backgroundColor: "#7986a8", opacity: 0.72 }]} />
            <View
              style={[
                local(0, cord - size, size, size, scale),
                {
                  backgroundColor: palette.glow,
                  borderRadius: size * 0.5 * scale,
                  opacity: 0.95,
                  overflow: "hidden",
                  transform: [{ rotate: `${sway * 1.5}deg` }],
                },
              ]}
            >
              <View style={[local(size * 0.48, size * 0.16, 1.5, size * 0.36, scale), { backgroundColor: "#6f7894", opacity: 0.75 }]} />
              <View style={[local(size * 0.48, size * 0.48, size * 0.28, 1.5, scale), { backgroundColor: "#6f7894", opacity: 0.75 }]} />
              <View style={[local(size * 0.56, -2, size, size + 4, scale), { backgroundColor: "#141a29", opacity: idx % 2 === 0 ? 0.28 : 0.38 }]} />
            </View>
            <View style={[local(2, cord - 8, size * 0.9, 5, scale), { backgroundColor: "#05060b", opacity: 0.25, borderRadius: 8 * scale }]} />
          </View>
        );
      })}
    </View>
  );
}

function MoonShadowGridPush(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.shadow;
  const secondary = context.effect.secondaryColor ?? context.palette.mid;
  const p = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "swing_beat_one", { durationMs: context.effect.durationMs ?? 2600 }));
  return (
    <View style={effectRect(context)}>
      {[0, 1, 2].map((i) => (
        <View
          key={`push-${i}`}
          style={{
            position: "absolute",
            left: (i * 98 + 2) * context.scale,
            top: (8 + i * 4 + p * 14) * context.scale,
            width: 86 * context.scale,
            height: 56 * context.scale,
            backgroundColor: i / 3 < p ? color : secondary,
            opacity: i / 3 < p ? 0.32 : 0.12,
            borderRadius: 6 * context.scale,
          }}
        />
      ))}
    </View>
  );
}

function WindowEyelidClosure(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.shadow;
  const pale = context.effect.secondaryColor ?? context.palette.tileLight;
  const p = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "swing_beat_one", { durationMs: context.effect.durationMs ?? 3200 }));
  return (
    <View style={effectRect(context)}>
      {[0, 1, 2].map((row) => {
        const rowP = Math.max(0, Math.min(1, p * 3 - row));
        return (
          <View key={`eyelid-row-${row}`} style={{ position: "absolute", left: 0, top: row * 46 * context.scale, width: "100%", height: 36 * context.scale }}>
            {[0, 1, 2, 3, 4, 5].map((col) => (
              <View
                key={`eyelid-${row}-${col}`}
                style={{
                  position: "absolute",
                  left: col * 41 * context.scale,
                  top: 0,
                  width: 26 * context.scale,
                  height: 24 * context.scale,
                  borderWidth: 1 * context.scale,
                  borderColor: pale,
                  backgroundColor: "transparent",
                  overflow: "hidden",
                  opacity: 0.85,
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    left: 3 * context.scale,
                    top: (9 - rowP * 5) * context.scale,
                    width: 20 * context.scale,
                    height: (4 + rowP * 10) * context.scale,
                    backgroundColor: color,
                    borderRadius: 8 * context.scale,
                  }}
                />
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

function NarrowMoonlightSurface(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.accent;
  const p = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "swing_beat_three", { durationMs: context.effect.durationMs ?? 1800 }));
  const zones = getWalkableZones(context).filter((zone) => zone.anchorId === "anchor-narrow-moonlight-road");
  return (
    <View style={{ position: "absolute", left: 0, top: 0, width: context.level.width * context.scale, height: 540 * context.scale }} pointerEvents="none">
      {zones.map((zone, i) => {
        const visible = Math.max(0, Math.min(1, p * zones.length - i));
        const topY = zone.endY ?? zone.y;
        return (
          <View
            key={`moon-surface-${zone.id}`}
            style={{
              position: "absolute",
              left: zone.x * context.scale,
              top: Math.min(zone.y, topY) * context.scale,
              width: zone.width * context.scale,
              height: (Math.abs(zone.y - topY) + (zone.height ?? 10)) * context.scale,
              opacity: visible,
              transform: [{ skewY: "-28deg" }],
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                width: zone.width * context.scale,
                height: 9 * context.scale,
                backgroundColor: color,
                borderRadius: 8 * context.scale,
                shadowColor: color,
                shadowOpacity: 0.95,
                shadowRadius: 10 * context.scale,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 6 * context.scale,
                bottom: 3 * context.scale,
                width: Math.max(6, zone.width - 12) * context.scale,
                height: 2 * context.scale,
                backgroundColor: secondary,
                opacity: 0.8,
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

function FragmentClockSway(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.mid;
  const p = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "fragments_swayed", { durationMs: 900 }));
  const loop = v3Loop({ now: context.now }, 4200);
  return (
    <View style={effectRect(context)}>
      {Array.from({ length: context.effect.count ?? 12 }).map((_, i) => {
        const x = ((i * 43) % 286) + 8;
        const y = ((i * 29) % 128) + 18;
        const sway = Math.sin(loop * Math.PI * 2 + i * 0.61) * 8 * p;
        return (
          <View
            key={`fragment-sway-effect-${i}`}
            style={{
              position: "absolute",
              left: (x + sway) * context.scale,
              top: y * context.scale,
              width: 18 * context.scale,
              height: 18 * context.scale,
              borderRadius: 9 * context.scale,
              backgroundColor: color,
              opacity: 0.18 + p * 0.28,
              borderWidth: 1 * context.scale,
              borderColor: secondary,
            }}
          />
        );
      })}
    </View>
  );
}

function RoofGymThresholdAfterglow(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = v3EaseInOut(v3Progress({ activeFlags: context.activeFlags, now: context.now }, "fragments_swayed", { durationMs: context.effect.durationMs ?? 2800 }));
  return (
    <View style={[effectRect(context), { overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: 18 * context.scale,
          top: 26 * context.scale,
          width: 132 * context.scale,
          height: 246 * context.scale,
          backgroundColor: color,
          opacity: 0.06 + p * 0.16,
          borderRadius: 12 * context.scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: context.effect.width * context.scale,
          height: context.effect.height * context.scale,
          borderWidth: 6 * context.scale,
          borderColor: secondary,
          opacity: 0.55,
        }}
      />
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "school-moon-swing-v3-scale-lab",
  gameId: "school-moon-swing-v3-scale-lab",
  needsContinuousClock: true,
  objectSprites: {
    school_moon_playground_system: (context) => <ExteriorPlaygroundSystem {...context} />,
    roof_door_frame: (context) => <RoofDoorFrame {...context} />,
    small_roof_gym: (context) => <SmallRoofGym {...context} />,
    hanging_moon_fragments: (context) => <HangingMoonFragments {...context} />,
  },
  effectTypes: {
    moon_shadow_grid_push: (context) => <MoonShadowGridPush {...context} />,
    window_eyelid_closure: (context) => <WindowEyelidClosure {...context} />,
    narrow_moonlight_surface: (context) => <NarrowMoonlightSurface {...context} />,
    fragment_clock_sway: (context) => <FragmentClockSway {...context} />,
    roof_gym_threshold_afterglow: (context) => <RoofGymThresholdAfterglow {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "usable-low-swing-beat-one") return "坐上秋千";
    if (object.id === "usable-low-swing-beat-two") return "再荡一下";
    if (object.id === "usable-low-swing-beat-three") return "荡第三下";
    if (object.id === "moonlight-road-foot-contact") return "踏上月光";
    if (object.id === "roof-door-reachable-hotspot") return "触碰屋顶门";
    if (object.id === "hanging-fragment-cord-hotspot") return "碰细线";
    return undefined;
  },
};
