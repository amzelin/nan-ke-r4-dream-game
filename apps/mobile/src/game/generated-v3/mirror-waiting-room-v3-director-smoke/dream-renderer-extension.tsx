import React from "react";
import { View } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

type V3ReadableWalkableZone = {
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const getWalkableZones = (context: DreamObjectRenderContext) =>
  (context.level.walkableZones ?? []) as V3ReadableWalkableZone[];

const wallSystemSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, palette, activeFlags, now, level, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const stepsGrowRaw = v3Progress({ activeFlags, now }, "paper_steps_grown", {
    durationMs: 1000,
  });
  const stepsGrow = v3EaseInOut(stepsGrowRaw);
  const blackoutRaw = v3Progress({ activeFlags, now }, "bus_lights_off", {
    durationMs: 900,
  });
  const blackout = v3EaseInOut(blackoutRaw);
  const busLoop = v3Loop({ now }, 7600);
  const roomBreath = v3Yoyo(v3Loop({ now }, 2800));
  const figureGesture = v3Phase({ activeFlags, now }, "bus_lights_off", 120, 520);

  const mirrorFrame = { left: 382, top: 38, width: 54, height: 246 };
  const mirrorSurface = { left: 388, top: 44, width: 42, height: 234 };
  const counter = { left: 194, top: 194, width: 264, height: 142 };

  const walkSteps = getWalkableZones(context).filter((zone) => zone.id.startsWith("paper_step_"));

  const shadowOpacity = 0.2 + blackout * 0.44;
  const roomBlue = 0.08 + blackout * 0.3;
  const warmBusLight = 1 - blackout * 0.92;
  const blueBusLight = 0.12 + blackout * 0.7;

  return (
    <View
      style={[
        {
          position: "absolute",
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          backgroundColor: "#43383b",
          borderRadius: 18 * scale,
          overflow: "hidden",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 10 * scale,
          top: 8 * scale,
          width: 630 * scale,
          height: 230 * scale,
          backgroundColor: "#52464a",
          opacity: 0.2,
          borderRadius: 14 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 230 * scale,
          width: 650 * scale,
          height: 140 * scale,
          backgroundColor: "#332b2f",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 32 * scale,
          top: 234 * scale,
          width: 104 * scale,
          height: 86 * scale,
          backgroundColor: "#4a4044",
          borderTopLeftRadius: 14 * scale,
          borderTopRightRadius: 14 * scale,
          borderBottomLeftRadius: 8 * scale,
          borderBottomRightRadius: 8 * scale,
          opacity: 0.9,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 38 * scale,
          top: 246 * scale,
          width: 92 * scale,
          height: 16 * scale,
          backgroundColor: "#65595e",
          borderRadius: 8 * scale,
          opacity: 0.85,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: counter.left * scale,
          top: counter.top * scale,
          width: counter.width * scale,
          height: counter.height * scale,
          backgroundColor: "#5f4d46",
          borderTopLeftRadius: 9 * scale,
          borderTopRightRadius: 9 * scale,
          borderBottomLeftRadius: 16 * scale,
          borderBottomRightRadius: 16 * scale,
          borderWidth: 2 * scale,
          borderColor: "#2c2222",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (counter.left - 6) * scale,
          top: (counter.top - 10) * scale,
          width: (counter.width + 12) * scale,
          height: 16 * scale,
          backgroundColor: "#8b7167",
          borderRadius: 6 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 274 * scale,
          top: 198 * scale,
          width: 54 * scale,
          height: 7 * scale,
          backgroundColor: "#ddcfaa",
          borderRadius: 3 * scale,
          opacity: (1 - stepsGrowRaw) * (0.72 + roomBreath * 0.1),
          transform: [{ rotate: "-4deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 302 * scale,
          top: 206 * scale,
          width: 40 * scale,
          height: 6 * scale,
          backgroundColor: "#d5c49b",
          borderRadius: 3 * scale,
          opacity: (1 - stepsGrowRaw) * 0.7,
          transform: [{ rotate: "6deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 330 * scale,
          top: 202 * scale,
          width: 44 * scale,
          height: 7 * scale,
          backgroundColor: "#e4d6b8",
          borderRadius: 3 * scale,
          opacity: (1 - stepsGrowRaw) * 0.66,
          transform: [{ rotate: "-8deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: mirrorFrame.left * scale,
          top: mirrorFrame.top * scale,
          width: mirrorFrame.width * scale,
          height: mirrorFrame.height * scale,
          backgroundColor: "#5f5756",
          borderRadius: 8 * scale,
          borderWidth: 2 * scale,
          borderColor: "#a49084",
          shadowColor: palette.shadow,
          shadowOpacity: 0.35,
          shadowRadius: 8 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (mirrorFrame.left + 3) * scale,
          top: (mirrorFrame.top + 3) * scale,
          width: 6 * scale,
          height: (mirrorFrame.height - 6) * scale,
          backgroundColor: "#b4a390",
          opacity: 0.45,
          borderRadius: 3 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: mirrorSurface.left * scale,
          top: mirrorSurface.top * scale,
          width: mirrorSurface.width * scale,
          height: mirrorSurface.height * scale,
          overflow: "hidden",
          backgroundColor: "#0c1220",
          borderRadius: 4 * scale,
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: mirrorSurface.width * scale,
            height: mirrorSurface.height * scale,
            backgroundColor: "#15233c",
            opacity: blueBusLight,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: mirrorSurface.width * scale,
            height: 36 * scale,
            backgroundColor: "#3d4d63",
            opacity: 0.22 + warmBusLight * 0.18,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 142 * scale,
            width: mirrorSurface.width * scale,
            height: 92 * scale,
            backgroundColor: "#0f1320",
            opacity: 0.88,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: lerp(8, -74, busLoop) * scale,
            top: 34 * scale,
            width: 120 * scale,
            height: 112 * scale,
          }}
        >
          {[0, 1, 2].map((i) => {
            const windowLeft = i * 40;
            const figureWindow = i === 1;
            return (
              <View
                key={`bus-window-${i}`}
                style={{
                  position: "absolute",
                  left: windowLeft * scale,
                  top: 0,
                  width: 32 * scale,
                  height: 74 * scale,
                  borderWidth: 2 * scale,
                  borderColor: "#5e6f84",
                  backgroundColor: blackout > 0.35 ? "#142540" : "#5d5360",
                  opacity: 0.95,
                  borderRadius: 4 * scale,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    left: 2 * scale,
                    top: 2 * scale,
                    width: 28 * scale,
                    height: 18 * scale,
                    backgroundColor: blackout > 0.1 ? "#1c4a7a" : "#d6b580",
                    opacity: 0.14 + warmBusLight * 0.52,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 4 * scale,
                    top: 44 * scale,
                    width: 24 * scale,
                    height: 22 * scale,
                    backgroundColor: "#1f2533",
                    borderTopLeftRadius: 8 * scale,
                    borderTopRightRadius: 8 * scale,
                  }}
                />
                {figureWindow ? (
                  <>
                    <View
                      style={{
                        position: "absolute",
                        left: 10 * scale,
                        top: 20 * scale,
                        width: 10 * scale,
                        height: 22 * scale,
                        backgroundColor: "#242932",
                        borderTopLeftRadius: 6 * scale,
                        borderTopRightRadius: 6 * scale,
                        borderBottomLeftRadius: 5 * scale,
                        borderBottomRightRadius: 5 * scale,
                        opacity: 0.9,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        left: 11 * scale,
                        top: 13 * scale,
                        width: 8 * scale,
                        height: 8 * scale,
                        backgroundColor: "#303746",
                        borderRadius: 4 * scale,
                      }}
                    />
                    <View
                      style={{
                        position: "absolute",
                        left: lerp(15, 22, figureGesture) * scale,
                        top: lerp(26, 20, figureGesture) * scale,
                        width: 9 * scale,
                        height: 3 * scale,
                        backgroundColor: "#2c3341",
                        borderRadius: 2 * scale,
                        transform: [{ rotate: `${lerp(18, -22, figureGesture)}deg` }],
                        opacity: 0.95,
                      }}
                    />
                  </>
                ) : null}
              </View>
            );
          })}
          <View
            style={{
              position: "absolute",
              left: -12 * scale,
              top: 80 * scale,
              width: 144 * scale,
              height: 4 * scale,
              backgroundColor: "#71829a",
              opacity: 0.32,
            }}
          />
        </View>
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: mirrorSurface.width * scale,
            height: mirrorSurface.height * scale,
            backgroundColor: "#6ab4ff",
            opacity: blackout * 0.2,
          }}
        />
      </View>

      {walkSteps.map((zone, index) => {
        const stepProgress = v3EaseInOut(
          v3Progress({ activeFlags, now }, "paper_steps_grown", {
            durationMs: 700,
            delayMs: zone.enableDelayMs ?? index * 150,
          }),
        );
        const localLeft = zone.x - object.x;
        const localTop = zone.y - object.y - 8;
        const sourceLeft = 286 + index * 8;
        const sourceTop = 204 + ((index % 2) * 5 - 2);
        const width = zone.width;
        const hingeLeft = mirrorFrame.left - 6 + index * 4;
        const liftArc = Math.sin(stepProgress * Math.PI) * (18 + index * 4);

        return (
          <View
            key={zone.id}
            style={{
              position: "absolute",
              left: lerp(sourceLeft, localLeft, stepProgress) * scale,
              top: (lerp(sourceTop, localTop, stepProgress) - liftArc) * scale,
              width: width * scale,
              height: 14 * scale,
              transform: [
                { rotate: `${lerp(index % 2 === 0 ? -14 : 12, -2 + index * 1.5, stepProgress)}deg` },
              ],
              opacity: stepProgress,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 4 * scale,
                width: width * scale,
                height: 8 * scale,
                backgroundColor: "#efe0ba",
                borderRadius: 2 * scale,
                borderWidth: 1 * scale,
                borderColor: "#a08c68",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 2 * scale,
                top: 6 * scale,
                width: Math.max(8, width - 6) * scale,
                height: 1 * scale,
                backgroundColor: "#9f8a62",
                opacity: 0.8,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (hingeLeft - lerp(sourceLeft, localLeft, stepProgress)) * scale,
                top: 7 * scale,
                width: Math.max(4, (localLeft - hingeLeft) + 6) * scale,
                height: 1 * scale,
                backgroundColor: "#d8c8a1",
                opacity: 0.25 + stepProgress * 0.3,
              }}
            />
          </View>
        );
      })}

      <View
        style={{
          position: "absolute",
          left: 362 * scale,
          top: 28 * scale,
          width: 82 * scale,
          height: 308 * scale,
          backgroundColor: "#000000",
          opacity: blackout * 0.14,
          borderRadius: 12 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 312 * scale,
          top: 54 * scale,
          width: 176 * scale,
          height: 300 * scale,
          backgroundColor: palette.glow,
          opacity: roomBlue * 0.32,
          borderRadius: 90 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 332 * scale,
          top: 262 * scale,
          width: 210 * scale,
          height: 66 * scale,
          backgroundColor: palette.glow,
          opacity: blackout * 0.13,
          borderRadius: 34 * scale,
          transform: [{ rotate: "-8deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 214 * scale,
          top: 302 * scale,
          width: 236 * scale,
          height: 18 * scale,
          backgroundColor: "#000000",
          borderRadius: 10 * scale,
          opacity: shadowOpacity,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 362 * scale,
          top: 360 * scale,
          width: 94 * scale,
          height: 12 * scale,
          backgroundColor: "#000000",
          borderRadius: 6 * scale,
          opacity: 0.22 + blackout * 0.18,
        }}
      />
    </View>
  );
};

const ticketStubClusterSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const flutter = v3Yoyo(v3Loop({ now: context.now }, 1300));

  const papers = [
    { left: 2, top: 10, width: 24, angle: -10, opacity: 0.78 },
    { left: 18, top: 4, width: 26, angle: 6, opacity: 0.88 },
    { left: 36, top: 12, width: 22, angle: -5, opacity: 0.7 },
    { left: 54, top: 6, width: 28, angle: 10, opacity: 0.84 },
  ];

  return (
    <View
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }}
    >
      {papers.map((paper, index) => (
        <View
          key={`stub-${index}`}
          style={{
            position: "absolute",
            left: paper.left * scale,
            top: (paper.top - flutter * (index % 2 === 0 ? 2.5 : 1.5)) * scale,
            width: paper.width * scale,
            height: 8 * scale,
            backgroundColor: "#e8dcc2",
            borderRadius: 2 * scale,
            borderWidth: 1 * scale,
            borderColor: "#ab9a77",
            opacity: paper.opacity,
            transform: [{ rotate: `${paper.angle + (flutter - 0.5) * 6}deg` }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 3 * scale,
              top: 3 * scale,
              width: Math.max(8, paper.width - 8) * scale,
              height: 1 * scale,
              backgroundColor: "#9c8f72",
              opacity: 0.7,
            }}
          />
        </View>
      ))}
    </View>
  );
};

const paperStepContactsSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, level, activeFlags, now } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const steps = getWalkableZones(context).filter((zone) => zone.id.startsWith("paper_step_"));
  const flicker = 0.55 + v3Yoyo(v3Loop({ now }, 1800)) * 0.25;

  return (
    <View
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }}
    >
      {steps.map((zone, index) => {
        const p = v3EaseInOut(
          v3Progress({ activeFlags, now }, "paper_steps_grown", {
            durationMs: 900,
            delayMs: zone.enableDelayMs ?? index * 150,
          }),
        );
        const left = zone.x - object.x;
        const top = zone.y - object.y;
        return (
          <View
            key={zone.id}
            style={{
              position: "absolute",
              left: left * scale,
              top: top * scale,
              width: zone.width * scale,
              height: 12 * scale,
              opacity: p,
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 3 * scale,
                top: 3 * scale,
                width: Math.max(8, zone.width - 8) * scale,
                height: 2 * scale,
                backgroundColor: "#fff4cf",
                borderRadius: 1 * scale,
                opacity: flicker,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 6 * scale,
                top: 7 * scale,
                width: Math.max(6, zone.width - 12) * scale,
                height: 1 * scale,
                backgroundColor: "#8b7656",
                opacity: 0.75,
              }}
            />
          </View>
        );
      })}
    </View>
  );
};

const blueGlowSpillSprite = (context: DreamObjectRenderContext) => {
  const { object, scale, helpers, activeFlags, now, palette } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const glow = v3EaseInOut(v3Progress({ activeFlags, now }, "bus_lights_off", { durationMs: 900 }));
  const pulse = 0.75 + v3Yoyo(v3Loop({ now }, 2600)) * 0.15;

  return (
    <View
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 18 * scale,
          top: 4 * scale,
          width: 80 * scale,
          height: 210 * scale,
          backgroundColor: palette.glow,
          opacity: glow * 0.16 * pulse,
          borderRadius: 40 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 28 * scale,
          width: 138 * scale,
          height: 116 * scale,
          backgroundColor: palette.glow,
          opacity: glow * 0.08,
          borderRadius: 58 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 16 * scale,
          top: 186 * scale,
          width: 116 * scale,
          height: 44 * scale,
          backgroundColor: palette.glow,
          opacity: glow * 0.12,
          borderRadius: 22 * scale,
          transform: [{ rotate: "-10deg" }],
        }}
      />
    </View>
  );
};

const stubLiftWindEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3EaseInOut(
    v3Progress({ activeFlags, now }, "paper_steps_grown", {
      durationMs: effect.durationMs ?? 1000,
    }),
  );
  const gust = v3Loop({ now }, 900);
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.glow;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        opacity: 1 - progress * 0.15,
      }}
    >
      {[0, 1, 2].map((i) => {
        const localT = clamp01(progress * 1.15 - i * 0.14);
        const arc = Math.sin((gust + i * 0.18) * Math.PI * 2) * 6;
        return (
          <View
            key={`wind-band-${i}`}
            style={{
              position: "absolute",
              left: lerp(8, 70 + i * 18, localT) * scale,
              top: (68 - i * 20 - arc) * scale,
              width: lerp(28, 64 - i * 4, localT) * scale,
              height: 2 * scale,
              backgroundColor: i === 1 ? secondary : color,
              opacity: 0.18 + localT * 0.4,
              borderRadius: 2 * scale,
              transform: [{ rotate: `${lerp(10, -40, localT)}deg` }],
            }}
          />
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const local = clamp01(progress * 1.2 - i * 0.08);
        return (
          <View
            key={`paper-mote-${i}`}
            style={{
              position: "absolute",
              left: lerp(18 + (i % 3) * 14, 92 + i * 7, local) * scale,
              top: (lerp(62 + (i % 4) * 9, 8 + i * 6, local) - Math.sin((gust + i * 0.11) * Math.PI * 2) * 5) * scale,
              width: (6 + (i % 2) * 4) * scale,
              height: 3 * scale,
              backgroundColor: color,
              opacity: 0.22 + local * 0.45,
              transform: [{ rotate: `${lerp(-6, 54 - i * 5, local)}deg` }],
              borderRadius: 1 * scale,
            }}
          />
        );
      })}
    </View>
  );
};

const paperHingeFlickerEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const settled = v3Progress({ activeFlags, now }, "paper_steps_grown", {
    durationMs: 1800,
  });
  const loop = v3Yoyo(v3Loop({ now }, 1500));
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.tileMid;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        opacity: settled,
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const baseTop = 118 - i * 26;
        return (
          <View
            key={`hinge-${i}`}
            style={{
              position: "absolute",
              left: (12 + i * 8) * scale,
              top: (baseTop + Math.sin((loop + i * 0.17) * Math.PI) * 2) * scale,
              width: (34 - i * 4) * scale,
              height: 2 * scale,
              backgroundColor: i % 2 === 0 ? color : secondary,
              opacity: 0.26 + loop * 0.35,
              transform: [{ rotate: `${-8 + i * 2}deg` }],
              borderRadius: 1 * scale,
            }}
          />
        );
      })}
    </View>
  );
};

const mirrorBlueGlowEffect = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const glow = v3EaseInOut(
    v3Progress({ activeFlags, now }, "bus_lights_off", {
      durationMs: effect.durationMs ?? 2200,
    }),
  );
  const drift = v3Loop({ now }, 2400);
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? "#16355f";

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        opacity: glow,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 30 * scale,
          top: 8 * scale,
          width: 46 * scale,
          height: 240 * scale,
          backgroundColor: color,
          opacity: 0.12 + glow * 0.12,
          borderRadius: 23 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 42 * scale,
          width: 152 * scale,
          height: 112 * scale,
          backgroundColor: color,
          opacity: 0.06 + glow * 0.08,
          borderRadius: 56 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 26 * scale,
          top: 180 * scale,
          width: 118 * scale,
          height: 54 * scale,
          backgroundColor: secondary,
          opacity: 0.14,
          borderRadius: 27 * scale,
        }}
      />
      {Array.from({ length: 10 }).map((_, i) => {
        const loop = (drift + i * 0.09) % 1;
        return (
          <View
            key={`blue-mote-${i}`}
            style={{
              position: "absolute",
              left: (54 + Math.sin((loop + i * 0.1) * Math.PI * 2) * (24 + (i % 3) * 6)) * scale,
              top: (220 - loop * 170 - (i % 4) * 8) * scale,
              width: (3 + (i % 2)) * scale,
              height: (3 + (i % 2)) * scale,
              backgroundColor: color,
              opacity: 0.14 + glow * 0.32,
              borderRadius: 3 * scale,
            }}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "mirror-waiting-room-v3-director-smoke-lab",
  gameId: "mirror-waiting-room-v3-director-smoke-lab",
  needsContinuousClock: true,
  objectSprites: {
    waiting_room_mirror_system: wallSystemSprite,
    ticket_stub_cluster: ticketStubClusterSprite,
    paper_step_contacts: paperStepContactsSprite,
    blue_glow_spill: blueGlowSpillSprite,
  },
  effectTypes: {
    stub_lift_wind: stubLiftWindEffect,
    paper_hinge_flicker: paperHingeFlickerEffect,
    mirror_blue_glow: mirrorBlueGlowEffect,
  },
  getActionLabel: (object) => {
    if (object.id === "ticket_stub_cluster") return "Lift the ticket stubs";
    if (object.id === "mirror_close_trigger") return "Stand beside the mirror";
    return undefined;
  },
};
