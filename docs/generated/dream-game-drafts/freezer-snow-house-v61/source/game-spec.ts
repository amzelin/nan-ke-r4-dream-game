import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0b1020",
  skyBottom: "#171d2e",
  far: "#1e2638",
  mid: "#2d364a",
  tileDark: "#2a2f3a",
  tileMid: "#4a5263",
  tileLight: "#757f91",
  accent: "#9ed8ff",
  glow: "#ffd86a",
  shadow: "#07090f",
  text: "#e6edf7"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "freezer-snow-house-v61-v2",
  title: "Freezer Snow House v6.1",
  subtitle: "午夜后，冷柜门把店内地面改写成雪路。",
  player: {
    label: "夜班顾客",
    startLevelId: "midnight-freezer-aisle"
  },
  levels: [
    {
      id: "midnight-freezer-aisle",
      name: "冷柜通道",
      objective: "先看敲击的包装小人，再开门，看雪路与黄窗出现。",
      width: 1440,
      groundY: 430,
      startX: 220,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "ceiling_glow", kind: "lights", x: 0, y: 0, width: 1440, height: 130, color: "#2f3a4f", opacity: 0.45 },
          { id: "rear_shop_mass", kind: "ridge", x: 900, y: 180, width: 460, height: 210, color: "#182032", opacity: 0.5 },
          { id: "cold_haze", kind: "nebula", x: 220, y: 170, width: 780, height: 220, color: "#9ed8ff", opacity: 0.1 }
        ]
      },
      tileLayers: [
        {
          id: "store_floor",
          tileSize: 32,
          tiles: [
            { id: "wet_base", tile: "wet_tile", x: 0, y: 398, columns: 45, rows: 3 }
          ]
        },
        {
          id: "snow_after_open",
          tileSize: 32,
          tiles: [
            { id: "snow_lane", tile: "wilderness", x: 280, y: 398, columns: 28, rows: 2 }
          ]
        }
      ],
      objects: [
        {
          id: "space_system",
          sprite: "convenience_freezer_space_system",
          layer: "world",
          label: "便利店冷柜系统",
          x: 70,
          y: 64,
          width: 1260,
          height: 356,
          message: "午夜便利店通道：左前方冷柜嗡鸣压过一切，右后方收银台在暗处。"
        },
        {
          id: "glass_tapping_hotspot",
          sprite: "glass_tapping_hotspot",
          layer: "foreground",
          label: "看玻璃",
          x: 420,
          y: 154,
          width: 260,
          height: 190,
          message: "包装纸上的小人隔着玻璃成排敲击，荧光灯跟着节奏闪。",
          hiddenWhenFlag: "freezer_inspected",
          interaction: {
            triggerFlag: "freezer_inspected",
            message: "敲击从零散变成同步，像在催你开门。",
            repeatMessage: "敲击仍在玻璃内侧，嗡鸣更贴近耳边。"
          }
        },
        {
          id: "freezer_handle_hotspot",
          sprite: "freezer_handle_hotspot",
          layer: "foreground",
          label: "拉开冷柜门",
          x: 678,
          y: 182,
          width: 84,
          height: 168,
          message: "把手冰冷。门后霜白雾线贴着门缝。",
          hiddenWhenFlag: "freezer_opened",
          interaction: {
            triggerFlag: "freezer_opened",
            requiresFlag: "freezer_inspected",
            requiresMessage: "先看清玻璃后的敲击，再决定开门。",
            message: "玻璃门向外打开，冷雾沿地砖缝流出，货架间开始积浅雪。",
            repeatMessage: "门已经敞开，雾还在往地面铺。"
          }
        },
        {
          id: "counter_glance_once",
          sprite: "counter_glance_hotspot",
          layer: "foreground",
          label: "回头看收银台",
          x: 1060,
          y: 188,
          width: 290,
          height: 202,
          message: "右后方收银台还留着柜面和小显示器轮廓。",
          hiddenWhenFlag: "counter_looked_once",
          interaction: {
            triggerFlag: "counter_looked_once",
            requiresFlag: "freezer_opened",
            requiresMessage: "先让冷柜门打开，店里的暗处才会回应你。",
            message: "灯管短闪后熄暗一层，柜台边缘被黑影吞掉。",
            repeatMessage: "你已经看过一次，暗化还在延续。"
          }
        },
        {
          id: "counter_glance_twice",
          sprite: "counter_glance_hotspot",
          layer: "foreground",
          label: "再回头看",
          x: 1060,
          y: 188,
          width: 290,
          height: 202,
          message: "收银台像退到更远处，只剩一点冷白边。",
          visibleWhenFlag: "counter_looked_once",
          hiddenWhenFlag: "counter_looked_twice",
          interaction: {
            triggerFlag: "counter_looked_twice",
            message: "第二次回看后，收银台几乎沉入黑块，前方黄窗更亮。",
            repeatMessage: "后方保持深黑，只剩前方雪路可读。"
          }
        },
        {
          id: "snow_path_hotspot",
          sprite: "snow_path_hotspot",
          layer: "foreground",
          label: "沿浅雪路走",
          x: 780,
          y: 330,
          width: 420,
          height: 94,
          message: "浅雪沿货架间收窄，冷柜远端包装后透出一扇黄窗。",
          visibleWhenFlag: "freezer_opened",
          hiddenWhenFlag: "snow_path_followed",
          interaction: {
            triggerFlag: "snow_path_followed",
            message: "你顺着雪路靠近，黄窗在包装缝后稳定呼吸。",
            repeatMessage: "雪路持续指向黄窗，屋体仍被包装遮住。"
          }
        }
      ],
      effects: [
        {
          id: "fluorescent_hum_overlay",
          triggerFlag: "freezer_inspected",
          type: "glass_tap_ripple",
          layer: "foreground",
          x: 380,
          y: 96,
          width: 440,
          height: 110,
          color: "#d8ecff",
          secondaryColor: "#9ed8ff",
          count: 6,
          durationMs: 2600
        },
        {
          id: "fog_to_snow_main",
          triggerFlag: "freezer_opened",
          type: "floor_fog_to_snow",
          layer: "foreground",
          x: 300,
          y: 306,
          width: 900,
          height: 124,
          color: "#d9f0ff",
          secondaryColor: "#f7fbff",
          count: 12,
          durationMs: 4600
        },
        {
          id: "counter_darkening_push",
          triggerFlag: "counter_looked_once",
          type: "counter_darkening_push",
          layer: "foreground",
          x: 980,
          y: 150,
          width: 380,
          height: 250,
          color: "#05070d",
          secondaryColor: "#111624",
          count: 3,
          durationMs: 2600
        },
        {
          id: "counter_second_blackout",
          triggerFlag: "counter_looked_twice",
          type: "counter_second_blackout",
          layer: "foreground",
          x: 960,
          y: 136,
          width: 420,
          height: 282,
          color: "#03040a",
          secondaryColor: "#ffd86a",
          count: 2,
          durationMs: 3000
        },
        {
          id: "yellow_window_breath",
          triggerFlag: "snow_path_followed",
          type: "yellow_window_breath",
          layer: "foreground",
          x: 1060,
          y: 168,
          width: 150,
          height: 132,
          color: "#ffd86a",
          secondaryColor: "#fff3bf",
          count: 4,
          durationMs: 3200
        }
      ],
      collectibles: [],
      exit: {
        x: 1130,
        range: 130,
        label: "停在黄窗前",
        message: "你停在雪路尽头：前方黄窗呼吸，回头只剩更黑的收银台。",
        requiresFlag: "snow_path_followed",
        requiresMessage: "先让冷柜把地面改写成雪路，再靠近远端黄窗。"
      }
    }
  ],
  endings: [
    {
      id: "loop-between-window-and-dark-counter",
      title: "黄窗与黑柜台之间",
      text: "冷柜门敞开着，浅雪覆盖了通道。黄窗稳稳发光，你每次回看，收银台都更黑一点。没有人出现，只有嗡鸣和反复回头。"
    }
  ]
};
