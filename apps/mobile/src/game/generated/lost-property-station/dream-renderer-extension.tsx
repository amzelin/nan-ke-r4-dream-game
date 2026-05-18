import type { ReactNode } from "react";
import { View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function renderLostFoundOffice(context: DreamObjectRenderContext, rewritten: boolean) {
  const { object, scale, palette } = context;
  const tagCount = 42;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: rewritten ? "#1a1d28" : "#242433", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(244, 211, 139, 0.09)", height: 74 * scale, left: 110 * scale, position: "absolute", top: 36 * scale, width: 720 * scale }} />
      {Array.from({ length: tagCount }).map((_, index) => {
        const column = index % 14;
        const row = Math.floor(index / 14);
        const flipped = rewritten || index % 5 === 0;
        return (
          <View
            key={`${object.id}-tag-${index}`}
            style={{
              backgroundColor: flipped ? "#f8fafc" : index % 3 === 0 ? "#c4b5a7" : "#8f8176",
              borderColor: flipped ? "#f4d38b" : "#2b211d",
              borderWidth: 1 * scale,
              height: 20 * scale,
              left: (336 + column * 52 + (row % 2) * 6) * scale,
              opacity: rewritten ? 0.9 : 0.74,
              position: "absolute",
              top: (92 + row * 48) * scale,
              width: 34 * scale,
            }}
          >
            <View style={{ backgroundColor: flipped ? "#d8dde8" : "#241f23", height: 2 * scale, left: 5 * scale, opacity: 0.78, position: "absolute", top: 8 * scale, width: 22 * scale }} />
          </View>
        );
      })}
      <View style={{ backgroundColor: rewritten ? "#201c22" : "#30262b", borderColor: rewritten ? palette.glow : palette.accent, borderWidth: 4 * scale, height: 104 * scale, left: 340 * scale, position: "absolute", top: 302 * scale, width: 500 * scale }} />
      {rewritten ? (
        <>
          <View style={{ backgroundColor: "#f8fafc", height: 8 * scale, left: 384 * scale, position: "absolute", top: 288 * scale, width: 420 * scale }} />
          <View style={{ backgroundColor: "#0d1017", borderColor: "#f8fafc", borderWidth: 3 * scale, height: 116 * scale, left: 526 * scale, position: "absolute", top: 290 * scale, width: 128 * scale }} />
          <View style={{ backgroundColor: "#f4d38b", height: 14 * scale, left: 556 * scale, position: "absolute", top: 324 * scale, width: 68 * scale }} />
          <View style={{ backgroundColor: "#f8fafc", height: 4 * scale, left: 486 * scale, position: "absolute", top: 352 * scale, width: 216 * scale }} />
        </>
      ) : (
        <>
          <View style={{ backgroundColor: "#5b4435", height: 12 * scale, left: 370 * scale, position: "absolute", top: 286 * scale, width: 438 * scale }} />
          {Array.from({ length: 5 }).map((_, index) => (
            <View key={`${object.id}-drawer-${index}`} style={{ backgroundColor: "#201820", borderColor: "#4b3940", borderWidth: 2 * scale, height: 28 * scale, left: (382 + index * 82) * scale, position: "absolute", top: 338 * scale, width: 64 * scale }} />
          ))}
        </>
      )}
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.08)", height: 3 * scale, left: 168 * scale, position: "absolute", top: 420 * scale, width: 840 * scale }} />
    </SpriteBox>
  );
}

function renderNamedUmbrella(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const opened = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  const isForest = object.id.includes("forest");
  return (
    <SpriteBox context={context}>
      {opened || isForest ? (
        <View
          style={{
            backgroundColor: opened ? "#f8fafc" : "#31404a",
            borderColor: opened ? palette.accent : "#111827",
            borderTopLeftRadius: object.width * 0.48 * scale,
            borderTopRightRadius: object.width * 0.48 * scale,
            borderWidth: 3 * scale,
            height: object.height * 0.34 * scale,
            left: object.width * 0.08 * scale,
            opacity: opened ? 0.88 : 0.72,
            position: "absolute",
            top: 16 * scale,
            width: object.width * 0.84 * scale,
          }}
        />
      ) : (
        <View style={{ backgroundColor: "#31404a", borderColor: "#111827", borderTopLeftRadius: 22 * scale, borderTopRightRadius: 22 * scale, borderWidth: 3 * scale, height: 66 * scale, left: 38 * scale, position: "absolute", top: 10 * scale, transform: [{ rotate: "-18deg" }], width: 46 * scale }} />
      )}
      <View style={{ backgroundColor: "#141820", height: object.height * 0.66 * scale, left: object.width * 0.5 * scale, position: "absolute", top: object.height * 0.28 * scale, width: 6 * scale }} />
      <View style={{ backgroundColor: palette.accent, borderColor: "#111827", borderWidth: 1 * scale, height: 20 * scale, left: object.width * 0.43 * scale, position: "absolute", top: object.height * 0.6 * scale, width: 56 * scale }}>
        <View style={{ backgroundColor: "#111827", height: 3 * scale, left: 7 * scale, position: "absolute", top: 8 * scale, width: 36 * scale }} />
      </View>
      {Array.from({ length: 4 }).map((_, index) => (
        <View key={`${object.id}-drop-${index}`} style={{ backgroundColor: palette.glow, height: (6 + index * 2) * scale, left: (28 + index * 16) * scale, opacity: 0.28, position: "absolute", top: (object.height * 0.74 + index * 9) * scale, width: 3 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderEmptyUmbrellaSpot(context: DreamObjectRenderContext) {
  const { scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.15)", borderRadius: 999, height: 16 * scale, left: 14 * scale, position: "absolute", top: 96 * scale, width: 90 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 4 * scale, left: 28 * scale, opacity: 0.62, position: "absolute", top: 104 * scale, width: 62 * scale }} />
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.34)", height: 20 * scale, left: 46 * scale, opacity: 0.35, position: "absolute", top: 70 * scale, width: 4 * scale }} />
    </SpriteBox>
  );
}

function renderTicketGateBelt(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#0d1017", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(200, 215, 255, 0.08)", height: 82 * scale, left: 160 * scale, position: "absolute", top: 58 * scale, width: 740 * scale }} />
      <View style={{ backgroundColor: "#151922", borderColor: "#c8d7ff", borderWidth: 4 * scale, height: 168 * scale, left: 96 * scale, position: "absolute", top: 226 * scale, width: 158 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 12 * scale, left: 124 * scale, position: "absolute", top: 276 * scale, width: 92 * scale }} />
      <View style={{ backgroundColor: "#111827", height: 96 * scale, left: 300 * scale, position: "absolute", top: 306 * scale, transform: [{ skewX: "-18deg" }], width: 760 * scale }} />
      {Array.from({ length: 15 }).map((_, index) => (
        <View key={`${object.id}-belt-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#2b3444" : "#1f2632", height: 6 * scale, left: (330 + index * 48) * scale, opacity: 0.72, position: "absolute", top: (332 + (index % 3) * 18) * scale, transform: [{ skewX: "-18deg" }], width: 32 * scale }} />
      ))}
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.12)", height: 4 * scale, left: 334 * scale, position: "absolute", top: 306 * scale, transform: [{ skewX: "-18deg" }], width: 700 * scale }} />
    </SpriteBox>
  );
}

function renderOwnerlessUmbrellaBelt(context: DreamObjectRenderContext, aligned: boolean) {
  const { object, scale, palette } = context;
  const count = aligned ? 7 : 6;
  return (
    <SpriteBox context={context}>
      {Array.from({ length: count }).map((_, index) => {
        const left = aligned ? 18 + index * 72 : 10 + index * 64;
        const top = aligned ? 76 - index * 4 : 70 + (index % 3) * 14;
        const rotate = aligned ? "-8deg" : `${-24 + (index % 4) * 14}deg`;
        return (
          <View key={`${object.id}-umbrella-${index}`} style={{ height: 58 * scale, left: left * scale, position: "absolute", top: top * scale, transform: [{ rotate }], width: 64 * scale }}>
            <View style={{ backgroundColor: aligned ? "#f8fafc" : index % 2 === 0 ? "#394554" : "#29323d", borderColor: "#111827", borderTopLeftRadius: 30 * scale, borderTopRightRadius: 30 * scale, borderWidth: 2 * scale, height: 28 * scale, opacity: aligned ? 0.84 : 0.7, position: "absolute", width: 58 * scale }} />
            <View style={{ backgroundColor: "#111827", height: 42 * scale, left: 28 * scale, position: "absolute", top: 22 * scale, width: 4 * scale }} />
            <View style={{ backgroundColor: aligned ? palette.accent : "#d6dae4", height: 8 * scale, left: 34 * scale, position: "absolute", top: 38 * scale, width: 20 * scale }} />
          </View>
        );
      })}
      {aligned ? <View style={{ backgroundColor: "rgba(248, 250, 252, 0.28)", height: 5 * scale, left: 28 * scale, position: "absolute", top: 124 * scale, width: 486 * scale }} /> : null}
    </SpriteBox>
  );
}

function renderUmbrellaForest(context: DreamObjectRenderContext, lit: boolean) {
  const { object, scale } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: lit ? "#10252a" : "#17333b", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 20 }).map((_, index) => {
        const row = Math.floor(index / 5);
        const col = index % 5;
        const left = col * 230 + (row % 2) * 58 - 46;
        const top = 46 + row * 72;
        return (
          <View key={`${object.id}-canopy-${index}`} style={{ height: 110 * scale, left: left * scale, position: "absolute", top: top * scale, width: 210 * scale }}>
            <View style={{ backgroundColor: lit ? "#2f6b70" : "#274b4c", borderColor: lit ? "#f8fafc" : "#111827", borderTopLeftRadius: 100 * scale, borderTopRightRadius: 100 * scale, borderWidth: 2 * scale, height: 64 * scale, opacity: lit ? 0.92 : 0.8, position: "absolute", width: 190 * scale }} />
            <View style={{ backgroundColor: "#102026", height: 120 * scale, left: 92 * scale, position: "absolute", top: 52 * scale, width: 5 * scale }} />
            {lit && [0, 1, 2].map((ticket) => (
              <View key={`${object.id}-ticket-${index}-${ticket}`} style={{ backgroundColor: "#f8fafc", height: 28 * scale, left: (48 + ticket * 38) * scale, opacity: 0.88, position: "absolute", top: (54 + ticket * 8) * scale, transform: [{ rotate: ticket % 2 === 0 ? "-8deg" : "7deg" }], width: 14 * scale }} />
            ))}
          </View>
        );
      })}
      {lit ? <View style={{ backgroundColor: "rgba(248, 250, 252, 0.08)", height: object.height * scale, position: "absolute", width: object.width * scale }} /> : null}
    </SpriteBox>
  );
}

function renderLowUmbrellaRib(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: palette.accent, height: 5 * scale, left: 18 * scale, position: "absolute", top: 58 * scale, transform: [{ rotate: "-16deg" }], width: 136 * scale }} />
      {[0, 1, 2, 3].map((index) => (
        <View key={`${object.id}-ticket-${index}`} style={{ backgroundColor: "#f8fafc", height: 30 * scale, left: (36 + index * 28) * scale, position: "absolute", top: (62 + index * 6) * scale, transform: [{ rotate: index % 2 === 0 ? "-8deg" : "10deg" }], width: 14 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderNameTagWave(context: DreamEffectRenderContext) {
  const { effect, scale, palette, progress, helpers } = context;
  const count = effect.count ?? 18;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => {
        const wave = helpers.clamp((progress * 1.35 - index / Math.max(1, count)) * 2.2, 0, 1);
        return (
          <View
            key={`${effect.id}-tag-${index}`}
            style={{
              backgroundColor: index % 2 === 0 ? effect.color ?? "#f8fafc" : effect.secondaryColor ?? palette.accent,
              borderColor: "rgba(17, 24, 39, 0.38)",
              borderWidth: 1 * scale,
              height: (16 + wave * 12) * scale,
              left: (18 + ((index * 47) % Math.max(80, effect.width - 40))) * scale,
              opacity: Math.max(0, (0.15 + wave * 0.75) * (1 - Math.max(0, progress - 0.82) / 0.18)),
              position: "absolute",
              top: (18 + ((index * 31) % Math.max(60, effect.height - 36))) * scale,
              transform: [{ rotate: `${-16 + wave * 34}deg` }],
              width: (24 + wave * 14) * scale,
            }}
          />
        );
      })}
    </EffectBox>
  );
}

function renderTicketLight(context: DreamEffectRenderContext) {
  const { effect, scale, palette, progress } = context;
  const count = effect.count ?? 28;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? "#f8fafc", height: effect.height * scale, opacity: Math.min(0.12, progress * 0.16), position: "absolute", width: effect.width * scale }} />
      {Array.from({ length: count }).map((_, index) => {
        const drift = Math.sin(progress * Math.PI * 2 + index) * 8;
        return (
          <View
            key={`${effect.id}-ticket-${index}`}
            style={{
              backgroundColor: index % 3 === 0 ? effect.secondaryColor ?? palette.accent : effect.color ?? "#f8fafc",
              height: (24 + (index % 3) * 9) * scale,
              left: (24 + ((index * 61) % Math.max(120, effect.width - 64))) * scale,
              opacity: Math.min(0.9, progress * 1.5) * (0.42 + (index % 4) * 0.11),
              position: "absolute",
              top: (70 + ((index * 37) % Math.max(140, effect.height - 150)) + drift) * scale,
              transform: [{ rotate: `${-10 + (index % 5) * 5}deg` }],
              width: (9 + (index % 2) * 5) * scale,
            }}
          />
        );
      })}
    </EffectBox>
  );
}

export const lostPropertyRendererExtension: DreamRendererExtension = {
  id: "lost-property-station-extension-v1",
  gameId: "lost-property-station-v2",
  objectSprites: {
    lost_found_office: (context) => renderLostFoundOffice(context, false),
    lost_found_office_gate: (context) => renderLostFoundOffice(context, true),
    named_umbrella: renderNamedUmbrella,
    empty_umbrella_spot: renderEmptyUmbrellaSpot,
    ticket_gate_belt: renderTicketGateBelt,
    ownerless_umbrella_belt: (context) => renderOwnerlessUmbrellaBelt(context, false),
    umbrella_path: (context) => renderOwnerlessUmbrellaBelt(context, true),
    umbrella_forest: (context) => renderUmbrellaForest(context, false),
    umbrella_forest_ticket_light: (context) => renderUmbrellaForest(context, true),
    low_umbrella_rib: renderLowUmbrellaRib,
  },
  effectTypes: {
    name_tag_wave: renderNameTagWave,
    ticket_light: renderTicketLight,
  },
  getActionLabel: (object) => {
    if (object.sprite === "named_umbrella") {
      return object.id.includes("forest") ? "开伞" : "认领";
    }
    if (object.sprite === "ownerless_umbrella_belt") {
      return "跟随";
    }
    if (object.sprite === "low_umbrella_rib") {
      return "触碰";
    }
    return undefined;
  },
};
