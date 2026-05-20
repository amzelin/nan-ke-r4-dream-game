import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const readingRoomPalette: PixelDreamV2Palette = {
  skyTop: "#1a1f2b",
  skyBottom: "#2a2f3d",
  far: "#3a3f4c",
  mid: "#5a4f45",
  tileDark: "#2b241f",
  tileMid: "#5e4b3d",
  tileLight: "#8a735e",
  accent: "#c8b08a",
  glow: "#e8d9a8",
  shadow: "#120f0d",
  text: "#f2eadb"
};

const thresholdPalette: PixelDreamV2Palette = {
  skyTop: "#0e1118",
  skyBottom: "#1a1f2a",
  far: "#232a35",
  mid: "#3e3a34",
  tileDark: "#1c1713",
  tileMid: "#4f4033",
  tileLight: "#7a6551",
  accent: "#bfa57e",
  glow: "#efe2b3",
  shadow: "#09080a",
  text: "#f3ecdf"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "library-tide-drawer-v623-stream-retest-v2",
  title: "图书馆潮汐抽屉 v6.2.3 stream retest",
  subtitle: "阅览秩序被潮汐借阅",
  player: {
    label: "借卡的人",
    startLevelId: "reading-room"
  },
  levels: [
    {
      id: "reading-room",
      name: "旧阅览室",
      objective: "接过借书卡，再拉开底层抽屉",
      width: 1400,
      groundY: 430,
      startX: 150,
      palette: readingRoomPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "room-mass", kind: "ridge", x: 0, y: 70, width: 1400, height: 300, color: "#2b2f39", opacity: 0.55 },
          { id: "wall-band", kind: "lights", x: 120, y: 120, width: 1180, height: 180, color: "#5d5147", opacity: 0.25 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 430, columns: 44, rows: 4 }
          ]
        }
      ],
      objects: [
        {
          id: "reading-room-system-core",
          sprite: "reading_room_tide_system",
          layer: "world",
          label: "旧阅览室潮汐系统",
          x: 20,
          y: 40,
          width: 1320,
          height: 390,
          message: "整齐长桌、三点钟、沉默管理员、底层抽屉与远端门缝都在同一间旧阅览室里。"
        },
        {
          id: "card-hotspot",
          sprite: "card_hotspot",
          layer: "foreground",
          label: "借书卡",
          x: 360,
          y: 298,
          width: 120,
          height: 70,
          message: "管理员无声把借书卡推到你这边。",
          hiddenWhenFlag: "card_taken",
          interaction: {
            triggerFlag: "card_taken",
            message: "卡片滑过柜台边缘，桌面浅水的反光更明显。",
            repeatMessage: "卡片滑过柜台边缘，桌面浅水的反光更明显。",}
        },
        {
          id: "clock-inspect",
          sprite: "clock_inspect_hotspot",
          layer: "foreground",
          label: "墙钟",
          x: 640,
          y: 110,
          width: 120,
          height: 120,
          message: "钟停在三点，秒针却在玻璃后游动。",
          interaction: {
            triggerFlag: "clock_inspected",
            message: "时针分针不动，秒针像细线在玻璃后绕行。",
            repeatMessage: "时针分针不动，秒针像细线在玻璃后绕行。",}
        },
        {
          id: "desk-water-inspect",
          sprite: "desk_water_inspect_hotspot",
          layer: "foreground",
          label: "桌面浅水",
          x: 520,
          y: 300,
          width: 360,
          height: 80,
          message: "桌面像很浅的水面，轻轻晃着。",
          interaction: {
            triggerFlag: "desk_water_inspected",
            message: "水波只在桌板范围内起伏，桌腿和椅背仍稳稳落地。",
            repeatMessage: "水波只在桌板范围内起伏，桌腿和椅背仍稳稳落地。",}
        },
        {
          id: "drawer-hotspot",
          sprite: "drawer_hotspot",
          layer: "foreground",
          label: "底层抽屉",
          x: 980,
          y: 334,
          width: 170,
          height: 78,
          message: "最底层抽屉把手有潮湿的冷光。",
          hiddenWhenFlag: "drawer_opened",
          interaction: {
            triggerFlag: "drawer_opened",
            message: "抽屉拉开，书页渗水，整排书架像船一样慢慢离墙。",
            repeatMessage: "抽屉拉开，书页渗水，整排书架像船一样慢慢离墙。",
            requiresFlag: "card_taken",
            requiresMessage: "先接过借书卡，再去拉这个抽屉。"
          }
        },
        {
          id: "door-gap-hotspot-main",
          sprite: "door_gap_hotspot",
          layer: "foreground",
          label: "远端门缝",
          x: 1240,
          y: 220,
          width: 120,
          height: 190,
          message: "门缝里有一线黑色海面反光。",
          visibleWhenFlag: "drawer_opened",
          interaction: {
            triggerFlag: "door_approached_with_card",
            message: "你拿着借书卡走近门缝，黑海在门框内扩开。",
            repeatMessage: "你拿着借书卡走近门缝，黑海在门框内扩开。",
            nextLevelId: "doorframe-dock",
            transitionDelayMs: 3200,
            requiresFlag: "card_taken",
            requiresMessage: "先把借书卡拿在手里。"
          }
        }
      ],
      effects: [
        {
          id: "fx-table-tide",
          triggerFlag: "card_taken",
          type: "shallow_table_tide",
          layer: "foreground",
          x: 500,
          y: 286,
          width: 420,
          height: 96,
          color: "#8fb2bf",
          secondaryColor: "#d6e4ea",
          durationMs: 4200
        },
        {
          id: "fx-clock-swim",
          triggerFlag: "card_taken",
          type: "clock_glass_swim",
          layer: "foreground",
          x: 638,
          y: 106,
          width: 126,
          height: 126,
          color: "#c9cfd6",
          secondaryColor: "#8aa3b7",
          durationMs: 5000
        },
        {
          id: "fx-page-seep-shelf-drift",
          triggerFlag: "drawer_opened",
          type: "page_seep_and_shelf_drift",
          layer: "foreground",
          x: 920,
          y: 210,
          width: 360,
          height: 214,
          color: "#50697b",
          secondaryColor: "#1f2b35",
          durationMs: 5200
        },
        {
          id: "fx-black-sea-gap",
          triggerFlag: "drawer_opened",
          type: "black_sea_page_sound",
          layer: "backdrop",
          x: 1228,
          y: 206,
          width: 150,
          height: 220,
          color: "#10141c",
          secondaryColor: "#d8d0bf",
          durationMs: 4800
        }
      ],
      collectibles: [],
      exit: {
        x: 1335,
        range: 50,
        disabled: true,
        label: "未改写的门",
        message: "现在还只是阅览室深处的门。"
      }
    },
    {
      id: "doorframe-dock",
      name: "门框码头",
      objective: "在门框阈限停留，观看闭合循环",
      width: 1200,
      groundY: 434,
      startX: 170,
      palette: thresholdPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "sea-mass", kind: "ridge", x: 0, y: 150, width: 1200, height: 260, color: "#141922", opacity: 0.7 },
          { id: "window-far-glow", kind: "lights", x: 860, y: 120, width: 180, height: 120, color: "#efe2b3", opacity: 0.38 }
        ]
      },
      tileLayers: [
        {
          id: "dock-floor",
          tileSize: 32,
          tiles: [
            { id: "dock-main", tile: "wood_floor", x: 0, y: 434, columns: 38, rows: 4 }
          ]
        }
      ],
      objects: [
        {
          id: "doorframe-dock-system",
          sprite: "reading_room_tide_system",
          layer: "world",
          label: "门框阈限潮汐系统",
          x: 0,
          y: 20,
          width: 1180,
          height: 414,
          message: "门框压成近景码头，背后仍有书架与桌列剪影，远处窗格像灯塔亮着。"
        },
        {
          id: "door-gap-hotspot-closure",
          sprite: "door_gap_hotspot",
          layer: "foreground",
          label: "黑海阈限",
          x: 500,
          y: 220,
          width: 240,
          height: 180,
          message: "门后翻书声掠过水面，像一层层页影。",
          interaction: {
            triggerFlag: "door_approached_with_card",
            message: "黑海轻晃，窗格像远处灯塔一样周期闪亮。",
            repeatMessage: "黑海轻晃，窗格像远处灯塔一样周期闪亮。",}
        }
      ],
      effects: [
        {
          id: "fx-doorframe-rewrite",
          triggerFlag: "door_approached_with_card",
          type: "doorframe_dock_rewrite",
          layer: "foreground",
          x: 70,
          y: 80,
          width: 980,
          height: 340,
          color: "#3f3329",
          secondaryColor: "#0f141b",
          durationMs: 5000
        },
        {
          id: "fx-black-sea-closure",
          triggerFlag: "door_approached_with_card",
          type: "black_sea_page_sound",
          layer: "backdrop",
          x: 320,
          y: 170,
          width: 600,
          height: 250,
          color: "#0e1219",
          secondaryColor: "#e5dcc5",
          durationMs: 5000
        }
      ],
      collectibles: [],
      exit: {
        x: 1040,
        range: 120,
        label: "停在门框码头边",
        message: "你站在由门框变成的码头边，远处窗户像灯塔亮着。"
      }
    }
  ],
  endings: [
    {
      id: "terminal-dock-window",
      title: "门框与灯塔窗",
      text: "黑色海面在门框内轻轻起伏，翻书声像页影一层层掠过。你没有离开图书馆，却也不再站在原来的阅览室里。"
    }
  ]
};
