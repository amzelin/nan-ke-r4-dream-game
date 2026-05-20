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

function P({ x, y, w, h, c, s }: { x: number; y: number; w: number; h: number; c: string; s: number }) {
  return <View style={{ position: "absolute", left: x * s, top: y * s, width: w * s, height: h * s, backgroundColor: c }} />;
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "school-giant-snow-tree-extension-v1",
  gameId: "school-giant-snow-tree-v2",
  getActionLabel: (object) => {
    if (object.id.includes("gap") || object.sprite === "frost_gap_door") return "窥缝";
    if (object.id.includes("pipe") || object.sprite === "smoke_pipe") return "看吐烟";
    if (object.id.includes("machine") || object.sprite === "snow_compactor_machine") return "推压雪";
    if (object.id.includes("undo") || object.sprite === "undo_crack_marks") return "撤回";
    if (object.id.includes("tree") || object.sprite === "small_sapling") return "看树苗";
    if (object.id.includes("door")) return "跨出去";
    return "靠近";
  },
  objectSprites: {
    school_building_ring: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      const block = Math.max(3, Math.floor(w / 22));
      return (
        <SpriteBox context={context}>
          <P x={0} y={0} w={w} h={h} c="#74839a" s={scale} />
          {Array.from({ length: 18 }).map((_, i) => (
            <P key={`roof-${i}`} x={i * (w / 18)} y={0} w={Math.ceil(w / 18)} h={Math.max(2, h * 0.08)} c={i % 2 ? "#6a778d" : "#7f8ea4"} s={scale} />
          ))}
          {Array.from({ length: 10 }).map((_, c) => (
            <View key={`col-${c}`}>
              <P x={Math.floor((c * w) / 10)} y={Math.floor(h * 0.12)} w={Math.max(1, block * 0.35)} h={Math.floor(h * 0.82)} c="#6a7688" s={scale} />
              {Array.from({ length: 8 }).map((_, r) => (
                <P
                  key={`win-${c}-${r}`}
                  x={Math.floor((c * w) / 10) + Math.max(1, block * 0.5)}
                  y={Math.floor(h * 0.16 + r * (h * 0.09))}
                  w={Math.max(2, block * 0.9)}
                  h={Math.max(2, block * 0.55)}
                  c={r % 2 ? "#93a1b4" : "#8797ac"}
                  s={scale}
                />
              ))}
            </View>
          ))}
          <P x={Math.floor(w * 0.46)} y={Math.floor(h * 0.08)} w={Math.max(3, w * 0.08)} h={Math.floor(h * 0.86)} c="#1f2732" s={scale} />
          <P x={Math.floor(w * 0.47)} y={Math.floor(h * 0.1)} w={Math.max(2, w * 0.06)} h={Math.floor(h * 0.82)} c="#dbe9f7" s={scale} />
          <P x={Math.floor(w * 0.48)} y={Math.floor(h * 0.12)} w={Math.max(1, w * 0.035)} h={Math.floor(h * 0.78)} c="#f2f7ff" s={scale} />
          <P x={0} y={Math.floor(h * 0.82)} w={w} h={Math.max(2, h * 0.06)} c="#5f6875" s={scale} />
        </SpriteBox>
      );
    },

    giant_kimono_woman: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      const head = Math.floor(h * 0.18);
      return (
        <SpriteBox context={context}>
          <P x={Math.floor(w * 0.18)} y={Math.floor(h * 0.2)} w={Math.floor(w * 0.62)} h={Math.floor(h * 0.72)} c="#ba9d4e" s={scale} />
          <P x={Math.floor(w * 0.12)} y={Math.floor(h * 0.28)} w={Math.floor(w * 0.24)} h={Math.floor(h * 0.5)} c="#93b57b" s={scale} />
          <P x={Math.floor(w * 0.66)} y={Math.floor(h * 0.22)} w={Math.floor(w * 0.26)} h={Math.floor(h * 0.6)} c="#89b36f" s={scale} />
          {Array.from({ length: 22 }).map((_, i) => (
            <P key={`fold-${i}`} x={Math.floor(w * 0.2 + i * (w * 0.025))} y={Math.floor(h * 0.26)} w={Math.max(1, w * 0.01)} h={Math.floor(h * (0.56 + (i % 3) * 0.05))} c={i % 2 ? "#a88d44" : "#c4a85a"} s={scale} />
          ))}
          <P x={Math.floor(w * 0.36)} y={Math.floor(h * 0.05)} w={Math.floor(w * 0.26)} h={head} c="#e7d8bf" s={scale} />
          <P x={Math.floor(w * 0.34)} y={Math.floor(h * 0.01)} w={Math.floor(w * 0.3)} h={Math.floor(head * 0.58)} c="#2a2d35" s={scale} />
          <P x={Math.floor(w * 0.39)} y={Math.floor(h * 0.11)} w={Math.floor(w * 0.04)} h={Math.floor(head * 0.12)} c="#30343d" s={scale} />
          <P x={Math.floor(w * 0.55)} y={Math.floor(h * 0.11)} w={Math.floor(w * 0.04)} h={Math.floor(head * 0.12)} c="#30343d" s={scale} />
          <P x={Math.floor(w * 0.45)} y={Math.floor(h * 0.16)} w={Math.floor(w * 0.1)} h={Math.floor(head * 0.08)} c="#7a4f48" s={scale} />
          <P x={Math.floor(w * 0.7)} y={Math.floor(h * 0.18)} w={Math.floor(w * 0.26)} h={Math.max(2, h * 0.04)} c="#5d4d41" s={scale} />
          <P x={Math.floor(w * 0.9)} y={Math.floor(h * 0.16)} w={Math.floor(w * 0.08)} h={Math.max(2, h * 0.08)} c="#4d3f36" s={scale} />
        </SpriteBox>
      );
    },

    smoke_pipe: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={0} y={Math.floor(h * 0.4)} w={Math.floor(w * 0.72)} h={Math.max(2, h * 0.22)} c="#5e5047" s={scale} />
          <P x={Math.floor(w * 0.7)} y={Math.floor(h * 0.24)} w={Math.floor(w * 0.26)} h={Math.floor(h * 0.5)} c="#473d37" s={scale} />
          {Array.from({ length: 8 }).map((_, i) => (
            <P key={`smoke-${i}`} x={Math.floor(w * (0.1 + i * 0.1))} y={Math.floor(h * (0.06 + (i % 2) * 0.08))} w={Math.floor(w * 0.16)} h={Math.floor(h * 0.24)} c={i % 2 ? "#dce8f2" : "#c7d6e3"} s={scale} />
          ))}
        </SpriteBox>
      );
    },

    running_students: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          {Array.from({ length: 7 }).map((_, i) => {
            const px = Math.floor((i * w) / 7);
            const size = Math.max(2, Math.floor(h * (0.18 + (i % 3) * 0.05)));
            return (
              <View key={`stu-${i}`}>
                <P x={px} y={Math.floor(h * 0.45)} w={size} h={size} c="#2e3846" s={scale} />
                <P x={px + size * 0.2} y={Math.floor(h * 0.45 + size)} w={Math.max(1, size * 0.25)} h={Math.max(1, size * 0.9)} c="#1f2834" s={scale} />
                <P x={px + size * 0.7} y={Math.floor(h * 0.45 + size)} w={Math.max(1, size * 0.2)} h={Math.max(1, size * 0.8)} c="#1f2834" s={scale} />
              </View>
            );
          })}
        </SpriteBox>
      );
    },

    frost_gap_door: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={0} y={0} w={w} h={h} c="#2a3442" s={scale} />
          <P x={Math.floor(w * 0.12)} y={Math.floor(h * 0.06)} w={Math.floor(w * 0.76)} h={Math.floor(h * 0.88)} c="#dae7f4" s={scale} />
          <P x={Math.floor(w * 0.18)} y={Math.floor(h * 0.12)} w={Math.floor(w * 0.64)} h={Math.floor(h * 0.78)} c="#f2f8ff" s={scale} />
          <P x={Math.floor(w * 0.48)} y={Math.floor(h * 0.14)} w={Math.max(2, w * 0.05)} h={Math.floor(h * 0.72)} c="#6d7c93" s={scale} />
          {Array.from({ length: 10 }).map((_, i) => (
            <P key={`cr-${i}`} x={Math.floor(w * (0.16 + i * 0.06))} y={Math.floor(h * (0.1 + (i % 4) * 0.18))} w={Math.max(1, w * 0.03)} h={Math.max(1, h * 0.02)} c="#b7c8db" s={scale} />
          ))}
        </SpriteBox>
      );
    },

    lounge_room_frame: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={0} y={0} w={w} h={h} c="#7b6f64" s={scale} />
          <P x={Math.floor(w * 0.06)} y={Math.floor(h * 0.08)} w={Math.floor(w * 0.88)} h={Math.floor(h * 0.84)} c="#c8b7a4" s={scale} />
          <P x={Math.floor(w * 0.12)} y={Math.floor(h * 0.14)} w={Math.floor(w * 0.76)} h={Math.floor(h * 0.74)} c="#eef5ff" s={scale} />
          <P x={Math.floor(w * 0.22)} y={Math.floor(h * 0.6)} w={Math.floor(w * 0.56)} h={Math.floor(h * 0.22)} c="#e4eef8" s={scale} />
          <P x={Math.floor(w * 0.1)} y={Math.floor(h * 0.82)} w={Math.floor(w * 0.8)} h={Math.floor(h * 0.06)} c="#9c8f80" s={scale} />
        </SpriteBox>
      );
    },

    small_sapling: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={Math.floor(w * 0.42)} y={Math.floor(h * 0.26)} w={Math.max(2, w * 0.12)} h={Math.floor(h * 0.56)} c="#7a8e6e" s={scale} />
          <P x={Math.floor(w * 0.26)} y={Math.floor(h * 0.34)} w={Math.floor(w * 0.24)} h={Math.floor(h * 0.14)} c="#eaf0f5" s={scale} />
          <P x={Math.floor(w * 0.5)} y={Math.floor(h * 0.3)} w={Math.floor(w * 0.24)} h={Math.floor(h * 0.14)} c="#f4f8fc" s={scale} />
          <P x={Math.floor(w * 0.22)} y={Math.floor(h * 0.52)} w={Math.floor(w * 0.24)} h={Math.floor(h * 0.14)} c="#e7eef3" s={scale} />
          <P x={Math.floor(w * 0.54)} y={Math.floor(h * 0.5)} w={Math.floor(w * 0.24)} h={Math.floor(h * 0.14)} c="#f3f7fb" s={scale} />
        </SpriteBox>
      );
    },

    snow_compactor_machine: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={Math.floor(w * 0.08)} y={Math.floor(h * 0.36)} w={Math.floor(w * 0.72)} h={Math.floor(h * 0.44)} c="#5d6f7c" s={scale} />
          <P x={Math.floor(w * 0.72)} y={Math.floor(h * 0.22)} w={Math.floor(w * 0.18)} h={Math.floor(h * 0.36)} c="#708594" s={scale} />
          <P x={Math.floor(w * 0.78)} y={Math.floor(h * 0.08)} w={Math.max(2, w * 0.06)} h={Math.floor(h * 0.2)} c="#94a8b7" s={scale} />
          <P x={Math.floor(w * 0.1)} y={Math.floor(h * 0.8)} w={Math.floor(w * 0.76)} h={Math.floor(h * 0.12)} c="#475765" s={scale} />
          {Array.from({ length: 5 }).map((_, i) => (
            <P key={`wheel-${i}`} x={Math.floor(w * (0.14 + i * 0.14))} y={Math.floor(h * 0.78)} w={Math.max(2, w * 0.08)} h={Math.max(2, h * 0.14)} c="#2f3b47" s={scale} />
          ))}
        </SpriteBox>
      );
    },

    undo_crack_marks: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          {Array.from({ length: 12 }).map((_, i) => (
            <P key={`u-${i}`} x={Math.floor((i * w) / 12)} y={Math.floor(h * (0.08 + (i % 4) * 0.22))} w={Math.max(1, w * 0.08)} h={Math.max(1, h * 0.03)} c={i % 2 ? "#96a8bd" : "#7e92ab"} s={scale} />
          ))}
          <Text style={{ position: "absolute", left: w * 0.05 * scale, top: h * 0.65 * scale, color: "#c4d4e8", fontSize: Math.max(9, Math.floor(h * 0.16 * scale)) }}>撤回</Text>
        </SpriteBox>
      );
    },

    kneeling_player_shadow: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={Math.floor(w * 0.1)} y={Math.floor(h * 0.5)} w={Math.floor(w * 0.32)} h={Math.floor(h * 0.28)} c="#4e5c6a" s={scale} />
          <P x={Math.floor(w * 0.54)} y={Math.floor(h * 0.5)} w={Math.floor(w * 0.32)} h={Math.floor(h * 0.28)} c="#4e5c6a" s={scale} />
          <P x={Math.floor(w * 0.24)} y={Math.floor(h * 0.34)} w={Math.floor(w * 0.52)} h={Math.floor(h * 0.18)} c="#5f7082" s={scale} />
        </SpriteBox>
      );
    },

    white_tree_gap_silhouette: (context) => {
      const { object, scale } = context;
      const w = object.width;
      const h = object.height;
      return (
        <SpriteBox context={context}>
          <P x={Math.floor(w * 0.45)} y={Math.floor(h * 0.18)} w={Math.max(2, w * 0.1)} h={Math.floor(h * 0.72)} c="#f7fbff" s={scale} />
          {Array.from({ length: 9 }).map((_, i) => (
            <P key={`br-${i}`} x={Math.floor(w * (0.2 + i * 0.07))} y={Math.floor(h * (0.2 + (i % 5) * 0.11))} w={Math.max(1, w * 0.18)} h={Math.max(1, h * 0.03)} c="#eef6ff" s={scale} />
          ))}
        </SpriteBox>
      );
    },
  },
  effectTypes: {
    gap_smoke_invasion: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          {Array.from({ length: 14 }).map((_, i) => (
            <P key={`gsi-${i}`} x={Math.floor((i * w) / 14)} y={Math.floor(h * (0.08 + (i % 3) * 0.24))} w={Math.floor(w * 0.2)} h={Math.floor(h * 0.22)} c={i % 2 ? "#d9e5ef" : "#c7d7e6"} s={scale} />
          ))}
          <P x={Math.floor(w * 0.44)} y={0} w={Math.max(2, w * 0.12)} h={h} c="#f4f9ff" s={scale} />
        </EffectBox>
      );
    },

    green_cloth_glow: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          <P x={0} y={0} w={w} h={h} c="#5a8b5e55" s={scale} />
          <P x={Math.floor(w * 0.1)} y={Math.floor(h * 0.1)} w={Math.floor(w * 0.8)} h={Math.floor(h * 0.8)} c="#7dc28044" s={scale} />
          {Array.from({ length: 7 }).map((_, i) => (
            <P key={`gcg-${i}`} x={Math.floor(w * (0.08 + i * 0.12))} y={Math.floor(h * 0.08)} w={Math.max(1, w * 0.06)} h={Math.floor(h * 0.84)} c="#9de79f33" s={scale} />
          ))}
        </EffectBox>
      );
    },

    snowfield_vibration_wave: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          {Array.from({ length: 8 }).map((_, i) => (
            <P key={`svw-${i}`} x={Math.floor(w * 0.02 * i)} y={Math.floor(h * (0.1 + i * 0.1))} w={Math.floor(w * (0.92 - i * 0.08))} h={Math.max(1, h * 0.05)} c={i % 2 ? "#d7e5f2" : "#c3d7e8"} s={scale} />
          ))}
        </EffectBox>
      );
    },

    undo_reverse_snap: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          <P x={0} y={Math.floor(h * 0.46)} w={w} h={Math.max(2, h * 0.08)} c="#b6c7dc" s={scale} />
          {Array.from({ length: 6 }).map((_, i) => (
            <P key={`urs-${i}`} x={Math.floor(w * (0.12 + i * 0.12))} y={Math.floor(h * (0.18 + (i % 2) * 0.28))} w={Math.max(2, w * 0.1)} h={Math.max(2, h * 0.1)} c="#e5eef9" s={scale} />
          ))}
          <Text style={{ position: "absolute", left: w * 0.38 * scale, top: h * 0.28 * scale, color: "#f3f8ff", fontSize: Math.max(10, Math.floor(h * 0.16 * scale)) }}>回跳</Text>
        </EffectBox>
      );
    },

    loop_tree_afterimage: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={`lta-${i}`}>
              <P x={Math.floor(w * (0.18 + i * 0.12))} y={Math.floor(h * (0.16 + i * 0.04))} w={Math.max(2, w * 0.08)} h={Math.floor(h * 0.66)} c="#f1f7ff33" s={scale} />
              <P x={Math.floor(w * (0.1 + i * 0.12))} y={Math.floor(h * (0.24 + i * 0.04))} w={Math.floor(w * 0.22)} h={Math.max(1, h * 0.05)} c="#f7fbff33" s={scale} />
            </View>
          ))}
        </EffectBox>
      );
    },

    cold_control_collapse: (context) => {
      const { effect, scale } = context;
      const w = effect.width;
      const h = effect.height;
      return (
        <EffectBox context={context}>
          <P x={0} y={0} w={w} h={h} c="#8fb1d244" s={scale} />
          <P x={0} y={Math.floor(h * 0.62)} w={w} h={Math.floor(h * 0.38)} c="#d5e8f755" s={scale} />
          {Array.from({ length: 9 }).map((_, i) => (
            <P key={`ccc-${i}`} x={Math.floor(w * (0.04 + i * 0.11))} y={Math.floor(h * (0.08 + (i % 5) * 0.14))} w={Math.max(1, w * 0.04)} h={Math.floor(h * 0.2)} c="#e9f6ff55" s={scale} />
          ))}
          <Text style={{ position: "absolute", left: w * 0.3 * scale, top: h * 0.72 * scale, color: "#eef7ff", fontSize: Math.max(10, Math.floor(h * 0.13 * scale)) }}>控制失灵</Text>
        </EffectBox>
      );
    },
  },
};
