import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#1e242c",
  skyBottom: "#10151c",
  far: "#2c3340",
  mid: "#3f4a5a",
  tileDark: "#2b241d",
  tileMid: "#5a4a3a",
  tileLight: "#8b745c",
  accent: "#b9a27f",
  glow: "#d8d1a9",
  shadow: "#0a0d12",
  text: "#e8e2cf",
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "library-tide-drawer-v62-density-readability-v2",
  title: "图书馆潮汐抽屉 v6.2",
  subtitle: "旧阅览室里，借阅秩序被潮汐改写",
  player: {
    label: "借书人",
    startLevelId: "reading-room-tide",
  },
  levels: [
    {
      id: "reading-room-tide",
      name: "旧图书馆阅览室",
      objective: "观察停钟，接过借书卡，拉开底层抽屉，再持卡走向门缝。",
      width: 1680,
      groundY: 430,
      startX: 300,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "far-room-mass", kind: "ridge", x: 0, y: 50, width: 1680, height: 330, color: "#2a313b", opacity: 0.9 },
          { id: "window-glow-strip", kind: "lights", x: 1220, y: 80, width: 320, height: 140, color: "#d8d1a9", opacity: 0.2 },
          { id: "dust-band", kind: "nebula", x: 180, y: 110, width: 1080, height: 140, color: "#8b745c", opacity: 0.12 },
          { id: "floor-falloff", kind: "cloud", x: 0, y: 340, width: 1680, height: 200, color: "#151a21", opacity: 0.6 }
        ]
      },
      tileLayers: [
        {
          id: "room-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 430, columns: 53, rows: 4 }
          ]
        },
        {
          id: "wet-run",
          tileSize: 32,
          tiles: [
            { id: "wet-center", tile: "wet_tile", x: 320, y: 430, columns: 18, rows: 1 },
            { id: "wet-door", tile: "wet_tile", x: 1320, y: 430, columns: 8, rows: 1, }
          ]
        }
      ],
      objects: [
        {
          id: "reading-room-compositor",
          sprite: "reading_room_tide_system",
          layer: "world",
          label: "阅览室潮汐系统",
          x: 20,
          y: 42,
          width: 1640,
          height: 408,
          message: "长桌整齐排开，桌面却像浅水一样轻晃。墙钟停在三点，秒针在玻璃后游动。"
        },
        {
          id: "clock-inspect",
          sprite: "clock_inspect_hotspot",
          layer: "foreground",
          label: "墙钟观察点",
          x: 560,
          y: 92,
          width: 110,
          height: 110,
          message: "钟面停在三点，只有秒针像鱼一样在玻璃后游。",
          hiddenWhenFlag: "clock_inspected",
          interaction: {
            triggerFlag: "clock_inspected",
            message: "你盯住墙钟：时间停住，水性却在继续。",
            repeatMessage: "你盯住墙钟：时间停住，水性却在继续。",
          }
        },
        {
          id: "card-receive",
          sprite: "card_receive_hotspot",
          layer: "foreground",
          label: "管理员柜台",
          x: 160,
          y: 304,
          width: 220,
          height: 88,
          message: "管理员沉默着，只把一张借书卡压在手边。",
          hiddenWhenFlag: "card_received",
          interaction: {
            triggerFlag: "card_received",
            message: "管理员不说话，把借书卡平推到你这侧。",
            repeatMessage: "管理员不说话，把借书卡平推到你这侧。",
          }
        },
        {
          id: "drawer-pull",
          sprite: "drawer_pull_hotspot",
          layer: "foreground",
          label: "最底层抽屉",
          x: 1030,
          y: 344,
          width: 180,
          height: 78,
          message: "贴地的抽屉缝很细，低位把手上有旧木纹。",
          hiddenWhenFlag: "drawer_opened",
          interaction: {
            triggerFlag: "drawer_opened",
            requiresFlag: "card_received",
            requiresMessage: "你先接过借书卡，再去拉这个抽屉。",
            message: "抽屉被拉出，书页之间开始渗水，整排书架像船一样慢慢离墙。",
            repeatMessage: "抽屉被拉出，书页之间开始渗水，整排书架像船一样慢慢离墙。",
          }
        },
        {
          id: "door-approach",
          sprite: "door_approach_hotspot",
          layer: "foreground",
          label: "远端门缝",
          x: 1420,
          y: 242,
          width: 150,
          height: 188,
          message: "门缝里有细窄黑线，像潮水藏在后面。",
          hiddenWhenFlag: "door_approached",
          interaction: {
            triggerFlag: "door_approached",
            requiresFlag: "drawer_opened",
            requiresMessage: "先让书架离墙，门后的黑海才会成形。",
            message: "你拿着借书卡靠近门缝，门框木边拉长成码头。",
            repeatMessage: "你拿着借书卡靠近门缝，门框木边拉长成码头。",
          }
        },
      ],
      effects: [
        {
          id: "desktop-tide-base",
          triggerFlag: "clock_inspected",
          type: "shallow_desktop_tide",
          layer: "backdrop",
          x: 360,
          y: 224,
          width: 760,
          height: 124,
          color: "#6d8a98",
          secondaryColor: "#c8d4db",
          count: 8,
          durationMs: 4200
        },
        {
          id: "clock-swim-loop",
          triggerFlag: "clock_inspected",
          type: "clock_second_hand_swim",
          layer: "foreground",
          x: 560,
          y: 92,
          width: 110,
          height: 110,
          color: "#d2dfeb",
          secondaryColor: "#95b8cb",
          count: 1,
          durationMs: 3200
        },
        {
          id: "shelf-drift-main",
          triggerFlag: "drawer_opened",
          type: "page_seep_and_shelf_drift",
          layer: "foreground",
          x: 910,
          y: 150,
          width: 620,
          height: 280,
          color: "#7b8f9c",
          secondaryColor: "#2f3c48",
          count: 10,
          durationMs: 5200
        },
        {
          id: "door-gap-sea",
          triggerFlag: "drawer_opened",
          type: "black_sea_door_gap",
          layer: "foreground",
          x: 1410,
          y: 228,
          width: 170,
          height: 202,
          color: "#0b0f15",
          secondaryColor: "#2e3947",
          count: 6,
          durationMs: 4800
        },
        {
          id: "dockframe-lighthouse",
          triggerFlag: "door_approached",
          type: "dockframe_lighthouse_window",
          layer: "foreground",
          x: 1320,
          y: 140,
          width: 300,
          height: 290,
          color: "#a79678",
          secondaryColor: "#ebe3b8",
          count: 4,
          durationMs: 5000
        }
      ],
      collectibles: [],
      exit: {
        x: 1500,
        range: 130,
        label: "站在码头化门框前",
        message: "你停在门框内侧：黑海翻涌，远窗如灯塔回望。",
        requiresFlag: "door_approached",
        requiresMessage: "先完成借阅链条：看钟、接卡、拉抽屉、再走向门缝。"
      }
    }
  ],
  endings: [
    {
      id: "dock-threshold-ending",
      title: "门框成了码头",
      text: "你没有离开图书馆。只是阅览室的门已经变成码头，黑色海面在门后翻页，远处那排窗格像灯塔一样亮着。"
    }
  ]
};
