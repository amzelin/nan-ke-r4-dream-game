import React from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const isActive = (context: { activeFlags: Record<string, number> }, flag: string): boolean =>
  typeof context.activeFlags[flag] === "number";

const objectBox = (context: DreamObjectRenderContext) => {
  const { object, scale } = context;
  return [
    { position: "absolute" as const },
    context.helpers.rect(object.y, object.x, object.width, object.height, scale),
  ];
};

const effectBox = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  return {
    position: "absolute" as const,
    left: effect.x * scale,
    top: effect.y * scale,
    width: effect.width * scale,
    height: effect.height * scale,
  };
};

const local = (
  left: number | `${number}%`,
  top: number | `${number}%`,
  width: number | `${number}%`,
  height: number | `${number}%`,
  extra?: Record<string, unknown>,
) => ({
  position: "absolute" as const,
  left,
  top,
  width,
  height,
  ...(extra ?? {}),
});

const ClassroomCompositor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#151525" })} />
      <View style={local(0, 68 * s, "100%", 34 * s, { backgroundColor: "#0b0b16" })} />
      <View style={local(0, 100 * s, "100%", 356 * s, { backgroundColor: "#201f34" })} />
      <View style={local(54 * s, 52 * s, 210 * s, 46 * s, { backgroundColor: "#34435f", opacity: 0.28, borderRadius: 12 * s })} />
      <View style={local(28 * s, 446 * s, 904 * s, 16 * s, { backgroundColor: "#0c0c15", opacity: 0.8, borderRadius: 8 * s })} />
      <View style={local(0, 456 * s, "100%", 84 * s, { backgroundColor: "#1b1928" })} />
      {Array.from({ length: 12 }).map((_, i) => (
        <View
          key={`floor-board-${i}`}
          style={local(i * 86 * s, 456 * s, 2 * s, 84 * s, {
            backgroundColor: "#343047",
            opacity: 0.75,
          })}
        />
      ))}
      <View style={local(92 * s, 394 * s, 272 * s, 58 * s, { backgroundColor: "#1b1827", borderRadius: 6 * s })} />
      <View style={local(102 * s, 382 * s, 252 * s, 18 * s, { backgroundColor: "#39334c", borderRadius: 7 * s })} />
      <View style={local(118 * s, 450 * s, 10 * s, 28 * s, { backgroundColor: "#0c0b12" })} />
      <View style={local(326 * s, 450 * s, 10 * s, 28 * s, { backgroundColor: "#0c0b12" })} />
      <View style={local(682 * s, 388 * s, 106 * s, 62 * s, { backgroundColor: "#181622", borderRadius: 5 * s })} />
      <View style={local(670 * s, 378 * s, 130 * s, 16 * s, { backgroundColor: "#342f48", borderRadius: 6 * s })} />
      <View style={local(382 * s, 118 * s, 196 * s, 10 * s, { backgroundColor: "#0e0d17", opacity: 0.9 })} />
      <View style={local(240 * s, 148 * s, 116 * s, 98 * s, { backgroundColor: "#11101c", borderRadius: 4 * s })} />
      <View style={local(604 * s, 140 * s, 130 * s, 106 * s, { backgroundColor: "#11101c", borderRadius: 4 * s })} />
      <View style={local(388 * s, 118 * s, 184 * s, 166 * s, { backgroundColor: "#10101b", opacity: 0.45, borderRadius: 8 * s })} />
    </View>
  );
};

const FirstWetPainting = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const pulled = isActive(context, "corridor_extended");
  const p = v3EaseInOut(v3Progress(context, "corridor_extended", { durationMs: 1400 }));
  const drip = v3Yoyo(v3Loop({ now: context.now }, 2200));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#15111b", borderRadius: 8 * s })} />
      <View style={local(7 * s, 7 * s, 182 * s, 132 * s, { backgroundColor: "#58422e", borderRadius: 5 * s })} />
      <View style={local(15 * s, 15 * s, 166 * s, 116 * s, { overflow: "hidden", backgroundColor: "#263040" })}>
        <View style={local(0, 0, "100%", "100%", { backgroundColor: "#253044" })} />
        <View style={local(18 * s, 8 * s, 130 * s, 42 * s, { backgroundColor: "#3a4960", opacity: 0.9, transform: [{ skewX: "-12deg" }] })} />
        <View style={local(54 * s, 0, 22 * s, 116 * s, { backgroundColor: "#151c2a", opacity: 0.72 })} />
        <View style={local(105 * s, 0, 24 * s, 116 * s, { backgroundColor: "#182031", opacity: 0.76 })} />
        <View style={local(20 * s, 74 * s, 130 * s, 18 * s, { backgroundColor: "#4fd6d2", opacity: 0.75, borderRadius: 9 * s })} />
        <View style={local(34 * s, 88 * s, 104 * s, 20 * s, { backgroundColor: "#d56bff", opacity: 0.42, borderRadius: 10 * s })} />
        {[18, 56, 92, 128, 152].map((x, i) => (
          <View
            key={`inside-drip-${i}`}
            style={local(x * s, (88 + drip * 12 + (i % 2) * 7) * s, (5 + (i % 2) * 3) * s, (22 + i * 3) * s, {
              backgroundColor: i % 2 ? "#d56bff" : "#4fd6d2",
              opacity: 0.82,
              borderRadius: 5 * s,
            })}
          />
        ))}
        {pulled ? (
          <View
            style={local(22 * s, 100 * s, 124 * s, 26 * s, {
              backgroundColor: "#4fd6d2",
              opacity: 0.35 + p * 0.45,
              borderRadius: 13 * s,
              transform: [{ translateY: p * 14 * s }],
            })}
          />
        ) : null}
      </View>
      <View style={local(0, 0, "100%", 12 * s, { backgroundColor: "#746049", borderRadius: 5 * s })} />
      <View style={local(0, 134 * s, "100%", 12 * s, { backgroundColor: "#37291f", borderRadius: 5 * s })} />
      <View style={local(0, 0, 12 * s, "100%", { backgroundColor: "#6b553e", borderRadius: 5 * s })} />
      <View style={local(184 * s, 0, 12 * s, "100%", { backgroundColor: "#2c211a", borderRadius: 5 * s })} />
    </View>
  );
};

const ClosedPaintingTwo = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const loop = v3Yoyo(v3Loop({ now: context.now }, 2600));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#1a1724", borderRadius: 5 * s })} />
      <View style={local(7 * s, 7 * s, 104 * s, 78 * s, { backgroundColor: "#5a4632", borderRadius: 4 * s })} />
      <View style={local(13 * s, 13 * s, 92 * s, 66 * s, { overflow: "hidden", backgroundColor: "#2b3146" })}>
        <View style={local(8 * s, 14 * s, 82 * s, 12 * s, { backgroundColor: "#ffd27a", opacity: 0.15 + loop * 0.12, borderRadius: 6 * s })} />
        <View style={local(18 * s, 34 * s, 70 * s, 16 * s, { backgroundColor: "#4fd6d2", opacity: 0.28, borderRadius: 8 * s })} />
        <View style={local(44 * s, 0, 9 * s, 66 * s, { backgroundColor: "#141827", opacity: 0.6 })} />
      </View>
    </View>
  );
};

const ClosedPaintingThree = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const loop = v3Yoyo(v3Loop({ now: context.now }, 2100, 300));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#171421", borderRadius: 5 * s })} />
      <View style={local(6 * s, 6 * s, 92 * s, 72 * s, { backgroundColor: "#4d3a2b", borderRadius: 4 * s })} />
      <View style={local(12 * s, 12 * s, 80 * s, 60 * s, { overflow: "hidden", backgroundColor: "#22273b" })}>
        <View style={local(0, 0, 80 * s, 28 * s, { backgroundColor: "#15192b" })} />
        <View style={local(10 * s, 32 * s, 56 * s, 10 * s, { backgroundColor: "#d56bff", opacity: 0.32, borderRadius: 5 * s })} />
        {[18, 42, 62].map((x, i) => (
          <View
            key={`closed3-drip-${i}`}
            style={local(x * s, (34 + loop * 8) * s, (4 + i) * s, (20 + i * 7) * s, {
              backgroundColor: i === 1 ? "#4fd6d2" : "#5b426f",
              borderRadius: 4 * s,
              opacity: 0.7,
            })}
          />
        ))}
      </View>
    </View>
  );
};

const PulledPaintRoute = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "corridor_extended", { durationMs: 1450 }));
  const pieces = [
    { id: "lip", x: 6, y: 8, w: 126, h: 28, c: "#4fd6d2", delay: 0 },
    { id: "first", x: 120, y: 42, w: 122, h: 30, c: "#45c5d8", delay: 0.16 },
    { id: "middle", x: 236, y: 78, w: 132, h: 32, c: "#5ad7c8", delay: 0.32 },
    { id: "raised", x: 360, y: 118, w: 136, h: 32, c: "#36b9d4", delay: 0.48 },
  ];
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      {pieces.map((piece) => {
        const q = Math.max(0, Math.min(1, (p - piece.delay) / 0.52));
        return (
          <View
            key={piece.id}
            style={local(piece.x * s, piece.y * s, piece.w * s, piece.h * s, {
              backgroundColor: piece.c,
              borderRadius: 13 * s,
              opacity: 0.25 + q * 0.75,
              transform: [{ translateX: -(1 - q) * 72 * s }, { translateY: -(1 - q) * 86 * s }, { scaleX: 0.35 + q * 0.65 }],
            })}
          >
            <View style={local("8%", "18%", "70%", "18%", { backgroundColor: "#f3fbff", opacity: 0.28, borderRadius: 8 * s })} />
            <View style={local("18%", "64%", "58%", "18%", { backgroundColor: "#d56bff", opacity: 0.25, borderRadius: 8 * s })} />
          </View>
        );
      })}
      <View style={local(442 * s, 88 * s, 48 * s, 72 * s, { borderLeftWidth: 4 * s, borderLeftColor: "#ffd27a", opacity: p })} />
    </View>
  );
};

const CorridorCompositor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#dfe6f5" })} />
      <View style={local(0, 74 * s, 1040 * s, 364 * s, { backgroundColor: "#c8d1e1" })} />
      <View style={local(0, 92 * s, 198 * s, 338 * s, { backgroundColor: "#d7deeb" })} />
      <View style={local(842 * s, 92 * s, 198 * s, 338 * s, { backgroundColor: "#b6c1d5" })} />
      <View style={local(168 * s, 112 * s, 704 * s, 326 * s, { backgroundColor: "#aeb9cc", opacity: 0.35 })} />
      <View style={local(0, 438 * s, 1040 * s, 102 * s, { backgroundColor: "#293342" })} />
      <View style={local(56 * s, 406 * s, 852 * s, 46 * s, { backgroundColor: "#50cbd5", opacity: 0.42, borderRadius: 23 * s })} />
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`perspective-line-${i}`}
          style={local((190 + i * 130) * s, 112 * s, 3 * s, 326 * s, {
            backgroundColor: "#778397",
            opacity: 0.22,
            transform: [{ skewX: `${i < 2 ? 16 : -16}deg` }],
          })}
        />
      ))}
      {[130, 260, 390, 520, 650, 780].map((x, i) => (
        <View
          key={`floor-shine-${i}`}
          style={local(x * s, (420 + (i % 2) * 7) * s, 92 * s, 8 * s, {
            backgroundColor: "#effcff",
            opacity: 0.18,
            borderRadius: 4 * s,
          })}
        />
      ))}
      <View style={local(902 * s, 274 * s, 88 * s, 164 * s, { backgroundColor: "#7f8795", opacity: 0.22, borderRadius: 8 * s })} />
    </View>
  );
};

const FootprintFloor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const open = isActive(context, "tiny_door_opened");
  const p = open ? v3Progress(context, "tiny_door_opened", { durationMs: 2400 }) : 0.45;
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 8 * s, "100%", 46 * s, { backgroundColor: "#49c8d1", opacity: 0.46, borderRadius: 24 * s })} />
      <View style={local(18 * s, 16 * s, 788 * s, 10 * s, { backgroundColor: "#f4ffff", opacity: 0.22, borderRadius: 5 * s })} />
      {Array.from({ length: 16 }).map((_, i) => {
        const visible = i / 15 <= p;
        return (
          <View
            key={`floor-footprint-${i}`}
            style={local((36 + i * 48) * s, (open ? 30 + (i % 2) * 10 : 36) * s, 20 * s, 10 * s, {
              backgroundColor: "#235c66",
              opacity: visible ? 0.46 : 0,
              borderRadius: 8 * s,
              transform: [{ rotate: `${i % 2 ? -8 : 10}deg` }],
            })}
          />
        );
      })}
    </View>
  );
};

const TinyDoor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "tiny_door_opened", { durationMs: 900 }));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#3a3440", borderRadius: 6 * s })} />
      <View style={local(7 * s, 8 * s, 56 * s, 132 * s, { backgroundColor: "#605168", borderRadius: 4 * s })} />
      <View
        style={local(9 * s, 10 * s, 52 * s, 128 * s, {
          backgroundColor: "#80718a",
          borderRadius: 4 * s,
          transform: [{ translateX: -p * 22 * s }, { skewY: `${-p * 10}deg` }],
        })}
      >
        <View style={local(8 * s, 12 * s, 36 * s, 42 * s, { borderWidth: 2 * s, borderColor: "#51475b", opacity: 0.75 })} />
        <View style={local(8 * s, 70 * s, 36 * s, 42 * s, { borderWidth: 2 * s, borderColor: "#51475b", opacity: 0.75 })} />
        <View style={local(39 * s, 66 * s, 7 * s, 7 * s, { backgroundColor: "#ffe0a0", borderRadius: 4 * s })} />
      </View>
      {p > 0 ? <View style={local(44 * s, 14 * s, 16 * s, 122 * s, { backgroundColor: "#d8eef6", opacity: p, borderRadius: 6 * s })} /> : null}
    </View>
  );
};

const RecedingLightCrack = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const loop = v3Yoyo(v3Loop({ now: context.now }, 1800));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { overflow: "hidden", backgroundColor: "#241d21", borderRadius: 6 * s })}>
        <View style={local(2 * s, 4 * s, 8 * s, 96 * s, { backgroundColor: "#ffe0a0", opacity: 0.74 + loop * 0.16, borderRadius: 5 * s })} />
        <View style={local(4 * s, 16 * s, 4 * s, 68 * s, { backgroundColor: "#ffffff", opacity: 0.55, borderRadius: 3 * s })} />
      </View>
    </View>
  );
};

const OpenDoorGlimpse = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "tiny_door_opened", { durationMs: 950 }));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { opacity: p })}>
        <View style={local(0, 0, "100%", "100%", { backgroundColor: "#7f8795", borderRadius: 6 * s })} />
        <View style={local(16 * s, 10 * s, 66 * s, 136 * s, { backgroundColor: "#d8eef6", borderRadius: 5 * s, overflow: "hidden" })}>
          <View style={local(0, 0, "100%", "55%", { backgroundColor: "#d8eef6" })} />
          <View style={local(0, 88 * s, "100%", 18 * s, { backgroundColor: "#7f9298", opacity: 0.75 })} />
          <View style={local(8 * s, 108 * s, 50 * s, 20 * s, { backgroundColor: "#65747c", opacity: 0.7, borderRadius: 4 * s })} />
          <View style={local(42 * s, 28 * s, 16 * s, 44 * s, { backgroundColor: "#2ecbd3", opacity: 0.45, borderRadius: 8 * s })} />
        </View>
      </View>
    </View>
  );
};

const PlaygroundCompositor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#f4efe5" })} />
      <View style={local(0, 0, "100%", 270 * s, { backgroundColor: "#d8eef6" })} />
      {[18, 88, 176, 274, 380, 520, 690, 840, 1000].map((x, i) => (
        <View
          key={`paper-fiber-${i}`}
          style={local(x * s, (28 + (i % 4) * 42) * s, (90 + (i % 3) * 44) * s, 2 * s, {
            backgroundColor: "#ffffff",
            opacity: 0.28,
            transform: [{ rotate: `${i % 2 ? -5 : 4}deg` }],
          })}
        />
      ))}
      <View style={local(0, 334 * s, 1100 * s, 42 * s, { backgroundColor: "#6f8087", opacity: 0.55 })} />
      {Array.from({ length: 18 }).map((_, i) => (
        <View key={`fence-post-${i}`} style={local(i * 66 * s, 312 * s, 4 * s, 78 * s, { backgroundColor: "#52636b", opacity: 0.45 })} />
      ))}
      <View style={local(0, 454 * s, 1100 * s, 86 * s, { backgroundColor: "#65747c" })} />
      <View style={local(0, 442 * s, 1100 * s, 18 * s, { backgroundColor: "#aeb8b9", opacity: 0.8 })} />
      <View style={local(444 * s, 438 * s, 226 * s, 24 * s, { backgroundColor: "#1f2830", opacity: 0.18, borderRadius: 40 * s })} />
      <View style={local(812 * s, 288 * s, 90 * s, 120 * s, { backgroundColor: "#57585f", opacity: 0.5, borderRadius: 4 * s })} />
    </View>
  );
};

const GiantBrush = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "sky_painted", { durationMs: 1700 }));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={{ position: "absolute", left: 0, top: p * 26 * s, width: "100%", height: "100%" }}>
        <View style={local(92 * s, 0, 42 * s, 286 * s, { backgroundColor: "#7a4b32", borderRadius: 18 * s })} />
        <View style={local(98 * s, 0, 10 * s, 286 * s, { backgroundColor: "#d29a66", opacity: 0.45, borderRadius: 8 * s })} />
        <View style={local(72 * s, 274 * s, 82 * s, 38 * s, { backgroundColor: "#c8c2b2", borderRadius: 8 * s })} />
        <View style={local(66 * s, 306 * s, 94 * s, 116 * s, { backgroundColor: "#293843", borderRadius: 44 * s })} />
        <View style={local(82 * s, 318 * s, 62 * s, 92 * s, { backgroundColor: "#2ecbd3", opacity: 0.82, borderRadius: 34 * s })} />
        <View style={local(102 * s, 400 * s, 22 * s, 40 * s, { backgroundColor: "#2ecbd3", borderRadius: 14 * s })} />
        <View style={local(109 * s, 430 * s, 8 * s, 14 * s, { backgroundColor: "#ffbf66", opacity: 0.9, borderRadius: 5 * s })} />
      </View>
    </View>
  );
};

const BrushShadow = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3Yoyo(v3Loop({ now: context.now }, 2400));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 6 * s, "100%", 32 * s, { backgroundColor: "#1f2830", opacity: 0.28 + p * 0.08, borderRadius: 32 * s })} />
      <View style={local(88 * s, 0, 190 * s, 44 * s, { backgroundColor: "#1f2830", opacity: 0.16, borderRadius: 28 * s })} />
    </View>
  );
};

const LowBrushDrop = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3Yoyo(v3Loop({ now: context.now }, 1500));
  const triggered = v3Progress(context, "sky_painted", { durationMs: 1200 });
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View
        style={local(10 * s, (2 + p * 8 + triggered * 10) * s, 24 * s, 54 * s, {
          backgroundColor: "#2ecbd3",
          borderRadius: 18 * s,
          opacity: 0.94,
          transform: [{ scaleY: 1 + p * 0.14 }],
        })}
      />
      <View style={local(16 * s, (54 + p * 8) * s, 12 * s, 12 * s, { backgroundColor: "#ffbf66", opacity: 0.85, borderRadius: 8 * s })} />
      <View style={local(17 * s, 11 * s, 7 * s, 20 * s, { backgroundColor: "#ffffff", opacity: 0.38, borderRadius: 5 * s })} />
    </View>
  );
};

const SkyStroke = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "sky_painted", { durationMs: 2300 }));
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { overflow: "hidden" })}>
        <View
          style={local(0, 18 * s, `${Math.max(8, p * 100)}%`, 44 * s, {
            backgroundColor: "#2ecbd3",
            borderRadius: 28 * s,
            opacity: 0.82,
            transform: [{ rotate: "-4deg" }],
          })}
        />
        <View
          style={local(42 * s, 48 * s, `${Math.max(0, (p - 0.15) * 100)}%`, 18 * s, {
            backgroundColor: "#ffbf66",
            borderRadius: 16 * s,
            opacity: 0.58,
            transform: [{ rotate: "-4deg" }],
          })}
        />
        <View
          style={local(108 * s, 12 * s, `${Math.max(0, (p - 0.05) * 82)}%`, 10 * s, {
            backgroundColor: "#ffffff",
            borderRadius: 8 * s,
            opacity: 0.25,
            transform: [{ rotate: "-4deg" }],
          })}
        />
      </View>
    </View>
  );
};

const DistantDoor = (context: DreamObjectRenderContext) => {
  const s = context.scale;
  const tremble = isActive(context, "sky_painted") ? v3Yoyo(v3Loop({ now: context.now }, 180, 40)) : 0.5;
  const dx = isActive(context, "sky_painted") ? (tremble - 0.5) * 3 * s : 0;
  return (
    <View pointerEvents="none" style={objectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { backgroundColor: "#4d5058", borderRadius: 5 * s })} />
      <View style={local(8 * s, 8 * s, 74 * s, 104 * s, { backgroundColor: "#68656a", borderRadius: 4 * s })} />
      <View style={local(44 * s, 62 * s, 7 * s, 7 * s, { backgroundColor: "#ffbf66", borderRadius: 4 * s })} />
      <View
        style={local(22 * s, 24 * s, 46 * s, 36 * s, {
          backgroundColor: "#2b2430",
          borderWidth: 3 * s,
          borderColor: "#7a5c3b",
          overflow: "hidden",
          transform: [{ translateX: dx }],
        })}
      >
        <View style={local(3 * s, 3 * s, 34 * s, 22 * s, { backgroundColor: "#171525" })} />
        <View style={local(6 * s, 8 * s, 28 * s, 5 * s, { backgroundColor: "#4fd6d2", opacity: 0.72, borderRadius: 3 * s })} />
        <View style={local(20 * s, 4 * s, 4 * s, 24 * s, { backgroundColor: "#ffd27a", opacity: 0.55 })} />
        <View style={local(8 * s, 24 * s, 26 * s, 5 * s, { backgroundColor: "#302c43" })} />
      </View>
    </View>
  );
};

const PaintDripsEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const count = context.effect.count ?? 10;
  const p = v3Progress(context, context.effect.triggerFlag ?? "corridor_extended", { durationMs: context.effect.durationMs ?? 1800 });
  const loop = v3Yoyo(v3Loop({ now: context.now }, 1700));
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      {Array.from({ length: count }).map((_, i) => {
        const x = ((i * 37) % 100);
        const dropP = Math.max(0, Math.min(1, p * 1.25 - (i % 5) * 0.1));
        return (
          <View
            key={`paint-drip-${i}`}
            style={local(`${x}%`, (6 + dropP * 70 + loop * ((i % 3) + 1) * 3) * s, (4 + (i % 3) * 2) * s, (16 + (i % 4) * 9) * s, {
              backgroundColor: i % 2 ? secondary : color,
              opacity: 0.18 + dropP * 0.72,
              borderRadius: 8 * s,
            })}
          />
        );
      })}
    </View>
  );
};

const PaintPathExtensionEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3EaseInOut(v3Progress(context, "corridor_extended", { durationMs: context.effect.durationMs ?? 1700 }));
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={`extension-sheen-${i}`}
          style={local((12 + i * 22) * s, (14 + i * 32) * s, (92 + i * 8) * s, 8 * s, {
            backgroundColor: i % 2 ? secondary : color,
            opacity: Math.max(0, p - i * 0.16) * 0.55,
            borderRadius: 7 * s,
            transform: [{ translateX: p * (120 + i * 28) * s }],
          })}
        />
      ))}
    </View>
  );
};

const WetFootprintsEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.shadow;
  const secondary = context.effect.secondaryColor ?? context.palette.accent;
  const count = context.effect.count ?? 20;
  const p = v3Progress(context, "tiny_door_opened", { durationMs: context.effect.durationMs ?? 2600 });
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      {Array.from({ length: count }).map((_, i) => {
        const show = i / Math.max(1, count - 1) <= p;
        return (
          <View
            key={`wet-footprint-${i}`}
            style={local((i * 28) * s, (12 + (i % 2) * 16) * s, 18 * s, 10 * s, {
              backgroundColor: i % 5 === 0 ? secondary : color,
              opacity: show ? 0.48 : 0,
              borderRadius: 8 * s,
              transform: [{ rotate: `${i % 2 ? -12 : 12}deg` }],
            })}
          />
        );
      })}
    </View>
  );
};

const RecedingLightEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? "#ffffff";
  const p = v3EaseInOut(v3Progress(context, "tiny_door_opened", { durationMs: context.effect.durationMs ?? 1600 }));
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { overflow: "hidden", backgroundColor: "#1d1923", borderRadius: 6 * s })}>
        <View
          style={local((2 + p * 4) * s, (4 + p * 38) * s, (8 - p * 5) * s, (96 - p * 70) * s, {
            backgroundColor: color,
            opacity: 0.82 * (1 - p * 0.55),
            borderRadius: 6 * s,
          })}
        />
        <View
          style={local((4 + p * 4) * s, (14 + p * 42) * s, Math.max(1, 3 - p * 2) * s, (60 - p * 48) * s, {
            backgroundColor: secondary,
            opacity: 0.58 * (1 - p),
            borderRadius: 4 * s,
          })}
        />
      </View>
    </View>
  );
};

const SkyBrushStrokeEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3EaseInOut(v3Progress(context, "sky_painted", { durationMs: context.effect.durationMs ?? 2600 }));
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      <View style={local(0, 0, "100%", "100%", { overflow: "hidden" })}>
        <View
          style={local(0, 4 * s, `${p * 100}%`, 58 * s, {
            backgroundColor: color,
            opacity: 0.36,
            borderRadius: 32 * s,
            transform: [{ rotate: "-4deg" }],
          })}
        />
        <View
          style={local(0, 22 * s, `${p * 96}%`, 22 * s, {
            backgroundColor: secondary,
            opacity: 0.42,
            borderRadius: 18 * s,
            transform: [{ rotate: "-4deg" }],
          })}
        />
        <View
          style={local((p * 640 - 28) * s, 0, 42 * s, 86 * s, {
            backgroundColor: "#ffffff",
            opacity: p > 0 && p < 1 ? 0.28 : 0,
            borderRadius: 24 * s,
            transform: [{ rotate: "-4deg" }],
          })}
        />
      </View>
    </View>
  );
};

const FramedPictureTrembleEffect = (context: DreamEffectRenderContext) => {
  const s = context.scale;
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.accent;
  const p = v3Progress(context, "sky_painted", { durationMs: context.effect.durationMs ?? 1600 });
  const shake = (v3Yoyo(v3Loop({ now: context.now }, 120)) - 0.5) * (1 - Math.min(1, p)) * 8 * s;
  return (
    <View pointerEvents="none" style={effectBox(context)}>
      <View
        style={local(0, 0, "100%", "100%", {
          borderWidth: 2 * s,
          borderColor: color,
          opacity: 0.65 * (1 - Math.max(0, p - 0.65)),
          transform: [{ translateX: shake }],
        })}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View
          key={`picture-spark-${i}`}
          style={local((4 + i * 7) * s, ((i % 2) * 22) * s, 3 * s, 3 * s, {
            backgroundColor: i % 2 ? secondary : color,
            opacity: Math.max(0, 1 - p) * 0.75,
            borderRadius: 3 * s,
            transform: [{ translateY: p * (i % 2 ? -10 : 10) * s }],
          })}
        />
      ))}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-skybrush-lab",
  gameId: "paint-corridor-playground-v3-skybrush-lab",
  needsContinuousClock: true,
  objectSprites: {
    skybrush_dark_art_classroom_compositor: ClassroomCompositor,
    skybrush_first_wet_corridor_painting: FirstWetPainting,
    skybrush_closed_wet_painting_two: ClosedPaintingTwo,
    skybrush_closed_wet_painting_three: ClosedPaintingThree,
    skybrush_pulled_paint_route: PulledPaintRoute,
    skybrush_wet_paint_corridor_compositor: CorridorCompositor,
    skybrush_wet_footprint_floor: FootprintFloor,
    skybrush_tiny_corridor_door: TinyDoor,
    skybrush_receding_classroom_light_crack: RecedingLightCrack,
    skybrush_open_tiny_door_playground_glimpse: OpenDoorGlimpse,
    skybrush_washed_paper_playground_compositor: PlaygroundCompositor,
    skybrush_giant_paintbrush: GiantBrush,
    skybrush_brush_shadow_contact: BrushShadow,
    skybrush_low_hanging_paint_drop: LowBrushDrop,
    skybrush_sky_stroke: SkyStroke,
    skybrush_distant_door_with_tiny_painting: DistantDoor,
    v3_empty_hotspot: () => undefined,
  },
  effectTypes: {
    paint_drips: PaintDripsEffect,
    paint_path_extension: PaintPathExtensionEffect,
    wet_footprints: WetFootprintsEffect,
    receding_light_in_crack: RecedingLightEffect,
    sky_brush_stroke: SkyBrushStrokeEffect,
    framed_picture_tremble: FramedPictureTrembleEffect,
  },
  getActionLabel: (object) => {
    if (object.id === "touchable-frame-lip-hotspot") return "touch wet frame";
    if (object.id === "push-tiny-door-hotspot") return "push tiny door";
    if (object.id === "touch-brush-drop-hotspot") return "touch paint drop";
    if (object.id === "look-at-compressed-origin-hotspot") return "look at tiny painting";
    return undefined;
  },
};
