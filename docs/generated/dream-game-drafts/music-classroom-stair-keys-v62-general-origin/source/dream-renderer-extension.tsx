import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function flagsOf(context: DreamObjectRenderContext | DreamEffectRenderContext): Record<string, number> {
  return ((context as unknown as { activeFlags?: Record<string, number> }).activeFlags ?? {}) as Record<string, number>;
}

function flagAge(context: DreamObjectRenderContext | DreamEffectRenderContext, flag: string): number {
  const startedAt = flagsOf(context)[flag];
  if (typeof startedAt !== "number") return 0;
  return Math.max(0, context.now - startedAt);
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function MusicRoomKeyStairSystem({ context }: { context: DreamObjectRenderContext }) {
  const { object, scale, level } = context;
  const W = object.width;
  const H = object.height;

  const touchProgress = clamp01(flagAge(context, "piano_touched") / 4200);
  const climbedProgress = clamp01(flagAge(context, "key_stair_climbed") / 5000);
  const t = context.now / 1000;

  const wallH = H * 0.66;
  const floorY = wallH;
  const pianoW = W * 0.31;
  const pianoH = H * 0.36;
  const pianoX = W * 0.17;
  const pianoY = floorY - pianoH;
  const keyboardY = pianoY + pianoH * 0.58;
  const keyRootX = pianoX + pianoW * 0.14;
  const keyRootW = pianoW * 0.72;

  const boardX = W * 0.54;
  const boardY = H * 0.18;
  const boardW = W * 0.34;
  const boardH = H * 0.24;

  const windowX = W * 0.67;
  const windowY = H * 0.08;
  const windowW = W * 0.2;
  const windowH = H * 0.36;

  const yardBaseY = windowH * 0.82;
  const yardRise = windowH * 0.42 * climbedProgress;

  const walkableZones = level?.walkableZones ?? [];

  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: W * scale, height: H * scale, backgroundColor: "#0f1220" }} />

      <View style={{ position: "absolute", left: 0, top: 0, width: W * scale, height: wallH * scale, backgroundColor: "#1e2a3a" }} />
      {Array.from({ length: 14 }).map((_, i) => (
        <View
          key={`wall-${i}`}
          style={{
            position: "absolute",
            left: (i * (W / 14)) * scale,
            top: 0,
            width: (W / 14 - 1) * scale,
            height: wallH * scale,
            backgroundColor: i % 2 === 0 ? "#202f42" : "#1b2736"
          }}
        />
      ))}

      <View style={{ position: "absolute", left: 0, top: floorY * scale, width: W * scale, height: (H - floorY) * scale, backgroundColor: "#3b2f27" }} />
      {Array.from({ length: 16 }).map((_, i) => (
        <View
          key={`tile-v-${i}`}
          style={{
            position: "absolute",
            left: (i * (W / 16)) * scale,
            top: floorY * scale,
            width: 1 * scale,
            height: (H - floorY) * scale,
            backgroundColor: "#2b221d"
          }}
        />
      ))}

      <View style={{ position: "absolute", left: boardX * scale, top: boardY * scale, width: boardW * scale, height: boardH * scale, backgroundColor: "#223b2a", borderWidth: 2 * scale, borderColor: "#7d5d3a" }} />
      <View style={{ position: "absolute", left: (boardX + boardW * 0.06) * scale, top: (boardY + boardH + 3) * scale, width: boardW * 0.88 * scale, height: 4 * scale, backgroundColor: "#6f6a5c" }} />

      {Array.from({ length: 5 }).map((_, i) => {
        const spread = (i / 4);
        const lineProg = clamp01((touchProgress - spread * 0.14) / 0.8);
        const y = boardY + boardH * (0.22 + i * 0.12) - boardH * 0.03 * lineProg;
        return <View key={`staff-${i}`} style={{ position: "absolute", left: (boardX + boardW * 0.1) * scale, top: y * scale, width: boardW * (0.2 + 0.68 * lineProg) * scale, height: 1.5 * scale, backgroundColor: "#d7dac9" }} />;
      })}
      {Array.from({ length: 10 }).map((_, i) => {
        const startX = boardX + boardW * (0.12 + (i % 4) * 0.12);
        const startY = boardY + boardH * (0.2 + ((i * 7) % 5) * 0.11);
        const noteProg = clamp01((touchProgress - i * 0.06) / 0.8);
        const x = startX + boardW * 0.56 * noteProg;
        const y = startY - boardH * 0.16 * noteProg;
        return (
          <View key={`note-${i}`} style={{ position: "absolute", left: x * scale, top: y * scale, width: 5 * scale, height: 5 * scale, backgroundColor: "#f2f3dd", borderRadius: 2 * scale }} />
        );
      })}

      <View style={{ position: "absolute", left: windowX * scale, top: windowY * scale, width: windowW * scale, height: windowH * scale, overflow: "hidden", backgroundColor: "#0a0d16", borderWidth: 3 * scale, borderColor: "#49586b" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: windowW * scale, height: windowH * scale, backgroundColor: "#080b12" }} />
        <View style={{ position: "absolute", left: (windowW * 0.08) * scale, top: (yardBaseY - yardRise) * scale, width: windowW * 0.84 * scale, height: windowH * 0.32 * scale, backgroundColor: "#2c3442" }} />
        <View style={{ position: "absolute", left: (windowW * 0.08) * scale, top: (yardBaseY - yardRise - 2) * scale, width: windowW * 0.84 * scale, height: 2 * scale, backgroundColor: "#7a8598" }} />
        <View style={{ position: "absolute", left: (windowW * 0.24) * scale, top: (windowH * 0.52 - yardRise * 0.2) * scale, width: windowW * 0.04 * scale, height: windowH * 0.24 * scale, backgroundColor: "#4a5568" }} />
        <View style={{ position: "absolute", left: (windowW * 0.68) * scale, top: (windowH * 0.5 - yardRise * 0.2) * scale, width: windowW * 0.04 * scale, height: windowH * 0.26 * scale, backgroundColor: "#4a5568" }} />
      </View>
      <View style={{ position: "absolute", left: (windowX + windowW * 0.47) * scale, top: windowY * scale, width: 2 * scale, height: windowH * scale, backgroundColor: "#56647a" }} />

      <View style={{ position: "absolute", left: pianoX * scale, top: pianoY * scale, width: pianoW * scale, height: pianoH * scale, backgroundColor: "#3c2d21" }} />
      <View style={{ position: "absolute", left: (pianoX + pianoW * 0.04) * scale, top: (pianoY + pianoH * 0.08) * scale, width: pianoW * 0.92 * scale, height: pianoH * 0.18 * scale, backgroundColor: "#4e3a2a" }} />
      <View style={{ position: "absolute", left: (pianoX + pianoW * 0.1) * scale, top: keyboardY * scale, width: keyRootW * scale, height: 12 * scale, backgroundColor: "#ddd8c7" }} />
      <View style={{ position: "absolute", left: keyRootX * scale, top: (keyboardY + 11) * scale, width: keyRootW * scale, height: 2 * scale, backgroundColor: "#111" }} />

      {Array.from({ length: 14 }).map((_, i) => {
        const baseW = keyRootW / 14;
        const x = keyRootX + i * baseW;
        const pulse = 0.5 + 0.5 * Math.sin(t * 6 - i * 0.8);
        const dip = pulse > 0.88 ? 2.4 : 0;
        return (
          <View
            key={`key-base-${i}`}
            style={{
              position: "absolute",
              left: x * scale,
              top: (keyboardY + dip) * scale,
              width: (baseW - 1) * scale,
              height: 11 * scale,
              backgroundColor: pulse > 0.88 ? "#c4bead" : "#ece8d8"
            }}
          />
        );
      })}

      {walkableZones.map((z, i) => {
        const localX = z.x - object.x;
        const localY = z.y - object.y;
        const zoneHeight = z.height ?? 10;
        const zoneTop = localY;
        const grow = touchProgress;
        const seamX = keyRootX;
        const seamY = keyboardY + 10;
        const shownX = seamX + (localX - seamX) * grow;
        const shownY = seamY + (zoneTop - seamY) * grow;
        const shownW = Math.max(2, z.width * grow);

        return (
          <View key={`zone-${i}`}>
            <View style={{ position: "absolute", left: shownX * scale, top: shownY * scale, width: shownW * scale, height: Math.max(2, zoneHeight * 0.42) * scale, backgroundColor: "#f2efdf" }} />
            <View style={{ position: "absolute", left: shownX * scale, top: (shownY + Math.max(2, zoneHeight * 0.42)) * scale, width: shownW * scale, height: Math.max(2, zoneHeight * 0.58) * scale, backgroundColor: "#b9b3a2" }} />
            <View style={{ position: "absolute", left: shownX * scale, top: shownY * scale, width: 1 * scale, height: zoneHeight * scale, backgroundColor: "#201d1a" }} />
          </View>
        );
      })}

      <View style={{ position: "absolute", left: keyRootX * scale, top: (keyboardY + 9) * scale, width: 2 * scale, height: 7 * scale, backgroundColor: "#efeada" }} />
      <View style={{ position: "absolute", left: (keyRootX + 2) * scale, top: (keyboardY + 10) * scale, width: 4 * scale, height: 2 * scale, backgroundColor: "#4a4036" }} />

      <View style={{ position: "absolute", left: (W * 0.03) * scale, top: (floorY + 2 + climbedProgress * 5) * scale, width: W * 0.44 * scale, height: (H - floorY - 4) * scale, backgroundColor: "rgba(18,12,9,0.35)" }} />

      <View style={{ position: "absolute", left: (W * 0.42) * scale, top: (floorY - H * 0.18) * scale, width: W * 0.09 * scale, height: H * 0.18 * scale }}>
        {[0, 1, 2, 3].map((r) => (
          <View key={`chair-${r}`} style={{ position: "absolute", left: (r % 2) * W * 0.028 * scale, top: r * H * 0.036 * scale, width: W * 0.05 * scale, height: H * 0.07 * scale, backgroundColor: "#5b4637", opacity: 0.9 }} />
        ))}
      </View>

      <View style={{ position: "absolute", left: 0, top: (H * 0.93) * scale, width: W * scale, height: (H * 0.07) * scale, backgroundColor: "rgba(0,0,0,0.28)" }} />
    </SpriteBox>
  );
}

function HotspotSprite({ context }: { context: DreamObjectRenderContext }) {
  return (
    <SpriteBox context={context}>
      <View />
    </SpriteBox>
  );
}

function StackedChairsReference({ context }: { context: DreamObjectRenderContext }) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ position: "absolute", left: (i * W * 0.18) * scale, top: (i * H * 0.08) * scale, width: W * 0.62 * scale, height: H * 0.26 * scale, backgroundColor: "#5d4738", opacity: 0.35 }} />
      ))}
    </SpriteBox>
  );
}

function BasicEffect({ context, color }: { context: DreamEffectRenderContext; color: string }) {
  const { effect, scale } = context;
  return (
    <EffectBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: effect.width * scale, height: effect.height * scale, borderWidth: 1 * scale, borderColor: color, backgroundColor: "transparent", opacity: 0.35 }} />
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "music-classroom-stair-keys-v62-general-origin-extension-v1",
  gameId: "music-classroom-stair-keys-v62-general-origin-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("piano") || object.sprite === "piano_touch_hotspot") return "触摸钢琴";
    if (object.id.includes("climb") || object.sprite === "key_stair_climb_hotspot") return "沿琴键攀爬";
    if (object.id.includes("blackboard") || object.sprite === "blackboard_observe_hotspot") return "观察黑板";
    return undefined;
  },
  objectSprites: {
    music_room_key_stair_system: (context) => <MusicRoomKeyStairSystem context={context} />,
    piano_touch_hotspot: (context) => <HotspotSprite context={context} />,
    key_stair_climb_hotspot: (context) => <HotspotSprite context={context} />,
    blackboard_observe_hotspot: (context) => <HotspotSprite context={context} />,
    stacked_chairs_reference: (context) => <StackedChairsReference context={context} />
  },
  effectTypes: {
    pulse: (context) => <BasicEffect context={context} color="#d9e2ff" />,
    ripple: (context) => <BasicEffect context={context} color="#b4d8ff" />,
    spark: (context) => <BasicEffect context={context} color="#fff3b0" />,
    mist: (context) => <BasicEffect context={context} color="#c4c8d2" />
  }
};
