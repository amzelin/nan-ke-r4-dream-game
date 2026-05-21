import React from "react";
import { View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const local = (value: number, scale: number) => value * scale;

function ObjectBox({
  context,
  children,
}: {
  context: DreamObjectRenderContext;
  children: React.ReactNode;
}) {
  const { object, scale, helpers } = context;
  return (
    <View
      pointerEvents="none"
      style={[
        helpers.rect(object.y, object.x, object.width, object.height, scale),
        { position: "absolute", overflow: "visible" },
      ]}
    >
      {children}
    </View>
  );
}

function EffectBox({
  context,
  children,
}: {
  context: DreamEffectRenderContext;
  children: React.ReactNode;
}) {
  const { effect } = context;
  return (
    <View
      pointerEvents="none"
      style={[
        context.helpers.rect(effect.y, effect.x, effect.width, effect.height, context.scale),
        { position: "absolute", overflow: "visible" },
      ]}
    >
      {children}
    </View>
  );
}

function ClassroomCompositor(context: DreamObjectRenderContext) {
  const s = context.scale;
  const loop = v3Loop({ now: context.now }, 5200);
  const breathe = v3Yoyo(loop);

  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: local(960, s), height: local(540, s), backgroundColor: "#111421" }} />
      <View style={{ position: "absolute", left: 0, top: local(74, s), width: local(960, s), height: local(310, s), backgroundColor: "#242638" }} />
      <View style={{ position: "absolute", left: 0, top: 0, width: local(960, s), height: local(116, s), backgroundColor: "#090b13", opacity: 0.92 }} />
      <View style={{ position: "absolute", left: 0, top: local(430, s), width: local(960, s), height: local(110, s), backgroundColor: "#181923" }} />

      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <View
          key={`floor-line-${i}`}
          style={{
            position: "absolute",
            left: local(i * 144 - 18, s),
            top: local(432, s),
            width: local(2, s),
            height: local(108, s),
            backgroundColor: "#2f3040",
            opacity: 0.52,
            transform: [{ skewX: "-22deg" }],
          }}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <View
          key={`floor-board-${i}`}
          style={{
            position: "absolute",
            left: 0,
            top: local(456 + i * 24, s),
            width: local(960, s),
            height: local(2, s),
            backgroundColor: "#303143",
            opacity: 0.7,
          }}
        />
      ))}

      <View style={{ position: "absolute", left: local(72, s), top: local(348, s), width: local(388, s), height: local(18, s), backgroundColor: "#11131c" }} />
      {[0, 1, 2].map((i) => (
        <View key={`desk-${i}`}>
          <View
            style={{
              position: "absolute",
              left: local(98 + i * 122, s),
              top: local(362 - (i % 2) * 8, s),
              width: local(92, s),
              height: local(38, s),
              backgroundColor: "#2b2c3a",
              borderColor: "#4a4a5f",
              borderWidth: local(2, s),
            }}
          />
          <View style={{ position: "absolute", left: local(110 + i * 122, s), top: local(400 - (i % 2) * 8, s), width: local(6, s), height: local(34, s), backgroundColor: "#12141d" }} />
          <View style={{ position: "absolute", left: local(172 + i * 122, s), top: local(400 - (i % 2) * 8, s), width: local(6, s), height: local(34, s), backgroundColor: "#12141d" }} />
        </View>
      ))}

      <PaintingFrame x={584} y={142} w={146} h={182} scale={s} primary="#43c7ff" secondary="#ff6f9d" active={!!context.activeFlags.corridor_extended} now={context.now} />
      <SmallWallPainting x={744} y={158} w={92} h={128} scale={s} color="#b387ff" />
      <SmallWallPainting x={852} y={166} w={70} h={104} scale={s} color="#ff9c57" />

      <View
        style={{
          position: "absolute",
          left: local(592, s),
          top: local(138, s),
          width: local(132, s),
          height: local(8, s),
          backgroundColor: "#0a0b11",
          opacity: 0.75,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: local(588, s),
          top: local(320, s),
          width: local(150, s),
          height: local(16, s),
          backgroundColor: "#090b12",
          opacity: 0.38 + breathe * 0.18,
          borderRadius: local(12, s),
        }}
      />
    </ObjectBox>
  );
}

function PaintingFrame({
  x,
  y,
  w,
  h,
  scale,
  primary,
  secondary,
  active,
  now,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  primary: string;
  secondary: string;
  active: boolean;
  now: number;
}) {
  const shimmer = v3Yoyo(v3Loop({ now }, 3600));
  return (
    <View style={{ position: "absolute", left: local(x, scale), top: local(y, scale), width: local(w, scale), height: local(h, scale) }}>
      <View style={{ position: "absolute", left: 0, top: 0, width: local(w, scale), height: local(h, scale), backgroundColor: "#11131b", borderColor: "#68606a", borderWidth: local(8, scale) }} />
      <View style={{ position: "absolute", left: local(13, scale), top: local(14, scale), width: local(w - 26, scale), height: local(h - 28, scale), overflow: "hidden", backgroundColor: "#1d2638" }}>
        <View style={{ position: "absolute", left: local(9, scale), top: local(18, scale), width: local(w - 44, scale), height: local(30, scale), backgroundColor: "#31435c", opacity: 0.9 }} />
        <View style={{ position: "absolute", left: local(18, scale), top: local(52, scale), width: local(w - 60, scale), height: local(18, scale), backgroundColor: "#5bd0ff", opacity: 0.26 + shimmer * 0.12 }} />
        <View style={{ position: "absolute", left: local(35, scale), top: local(76, scale), width: local(44, scale), height: local(88, scale), backgroundColor: "#0f1420", transform: [{ skewX: "-12deg" }] }} />
        <View style={{ position: "absolute", left: local(18, scale), top: local(118, scale), width: local(84, scale), height: local(18, scale), backgroundColor: primary, opacity: 0.72 }} />
        {[0, 1, 2, 3].map((i) => (
          <View
            key={`paint-frame-drip-${i}`}
            style={{
              position: "absolute",
              left: local(18 + i * 24, scale),
              top: local(126 + i * 5, scale),
              width: local(5 + (i % 2) * 3, scale),
              height: local((active ? 30 : 18) + shimmer * 12, scale),
              borderRadius: local(5, scale),
              backgroundColor: i % 2 ? secondary : primary,
              opacity: 0.86,
            }}
          />
        ))}
      </View>
      <View style={{ position: "absolute", left: local(9, scale), top: local(9, scale), width: local(w - 18, scale), height: local(h - 18, scale), borderColor: "#b8a783", borderWidth: local(3, scale), opacity: 0.8 }} />
    </View>
  );
}

function SmallWallPainting({ x, y, w, h, scale, color }: { x: number; y: number; w: number; h: number; scale: number; color: string }) {
  return (
    <View style={{ position: "absolute", left: local(x, scale), top: local(y, scale), width: local(w, scale), height: local(h, scale), backgroundColor: "#12141d", borderColor: "#5d5864", borderWidth: local(6, scale) }}>
      <View style={{ position: "absolute", left: local(10, scale), top: local(12, scale), width: local(w - 20, scale), height: local(h - 24, scale), backgroundColor: "#2b3044", overflow: "hidden" }}>
        <View style={{ position: "absolute", left: local(4, scale), top: local(18, scale), width: local(w - 28, scale), height: local(22, scale), backgroundColor: color, opacity: 0.42 }} />
        <View style={{ position: "absolute", left: local(15, scale), top: local(50, scale), width: local(w - 42, scale), height: local(12, scale), backgroundColor: "#e7d8ae", opacity: 0.38 }} />
        <View style={{ position: "absolute", left: local(20, scale), top: local(70, scale), width: local(7, scale), height: local(30, scale), borderRadius: local(4, scale), backgroundColor: color, opacity: 0.78 }} />
      </View>
    </View>
  );
}

function ClassroomExtendedPaintCorridor(context: DreamObjectRenderContext) {
  const s = context.scale;
  const p = v3EaseInOut(v3Progress(context, "corridor_extended", { durationMs: 1600 }));
  const sag = 10 * (1 - p);
  return (
    <ObjectBox context={context}>
      <View
        style={{
          position: "absolute",
          left: local(10, s),
          top: local(26 + sag, s),
          width: local(286, s),
          height: local(110, s),
          backgroundColor: "#23415b",
          borderColor: "#62d9ff",
          borderWidth: local(2, s),
          borderRadius: local(8, s),
          opacity: 0.92,
          transform: [{ skewX: "-18deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: local(20, s),
          top: local(78 + sag, s),
          width: local(266, s),
          height: local(34, s),
          backgroundColor: "#55d7ff",
          borderRadius: local(18, s),
          opacity: 0.62,
          transform: [{ skewX: "-18deg" }],
        }}
      />
      <View style={{ position: "absolute", left: local(6, s), top: local(126, s), width: local(296, s), height: local(16, s), backgroundColor: "#07111d", opacity: 0.42, borderRadius: local(18, s) }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`extended-footprint-hint-${i}`}
          style={{
            position: "absolute",
            left: local(58 + i * 40, s),
            top: local(94 + (i % 2) * 10, s),
            width: local(18, s),
            height: local(8, s),
            borderRadius: local(8, s),
            backgroundColor: i % 2 ? "#ff6f9d" : "#6b4dff",
            opacity: 0.4 + p * 0.35,
            transform: [{ rotate: i % 2 ? "-8deg" : "10deg" }],
          }}
        />
      ))}
    </ObjectBox>
  );
}

function WetPaintCorridorCompositor(context: DreamObjectRenderContext) {
  const s = context.scale;
  const loop = v3Loop({ now: context.now }, 6400);
  const pulse = v3Yoyo(loop);
  const opened = !!context.activeFlags.classroom_light_receded;
  const recede = v3EaseInOut(v3Progress(context, "classroom_light_receded", { durationMs: 2200 }));

  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: local(1120, s), height: local(540, s), backgroundColor: "#172033" }} />
      <View style={{ position: "absolute", left: 0, top: local(82, s), width: local(1120, s), height: local(190, s), backgroundColor: "#d5d0bd", opacity: 0.22 }} />
      <View style={{ position: "absolute", left: 0, top: local(238, s), width: local(1120, s), height: local(154, s), backgroundColor: "#9ca0b0", opacity: 0.26 }} />

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View
          key={`paper-wrinkle-${i}`}
          style={{
            position: "absolute",
            left: local(64 + i * 170 + pulse * 10, s),
            top: local(118 + (i % 3) * 36, s),
            width: local(118, s),
            height: local(2, s),
            backgroundColor: i % 2 ? "#f0e9d1" : "#687184",
            opacity: 0.22,
            transform: [{ rotate: i % 2 ? "4deg" : "-3deg" }],
          }}
        />
      ))}

      <View style={{ position: "absolute", left: 0, top: local(392, s), width: local(1120, s), height: local(72, s), backgroundColor: "#1c2333" }} />
      <View style={{ position: "absolute", left: local(42, s), top: local(396, s), width: local(1000, s), height: local(44, s), backgroundColor: "#3d6f8f", borderRadius: local(24, s), opacity: 0.78 }} />
      <View style={{ position: "absolute", left: local(70, s), top: local(410, s), width: local(940, s), height: local(18, s), backgroundColor: "#ff6f9d", borderRadius: local(20, s), opacity: 0.28 + pulse * 0.1 }} />

      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <View
          key={`built-in-footprint-${i}`}
          style={{
            position: "absolute",
            left: local(132 + i * 88, s),
            top: local(404 + (i % 2) * 18, s),
            width: local(22, s),
            height: local(10, s),
            borderRadius: local(10, s),
            backgroundColor: i % 2 ? "#ff6f9d" : "#43c7ff",
            opacity: 0.3,
            transform: [{ rotate: i % 2 ? "-12deg" : "14deg" }],
          }}
        />
      ))}

      <View style={{ position: "absolute", left: local(984, s), top: local(284, s), width: local(54, s), height: local(112, s), backgroundColor: "#171923", borderColor: "#8b8790", borderWidth: local(5, s) }}>
        <View style={{ position: "absolute", left: local(18, s), top: local(16, s), width: local(9, s), height: local(74, s), overflow: "hidden", backgroundColor: "#12141d" }}>
          {!opened && (
            <View
              style={{
                position: "absolute",
                left: local(1 + recede * 3, s),
                top: local(2 + recede * 26, s),
                width: local(7 * (1 - recede * 0.58), s),
                height: local(70 * (1 - recede * 0.62), s),
                backgroundColor: "#ffe2a1",
                opacity: 0.92 - recede * 0.46,
              }}
            />
          )}
        </View>
        <View style={{ position: "absolute", left: local(34, s), top: local(56, s), width: local(5, s), height: local(5, s), borderRadius: local(5, s), backgroundColor: "#ffe2a1" }} />
      </View>
    </ObjectBox>
  );
}

function CorridorOpenTinyDoor(context: DreamObjectRenderContext) {
  const s = context.scale;
  const open = v3EaseInOut(v3Progress(context, "classroom_light_receded", { durationMs: 900 }));
  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: local(14, s), top: local(10, s), width: local(48, s), height: local(124, s), backgroundColor: "#0b1019", borderColor: "#8b8790", borderWidth: local(5, s), overflow: "hidden" }}>
        <View style={{ position: "absolute", left: local(8, s), top: local(18, s), width: local(26, s), height: local(74, s), backgroundColor: "#aebfd0", opacity: 0.38 + open * 0.35 }} />
      </View>
      <View
        style={{
          position: "absolute",
          left: local(28 + open * 18, s),
          top: local(12, s),
          width: local(34, s),
          height: local(120, s),
          backgroundColor: "#242638",
          borderColor: "#5d5864",
          borderWidth: local(4, s),
          transform: [{ skewY: `${-12 * open}deg` }],
        }}
      >
        <View style={{ position: "absolute", left: local(20, s), top: local(58, s), width: local(5, s), height: local(5, s), borderRadius: local(5, s), backgroundColor: "#ffe2a1" }} />
      </View>
      <View style={{ position: "absolute", left: local(4, s), top: local(134, s), width: local(76, s), height: local(10, s), backgroundColor: "#080a12", opacity: 0.42, borderRadius: local(12, s) }} />
    </ObjectBox>
  );
}

function WashedPaperPlaygroundCompositor(context: DreamObjectRenderContext) {
  const s = context.scale;
  const loop = v3Loop({ now: context.now }, 9000);
  const drift = v3Yoyo(loop);
  const tremble = context.activeFlags.looked_back_at_small_painting ? Math.sin(context.now / 70) * 1.5 : 0;

  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: local(1180, s), height: local(540, s), backgroundColor: "#c7d7e4" }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={`washed-sky-static-${i}`}
          style={{
            position: "absolute",
            left: local(-80 + i * 240 + drift * 22, s),
            top: local(34 + i * 38, s),
            width: local(310, s),
            height: local(34, s),
            borderRadius: local(30, s),
            backgroundColor: i % 2 ? "#78a4c8" : "#f0f3ed",
            opacity: i % 2 ? 0.18 : 0.34,
          }}
        />
      ))}
      <View style={{ position: "absolute", left: 0, top: local(330, s), width: local(1180, s), height: local(82, s), backgroundColor: "#596878", opacity: 0.42 }} />
      <View style={{ position: "absolute", left: 0, top: local(424, s), width: local(1180, s), height: local(116, s), backgroundColor: "#526070" }} />
      <View style={{ position: "absolute", left: 0, top: local(450, s), width: local(1180, s), height: local(2, s), backgroundColor: "#d4ddd8", opacity: 0.48 }} />

      <View style={{ position: "absolute", left: local(70 + tremble, s), top: local(272, s), width: local(92, s), height: local(154, s), backgroundColor: "#2c3240", borderColor: "#151923", borderWidth: local(6, s) }}>
        <View style={{ position: "absolute", left: local(18, s), top: local(30, s), width: local(42, s), height: local(54, s), backgroundColor: "#111421", borderColor: "#b8a783", borderWidth: local(4, s), overflow: "hidden" }}>
          <View style={{ position: "absolute", left: local(5, s), top: local(8, s), width: local(24, s), height: local(14, s), backgroundColor: "#242638" }} />
          <View style={{ position: "absolute", left: local(7, s), top: local(26, s), width: local(23, s), height: local(8, s), backgroundColor: "#ffd37a", opacity: 0.55 }} />
          <View style={{ position: "absolute", left: local(14, s), top: local(36, s), width: local(5, s), height: local(12, s), backgroundColor: "#43c7ff" }} />
        </View>
        <View style={{ position: "absolute", left: local(64, s), top: local(78, s), width: local(6, s), height: local(6, s), borderRadius: local(6, s), backgroundColor: "#ffcc66" }} />
      </View>
      <View style={{ position: "absolute", left: local(56, s), top: local(426, s), width: local(122, s), height: local(14, s), backgroundColor: "#151923", opacity: 0.24, borderRadius: local(16, s) }} />
    </ObjectBox>
  );
}

function GiantPlaygroundPaintbrush(context: DreamObjectRenderContext) {
  const s = context.scale;
  const active = !!context.activeFlags.looked_back_at_small_painting;
  const gather = v3Phase(context, "looked_back_at_small_painting", 0, 1800);
  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: local(86, s), top: local(18, s), width: local(34, s), height: local(254, s), backgroundColor: "#c28a4a", borderColor: "#6a4427", borderWidth: local(4, s), borderRadius: local(18, s) }} />
      <View style={{ position: "absolute", left: local(70, s), top: local(242, s), width: local(66, s), height: local(48, s), backgroundColor: "#a6aab2", borderColor: "#4d5664", borderWidth: local(5, s), borderRadius: local(8, s) }} />
      <View style={{ position: "absolute", left: local(62, s), top: local(286, s), width: local(82, s), height: local(112, s), backgroundColor: "#273244", borderTopLeftRadius: local(36, s), borderTopRightRadius: local(36, s), borderBottomLeftRadius: local(42, s), borderBottomRightRadius: local(42, s) }} />
      <View style={{ position: "absolute", left: local(86, s), top: local(368, s), width: local(34, s), height: local(42, s), backgroundColor: "#172033", borderBottomLeftRadius: local(24, s), borderBottomRightRadius: local(24, s) }} />
      <View style={{ position: "absolute", left: local(50, s), top: local(400, s), width: local(108, s), height: local(16, s), backgroundColor: "#151923", borderRadius: local(18, s), opacity: 0.3 }} />
      {active && (
        <View
          style={{
            position: "absolute",
            left: local(91 - gather * 10, s),
            top: local(392 - gather * 6, s),
            width: local(20 + gather * 20, s),
            height: local(18 + gather * 26, s),
            borderRadius: local(28, s),
            backgroundColor: "#2f78ff",
            opacity: 0.68 + gather * 0.25,
          }}
        />
      )}
      <View style={{ position: "absolute", left: local(14, s), top: local(372, s), width: local(30, s), height: local(54, s), backgroundColor: "#526070", opacity: 0.75 }} />
      <View style={{ position: "absolute", left: local(24, s), top: local(344, s), width: local(10, s), height: local(28, s), backgroundColor: "#9aa6ac", opacity: 0.65 }} />
    </ObjectBox>
  );
}

function GiantBrushDropSplash(context: DreamObjectRenderContext) {
  const s = context.scale;
  const spread = v3EaseInOut(v3Phase(context, "looked_back_at_small_painting", 2600, 4200));
  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: local(12 - spread * 8, s), top: local(26 - spread * 4, s), width: local(72 + spread * 18, s), height: local(20 + spread * 10, s), backgroundColor: "#2f78ff", borderRadius: local(30, s), opacity: 0.78 }} />
      <View style={{ position: "absolute", left: local(34, s), top: local(12, s), width: local(26, s), height: local(28, s), backgroundColor: "#ff6f9d", borderRadius: local(24, s), opacity: 0.68 }} />
      {[0, 1, 2].map((i) => (
        <View key={`splash-dot-${i}`} style={{ position: "absolute", left: local(18 + i * 25, s), top: local(14 + (i % 2) * 18, s), width: local(8, s), height: local(8, s), borderRadius: local(8, s), backgroundColor: i % 2 ? "#ff6f9d" : "#43c7ff", opacity: 0.72 }} />
      ))}
    </ObjectBox>
  );
}

function PlaygroundScaleMarks(context: DreamObjectRenderContext) {
  const s = context.scale;
  return (
    <ObjectBox context={context}>
      <View style={{ position: "absolute", left: local(0, s), top: local(36, s), width: local(880, s), height: local(3, s), backgroundColor: "#d8ded9", opacity: 0.46 }} />
      <View style={{ position: "absolute", left: local(180, s), top: local(0, s), width: local(3, s), height: local(88, s), backgroundColor: "#d8ded9", opacity: 0.34 }} />
      <View style={{ position: "absolute", left: local(438, s), top: local(0, s), width: local(3, s), height: local(88, s), backgroundColor: "#d8ded9", opacity: 0.34 }} />
      <View style={{ position: "absolute", left: local(690, s), top: local(0, s), width: local(3, s), height: local(88, s), backgroundColor: "#d8ded9", opacity: 0.34 }} />
      <View style={{ position: "absolute", left: local(342, s), top: local(14, s), width: local(196, s), height: local(52, s), borderColor: "#d8ded9", borderWidth: local(3, s), borderRadius: local(54, s), opacity: 0.28 }} />
    </ObjectBox>
  );
}

function SlowPaintDrips(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const progress = v3Loop({ now: context.now }, 2600);
  return (
    <EffectBox context={context}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = (progress + i * 0.17) % 1;
        return (
          <View
            key={`slow-paint-drip-${i}`}
            style={{
              position: "absolute",
              left: local(8 + i * 21, s),
              top: local(16 + t * 128, s),
              width: local(5 + (i % 3), s),
              height: local(20 + t * 22, s),
              borderRadius: local(8, s),
              backgroundColor: i % 2 ? secondary : primary,
              opacity: 0.35 + (1 - t) * 0.55,
            }}
          />
        );
      })}
    </EffectBox>
  );
}

function WetSurfaceSpread(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3EaseInOut(v3Progress(context, "corridor_extended", { durationMs: 2400 }));
  const shine = v3Yoyo(v3Loop({ now: context.now }, 1800));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: local(4, s), top: local(70, s), width: local(286 * p, s), height: local(20, s), backgroundColor: primary, opacity: 0.28 + shine * 0.18, borderRadius: local(18, s), transform: [{ skewX: "-18deg" }] }} />
      <View style={{ position: "absolute", left: local(34, s), top: local(44, s), width: local(210 * p, s), height: local(10, s), backgroundColor: secondary, opacity: 0.22 + shine * 0.16, borderRadius: local(12, s), transform: [{ skewX: "-18deg" }] }} />
      {[0, 1, 2, 3].map((i) => (
        <View key={`spread-spark-${i}`} style={{ position: "absolute", left: local(40 + i * 58, s), top: local(76 + (i % 2) * 15, s), width: local(18, s), height: local(5, s), borderRadius: local(8, s), backgroundColor: i % 2 ? secondary : primary, opacity: p * 0.5 }} />
      ))}
    </EffectBox>
  );
}

function WetFootprints(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = clamp01(v3Progress(context, "classroom_light_receded", { durationMs: 5200 }));
  const count = 18;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, i) => {
        const reveal = clamp01(p * count - i);
        return (
          <View
            key={`wet-footprint-effect-${i}`}
            style={{
              position: "absolute",
              left: local(18 + i * 48, s),
              top: local(12 + (i % 2) * 24, s),
              width: local(24, s),
              height: local(10, s),
              borderRadius: local(12, s),
              backgroundColor: i % 2 ? secondary : primary,
              opacity: reveal * 0.62,
              transform: [{ rotate: i % 2 ? "-13deg" : "14deg" }],
            }}
          />
        );
      })}
    </EffectBox>
  );
}

function RecedingDoorCrackLight(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = v3EaseInOut(v3Progress(context, "classroom_light_receded", { durationMs: 2200 }));
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: local(12, s), top: local(8, s), width: local(10, s), height: local(78, s), overflow: "hidden", backgroundColor: secondary }}>
        <View
          style={{
            position: "absolute",
            left: local(1 + p * 3, s),
            top: local(2 + p * 34, s),
            width: local(8 * (1 - p * 0.64), s),
            height: local(72 * (1 - p * 0.68), s),
            backgroundColor: primary,
            opacity: 0.9 - p * 0.55,
          }}
        />
      </View>
      {[0, 1, 2].map((i) => (
        <View key={`recede-ray-${i}`} style={{ position: "absolute", left: local(3 + i * 10, s), top: local(18 + i * 16 + p * 12, s), width: local(28 - p * 16, s), height: local(2, s), backgroundColor: primary, opacity: (1 - p) * 0.42 }} />
      ))}
    </EffectBox>
  );
}

function WashedSkyBands(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.skyTop;
  const secondary = context.effect.secondaryColor ?? context.palette.accent;
  const loop = v3Loop({ now: context.now }, 9000);
  return (
    <EffectBox context={context}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const drift = ((loop + i * 0.13) % 1) * 70;
        return (
          <View
            key={`washed-sky-band-${i}`}
            style={{
              position: "absolute",
              left: local(-42 + i * 196 + drift, s),
              top: local(10 + (i % 4) * 38, s),
              width: local(230, s),
              height: local(24 + (i % 2) * 10, s),
              borderRadius: local(28, s),
              backgroundColor: i % 2 ? secondary : primary,
              opacity: i % 2 ? 0.2 : 0.32,
            }}
          />
        );
      })}
    </EffectBox>
  );
}

function GiantBrushDrip(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.accent;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const gather = v3Phase(context, "looked_back_at_small_painting", 0, 1700);
  const fall = v3EaseInOut(v3Phase(context, "looked_back_at_small_painting", 1700, 3600));
  return (
    <EffectBox context={context}>
      <View
        style={{
          position: "absolute",
          left: local(35 - gather * 8, s),
          top: local(4 + fall * 126, s),
          width: local(16 + gather * 20, s),
          height: local(20 + gather * 28, s),
          borderRadius: local(30, s),
          backgroundColor: primary,
          opacity: 0.86,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: local(45, s),
          top: local(28 + fall * 126, s),
          width: local(8, s),
          height: local(16, s),
          borderRadius: local(12, s),
          backgroundColor: secondary,
          opacity: 0.55 * gather,
        }}
      />
      {fall > 0.82 && (
        <View style={{ position: "absolute", left: local(8, s), top: local(170, s), width: local(70, s), height: local(16, s), borderRadius: local(20, s), backgroundColor: primary, opacity: (fall - 0.82) * 3.6 }} />
      )}
    </EffectBox>
  );
}

function TinyFrameTremble(context: DreamEffectRenderContext) {
  const s = context.scale;
  const primary = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = v3Progress(context, "looked_back_at_small_painting", { durationMs: 2600 });
  const shake = Math.sin(context.now / 45) * (1 - p) * 2.5;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: local(6 + shake, s), top: local(5, s), width: local(42, s), height: local(54, s), borderColor: primary, borderWidth: local(3, s), backgroundColor: "transparent", opacity: 0.75 }} />
      <View style={{ position: "absolute", left: local(13 + shake, s), top: local(16, s), width: local(26, s), height: local(12, s), backgroundColor: secondary, opacity: 0.54 }} />
      {[0, 1, 2].map((i) => (
        <View key={`tiny-frame-mark-${i}`} style={{ position: "absolute", left: local(8 + i * 14 - shake, s), top: local(62 + (i % 2) * 2, s), width: local(8, s), height: local(2, s), backgroundColor: primary, opacity: (1 - p) * 0.55 }} />
      ))}
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-anchored-readable-lab",
  gameId: "paint-corridor-playground-v3-anchored-readable-lab",
  needsContinuousClock: true,
  objectSprites: {
    paint_corridor_classroom_compositor: ClassroomCompositor,
    classroom_extended_paint_corridor: ClassroomExtendedPaintCorridor,
    wet_paint_corridor_compositor: WetPaintCorridorCompositor,
    corridor_open_tiny_door: CorridorOpenTinyDoor,
    washed_paper_playground_compositor: WashedPaperPlaygroundCompositor,
    giant_playground_paintbrush: GiantPlaygroundPaintbrush,
    giant_brush_drop_splash: GiantBrushDropSplash,
    playground_scale_marks: PlaygroundScaleMarks,
  },
  effectTypes: {
    slow_paint_drips: SlowPaintDrips,
    wet_surface_spread: WetSurfaceSpread,
    wet_footprints: WetFootprints,
    receding_door_crack_light: RecedingDoorCrackLight,
    washed_sky_bands: WashedSkyBands,
    giant_brush_drip: GiantBrushDrip,
    tiny_frame_tremble: TinyFrameTremble,
  },
  getActionLabel: (object) => {
    if (object.id === "wet-painting-frame-hotspot") return "touch the wet frame";
    if (object.id === "tiny-door-hotspot") return "push the tiny door";
    if (object.id === "small-classroom-painting-hotspot") return "look back at the small painting";
    return undefined;
  },
};
