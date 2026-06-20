import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function O({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function E({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function P({ c, h, s, w, x, y, opacity = 1 }: { c: string; h: number; s: number; w: number; x: number; y: number; opacity?: number }) {
  return <View style={{ backgroundColor: c, height: h * s, left: x * s, opacity, position: "absolute", top: y * s, width: w * s }} />;
}

function Label({ children, s, x, y }: { children: ReactNode; s: number; x: number; y: number }) {
  return <Text style={{ color: "#f7fbff", fontSize: Math.max(10, 15 * s), fontWeight: "700", left: x * s, position: "absolute", textShadowColor: "#101820", textShadowRadius: 2 * s, top: y * s }}>{children}</Text>;
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "school-snow-giant-director-extension-v1",
  gameId: "school-snow-giant-director-v2",
  needsContinuousClock: true,
  getActionLabel: (object) => {
    if (object.id.includes("hide")) return "躲到楼后";
    if (object.id.includes("gap")) return "窥视楼缝";
    if (object.id.includes("compactor")) return "推动机器";
    if (object.id.includes("undo")) return "撤回";
    if (object.id.includes("white_tree")) return "触碰白树";
    return "互动";
  },
  objectSprites: {
    schoolyard_buildings: (context) => {
      const { object, scale, activeFlags } = context;
      const smoked = activeFlags.woman_turns_and_smokes !== undefined;
      return (
        <O context={context}>
          <P c="#657183" x={0} y={0} w={object.width} h={object.height} s={scale} />
          {Array.from({ length: 9 }).map((_, i) => {
            const x = i * (object.width / 9);
            const bw = object.width / 9 - 8;
            const top = i % 3 === 0 ? 6 : 24;
            return (
              <View key={`building-${i}`}>
                <P c={i % 2 ? "#566274" : "#5d697a"} x={x} y={top} w={bw} h={object.height - top} s={scale} />
                {Array.from({ length: 6 }).map((__, r) => (
                  <P key={`win-${i}-${r}`} c={smoked && i >= 6 ? "#eef7ff" : "#99a6b9"} x={x + 14} y={top + 38 + r * 42} w={bw - 28} h={12} s={scale} opacity={smoked && i >= 6 ? 0.9 : 0.42} />
                ))}
              </View>
            );
          })}
          <P c="#111720" x={object.width * 0.68} y={22} w={58} h={object.height - 34} s={scale} />
          <P c={smoked ? "#f6fbff" : "#252f3c"} x={object.width * 0.695} y={38} w={18} h={object.height - 70} s={scale} />
          <Label s={scale} x={object.width * 0.69} y={object.height - 42}>楼缝</Label>
        </O>
      );
    },

    approaching_woman: (context) => {
      const { object, scale, activeFlags, now } = context;
      const hidden = activeFlags.hide_behind_wall !== undefined;
      const turned = activeFlags.woman_turns_and_smokes !== undefined;
      const t = now ? (now % 8000) / 8000 : 0;
      const walk = turned ? 70 : hidden ? 38 + Math.sin(t * Math.PI * 2) * 18 : Math.sin(t * Math.PI * 2) * 12;
      const bob = now ? Math.sin(now / 360) * 3 : 0;
      const headX = turned ? 166 : 218;
      return (
        <O context={context}>
          <View style={{ left: walk * scale, position: "absolute", top: bob * scale }}>
            <P c="#c0a054" x={150} y={160} w={230} h={292} s={scale} />
            <P c="#a88945" x={195} y={160} w={74} h={292} s={scale} opacity={0.78} />
            <P c="#71c68d" x={92} y={206} w={96} h={246} s={scale} opacity={0.9} />
            <P c="#70d79b" x={330} y={190} w={105} h={264} s={scale} opacity={hidden || turned ? 0.98 : 0.72} />
            {Array.from({ length: 12 }).map((_, i) => (
              <P key={`fold-${i}`} c={i % 2 ? "#d0b05f" : "#8d7739"} x={168 + i * 15} y={180} w={5} h={248} s={scale} opacity={0.7} />
            ))}
            <P c="#272c34" x={headX - 10} y={42} w={132} h={72} s={scale} />
            <P c="#e7d7bd" x={headX} y={82} w={108} h={92} s={scale} />
            <P c="#20252d" x={headX + (turned ? 22 : 28)} y={112} w={14} h={8} s={scale} />
            <P c="#20252d" x={headX + (turned ? 66 : 72)} y={112} w={14} h={8} s={scale} />
            <P c="#744a44" x={headX + (turned ? 38 : 42)} y={142} w={38} h={6} s={scale} />
            <Label s={scale} x={headX + 8} y={64}>头</Label>
            <View style={{ left: (turned ? 282 : 330) * scale, position: "absolute", top: (turned ? 120 : 132) * scale, transform: [{ rotate: turned ? "-12deg" : "4deg" }] }}>
              <P c="#5b4d43" x={0} y={0} w={154} h={14} s={scale} />
              <P c="#3c3430" x={140} y={-13} w={38} h={42} s={scale} />
            </View>
            <Label s={scale} x={turned ? 410 : 454} y={turned ? 106 : 116}>烟管</Label>
          </View>
        </O>
      );
    },

    fear_crowd: (context) => {
      const { object, scale, now } = context;
      const run = now ? (now / 8) % 32 : 0;
      return (
        <O context={context}>
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={`runner-${i}`}>
              <P c="#19222d" x={i * 50 + run * (i % 2 ? 1 : -0.4)} y={22 + (i % 2) * 8} w={14} h={16} s={scale} />
              <P c="#2b3645" x={i * 50 + 3 + run * (i % 2 ? 1 : -0.4)} y={40 + (i % 2) * 8} w={9} h={24} s={scale} />
              <P c="#19222d" x={i * 50 - 5 + run * (i % 2 ? 1 : -0.4)} y={63 + (i % 2) * 8} w={30} h={5} s={scale} />
            </View>
          ))}
        </O>
      );
    },

    hide_behind_building: (context) => {
      const { object, scale, activeFlags } = context;
      const hidden = activeFlags.hide_behind_wall !== undefined;
      return (
        <O context={context}>
          <P c="#151b24" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={hidden ? 0.97 : 0.76} />
          <P c="#2a3340" x={object.width - 44} y={0} w={44} h={object.height} s={scale} />
          {hidden ? <Label s={scale} x={22} y={40}>你躲在这里</Label> : null}
        </O>
      );
    },

    narrow_school_gap: (context) => {
      const { object, scale, activeFlags } = context;
      const smoked = activeFlags.woman_turns_and_smokes !== undefined;
      return (
        <O context={context}>
          <P c="#0d131b" x={0} y={0} w={object.width} h={object.height} s={scale} />
          <P c={smoked ? "#f6fbff" : "#1d2734"} x={object.width * 0.38} y={8} w={object.width * 0.25} h={object.height - 16} s={scale} />
          <P c={smoked ? "#d8e8f8" : "#56677e"} x={object.width * 0.16} y={20} w={object.width * 0.14} h={object.height - 40} s={scale} opacity={smoked ? 0.65 : 0.24} />
          <P c={smoked ? "#d8e8f8" : "#56677e"} x={object.width * 0.7} y={20} w={object.width * 0.14} h={object.height - 40} s={scale} opacity={smoked ? 0.65 : 0.24} />
          <Label s={scale} x={8} y={object.height - 42}>{smoked ? "雪门" : "窥视"}</Label>
        </O>
      );
    },

    warm_room_door: (context) => {
      const { object, scale, activeFlags } = context;
      const crackCount = (activeFlags.undo_first ? 1 : 0) + (activeFlags.undo_second ? 1 : 0);
      return (
        <O context={context}>
          <P c="#766a60" x={0} y={0} w={object.width} h={object.height} s={scale} />
          <P c="#c5b7a6" x={24} y={28} w={object.width - 48} h={object.height - 48} s={scale} />
          <P c="#eef8ff" x={58} y={58} w={object.width - 116} h={object.height - 104} s={scale} />
          <P c="#dcecff" x={70} y={object.height * 0.64} w={object.width - 140} h={object.height * 0.18} s={scale} />
          {Array.from({ length: crackCount * 5 }).map((_, i) => (
            <P key={`door-crack-${i}`} c="#718aa8" x={42 + i * 25} y={48 + (i % 5) * 50} w={62} h={5} s={scale} opacity={0.85} />
          ))}
          <Label s={scale} x={40} y={object.height - 44}>门外是雪</Label>
        </O>
      );
    },

    snow_sapling: (context) => {
      const { object, scale, activeFlags } = context;
      const fallen = (activeFlags.tree_falls_first !== undefined && activeFlags.undo_first === undefined) || (activeFlags.tree_falls_second !== undefined && activeFlags.undo_second === undefined);
      const angle = fallen ? 64 : activeFlags.undo_first || activeFlags.undo_second ? -3 : 0;
      return (
        <O context={context}>
          <P c="#dbeafa" x={0} y={object.height - 20} w={object.width} h={18} s={scale} opacity={0.78} />
          <View style={{ left: object.width * 0.45 * scale, position: "absolute", top: object.height * 0.2 * scale, transform: [{ rotate: `${angle}deg` }] }}>
            <P c="#718563" x={0} y={0} w={10} h={80} s={scale} />
            <P c="#f8fcff" x={-24} y={12} w={38} h={18} s={scale} />
            <P c="#eff7ff" x={8} y={28} w={36} h={18} s={scale} />
            <P c="#f8fcff" x={-18} y={50} w={36} h={18} s={scale} />
          </View>
          <Label s={scale} x={-4} y={0}>{fallen ? "倒下" : "树苗"}</Label>
        </O>
      );
    },

    snow_compactor: (context) => {
      const { object, scale, activeFlags, now } = context;
      const shaking = (activeFlags.tree_falls_first !== undefined && activeFlags.undo_first === undefined) || (activeFlags.tree_falls_second !== undefined && activeFlags.undo_second === undefined);
      const dx = shaking && now ? Math.sin(now / 55) * 5 : 0;
      return (
        <O context={context}>
          <View style={{ left: dx * scale, position: "absolute", top: 0 }}>
            <P c="#5c7180" x={8} y={28} w={object.width * 0.68} h={object.height * 0.42} s={scale} />
            <P c="#788d9c" x={object.width * 0.64} y={14} w={object.width * 0.22} h={object.height * 0.42} s={scale} />
            <P c="#a0b2c0" x={object.width * 0.74} y={-8} w={12} h={30} s={scale} />
            {Array.from({ length: 5 }).map((_, i) => (
              <P key={`wheel-${i}`} c="#344250" x={22 + i * 27} y={object.height * 0.75} w={18} h={14} s={scale} />
            ))}
          </View>
        </O>
      );
    },

    undo_button: (context) => {
      const { object, scale, activeFlags } = context;
      const used = activeFlags.undo_first !== undefined || activeFlags.undo_second !== undefined;
      return (
        <O context={context}>
          <P c={used ? "#9ab0cf" : "#e0efff"} x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.9} />
          <P c="#526a86" x={8} y={8} w={object.width - 16} h={object.height - 16} s={scale} opacity={0.42} />
          <Label s={scale} x={28} y={20}>撤回</Label>
        </O>
      );
    },

    kneeling_body: (context) => {
      const { object, scale } = context;
      return (
        <O context={context}>
          <P c="#4c5d70" x={54} y={24} w={126} h={34} s={scale} />
          <P c="#39485a" x={28} y={74} w={80} h={32} s={scale} />
          <P c="#39485a" x={134} y={74} w={82} h={32} s={scale} />
          <P c="#e8f4ff" x={0} y={102} w={object.width} h={24} s={scale} opacity={0.52} />
          <Label s={scale} x={60} y={0}>跪下</Label>
        </O>
      );
    },

    knee_hollows: (context) => {
      const { object, scale } = context;
      return (
        <O context={context}>
          <P c="#829bb6" x={18} y={20} w={105} h={24} s={scale} opacity={0.75} />
          <P c="#829bb6" x={178} y={20} w={105} h={24} s={scale} opacity={0.75} />
          <P c="#f2f9ff" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.2} />
        </O>
      );
    },

    white_tree_in_gap: (context) => {
      const { object, scale, now } = context;
      const pulse = now ? 0.48 + Math.sin(now / 480) * 0.16 : 0.56;
      return (
        <O context={context}>
          <P c="#2b3543" x={object.width * 0.32} y={0} w={object.width * 0.36} h={object.height} s={scale} opacity={0.55} />
          <P c="#f8fcff" x={object.width * 0.48} y={object.height * 0.18} w={object.width * 0.08} h={object.height * 0.72} s={scale} opacity={pulse} />
          {Array.from({ length: 10 }).map((_, i) => (
            <P key={`white-branch-${i}`} c="#f8fcff" x={object.width * (0.22 + i * 0.055)} y={object.height * (0.2 + (i % 5) * 0.105)} w={object.width * 0.23} h={object.height * 0.024} s={scale} opacity={pulse} />
          ))}
          <Label s={scale} x={24} y={object.height - 40}>白树影</Label>
        </O>
      );
    },
  },
  effectTypes: {
    smoke_into_gap: (context) => {
      const { effect, scale, progress } = context;
      return (
        <E context={context}>
          <P c="#f7fbff" x={effect.width * 0.48} y={0} w={effect.width * 0.16} h={effect.height} s={scale} opacity={0.22 + progress * 0.5} />
          {Array.from({ length: 14 }).map((_, i) => (
            <P key={`smoke-${i}`} c={i % 2 ? "#dce8f5" : "#f7fbff"} x={effect.width * (0.12 + i * 0.052) - progress * 70} y={effect.height * (0.08 + (i % 6) * 0.13)} w={effect.width * 0.17} h={effect.height * 0.12} s={scale} opacity={0.68 - i * 0.03} />
          ))}
          <Label s={scale} x={effect.width * 0.36} y={effect.height * 0.72}>烟灌进楼缝</Label>
        </E>
      );
    },

    snow_shock: (context) => {
      const { effect, scale, progress } = context;
      return (
        <E context={context}>
          {Array.from({ length: 8 }).map((_, i) => {
            const spread = progress * (i + 1) * 16;
            return <P key={`shock-${i}`} c={i % 2 ? "#dbeafa" : "#aec5dc"} x={28 + spread} y={34 + i * 19} w={effect.width - spread * 1.45} h={6} s={scale} opacity={0.76 - progress * 0.32} />;
          })}
          <Label s={scale} x={effect.width * 0.28} y={effect.height * 0.72}>雪地震动</Label>
        </E>
      );
    },

    rewind_restore: (context) => {
      const { effect, scale, progress } = context;
      return (
        <E context={context}>
          <P c="#eff8ff" x={0} y={effect.height * 0.44} w={effect.width} h={18} s={scale} opacity={0.34} />
          {Array.from({ length: 7 }).map((_, i) => (
            <P key={`rewind-${i}`} c="#f8fcff" x={effect.width * (0.78 - i * 0.095) - progress * 120} y={effect.height * (0.16 + (i % 3) * 0.2)} w={56} h={20} s={scale} opacity={0.66} />
          ))}
          <Label s={scale} x={effect.width * 0.38} y={effect.height * 0.28}>倒放恢复</Label>
        </E>
      );
    },

    door_crack_memory: (context) => {
      const { effect, scale, progress } = context;
      return (
        <E context={context}>
          <P c="#c9dcf4" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={0.08 + progress * 0.1} />
          {Array.from({ length: 12 }).map((_, i) => (
            <P key={`crack-${i}`} c="#728aaa" x={38 + i * 42} y={34 + (i % 6) * 44} w={78} h={5} s={scale} opacity={0.78} />
          ))}
          <Label s={scale} x={effect.width * 0.34} y={effect.height * 0.7}>裂纹留下</Label>
        </E>
      );
    },

    cold_kneel_wind: (context) => {
      const { effect, scale, progress } = context;
      return (
        <E context={context}>
          <P c="#f8fcff" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={0.1 + progress * 0.16} />
          {Array.from({ length: 18 }).map((_, i) => (
            <P key={`wind-${i}`} c="#f6fbff" x={(i * 71 + progress * 240) % effect.width} y={20 + (i * 37) % Math.max(80, effect.height - 40)} w={4 + (i % 3) * 5} h={26 + (i % 4) * 11} s={scale} opacity={0.62} />
          ))}
          <Label s={scale} x={effect.width * 0.42} y={effect.height * 0.72}>没有撤回</Label>
        </E>
      );
    },
  },
};
