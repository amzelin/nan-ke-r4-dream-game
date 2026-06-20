import React from "react";
import { View } from "react-native";
import {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const classroomFlag = "corridor_extended";
const doorFlag = "classroom_light_receded";
const playgroundFlag = "looked_back_at_small_painting";

function objectRect(context: DreamObjectRenderContext) {
  const { object, scale, helpers } = context;
  return [helpers.rect(object.y, object.x, object.width, object.height, scale), { position: "absolute" as const }];
}

function effectRect(context: DreamEffectRenderContext) {
  const { effect, scale, helpers } = context;
  return [helpers.rect(effect.y, effect.x, effect.width, effect.height, scale), { position: "absolute" as const }];
}

function ClassroomCompositor(context: DreamObjectRenderContext) {
  const extended = v3EaseInOut(v3Progress(context, classroomFlag, { durationMs: 1700 }));
  const dripLoop = v3Yoyo(v3Loop({ now: context.now }, 2200));
  const frameGlow = context.activeFlags[classroomFlag] ? 0.22 + extended * 0.3 : 0.16;

  return (
    <View pointerEvents="none" style={objectRect(context)}>
      <View style={{ position: "absolute", left: 0, top: 0, width: 960, height: 540, backgroundColor: "#111323" }} />
      <View style={{ position: "absolute", left: 0, top: 96, width: 960, height: 330, backgroundColor: "#302a3d" }} />
      <View style={{ position: "absolute", left: 0, top: 418, width: 960, height: 122, backgroundColor: "#15121c" }} />
      <View style={{ position: "absolute", left: 0, top: 454, width: 960, height: 4, backgroundColor: "#6d5b63", opacity: 0.45 }} />
      {Array.from({ length: 9 }).map((_, i) => (
        <View
          key={`floor-plank-${i}`}
          style={{
            position: "absolute",
            left: i * 112 - 24,
            top: 456,
            width: 84,
            height: 74,
            backgroundColor: i % 2 ? "#221b27" : "#2c2430",
            borderTopColor: "#4d3f48",
            borderTopWidth: 1,
            transform: [{ skewX: "-14deg" }],
          }}
        />
      ))}

      <View style={{ position: "absolute", left: 78, top: 350, width: 138, height: 18, backgroundColor: "#0b0910", opacity: 0.7, borderRadius: 12 }} />
      <View style={{ position: "absolute", left: 94, top: 318, width: 110, height: 34, backgroundColor: "#59475a", borderColor: "#887082", borderWidth: 2 }} />
      <View style={{ position: "absolute", left: 108, top: 352, width: 8, height: 74, backgroundColor: "#2b2230" }} />
      <View style={{ position: "absolute", left: 182, top: 352, width: 8, height: 74, backgroundColor: "#2b2230" }} />

      <View style={{ position: "absolute", left: 266, top: 368, width: 156, height: 20, backgroundColor: "#0b0910", opacity: 0.62, borderRadius: 14 }} />
      <View style={{ position: "absolute", left: 284, top: 334, width: 126, height: 38, backgroundColor: "#4c3c4c", borderColor: "#7a6370", borderWidth: 2 }} />
      <View style={{ position: "absolute", left: 304, top: 372, width: 8, height: 70, backgroundColor: "#2b2230" }} />
      <View style={{ position: "absolute", left: 390, top: 372, width: 8, height: 70, backgroundColor: "#2b2230" }} />

      <View style={{ position: "absolute", left: 544, top: 104, width: 226, height: 184, backgroundColor: "#100d16", borderColor: "#786674", borderWidth: 8, borderRadius: 3 }} />
      <View style={{ position: "absolute", left: 558, top: 118, width: 198, height: 154, overflow: "hidden", backgroundColor: "#1b2132" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: 198, height: 154, backgroundColor: "#25324a" }} />
        <View style={{ position: "absolute", left: 22, top: 22, width: 154, height: 104, backgroundColor: "#344e61", opacity: 0.78, transform: [{ perspective: 300 }, { rotateX: "18deg" }] }} />
        <View style={{ position: "absolute", left: 72, top: 16, width: 54, height: 128, backgroundColor: "#151a27", opacity: 0.66, transform: [{ skewX: "-11deg" }] }} />
        <View style={{ position: "absolute", left: 34, top: 104, width: 130, height: 24, backgroundColor: "#44c8ff", opacity: 0.62, borderRadius: 20 }} />
        <View style={{ position: "absolute", left: 62, top: 112, width: 72, height: 12, backgroundColor: "#ff5aa8", opacity: 0.55, borderRadius: 10 }} />
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`inside-drip-${i}`}
            style={{
              position: "absolute",
              left: 18 + i * 22,
              top: 118 + ((i * 11 + dripLoop * 18) % 26),
              width: i % 2 ? 5 : 7,
              height: 20 + (i % 3) * 10,
              backgroundColor: i % 2 ? "#ff5aa8" : "#44c8ff",
              opacity: 0.72,
              borderRadius: 8,
            }}
          />
        ))}
      </View>
      <View style={{ position: "absolute", left: 548, top: 110, width: 218, height: 172, borderColor: "#ffd88a", borderWidth: 2, opacity: frameGlow }} />

      <View style={{ position: "absolute", left: 786, top: 136, width: 64, height: 104, backgroundColor: "#181622", borderColor: "#62545f", borderWidth: 5 }}>
        <View style={{ position: "absolute", left: 10, top: 12, width: 36, height: 58, backgroundColor: "#493f58", opacity: 0.82 }} />
        <View style={{ position: "absolute", left: 16, top: 74, width: 28, height: 8, backgroundColor: "#85d4e4", opacity: 0.54, borderRadius: 8 }} />
      </View>
      <View style={{ position: "absolute", left: 862, top: 154, width: 54, height: 92, backgroundColor: "#17131f", borderColor: "#62545f", borderWidth: 5 }}>
        <View style={{ position: "absolute", left: 10, top: 14, width: 26, height: 50, backgroundColor: "#5a4153", opacity: 0.76 }} />
        <View style={{ position: "absolute", left: 18, top: 67, width: 18, height: 7, backgroundColor: "#ff6fae", opacity: 0.62, borderRadius: 8 }} />
      </View>

      {extended > 0 ? (
        <View style={{ position: "absolute", left: 548, top: 370, width: 360, height: 82, opacity: extended }}>
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 52 - 38 * extended,
              width: 86 + 274 * extended,
              height: 46,
              backgroundColor: "#273d4c",
              borderColor: "#6fd0ff",
              borderWidth: 2,
              borderRadius: 18,
              transform: [{ skewY: "-3deg" }],
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 18,
              top: 60 - 42 * extended,
              width: 318,
              height: 18,
              backgroundColor: "#6fd0ff",
              opacity: 0.44,
              borderRadius: 20,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 104,
              top: 54 - 38 * extended,
              width: 96,
              height: 14,
              backgroundColor: "#ff5aa8",
              opacity: 0.44,
              borderRadius: 18,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 240,
              top: 44 - 32 * extended,
              width: 98,
              height: 12,
              backgroundColor: "#ffd05d",
              opacity: 0.4,
              borderRadius: 18,
            }}
          />
          <View style={{ position: "absolute", left: 318, top: 0, width: 46, height: 94, backgroundColor: "#111323", opacity: 0.24, borderRadius: 22 }} />
        </View>
      ) : null}

      <View style={{ position: "absolute", left: 536, top: 430, width: 386, height: 20, backgroundColor: "#08070d", opacity: 0.36, borderRadius: 30 }} />
    </View>
  );
}

function WetCorridorCompositor(context: DreamObjectRenderContext) {
  const receded = v3Progress(context, doorFlag, { durationMs: 1800 });
  const loop = v3Loop({ now: context.now }, 3000);
  const lightScale = 1 - v3EaseInOut(receded) * 0.78;

  return (
    <View pointerEvents="none" style={objectRect(context)}>
      <View style={{ position: "absolute", left: 0, top: 0, width: 960, height: 540, backgroundColor: "#3e5060" }} />
      <View style={{ position: "absolute", left: 230, top: 36, width: 500, height: 390, backgroundColor: "#7eb2bd", opacity: 0.24, borderRadius: 180 }} />
      <View style={{ position: "absolute", left: 18, top: 76, width: 206, height: 374, backgroundColor: "#d8d1bf", borderColor: "#b3a996", borderWidth: 3 }} />
      <View style={{ position: "absolute", left: 736, top: 76, width: 206, height: 374, backgroundColor: "#d1c6b5", borderColor: "#aa9f90", borderWidth: 3 }} />
      {Array.from({ length: 7 }).map((_, i) => (
        <View
          key={`paper-wash-left-${i}`}
          style={{
            position: "absolute",
            left: 38 + (i % 3) * 38,
            top: 104 + i * 42,
            width: 118 - (i % 2) * 28,
            height: 7,
            backgroundColor: i % 2 ? "#8fb8ba" : "#c6859d",
            opacity: 0.18 + (i % 3) * 0.04,
            borderRadius: 10,
            transform: [{ rotate: `${-3 + i}deg` }],
          }}
        />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <View
          key={`paper-wash-right-${i}`}
          style={{
            position: "absolute",
            left: 770 + (i % 3) * 30,
            top: 110 + i * 40,
            width: 126 - (i % 2) * 36,
            height: 8,
            backgroundColor: i % 2 ? "#ff75b7" : "#82bcc7",
            opacity: 0.16 + (i % 3) * 0.05,
            borderRadius: 10,
            transform: [{ rotate: `${4 - i}deg` }],
          }}
        />
      ))}

      <View style={{ position: "absolute", left: 54, top: 392, width: 826, height: 62, backgroundColor: "#354856", borderRadius: 24, transform: [{ skewY: "-1.5deg" }] }} />
      <View style={{ position: "absolute", left: 80, top: 408, width: 780, height: 18, backgroundColor: "#ff75b7", opacity: 0.26, borderRadius: 20 }} />
      <View style={{ position: "absolute", left: 130, top: 420, width: 420, height: 14, backgroundColor: "#9ed1d6", opacity: 0.32, borderRadius: 20 }} />
      <View style={{ position: "absolute", left: 578, top: 410, width: 278, height: 13, backgroundColor: "#ffe2a0", opacity: 0.2, borderRadius: 20 }} />

      {Array.from({ length: 14 }).map((_, i) => (
        <View
          key={`ambient-footprint-${i}`}
          style={{
            position: "absolute",
            left: 150 + i * 38,
            top: 412 - Math.floor(i / 5) * 7 + (i % 2) * 9,
            width: 18,
            height: 8,
            backgroundColor: i % 2 ? "#ff5f9d" : "#263c7a",
            opacity: 0.2 + (i % 3) * 0.06,
            borderRadius: 10,
            transform: [{ rotate: `${i % 2 ? -12 : 14}deg` }],
          }}
        />
      ))}

      <View style={{ position: "absolute", left: 800, top: 282, width: 82, height: 154, backgroundColor: "#27313b", borderColor: "#141820", borderWidth: 5, borderRadius: 5 }} />
      <View style={{ position: "absolute", left: 812, top: 292, width: 58, height: 140, backgroundColor: "#48535a", borderColor: "#20252d", borderWidth: 3 }} />
      <View style={{ position: "absolute", left: 834, top: 306, width: 12, height: 98, overflow: "hidden", backgroundColor: "#151820" }}>
        <View
          style={{
            position: "absolute",
            left: -28 - receded * 10,
            top: 8 + receded * 34,
            width: 68 * lightScale,
            height: 84 * lightScale,
            backgroundColor: "#ffe2a0",
            opacity: 0.9,
            borderRadius: 40,
          }}
        />
        <View style={{ position: "absolute", left: 4, top: 0, width: 4, height: 98, backgroundColor: "#ffffff", opacity: 0.22 * lightScale }} />
      </View>
      <View style={{ position: "absolute", left: 858, top: 354, width: 6, height: 8, backgroundColor: "#ffe2a0", opacity: 0.65, borderRadius: 5 }} />
      {receded > 0 ? (
        <View
          style={{
            position: "absolute",
            left: 812 + 20 * receded,
            top: 292,
            width: 58,
            height: 140,
            backgroundColor: "#1b232b",
            borderColor: "#20252d",
            borderWidth: 3,
            opacity: 0.92,
            transform: [{ skewY: `${-8 * receded}deg` }],
          }}
        />
      ) : null}

      {Array.from({ length: 5 }).map((_, i) => (
        <View
          key={`depth-line-${i}`}
          style={{
            position: "absolute",
            left: 242 + i * 72,
            top: 120 + i * 18 + loop * 8,
            width: 350 - i * 48,
            height: 2,
            backgroundColor: "#ffffff",
            opacity: 0.08,
          }}
        />
      ))}
    </View>
  );
}

function PlaygroundCompositor(context: DreamObjectRenderContext) {
  const looked = v3EaseInOut(v3Progress(context, playgroundFlag, { durationMs: 2100 }));
  const gather = v3Phase(context, playgroundFlag, 0, 900);
  const fall = v3EaseInOut(v3Phase(context, playgroundFlag, 900, 1900));
  const skyLoop = v3Loop({ now: context.now }, 5200);

  return (
    <View pointerEvents="none" style={objectRect(context)}>
      <View style={{ position: "absolute", left: 0, top: 0, width: 960, height: 540, backgroundColor: "#edf0df" }} />
      <View style={{ position: "absolute", left: 0, top: 0, width: 960, height: 190, backgroundColor: "#c7e3ee" }} />
      {Array.from({ length: 9 }).map((_, i) => (
        <View
          key={`washed-sky-static-${i}`}
          style={{
            position: "absolute",
            left: -40 + ((i * 112 + skyLoop * 30) % 180),
            top: 24 + i * 16,
            width: 780 - (i % 3) * 90,
            height: 10 + (i % 2) * 8,
            backgroundColor: i % 2 ? "#ffffff" : "#9ed6e8",
            opacity: 0.16 + looked * 0.12,
            borderRadius: 18,
          }}
        />
      ))}
      <View style={{ position: "absolute", left: 0, top: 302, width: 960, height: 80, backgroundColor: "#7a9299", opacity: 0.46 }} />
      {Array.from({ length: 12 }).map((_, i) => (
        <View key={`bleacher-line-${i}`} style={{ position: "absolute", left: i * 86 - 20, top: 318 + (i % 3) * 14, width: 70, height: 5, backgroundColor: "#d8e0dc", opacity: 0.24, borderRadius: 10 }} />
      ))}
      <View style={{ position: "absolute", left: 0, top: 430, width: 960, height: 110, backgroundColor: "#31434a" }} />
      <View style={{ position: "absolute", left: 0, top: 448, width: 960, height: 4, backgroundColor: "#c8d7c9", opacity: 0.45 }} />
      {Array.from({ length: 10 }).map((_, i) => (
        <View key={`court-mark-${i}`} style={{ position: "absolute", left: 40 + i * 98, top: 468 + (i % 2) * 22, width: 64, height: 3, backgroundColor: "#c8d7c9", opacity: 0.22, borderRadius: 8 }} />
      ))}

      <View style={{ position: "absolute", left: 60, top: 292, width: 152, height: 160, backgroundColor: "#2d3d45", borderColor: "#15252c", borderWidth: 5 }}>
        <View style={{ position: "absolute", left: 14, top: 14, width: 124, height: 130, backgroundColor: "#5f777b", opacity: 0.76 }} />
        <View style={{ position: "absolute", left: 54, top: 34, width: 42, height: 34, overflow: "hidden", backgroundColor: "#191522", borderColor: "#ffd88a", borderWidth: 3, transform: [{ scale: 1 - looked * 0.08 }] }}>
          <View style={{ position: "absolute", left: 0, top: 0, width: 42, height: 34, backgroundColor: "#111323" }} />
          <View style={{ position: "absolute", left: 5, top: 8, width: 31, height: 14, backgroundColor: "#312b3d" }} />
          <View style={{ position: "absolute", left: 9, top: 22, width: 24, height: 5, backgroundColor: "#44c8ff", opacity: 0.66, borderRadius: 6 }} />
        </View>
        <View style={{ position: "absolute", left: 116, top: 78, width: 8, height: 10, backgroundColor: "#fff0a8", borderRadius: 6, opacity: 0.7 }} />
      </View>

      <View style={{ position: "absolute", left: 342, top: 448, width: 276, height: 28, backgroundColor: "#1c2930", opacity: 0.38, borderRadius: 60 }} />
      <View style={{ position: "absolute", left: 468, top: 58, width: 64, height: 286, backgroundColor: "#8a5a35", borderColor: "#3e291f", borderWidth: 5, borderRadius: 28 }} />
      <View style={{ position: "absolute", left: 456, top: 72, width: 20, height: 250, backgroundColor: "#d9a05d", opacity: 0.42, borderRadius: 16 }} />
      <View style={{ position: "absolute", left: 440, top: 318, width: 120, height: 50, backgroundColor: "#c8c2b7", borderColor: "#4a4b4f", borderWidth: 5, borderRadius: 18 }} />
      <View style={{ position: "absolute", left: 452, top: 352, width: 96, height: 86, backgroundColor: "#28323d", borderTopLeftRadius: 30, borderTopRightRadius: 30, borderBottomLeftRadius: 46, borderBottomRightRadius: 46 }} />
      <View style={{ position: "absolute", left: 476, top: 376, width: 48, height: 64, backgroundColor: "#18202a", borderRadius: 28 }} />
      <View style={{ position: "absolute", left: 486, top: 392, width: 42, height: 50, backgroundColor: "#ff4f93", opacity: 0.28 + gather * 0.28, borderRadius: 30 }} />
      {looked > 0 ? (
        <View
          style={{
            position: "absolute",
            left: 486,
            top: 382 + fall * 74,
            width: 42 + gather * 16 - fall * 4,
            height: 46 + gather * 18,
            backgroundColor: "#ff4f93",
            opacity: looked,
            borderRadius: 34,
            transform: [{ scaleY: 1 + fall * 0.45 }],
          }}
        />
      ) : null}
    </View>
  );
}

function PaintDripsFromFrame(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3Progress(context, classroomFlag, { durationMs: context.effect.durationMs ?? 1700 });
  const eased = v3EaseInOut(p);
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      {Array.from({ length: context.effect.count ?? 18 }).map((_, i) => (
        <View
          key={`frame-drip-effect-${i}`}
          style={{
            position: "absolute",
            left: 6 + ((i * 17) % 166),
            top: 12 + (((i * 23) + eased * 130) % 190),
            width: i % 3 === 0 ? 8 : 5,
            height: 24 + (i % 4) * 13,
            backgroundColor: i % 2 ? secondary : color,
            opacity: 0.22 + (1 - p) * 0.52,
            borderRadius: 9,
          }}
        />
      ))}
    </View>
  );
}

function PaintCorridorPullsOut(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3EaseInOut(v3Progress(context, classroomFlag, { durationMs: context.effect.durationMs ?? 1900 }));
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      <View style={{ position: "absolute", left: 0, top: 28, width: 360 * p, height: 22, backgroundColor: color, opacity: 0.28, borderRadius: 20 }} />
      <View style={{ position: "absolute", left: 28, top: 42, width: 300 * p, height: 12, backgroundColor: secondary, opacity: 0.28, borderRadius: 20 }} />
      {Array.from({ length: context.effect.count ?? 12 }).map((_, i) => (
        <View
          key={`pull-sheen-${i}`}
          style={{
            position: "absolute",
            left: 8 + i * 29,
            top: 16 + (i % 3) * 15 - p * 10,
            width: 22,
            height: 5,
            backgroundColor: i % 2 ? secondary : "#ffffff",
            opacity: p * 0.36,
            borderRadius: 8,
            transform: [{ rotate: "-8deg" }],
          }}
        />
      ))}
    </View>
  );
}

function WetFootprintsRememberSteps(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3Progress(context, doorFlag, { durationMs: context.effect.durationMs ?? 2300 });
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      {Array.from({ length: context.effect.count ?? 22 }).map((_, i) => {
        const appear = Math.max(0, Math.min(1, p * 2.2 - i * 0.055));
        return (
          <View
            key={`remembered-footprint-${i}`}
            style={{
              position: "absolute",
              left: 10 + i * 29,
              top: 18 + (i % 2) * 15 - Math.floor(i / 8) * 4,
              width: 22,
              height: 10,
              backgroundColor: i % 2 ? secondary : color,
              opacity: appear * 0.55,
              borderRadius: 12,
              transform: [{ rotate: `${i % 2 ? -15 : 16}deg` }],
            }}
          />
        );
      })}
    </View>
  );
}

function RecedingClassroomLightInCrack(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? "#ffffff";
  const p = v3EaseInOut(v3Progress(context, doorFlag, { durationMs: context.effect.durationMs ?? 1800 }));
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      <View style={{ position: "absolute", left: 8, top: 10, width: 18, height: 102, overflow: "hidden", borderRadius: 10 }}>
        <View
          style={{
            position: "absolute",
            left: 2 + p * 5,
            top: 4 + p * 62,
            width: 14 * (1 - p * 0.72),
            height: 92 * (1 - p * 0.78),
            backgroundColor: color,
            opacity: 0.84,
            borderRadius: 12,
          }}
        />
        <View style={{ position: "absolute", left: 8, top: 0, width: 3, height: 98, backgroundColor: secondary, opacity: 0.26 * (1 - p) }} />
      </View>
    </View>
  );
}

function WashedPaperSkyBands(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? "#ffffff";
  const secondary = context.effect.secondaryColor ?? context.palette.accent;
  const p = v3Progress(context, playgroundFlag, { durationMs: context.effect.durationMs ?? 2600 });
  const loop = v3Loop({ now: context.now }, 4800);
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      {Array.from({ length: context.effect.count ?? 9 }).map((_, i) => (
        <View
          key={`washed-band-${i}`}
          style={{
            position: "absolute",
            left: -80 + ((i * 95 + loop * 80) % 190),
            top: 10 + i * 17,
            width: 740 - (i % 3) * 90,
            height: 9 + (i % 2) * 7,
            backgroundColor: i % 2 ? secondary : color,
            opacity: p * (i % 2 ? 0.16 : 0.24),
            borderRadius: 18,
          }}
        />
      ))}
    </View>
  );
}

function SingleHeavyBrushDrip(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const gather = v3Phase(context, playgroundFlag, 0, 900);
  const fall = v3EaseInOut(v3Phase(context, playgroundFlag, 900, 2100));
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      <View
        style={{
          position: "absolute",
          left: 24,
          top: 0 + fall * 76,
          width: 30 + gather * 16,
          height: 34 + gather * 24,
          backgroundColor: color,
          opacity: Math.max(gather, fall) * 0.9,
          borderRadius: 32,
          borderColor: secondary,
          borderWidth: 2,
          transform: [{ scaleY: 1 + fall * 0.5 }],
        }}
      />
      <View style={{ position: "absolute", left: 32, top: 92, width: 40, height: 10, backgroundColor: color, opacity: fall * 0.28, borderRadius: 20 }} />
    </View>
  );
}

function TinyFramedOriginTremble(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = v3Progress(context, playgroundFlag, { durationMs: context.effect.durationMs ?? 1500 });
  const shake = Math.sin(context.now / 38) * (1 - p) * 3;
  return (
    <View pointerEvents="none" style={effectRect(context)}>
      <View
        style={{
          position: "absolute",
          left: 8 + shake,
          top: 8,
          width: 42,
          height: 34,
          borderColor: color,
          borderWidth: 3,
          backgroundColor: secondary,
          opacity: 0.72,
        }}
      />
      {Array.from({ length: context.effect.count ?? 6 }).map((_, i) => (
        <View
          key={`tiny-tremble-ray-${i}`}
          style={{
            position: "absolute",
            left: 2 + i * 9 + shake,
            top: i % 2 ? 2 : 42,
            width: 12,
            height: 3,
            backgroundColor: color,
            opacity: (1 - p) * 0.42,
            borderRadius: 6,
          }}
        />
      ))}
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-expression-closure-lab",
  gameId: "paint-corridor-playground-v3-expression-closure-lab",
  needsContinuousClock: true,
  objectSprites: {
    paint_corridor_v3_dark_classroom_compositor: ClassroomCompositor,
    paint_corridor_v3_wet_corridor_compositor: WetCorridorCompositor,
    paint_corridor_v3_washed_playground_compositor: PlaygroundCompositor,
  },
  effectTypes: {
    "paint-drips-from-frame": PaintDripsFromFrame,
    "paint-corridor-pulls-out": PaintCorridorPullsOut,
    "wet-footprints-remember-steps": WetFootprintsRememberSteps,
    "receding-classroom-light-in-crack": RecedingClassroomLightInCrack,
    "washed-paper-sky-bands": WashedPaperSkyBands,
    "single-heavy-brush-drip": SingleHeavyBrushDrip,
    "tiny-framed-origin-tremble": TinyFramedOriginTremble,
  },
  getActionLabel: (object) => {
    if (object.id === "first-wet-painting-hotspot") return "touch the wet frame";
    if (object.id === "tiny-door-hotspot") return "approach the small door";
    if (object.id === "small-classroom-painting-hotspot") return "look back at the tiny painting";
    return undefined;
  },
};
