import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";

function Box({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}

function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}

function P({ c, h, s, w, x, y, opacity = 1 }: { c: string; h: number; s: number; w: number; x: number; y: number; opacity?: number }) {
  return <View style={{ backgroundColor: c, height: h * s, left: x * s, opacity, position: "absolute", top: y * s, width: w * s }} />;
}

function R({ children, deg = 0, x, y }: { children: ReactNode; deg?: number; x: number; y: number }) {
  return <View style={{ left: x, position: "absolute", top: y, transform: [{ rotate: `${deg}deg` }] }}>{children}</View>;
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "school-giant-snow-tree-codex-extension-v1",
  gameId: "school-giant-snow-tree-codex-v2",
  getActionLabel: (object) => {
    if (object.id.includes("hiding")) return "躲藏";
    if (object.id.includes("gap") || object.id.includes("watch")) return "窥视";
    if (object.id.includes("machine")) return "推动";
    if (object.id.includes("undo")) return "撤回";
    if (object.id.includes("tree")) return "触碰";
    return "互动";
  },
  objectSprites: {
    school_ring_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const w = object.width;
      const h = object.height;
      const smoked = activeFlags.giant_turned_smoke !== undefined;
      return (
        <Box context={context}>
          <P c="#657184" x={0} y={0} w={w} h={h} s={scale} />
          <P c="#505b6d" x={0} y={h * 0.08} w={w} h={h * 0.82} s={scale} />
          {Array.from({ length: 18 }).map((_, col) => (
            <View key={`building-col-${col}`}>
              <P c={col % 2 ? "#627086" : "#596579"} x={(col * w) / 18} y={h * 0.02} w={w / 18 - 4} h={h * 0.88} s={scale} />
              {Array.from({ length: 6 }).map((__, row) => (
                <P key={`window-${col}-${row}`} c={smoked && col > 10 ? "#dcecff" : "#95a2b4"} x={(col * w) / 18 + 8} y={h * 0.13 + row * h * 0.11} w={w / 18 - 18} h={h * 0.045} s={scale} opacity={smoked && col > 10 ? 0.9 : 0.48} />
              ))}
            </View>
          ))}
          <P c="#151b24" x={w * 0.62} y={h * 0.06} w={w * 0.055} h={h * 0.88} s={scale} />
          <P c={smoked ? "#f4f8ff" : "#252e3a"} x={w * 0.635} y={h * 0.1} w={w * 0.026} h={h * 0.8} s={scale} />
          {smoked ? <P c="#d8e9ff" x={w * 0.6} y={h * 0.04} w={w * 0.095} h={h * 0.88} s={scale} opacity={0.42} /> : null}
        </Box>
      );
    },

    giant_kimono_codex: (context) => {
      const { object, scale, activeFlags, now } = context;
      const w = object.width;
      const h = object.height;
      const turned = activeFlags.giant_turned_smoke !== undefined;
      const hidden = activeFlags.plaza_hidden !== undefined;
      const t = now ? Math.sin(now / 900) : 0;
      const approach = hidden ? 24 : 0;
      const turnX = turned ? -56 : 0;
      return (
        <Box context={context}>
          <View style={{ left: (turnX + approach + t * 4) * scale, position: "absolute", top: 0 }}>
            <P c="#2b3038" x={w * 0.34} y={h * 0.02} w={w * 0.32} h={h * 0.14} s={scale} />
            <P c="#e5d5bd" x={w * (turned ? 0.29 : 0.36)} y={h * 0.08} w={w * 0.22} h={h * 0.16} s={scale} />
            <P c="#202630" x={w * (turned ? 0.32 : 0.39)} y={h * 0.13} w={w * 0.035} h={h * 0.018} s={scale} />
            <P c="#202630" x={w * (turned ? 0.43 : 0.54)} y={h * 0.13} w={w * 0.035} h={h * 0.018} s={scale} />
            <P c="#7f5148" x={w * (turned ? 0.36 : 0.455)} y={h * 0.18} w={w * 0.09} h={h * 0.014} s={scale} />
            <P c="#b69c4d" x={w * 0.21} y={h * 0.23} w={w * 0.5} h={h * 0.7} s={scale} />
            <P c="#9f8b43" x={w * 0.27} y={h * 0.23} w={w * 0.26} h={h * 0.7} s={scale} opacity={0.75} />
            <P c="#79bd88" x={w * 0.12} y={h * 0.32} w={w * 0.22} h={h * 0.54} s={scale} opacity={hidden ? 0.96 : 0.72} />
            <P c="#6fd69a" x={w * 0.6} y={h * 0.28} w={w * 0.24} h={h * 0.58} s={scale} opacity={hidden ? 0.98 : 0.78} />
            {Array.from({ length: 16 }).map((_, i) => (
              <P key={`fold-${i}`} c={i % 2 ? "#c5a85b" : "#806f38"} x={w * (0.24 + i * 0.025)} y={h * 0.29} w={Math.max(2, w * 0.01)} h={h * 0.52} s={scale} opacity={0.68} />
            ))}
            <R x={w * 0.66 * scale} y={h * 0.19 * scale} deg={turned ? -9 : 2}>
              <P c="#5d5047" x={0} y={0} w={w * 0.38} h={h * 0.035} s={scale} />
              <P c="#423a36" x={w * 0.34} y={-h * 0.025} w={w * 0.09} h={h * 0.09} s={scale} />
            </R>
          </View>
        </Box>
      );
    },

    smoke_pipe_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const w = object.width;
      const h = object.height;
      const smoked = activeFlags.giant_turned_smoke !== undefined;
      return (
        <Box context={context}>
          <P c="#56483f" x={0} y={h * 0.43} w={w * 0.78} h={h * 0.18} s={scale} />
          <P c="#3f3632" x={w * 0.72} y={h * 0.26} w={w * 0.22} h={h * 0.42} s={scale} />
          {Array.from({ length: smoked ? 14 : 5 }).map((_, i) => (
            <P key={`pipe-smoke-${i}`} c={smoked ? "#f0f6ff" : "#cbd5df"} x={w * (0.1 + i * 0.055)} y={h * (0.08 + (i % 3) * 0.08)} w={w * 0.13} h={h * 0.18} s={scale} opacity={smoked ? 0.68 : 0.28} />
          ))}
        </Box>
      );
    },

    running_students_codex: (context) => {
      const { object, scale, now } = context;
      const w = object.width;
      const h = object.height;
      const t = now ? (now / 9) % 38 : 0;
      return (
        <Box context={context}>
          {Array.from({ length: 8 }).map((_, i) => {
            const x = (i * w) / 8 + ((i % 2 ? t : -t) % 24);
            return (
              <View key={`student-${i}`}>
                <P c="#1f2833" x={x} y={h * 0.36} w={16} h={18} s={scale} />
                <P c="#303b48" x={x + 4} y={h * 0.56} w={9} h={24} s={scale} />
                <P c="#1d2530" x={x - 6} y={h * 0.78} w={20} h={5} s={scale} />
              </View>
            );
          })}
        </Box>
      );
    },

    hiding_wall_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const hidden = activeFlags.plaza_hidden !== undefined;
      return (
        <Box context={context}>
          <P c="#242b35" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={hidden ? 0.94 : 0.72} />
          <P c="#111821" x={object.width - 34} y={0} w={34} h={object.height} s={scale} opacity={0.8} />
          {hidden ? <Text style={{ color: "#dbe8f6", fontSize: 14 * scale, left: 18 * scale, position: "absolute", top: 34 * scale }}>躲住</Text> : null}
        </Box>
      );
    },

    watch_gap_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const smoked = activeFlags.giant_turned_smoke !== undefined;
      return (
        <Box context={context}>
          <P c="#101720" x={0} y={0} w={object.width} h={object.height} s={scale} />
          <P c={smoked ? "#f6fbff" : "#1c2634"} x={object.width * 0.38} y={10} w={object.width * 0.22} h={object.height - 20} s={scale} />
          <P c={smoked ? "#cfe2f5" : "#7e8fa7"} x={object.width * 0.08} y={20} w={object.width * 0.18} h={object.height - 40} s={scale} opacity={smoked ? 0.65 : 0.22} />
          <P c={smoked ? "#cfe2f5" : "#7e8fa7"} x={object.width * 0.74} y={20} w={object.width * 0.18} h={object.height - 40} s={scale} opacity={smoked ? 0.65 : 0.22} />
        </Box>
      );
    },

    lounge_frame_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const cracks = (activeFlags.undo_once_codex ? 1 : 0) + (activeFlags.undo_twice_codex ? 1 : 0);
      return (
        <Box context={context}>
          <P c="#75695f" x={0} y={0} w={object.width} h={object.height} s={scale} />
          <P c="#c2b5a5" x={24} y={28} w={object.width - 48} h={object.height - 52} s={scale} />
          <P c="#eef7ff" x={54} y={54} w={object.width - 108} h={object.height - 96} s={scale} />
          <P c="#dcecff" x={72} y={object.height * 0.62} w={object.width - 144} h={object.height * 0.2} s={scale} />
          {Array.from({ length: cracks * 5 }).map((_, i) => (
            <P key={`crack-${i}`} c="#6f87a5" x={48 + i * 22} y={44 + (i % 5) * 50} w={54} h={5} s={scale} opacity={0.8} />
          ))}
        </Box>
      );
    },

    sapling_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const fallen = activeFlags.sapling_falls_again_codex !== undefined || (activeFlags.sapling_falls_codex !== undefined && activeFlags.undo_once_codex === undefined);
      const restored = activeFlags.undo_once_codex !== undefined || activeFlags.undo_twice_codex !== undefined;
      const rotation = fallen ? 62 : restored ? -2 : 0;
      return (
        <Box context={context}>
          <P c="#dce9f5" x={8} y={object.height - 22} w={object.width - 16} h={18} s={scale} opacity={0.76} />
          <R x={object.width * 0.42 * scale} y={object.height * 0.18 * scale} deg={rotation}>
            <P c="#6f805f" x={0} y={0} w={10} h={object.height * 0.62} s={scale} />
            <P c="#f7fbff" x={-26} y={18} w={36} h={20} s={scale} />
            <P c="#eef7ff" x={8} y={30} w={38} h={18} s={scale} />
            <P c="#f2f8ff" x={-18} y={58} w={34} h={17} s={scale} />
          </R>
        </Box>
      );
    },

    snow_machine_codex: (context) => {
      const { object, scale, activeFlags, now } = context;
      const moving = activeFlags.sapling_falls_codex !== undefined && activeFlags.undo_once_codex === undefined;
      const shake = moving && now ? Math.sin(now / 60) * 4 : 0;
      return (
        <Box context={context}>
          <View style={{ left: shake * scale, position: "absolute", top: 0 }}>
            <P c="#5f7180" x={12} y={36} w={object.width * 0.66} h={object.height * 0.42} s={scale} />
            <P c="#748796" x={object.width * 0.64} y={18} w={object.width * 0.22} h={object.height * 0.42} s={scale} />
            <P c="#95a9b8" x={object.width * 0.74} y={0} w={12} h={30} s={scale} />
            {Array.from({ length: 5 }).map((_, i) => (
              <P key={`track-${i}`} c="#344250" x={22 + i * 28} y={object.height * 0.78} w={18} h={14} s={scale} />
            ))}
          </View>
        </Box>
      );
    },

    undo_panel_codex: (context) => {
      const { object, scale, activeFlags } = context;
      const used = activeFlags.undo_once_codex !== undefined || activeFlags.undo_twice_codex !== undefined;
      return (
        <Box context={context}>
          <P c={used ? "#9db3d1" : "#d8e8ff"} x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.82} />
          <P c="#50647c" x={8} y={8} w={object.width - 16} h={object.height - 16} s={scale} opacity={0.48} />
          <Text style={{ color: "#f7fbff", fontSize: 18 * scale, fontWeight: "700", left: 24 * scale, position: "absolute", top: 24 * scale }}>撤回</Text>
        </Box>
      );
    },

    kneel_body_codex: (context) => {
      const { object, scale } = context;
      return (
        <Box context={context}>
          <P c="#516172" x={object.width * 0.18} y={object.height * 0.25} w={object.width * 0.5} h={object.height * 0.2} s={scale} />
          <P c="#3f4d5e" x={object.width * 0.1} y={object.height * 0.52} w={object.width * 0.3} h={object.height * 0.18} s={scale} />
          <P c="#3f4d5e" x={object.width * 0.55} y={object.height * 0.52} w={object.width * 0.3} h={object.height * 0.18} s={scale} />
          <P c="#e9f5ff" x={object.width * 0.02} y={object.height * 0.74} w={object.width * 0.96} h={object.height * 0.16} s={scale} opacity={0.6} />
        </Box>
      );
    },

    knee_pits_codex: (context) => {
      const { object, scale } = context;
      return (
        <Box context={context}>
          <P c="#8aa1ba" x={20} y={18} w={100} h={24} s={scale} opacity={0.72} />
          <P c="#8aa1ba" x={170} y={18} w={100} h={24} s={scale} opacity={0.72} />
          <P c="#f0f8ff" x={0} y={0} w={object.width} h={object.height} s={scale} opacity={0.22} />
        </Box>
      );
    },

    white_tree_gap_codex: (context) => {
      const { object, scale, now } = context;
      const glow = now ? 0.52 + Math.sin(now / 500) * 0.12 : 0.55;
      return (
        <Box context={context}>
          <P c="#303b49" x={object.width * 0.34} y={0} w={object.width * 0.32} h={object.height} s={scale} opacity={0.5} />
          <P c="#f7fbff" x={object.width * 0.48} y={object.height * 0.18} w={object.width * 0.08} h={object.height * 0.72} s={scale} opacity={glow} />
          {Array.from({ length: 10 }).map((_, i) => (
            <P key={`white-tree-${i}`} c="#f6fbff" x={object.width * (0.22 + i * 0.055)} y={object.height * (0.2 + (i % 5) * 0.105)} w={object.width * 0.22} h={object.height * 0.025} s={scale} opacity={glow} />
          ))}
        </Box>
      );
    },
  },
  effectTypes: {
    giant_turn_smoke_codex: (context) => {
      const { effect, scale, progress } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          <P c="#f3f8ff" x={w * 0.26} y={0} w={w * 0.18} h={h} s={scale} opacity={0.28 + progress * 0.34} />
          {Array.from({ length: 14 }).map((_, i) => (
            <P key={`smoke-${i}`} c={i % 2 ? "#dce8f5" : "#f7fbff"} x={w * (0.1 + i * 0.055) - progress * 70} y={h * (0.06 + (i % 6) * 0.13)} w={w * (0.16 + progress * 0.08)} h={h * 0.12} s={scale} opacity={Math.max(0.14, 0.72 - i * 0.035)} />
          ))}
        </EffectBox>
      );
    },

    snow_wave_codex: (context) => {
      const { effect, scale, progress } = context;
      return (
        <EffectBox context={context}>
          {Array.from({ length: 8 }).map((_, i) => {
            const spread = progress * (i + 1) * 14;
            return <P key={`wave-${i}`} c={i % 2 ? "#dbeafa" : "#b8cee5"} x={20 + spread} y={30 + i * 20} w={effect.width - spread * 1.4} h={6} s={scale} opacity={0.72 - progress * 0.38} />;
          })}
        </EffectBox>
      );
    },

    undo_rewind_codex: (context) => {
      const { effect, scale, progress } = context;
      return (
        <EffectBox context={context}>
          <P c="#e9f5ff" x={0} y={effect.height * 0.43} w={effect.width} h={18} s={scale} opacity={0.32} />
          {Array.from({ length: 7 }).map((_, i) => (
            <P key={`rewind-${i}`} c="#f6fbff" x={effect.width * (0.78 - i * 0.095) - progress * 120} y={effect.height * (0.18 + (i % 3) * 0.18)} w={56} h={20} s={scale} opacity={0.66} />
          ))}
          <Text style={{ color: "#f7fbff", fontSize: 18 * scale, fontWeight: "700", left: effect.width * 0.38 * scale, position: "absolute", top: effect.height * 0.28 * scale }}>倒放</Text>
        </EffectBox>
      );
    },

    undo_second_codex: (context) => {
      const { effect, scale, progress } = context;
      return (
        <EffectBox context={context}>
          <P c="#b9ccea" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={0.1 + progress * 0.12} />
          {Array.from({ length: 11 }).map((_, i) => (
            <P key={`second-crack-${i}`} c="#7f97b7" x={40 + i * 52} y={40 + (i % 5) * 46} w={80} h={5} s={scale} opacity={0.7} />
          ))}
        </EffectBox>
      );
    },

    cold_collapse_codex: (context) => {
      const { effect, scale, progress } = context;
      return (
        <EffectBox context={context}>
          <P c="#f7fbff" x={0} y={0} w={effect.width} h={effect.height} s={scale} opacity={0.08 + progress * 0.18} />
          {Array.from({ length: 18 }).map((_, i) => (
            <P key={`snow-${i}`} c="#f4fbff" x={(i * 71 + progress * 220) % effect.width} y={20 + (i * 37) % Math.max(80, effect.height - 40)} w={4 + (i % 3) * 5} h={26 + (i % 4) * 11} s={scale} opacity={0.6} />
          ))}
          <Text style={{ color: "#f7fbff", fontSize: 20 * scale, fontWeight: "700", left: effect.width * 0.42 * scale, position: "absolute", top: effect.height * 0.72 * scale }}>跪下</Text>
        </EffectBox>
      );
    },
  },
};
