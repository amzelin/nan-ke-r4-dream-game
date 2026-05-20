import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const paletteBookshop: PixelDreamV2Palette = {
  skyTop: "#0f1226",
  skyBottom: "#1e1a33",
  far: "#2a2742",
  mid: "#3a3558",
  tileDark: "#2a2232",
  tileMid: "#5b4a63",
  tileLight: "#8f7a93",
  accent: "#c58a4a",
  glow: "#f2d7a1",
  shadow: "#0a0912",
  text: "#f6efe2"
};

const paletteCarriage: PixelDreamV2Palette = {
  skyTop: "#101733",
  skyBottom: "#251b3d",
  far: "#2f2d4f",
  mid: "#3d3b64",
  tileDark: "#2a2538",
  tileMid: "#635071",
  tileLight: "#a0899a",
  accent: "#cc8f57",
  glow: "#ffd9a8",
  shadow: "#090813",
  text: "#f8f1e6"
};

const paletteElevator: PixelDreamV2Palette = {
  skyTop: "#0c1020",
  skyBottom: "#1a1f34",
  far: "#2b2f45",
  mid: "#3f455f",
  tileDark: "#232737",
  tileMid: "#596079",
  tileLight: "#8d96ad",
  accent: "#b07a4a",
  glow: "#eed4a0",
  shadow: "#07090f",
  text: "#f3ecde"
};

const palettePlatform: PixelDreamV2Palette = {
  skyTop: "#111022",
  skyBottom: "#2a2134",
  far: "#332b42",
  mid: "#4a3f58",
  tileDark: "#292334",
  tileMid: "#69597a",
  tileLight: "#a18dad",
  accent: "#d29d62",
  glow: "#ffdcae",
  shadow: "#09070f",
  text: "#fbf3e7"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "midnight-book-train-v2",
  title: "午夜书店列车",
  subtitle: "票孔改写：每个孔都让书页获得铁路属性",
  player: {
    label: "夜行读者",
    startLevelId: "open-bookshop-no-clerk"
  },
  levels: [
    {
      id: "open-bookshop-no-clerk",
      name: "无人值守的柜台",
      objective: "抽出无封面书里的旧车票，启动打孔机",
      width: 1600,
      groundY: 520,
      startX: 140,
      palette: paletteBookshop,
      background: {
        stars: 0,
        parallax: [
          { id: "bookshop-far-ridge", kind: "ridge", x: 0, y: 280, width: 1600, height: 220, color: "#2a2742", opacity: 0.7 },
          { id: "bookshop-lights", kind: "lights", x: 240, y: 120, width: 1100, height: 90, color: "#f2d7a1", opacity: 0.18 }
        ]
      },
      tileLayers: [
        {
          id: "floor",
          tileSize: 32,
          tiles: [{ id: "bookshop-floor", tile: "wood_floor", x: 0, y: 16, columns: 50, rows: 2 }]
        }
      ],
      objects: [
        {
          id: "coverless-book",
          sprite: "coverless_book_small",
          layer: "world",
          label: "无封面书",
          x: 360,
          y: 430,
          width: 70,
          height: 70,
          message: "书页无题，夹缝里露出一角旧车票。",
          hiddenWhenFlag: "has_ticket",
          interaction: {
            triggerFlag: "has_ticket",
            message: "你抽出旧车票，空白页浮出一条细细站台线。",
            repeatMessage: "书保持摊开，页边开始透光。"
          }
        },
        {
          id: "punch-machine-locked",
          sprite: "counter_punch_machine",
          layer: "world",
          label: "老式打孔机",
          x: 900,
          y: 420,
          width: 88,
          height: 88,
          message: "铜制手柄沉睡着，像在等一张票。",
          visibleWhenFlag: "has_ticket",
          interaction: {
            triggerFlag: "ticket_punched",
            message: "你还不能在这里打孔，先沿书脊微光前行。",
            repeatMessage: "打孔机已苏醒，去下一段书架车厢。",
            nextLevelId: "shelves-become-lit-carriages"
          }
        },
        {
          id: "counter-scene",
          sprite: "counter_punch_machine",
          layer: "backdrop",
          label: "无人柜台",
          x: 760,
          y: 390,
          width: 180,
          height: 130,
          message: "柜台像小站台，没有店员，只有低低灯影。",
          softObstacle: true
        }
      ],
      effects: [
        {
          id: "ticket-halo",
          triggerFlag: "has_ticket",
          type: "ticket_hole_light",
          layer: "foreground",
          x: 420,
          y: 398,
          width: 120,
          height: 72,
          color: "#ffd9a8",
          secondaryColor: "#c58a4a",
          count: 12,
          durationMs: 1400
        }
      ],
      collectibles: [
        {
          id: "old-ticket-unpunched",
          label: "旧车票",
          x: 392,
          y: 412,
          message: "日期孔位发灰，像被时间咬过。"
        }
      ],
      exit: {
        x: 1460,
        range: 80,
        disabled: true,
        label: "书店深处",
        message: "先抽出车票，柜台打孔机才会可用。",
        nextLevelId: "shelves-become-lit-carriages",
        requiresFlag: "has_ticket",
        requiresMessage: "你需要先拿到旧车票。"
      }
    },
    {
      id: "shelves-become-lit-carriages",
      name: "书架亮成车厢",
      objective: "将车票打孔，令书页铺成纸轨道",
      width: 1760,
      groundY: 520,
      startX: 180,
      palette: paletteCarriage,
      background: {
        stars: 0,
        parallax: [
          { id: "carriage-ridge", kind: "ridge", x: 0, y: 260, width: 1760, height: 230, color: "#2f2d4f", opacity: 0.72 },
          { id: "window-glow", kind: "lights", x: 220, y: 132, width: 1320, height: 110, color: "#ffd9a8", opacity: 0.2 }
        ]
      },
      tileLayers: [
        {
          id: "floor",
          tileSize: 32,
          tiles: [{ id: "carriage-floor", tile: "cabin_floor", x: 0, y: 16, columns: 55, rows: 2 }]
        }
      ],
      objects: [
        {
          id: "punch-machine",
          sprite: "counter_punch_machine",
          layer: "world",
          label: "柜台老式打孔机",
          x: 520,
          y: 416,
          width: 92,
          height: 92,
          message: "把车票压进槽口，手柄冰冷。",
          interaction: {
            triggerFlag: "ticket_punched",
            message: "圆孔落下，整排书脊同时亮成夜车车窗。",
            repeatMessage: "票已打孔，纸轨道已经铺开。",
            requiresFlag: "has_ticket",
            requiresMessage: "你还没拿到旧车票。"
          }
        },
        {
          id: "lit-shelves",
          sprite: "shelf_carriage_windows",
          layer: "backdrop",
          label: "车厢化书架",
          x: 760,
          y: 250,
          width: 760,
          height: 240,
          message: "连续窗格在暗里排成列车侧影。",
          visibleWhenFlag: "ticket_punched"
        },
        {
          id: "paper-railway",
          sprite: "paper_railway_pages",
          layer: "world",
          label: "纸轨道",
          x: 980,
          y: 446,
          width: 620,
          height: 60,
          message: "翻落的书页拼成可行走的轨。",
          visibleWhenFlag: "ticket_punched",
          interaction: {
            triggerFlag: "ticket_punched",
            message: "窗光引路，纸轨通向后方货梯。",
            repeatMessage: "沿着轨道去货梯。",
            nextLevelId: "paper-rail-to-freight-elevator"
          }
        }
      ],
      effects: [
        {
          id: "shelf-ignite",
          triggerFlag: "ticket_punched",
          type: "shelf_window_ignition",
          layer: "foreground",
          x: 740,
          y: 262,
          width: 820,
          height: 180,
          color: "#ffd9a8",
          secondaryColor: "#cc8f57",
          count: 18,
          durationMs: 1800
        },
        {
          id: "page-cascade",
          triggerFlag: "ticket_punched",
          type: "page_track_cascade",
          layer: "foreground",
          x: 900,
          y: 420,
          width: 680,
          height: 120,
          color: "#f8f1e6",
          secondaryColor: "#a0899a",
          count: 16,
          durationMs: 1600
        }
      ],
      collectibles: [
        {
          id: "old-ticket-punched",
          label: "打孔旧车票",
          x: 590,
          y: 408,
          message: "票面圆孔透出暖光，像小小站台灯。"
        }
      ],
      exit: {
        x: 1680,
        range: 70,
        label: "纸轨尽头",
        message: "去货梯，书页轨道已经承重。",
        nextLevelId: "paper-rail-to-freight-elevator",
        requiresFlag: "ticket_punched",
        requiresMessage: "先压下打孔机手柄。"
      }
    },
    {
      id: "paper-rail-to-freight-elevator",
      name: "货梯翻页井",
      objective: "按下货梯翻页按钮，下降至地下月台",
      width: 1680,
      groundY: 520,
      startX: 120,
      palette: paletteElevator,
      background: {
        stars: 0,
        parallax: [
          { id: "shaft-ridge", kind: "ridge", x: 0, y: 250, width: 1680, height: 240, color: "#2b2f45", opacity: 0.68 },
          { id: "shaft-nebula", kind: "nebula", x: 580, y: 100, width: 760, height: 180, color: "#eed4a0", opacity: 0.12 }
        ]
      },
      tileLayers: [
        {
          id: "corridor-floor",
          tileSize: 32,
          tiles: [{ id: "corridor-tiles", tile: "wet_tile", x: 0, y: 16, columns: 53, rows: 2 }]
        }
      ],
      objects: [
        {
          id: "paper-rail-entry",
          sprite: "paper_railway_pages",
          layer: "world",
          label: "卷入式纸轨",
          x: 220,
          y: 448,
          width: 560,
          height: 56,
          message: "纸轨穿过货箱，直抵铁栅门。",
          softObstacle: true
        },
        {
          id: "freight-elevator",
          sprite: "freight_elevator_cage",
          layer: "world",
          label: "老货梯铁栅门",
          x: 980,
          y: 342,
          width: 220,
          height: 180,
          message: "门后是暗井，像书页夹层。"
        },
        {
          id: "elevator-page-button",
          sprite: "freight_elevator_cage",
          layer: "foreground",
          label: "翻页按钮",
          x: 1180,
          y: 404,
          width: 58,
          height: 58,
          message: "按钮边缘磨亮，像常被拇指翻页。",
          interaction: {
            triggerFlag: "elevator_descending",
            message: "你按下按钮，纸轨末端卷入梯板，井外掠过放大页层。",
            repeatMessage: "货梯持续下行，去地下月台。",
            nextLevelId: "underground-platform-giant-spine",
            requiresFlag: "ticket_punched",
            requiresMessage: "先完成车票打孔。"
          }
        }
      ],
      effects: [
        {
          id: "elevator-descent",
          triggerFlag: "elevator_descending",
          type: "elevator_page_descent",
          layer: "backdrop",
          x: 880,
          y: 180,
          width: 420,
          height: 320,
          color: "#eed4a0",
          secondaryColor: "#596079",
          count: 14,
          durationMs: 2100
        }
      ],
      collectibles: [
        {
          id: "page-fragment",
          label: "页层碎片",
          x: 1060,
          y: 300,
          message: "像楼层号一样一页页倒退。"
        }
      ],
      exit: {
        x: 1560,
        range: 80,
        label: "货梯底层",
        message: "铁栅门开启，地下月台在前方。",
        nextLevelId: "underground-platform-giant-spine",
        requiresFlag: "elevator_descending",
        requiresMessage: "先按下翻页按钮。"
      }
    },
    {
      id: "underground-platform-giant-spine",
      name: "巨书脊月台",
      objective: "将无封面书放回巨书书脊，闭合月台",
      width: 1760,
      groundY: 520,
      startX: 140,
      palette: palettePlatform,
      background: {
        stars: 0,
        parallax: [
          { id: "platform-far", kind: "ridge", x: 0, y: 260, width: 1760, height: 220, color: "#332b42", opacity: 0.7 },
          { id: "seam-lights", kind: "lights", x: 580, y: 132, width: 720, height: 120, color: "#ffdcae", opacity: 0.17 }
        ]
      },
      tileLayers: [
        {
          id: "platform-floor",
          tileSize: 32,
          tiles: [{ id: "platform-tiles", tile: "platform", x: 0, y: 16, columns: 55, rows: 2 }]
        }
      ],
      objects: [
        {
          id: "empty-track-book",
          sprite: "giant_book_spine_door",
          layer: "backdrop",
          label: "轨道上的巨书",
          x: 720,
          y: 254,
          width: 520,
          height: 250,
          message: "没有列车，只有一本横在轨道上的巨书。"
        },
        {
          id: "giant-spine-slot",
          sprite: "giant_book_spine_door",
          layer: "world",
          label: "巨大书脊缺口",
          x: 940,
          y: 368,
          width: 120,
          height: 132,
          message: "缺口尺寸与无封面书一致。",
          interaction: {
            triggerFlag: "platform_closed",
            message: "无封面书嵌入书脊，月台顶墙轨道一起折回书页。",
            repeatMessage: "巨书已合，暖光从页缝稳定漏出。",
            requiresFlag: "elevator_descending",
            requiresMessage: "你还未抵达正确层位。"
          }
        }
      ],
      effects: [
        {
          id: "platform-close",
          triggerFlag: "platform_closed",
          type: "platform_book_closure",
          layer: "foreground",
          x: 660,
          y: 220,
          width: 660,
          height: 320,
          color: "#ffdcae",
          secondaryColor: "#4a3f58",
          count: 20,
          durationMs: 2200
        }
      ],
      collectibles: [
        {
          id: "final-punched-ticket",
          label: "被打孔的车票",
          x: 1480,
          y: 430,
          message: "孔中透出地下月台的暖光。"
        }
      ],
      exit: {
        x: 1660,
        range: 70,
        label: "最后亮缝",
        message: "站在页缝前，整座月台已闭合成书。",
        requiresFlag: "platform_closed",
        requiresMessage: "先将无封面书放回巨大书脊。"
      }
    }
  ],
  endings: [
    {
      id: "ending-warm-hole-light",
      title: "孔中月台",
      text: "结尾静帧：书店柜台上只剩被打孔的车票，孔中透出地下月台的暖光。"
    }
  ]
};
