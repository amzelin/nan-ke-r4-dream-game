import type { ReactNode } from "react";
import { View } from "react-native";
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

function renderRainWindow(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ borderColor: palette.tileLight, borderWidth: 5 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(137, 215, 255, 0.16)", height: object.height * 0.82 * scale, left: object.width * 0.08 * scale, position: "absolute", top: object.height * 0.08 * scale, width: object.width * 0.84 * scale }} />
      {Array.from({ length: 13 }).map((_, index) => (
        <View
          key={`${object.id}-rain-${index}`}
          style={{
            backgroundColor: index % 3 === 0 ? "#f8fafc" : "#89d7ff",
            height: (34 + (index % 4) * 16) * scale,
            left: (20 + index * 13) * scale,
            opacity: 0.24 + (index % 4) * 0.08,
            position: "absolute",
            top: (18 + (index % 5) * 28) * scale,
            width: 3 * scale,
          }}
        />
      ))}
      <View style={{ backgroundColor: palette.tileLight, height: object.height * 0.82 * scale, left: object.width * 0.49 * scale, position: "absolute", top: object.height * 0.08 * scale, width: 5 * scale }} />
      <View style={{ backgroundColor: palette.tileLight, height: 5 * scale, left: object.width * 0.08 * scale, position: "absolute", top: object.height * 0.48 * scale, width: object.width * 0.84 * scale }} />
    </SpriteBox>
  );
}

function renderPhotoWall(context: DreamObjectRenderContext, awake: boolean) {
  const { object, scale, palette } = context;
  const columns = 5;
  const rows = 3;
  const frameWidth = object.width / columns;
  const frameHeight = object.height / rows;
  return (
    <SpriteBox context={context}>
      {Array.from({ length: columns * rows }).map((_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const left = column * frameWidth + 8;
        const top = row * frameHeight + 8;
        return (
          <View
            key={`${object.id}-frame-${index}`}
            style={{
              backgroundColor: awake ? "rgba(248, 250, 252, 0.88)" : "rgba(226, 232, 240, 0.72)",
              borderColor: awake ? palette.accent : "#5a4b52",
              borderWidth: 3 * scale,
              height: (frameHeight - 14) * scale,
              left: left * scale,
              position: "absolute",
              top: top * scale,
              width: (frameWidth - 16) * scale,
            }}
          >
            <View style={{ backgroundColor: awake ? "#3b2530" : "#4b5563", height: frameHeight * 0.32 * scale, left: frameWidth * 0.25 * scale, position: "absolute", top: frameHeight * 0.42 * scale, width: frameWidth * 0.38 * scale }} />
            <View style={{ backgroundColor: awake ? "#f3d2b8" : "#9ca3af", borderRadius: 999, height: 15 * scale, left: frameWidth * 0.36 * scale, position: "absolute", top: (awake ? frameHeight * 0.23 : frameHeight * 0.3) * scale, width: 15 * scale }} />
            {awake ? (
              <>
                <View style={{ backgroundColor: palette.shadow, height: 3 * scale, left: frameWidth * 0.4 * scale, position: "absolute", top: frameHeight * 0.29 * scale, width: 3 * scale }} />
                <View style={{ backgroundColor: palette.shadow, height: 3 * scale, left: frameWidth * 0.49 * scale, position: "absolute", top: frameHeight * 0.29 * scale, width: 3 * scale }} />
              </>
            ) : null}
          </View>
        );
      })}
    </SpriteBox>
  );
}

function renderStudioCounter(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: palette.tileLight, height: 14 * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: palette.tileMid, height: object.height * 0.82 * scale, position: "absolute", top: 12 * scale, width: object.width * scale }} />
      {[0.14, 0.4, 0.66].map((left, index) => (
        <View key={`${object.id}-drawer-${index}`} style={{ borderColor: palette.shadow, borderWidth: 2 * scale, height: 42 * scale, left: object.width * left * scale, position: "absolute", top: 32 * scale, width: object.width * 0.19 * scale }} />
      ))}
    </SpriteBox>
  );
}

function renderOldCamera(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: palette.shadow, height: 32 * scale, left: 48 * scale, position: "absolute", top: 52 * scale, width: 8 * scale }} />
      <View style={{ backgroundColor: "#1d1519", borderColor: palette.accent, borderWidth: 3 * scale, height: 46 * scale, left: 8 * scale, position: "absolute", top: 16 * scale, width: 82 * scale }} />
      <View style={{ backgroundColor: palette.tileMid, height: 28 * scale, left: 48 * scale, position: "absolute", top: 24 * scale, width: 34 * scale }} />
      <View style={{ backgroundColor: "#111827", borderColor: palette.glow, borderRadius: 999, borderWidth: 3 * scale, height: 38 * scale, left: 62 * scale, position: "absolute", top: 19 * scale, width: 38 * scale }} />
      <View style={{ backgroundColor: palette.glow, borderRadius: 999, height: 14 * scale, left: 74 * scale, position: "absolute", top: 31 * scale, width: 14 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 12 * scale, left: 18 * scale, position: "absolute", top: 4 * scale, width: 22 * scale }} />
    </SpriteBox>
  );
}

function renderDarkroomDoor(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ borderColor: palette.tileLight, borderWidth: 5 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "#130a10", height: object.height * 0.88 * scale, left: object.width * 0.12 * scale, position: "absolute", top: object.height * 0.08 * scale, width: object.width * 0.76 * scale }} />
      <View style={{ backgroundColor: palette.glow, height: object.height * 0.8 * scale, left: object.width * 0.72 * scale, position: "absolute", top: object.height * 0.12 * scale, width: 7 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 9 * scale, left: object.width * 0.22 * scale, position: "absolute", top: object.height * 0.52 * scale, width: 9 * scale }} />
    </SpriteBox>
  );
}

function renderDarkroomBackdrop(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "rgba(22, 4, 10, 0.72)", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {[0.16, 0.32, 0.48, 0.64, 0.8].map((left, index) => (
        <View key={`${object.id}-beam-${index}`} style={{ backgroundColor: index % 2 === 0 ? "rgba(255, 64, 90, 0.18)" : "rgba(255, 241, 242, 0.08)", height: object.height * 0.94 * scale, left: object.width * left * scale, position: "absolute", width: (4 + index) * scale }} />
      ))}
      <View style={{ backgroundColor: palette.glow, height: 28 * scale, left: object.width * 0.12 * scale, position: "absolute", top: 20 * scale, width: 68 * scale }} />
    </SpriteBox>
  );
}

function renderChemicalTrays(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      {[0.04, 0.36, 0.68].map((left, index) => (
        <View key={`${object.id}-tray-${index}`} style={{ backgroundColor: index === 1 ? "rgba(255, 64, 90, 0.42)" : "rgba(137, 215, 255, 0.22)", borderColor: palette.tileLight, borderWidth: 2 * scale, height: object.height * 0.52 * scale, left: object.width * left * scale, position: "absolute", top: object.height * 0.18 * scale, width: object.width * 0.24 * scale }} />
      ))}
      <View style={{ backgroundColor: palette.shadow, height: 10 * scale, position: "absolute", top: object.height * 0.72 * scale, width: object.width * scale }} />
    </SpriteBox>
  );
}

function renderHangingPhotoStrips(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context} pointerEvents="none">
      <View style={{ backgroundColor: palette.tileLight, height: 4 * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 9 }).map((_, index) => (
        <View key={`${object.id}-strip-${index}`} style={{ backgroundColor: index % 2 === 0 ? "rgba(255, 241, 242, 0.72)" : "rgba(255, 220, 224, 0.58)", height: (150 + (index % 3) * 44) * scale, left: (18 + index * 46) * scale, opacity: 0.54, position: "absolute", top: (12 + (index % 2) * 20) * scale, width: 28 * scale }}>
          <View style={{ backgroundColor: palette.glow, height: 18 * scale, left: 5 * scale, position: "absolute", top: 22 * scale, width: 18 * scale }} />
          <View style={{ backgroundColor: palette.shadow, height: 18 * scale, left: 5 * scale, position: "absolute", top: 60 * scale, width: 18 * scale }} />
        </View>
      ))}
    </SpriteBox>
  );
}

function renderDevelopingRope(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: palette.tileLight, height: object.height * 0.74 * scale, left: object.width * 0.5 * scale, position: "absolute", width: 5 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 28 * scale, left: object.width * 0.22 * scale, position: "absolute", top: object.height * 0.68 * scale, width: 34 * scale }} />
    </SpriteBox>
  );
}

function renderDevelopedPhoto(context: DreamObjectRenderContext, developed: boolean) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: developed ? "#fff7ed" : "rgba(248, 250, 252, 0.68)", borderColor: palette.tileLight, borderWidth: 3 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: developed ? "rgba(23, 16, 26, 0.88)" : "rgba(255, 255, 255, 0.42)", height: object.height * 0.72 * scale, left: object.width * 0.14 * scale, position: "absolute", top: object.height * 0.12 * scale, width: object.width * 0.72 * scale }} />
      {developed ? (
        <>
          <View style={{ borderColor: palette.glow, borderWidth: 3 * scale, height: object.height * 0.5 * scale, left: object.width * 0.32 * scale, position: "absolute", top: object.height * 0.23 * scale, width: object.width * 0.36 * scale }} />
          <View style={{ backgroundColor: "#fff7d6", height: object.height * 0.45 * scale, left: object.width * 0.5 * scale, position: "absolute", top: object.height * 0.26 * scale, width: 4 * scale }} />
        </>
      ) : null}
    </SpriteBox>
  );
}

function renderPhotoDoor(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags, playerCenterX, helpers } = context;
  const objectCenterX = object.x + object.width / 2;
  const proximity = helpers.clamp(1 - Math.abs(playerCenterX - objectCenterX) / 260, 0, 1);
  const opened = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
  const silhouetteOpacity = opened ? 0.94 : 0.16 + proximity * 0.64;
  return (
    <SpriteBox context={context}>
      <View style={{ backgroundColor: "#fbf0dc", borderColor: palette.accent, borderWidth: 4 * scale, height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "#150f17", height: object.height * 0.78 * scale, left: object.width * 0.1 * scale, position: "absolute", top: object.height * 0.1 * scale, width: object.width * 0.8 * scale }} />
      <View style={{ backgroundColor: "#f8fafc", height: object.height * 0.38 * scale, left: object.width * 0.39 * scale, opacity: silhouetteOpacity, position: "absolute", top: object.height * 0.42 * scale, width: object.width * 0.22 * scale }} />
      <View style={{ backgroundColor: "#f8fafc", borderRadius: 999, height: object.width * 0.13 * scale, left: object.width * 0.435 * scale, opacity: silhouetteOpacity, position: "absolute", top: object.height * 0.3 * scale, width: object.width * 0.13 * scale }} />
      <View style={{ backgroundColor: opened ? "#fff7d6" : "rgba(255, 247, 214, 0.38)", height: object.height * 0.78 * scale, left: object.width * 0.5 * scale, position: "absolute", top: object.height * 0.1 * scale, width: (opened ? 10 : 4) * scale }} />
      {opened ? <View style={{ backgroundColor: "#fff7d6", height: object.height * 0.74 * scale, left: object.width * 0.5 * scale, opacity: 0.36, position: "absolute", top: object.height * 0.12 * scale, width: object.width * 0.26 * scale }} /> : null}
    </SpriteBox>
  );
}

function renderFilmEdges(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  return (
    <SpriteBox context={context} pointerEvents="none">
      {["left", "right"].map((side) => (
        <View key={`${object.id}-${side}`} style={{ backgroundColor: "rgba(9, 7, 13, 0.72)", height: object.height * scale, left: side === "left" ? 0 : (object.width - 42) * scale, position: "absolute", width: 42 * scale }}>
          {Array.from({ length: 10 }).map((_, index) => (
            <View key={`${object.id}-${side}-hole-${index}`} style={{ backgroundColor: palette.glow, height: 16 * scale, left: 12 * scale, opacity: 0.26, position: "absolute", top: (20 + index * 50) * scale, width: 18 * scale }} />
          ))}
        </View>
      ))}
    </SpriteBox>
  );
}

function renderCameraFlash(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? "#fff7d6", height: effect.height * scale, opacity: Math.max(0, 0.74 - progress * 0.74), position: "absolute", width: effect.width * scale }} />
    </EffectBox>
  );
}

function renderPhotoRain(context: DreamEffectRenderContext) {
  const { effect, scale, palette, progress } = context;
  const count = effect.count ?? 18;
  return (
    <EffectBox context={context}>
      {Array.from({ length: count }).map((_, index) => {
        const loopTop = (index * 29 + progress * 220) % effect.height;
        return (
          <View key={`${effect.id}-${index}`} style={{ backgroundColor: index % 3 === 0 ? effect.secondaryColor ?? "#f8fafc" : effect.color ?? palette.glow, height: (26 + (index % 4) * 18) * scale, left: (12 + ((index * 37) % Math.max(40, effect.width - 24))) * scale, opacity: Math.max(0.12, 0.58 - progress * 0.16), position: "absolute", top: loopTop * scale, width: (2 + (index % 2)) * scale }} />
        );
      })}
      <View style={{ backgroundColor: effect.color ?? palette.glow, height: 9 * scale, opacity: 0.2 + progress * 0.28, position: "absolute", top: (effect.height - 24) * scale, width: effect.width * scale }} />
    </EffectBox>
  );
}

function renderDevelopReveal(context: DreamEffectRenderContext) {
  const { effect, scale, palette, progress } = context;
  const count = effect.count ?? 12;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? palette.glow, height: effect.height * progress * scale, opacity: 0.18, position: "absolute", top: 0, width: effect.width * scale }} />
      {Array.from({ length: count }).map((_, index) => (
        <View key={`${effect.id}-${index}`} style={{ backgroundColor: index % 2 === 0 ? effect.color ?? palette.glow : effect.secondaryColor ?? "#fff1f2", height: (12 + (index % 3) * 18 + progress * 28) * scale, left: (18 + index * 13) * scale, opacity: Math.max(0, 0.72 - progress * 0.38), position: "absolute", top: (progress * effect.height * 0.72 + (index % 4) * 9) * scale, width: 4 * scale }} />
      ))}
    </EffectBox>
  );
}

function renderSilhouetteReveal(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  return (
    <EffectBox context={context}>
      <View style={{ backgroundColor: effect.color ?? "#fff7d6", height: effect.height * scale, opacity: Math.max(0, progress - 0.38) * 0.72, position: "absolute", width: effect.width * scale }} />
      <View style={{ backgroundColor: effect.secondaryColor ?? "#f8fafc", height: 118 * scale, left: effect.width * 0.62 * scale, opacity: Math.min(0.72, progress * 0.9), position: "absolute", top: effect.height * 0.54 * scale, width: 54 * scale }} />
      <View style={{ backgroundColor: effect.secondaryColor ?? "#f8fafc", borderRadius: 999, height: 38 * scale, left: effect.width * 0.63 * scale, opacity: Math.min(0.74, progress * 0.92), position: "absolute", top: effect.height * 0.45 * scale, width: 38 * scale }} />
    </EffectBox>
  );
}

export const midnightPhotoStudioRendererExtension: DreamRendererExtension = {
  id: "midnight-photo-studio-extension-v1",
  gameId: "midnight-photo-studio-v2",
  objectSprites: {
    rain_window: renderRainWindow,
    photo_wall: (context) => renderPhotoWall(context, false),
    photo_wall_awake: (context) => renderPhotoWall(context, true),
    studio_counter: renderStudioCounter,
    old_camera: renderOldCamera,
    darkroom_door: renderDarkroomDoor,
    darkroom_backdrop: renderDarkroomBackdrop,
    chemical_trays: renderChemicalTrays,
    hanging_photo_strips: renderHangingPhotoStrips,
    developing_rope: renderDevelopingRope,
    blank_photo: (context) => renderDevelopedPhoto(context, false),
    developed_photo: (context) => renderDevelopedPhoto(context, true),
    photo_door: renderPhotoDoor,
    film_edges: renderFilmEdges,
  },
  effectTypes: {
    camera_flash: renderCameraFlash,
    photo_rain: renderPhotoRain,
    develop_reveal: renderDevelopReveal,
    silhouette_reveal: renderSilhouetteReveal,
  },
  getActionLabel: (object) => {
    if (object.sprite === "old_camera") {
      return "按快门";
    }
    if (object.sprite === "darkroom_door") {
      return "进暗房";
    }
    if (object.sprite === "developing_rope") {
      return "拉显影绳";
    }
    if (object.sprite === "developed_photo") {
      return "进照片";
    }
    if (object.sprite === "photo_door") {
      return "触摸照片";
    }
    return undefined;
  },
};
