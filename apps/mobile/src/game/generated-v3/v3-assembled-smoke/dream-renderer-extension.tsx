import type { ReactNode } from "react";
import { View } from "react-native";
import type { DreamObjectRenderContext, DreamRendererExtension } from "../../../../../../apps/mobile/src/game/dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Progress, v3Yoyo } from "../../../../../../apps/mobile/src/game/pixel-dream-v3-motion";
import { V3DriftingMotes, V3OccludingFrame } from "../../../../../../apps/mobile/src/game/pixel-dream-v3-primitives";

function Box({ children, context }: { children?: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function px(value: number, scale: number) {
  return value * scale;
}

function EmptyHotspot({ context }: { context: DreamObjectRenderContext }) {
  return <Box context={context} />;
}

function SmokeRoomCompositor(context: DreamObjectRenderContext) {
  const { level, object, scale, now } = context;
  const unfold = v3EaseInOut(v3Progress(context, "paper_unfolded", { durationMs: 1800 }));
  const light = v3EaseInOut(v3Progress(context, "window_seen", { durationMs: 1300 }));
  const loop = v3Yoyo(v3Loop({ now }, 2400));
  const windowFrame = { x: 792, y: 112, width: 160, height: 116 };

  return (
    <Box context={context}>
      <View style={{ backgroundColor: "#111827", height: px(540, scale), left: 0, position: "absolute", top: 0, width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#1f2937", height: px(310, scale), left: 0, position: "absolute", top: px(78, scale), width: px(level.width, scale) }} />
      <View style={{ backgroundColor: "#2d221c", height: px(92, scale), left: 0, position: "absolute", top: px(level.groundY, scale), width: px(level.width, scale) }} />

      <V3OccludingFrame frame={windowFrame} scale={scale} backgroundColor="#0a1020" borderColor="#718096" borderWidth={5}>
        <View style={{ backgroundColor: "#172554", height: "100%", left: 0, position: "absolute", top: 0, width: "100%" }} />
        <View style={{ backgroundColor: "#dbeafe", borderRadius: px(999, scale), height: px(24 + light * 24, scale), left: px(70, scale), opacity: 0.22 + light * 0.42, position: "absolute", top: px(42 - light * 10, scale), width: px(24 + light * 24, scale) }} />
        <View style={{ backgroundColor: "#93c5fd", height: px(2, scale), left: px(18, scale), opacity: 0.18 + light * 0.32, position: "absolute", top: px(78 - light * 22, scale), width: px(124, scale) }} />
      </V3OccludingFrame>

      <View style={{ backgroundColor: "#4a3526", borderColor: "#120d0a", borderWidth: px(3, scale), height: px(54, scale), left: px(272, scale), position: "absolute", top: px(366, scale), width: px(220, scale) }} />
      <View style={{ backgroundColor: "#2b201b", height: px(58, scale), left: px(292, scale), position: "absolute", top: px(420, scale), width: px(18, scale) }} />
      <View style={{ backgroundColor: "#2b201b", height: px(58, scale), left: px(452, scale), position: "absolute", top: px(420, scale), width: px(18, scale) }} />

      <View style={{ backgroundColor: "#f3ead2", borderColor: "#5c4a36", borderWidth: px(2, scale), height: px(32, scale), left: px(336, scale), position: "absolute", top: px(338, scale), transform: [{ rotate: `${-2 - unfold * 6}deg` }], width: px(118, scale) }} />
      {(level.walkableZones ?? []).map((zone, index) => {
        const localProgress = Math.max(0, Math.min(1, unfold * 1.28 - index * 0.12));
        const localX = zone.x - object.x;
        const localY = zone.y - object.y + (1 - localProgress) * 44;
        return (
          <View
            key={zone.id}
            style={{
              backgroundColor: index % 2 === 0 ? "#f8efd7" : "#e8dcc2",
              borderColor: "#5c4a36",
              borderWidth: px(2, scale),
              height: px(zone.height ?? 12, scale),
              left: px(localX, scale),
              opacity: localProgress,
              position: "absolute",
              top: px(localY, scale),
              width: px(zone.width, scale),
            }}
          />
        );
      })}
      <View style={{ backgroundColor: "#c8b892", height: px(5, scale), left: px(428, scale), opacity: unfold, position: "absolute", top: px(400, scale), width: px(42, scale) }} />
      <V3DriftingMotes color="#f8efd7" count={14} drift={22} height={118} left={390} opacity={unfold * 0.32} progress={unfold} scale={scale} top={278} travelX={80} travelY={96} width={360} />
      <View style={{ backgroundColor: "#93c5fd", borderRadius: px(999, scale), height: px(70 + loop * 18, scale), left: px(830, scale), opacity: 0.04 + light * 0.11, position: "absolute", top: px(135, scale), width: px(84 + loop * 18, scale) }} />
    </Box>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "v3-assembled-smoke-extension-v1",
  gameId: "v3-assembled-smoke-lab",
  needsContinuousClock: true,
  objectSprites: {
    v3_smoke_room_compositor: SmokeRoomCompositor,
    v3_empty_hotspot: (context) => <EmptyHotspot context={context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("paper")) return "触碰纸边";
    if (object.id.includes("window")) return "看窗光";
    return undefined;
  },
};
