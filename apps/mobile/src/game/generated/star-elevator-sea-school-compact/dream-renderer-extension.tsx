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

const px = (n: number, scale: number) => n * scale;

function gridTiles(w: number, h: number, cols: number, rows: number) {
  const cells: Array<{ x: number; y: number; w: number; h: number }> = [];
  const cw = w / cols;
  const ch = h / rows;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cells.push({ x: c * cw, y: r * ch, w: cw, h: ch });
    }
  }
  return cells;
}

function ConstellationButtonWall(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  const buttons = gridTiles(W * 0.92, H * 0.84, 3, 4);
  const ox = W * 0.04;
  const oy = H * 0.08;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#15212b" }} />
      {buttons.map((b, i) => {
        const glow = i % 2 === 0 ? "#98dbff" : "#6cc9ff";
        return (
          <View key={`btn-${i}`} style={{ position: "absolute", left: px(ox + b.x, scale), top: px(oy + b.y, scale), width: px(b.w - 4, scale), height: px(b.h - 4, scale), backgroundColor: "#243747", borderWidth: px(1, scale), borderColor: "#7bb7da" }}>
            <View style={{ position: "absolute", left: px(2, scale), top: px(2, scale), width: px(b.w - 10, scale), height: px(2, scale), backgroundColor: "#3f5e75" }} />
            <View style={{ position: "absolute", left: px(4, scale), top: px(5, scale), width: px((b.w - 12) * 0.6, scale), height: px(1, scale), backgroundColor: glow }} />
            <View style={{ position: "absolute", right: px(4, scale), bottom: px(6, scale), width: px((b.w - 12) * 0.5, scale), height: px(1, scale), backgroundColor: glow }} />
            <View style={{ position: "absolute", left: px((b.w - 10) * 0.42, scale), top: px((b.h - 10) * 0.45, scale), width: px(2, scale), height: px(2, scale), backgroundColor: "#d7f2ff" }} />
          </View>
        );
      })}
      <View style={{ position: "absolute", left: px(W * 0.02, scale), top: px(H * 0.04, scale), width: px(W * 0.96, scale), height: px(2, scale), backgroundColor: "#4a7a98" }} />
    </SpriteBox>
  );
}

function ReverseFloorDisplay(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  const nums = ["17", "16", "15", "14"];
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#0f1720", borderWidth: px(1, scale), borderColor: "#9ac2de" }} />
      {nums.map((n, i) => (
        <Text key={n} style={{ position: "absolute", right: px(3, scale), top: px(3 + i * (H / 4), scale), color: i === 0 ? "#d9f3ff" : "#8ec8ef", fontSize: px(8, scale), fontWeight: "700" }}>
          {n}
        </Text>
      ))}
      <View style={{ position: "absolute", left: px(2, scale), top: px(H * 0.5, scale), width: px(W - 4, scale), height: px(1, scale), backgroundColor: "#3a5f78" }} />
    </SpriteBox>
  );
}

function ElevatorShaftWater(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#08131c" }} />
      {Array.from({ length: 9 }).map((_, i) => (
        <View key={`cable-${i}`} style={{ position: "absolute", left: px((W / 9) * i + 1, scale), top: 0, width: px(1, scale), height: px(H, scale), backgroundColor: i % 2 === 0 ? "#1c3343" : "#2a475d" }} />
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <View key={`water-${i}`} style={{ position: "absolute", left: px(0, scale), top: px(H - (i + 1) * (H / 10), scale), width: px(W, scale), height: px(H / 14, scale), backgroundColor: i % 2 === 0 ? "#2f84b7" : "#3e9cd1", opacity: 0.7 }} />
      ))}
    </SpriteBox>
  );
}

function AdLightboxFish(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#1e2d3a", borderWidth: px(2, scale), borderColor: "#93bdd8" }} />
      <View style={{ position: "absolute", left: px(4, scale), top: px(4, scale), width: px(W - 8, scale), height: px(H - 8, scale), backgroundColor: "#3d5f79" }} />
      {Array.from({ length: 3 }).map((_, i) => (
        <View key={`fish-${i}`} style={{ position: "absolute", left: px(8 + i * (W * 0.22), scale), top: px(H * 0.35 + (i % 2) * 4, scale), width: px(W * 0.18, scale), height: px(H * 0.16, scale), backgroundColor: "#9adfff" }}>
          <View style={{ position: "absolute", right: px(-3, scale), top: px(1, scale), width: 0, height: 0, borderTopWidth: px(3, scale), borderBottomWidth: px(3, scale), borderLeftWidth: px(4, scale), borderTopColor: "transparent", borderBottomColor: "transparent", borderLeftColor: "#9adfff" }} />
        </View>
      ))}
    </SpriteBox>
  );
}

function ElevatorDoorFrame(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), borderWidth: px(3, scale), borderColor: "#8ca6b7", backgroundColor: "rgba(15,24,31,0.15)" }} />
      <View style={{ position: "absolute", left: px(W * 0.48, scale), top: px(3, scale), width: px(2, scale), height: px(H - 6, scale), backgroundColor: "#95b1c6" }} />
      <View style={{ position: "absolute", left: px(6, scale), top: px(H - 10, scale), width: px(W - 12, scale), height: px(4, scale), backgroundColor: "#4f6472" }} />
    </SpriteBox>
  );
}

function ButtonTilePlayground(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  const tiles = gridTiles(W, H, 8, 5);
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#375266" }} />
      {tiles.map((t, i) => (
        <View key={`tile-${i}`} style={{ position: "absolute", left: px(t.x + 0.8, scale), top: px(t.y + 0.8, scale), width: px(t.w - 1.6, scale), height: px(t.h - 1.6, scale), backgroundColor: i % 3 === 0 ? "#5f89a9" : "#4f7390", borderWidth: px(1, scale), borderColor: "#90b6d1" }}>
          <View style={{ position: "absolute", left: px(t.w * 0.3, scale), top: px(t.h * 0.3, scale), width: px(2, scale), height: px(2, scale), backgroundColor: "#bde7ff" }} />
        </View>
      ))}
    </SpriteBox>
  );
}

function SchoolBuildingDisplay(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: px(H * 0.2, scale), width: px(W, scale), height: px(H * 0.8, scale), backgroundColor: "#2e4150" }} />
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 10 }).map((__, c) => (
          <View key={`w-${r}-${c}`} style={{ position: "absolute", left: px(4 + c * ((W - 8) / 10), scale), top: px(H * 0.26 + r * ((H * 0.68) / 6), scale), width: px((W - 24) / 10, scale), height: px((H * 0.58) / 6, scale), backgroundColor: (r + c) % 3 === 0 ? "#9dd9ff" : "#4e6f86" }} />
        )),
      )}
      <Text style={{ position: "absolute", right: px(6, scale), top: px(2, scale), color: "#c8ecff", fontSize: px(10, scale), fontWeight: "800" }}>03→02</Text>
    </SpriteBox>
  );
}

function SeaRunwayLines(context: DreamObjectRenderContext) {
  const { object, scale } = context;
  const W = object.width;
  const H = object.height;
  return (
    <SpriteBox context={context}>
      <View style={{ position: "absolute", left: 0, top: 0, width: px(W, scale), height: px(H, scale), backgroundColor: "#3f6075" }} />
      {Array.from({ length: 5 }).map((_, i) => (
        <View key={`line-${i}`} style={{ position: "absolute", left: px(W * 0.1 + i * (W * 0.16), scale), top: px(H * 0.08, scale), width: px(2, scale), height: px(H * 0.84, scale), backgroundColor: "#d9edf9", opacity: 0.8 }} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={`wave-${i}`} style={{ position: "absolute", left: px(i * (W / 6), scale), bottom: px((i % 2) * 2, scale), width: px(W / 7, scale), height: px(H * 0.18, scale), backgroundColor: "#6cb0da", opacity: 0.5 }} />
      ))}
    </SpriteBox>
  );
}

function WetConstellationGlow(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const W = effect.width;
  const H = effect.height;
  return (
    <EffectBox context={context}>
      {Array.from({ length: 7 }).map((_, i) => (
        <View key={`glow-${i}`} style={{ position: "absolute", left: px((W / 7) * i, scale), top: px((i % 3) * (H * 0.14), scale), width: px(W * 0.18, scale), height: px(H * 0.24, scale), backgroundColor: i % 2 === 0 ? "#7ad6ff" : "#b9eeff", opacity: 0.18 }} />
      ))}
    </EffectBox>
  );
}

function VerticalSeaRise(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const W = effect.width;
  const H = effect.height;
  return (
    <EffectBox context={context}>
      {Array.from({ length: 12 }).map((_, i) => (
        <View key={`rise-${i}`} style={{ position: "absolute", left: 0, bottom: px((H / 12) * i, scale), width: px(W, scale), height: px(H / 15, scale), backgroundColor: i % 2 === 0 ? "#3b98cb" : "#57b3df", opacity: 0.65 }} />
      ))}
    </EffectBox>
  );
}

function AdFishEscape(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const W = effect.width;
  const H = effect.height;
  return (
    <EffectBox context={context}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={`efish-${i}`} style={{ position: "absolute", left: px((W / 7) * i + 2, scale), top: px(H * 0.3 + ((i + 1) % 3) * 3, scale), width: px(W * 0.11, scale), height: px(H * 0.08, scale), backgroundColor: "#a8e6ff" }}>
          <View style={{ position: "absolute", right: px(-3, scale), top: px(1, scale), width: 0, height: 0, borderTopWidth: px(3, scale), borderBottomWidth: px(3, scale), borderLeftWidth: px(4, scale), borderTopColor: "transparent", borderBottomColor: "transparent", borderLeftColor: "#a8e6ff" }} />
        </View>
      ))}
    </EffectBox>
  );
}

function TilePathStarRewrite(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const W = effect.width;
  const H = effect.height;
  const path = [
    [0.08, 0.65],
    [0.22, 0.52],
    [0.36, 0.58],
    [0.5, 0.42],
    [0.68, 0.5],
    [0.82, 0.35],
  ];
  return (
    <EffectBox context={context}>
      {path.map(([x, y], i) => (
        <View key={`star-${i}`} style={{ position: "absolute", left: px(W * x, scale), top: px(H * y, scale), width: px(5, scale), height: px(5, scale), backgroundColor: "#b7ebff" }} />
      ))}
      {path.slice(0, -1).map((p, i) => {
        const n = path[i + 1];
        const dx = n[0] - p[0];
        const dy = n[1] - p[1];
        const len = Math.sqrt(dx * dx + dy * dy);
        return <View key={`link-${i}`} style={{ position: "absolute", left: px(W * p[0] + 2, scale), top: px(H * p[1] + 2, scale), width: px(W * len, scale), height: px(1, scale), backgroundColor: "#8ed8ff", transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }] }} />;
      })}
    </EffectBox>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "star-elevator-sea-school-compact-extension-v1",
  gameId: "star-elevator-sea-school-compact-v2",
  objectSprites: {
    constellation_button_wall: (context) => <ConstellationButtonWall {...context} />,
    reverse_floor_display: (context) => <ReverseFloorDisplay {...context} />,
    elevator_shaft_water: (context) => <ElevatorShaftWater {...context} />,
    ad_lightbox_fish: (context) => <AdLightboxFish {...context} />,
    elevator_door_frame: (context) => <ElevatorDoorFrame {...context} />,
    button_tile_playground: (context) => <ButtonTilePlayground {...context} />,
    school_building_display: (context) => <SchoolBuildingDisplay {...context} />,
    sea_runway_lines: (context) => <SeaRunwayLines {...context} />,
  },
  effectTypes: {
    wet_constellation_glow: (context) => <WetConstellationGlow {...context} />,
    vertical_sea_rise: (context) => <VerticalSeaRise {...context} />,
    ad_fish_escape: (context) => <AdFishEscape {...context} />,
    tile_path_star_rewrite: (context) => <TilePathStarRewrite {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id.includes("constellation") || object.sprite === "constellation_button_wall") return "按星座";
    if (object.id.includes("door") || object.sprite === "elevator_door_frame") return "看门缝";
    if (object.id.includes("tile") || object.sprite === "button_tile_playground") return "踩亮砖";
    if (object.id.includes("display") || object.sprite === "reverse_floor_display") return "看倒数";
    if (object.id.includes("fish") || object.sprite === "ad_lightbox_fish") return "追鱼";
    return "观察";
  },
};
