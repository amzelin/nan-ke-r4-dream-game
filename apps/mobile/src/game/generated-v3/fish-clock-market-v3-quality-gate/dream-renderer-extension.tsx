import React from "react";
import type { ReactNode } from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visibleWhenFlag?: string;
};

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

function anchors(context: DreamObjectRenderContext): Anchor[] {
  return (
    ((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? [])
  );
}

function zones(context: DreamObjectRenderContext): WalkableZone[] {
  return (context.level.walkableZones ?? []) as WalkableZone[];
}

function hasFlag(context: { activeFlags: Record<string, number> }, flag: string): boolean {
  return typeof context.activeFlags[flag] === "number";
}

function flagProgress(
  context: { activeFlags: Record<string, number>; now: number },
  flag: string,
  durationMs: number,
  delayMs = 0,
): number {
  if (!hasFlag(context, flag)) {
    return 0;
  }
  return v3EaseInOut(v3Progress(context, flag, { durationMs, delayMs }));
}

function scaledRect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  return {
    position: "absolute" as const,
    left: effect.x * scale,
    top: effect.y * scale,
    width: effect.width * scale,
    height: effect.height * scale,
  };
}

function localZoneStyle(
  zone: WalkableZone,
  context: DreamObjectRenderContext,
  baseX: number,
  baseY: number,
  reveal = 1,
) {
  const h = zone.height ?? 14;
  return {
    position: "absolute" as const,
    left: (zone.x - baseX) * context.scale,
    top: (zone.y - baseY) * context.scale,
    width: zone.width * context.scale * reveal,
    height: h * context.scale,
  };
}

function MarketCompositor(context: DreamObjectRenderContext): ReactNode {
  const { object, palette, scale } = context;
  const wrapper = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const open = flagProgress(context, "freezer_open", 1850);
  const waterOne = flagProgress(context, "water_step_1", 1100);
  const waterTwo = flagProgress(context, "water_step_2", 1300);
  const clockPulse = v3Yoyo(v3Loop({ now: context.now }, 1700));
  const lightPush = flagProgress(context, "freezer_open", 2600, 250);
  const allZones = zones(context);
  const firstZones = allZones.filter((zone) => zone.visibleWhenFlag === "water_step_1");
  const secondZones = allZones.filter((zone) => zone.visibleWhenFlag === "water_step_2");
  const thresholdZones = allZones.filter((zone) => zone.visibleWhenFlag === "freezer_open");
  const a = anchors(context);
  const freezer = a.find((anchor) => anchor.id === "freezer-frame-anchor") ?? {
    id: "freezer-frame-anchor",
    x: 724,
    y: 166,
    width: 174,
    height: 260,
  };

  return (
    <View style={[wrapper, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: palette.skyBottom,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 960 * scale,
          height: 70 * scale,
          backgroundColor: "#07131c",
          borderBottomWidth: 4 * scale,
          borderBottomColor: "#1c3c46",
        }}
      />
      {[42, 174, 306, 560, 690, 820].map((left, index) => (
        <View
          key={`shutter-${left}`}
          style={{
            position: "absolute",
            left: left * scale,
            top: (78 + (index % 2) * 10) * scale,
            width: 108 * scale,
            height: 160 * scale,
            backgroundColor: index % 2 ? "#13252d" : "#182e38",
            borderWidth: 2 * scale,
            borderColor: "#31505a",
            opacity: 0.94,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((rib) => (
            <View
              key={`shutter-rib-${rib}`}
              style={{
                position: "absolute",
                left: 0,
                top: (18 + rib * 22) * scale,
                width: 108 * scale,
                height: 2 * scale,
                backgroundColor: "#5b7880",
                opacity: 0.36,
              }}
            />
          ))}
        </View>
      ))}

      <View
        style={{
          position: "absolute",
          left: 0,
          top: 316 * scale,
          width: 960 * scale,
          height: 120 * scale,
          backgroundColor: "#0a2833",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: (324 - waterOne * 16 - waterTwo * 22) * scale,
          width: 780 * scale,
          height: (82 + waterOne * 10) * scale,
          backgroundColor: "#164957",
          opacity: 0.78,
          borderTopWidth: 3 * scale,
          borderTopColor: "#7bd6df",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (128 + waterOne * 116 + waterTwo * 168) * scale,
          top: (374 - waterOne * 16 - waterTwo * 22) * scale,
          width: 140 * scale,
          height: 4 * scale,
          backgroundColor: "#a4f4ec",
          opacity: 0.8,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 122 * scale,
          top: 344 * scale,
          width: 660 * scale,
          height: 72 * scale,
          borderTopWidth: 1 * scale,
          borderTopColor: "#375c65",
          opacity: 0.42,
          transform: [{ skewX: "-10deg" }],
        }}
      />

      {firstZones.map((zone, index) => (
        <View
          key={zone.id}
          style={[
            localZoneStyle(zone, context, object.x, object.y, Math.max(0.08, waterOne)),
            {
              backgroundColor: "#d7f0df",
              borderTopWidth: 2 * scale,
              borderTopColor: "#ffffff",
              borderBottomWidth: 2 * scale,
              borderBottomColor: "#5b9aa0",
              opacity: hasFlag(context, "water_step_1") ? 0.95 : 0.18,
              transform: [{ rotateZ: index % 2 === 0 ? "-5deg" : "4deg" }],
            },
          ]}
        />
      ))}

      {secondZones.map((zone, index) => (
        <View
          key={zone.id}
          style={[
            localZoneStyle(zone, context, object.x, object.y, Math.max(0.08, waterTwo)),
            {
              backgroundColor: "#e7fff5",
              borderTopWidth: 2 * scale,
              borderTopColor: "#ffffff",
              borderBottomWidth: 2 * scale,
              borderBottomColor: "#67abb1",
              opacity: hasFlag(context, "water_step_2") ? 0.96 : 0.16,
              transform: [{ rotateZ: index % 2 === 0 ? "3deg" : "-4deg" }],
            },
          ]}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: 214 * scale,
          top: 392 * scale,
          width: 500 * scale,
          height: 5 * scale,
          backgroundColor: "#c9fff1",
          opacity: 0.32 * Math.max(waterOne, waterTwo),
        }}
      />

      <View
        style={{
          position: "absolute",
          left: (freezer.x - object.x) * scale,
          top: (freezer.y - object.y) * scale,
          width: freezer.width * scale,
          height: freezer.height * scale,
          backgroundColor: "#0c1b22",
          borderWidth: 7 * scale,
          borderColor: "#9bbec4",
          shadowColor: "#000",
          shadowOpacity: 0.6,
          shadowRadius: 8 * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 18 * scale,
            top: 20 * scale,
            width: 118 * scale,
            height: 205 * scale,
            overflow: "hidden",
            backgroundColor: "#102936",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 8 * scale,
              top: 14 * scale,
              width: 104 * scale,
              height: 198 * scale,
              backgroundColor: "#132f38",
              borderLeftWidth: 18 * scale,
              borderLeftColor: "#0b1b24",
              borderRightWidth: 18 * scale,
              borderRightColor: "#07131c",
            }}
          />
          {[0, 1, 2, 3, 4].map((lamp) => {
            const lit = lightPush < lamp / 5 ? 1 : Math.max(0.08, 1 - (lightPush * 5 - lamp));
            return (
              <View
                key={`market-corridor-lamp-${lamp}`}
                style={{
                  position: "absolute",
                  left: (51 - lamp * 3) * scale,
                  top: (18 + lamp * 34) * scale,
                  width: (22 - lamp * 2) * scale,
                  height: 5 * scale,
                  backgroundColor: "#dffff7",
                  opacity: lit,
                }}
              />
            );
          })}
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 118 * scale,
              height: 205 * scale,
              backgroundColor: "#d7fff7",
              opacity: 0.12 * (1 - open),
            }}
          />
        </View>

        <View
          style={{
            position: "absolute",
            left: (9 - open * 72) * scale,
            top: 8 * scale,
            width: 136 * scale,
            height: 230 * scale,
            backgroundColor: "#c4fff8",
            opacity: 0.23 * (1 - open * 0.45),
            borderWidth: 2 * scale,
            borderColor: "#e6fff8",
            transform: [{ rotateZ: `${-open * 9}deg` }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 93 * scale,
              top: 144 * scale,
              width: 12 * scale,
              height: 46 * scale,
              borderRadius: 6 * scale,
              backgroundColor: "#d8f4ec",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 18 * scale,
              top: 20 * scale,
              width: 2 * scale,
              height: 190 * scale,
              backgroundColor: "#ffffff",
              opacity: 0.42,
              transform: [{ rotateZ: "12deg" }],
            }}
          />
        </View>
      </View>

      {thresholdZones.map((zone) => (
        <View
          key={zone.id}
          style={[
            localZoneStyle(zone, context, object.x, object.y, Math.max(0.05, open)),
            {
              backgroundColor: "#d8f4ec",
              borderTopWidth: 2 * scale,
              borderTopColor: "#ffffff",
              opacity: hasFlag(context, "freezer_open") ? 0.9 : 0,
            },
          ]}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: 409 * scale,
          top: 26 * scale,
          width: 108 * scale,
          height: 4 * scale,
          backgroundColor: "#72b9c4",
          opacity: 0.24 + clockPulse * 0.3,
        }}
      />
    </View>
  );
}

function CorridorCompositor(context: DreamObjectRenderContext): ReactNode {
  const { object, palette, scale } = context;
  const wrapper = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const inside = flagProgress(context, "inside_corridor", 1500);
  const dim = flagProgress(context, "inside_corridor", 2600, 350);
  const swim = v3Loop({ now: context.now }, 3200);
  const shadowX = -90 + swim * 470;
  const allZones = zones(context);

  return (
    <View style={[wrapper, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: palette.skyBottom,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 72 * scale,
          top: 80 * scale,
          width: 176 * scale,
          height: 296 * scale,
          backgroundColor: "#07131c",
          borderWidth: 8 * scale,
          borderColor: "#9bbec4",
          overflow: "hidden",
          opacity: 0.96,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 10 * scale,
            top: 36 * scale,
            width: 140 * scale,
            height: 190 * scale,
            backgroundColor: "#15313a",
            opacity: 0.62 * (1 - inside * 0.55),
          }}
        />
        {[0, 1, 2].map((line) => (
          <View
            key={`behind-shutter-line-${line}`}
            style={{
              position: "absolute",
              left: 18 * scale,
              top: (70 + line * 34) * scale,
              width: 120 * scale,
              height: 3 * scale,
              backgroundColor: "#5b7880",
              opacity: 0.35 * (1 - inside * 0.6),
            }}
          />
        ))}
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 176 * scale,
            height: 296 * scale,
            backgroundColor: "#02080b",
            opacity: inside * 0.42,
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: 128 * scale,
          top: 44 * scale,
          width: 728 * scale,
          height: 350 * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 20 * scale,
            top: 28 * scale,
            width: 660 * scale,
            height: 260 * scale,
            backgroundColor: "#132830",
            borderLeftWidth: 72 * scale,
            borderLeftColor: "#0b1a22",
            borderRightWidth: 78 * scale,
            borderRightColor: "#081116",
            borderTopWidth: 24 * scale,
            borderTopColor: "#18313a",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 112 * scale,
            top: 108 * scale,
            width: 480 * scale,
            height: 132 * scale,
            backgroundColor: "#1a343d",
            opacity: 0.9,
            transform: [{ skewX: "-8deg" }],
          }}
        />
        {[0, 1, 2, 3, 4].map((lamp) => {
          const shut = Math.max(0, Math.min(1, dim * 5 - lamp));
          return (
            <View
              key={`inside-lamp-${lamp}`}
              style={{
                position: "absolute",
                left: (168 + lamp * 88) * scale,
                top: (62 + lamp * 7) * scale,
                width: (54 - lamp * 5) * scale,
                height: 7 * scale,
                backgroundColor: "#dffff7",
                opacity: 0.9 * (1 - shut) + 0.05,
                shadowColor: "#b7fff0",
                shadowOpacity: 0.5 * (1 - shut),
                shadowRadius: 10 * scale,
              }}
            />
          );
        })}
        <View
          style={{
            position: "absolute",
            left: shadowX * scale,
            top: 130 * scale,
            width: 154 * scale,
            height: 46 * scale,
            opacity: hasFlag(context, "inside_corridor") ? 0.58 : 0,
            transform: [{ rotateZ: "-6deg" }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 22 * scale,
              top: 8 * scale,
              width: 86 * scale,
              height: 30 * scale,
              borderRadius: 40 * scale,
              backgroundColor: "#02080b",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 96 * scale,
              top: 13 * scale,
              width: 42 * scale,
              height: 22 * scale,
              backgroundColor: "#02080b",
              transform: [{ rotateZ: "45deg" }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 12 * scale,
              top: 17 * scale,
              width: 18 * scale,
              height: 6 * scale,
              backgroundColor: "#69c7c0",
              opacity: 0.22,
            }}
          />
        </View>
        <View
          style={{
            position: "absolute",
            left: 24 * scale,
            top: 288 * scale,
            width: 680 * scale,
            height: 46 * scale,
            backgroundColor: "#0b1b24",
            borderTopWidth: 3 * scale,
            borderTopColor: "#5a858b",
          }}
        />
      </View>

      {allZones.map((zone, index) => (
        <View
          key={zone.id}
          style={[
            localZoneStyle(zone, context, object.x, object.y, 1),
            {
              backgroundColor: index === 0 ? "#9bbec4" : "#7fa6ad",
              borderTopWidth: 2 * scale,
              borderTopColor: "#d8f4ec",
              opacity: 0.86,
            },
          ]}
        />
      ))}

      <View
        style={{
          position: "absolute",
          left: 250 * scale,
          top: 325 * scale,
          width: 96 * scale,
          height: 3 * scale,
          backgroundColor: "#b8fff1",
          opacity: 0.2 + inside * 0.55,
        }}
      />
    </View>
  );
}

function FishClockHead(context: DreamObjectRenderContext): ReactNode {
  const { object, scale, palette } = context;
  const wrapper = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const tick = v3Yoyo(v3Loop({ now: context.now }, 1700));
  return (
    <View style={[wrapper, { position: "absolute" }]}>
      <View
        style={{
          position: "absolute",
          left: 8 * scale,
          top: 18 * scale,
          width: 88 * scale,
          height: 48 * scale,
          borderRadius: 38 * scale,
          backgroundColor: "#244050",
          borderWidth: 4 * scale,
          borderColor: "#74aeb7",
          transform: [{ rotateZ: `${-3 + tick * 6}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 22 * scale,
            top: 12 * scale,
            width: 42 * scale,
            height: 22 * scale,
            borderRadius: 18 * scale,
            backgroundColor: "#102028",
            borderWidth: 2 * scale,
            borderColor: palette.glow,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 42 * scale,
            top: 20 * scale,
            width: 24 * scale,
            height: 2 * scale,
            backgroundColor: "#d7f0df",
            transform: [{ rotateZ: `${tick > 0.82 ? 45 : -18}deg` }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 70 * scale,
            top: 13 * scale,
            width: 30 * scale,
            height: 24 * scale,
            backgroundColor: "#244050",
            borderRightWidth: 4 * scale,
            borderRightColor: "#74aeb7",
            transform: [{ rotateZ: "45deg" }],
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 46 * scale,
          top: 64 * scale,
          width: 16 * scale,
          height: 18 * scale,
          borderRadius: 8 * scale,
          backgroundColor: "#d7f0df",
          opacity: 0.35 + tick * 0.35,
        }}
      />
    </View>
  );
}

function FishClockShadow(context: DreamObjectRenderContext): ReactNode {
  const { object, scale } = context;
  const wrapper = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const loop = v3Loop({ now: context.now }, 3200);
  const x = -80 + loop * 380;
  return (
    <View style={[wrapper, { position: "absolute", overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: x * scale,
          top: 34 * scale,
          width: 142 * scale,
          height: 42 * scale,
          opacity: 0.62,
          transform: [{ rotateZ: "-5deg" }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 18 * scale,
            top: 7 * scale,
            width: 82 * scale,
            height: 28 * scale,
            borderRadius: 40 * scale,
            backgroundColor: "#02080b",
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 92 * scale,
            top: 12 * scale,
            width: 38 * scale,
            height: 20 * scale,
            backgroundColor: "#02080b",
            transform: [{ rotateZ: "45deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 8 * scale,
            top: 17 * scale,
            width: 18 * scale,
            height: 4 * scale,
            backgroundColor: "#69c7c0",
            opacity: 0.25,
          }}
        />
      </View>
    </View>
  );
}

function WaterlineRetreatEffect(context: DreamEffectRenderContext): ReactNode {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.mid;
  const p = flagProgress(context, context.effect.triggerFlag ?? "", context.effect.durationMs ?? 1200);
  const count = context.effect.count ?? 14;
  return (
    <View style={[scaledRect(context), { overflow: "hidden", opacity: 1 - p * 0.25 }]}>
      <View
        style={{
          position: "absolute",
          left: p * context.effect.width * context.scale * 0.72,
          top: 8 * context.scale,
          width: 84 * context.scale,
          height: 4 * context.scale,
          backgroundColor: color,
          opacity: 0.85,
        }}
      />
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={`water-retreat-${index}`}
          style={{
            position: "absolute",
            left: ((index / count) * context.effect.width + p * 34) * context.scale,
            top: (18 + (index % 4) * 7 - p * 10) * context.scale,
            width: (8 + (index % 3) * 5) * context.scale,
            height: 2 * context.scale,
            backgroundColor: index % 2 ? color : secondary,
            opacity: Math.max(0, 0.75 - p * 0.45),
          }}
        />
      ))}
    </View>
  );
}

function DoorCondensationGlint(context: DreamEffectRenderContext): ReactNode {
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = flagProgress(context, context.effect.triggerFlag ?? "", context.effect.durationMs ?? 1800);
  return (
    <View style={[scaledRect(context), { overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: (18 + p * 74) * context.scale,
          top: 8 * context.scale,
          width: 3 * context.scale,
          height: 220 * context.scale,
          backgroundColor: color,
          opacity: 0.7 * (1 - p * 0.55),
          transform: [{ rotateZ: "13deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (94 - p * 58) * context.scale,
          top: 142 * context.scale,
          width: 28 * context.scale,
          height: 50 * context.scale,
          borderRadius: 14 * context.scale,
          backgroundColor: secondary,
          opacity: 0.25 + p * 0.22,
        }}
      />
    </View>
  );
}

function CorridorLightsDimming(context: DreamEffectRenderContext): ReactNode {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.mid;
  const p = flagProgress(context, context.effect.triggerFlag ?? "", context.effect.durationMs ?? 2600);
  const count = context.effect.count ?? 5;
  return (
    <View style={scaledRect(context)}>
      {Array.from({ length: count }).map((_, index) => {
        const off = Math.max(0, Math.min(1, p * count - index));
        return (
          <View
            key={`dimming-effect-${index}`}
            style={{
              position: "absolute",
              left: (index * 86) * context.scale,
              top: (8 + index * 5) * context.scale,
              width: (58 - index * 5) * context.scale,
              height: 8 * context.scale,
              backgroundColor: off > 0.8 ? secondary : color,
              opacity: 0.9 * (1 - off) + 0.08,
            }}
          />
        );
      })}
    </View>
  );
}

function SoundGateMuffle(context: DreamEffectRenderContext): ReactNode {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = flagProgress(context, context.effect.triggerFlag ?? "", context.effect.durationMs ?? 1600);
  const count = context.effect.count ?? 10;
  return (
    <View style={[scaledRect(context), { overflow: "hidden" }]}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={`sound-gate-${index}`}
          style={{
            position: "absolute",
            left: (context.effect.width - 18 - index * 9 - p * 42) * context.scale,
            top: (28 + index * 19) * context.scale,
            width: (28 + (index % 3) * 12) * context.scale,
            height: 3 * context.scale,
            backgroundColor: index % 2 ? color : secondary,
            opacity: Math.max(0, 0.62 - p * 0.42),
          }}
        />
      ))}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: context.effect.width * context.scale,
          height: context.effect.height * context.scale,
          borderWidth: 3 * context.scale,
          borderColor: color,
          opacity: 0.18 + p * 0.34,
        }}
      />
    </View>
  );
}

function ClockShadowSwimEffect(context: DreamEffectRenderContext): ReactNode {
  const color = context.effect.color ?? context.palette.shadow;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const loop = v3Loop({ now: context.now }, context.effect.durationMs ?? 3200);
  return (
    <View style={[scaledRect(context), { overflow: "hidden" }]}>
      <View
        style={{
          position: "absolute",
          left: (-80 + loop * (context.effect.width + 150)) * context.scale,
          top: 34 * context.scale,
          width: 142 * context.scale,
          height: 42 * context.scale,
          opacity: 0.42,
          transform: [{ rotateZ: "-5deg" }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 18 * context.scale,
            top: 7 * context.scale,
            width: 82 * context.scale,
            height: 28 * context.scale,
            borderRadius: 40 * context.scale,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 92 * context.scale,
            top: 12 * context.scale,
            width: 38 * context.scale,
            height: 20 * context.scale,
            backgroundColor: color,
            transform: [{ rotateZ: "45deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 8 * context.scale,
            top: 17 * context.scale,
            width: 18 * context.scale,
            height: 4 * context.scale,
            backgroundColor: secondary,
            opacity: 0.25,
          }}
        />
      </View>
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "fish-clock-market-v3-quality-gate-lab",
  gameId: "fish-clock-market-v3-quality-gate-lab",
  needsContinuousClock: true,
  objectSprites: {
    market_freezer_space_system: (context) =>
      context.level.id === "freezer-corridor-inside" ? (
        <CorridorCompositor {...context} />
      ) : (
        <MarketCompositor {...context} />
      ),
    fish_clock_head: (context) => <FishClockHead {...context} />,
    fish_clock_shadow: (context) => <FishClockShadow {...context} />,
    v3_empty_hotspot: () => undefined,
  },
  effectTypes: {
    waterline_retreat_effect: (context) => <WaterlineRetreatEffect {...context} />,
    door_condensation_glint: (context) => <DoorCondensationGlint {...context} />,
    corridor_lights_dimming: (context) => <CorridorLightsDimming {...context} />,
    sound_gate_muffle: (context) => <SoundGateMuffle {...context} />,
    clock_shadow_swim: (context) => <ClockShadowSwimEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "wait-for-first-fish-clock-tick") return "等第一下鱼钟";
    if (object.id === "wait-for-second-fish-clock-tick") return "等第二下鱼钟";
    if (object.id === "freezer-handle-hotspot") return "拉开冰柜把手";
    if (object.id === "sound-gate-crossing-hotspot") return "越过冷线";
    return undefined;
  },
};
