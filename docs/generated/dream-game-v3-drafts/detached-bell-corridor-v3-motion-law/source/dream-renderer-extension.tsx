import React from "react";
import { Text, View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3Oscillate,
  v3PendulumAngle,
  v3Phase,
  v3PointOnRotatedSegment,
  v3Progress,
  v3RotationAngle,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";

const GAME_ID = "detached-bell-corridor-v3-motion-law-lab";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visibleWhenFlag?: string;
};

function hasFlag(context: { activeFlags: Record<string, number> }, flag: string): boolean {
  return Boolean(context.activeFlags[flag]);
}

function getAnchors(context: DreamObjectRenderContext): Anchor[] {
  return (
    ((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors ?? []) as Anchor[]
  );
}

function findAnchor(context: DreamObjectRenderContext, id: string, fallback: Anchor): Anchor {
  return getAnchors(context).find((anchor) => anchor.id === id) ?? fallback;
}

function scaledRect(x: number, y: number, width: number, height: number, scale: number) {
  return {
    left: x * scale,
    top: y * scale,
    width: width * scale,
    height: height * scale,
  };
}

function Segment({
  x1,
  y1,
  x2,
  y2,
  width,
  color,
  scale,
  opacity = 1,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color: string;
  scale: number;
  opacity?: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <View
      style={{
        position: "absolute",
        left: x1 * scale,
        top: (y1 - width / 2) * scale,
        width: length * scale,
        height: width * scale,
        backgroundColor: color,
        borderRadius: width * scale,
        opacity,
        transform: [{ rotate: `${angle}deg` }],
        transformOrigin: "left center",
      }}
    />
  );
}

function SmallSchoolWalker(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const pulling = hasFlag(context, "floor_cracked");
  const reach = pulling || (hasFlag(context, "doorplate_lowered") && context.playerCenterX < 360);
  return (
    <View style={[rect, { position: "absolute" }]}>
      <View
        style={{
          position: "absolute",
          left: 26 * scale,
          top: 12 * scale,
          width: 22 * scale,
          height: 22 * scale,
          borderRadius: 11 * scale,
          backgroundColor: palette.text,
          borderWidth: 2 * scale,
          borderColor: palette.shadow,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 22 * scale,
          top: 34 * scale,
          width: 30 * scale,
          height: 42 * scale,
          borderRadius: 10 * scale,
          backgroundColor: "#2f506c",
          borderWidth: 2 * scale,
          borderColor: palette.shadow,
        }}
      />
      <Segment
        x1={36}
        y1={45}
        x2={reach ? 58 : 22}
        y2={reach ? 25 : 58}
        width={5}
        color={palette.text}
        scale={scale}
      />
      <Segment x1={37} y1={74} x2={23} y2={108} width={6} color={palette.tileDark} scale={scale} />
      <Segment x1={42} y1={74} x2={60} y2={108} width={6} color={palette.tileDark} scale={scale} />
      <View
        style={{
          position: "absolute",
          left: 12 * scale,
          top: 108 * scale,
          width: 58 * scale,
          height: 8 * scale,
          borderRadius: 8 * scale,
          backgroundColor: "rgba(0,0,0,0.28)",
        }}
      />
    </View>
  );
}

function CorridorMotionLawSystem(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const ropeFlag = hasFlag(context, "rope_self_swung");
  const bellFlag = hasFlag(context, "bell_late_rang");
  const plateFlag = hasFlag(context, "doorplate_lowered");
  const crackFlag = hasFlag(context, "floor_cracked");

  const ropeSelf = ropeFlag
    ? v3Progress(context, "rope_self_swung", { durationMs: 1400 })
    : v3Yoyo(v3Loop({ now: context.now }, 2600));
  const bellLaw = v3Progress(context, "rope_self_swung", { durationMs: 1800, delayMs: 520 });
  const bellRing = v3Progress(context, "bell_late_rang", { durationMs: 900, delayMs: 260 });
  const plateDrop = v3EaseOut(v3Progress(context, "doorplate_lowered", { durationMs: 1050 }));
  const crackOpen = v3EaseInOut(v3Progress(context, "floor_cracked", { durationMs: 1500 }));
  const pullPhase = v3Progress(context, "floor_cracked", { durationMs: 680 });

  const ropePivot = { x: 290, y: 104 };
  const idleAngle =
    (ropeFlag ? v3PendulumAngle({ now: context.activeFlags.rope_self_swung || context.now }, 1400, 17) : 0) +
    (!ropeFlag ? (ropeSelf - 0.5) * 18 : 0);
  const ropeTipSwing = v3PointOnRotatedSegment(ropePivot.x, ropePivot.y, 222, idleAngle, 90);
  const ropeTip = crackFlag
    ? {
        x: ropeTipSwing.x + (338 - ropeTipSwing.x) * pullPhase,
        y: ropeTipSwing.y + (422 - ropeTipSwing.y) * pullPhase,
      }
    : ropeTipSwing;

  const bellBaseX = 636 + v3EaseInOut(bellLaw) * 36;
  const bellShake = bellFlag ? Math.sin(bellRing * Math.PI * 8) * (1 - bellRing) * 8 : 0;
  const bellY = 120 + v3Oscillate({ now: context.now }, 3200, 4, 600);

  const fanAngle = v3RotationAngle({ now: context.now }, 1250, -360);
  const crackWidth = 330 * crackOpen;
  const crackLeft = 515 - crackWidth / 2;

  const zones = (context.level.walkableZones ?? []) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height?: number;
    visibleWhenFlag?: string;
    hiddenWhenFlag?: string;
  }>;

  const leftLip = findAnchor(context, "anchor-left-broken-lip", {
    id: "anchor-left-broken-lip",
    x: 330,
    y: 424,
    width: 108,
    height: 26,
  });
  const rightLip = findAnchor(context, "anchor-right-broken-lip", {
    id: "anchor-right-broken-lip",
    x: 590,
    y: 424,
    width: 104,
    height: 26,
  });

  return (
    <View style={[rect, { position: "absolute", overflow: "hidden", backgroundColor: palette.skyTop }]}>
      <View
        style={{
          position: "absolute",
          ...scaledRect(0, 0, 960, 540, scale),
          backgroundColor: palette.skyTop,
        }}
      />
      <View
        style={{
          position: "absolute",
          ...scaledRect(248, 26, 464, 66, scale),
          backgroundColor: palette.skyBottom,
          opacity: 0.72,
          borderRadius: 20 * scale,
        }}
      />
      <View style={{ position: "absolute", ...scaledRect(120, 94, 700, 232, scale), backgroundColor: palette.far, opacity: 0.45 }} />
      {Array.from({ length: 8 }).map((_, index) => (
        <View
          key={`far-window-${index}`}
          style={{
            position: "absolute",
            ...scaledRect(628 + (index % 4) * 38, 122 + Math.floor(index / 4) * 48, 18, 26, scale),
            backgroundColor: index % 3 === 0 ? palette.glow : palette.mid,
            opacity: index % 3 === 0 ? 0.35 : 0.2,
          }}
        />
      ))}

      <View style={{ position: "absolute", ...scaledRect(54, 42, 132, 430, scale), backgroundColor: "#364252" }} />
      <View style={{ position: "absolute", ...scaledRect(774, 42, 132, 430, scale), backgroundColor: "#303a48" }} />
      <View style={{ position: "absolute", ...scaledRect(186, 82, 588, 336, scale), backgroundColor: "rgba(32,42,55,0.28)" }} />

      {Array.from({ length: 9 }).map((_, index) => (
        <View
          key={`left-seam-${index}`}
          style={{
            position: "absolute",
            ...scaledRect(72, 78 + index * 42, 88, 2, scale),
            backgroundColor: "rgba(255,255,255,0.10)",
          }}
        />
      ))}
      {Array.from({ length: 7 }).map((_, index) => (
        <View
          key={`right-seam-${index}`}
          style={{
            position: "absolute",
            ...scaledRect(798, 92 + index * 48, 82, 2, scale),
            backgroundColor: "rgba(255,255,255,0.09)",
          }}
        />
      ))}

      <View style={{ position: "absolute", ...scaledRect(118, 70, 700, 34, scale), backgroundColor: "#202938", borderBottomWidth: 3 * scale, borderColor: palette.shadow }} />
      <View style={{ position: "absolute", ...scaledRect(276, 80, 28, 30, scale), borderWidth: 4 * scale, borderColor: palette.accent, borderTopWidth: 0, borderRadius: 14 * scale }} />
      <Text
        style={{
          position: "absolute",
          left: 316 * scale,
          top: 76 * scale,
          color: palette.text,
          fontSize: 12 * scale,
          opacity: 0.78,
        }}
      >
        empty hook
      </Text>

      <View
        style={{
          position: "absolute",
          ...scaledRect(146, 190, 92, 152, scale),
          backgroundColor: "#222b36",
          borderWidth: 4 * scale,
          borderColor: "#111722",
          overflow: "hidden",
        }}
      >
        <View style={{ position: "absolute", ...scaledRect(10, 10, 64, 54, scale), backgroundColor: "#c9b17a", borderRadius: 6 * scale }} />
        <View style={{ position: "absolute", ...scaledRect(10, 70, 64, 54, scale), backgroundColor: "#b79b61", borderRadius: 6 * scale, opacity: 0.9 }} />
        <Text
          style={{
            position: "absolute",
            left: 24 * scale,
            top: (16 + plateDrop * 58) * scale,
            width: 42 * scale,
            textAlign: "center",
            color: palette.shadow,
            fontSize: 34 * scale,
            fontWeight: "900",
          }}
        >
          {plateFlag ? "3" : "4"}
        </Text>
        <Text
          style={{
            position: "absolute",
            left: 24 * scale,
            top: (-42 + plateDrop * 58) * scale,
            width: 42 * scale,
            textAlign: "center",
            color: "#4b3320",
            fontSize: 34 * scale,
            fontWeight: "900",
            opacity: plateDrop,
          }}
        >
          4
        </Text>
      </View>

      <View style={{ position: "absolute", ...scaledRect(68, 438, 824, 34, scale), backgroundColor: palette.tileMid }} />
      {Array.from({ length: 18 }).map((_, index) => (
        <View
          key={`tile-line-${index}`}
          style={{
            position: "absolute",
            ...scaledRect(72 + index * 46, 438, 2, 34, scale),
            backgroundColor: "rgba(255,255,255,0.13)",
          }}
        />
      ))}

      {crackOpen > 0 && (
        <View
          style={{
            position: "absolute",
            ...scaledRect(crackLeft, 382, crackWidth, 132, scale),
            backgroundColor: "#070a10",
            borderRadius: 14 * scale,
            overflow: "hidden",
            borderWidth: 2 * scale,
            borderColor: "#05070b",
          }}
        >
          <View style={{ position: "absolute", ...scaledRect(20, 10, 290, 118, scale), backgroundColor: "#4b5660" }} />
          <View style={{ position: "absolute", ...scaledRect(26, 18, 278, 34, scale), backgroundColor: "#25303b" }} />
          <View style={{ position: "absolute", ...scaledRect(42, 64, 66, 38, scale), backgroundColor: "#1a222c", borderWidth: scale, borderColor: "#82909a" }} />
          <View style={{ position: "absolute", ...scaledRect(132, 64, 66, 38, scale), backgroundColor: "#1a222c", borderWidth: scale, borderColor: "#82909a" }} />
          <View style={{ position: "absolute", ...scaledRect(222, 64, 66, 38, scale), backgroundColor: "#1a222c", borderWidth: scale, borderColor: "#82909a" }} />
          <View
            style={{
              position: "absolute",
              left: 145 * scale,
              top: 26 * scale,
              width: 42 * scale,
              height: 42 * scale,
              borderRadius: 21 * scale,
              backgroundColor: "#313c47",
              borderWidth: 3 * scale,
              borderColor: "#d8dee0",
            }}
          />
          {Array.from({ length: 4 }).map((_, blade) => (
            <View
              key={`fan-blade-${blade}`}
              style={{
                position: "absolute",
                left: 164 * scale,
                top: 43 * scale,
                width: 58 * scale,
                height: 7 * scale,
                backgroundColor: "#d8dee0",
                borderRadius: 8 * scale,
                opacity: 0.9,
                transform: [{ rotate: `${fanAngle + blade * 90}deg` }],
                transformOrigin: "left center",
              }}
            />
          ))}
          {Array.from({ length: 22 }).map((_, index) => {
            const loop = v3Loop({ now: context.now }, 2500 + (index % 5) * 420, index * 173);
            return (
              <View
                key={`chalk-${index}`}
                style={{
                  position: "absolute",
                  left: (28 + ((index * 37) % 260)) * scale,
                  top: (112 - loop * 110) * scale,
                  width: (2 + (index % 3)) * scale,
                  height: (5 + (index % 4)) * scale,
                  borderRadius: 3 * scale,
                  backgroundColor: "#f0eee2",
                  opacity: crackOpen * (0.28 + (index % 4) * 0.12),
                }}
              />
            );
          })}
        </View>
      )}

      {crackOpen > 0 && (
        <>
          <View
            style={{
              position: "absolute",
              ...scaledRect(leftLip.x, leftLip.y - crackOpen * 8, leftLip.width, leftLip.height, scale),
              backgroundColor: palette.tileLight,
              borderTopWidth: 3 * scale,
              borderColor: "#d7dad7",
              transform: [{ rotate: `${-5 * crackOpen}deg` }],
            }}
          />
          <View
            style={{
              position: "absolute",
              ...scaledRect(rightLip.x, rightLip.y - crackOpen * 7, rightLip.width, rightLip.height, scale),
              backgroundColor: palette.tileLight,
              borderTopWidth: 3 * scale,
              borderColor: "#d7dad7",
              transform: [{ rotate: `${6 * crackOpen}deg` }],
            }}
          />
          <View style={{ position: "absolute", ...scaledRect(344, 416, 342, 26, scale), backgroundColor: "rgba(20,22,24,0.72)" }} />
        </>
      )}

      {zones
        .filter((zone) => (crackFlag ? zone.hiddenWhenFlag !== "floor_cracked" : zone.visibleWhenFlag !== "floor_cracked"))
        .map((zone) => (
          <View
            key={`walk-read-${zone.id}`}
            style={{
              position: "absolute",
              ...scaledRect(zone.x, zone.y - 3, zone.width, 5, scale),
              backgroundColor: zone.id.includes("raised") ? palette.glow : "rgba(244,239,226,0.16)",
              opacity: zone.id.includes("raised") ? 0.9 : 0.35,
            }}
          />
        ))}

      <Segment x1={ropePivot.x} y1={ropePivot.y} x2={ropeTip.x} y2={ropeTip.y} width={5} color="#d7b86d" scale={scale} />
      <View
        style={{
          position: "absolute",
          left: (ropeTip.x - 13) * scale,
          top: (ropeTip.y - 8) * scale,
          width: 26 * scale,
          height: 16 * scale,
          borderRadius: 10 * scale,
          backgroundColor: "#b88a42",
          borderWidth: 2 * scale,
          borderColor: "#3c2a16",
        }}
      />

      {ropeFlag && (
        <>
          <Segment x1={ropePivot.x} y1={ropePivot.y} x2={v3PointOnRotatedSegment(ropePivot.x, ropePivot.y, 222, -17, 90).x} y2={v3PointOnRotatedSegment(ropePivot.x, ropePivot.y, 222, -17, 90).y} width={2} color="#f0d38a" scale={scale} opacity={0.26 * (1 - ropeSelf * 0.4)} />
          <Segment x1={ropePivot.x} y1={ropePivot.y} x2={v3PointOnRotatedSegment(ropePivot.x, ropePivot.y, 222, 17, 90).x} y2={v3PointOnRotatedSegment(ropePivot.x, ropePivot.y, 222, 17, 90).y} width={2} color="#f0d38a" scale={scale} opacity={0.22 * (1 - ropeSelf * 0.4)} />
        </>
      )}

      <View
        style={{
          position: "absolute",
          left: (bellBaseX + bellShake) * scale,
          top: bellY * scale,
          width: 116 * scale,
          height: 88 * scale,
          transform: [{ rotate: `${bellShake * 0.8}deg` }],
        }}
      >
        <View style={{ position: "absolute", left: 43 * scale, top: 0, width: 30 * scale, height: 16 * scale, backgroundColor: "#6b4920", borderRadius: 8 * scale }} />
        <View
          style={{
            position: "absolute",
            left: 10 * scale,
            top: 12 * scale,
            width: 96 * scale,
            height: 58 * scale,
            borderTopLeftRadius: 48 * scale,
            borderTopRightRadius: 48 * scale,
            borderBottomLeftRadius: 16 * scale,
            borderBottomRightRadius: 16 * scale,
            backgroundColor: palette.accent,
            borderWidth: 4 * scale,
            borderColor: "#6b4920",
          }}
        />
        <View style={{ position: "absolute", left: 27 * scale, top: 62 * scale, width: 62 * scale, height: 12 * scale, backgroundColor: "#f0d38a", borderRadius: 8 * scale }} />
        <View style={{ position: "absolute", left: 50 * scale, top: 70 * scale, width: 16 * scale, height: 16 * scale, borderRadius: 8 * scale, backgroundColor: "#5b371b" }} />
      </View>

      {bellFlag && (
        <>
          <Text style={{ position: "absolute", left: 748 * scale, top: 104 * scale, color: palette.glow, fontSize: 24 * scale, opacity: 1 - bellRing }}>）</Text>
          <Text style={{ position: "absolute", left: 772 * scale, top: 92 * scale, color: palette.glow, fontSize: 34 * scale, opacity: 0.7 * (1 - bellRing) }}>）</Text>
          <Text style={{ position: "absolute", left: 602 * scale, top: 102 * scale, color: palette.glow, fontSize: 24 * scale, opacity: 1 - bellRing }}>（</Text>
        </>
      )}

      <View style={{ position: "absolute", ...scaledRect(42, 56, 70, 422, scale), backgroundColor: "#151d29", opacity: 0.88 }} />
      <View style={{ position: "absolute", ...scaledRect(856, 56, 62, 422, scale), backgroundColor: "#141b26", opacity: 0.9 }} />
      <View style={{ position: "absolute", ...scaledRect(54, 468, 852, 20, scale), backgroundColor: "rgba(0,0,0,0.38)" }} />

      {crackFlag && (
        <Text
          style={{
            position: "absolute",
            left: 440 * scale,
            top: 344 * scale,
            width: 160 * scale,
            textAlign: "center",
            color: palette.text,
            fontSize: 12 * scale,
            opacity: 0.72,
          }}
        >
          upside-down classroom below
        </Text>
      )}
    </View>
  );
}

function EffectShell({
  context,
  children,
  clip = false,
}: {
  context: DreamEffectRenderContext;
  children: React.ReactNode;
  clip?: boolean;
}) {
  const { effect, scale } = context;
  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
        overflow: clip ? "hidden" : "visible",
      }}
    >
      {children}
    </View>
  );
}

function PendulumGhostArc(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const secondary = context.effect.secondaryColor ?? context.palette.shadow;
  const p = v3Progress(context, context.effect.triggerFlag ?? "rope_self_swung", { durationMs: 1400 });
  return (
    <EffectShell context={context}>
      {[0, 1, 2].map((index) => (
        <View
          key={`arc-${index}`}
          style={{
            position: "absolute",
            left: (18 + index * 9) * context.scale,
            top: 4 * context.scale,
            width: (42 + index * 10) * context.scale,
            height: 212 * context.scale,
            borderLeftWidth: 2 * context.scale,
            borderRightWidth: 2 * context.scale,
            borderColor: index === 1 ? color : secondary,
            borderRadius: 90 * context.scale,
            opacity: (0.34 - index * 0.07) * (1 - p * 0.45),
          }}
        />
      ))}
    </EffectShell>
  );
}

function DelayedRingPulse(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.glow;
  const p = v3Progress(context, context.effect.triggerFlag ?? "bell_late_rang", { durationMs: 1100, delayMs: 180 });
  return (
    <EffectShell context={context}>
      {[0, 1, 2].map((index) => (
        <View
          key={`ring-${index}`}
          style={{
            position: "absolute",
            left: (38 - p * 22 - index * 8) * context.scale,
            top: (30 - p * 14 - index * 5) * context.scale,
            width: (92 + p * 70 + index * 20) * context.scale,
            height: (70 + p * 52 + index * 16) * context.scale,
            borderWidth: 3 * context.scale,
            borderColor: color,
            borderRadius: 80 * context.scale,
            opacity: Math.max(0, 0.58 - p * 0.6 - index * 0.12),
          }}
        />
      ))}
    </EffectShell>
  );
}

function VerticalDigitDropShadow(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.shadow;
  const secondary = context.effect.secondaryColor ?? context.palette.glow;
  const p = v3EaseOut(v3Progress(context, context.effect.triggerFlag ?? "doorplate_lowered", { durationMs: 1200 }));
  return (
    <EffectShell context={context} clip>
      <View
        style={{
          position: "absolute",
          left: 8 * context.scale,
          top: 0,
          width: 74 * context.scale,
          height: 152 * context.scale,
          backgroundColor: color,
          opacity: 0.24,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 20 * context.scale,
          top: (18 + p * 58) * context.scale,
          width: 50 * context.scale,
          height: 42 * context.scale,
          backgroundColor: secondary,
          opacity: 0.28 * (1 - p),
          borderRadius: 5 * context.scale,
        }}
      />
    </EffectShell>
  );
}

function JaggedTileTearDust(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.tileLight;
  const p = v3Progress(context, context.effect.triggerFlag ?? "floor_cracked", { durationMs: 1500 });
  return (
    <EffectShell context={context}>
      {Array.from({ length: 18 }).map((_, index) => (
        <View
          key={`tear-dust-${index}`}
          style={{
            position: "absolute",
            left: (18 + index * 19 + Math.sin(index) * 8) * context.scale,
            top: (42 - p * (18 + (index % 4) * 8)) * context.scale,
            width: (4 + (index % 4)) * context.scale,
            height: (4 + (index % 3)) * context.scale,
            borderRadius: 4 * context.scale,
            backgroundColor: color,
            opacity: Math.max(0, 0.75 - p * 0.78),
          }}
        />
      ))}
    </EffectShell>
  );
}

function UpwardChalkRainClipped(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.text;
  const count = context.effect.count ?? 34;
  return (
    <EffectShell context={context} clip>
      {Array.from({ length: count }).map((_, index) => {
        const loop = v3Loop({ now: context.now }, 2200 + (index % 6) * 360, index * 91);
        return (
          <View
            key={`chalk-rain-${index}`}
            style={{
              position: "absolute",
              left: (8 + ((index * 31) % 254)) * context.scale,
              top: (116 - loop * 128) * context.scale,
              width: (2 + (index % 3)) * context.scale,
              height: (5 + (index % 5)) * context.scale,
              borderRadius: 3 * context.scale,
              backgroundColor: color,
              opacity: 0.32 + (index % 5) * 0.08,
            }}
          />
        );
      })}
    </EffectShell>
  );
}

function ReverseFanRotation(context: DreamEffectRenderContext) {
  const color = context.effect.color ?? context.palette.text;
  const secondary = context.effect.secondaryColor ?? context.palette.mid;
  const angle = v3RotationAngle({ now: context.now }, 1200, -360);
  return (
    <EffectShell context={context}>
      <View
        style={{
          position: "absolute",
          left: 42 * context.scale,
          top: 24 * context.scale,
          width: 28 * context.scale,
          height: 28 * context.scale,
          borderRadius: 14 * context.scale,
          backgroundColor: secondary,
          borderWidth: 3 * context.scale,
          borderColor: color,
        }}
      />
      {Array.from({ length: 4 }).map((_, blade) => (
        <View
          key={`reverse-blade-${blade}`}
          style={{
            position: "absolute",
            left: 56 * context.scale,
            top: 36 * context.scale,
            width: 48 * context.scale,
            height: 6 * context.scale,
            borderRadius: 6 * context.scale,
            backgroundColor: color,
            opacity: 0.75,
            transform: [{ rotate: `${angle + blade * 90}deg` }],
            transformOrigin: "left center",
          }}
        />
      ))}
    </EffectShell>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "detached-bell-corridor-v3-motion-law-lab",
  gameId: "detached-bell-corridor-v3-motion-law-lab",
  needsContinuousClock: true,
  objectSprites: {
    corridor_motion_law_system: (context) => <CorridorMotionLawSystem {...context} />,
    v3_empty_hotspot: () => undefined,
  },
  effectTypes: {
    pendulum_ghost_arc: (context) => <PendulumGhostArc {...context} />,
    delayed_ring_pulse: (context) => <DelayedRingPulse {...context} />,
    vertical_digit_drop_shadow: (context) => <VerticalDigitDropShadow {...context} />,
    jagged_tile_tear_dust: (context) => <JaggedTileTearDust {...context} />,
    upward_chalk_rain_clipped: (context) => <UpwardChalkRainClipped {...context} />,
    reverse_fan_rotation: (context) => <ReverseFanRotation {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "wait-under-rope-hotspot") return "wait for the rope";
    if (object.id === "listen-for-late-bell-hotspot") return "listen for the late bell";
    if (object.id === "doorplate-drop-hotspot") return "watch the number fall";
    if (object.id === "pull-rope-grip-hotspot") return "pull the loose rope";
    if (object.id === "crack-edge-look-hotspot") return "look into the crack";
    return undefined;
  },
};
