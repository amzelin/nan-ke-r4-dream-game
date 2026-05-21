import type { PixelDreamV3GameSpec } from "../../../../../../apps/mobile/src/game/pixel-dream-v3-runtime-types";

const palette = {
  skyTop: "#101827",
  skyBottom: "#243044",
  far: "#2f3a4f",
  mid: "#4b5a70",
  tileDark: "#151923",
  tileMid: "#293140",
  tileLight: "#78869a",
  accent: "#f6c96b",
  glow: "#a7f3d0",
  shadow: "#05070d",
  text: "#f8fafc",
};

export const gameSpec: PixelDreamV3GameSpec = {
  id: "v3-assembled-smoke-lab",
  rendererVersion: "v3",
  title: "V3 装配烟测",
  subtitle: "验证 generated-v3 manifest / assemble 独立路径",
  player: { label: "我", startLevelId: "smoke-room" },
  levels: [
    {
      id: "smoke-room",
      name: "纸桥房间",
      objective: "触碰桌上的纸，确认 V3 generated 路径可以触发、变形、站上去。",
      width: 1120,
      groundY: 448,
      startX: 130,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "wall", kind: "ridge", x: 0, y: 70, width: 1120, height: 320, color: "#1d2838", opacity: 1 },
          { id: "window-glow", kind: "lights", x: 785, y: 105, width: 180, height: 120, color: "#93c5fd", opacity: 0.18 },
        ],
      },
      tileLayers: [{ id: "floor", tileSize: 32, tiles: [{ id: "floor-row", tile: "wood_floor", x: 0, y: 448, columns: 35, rows: 4 }] }],
      walkableZones: [
        { id: "paper-bridge-a", x: 438, y: 394, width: 118, height: 12, visibleWhenFlag: "paper_unfolded", dropThrough: true, oneWay: true, enableDelayMs: 580, debugLabel: "paper bridge a" },
        { id: "paper-bridge-b", x: 552, y: 374, width: 132, height: 12, visibleWhenFlag: "paper_unfolded", dropThrough: true, oneWay: true, enableDelayMs: 740, debugLabel: "paper bridge b" },
        { id: "paper-bridge-c", x: 680, y: 354, width: 128, height: 12, visibleWhenFlag: "paper_unfolded", dropThrough: true, oneWay: true, enableDelayMs: 900, debugLabel: "paper bridge c" },
      ],
      occludingFrames: [{ id: "window-frame", x: 792, y: 112, width: 160, height: 116, debugLabel: "window frame" }],
      objects: [
        { id: "room-compositor", sprite: "v3_smoke_room_compositor", layer: "backdrop", label: "纸桥房间", x: 0, y: 0, width: 1120, height: 540, message: "一间只用于装配烟测的房间。" },
        { id: "paper-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "桌上的纸", x: 300, y: 306, width: 190, height: 105, message: "纸边还贴在桌沿。", interaction: { triggerFlag: "paper_unfolded", message: "纸从桌沿一段段展开，变成可以站上去的窄桥。", repeatMessage: "纸桥还连着桌沿。" } },
        { id: "window-hotspot", sprite: "v3_empty_hotspot", layer: "world", label: "窗内光", x: 770, y: 238, width: 210, height: 168, message: "窗里的光被纸屑擦亮。", visibleWhenFlag: "paper_unfolded", interaction: { triggerFlag: "window_seen", message: "窗内的光停在框里，没有跑到房间前面。", repeatMessage: "窗光仍被框住。" } },
      ],
      effects: [],
      collectibles: [],
      exit: { x: 970, range: 110, label: "结束烟测", message: "V3 generated 装配路径烟测结束。", requiresFlag: "window_seen", requiresMessage: "先沿纸桥靠近窗内光。" },
    },
  ],
  endings: [{ id: "done", title: "V3 assemble smoke", text: "V3 generated-v3 manifest 路径已可试玩。" }],
};
