import React from "react";
import { View } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const abs = (left: number, top: number, width: number, height: number) => ({
  position: "absolute" as const,
  left,
  top,
  width,
  height,
});

const renderInObject = (
  context: DreamObjectRenderContext,
  children: React.ReactNode,
  extra?: Record<string, unknown>,
) => {
  const { object, helpers, scale } = context;
  return (
    <View
      pointerEvents="none"
      style={[
        helpers.rect(object.y, object.x, object.width, object.height, scale),
        { overflow: "visible" },
        extra as never,
      ]}
    >
      {children}
    </View>
  );
};

const renderInEffect = (
  context: DreamEffectRenderContext,
  children: React.ReactNode,
  extra?: Record<string, unknown>,
) => {
  const { effect, helpers, scale } = context;
  return (
    <View
      pointerEvents="none"
      style={[
        helpers.rect(effect.y, effect.x, effect.width, effect.height, scale),
        { overflow: "visible" },
        extra as never,
      ]}
    >
      {children}
    </View>
  );
};

const ClassroomCompositor = (context: DreamObjectRenderContext) => {
  const { object, palette, now } = context;
  const blink = 0.08 + 0.08 * v3Yoyo(v3Loop({ now }, 3400));

  return renderInObject(
    context,
    <>
      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: "#171723" }]} />
      <View style={[abs(0, 58, object.width, 288), { backgroundColor: "#1f1b28", opacity: 0.92 }]} />
      <View style={[abs(0, 346, object.width, 74), { backgroundColor: "#312935" }]} />
      <View style={[abs(0, 420, object.width, 120), { backgroundColor: "#4f4348" }]} />
      <View style={[abs(84, 126, 170, 130), { backgroundColor: "#425066", opacity: 0.12 + blink }]} />
      <View style={[abs(248, 60, 470, 52), { backgroundColor: "#0f1220", opacity: 0.28 }]} />

      <View style={[abs(116, 332, 112, 70), { backgroundColor: "#423643", borderWidth: 3, borderColor: "#2a212d" }]} />
      <View style={[abs(236, 332, 112, 70), { backgroundColor: "#443743", borderWidth: 3, borderColor: "#2a212d" }]} />
      <View style={[abs(356, 332, 112, 70), { backgroundColor: "#463944", borderWidth: 3, borderColor: "#2a212d" }]} />
      <View style={[abs(106, 392, 132, 12), { backgroundColor: "#231b22" }]} />
      <View style={[abs(226, 392, 132, 12), { backgroundColor: "#231b22" }]} />
      <View style={[abs(346, 392, 132, 12), { backgroundColor: "#231b22" }]} />

      <View style={[abs(540, 84, 320, 278), { borderWidth: 6, borderColor: "#302939", backgroundColor: "#231e29" }]} />
      <View style={[abs(536, 80, 328, 286), { borderWidth: 2, borderColor: "#6a5a64", opacity: 0.25 }]} />

      <View style={[abs(604, 100, 180, 230), { borderWidth: 5, borderColor: "#8f7672", backgroundColor: "#31253a" }]} />
      <View style={[abs(794, 118, 62, 92), { borderWidth: 4, borderColor: "#786761", backgroundColor: "#503e4f" }]} />
      <View style={[abs(794, 226, 62, 92), { borderWidth: 4, borderColor: "#786761", backgroundColor: "#58424b" }]} />

      <View style={[abs(0, 0, object.width, object.height), { backgroundColor: palette.shadow, opacity: 0.08 }]} />
    </>,
  );
};

const TriptychWetPaintings = (context: DreamObjectRenderContext) => {
  const dripLoop = v3Yoyo(v3Loop({ now: context.now }, 2200));
  const firstFrame = { x: 40, y: 16, width: 176, height: 226 };

  return renderInObject(
    context,
    <>
      <View style={[abs(0, 0, 286, 256), { backgroundColor: "transparent" }]} />

      <View style={[abs(firstFrame.x, firstFrame.y, firstFrame.width, firstFrame.height), { borderWidth: 6, borderColor: "#9b857d", backgroundColor: "#3a2b44" }]} />
      <View style={[abs(firstFrame.x + 10, firstFrame.y + 10, firstFrame.width - 20, firstFrame.height - 20), { overflow: "hidden", backgroundColor: "#241a2e" }]}>
        <View style={[abs(44, 10, 62, 190), { backgroundColor: "#4d3d5f" }]} />
        <View style={[abs(56, 18, 38, 174), { backgroundColor: "#2f263b" }]} />
        <View style={[abs(48, 146, 54, 28), { backgroundColor: "#7e4363", opacity: 0.65 }]} />
        <View style={[abs(0, 188, firstFrame.width - 20, 18), { backgroundColor: "#9a4d6e", opacity: 0.48 }]} />
        {[0, 1, 2, 3].map((i) => (
          <View
            key={`trip-drip-${i}`}
            style={[
              abs(24 + i * 28, 156 + i * 4, 8, 34 + dripLoop * (10 + i * 3)),
              {
                backgroundColor: i % 2 === 0 ? "#bf5e81" : "#8a3f5e",
                borderRadius: 5,
                opacity: 0.7,
              },
            ]}
          />
        ))}
      </View>

      <View style={[abs(228, 28, 44, 78), { borderWidth: 4, borderColor: "#786761", backgroundColor: "#4e4051" }]} />
      <View style={[abs(228, 128, 44, 78), { borderWidth: 4, borderColor: "#786761", backgroundColor: "#5a4652" }]} />
    </>,
  );
};

const PaintingCorridorDepth = (context: DreamObjectRenderContext) => {
  const sway = v3Yoyo(v3Loop({ now: context.now }, 2600));

  return renderInObject(
    context,
    <>
      <View style={[abs(0, 0, 136, 182), { overflow: "hidden", backgroundColor: "#261d31", borderWidth: 2, borderColor: "#4f3a5b" }]}>
        <View style={[abs(14, 0, 28, 182), { backgroundColor: "#5f5167", opacity: 0.42 }]} />
        <View style={[abs(94, 0, 28, 182), { backgroundColor: "#64566e", opacity: 0.42 }]} />
        <View style={[abs(42, 0, 52, 182), { backgroundColor: "#3a3147", opacity: 0.55 }]} />
        <View style={[abs(30, 138, 76, 30), { backgroundColor: "#a44f70", opacity: 0.55 }]} />
        <View style={[abs(44, 78, 48, 10), { backgroundColor: "#efc788", opacity: 0.12 + sway * 0.08 }]} />
        {[0, 1, 2, 3].map((i) => (
          <View
            key={`depth-line-${i}`}
            style={[
              abs(14 + i * 28, 4, 2, 170),
              {
                backgroundColor: "#d15a7a",
                opacity: 0.22 + (i % 2) * 0.08,
              },
            ]}
          />
        ))}
      </View>
    </>,
  );
};

const PaintCorridorExtension = (context: DreamObjectRenderContext) => {
  const unfold = v3EaseInOut(v3Progress(context, "painting_path_extended", { durationMs: 1400 }));
  const sheen = v3Yoyo(v3Loop({ now: context.now }, 1800));

  return renderInObject(
    context,
    <>
      <View
        style={[
          abs(0, 10 + (1 - unfold) * 10, 266, 34 + unfold * 14),
          {
            backgroundColor: "#b45173",
            borderWidth: 3,
            borderColor: "#7a3551",
            opacity: 0.5 + unfold * 0.5,
          },
        ]}
      />
      <View
        style={[
          abs(12, 16 + (1 - unfold) * 8, 230, 18 + unfold * 10),
          { backgroundColor: "#d56b8c", opacity: 0.22 + sheen * 0.16, borderRadius: 10 },
        ]}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View
          key={`path-mark-${i}`}
          style={[
            abs(22 + i * 38, 22 + (i % 2) * 5, 18, 10),
            {
              backgroundColor: i % 2 === 0 ? "#853653" : "#c67390",
              opacity: 0.18 + unfold * 0.28,
              borderRadius: 10,
            },
          ]}
        />
      ))}
    </>,
  );
};

const WetCorridorCompositor = (context: DreamObjectRenderContext) => {
  const slow = v3Yoyo(v3Loop({ now: context.now }, 4200));

  return renderInObject(
    context,
    <>
      <View style={[abs(0, 0, 1180, 540), { backgroundColor: "#2d2435" }]} />
      <View style={[abs(24, 54, 314, 392), { backgroundColor: "#efe4df", opacity: 0.13 }]} />
      <View style={[abs(850, 48, 286, 392), { backgroundColor: "#f4ebe6", opacity: 0.12 }]} />
      <View style={[abs(320, 62, 540, 300), { backgroundColor: "#6a5b74", opacity: 0.18 }]} />
      <View style={[abs(90, 328, 950, 80), { backgroundColor: "#aa4f71", opacity: 0.34 }]} />
      <View style={[abs(116, 344, 898, 24), { backgroundColor: "#d66a8b", opacity: 0.18 + slow * 0.12 }]} />
      <View style={[abs(0, 232, 1180, 162), { backgroundColor: "#382d42", opacity: 0.26 }]} />

      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`paper-seam-${i}`}
          style={[
            abs(164 + i * 186, 76 + (i % 2) * 10, 2, 250),
            { backgroundColor: "#ffffff", opacity: 0.05 },
          ]}
        />
      ))}
    </>,
  );
};

const TinyDoorClosed = (context: DreamObjectRenderContext) => {
  return renderInObject(
    context,
    <>
      <View style={[abs(12, 6, 54, 122), { backgroundColor: "#54404a", borderWidth: 4, borderColor: "#2b2128" }]} />
      <View style={[abs(36, 18, 8, 102), { backgroundColor: "#efc788", opacity: 0.55 }]} />
      <View style={[abs(48, 66, 6, 6), { backgroundColor: "#bfa7a0", borderRadius: 3 }]} />
      <View style={[abs(4, 0, 70, 132), { borderWidth: 2, borderColor: "#7a6670", opacity: 0.45 }]} />
    </>,
  );
};

const TinyDoorOpen = (context: DreamObjectRenderContext) => {
  return renderInObject(
    context,
    <>
      <View style={[abs(26, 12, 56, 124), { backgroundColor: "#bfcfd5", opacity: 0.4 }]} />
      <View style={[abs(12, 6, 34, 126), { backgroundColor: "#4a3840", borderWidth: 3, borderColor: "#261e23" }]} />
      <View style={[abs(46, 6, 30, 126), { backgroundColor: "#67515b", borderWidth: 3, borderColor: "#2b2128", opacity: 0.9 }]} />
      <View style={[abs(80, 0, 10, 138), { backgroundColor: "#efe8dd", opacity: 0.18 }]} />
    </>,
  );
};

const PlaygroundCompositor = (context: DreamObjectRenderContext) => {
  const wash = v3Yoyo(v3Loop({ now: context.now }, 3600));

  return renderInObject(
    context,
    <>
      <View style={[abs(0, 0, 960, 540), { backgroundColor: "#dfe8ea" }]} />
      <View style={[abs(-20 + wash * 18, 36, 1000, 110), { backgroundColor: "#d8e4e6", opacity: 0.42 }]} />
      <View style={[abs(10 - wash * 12, 122, 960, 94), { backgroundColor: "#bfd1d7", opacity: 0.34 }]} />
      <View style={[abs(0, 316, 960, 118), { backgroundColor: "#7a8c92", opacity: 0.24 }]} />
      <View style={[abs(0, 384, 960, 156), { backgroundColor: "#b2bdc0" }]} />
      <View style={[abs(96, 378, 768, 24), { backgroundColor: "#8f9a9f", opacity: 0.24 }]} />
    </>,
  );
};

const GiantPaintbrush = (context: DreamObjectRenderContext) => {
  const gather = v3Progress(context, "looked_back_small_painting", { durationMs: 1800 });
  const pulse = v3Yoyo(v3Loop({ now: context.now }, 2600));

  return renderInObject(
    context,
    <>
      <View style={[abs(52, 0, 34, 196), { backgroundColor: "#7b5b40", borderWidth: 3, borderColor: "#513826", borderRadius: 18 }]} />
      <View style={[abs(44, 182, 50, 44), { backgroundColor: "#9a7a58", borderWidth: 3, borderColor: "#654933", borderRadius: 10 }]} />
      <View style={[abs(26, 214, 86, 62), { backgroundColor: "#d0b89e", borderWidth: 3, borderColor: "#806a58", borderRadius: 36 }]} />
      <View style={[abs(30, 254, 78, 36), { backgroundColor: "#7c304c", opacity: 0.9, borderRadius: 18 }]} />
      <View style={[abs(44, 286, 50, 10), { backgroundColor: "#5b2438", opacity: 0.85, borderRadius: 8 }]} />
      <View
        style={[
          abs(56, 286, 26, 18 + gather * 18),
          {
            backgroundColor: "#9f3f63",
            borderRadius: 12,
            opacity: 0.2 + gather * 0.7 + pulse * 0.08,
          },
        ]}
      />
    </>,
  );
};

const DistantDoorSmallPainting = (context: DreamObjectRenderContext) => {
  const tremble = v3Progress(context, "looked_back_small_painting", { durationMs: 1200 });
  const offset = tremble > 0 ? (v3Yoyo(v3Loop({ now: context.now }, 180)) - 0.5) * 3 : 0;

  return renderInObject(
    context,
    <>
      <View style={[abs(30, 20, 72, 162), { backgroundColor: "#7d8a92", borderWidth: 4, borderColor: "#4b555b" }]} />
      <View style={[abs(72, 20, 16, 162), { backgroundColor: "#cbd6da", opacity: 0.18 }]} />
      <View style={[abs(44 + offset, 46 + offset, 52, 68), { borderWidth: 4, borderColor: "#7c6861", backgroundColor: "#33263c" }]} />
      <View style={[abs(50 + offset, 52 + offset, 40, 56), { overflow: "hidden", backgroundColor: "#251c2f" }]}>
        <View style={[abs(0, 0, 40, 56), { backgroundColor: "#2a2236" }]} />
        <View style={[abs(14, 8, 12, 40), { backgroundColor: "#4f405e", opacity: 0.85 }]} />
        <View style={[abs(0, 40, 40, 8), { backgroundColor: "#b45173", opacity: 0.5 }]} />
        <View style={[abs(3, 42, 6, 10), { backgroundColor: "#bf5f80", opacity: 0.7, borderRadius: 4 }]} />
      </View>
    </>,
  );
};

const PaintDripsEffect = (context: DreamEffectRenderContext) => {
  const progress = v3EaseInOut(v3Progress(context, context.effect.triggerFlag ?? "", { durationMs: context.effect.durationMs ?? 1800 }));
  const count = context.effect.count ?? 6;
  const base = context.effect.color ?? context.palette.accent;
  const dark = context.effect.secondaryColor ?? context.palette.shadow;

  return renderInEffect(
    context,
    <>
      {Array.from({ length: count }).map((_, i) => {
        const x = count === 1 ? context.effect.width * 0.44 : (i / Math.max(1, count - 1)) * (context.effect.width - 12);
        const delay = i * 0.08;
        const local = Math.max(0, Math.min(1, (progress - delay) / (1 - delay || 1)));
        const head = 8 + local * (context.effect.height * (0.36 + (i % 3) * 0.08));
        return (
          <React.Fragment key={`drip-${i}`}>
            <View
              style={[
                abs(x, 0, 4 + (i % 2), head),
                { backgroundColor: dark, opacity: 0.5, borderRadius: 6 },
              ]}
            />
            <View
              style={[
                abs(x - 2, Math.max(0, head - 8), 10, 12 + local * 10),
                { backgroundColor: base, opacity: 0.75, borderRadius: 8 },
              ]}
            />
          </React.Fragment>
        );
      })}
    </>,
  );
};

const PaintRibbonUnfurlEffect = (context: DreamEffectRenderContext) => {
  const progress = v3EaseInOut(v3Progress(context, context.effect.triggerFlag ?? "", { durationMs: context.effect.durationMs ?? 1400 }));
  const base = context.effect.color ?? context.palette.accent;
  const dark = context.effect.secondaryColor ?? context.palette.shadow;

  return renderInEffect(
    context,
    <>
      <View
        style={[
          abs(0, 24 - (1 - progress) * 12, context.effect.width * progress, 18 + progress * 18),
          {
            backgroundColor: base,
            opacity: 0.18 + progress * 0.26,
            borderRadius: 20,
          },
        ]}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`ribbon-${i}`}
          style={[
            abs(10 + i * 48, 10 + (i % 2) * 8, 34 + progress * 28, 4),
            {
              backgroundColor: i % 2 === 0 ? base : dark,
              opacity: 0.25 + progress * 0.35,
              borderRadius: 4,
            },
          ]}
        />
      ))}
    </>,
  );
};

const WetFootprintsEffect = (context: DreamEffectRenderContext) => {
  const progress = v3Progress(context, context.effect.triggerFlag ?? "", { durationMs: context.effect.durationMs ?? 2200 });
  const pulse = v3Yoyo(v3Loop({ now: context.now }, 900));
  const dark = context.effect.color ?? context.palette.accent;
  const light = context.effect.secondaryColor ?? context.palette.glow;
  const count = context.effect.count ?? 14;

  return renderInEffect(
    context,
    <>
      {Array.from({ length: count }).map((_, i) => {
        const x = 12 + i * ((context.effect.width - 32) / Math.max(1, count - 1));
        const y = 8 + (i % 2) * 12;
        const fade = Math.max(0.18, 0.85 - i * 0.04) * (0.35 + progress * 0.55);
        return (
          <React.Fragment key={`foot-${i}`}>
            <View
              style={[
                abs(x, y, 12, 20),
                {
                  backgroundColor: dark,
                  borderRadius: 8,
                  opacity: fade,
                },
              ]}
            />
            <View
              style={[
                abs(x + 8, y + 14, 10, 16),
                {
                  backgroundColor: light,
                  borderRadius: 8,
                  opacity: 0.12 + pulse * 0.12,
                },
              ]}
            />
          </React.Fragment>
        );
      })}
    </>,
  );
};

const RecedingLightEffect = (context: DreamEffectRenderContext) => {
  const progress = v3EaseInOut(v3Progress(context, context.effect.triggerFlag ?? "", { durationMs: context.effect.durationMs ?? 1200 }));
  const glow = context.effect.color ?? context.palette.glow;
  const deep = context.effect.secondaryColor ?? context.palette.accent;

  return renderInEffect(
    context,
    <>
      <View
        style={[
          abs(0 + progress * 10, 6 + progress * 10, 20 - progress * 10, 60 - progress * 28),
          {
            backgroundColor: glow,
            opacity: 0.38 + (1 - progress) * 0.32,
            borderRadius: 8,
          },
        ]}
      />
      <View
        style={[
          abs(5 + progress * 12, 16 + progress * 12, 12 - progress * 6, 40 - progress * 20),
          {
            backgroundColor: deep,
            opacity: 0.18 + (1 - progress) * 0.24,
            borderRadius: 8,
          },
        ]}
      />
    </>,
  );
};

const FrameTremorEffect = (context: DreamEffectRenderContext) => {
  const progress = v3Progress(context, context.effect.triggerFlag ?? "", { durationMs: context.effect.durationMs ?? 1200 });
  const loop = v3Yoyo(v3Loop({ now: context.now }, 140));
  const jitter = progress > 0 ? (loop - 0.5) * 4 : 0;
  const glow = context.effect.color ?? context.palette.glow;
  const shadow = context.effect.secondaryColor ?? context.palette.shadow;

  return renderInEffect(
    context,
    <>
      <View
        style={[
          abs(2 + jitter, 2 - jitter, context.effect.width - 4, context.effect.height - 4),
          {
            borderWidth: 2,
            borderColor: glow,
            opacity: 0.35 + progress * 0.3,
          },
        ]}
      />
      <View
        style={[
          abs(-1 - jitter, 1 + jitter, context.effect.width, context.effect.height),
          {
            borderWidth: 1,
            borderColor: shadow,
            opacity: 0.28 + progress * 0.18,
          },
        ]}
      />
    </>,
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-anchored-lab",
  gameId: "paint-corridor-playground-v3-anchored-lab",
  needsContinuousClock: true,
  objectSprites: {
    v3_compositor_dark_art_classroom: (context) => <ClassroomCompositor {...context} />,
    v3_triptych_wet_paintings: (context) => <TriptychWetPaintings {...context} />,
    v3_painting_corridor_depth: (context) => <PaintingCorridorDepth {...context} />,
    v3_paint_corridor_extension: (context) => <PaintCorridorExtension {...context} />,
    v3_compositor_wet_paint_corridor: (context) => <WetCorridorCompositor {...context} />,
    v3_tiny_door_closed: (context) => <TinyDoorClosed {...context} />,
    v3_tiny_door_open: (context) => <TinyDoorOpen {...context} />,
    v3_compositor_washed_paper_playground: (context) => <PlaygroundCompositor {...context} />,
    v3_giant_paintbrush: (context) => <GiantPaintbrush {...context} />,
    v3_distant_door_small_painting: (context) => <DistantDoorSmallPainting {...context} />,
  },
  effectTypes: {
    "paint-drips": (context) => <PaintDripsEffect {...context} />,
    "paint-ribbon-unfurl": (context) => <PaintRibbonUnfurlEffect {...context} />,
    "wet-footprints": (context) => <WetFootprintsEffect {...context} />,
    "receding-light": (context) => <RecedingLightEffect {...context} />,
    "frame-tremor": (context) => <FrameTremorEffect {...context} />,
  },
  getActionLabel: (object) => {
    switch (object.id) {
      case "painting-frame-hotspot":
        return "Touch frame";
      case "wet-floor-memory-hotspot":
        return "Step into paint";
      case "tiny-door-hotspot":
        return "Open tiny door";
      case "small-painting-lookback-hotspot":
        return "Look back";
      default:
        return undefined;
    }
  },
};
