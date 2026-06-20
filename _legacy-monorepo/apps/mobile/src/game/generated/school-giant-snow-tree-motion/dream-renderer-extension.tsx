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

function P({
  c,
  h,
  s,
  w,
  x,
  y,
  opacity = 1,
  radius = 0,
}: {
  c: string;
  h: number;
  s: number;
  w: number;
  x: number;
  y: number;
  opacity?: number;
  radius?: number;
}) {
  return (
    <View
      style={{
        backgroundColor: c,
        borderRadius: radius * s,
        height: h * s,
        left: x * s,
        opacity,
        position: "absolute",
        top: y * s,
        width: w * s,
      }}
    />
  );
}

function Stroke({
  c,
  h,
  s,
  w,
  x,
  y,
  border = 3,
  opacity = 1,
}: {
  c: string;
  h: number;
  s: number;
  w: number;
  x: number;
  y: number;
  border?: number;
  opacity?: number;
}) {
  return <View style={{ borderColor: c, borderWidth: border * s, height: h * s, left: x * s, opacity, position: "absolute", top: y * s, width: w * s }} />;
}

function Label({ children, s, x, y, dark = false }: { children: ReactNode; s: number; x: number; y: number; dark?: boolean }) {
  return (
    <Text
      style={{
        color: dark ? "#1a2430" : "#f8fbff",
        fontSize: Math.max(10, 13 * s),
        fontWeight: "800",
        left: x * s,
        position: "absolute",
        textShadowColor: dark ? "#f8fbff" : "#101820",
        textShadowRadius: 2 * s,
        top: y * s,
      }}
    >
      {children}
    </Text>
  );
}

function progressSince(now: number, startedAt: number | undefined, duration: number) {
  if (startedAt === undefined) {
    return 0;
  }
  return Math.min(1, Math.max(0, (now - startedAt) / duration));
}

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function renderSchoolBuildings(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags } = context;
  const smoked = activeFlags.woman_smokes_into_gap !== undefined;
  const whiten = smoked ? 0.28 : 0;
  return (
    <SpriteBox context={context}>
      <P c={smoked ? "#7e8da0" : "#647181"} x={0} y={0} w={object.width} h={object.height} s={scale} />
      {Array.from({ length: 10 }).map((_, index) => {
        const x = index * 126 - 20;
        const top = index % 4 === 0 ? 0 : index % 3 === 0 ? 28 : 16;
        const height = object.height - top;
        const buildingColor = index % 2 === 0 ? "#536071" : "#5d6a7b";
        return (
          <View key={`school-building-${index}`}>
            <P c={buildingColor} x={x} y={top} w={116} h={height} s={scale} opacity={0.92} />
            <P c="#3e4a5a" x={x + 10} y={top + 16} w={96} h={8} s={scale} opacity={0.58} />
            {Array.from({ length: 6 }).map((_, row) => (
              <View key={`school-building-${index}-row-${row}`}>
                {Array.from({ length: 3 }).map((__, col) => (
                  <P
                    key={`school-window-${index}-${row}-${col}`}
                    c={smoked && index >= 6 ? "#eef6ff" : "#9aa8b8"}
                    x={x + 18 + col * 28}
                    y={top + 42 + row * 42}
                    w={16}
                    h={13}
                    s={scale}
                    opacity={smoked && index >= 6 ? 0.85 : 0.36}
                  />
                ))}
              </View>
            ))}
          </View>
        );
      })}
      <P c="#111923" x={800} y={12} w={62} h={object.height - 28} s={scale} />
      <P c={smoked ? "#f8fcff" : "#222e3c"} x={823} y={30} w={16} h={object.height - 64} s={scale} opacity={smoked ? 0.96 : 0.52} />
      <P c="#111923" x={962} y={4} w={70} h={object.height - 18} s={scale} />
      <P c="#ecf5ff" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={whiten} />
    </SpriteBox>
  );
}

function renderGiantWoman(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now } = context;
  const hiddenAt = activeFlags.hide_behind_wall;
  const smokeAt = activeFlags.woman_smokes_into_gap;
  const hiddenProgress = progressSince(now, hiddenAt, 5200);
  const smokeProgress = progressSince(now, smokeAt, 5200);
  const walking = smokeAt === undefined;
  const baseWalk = hiddenAt === undefined ? (Math.sin(now / 950) + 1) * 18 : 36 + smooth(hiddenProgress) * 188;
  const walkX = smokeAt === undefined ? baseWalk : 224;
  const step = Math.sin(now / 230);
  const bob = walking ? step * 4 : 0;
  const turn = smooth(smokeProgress * 1.65);
  const armLift = smooth(Math.max(0, smokeProgress - 0.08) / 0.42);
  const sleeveGlow = hiddenAt !== undefined || smokeAt !== undefined ? 0.94 : 0.62 + Math.sin(now / 420) * 0.12;
  const faceX = 300 - turn * 54;
  const pipeX = 456 - armLift * 142;
  const pipeY = 138 - armLift * 24;
  const smokeVisible = smokeProgress > 0.16;
  return (
    <SpriteBox context={context} pointerEvents="none">
      <View style={{ left: walkX * scale, position: "absolute", top: bob * scale }}>
        <P c="rgba(20, 27, 37, 0.28)" x={126} y={402} w={390} h={24} s={scale} opacity={0.8} />
        <P c="#2b313b" x={258} y={22} w={166} h={78} s={scale} radius={10} />
        <P c="#1e242d" x={236} y={58} w={210} h={70} s={scale} radius={8} />
        <P c="#e8d2b5" x={faceX} y={82} w={104} h={92} s={scale} radius={8} />
        <P c="#d4b899" x={faceX + 82} y={100} w={22} h={56} s={scale} opacity={0.5 + turn * 0.24} />
        <P c="#161c25" x={faceX + 24 - turn * 10} y={114} w={13} h={8} s={scale} />
        <P c="#161c25" x={faceX + 68 - turn * 18} y={114} w={13} h={8} s={scale} />
        <P c="#74494a" x={faceX + 39 - turn * 14} y={145} w={44} h={6} s={scale} />
        <P c="#c4a04b" x={210} y={166} w={236} h={250} s={scale} />
        <P c="#e2bf5d" x={248} y={166} w={72} h={250} s={scale} opacity={0.72} />
        <P c="#9d7e3c" x={350} y={166} w={54} h={250} s={scale} opacity={0.72} />
        {Array.from({ length: 12 }).map((_, index) => (
          <P key={`giant-fold-${index}`} c={index % 2 === 0 ? "#efd17a" : "#876b32"} x={228 + index * 17} y={184} w={5} h={224} s={scale} opacity={0.45} />
        ))}
        <View style={{ left: 162 * scale, position: "absolute", top: 204 * scale, transform: [{ rotate: `${-4 - step * 2}deg` }] }}>
          <P c="#68c989" x={0} y={0} w={92} h={210} s={scale} opacity={sleeveGlow} />
          <P c="#83efaa" x={20} y={16} w={38} h={180} s={scale} opacity={0.52 + sleeveGlow * 0.28} />
        </View>
        <View style={{ left: pipeX * scale, position: "absolute", top: pipeY * scale, transform: [{ rotate: `${6 - armLift * 26}deg` }] }}>
          <P c="#68d98f" x={-72} y={24} w={94} h={52} s={scale} opacity={sleeveGlow} />
          <P c="#d7c6ac" x={0} y={34} w={54} h={18} s={scale} radius={5} />
          <P c="#59483f" x={44} y={37} w={156} h={12} s={scale} />
          <P c="#332b28" x={186} y={22} w={34} h={42} s={scale} radius={5} />
        </View>
        <P c="#65502a" x={250 + Math.max(0, step) * 6} y={406} w={42} h={28} s={scale} />
        <P c="#65502a" x={352 + Math.max(0, -step) * 6} y={406} w={42} h={28} s={scale} />
        {smokeVisible ? (
          <>
            {Array.from({ length: 9 }).map((_, index) => {
              const drift = smooth(Math.max(0, smokeProgress - index * 0.035));
              return (
                <P
                  key={`pipe-smoke-${index}`}
                  c={index % 2 === 0 ? "#f8fcff" : "#dce8f5"}
                  x={392 + drift * (162 + index * 9)}
                  y={116 + index * 15 - drift * 20}
                  w={60 + index * 8}
                  h={24 + (index % 3) * 10}
                  s={scale}
                  opacity={Math.max(0, 0.66 - index * 0.04)}
                  radius={12}
                />
              );
            })}
            <P c="#f8fcff" x={548} y={80} w={38 + smokeProgress * 76} h={294} s={scale} opacity={0.12 + smokeProgress * 0.32} />
          </>
        ) : null}
      </View>
    </SpriteBox>
  );
}

function renderPanicCrowd(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  return (
    <SpriteBox context={context}>
      {Array.from({ length: 12 }).map((_, index) => {
        const dir = index % 2 === 0 ? -1 : 1;
        const run = ((now / 18 + index * 23) % 64) * dir;
        const x = 28 + index * 38 + run;
        const y = 8 + (index % 3) * 12 + Math.sin(now / 120 + index) * 3;
        const coat = index % 3 === 0 ? "#263445" : index % 3 === 1 ? "#39475b" : "#182331";
        return (
          <View key={`panic-person-${index}`}>
            <P c="#111923" x={x + 8} y={y} w={15} h={15} s={scale} radius={7} />
            <P c={coat} x={x + 5} y={y + 16} w={21} h={28} s={scale} />
            <P c="#111923" x={x - 4} y={y + 42} w={19} h={5} s={scale} />
            <P c="#111923" x={x + 18} y={y + 42} w={19} h={5} s={scale} />
          </View>
        );
      })}
      <Label s={scale} x={object.width * 0.34} y={0}>跑散</Label>
    </SpriteBox>
  );
}

function renderBuildingCover(context: DreamObjectRenderContext, right: boolean) {
  const { object, scale, activeFlags } = context;
  const smoked = activeFlags.woman_smokes_into_gap !== undefined;
  return (
    <SpriteBox context={context}>
      <P c="#101720" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={right ? 0.94 : 0.88} />
      <P c="#293443" x={right ? 0 : object.width - 42} y={0} w={42} h={object.height} s={scale} opacity={0.9} />
      {Array.from({ length: 7 }).map((_, index) => (
        <P key={`cover-window-${index}`} c={smoked ? "#dbeafe" : "#5d6b7e"} x={right ? 22 : object.width - 92} y={32 + index * 42} w={42} h={12} s={scale} opacity={smoked ? 0.38 : 0.18} />
      ))}
    </SpriteBox>
  );
}

function renderViewingGap(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now } = context;
  const smoked = activeFlags.woman_smokes_into_gap !== undefined;
  const pulse = smoked ? 0.8 + Math.sin(now / 260) * 0.16 : 0.24;
  return (
    <SpriteBox context={context}>
      <P c="#0b1119" x={0} y={0} w={object.width} h={object.height} s={scale} />
      <P c={smoked ? "#f8fcff" : "#263241"} x={object.width * 0.41} y={0} w={object.width * 0.18} h={object.height} s={scale} opacity={pulse} />
      <P c={smoked ? "#e5f1ff" : "#3e4d60"} x={object.width * 0.25} y={40} w={object.width * 0.1} h={object.height - 80} s={scale} opacity={smoked ? 0.52 : 0.18} />
      <P c={smoked ? "#e5f1ff" : "#3e4d60"} x={object.width * 0.66} y={40} w={object.width * 0.1} h={object.height - 80} s={scale} opacity={smoked ? 0.52 : 0.18} />
      <Label s={scale} x={22} y={object.height - 38}>{smoked ? "雪光" : "楼缝"}</Label>
    </SpriteBox>
  );
}

function renderSmokeIntoGap(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      <P c="#f8fcff" x={240 - p * 120} y={40} w={110 + p * 220} h={310} s={scale} opacity={0.12 + p * 0.34} radius={8} />
      {Array.from({ length: 18 }).map((_, index) => {
        const stagger = smooth(Math.max(0, progress - index * 0.025) / 0.78);
        return (
          <P
            key={`gap-smoke-${index}`}
            c={index % 2 === 0 ? "#f8fcff" : "#cfdae8"}
            x={effect.width * 0.08 + stagger * (effect.width * 0.64) - index * 10}
            y={42 + (index % 7) * 40 - stagger * 20}
            w={78 + (index % 5) * 24}
            h={22 + (index % 4) * 12}
            s={scale}
            opacity={Math.max(0, 0.76 - index * 0.028)}
            radius={12}
          />
        );
      })}
      <P c="#eef7ff" x={effect.width * 0.56} y={0} w={effect.width * 0.22} h={effect.height} s={scale} opacity={p * 0.5} />
      <Label s={scale} x={effect.width * 0.47} y={effect.height * 0.78}>烟把楼缝变成雪</Label>
    </EffectBox>
  );
}

function renderLoungeDoor(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags } = context;
  const cracks = (activeFlags.undo_first_tree ? 1 : 0) + (activeFlags.undo_second_tree ? 1 : 0);
  const cold = activeFlags.undo_second_tree !== undefined;
  return (
    <SpriteBox context={context}>
      <P c="#76695f" x={0} y={0} w={object.width} h={object.height} s={scale} />
      <P c="#c9b9a8" x={26} y={24} w={object.width - 52} h={object.height - 34} s={scale} />
      <P c="#edf7ff" x={92} y={48} w={object.width - 164} h={object.height - 72} s={scale} opacity={cold ? 0.98 : 0.84} />
      <P c="#d9eaff" x={122} y={object.height * 0.64} w={object.width - 224} h={object.height * 0.18} s={scale} opacity={0.72} />
      {Array.from({ length: 34 }).map((_, index) => (
        <P key={`door-snow-dot-${index}`} c="#ffffff" x={110 + ((index * 47) % 560)} y={58 + ((index * 31) % 250)} w={6 + (index % 3) * 4} h={4 + (index % 2) * 4} s={scale} opacity={0.62} />
      ))}
      {Array.from({ length: cracks * 7 }).map((_, index) => (
        <P key={`door-crack-${index}`} c="#7189a6" x={46 + index * 42} y={44 + (index % 7) * 42} w={68} h={5} s={scale} opacity={0.8} />
      ))}
      {cold ? <P c="#f8fcff" x={64} y={0} w={object.width - 128} h={object.height} s={scale} opacity={0.18} /> : null}
    </SpriteBox>
  );
}

function renderSnowSapling(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now } = context;
  const firstFall = progressSince(now, activeFlags.tree_falls_first, 900);
  const firstUndo = progressSince(now, activeFlags.undo_first_tree, 900);
  const secondFall = progressSince(now, activeFlags.tree_falls_second, 900);
  const secondUndo = progressSince(now, activeFlags.undo_second_tree, 900);
  const fallAmount = Math.max(0, smooth(firstFall) * (1 - smooth(firstUndo)), smooth(secondFall) * (1 - smooth(secondUndo)));
  const angle = fallAmount * 68 - Math.max(firstUndo, secondUndo) * 6;
  const snowPulse = activeFlags.undo_second_tree !== undefined ? 0.9 : 0.58 + Math.sin(now / 700) * 0.08;
  return (
    <SpriteBox context={context}>
      <P c="#dcecff" x={0} y={object.height - 28} w={object.width} h={24} s={scale} opacity={0.76} radius={8} />
      <View style={{ left: object.width * 0.48 * scale, position: "absolute", top: object.height * 0.22 * scale, transform: [{ rotate: `${angle}deg` }] }}>
        <P c="#667d63" x={0} y={18} w={12} h={94} s={scale} />
        {Array.from({ length: 9 }).map((_, index) => (
          <P key={`sapling-snow-${index}`} c="#f8fcff" x={-40 + (index % 3) * 30} y={index * 11} w={42 - (index % 3) * 4} h={18} s={scale} opacity={snowPulse} radius={6} />
        ))}
        {Array.from({ length: 6 }).map((_, index) => (
          <P key={`sapling-branch-${index}`} c="#789272" x={index % 2 === 0 ? -28 : 8} y={28 + index * 12} w={36} h={5} s={scale} opacity={0.8} />
        ))}
      </View>
      <Label s={scale} x={0} y={4} dark>{fallAmount > 0.55 ? "倒下" : "树苗"}</Label>
    </SpriteBox>
  );
}

function renderSnowCompactor(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now } = context;
  const active = (activeFlags.tree_falls_first !== undefined && activeFlags.undo_first_tree === undefined) || activeFlags.tree_falls_second !== undefined;
  const dx = active ? Math.sin(now / 42) * 5 : Math.sin(now / 900) * 2;
  return (
    <SpriteBox context={context}>
      <View style={{ left: dx * scale, position: "absolute", top: 0 }}>
        <P c="#526b7c" x={10} y={30} w={object.width * 0.68} h={object.height * 0.44} s={scale} />
        <P c="#7e95a6" x={object.width * 0.62} y={14} w={object.width * 0.26} h={object.height * 0.5} s={scale} />
        <P c="#a8bac8" x={object.width * 0.72} y={-10} w={13} h={34} s={scale} />
        <P c="#374859" x={object.width * 0.88} y={38} w={46} h={8} s={scale} />
        {Array.from({ length: 5 }).map((_, index) => (
          <P key={`compactor-wheel-${index}`} c="#293746" x={26 + index * 30} y={object.height * 0.74} w={19} h={15} s={scale} radius={5} />
        ))}
      </View>
    </SpriteBox>
  );
}

function renderUndoConsole(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now } = context;
  const enabled = activeFlags.tree_falls_first !== undefined || activeFlags.tree_falls_second !== undefined;
  const pulse = enabled ? 0.74 + Math.sin(now / 240) * 0.16 : 0.38;
  return (
    <SpriteBox context={context}>
      <P c="#ddeeff" x={0} y={0} w={object.width} h={86} s={scale} opacity={0.85} />
      <P c="#506985" x={10} y={10} w={object.width - 20} h={66} s={scale} opacity={pulse} />
      <P c="#f8fcff" x={34} y={24} w={object.width - 68} h={10} s={scale} opacity={pulse} />
      <P c="#b7c8ff" x={34} y={48} w={object.width - 96} h={8} s={scale} opacity={pulse * 0.9} />
      <Label s={scale} x={42} y={24} dark>撤回</Label>
    </SpriteBox>
  );
}

function renderColdThreshold(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  return (
    <SpriteBox context={context}>
      <P c="#f8fcff" x={36} y={0} w={object.width * 0.52} h={object.height} s={scale} opacity={0.18 + Math.sin(now / 350) * 0.05} />
      {Array.from({ length: 10 }).map((_, index) => (
        <P key={`threshold-wind-${index}`} c="#ffffff" x={(index * 29 + (now / 42) % 80) % object.width} y={20 + index * 23} w={4 + (index % 3) * 6} h={30 + (index % 3) * 16} s={scale} opacity={0.48} />
      ))}
      <Label s={scale} x={20} y={object.height - 42}>冷空气</Label>
    </SpriteBox>
  );
}

function renderTreeShockwave(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      {Array.from({ length: 9 }).map((_, index) => {
        const spread = p * (60 + index * 20);
        return <P key={`shock-${index}`} c={index % 2 === 0 ? "#f8fcff" : "#b6c7dc"} x={40 + spread * 0.45} y={46 + index * 15} w={effect.width - spread} h={6} s={scale} opacity={Math.max(0, 0.76 - p * 0.4 - index * 0.03)} />;
      })}
      <P c="#f8fcff" x={effect.width * 0.56} y={0} w={effect.width * 0.18} h={effect.height} s={scale} opacity={p * 0.18} />
      <Label s={scale} x={effect.width * 0.3} y={effect.height * 0.72}>雪面震过去</Label>
    </EffectBox>
  );
}

function renderRewindTree(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      <P c="#ffffff" x={0} y={effect.height * 0.42} w={effect.width} h={18} s={scale} opacity={0.18} />
      {Array.from({ length: 12 }).map((_, index) => (
        <P key={`rewind-${index}`} c={index % 2 === 0 ? "#ffffff" : "#a9bdd8"} x={effect.width * (0.82 - p * 0.72) - index * 18} y={42 + (index % 5) * 34} w={56 + (index % 4) * 10} h={14} s={scale} opacity={Math.max(0, 0.66 - index * 0.025)} />
      ))}
      <Label s={scale} x={effect.width * 0.34} y={effect.height * 0.26}>撤回恢复</Label>
    </EffectBox>
  );
}

function renderColdThresholdEffect(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      <P c="#f8fcff" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={p * 0.22} />
      {Array.from({ length: 18 }).map((_, index) => (
        <P key={`cold-gust-${index}`} c="#ffffff" x={(index * 53 + p * 360) % effect.width} y={20 + ((index * 37) % 420)} w={4 + (index % 4) * 8} h={34 + (index % 5) * 18} s={scale} opacity={0.62} />
      ))}
    </EffectBox>
  );
}

function renderRealSnowBackdrop(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  return (
    <SpriteBox context={context}>
      <P c="#ecf6ff" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.28} />
      {Array.from({ length: 18 }).map((_, index) => (
        <View key={`white-tree-${index}`} style={{ left: (60 + index * 56) * scale, position: "absolute", top: (92 + (index % 5) * 20) * scale }}>
          <P c="#ffffff" x={0} y={52} w={8} h={158} s={scale} opacity={0.72} />
          <P c="#ffffff" x={-24} y={36} w={58} h={10} s={scale} opacity={0.55} />
          <P c="#ffffff" x={-38} y={70} w={78} h={10} s={scale} opacity={0.5} />
          <P c="#ffffff" x={-28} y={108} w={66} h={8} s={scale} opacity={0.44} />
        </View>
      ))}
      {Array.from({ length: 28 }).map((_, index) => (
        <P key={`real-snow-dot-${index}`} c="#ffffff" x={(index * 41 + (now / 80) % 40) % object.width} y={24 + ((index * 57) % 300)} w={3 + (index % 3) * 4} h={3 + (index % 2) * 5} s={scale} opacity={0.54} />
      ))}
    </SpriteBox>
  );
}

function renderKneelingSelf(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  const shiver = Math.sin(now / 110) * 2;
  return (
    <SpriteBox context={context}>
      <View style={{ left: 0, position: "absolute", top: shiver * scale }}>
        <P c="#45566c" x={74} y={28} w={132} h={36} s={scale} />
        <P c="#334258" x={28} y={74} w={96} h={32} s={scale} />
        <P c="#334258" x={148} y={76} w={104} h={32} s={scale} />
        <P c="#dfefff" x={0} y={102} w={object.width} h={28} s={scale} opacity={0.62} />
        <P c="#263445" x={196} y={42} w={34} h={26} s={scale} radius={10} />
      </View>
      <Label s={scale} x={82} y={2}>跪下</Label>
    </SpriteBox>
  );
}

function renderKneeMarks(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  return (
    <SpriteBox context={context}>
      <P c="#7892ae" x={24} y={22} w={110} h={22} s={scale} opacity={0.72} radius={10} />
      <P c="#7892ae" x={184} y={24} w={112} h={22} s={scale} opacity={0.72} radius={10} />
      <P c="#f8fcff" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.2} />
    </SpriteBox>
  );
}

function renderWhiteTreeGap(context: DreamObjectRenderContext) {
  const { object, scale, now } = context;
  const pulse = 0.62 + Math.sin(now / 460) * 0.18;
  return (
    <SpriteBox context={context}>
      <P c="#364357" x={object.width * 0.26} y={0} w={object.width * 0.48} h={object.height} s={scale} opacity={0.4} />
      <P c="#ffffff" x={object.width * 0.48} y={object.height * 0.18} w={object.width * 0.08} h={object.height * 0.74} s={scale} opacity={pulse} />
      {Array.from({ length: 13 }).map((_, index) => (
        <P key={`white-tree-branch-${index}`} c="#ffffff" x={object.width * (0.18 + (index % 5) * 0.1)} y={object.height * (0.14 + index * 0.055)} w={object.width * (0.2 + (index % 3) * 0.04)} h={7 + (index % 2) * 4} s={scale} opacity={pulse * (0.7 + (index % 3) * 0.08)} />
      ))}
      <Label s={scale} x={32} y={object.height - 38}>白树楼缝</Label>
    </SpriteBox>
  );
}

function renderRealSnowEntry(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      <P c="#ffffff" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={Math.max(0.08, 0.34 - p * 0.18)} />
      {Array.from({ length: 20 }).map((_, index) => (
        <P key={`entry-snow-${index}`} c="#ffffff" x={(index * 63 + p * 250) % effect.width} y={10 + ((index * 43) % 450)} w={4 + (index % 3) * 5} h={28 + (index % 4) * 16} s={scale} opacity={0.52} />
      ))}
      <Label s={scale} x={effect.width * 0.34} y={effect.height * 0.74}>冷空气没有撤回</Label>
    </EffectBox>
  );
}

function renderWhiteTreeLoop(context: DreamEffectRenderContext) {
  const { effect, scale, progress } = context;
  const p = smooth(progress);
  return (
    <EffectBox context={context}>
      <P c="#ffffff" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={p * 0.36} />
      <P c="#7ee4a4" x={effect.width * 0.58 - p * 160} y={70} w={150 + p * 280} h={330} s={scale} opacity={0.18 + p * 0.2} />
      {Array.from({ length: 14 }).map((_, index) => (
        <P key={`loop-branch-${index}`} c={index % 2 === 0 ? "#ffffff" : "#9ff0c4"} x={effect.width * 0.62 - p * (220 + index * 12)} y={70 + index * 24} w={98 + index * 12} h={6} s={scale} opacity={0.72} />
      ))}
    </EffectBox>
  );
}

export const schoolGiantSnowTreeMotionRendererExtension: DreamRendererExtension = {
  id: "school-giant-snow-tree-motion-extension-v1",
  gameId: "school-giant-snow-tree-motion-v2",
  needsContinuousClock: true,
  objectSprites: {
    school_back_buildings: renderSchoolBuildings,
    giant_woman_motion: renderGiantWoman,
    panic_crowd_motion: renderPanicCrowd,
    left_building_cover: (context) => renderBuildingCover(context, false),
    right_building_cover: (context) => renderBuildingCover(context, true),
    viewing_gap_motion: renderViewingGap,
    lounge_snow_door: renderLoungeDoor,
    snow_sapling_motion: renderSnowSapling,
    snow_compactor_motion: renderSnowCompactor,
    undo_console_motion: renderUndoConsole,
    cold_threshold_motion: renderColdThreshold,
    real_snow_backdrop: renderRealSnowBackdrop,
    kneeling_self_motion: renderKneelingSelf,
    knee_marks_motion: renderKneeMarks,
    white_tree_gap_motion: renderWhiteTreeGap,
  },
  effectTypes: {
    smoke_into_school_gap: renderSmokeIntoGap,
    tree_shockwave_motion: renderTreeShockwave,
    rewind_tree_motion: renderRewindTree,
    cold_threshold_motion: renderColdThresholdEffect,
    real_snow_entry_motion: renderRealSnowEntry,
    white_tree_loop_motion: renderWhiteTreeLoop,
  },
  getActionLabel: (object) => {
    if (object.sprite === "left_building_cover") {
      return "躲到楼后";
    }
    if (object.sprite === "viewing_gap_motion") {
      return "窥视楼缝";
    }
    if (object.sprite === "snow_compactor_motion") {
      return "推动机器";
    }
    if (object.sprite === "undo_console_motion") {
      return "撤回";
    }
    if (object.sprite === "cold_threshold_motion") {
      return "走出门";
    }
    if (object.sprite === "white_tree_gap_motion") {
      return "触碰白树";
    }
    return undefined;
  },
};
