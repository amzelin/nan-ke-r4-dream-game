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

function px(value: number, scale: number) {
  return value * scale;
}

function layer(x: number, y: number, width: number, height: number, color: string, scale: number, radius = 0) {
  return {
    position: "absolute" as const,
    left: px(x, scale),
    top: px(y, scale),
    width: px(width, scale),
    height: px(height, scale),
    backgroundColor: color,
    borderRadius: px(radius, scale),
  };
}

function hStripes(count: number, top: number, left: number, width: number, stripeHeight: number, gap: number, color: string, scale: number) {
  const nodes: ReactNode[] = [];
  for (let i = 0; i < count; i += 1) {
    nodes.push(<View key={`hs-${i}`} style={layer(left, top + i * (stripeHeight + gap), width, stripeHeight, color, scale)} />);
  }
  return nodes;
}

function vStripes(count: number, top: number, left: number, height: number, stripeWidth: number, gap: number, color: string, scale: number) {
  const nodes: ReactNode[] = [];
  for (let i = 0; i < count; i += 1) {
    nodes.push(<View key={`vs-${i}`} style={layer(left + i * (stripeWidth + gap), top, stripeWidth, height, color, scale)} />);
  }
  return nodes;
}

const objectSprites: DreamRendererExtension["objectSprites"] = {
  coverless_book_small: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={layer(0, 0, w, h, "#e7dfcf", scale, 2)} />
        <View style={layer(1, 1, w - 2, h - 2, "#f4eedf", scale, 2)} />
        <View style={layer(w * 0.08, h * 0.12, w * 0.84, h * 0.72, "#fbf7ec", scale, 1)} />
        {hStripes(6, h * 0.2, w * 0.14, w * 0.72, h * 0.055, h * 0.05, "#d5ccb8", scale)}
        <View style={layer(w * 0.62, h * 0.22, w * 0.26, h * 0.18, "#c9b27a", scale, 1)} />
        <View style={layer(w * 0.69, h * 0.27, w * 0.11, h * 0.08, "#8f6f33", scale, 1)} />
      </SpriteBox>
    );
  },

  counter_punch_machine: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={layer(0, h * 0.64, w, h * 0.36, "#3b2a1f", scale, 2)} />
        <View style={layer(w * 0.1, h * 0.5, w * 0.8, h * 0.18, "#6a4b36", scale, 2)} />
        <View style={layer(w * 0.45, h * 0.2, w * 0.14, h * 0.42, "#b9833f", scale, 2)} />
        <View style={layer(w * 0.3, h * 0.08, w * 0.42, h * 0.14, "#c99652", scale, 3)} />
        <View style={layer(w * 0.46, h * 0.56, w * 0.12, h * 0.09, "#1f1813", scale, 2)} />
        <View style={layer(w * 0.49, h * 0.59, w * 0.06, h * 0.03, "#f7d383", scale, 2)} />
      </SpriteBox>
    );
  },

  shelf_carriage_windows: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    const rows = 3;
    const cols = 7;
    const marginX = w * 0.04;
    const marginY = h * 0.1;
    const cellW = (w - marginX * 2) / cols;
    const cellH = (h - marginY * 2) / rows;
    const windows: ReactNode[] = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const wx = marginX + x * cellW + cellW * 0.16;
        const wy = marginY + y * cellH + cellH * 0.18;
        windows.push(<View key={`win-${x}-${y}`} style={layer(wx, wy, cellW * 0.68, cellH * 0.56, "#f4cc67", scale, 1)} />);
      }
    }
    return (
      <SpriteBox context={context}>
        <View style={layer(0, 0, w, h, "#1e1b27", scale)} />
        {vStripes(14, 0, w * 0.02, h, w * 0.03, w * 0.04, "#2f2938", scale)}
        {windows}
        <View style={layer(0, h * 0.88, w, h * 0.12, "#121018", scale)} />
      </SpriteBox>
    );
  },

  paper_railway_pages: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={layer(0, h * 0.38, w, h * 0.42, "#efeadf", scale, 2)} />
        <View style={layer(0, h * 0.42, w, h * 0.05, "#fffdf8", scale)} />
        <View style={layer(0, h * 0.71, w, h * 0.05, "#d6cdb8", scale)} />
        {vStripes(8, h * 0.36, w * 0.04, h * 0.46, w * 0.06, w * 0.06, "#c8bca5", scale)}
        <View style={layer(w * 0.06, h * 0.5, w * 0.88, h * 0.08, "#ffffff", scale)} />
      </SpriteBox>
    );
  },

  freight_elevator_cage: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={layer(0, 0, w, h, "#192030", scale)} />
        <View style={layer(w * 0.06, h * 0.06, w * 0.88, h * 0.88, "#243044", scale)} />
        {vStripes(9, h * 0.06, w * 0.1, h * 0.88, w * 0.05, w * 0.05, "#8b97a6", scale)}
        {hStripes(6, h * 0.14, w * 0.06, w * 0.88, h * 0.05, h * 0.09, "#6d7682", scale)}
        <View style={layer(w * 0.78, h * 0.42, w * 0.12, h * 0.14, "#cbb47a", scale, 1)} />
      </SpriteBox>
    );
  },

  giant_book_spine_door: (context) => {
    const { object, scale } = context;
    const w = object.width;
    const h = object.height;
    return (
      <SpriteBox context={context}>
        <View style={layer(0, 0, w, h, "#211a24", scale, 3)} />
        <View style={layer(w * 0.06, h * 0.1, w * 0.88, h * 0.8, "#3f3242", scale, 4)} />
        <View style={layer(w * 0.24, h * 0.18, w * 0.52, h * 0.64, "#57485f", scale, 3)} />
        <View style={layer(w * 0.39, h * 0.26, w * 0.22, h * 0.48, "#17121b", scale, 2)} />
        {hStripes(6, h * 0.22, w * 0.1, w * 0.8, h * 0.04, h * 0.08, "#6f5f74", scale)}
        <View style={layer(w * 0.43, h * 0.43, w * 0.14, h * 0.14, "#f2dd95", scale, 2)} />
      </SpriteBox>
    );
  },
};

const effectTypes: DreamRendererExtension["effectTypes"] = {
  ticket_hole_light: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={layer(0, 0, w, h, "#271c12", scale, 2)} />
        <View style={layer(w * 0.16, h * 0.2, w * 0.68, h * 0.58, "#5a3e1f", scale, 3)} />
        <View style={layer(w * 0.36, h * 0.33, w * 0.28, h * 0.3, "#f8cd62", scale, 12)} />
        <View style={layer(w * 0.41, h * 0.38, w * 0.18, h * 0.2, "#ffe9a7", scale, 10)} />
        <Text style={{ position: "absolute", left: px(w * 0.05, scale), top: px(h * 0.8, scale), color: "#f3d998", fontSize: px(h * 0.11, scale) }}>票孔亮起</Text>
      </EffectBox>
    );
  },

  shelf_window_ignition: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    const lit: ReactNode[] = [];
    const cols = 10;
    for (let i = 0; i < cols; i += 1) {
      const x = w * 0.04 + i * (w * 0.09);
      lit.push(<View key={`ignite-${i}`} style={layer(x, h * 0.22, w * 0.065, h * 0.26, "#f4cc67", scale, 1)} />);
      lit.push(<View key={`ignite2-${i}`} style={layer(x, h * 0.56, w * 0.065, h * 0.22, "#e9bb53", scale, 1)} />);
    }
    return (
      <EffectBox context={context}>
        <View style={layer(0, 0, w, h, "#1a1822", scale)} />
        {vStripes(18, h * 0.06, w * 0.01, h * 0.86, w * 0.02, w * 0.035, "#31293a", scale)}
        {lit}
        <View style={layer(0, h * 0.86, w, h * 0.14, "#13111a", scale)} />
      </EffectBox>
    );
  },

  page_track_cascade: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    const pages: ReactNode[] = [];
    for (let i = 0; i < 9; i += 1) {
      const x = w * 0.04 + i * (w * 0.1);
      const y = h * 0.12 + (i % 3) * (h * 0.14);
      pages.push(<View key={`page-${i}`} style={layer(x, y, w * 0.13, h * 0.18, "#f6f2e7", scale, 1)} />);
      pages.push(<View key={`edge-${i}`} style={layer(x, y + h * 0.14, w * 0.13, h * 0.03, "#d6cbb5", scale)} />);
    }
    return (
      <EffectBox context={context}>
        <View style={layer(0, h * 0.62, w, h * 0.32, "#ede6d7", scale, 2)} />
        {pages}
        <View style={layer(0, h * 0.72, w, h * 0.04, "#ffffff", scale)} />
        {vStripes(10, h * 0.62, w * 0.03, h * 0.32, w * 0.05, w * 0.05, "#c7baa1", scale)}
      </EffectBox>
    );
  },

  elevator_page_descent: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    const slabs: ReactNode[] = [];
    for (let i = 0; i < 7; i += 1) {
      const y = h * 0.08 + i * (h * 0.12);
      slabs.push(<View key={`slab-${i}`} style={layer(w * 0.2, y, w * 0.6, h * 0.09, "#eee7d8", scale, 1)} />);
      slabs.push(<View key={`slabline-${i}`} style={layer(w * 0.2, y + h * 0.07, w * 0.6, h * 0.015, "#cdbfa6", scale)} />);
    }
    return (
      <EffectBox context={context}>
        <View style={layer(0, 0, w, h, "#12213a", scale)} />
        <View style={layer(w * 0.08, h * 0.03, w * 0.84, h * 0.94, "#22314b", scale)} />
        {vStripes(8, h * 0.03, w * 0.12, h * 0.94, w * 0.05, w * 0.06, "#7d8796", scale)}
        {slabs}
      </EffectBox>
    );
  },

  platform_book_closure: (context) => {
    const { effect, scale } = context;
    const w = effect.width;
    const h = effect.height;
    return (
      <EffectBox context={context}>
        <View style={layer(0, 0, w, h, "#120f18", scale)} />
        <View style={layer(w * 0.08, h * 0.1, w * 0.36, h * 0.78, "#4a3d4e", scale, 3)} />
        <View style={layer(w * 0.56, h * 0.1, w * 0.36, h * 0.78, "#4a3d4e", scale, 3)} />
        <View style={layer(w * 0.45, h * 0.14, w * 0.1, h * 0.7, "#f0df9f", scale, 1)} />
        {hStripes(10, h * 0.16, w * 0.1, w * 0.8, h * 0.03, h * 0.045, "#6d5e72", scale)}
        <View style={layer(w * 0.47, h * 0.24, w * 0.06, h * 0.5, "#fff0be", scale)} />
      </EffectBox>
    );
  },
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "midnight-book-train-extension-v1",
  gameId: "midnight-book-train-v2",
  objectSprites,
  effectTypes,
  getActionLabel: (object) => {
    const actionId = object.id;
    const labels: Record<string, string> = {
      extract_ticket: "抽车票",
      punch_ticket: "打孔",
      follow_paper_rail: "沿纸轨走",
      press_elevator: "按翻页键",
      insert_book: "放回书脊",
      inspect_hole: "看票孔",
      open_coverless_book: "翻开书",
      enter_platform: "进月台",
    };
    return labels[actionId] ?? "操作";
  },
};
