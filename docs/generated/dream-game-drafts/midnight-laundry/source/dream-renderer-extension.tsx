import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context, pointerEvents }: { children: ReactNode; context: DreamObjectRenderContext; pointerEvents?: "none" }) {
  const { object, scale, helpers } = context;
  return (
    <View pointerEvents={pointerEvents} style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>
      {children}
    </View>
  );
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function renderLaundryRoom(context: DreamObjectRenderContext, awake: boolean) {
  const { object, scale, palette } = context;
  const machineCount = 10;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: awake ? "#16283b" : "#1c2a3d", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: awake ? "rgba(231, 248, 255, 0.13)" : "rgba(199, 230, 240, 0.06)", height: 76 * scale, left: 98 * scale, position: "absolute", top: 62 * scale, width: 920 * scale }} />
      {Array.from({ length: 7 }).map((_, index) => (
        <View key={`${object.id}-lamp-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#d9fbff" : "#91b6c6", height: 7 * scale, left: (126 + index * 138) * scale, opacity: awake ? 0.74 : 0.42, position: "absolute", top: 58 * scale, width: 90 * scale }} />
      ))}
      {Array.from({ length: machineCount }).map((_, index) => {
        const row = index < 5 ? 0 : 1;
        const column = index % 5;
        const left = 118 + column * 162;
        const top = 132 + row * 118;
        return (
          <View key={`${object.id}-washer-${index}`} style={{ backgroundColor: awake ? "#dceaf2" : "#91a7b8", borderColor: "#0f172a", borderWidth: 3 * scale, height: 100 * scale, left: left * scale, position: "absolute", top: top * scale, width: 128 * scale }}>
            <View style={{ backgroundColor: awake ? "#e7f8ff" : "#111827", borderColor: awake ? palette.accent : "#26384c", borderRadius: 999, borderWidth: 5 * scale, height: 58 * scale, left: 35 * scale, position: "absolute", top: 18 * scale, width: 58 * scale }}>
              <View style={{ backgroundColor: awake ? "rgba(91, 141, 168, 0.42)" : "rgba(255,255,255,0.08)", borderRadius: 999, height: 32 * scale, left: 8 * scale, position: "absolute", top: 12 * scale, width: 42 * scale }} />
              {awake ? (
                <>
                  <View style={{ backgroundColor: "#f5d76e", height: 5 * scale, left: 12 * scale, opacity: 0.74, position: "absolute", top: 25 * scale, width: 34 * scale }} />
                  <View style={{ backgroundColor: "#ffffff", borderRadius: 999, height: 6 * scale, left: 18 * scale, opacity: 0.8, position: "absolute", top: 14 * scale, width: 9 * scale }} />
                </>
              ) : null}
            </View>
            <View style={{ backgroundColor: awake ? "#6aa0b7" : "#536878", height: 8 * scale, left: 18 * scale, position: "absolute", top: 82 * scale, width: 92 * scale }} />
          </View>
        );
      })}
      <View style={{ backgroundColor: awake ? "rgba(231, 248, 255, 0.2)" : "rgba(15, 23, 42, 0.38)", height: 10 * scale, left: 80 * scale, position: "absolute", top: 362 * scale, width: 940 * scale }} />
      {awake ? (
        <View style={{ backgroundColor: "rgba(245, 215, 110, 0.12)", height: 120 * scale, left: 910 * scale, position: "absolute", top: 210 * scale, width: 200 * scale }} />
      ) : null}
    </SpriteBox>
  );
}

function renderCoinColumn(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const inserted = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#101827", borderColor: palette.tileLight, borderWidth: 3 * scale, height: object.height * scale, left: 18 * scale, position: "absolute", top: 0, width: 74 * scale }} />
      <View style={{ backgroundColor: inserted ? palette.glow : palette.accent, height: 18 * scale, left: 35 * scale, opacity: inserted ? 0.94 : 0.72, position: "absolute", top: 34 * scale, width: 40 * scale }} />
      <View style={{ backgroundColor: "#020617", borderColor: inserted ? palette.glow : "#475569", borderWidth: 2 * scale, height: 54 * scale, left: 32 * scale, position: "absolute", top: 70 * scale, width: 46 * scale }} />
      <Text style={{ color: inserted ? palette.glow : palette.accent, fontSize: 10 * scale, fontWeight: "900", left: 27 * scale, position: "absolute", top: 130 * scale }}>COIN</Text>
      {inserted ? <View style={{ backgroundColor: "rgba(231, 248, 255, 0.22)", height: object.height * scale, left: 0, position: "absolute", top: 0, width: object.width * scale }} /> : null}
    </SpriteBox>
  );
}

function renderBlueBasket(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const checked = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: checked ? "rgba(143, 211, 255, 0.32)" : "#155e75", borderColor: "#083344", borderWidth: 3 * scale, height: object.height * scale, left: 0, position: "absolute", top: 0, width: object.width * scale }} />
      {Array.from({ length: 5 }).map((_, index) => (
        <View key={`${object.id}-slit-${index}`} style={{ backgroundColor: "#082f49", height: 8 * scale, left: (14 + index * 20) * scale, opacity: 0.72, position: "absolute", top: 22 * scale, width: 9 * scale }} />
      ))}
      {checked ? <View style={{ backgroundColor: palette.glow, height: 5 * scale, left: 18 * scale, opacity: 0.86, position: "absolute", top: 44 * scale, width: 92 * scale }} /> : null}
    </SpriteBox>
  );
}

function renderOpenDryerGate(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#e2edf3", borderColor: "#0f172a", borderRadius: 18 * scale, borderWidth: 4 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "#08111f", borderColor: palette.glow, borderRadius: 999, borderWidth: 5 * scale, height: 116 * scale, left: 24 * scale, position: "absolute", top: 34 * scale, width: 116 * scale }} />
      <View style={{ backgroundColor: "rgba(191, 232, 255, 0.5)", borderRadius: 999, height: 82 * scale, left: 41 * scale, position: "absolute", top: 51 * scale, width: 82 * scale }} />
      {Array.from({ length: 5 }).map((_, index) => (
        <View key={`${object.id}-tunnel-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#bfe8ff" : "#47657d", height: (3 + index) * scale, left: (50 + index * 8) * scale, opacity: 0.62, position: "absolute", top: (72 + index * 12) * scale, width: (58 - index * 6) * scale }} />
      ))}
      <View style={{ backgroundColor: palette.accent, height: 8 * scale, left: 64 * scale, position: "absolute", top: 158 * scale, width: 38 * scale }} />
    </SpriteBox>
  );
}

function renderGlassStreaks(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context} pointerEvents="none">
      {Array.from({ length: 18 }).map((_, index) => (
        <View key={`${object.id}-drop-${index}`} style={{ backgroundColor: index % 4 === 0 ? palette.glow : "#8fd3ff", height: (28 + (index % 5) * 18) * scale, left: (42 + index * 66) * scale, opacity: 0.12 + (index % 4) * 0.04, position: "absolute", top: (24 + ((index * 47) % 280)) * scale, width: 3 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderDrumCorridor(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#09121f", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 7 }).map((_, index) => {
        const size = 360 - index * 34;
        return (
          <View key={`${object.id}-ring-${index}`} style={{ borderColor: index % 2 === 0 ? "#38506b" : "#6c879e", borderRadius: 999, borderWidth: 5 * scale, height: size * scale, left: (180 + index * 92) * scale, opacity: 0.46 - index * 0.035, position: "absolute", top: (42 + index * 5) * scale, width: size * scale }} />
        );
      })}
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={`${object.id}-pipe-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#47657d" : "#203349", height: 8 * scale, left: (20 + index * 142) * scale, opacity: 0.78, position: "absolute", top: (86 + (index % 3) * 48) * scale, width: 190 * scale }} />
      ))}
      <View style={{ backgroundColor: "rgba(191, 232, 255, 0.12)", height: 76 * scale, left: 106 * scale, position: "absolute", top: 310 * scale, width: 840 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 18 * scale, left: 862 * scale, opacity: 0.4, position: "absolute", top: 118 * scale, width: 72 * scale }} />
    </SpriteBox>
  );
}

function renderLintFilter(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#0f172a", borderColor: palette.tileLight, borderWidth: 3 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.86)", height: 92 * scale, left: 20 * scale, position: "absolute", top: 24 * scale, width: 86 * scale }} />
      {Array.from({ length: 12 }).map((_, index) => (
        <View key={`${object.id}-lint-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#dbeafe" : "#ffffff", height: (6 + (index % 4) * 5) * scale, left: (30 + ((index * 19) % 58)) * scale, opacity: 0.78, position: "absolute", top: (34 + ((index * 13) % 64)) * scale, transform: [{ rotate: `${-18 + index * 7}deg` }], width: (24 + (index % 3) * 8) * scale }} />
      ))}
      <View style={{ backgroundColor: palette.accent, height: 8 * scale, left: 28 * scale, position: "absolute", top: 122 * scale, width: 70 * scale }} />
    </SpriteBox>
  );
}

function renderLintBridge(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      {Array.from({ length: 9 }).map((_, index) => (
        <View key={`${object.id}-strand-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#ffffff" : "#bfe8ff", height: (3 + (index % 3)) * scale, left: 24 * scale, opacity: 0.62 + (index % 3) * 0.08, position: "absolute", top: (82 + index * 8) * scale, transform: [{ rotate: `${-10 + index * 1.8}deg` }], width: (420 + index * 10) * scale }} />
      ))}
      {Array.from({ length: 12 }).map((_, index) => (
        <View key={`${object.id}-knot-${index}`} style={{ backgroundColor: palette.glow, borderRadius: 999, height: (5 + (index % 3) * 3) * scale, left: (48 + index * 38) * scale, opacity: 0.7, position: "absolute", top: (96 + (index % 4) * 11) * scale, width: (8 + (index % 2) * 4) * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderRoofHatch(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#06101a", borderColor: palette.glow, borderWidth: 4 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(143, 211, 255, 0.32)", height: object.height * 0.78 * scale, left: object.width * 0.18 * scale, position: "absolute", top: object.height * 0.12 * scale, width: object.width * 0.64 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 10 * scale, left: object.width * 0.24 * scale, position: "absolute", top: object.height * 0.52 * scale, width: object.width * 0.52 * scale }} />
    </SpriteBox>
  );
}

function renderTurningClothShadow(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const checked = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  return (
    <SpriteBox context={context} pointerEvents="none">
      {Array.from({ length: 11 }).map((_, index) => (
        <View key={`${object.id}-cloth-${index}`} style={{ backgroundColor: checked && index % 3 === 0 ? palette.glow : "#94a3b8", height: (42 + (index % 3) * 20) * scale, left: (26 + index * 70) * scale, opacity: checked ? 0.26 : 0.16, position: "absolute", top: (34 + ((index * 31) % 180)) * scale, transform: [{ rotate: `${-22 + index * 6}deg` }], width: (24 + (index % 4) * 8) * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderWasherMoon(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#e7f8ff", borderColor: "#0f172a", borderRadius: 999, borderWidth: 5 * scale, height: object.height * 0.88 * scale, left: object.width * 0.08 * scale, position: "absolute", top: object.height * 0.04 * scale, width: object.width * 0.78 * scale }} />
      <View style={{ backgroundColor: "rgba(91, 141, 168, 0.34)", borderRadius: 999, height: object.height * 0.48 * scale, left: object.width * 0.18 * scale, position: "absolute", top: object.height * 0.24 * scale, width: object.width * 0.62 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 8 * scale, left: object.width * 0.23 * scale, opacity: 0.72, position: "absolute", top: object.height * 0.5 * scale, width: object.width * 0.46 * scale }} />
      {Array.from({ length: 9 }).map((_, index) => (
        <View key={`${object.id}-pixel-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#ffffff" : "#8fd3ff", borderRadius: 999, height: (7 + (index % 3) * 4) * scale, left: (44 + ((index * 23) % 126)) * scale, opacity: 0.5, position: "absolute", top: (36 + ((index * 31) % 112)) * scale, width: (8 + (index % 2) * 5) * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderRooftop(context: DreamObjectRenderContext, lifted: boolean) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "rgba(11, 18, 32, 0.1)", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={`${object.id}-building-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#223653" : "#1b2a43", height: (88 + (index % 3) * 30) * scale, left: (20 + index * 142) * scale, opacity: 0.62, position: "absolute", top: (276 - (index % 3) * 22) * scale, width: 96 * scale }} />
      ))}
      <View style={{ backgroundColor: palette.tileLight, height: 5 * scale, left: 120 * scale, position: "absolute", top: 184 * scale, transform: [{ rotate: "-3deg" }], width: 860 * scale }} />
      <View style={{ backgroundColor: palette.tileLight, height: 160 * scale, left: 126 * scale, position: "absolute", top: 182 * scale, width: 8 * scale }} />
      <View style={{ backgroundColor: palette.tileLight, height: 162 * scale, left: 974 * scale, position: "absolute", top: 176 * scale, width: 8 * scale }} />
      {lifted ? (
        <>
          <View style={{ backgroundColor: "rgba(231, 248, 255, 0.82)", borderColor: palette.accent, borderWidth: 2 * scale, height: 86 * scale, left: 318 * scale, opacity: 0.86, position: "absolute", top: 92 * scale, width: 460 * scale }} />
          {Array.from({ length: 8 }).map((_, index) => (
            <View key={`${object.id}-room-window-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#8fd3ff" : "#f8fafc", height: 22 * scale, left: (340 + index * 50) * scale, opacity: 0.78, position: "absolute", top: (112 + (index % 2) * 30) * scale, width: 28 * scale }} />
          ))}
          <View style={{ backgroundColor: "rgba(248, 250, 252, 0.18)", height: 160 * scale, left: 300 * scale, position: "absolute", top: 174 * scale, width: 500 * scale }} />
        </>
      ) : null}
      <View style={{ backgroundColor: "rgba(231, 248, 255, 0.1)", height: 8 * scale, left: 118 * scale, position: "absolute", top: 390 * scale, width: 880 * scale }} />
    </SpriteBox>
  );
}

function renderWetShirt(context: DreamObjectRenderContext, hanging: boolean) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      {hanging ? <View style={{ backgroundColor: palette.accent, height: 8 * scale, left: 18 * scale, position: "absolute", top: 0, width: 20 * scale }} /> : null}
      {hanging ? <View style={{ backgroundColor: palette.accent, height: 8 * scale, left: 94 * scale, position: "absolute", top: 0, width: 20 * scale }} /> : null}
      <View style={{ backgroundColor: hanging ? "#f8fafc" : "#dbeafe", borderColor: "#64748b", borderWidth: 2 * scale, height: object.height * 0.64 * scale, left: object.width * 0.24 * scale, opacity: hanging ? 0.9 : 0.82, position: "absolute", top: (hanging ? 18 : 26) * scale, width: object.width * 0.52 * scale }} />
      <View style={{ backgroundColor: hanging ? "#f8fafc" : "#dbeafe", height: 42 * scale, left: 6 * scale, opacity: 0.82, position: "absolute", top: (hanging ? 36 : 46) * scale, transform: [{ rotate: "-18deg" }], width: 48 * scale }} />
      <View style={{ backgroundColor: hanging ? "#f8fafc" : "#dbeafe", height: 42 * scale, left: 78 * scale, opacity: 0.82, position: "absolute", top: (hanging ? 34 : 44) * scale, transform: [{ rotate: "18deg" }], width: 48 * scale }} />
      {Array.from({ length: 4 }).map((_, index) => (
        <View key={`${object.id}-drop-${index}`} style={{ backgroundColor: palette.glow, height: (10 + index * 5) * scale, left: (38 + index * 16) * scale, opacity: 0.36, position: "absolute", top: (object.height * 0.7 + index * 10) * scale, width: 3 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderWaterTank(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const checked = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#1f354f", borderColor: palette.tileLight, borderWidth: 3 * scale, height: 86 * scale, left: 16 * scale, position: "absolute", top: 28 * scale, width: 146 * scale }} />
      <View style={{ backgroundColor: checked ? "rgba(143, 211, 255, 0.44)" : "rgba(231, 248, 255, 0.14)", height: 28 * scale, left: 22 * scale, position: "absolute", top: 40 * scale, width: 134 * scale }} />
      <View style={{ backgroundColor: palette.shadow, height: 36 * scale, left: 34 * scale, position: "absolute", top: 112 * scale, width: 10 * scale }} />
      <View style={{ backgroundColor: palette.shadow, height: 36 * scale, left: 132 * scale, position: "absolute", top: 112 * scale, width: 10 * scale }} />
      {checked ? Array.from({ length: 4 }).map((_, index) => (
        <View key={`${object.id}-moon-${index}`} style={{ backgroundColor: palette.glow, borderRadius: 999, height: 10 * scale, left: (34 + index * 26) * scale, opacity: 0.72, position: "absolute", top: 50 * scale, width: 10 * scale }} />
      )) : null}
    </SpriteBox>
  );
}

function renderClotheslineForeground(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context} pointerEvents="none">
      {[0, 1, 2].map((index) => (
        <View key={`${object.id}-line-${index}`} style={{ backgroundColor: index === 1 ? palette.glow : palette.tileLight, height: 3 * scale, left: -20 * scale, opacity: 0.24 + index * 0.12, position: "absolute", top: (104 + index * 52) * scale, transform: [{ rotate: "-4deg" }], width: 1220 * scale }} />
      ))}
      {Array.from({ length: 7 }).map((_, index) => (
        <View key={`${object.id}-cloth-${index}`} style={{ backgroundColor: index % 2 === 0 ? "rgba(248, 250, 252, 0.46)" : "rgba(143, 211, 255, 0.34)", height: (48 + (index % 3) * 18) * scale, left: (96 + index * 138) * scale, opacity: 0.5, position: "absolute", top: (126 + (index % 2) * 40) * scale, transform: [{ rotate: index % 2 === 0 ? "-5deg" : "6deg" }], width: (28 + (index % 2) * 16) * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderWasherMoonRise(context: DreamEffectRenderContext) {
  const { effect, scale, progress, palette } = context;
  const count = effect.count ?? 10;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => {
        const local = Math.max(0, Math.min(1, progress * 1.4 - index / count));
        return (
          <View key={`${effect.id}-moon-${index}`} style={{ borderColor: index % 2 === 0 ? effect.secondaryColor ?? palette.accent : effect.color ?? palette.glow, borderRadius: 999, borderWidth: (2 + local * 3) * scale, height: (36 + local * 36) * scale, left: (20 + index * 82) * scale, opacity: Math.max(0, local * (1 - Math.max(0, progress - 0.88) / 0.12)), position: "absolute", top: (36 + (index % 2) * 78) * scale, width: (36 + local * 36) * scale }} />
        );
      })}
      <View style={{ backgroundColor: effect.color ?? palette.glow, height: 8 * scale, left: 0, opacity: Math.min(0.24, progress * 0.28), position: "absolute", top: effect.height * 0.86 * scale, width: effect.width * scale }} />
    </EffectBox>
  );
}

function renderBasketReflection(context: DreamEffectRenderContext) {
  const { effect, scale, progress, palette } = context;
  const count = effect.count ?? 7;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={`${effect.id}-line-${index}`} style={{ backgroundColor: index % 2 === 0 ? effect.color ?? palette.glow : effect.secondaryColor ?? palette.accent, height: 4 * scale, left: (12 + index * 18) * scale, opacity: Math.max(0, 0.7 - progress * 0.62), position: "absolute", top: (24 + (index % 3) * 18 + progress * 18) * scale, width: (60 + (index % 2) * 30) * scale }} />
      ))}
    </EffectBox>
  );
}

function renderLintUnspool(context: DreamEffectRenderContext) {
  const { effect, scale, progress, palette } = context;
  const count = effect.count ?? 20;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => {
        const stretch = Math.min(1, progress * 1.4);
        return (
          <View key={`${effect.id}-fiber-${index}`} style={{ backgroundColor: index % 2 === 0 ? effect.color ?? palette.glow : effect.secondaryColor ?? palette.accent, height: (2 + (index % 3)) * scale, left: (10 + index * 18) * scale, opacity: 0.22 + (index % 4) * 0.08, position: "absolute", top: (72 + (index % 8) * 10 + Math.sin(progress * Math.PI * 2 + index) * 8) * scale, transform: [{ rotate: `${-10 + index * 0.8}deg` }], width: (80 + stretch * 280) * scale }} />
        );
      })}
    </EffectBox>
  );
}

function renderClothShadowStep(context: DreamEffectRenderContext) {
  const { effect, scale, progress, palette } = context;
  const count = effect.count ?? 8;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={`${effect.id}-step-${index}`} style={{ backgroundColor: index % 2 === 0 ? effect.color ?? palette.glow : effect.secondaryColor ?? palette.accent, height: 12 * scale, left: (30 + index * 48) * scale, opacity: Math.max(0, 0.6 - progress * 0.5), position: "absolute", top: (150 - index * 13) * scale, width: 56 * scale }} />
      ))}
    </EffectBox>
  );
}

function renderClotheslineLift(context: DreamEffectRenderContext) {
  const { effect, scale, progress, palette } = context;
  const count = effect.count ?? 16;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? palette.glow, height: 5 * scale, left: 0, opacity: Math.min(0.34, progress * 0.44), position: "absolute", top: (120 - progress * 24) * scale, transform: [{ rotate: "-3deg" }], width: effect.width * scale }} />
      {Array.from({ length: count }).map((_, index) => (
        <View key={`${effect.id}-hung-${index}`} style={{ backgroundColor: index % 3 === 0 ? effect.secondaryColor ?? palette.accent : effect.color ?? palette.glow, height: (24 + (index % 4) * 12) * scale, left: (36 + index * 45) * scale, opacity: Math.min(0.74, progress * 1.2) * (0.5 + (index % 3) * 0.14), position: "absolute", top: (132 - progress * 52 + (index % 3) * 9) * scale, transform: [{ rotate: `${-8 + (index % 5) * 4}deg` }], width: (14 + (index % 2) * 10) * scale }} />
      ))}
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "midnight-laundry-extension-v1",
  gameId: "midnight-laundry-v2",
  objectSprites: {
    laundry_room_sleeping: (context) => renderLaundryRoom(context, false),
    laundry_room_awake: (context) => renderLaundryRoom(context, true),
    coin_column: renderCoinColumn,
    blue_laundry_basket: renderBlueBasket,
    open_dryer_gate: renderOpenDryerGate,
    laundry_glass_streaks: renderGlassStreaks,
    drum_corridor: renderDrumCorridor,
    lint_filter: renderLintFilter,
    lint_bridge: renderLintBridge,
    roof_hatch: renderRoofHatch,
    turning_cloth_shadow: renderTurningClothShadow,
    washer_moon: renderWasherMoon,
    rooftop_before: (context) => renderRooftop(context, false),
    rooftop_after: (context) => renderRooftop(context, true),
    wet_white_shirt: (context) => renderWetShirt(context, false),
    hanging_white_shirt: (context) => renderWetShirt(context, true),
    rooftop_water_tank: renderWaterTank,
    clothesline_foreground: renderClotheslineForeground
  },
  effectTypes: {
    washer_moon_rise: renderWasherMoonRise,
    basket_reflection: renderBasketReflection,
    lint_unspool: renderLintUnspool,
    cloth_shadow_step: renderClothShadowStep,
    clothesline_lift: renderClotheslineLift
  },
  getActionLabel: (object) => {
    if (object.sprite === "coin_column") {
      return "投币";
    }
    if (object.sprite === "blue_laundry_basket") {
      return "查看";
    }
    if (object.sprite === "open_dryer_gate") {
      return "钻入";
    }
    if (object.sprite === "lint_filter") {
      return "拉出";
    }
    if (object.sprite === "roof_hatch") {
      return "上天台";
    }
    if (object.sprite === "turning_cloth_shadow") {
      return "观察";
    }
    if (object.sprite === "wet_white_shirt") {
      return "夹上";
    }
    if (object.sprite === "rooftop_water_tank") {
      return "查看";
    }
    return undefined;
  }
};
