import { View } from "react-native";
import type { ReactNode } from "react";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function renderSmokeWall(context: DreamObjectRenderContext, open: boolean) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: open ? "#172033" : "#253044", borderColor: palette.tileLight, borderWidth: 3 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={`${object.id}-panel-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#334155" : "#1e293b", height: 8 * scale, left: 24 * scale, opacity: open ? 0.42 : 0.68, position: "absolute", top: (32 + index * 28) * scale, width: 360 * scale }} />
      ))}
      <View style={{ backgroundColor: open ? palette.glow : palette.accent, height: object.height * 0.82 * scale, left: object.width * 0.5 * scale, opacity: open ? 0.9 : 0.32, position: "absolute", top: object.height * 0.08 * scale, width: (open ? 24 : 5) * scale }} />
      {open ? (
        <>
          <View style={{ backgroundColor: "rgba(248, 250, 252, 0.22)", height: object.height * 0.76 * scale, left: object.width * 0.38 * scale, position: "absolute", top: object.height * 0.12 * scale, width: 50 * scale }} />
          <View style={{ backgroundColor: "rgba(250, 204, 21, 0.2)", height: object.height * 0.72 * scale, left: object.width * 0.56 * scale, position: "absolute", top: object.height * 0.14 * scale, width: 80 * scale }} />
        </>
      ) : null}
    </SpriteBox>
  );
}

function renderSmokeSwitch(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const touched = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#0f172a", borderColor: palette.tileLight, borderWidth: 2 * scale, height: 56 * scale, left: 12 * scale, position: "absolute", top: 12 * scale, width: 44 * scale }} />
      <View style={{ backgroundColor: touched ? palette.glow : palette.accent, height: 20 * scale, left: 23 * scale, position: "absolute", top: touched ? 34 * scale : 20 * scale, width: 20 * scale }} />
      <View style={{ backgroundColor: touched ? "rgba(248, 250, 252, 0.28)" : "rgba(250, 204, 21, 0.2)", height: 76 * scale, left: 0, position: "absolute", top: 0, width: 70 * scale }} />
    </SpriteBox>
  );
}

function renderForegroundScratches(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      {Array.from({ length: 14 }).map((_, index) => (
        <View key={`${object.id}-scratch-${index}`} style={{ backgroundColor: index % 3 === 0 ? palette.glow : palette.tileLight, height: 2 * scale, left: (index * 78) * scale, opacity: 0.14, position: "absolute", top: (60 + (index % 7) * 58) * scale, transform: [{ rotate: index % 2 === 0 ? "-12deg" : "9deg" }], width: 130 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderSeamFlash(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? "#f8fafc", height: effect.height * 0.8 * scale, left: effect.width * 0.48 * scale, opacity: Math.max(0, 0.65 - progress * 0.45), position: "absolute", top: effect.height * 0.08 * scale, width: (8 + progress * 26) * scale }} />
      {Array.from({ length: effect.count ?? 10 }).map((_, index) => (
        <View key={`${effect.id}-ray-${index}`} style={{ backgroundColor: index % 2 === 0 ? effect.color ?? "#f8fafc" : effect.secondaryColor ?? "#facc15", height: (20 + index * 4) * scale, left: (70 + index * 24) * scale, opacity: Math.max(0, 0.55 - progress * 0.36), position: "absolute", top: (40 + ((index * 31) % 190) + progress * 34) * scale, width: 4 * scale }} />
      ))}
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "assembler-smoke-extension-v1",
  gameId: "assembler-smoke-v2",
  objectSprites: {
    smoke_wall_closed: (context) => renderSmokeWall(context, false),
    smoke_wall_open: (context) => renderSmokeWall(context, true),
    smoke_switch: renderSmokeSwitch,
    smoke_foreground_scratches: renderForegroundScratches
  },
  effectTypes: {
    smoke_seam_flash: renderSeamFlash
  },
  getActionLabel: (object) => {
    if (object.sprite === "smoke_switch") {
      return "touch";
    }
    return undefined;
  }
};
