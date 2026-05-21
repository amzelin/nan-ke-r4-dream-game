import React from "react";
import type { ReactNode } from "react";
import { View } from "react-native";
import type { PixelDreamV2ObjectSpec } from "../../pixel-dream-v2-spec";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3Phase,
  v3Progress,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";
import {
  V3AttachedGlow,
  V3DriftingMotes,
  V3LightBeam,
  V3OccludingFrame,
  V3RisingMotes,
} from "../../pixel-dream-v3-primitives";

function GlassLibraryBridge(context: DreamObjectRenderContext): ReactNode {
  const unfold = v3EaseInOut(v3Progress(context, "paper_bridge_unfolded", { durationMs: 1800 }));
  const drift = v3Loop({ now: context.now }, 2400);
  const shelfLift = v3Phase(context, "paper_bridge_unfolded", 250, 1200);
  const lampRise = v3EaseInOut(v3Progress(context, "canal_light_risen", { durationMs: 1400 }));

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(255,255,255,0.02)",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 710,
          top: 180,
          width: 340,
          height: 170,
          opacity: 0.92,
          transform: [{ translateY: -10 * shelfLift }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 38,
            width: 150,
            height: 18,
            backgroundColor: "rgba(240,228,198,0.75)",
            transform: [{ rotate: "-5deg" }, { translateX: -20 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 96,
            top: 30,
            width: 132,
            height: 18,
            backgroundColor: "rgba(244,234,209,0.72)",
            transform: [{ rotate: "-1deg" }, { translateX: -8 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 190,
            top: 20,
            width: 146,
            height: 18,
            backgroundColor: "rgba(245,236,214,0.74)",
            transform: [{ rotate: "3deg" }, { translateX: 10 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 38,
            top: 52,
            width: 76,
            height: 12,
            backgroundColor: "rgba(208,184,132,0.45)",
            transform: [{ rotate: "14deg" }, { translateY: 18 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 120,
            top: 44,
            width: 92,
            height: 12,
            backgroundColor: "rgba(216,195,146,0.42)",
            transform: [{ rotate: "-12deg" }, { translateY: 24 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 214,
            top: 50,
            width: 88,
            height: 12,
            backgroundColor: "rgba(214,192,140,0.40)",
            transform: [{ rotate: "9deg" }, { translateY: 28 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 34,
            top: 82,
            width: 256,
            height: 16,
            backgroundColor: "rgba(236,225,194,0.86)",
            transform: [{ scaleX: 0.92 + 0.08 * unfold }, { translateY: 10 * unfold }],
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 66,
            top: 106,
            width: 220,
            height: 14,
            backgroundColor: "rgba(245,236,212,0.88)",
            transform: [{ scaleX: 0.86 + 0.14 * unfold }, { translateY: 22 * unfold }],
          }}
        />
      </View>

      <V3OccludingFrame
        frame={{ x: 1110, y: 120, width: 170, height: 228 }}
        scale={context.scale}
        borderColor="#7d93a3"
      >
        <View style={{ flex: 1, backgroundColor: "#08121a" }}>
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(10,18,26,0.82)",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 8,
              top: 20 + 10 * (1 - lampRise),
              width: 154,
              height: 142,
              borderRadius: 999,
              backgroundColor: "rgba(27,41,51,0.8)",
              opacity: 0.9,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 42,
              top: 140 - 54 * lampRise,
              width: 36,
              height: 54,
              borderRadius: 18,
              backgroundColor: "rgba(255,218,128,0.88)",
              opacity: 0.85,
            }}
          />
          <V3LightBeam
            color="#ffd980"
            left={52}
            top={122 - 34 * lampRise}
            width={74}
            height={112}
            rotate="-9deg"
            scale={context.scale}
          />
          <V3AttachedGlow
            color="#ffd980"
            left={38}
            top={132 - 44 * lampRise}
            width={70}
            height={70}
            pulse={v3Yoyo(drift)}
            scale={context.scale}
          />
          <View
            style={{
              position: "absolute",
              left: 16,
              top: 166,
              width: 120,
              height: 22,
              backgroundColor: "rgba(30,46,56,0.95)",
              opacity: 0.95,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: -12,
              top: 0,
              width: 16,
              height: "100%",
              backgroundColor: "#6f8897",
            }}
          />
          <View
            style={{
              position: "absolute",
              right: -12,
              top: 0,
              width: 16,
              height: "100%",
              backgroundColor: "#6f8897",
            }}
          />
        </View>
      </V3OccludingFrame>

      <V3DriftingMotes
        color="#e9d8b0"
        count={14}
        left={748}
        top={184}
        width={290}
        height={150}
        travelY={92}
        progress={drift}
        scale={context.scale}
      />
      <V3DriftingMotes
        color="#f4e8cc"
        count={12}
        left={848}
        top={246}
        width={312}
        height={104}
        travelY={58}
        progress={v3Yoyo(drift)}
        scale={context.scale}
      />
      <V3RisingMotes
        color="#ffdd92"
        count={10}
        left={1120}
        top={176}
        width={132}
        height={144}
        progress={lampRise}
        scale={context.scale}
      />
      <V3AttachedGlow
        color="#ffdd92"
        left={1038}
        top={244}
        width={112}
        height={56}
        pulse={v3Yoyo(unfold)}
        scale={context.scale}
      />
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "glass-library-v3-llm-smoke-lab",
  gameId: "glass-library-v3-llm-smoke-lab",
  objectSprites: {
    book_glow: GlassLibraryBridge,
    narrow_window_frame: GlassLibraryBridge,
    black_canal: GlassLibraryBridge,
    canal_shadow: GlassLibraryBridge,
    small_lamp: GlassLibraryBridge,
    light_patch: GlassLibraryBridge,
    page_strip: GlassLibraryBridge,
    bookshelf_tall: GlassLibraryBridge,
    glass_panel: GlassLibraryBridge,
    book_halfdrawn: GlassLibraryBridge,
    stone_sill: GlassLibraryBridge,
  },
  effectTypes: {
    "paper-dust": (context: DreamEffectRenderContext) => {
      const progress = v3Loop({ now: context.now }, 2400);
      return (
        <V3DriftingMotes
          color="#efe2bf"
          count={12}
          left={context.effect.x}
          top={context.effect.y}
          width={context.effect.width}
          height={context.effect.height}
          travelY={88}
          progress={progress}
          scale={context.scale}
        />
      );
    },
    "canal-ripple-light": (context: DreamEffectRenderContext) => {
      const pulse = v3Yoyo(v3Loop({ now: context.now }, 2400));
      return (
        <>
          <V3LightBeam
            color={context.effect.color ?? "#ffd980"}
            left={context.effect.x}
            top={context.effect.y}
            width={context.effect.width}
            height={context.effect.height}
            rotate="-8deg"
            scale={context.scale}
          />
          <V3AttachedGlow
            color={context.effect.color ?? "#ffd980"}
            left={context.effect.x + 16}
            top={context.effect.y + 12}
            width={context.effect.width - 24}
            height={context.effect.height - 24}
            pulse={pulse}
            scale={context.scale}
          />
        </>
      );
    },
  },
  getActionLabel: (object: PixelDreamV2ObjectSpec) => {
    if (object.id === "sliding-book-trigger") {
      return "触碰书脊";
    }
    if (object.id === "window-frame-front") {
      return "靠近窗前";
    }
    return undefined;
  },
};
