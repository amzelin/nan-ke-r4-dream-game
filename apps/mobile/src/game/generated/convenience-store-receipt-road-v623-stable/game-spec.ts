import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const corePalette: PixelDreamV2Palette = {
  skyTop: "#dfe8f2",
  skyBottom: "#cdd9e8",
  far: "#b7c5d8",
  mid: "#95a8bf",
  tileDark: "#5f6a79",
  tileMid: "#8b98aa",
  tileLight: "#c8d1dc",
  accent: "#f4f7fb",
  glow: "#f8fbff",
  shadow: "#2a3140",
  text: "#1f2630",
};

const thresholdPalette: PixelDreamV2Palette = {
  skyTop: "#eef4ff",
  skyBottom: "#e3edff",
  far: "#d3e1f7",
  mid: "#b8cae6",
  tileDark: "#6a768a",
  tileMid: "#9aabc4",
  tileLight: "#d9e4f2",
  accent: "#ffffff",
  glow: "#ffffff",
  shadow: "#253044",
  text: "#1b2433",
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "convenience-store-receipt-road-v623-stable-v2",
  title: "深夜便利店收据路 v6.2.3 stable",
  subtitle: "按下小铃后，店内开始后退，收据卷成通往另一间同样便利店的路。",
  player: {
    label: "夜行者",
    startLevelId: "midnight-store-core",
  },
  levels: [
    {
      id: "midnight-store-core",
      name: "无人值守的亮店",
      objective: "按下收银台小铃，观察店内变化并沿收据路走向玻璃门。",
      width: 1280,
      groundY: 432,
      startX: 180,
      palette: corePalette,
      background: {
        stars: 0,
        parallax: [
          { id: "fluor-a", kind: "lights", x: 0, y: 18, width: 1280, height: 52, color: "#f7fbff", opacity: 0.9 },
          { id: "fluor-b", kind: "lights", x: 0, y: 74, width: 1280, height: 36, color: "#e8f0fa", opacity: 0.7 },
          { id: "night-glass", kind: "ridge", x: 910, y: 120, width: 330, height: 230, color: "#1a2230", opacity: 0.45 }
        ],
      },
      tileLayers: [
        {
          id: "store-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wet_tile", x: 0, y: 416, columns: 40, rows: 4 }
          ],
        }
      ],
      objects: [
        {
          id: "store-system",
          sprite: "convenience_store_room_system",
          layer: "world",
          label: "便利店空间系统",
          x: 20,
          y: 40,
          width: 1240,
          height: 430,
          message: "半夜的便利店亮得发白。没有店员。收银台上的小铃在等你。",
        },
        {
          id: "bell-hotspot",
          sprite: "bell_hotspot",
          layer: "foreground",
          label: "小铃",
          x: 615,
          y: 292,
          width: 72,
          height: 64,
          message: "你按下小铃。余响没有停。",
          hiddenWhenFlag: "bell_pressed",
          interaction: {
            triggerFlag: "bell_pressed",
            message: "铃盖下压又弹回。货架开始一排排后退，包装上浮出睡着的人脸，收银机吐出白色收据。",
            repeatMessage: "铃盖下压又弹回。货架开始一排排后退，包装上浮出睡着的人脸，收银机吐出白色收据。",
          }
        },
        {
          id: "freezer-moon-hotspot",
          sprite: "freezer_moon_hotspot",
          layer: "foreground",
          label: "冷柜月影",
          x: 920,
          y: 150,
          width: 170,
          height: 190,
          message: "月亮只漂在冰柜玻璃里，冷柜格子仍整齐。",
          interaction: {
            triggerFlag: "inspect_moon",
            message: "你靠近玻璃，月影随反光轻轻偏移。",
            repeatMessage: "你靠近玻璃，月影随反光轻轻偏移。",
          }
        },
        {
          id: "shelf-gaze-hotspot",
          sprite: "shelf_gaze_hotspot",
          layer: "foreground",
          label: "货架目光",
          x: 300,
          y: 170,
          width: 270,
          height: 220,
          message: "面包和饮料摆得太整齐，像都在看你。",
          interaction: {
            triggerFlag: "inspect_shelf",
            message: "你停在货架前，整齐的包装角度让被注视感更明显。",
            repeatMessage: "你停在货架前，整齐的包装角度让被注视感更明显。",
          }
        },
        {
          id: "receipt-road-hotspot",
          sprite: "receipt_road_hotspot",
          layer: "foreground",
          label: "收据路",
          x: 700,
          y: 356,
          width: 450,
          height: 84,
          message: "白色收据贴地卷向玻璃门，像一条窄路。",
          visibleWhenFlag: "bell_pressed",
          interaction: {
            triggerFlag: "receipt_followed",
            message: "你沿着收据路走向门口。门外的黑玻璃开始发白。",
            repeatMessage: "你沿着收据路走向门口。门外的黑玻璃开始发白。",
            nextLevelId: "receipt-door-threshold",
            transitionDelayMs: 3000,
            requiresFlag: "bell_pressed",
            requiresMessage: "先按下小铃，收据路才会出现。"
          }
        }
      ],
      effects: [
        {
          id: "bell-resonance",
          triggerFlag: "bell_pressed",
          type: "bell_resonance_lines",
          layer: "foreground",
          x: 596,
          y: 272,
          width: 120,
          height: 96,
          color: "#f4f9ff",
          secondaryColor: "#b7cbe6",
          count: 4,
          durationMs: 3400,
        },
        {
          id: "shelf-retreat",
          triggerFlag: "bell_pressed",
          type: "shelf_retreat_parallax",
          layer: "backdrop",
          x: 210,
          y: 120,
          width: 760,
          height: 270,
          color: "#d7e2ef",
          secondaryColor: "#95a9c0",
          count: 6,
          durationMs: 5200,
        },
        {
          id: "sleep-face-develop",
          triggerFlag: "bell_pressed",
          type: "package_sleep_face_develop",
          layer: "foreground",
          x: 245,
          y: 150,
          width: 760,
          height: 240,
          color: "#2f3a4c",
          secondaryColor: "#d9e6f6",
          count: 18,
          durationMs: 4800,
        },
        {
          id: "receipt-unroll",
          triggerFlag: "bell_pressed",
          type: "receipt_paper_unroll",
          layer: "foreground",
          x: 640,
          y: 286,
          width: 540,
          height: 154,
          color: "#ffffff",
          secondaryColor: "#dbe4f2",
          count: 1,
          durationMs: 5000,
        }
      ],
      collectibles: [],
      exit: {
        x: 1160,
        range: 80,
        disabled: true,
        label: "玻璃门",
        message: "门外暂时只有深夜反光。",
        requiresFlag: "receipt_followed",
        requiresMessage: "沿着收据路走到门前。"
      }
    },
    {
      id: "receipt-door-threshold",
      name: "门框里的第二间店",
      objective: "在门槛处看清：门外不是街道，而是更白的一模一样便利店。",
      width: 960,
      groundY: 430,
      startX: 120,
      palette: thresholdPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "white-cast", kind: "lights", x: 0, y: 0, width: 960, height: 200, color: "#ffffff", opacity: 0.72 },
          { id: "door-shadow", kind: "ridge", x: 40, y: 84, width: 880, height: 350, color: "#2a3344", opacity: 0.35 }
        ],
      },
      tileLayers: [
        {
          id: "threshold-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-th", tile: "wet_tile", x: 0, y: 416, columns: 30, rows: 4 }
          ],
        }
      ],
      objects: [
        {
          id: "threshold-store-system",
          sprite: "convenience_store_room_system",
          layer: "world",
          label: "门框阈限系统",
          x: 0,
          y: 28,
          width: 960,
          height: 442,
          message: "门外不是街道。另一间更白的便利店嵌在门框里。铃声还在里面响。",
        },
        {
          id: "loop-observe",
          sprite: "cash_register_audio_marker",
          layer: "foreground",
          label: "回响铃声",
          x: 610,
          y: 220,
          width: 88,
          height: 88,
          message: "铃声从那间重复的店里继续回响。",
          interaction: {
            triggerFlag: "loop_observed",
            message: "你看见同样的收银台、同样的小铃、同样空无店员。循环闭合了。",
            repeatMessage: "你看见同样的收银台、同样的小铃、同样空无店员。循环闭合了。",
          }
        }
      ],
      effects: [
        {
          id: "duplicate-whitening",
          triggerFlag: "receipt_followed",
          type: "duplicate_store_whitening",
          layer: "backdrop",
          x: 160,
          y: 70,
          width: 700,
          height: 310,
          color: "#ffffff",
          secondaryColor: "#dce9ff",
          count: 3,
          durationMs: 4200,
        },
        {
          id: "bell-resonance-echo",
          triggerFlag: "receipt_followed",
          type: "bell_resonance_lines",
          layer: "foreground",
          x: 594,
          y: 210,
          width: 120,
          height: 96,
          color: "#f8fcff",
          secondaryColor: "#b7cbe6",
          count: 3,
          durationMs: 5000,
        },
        {
          id: "white-light-overlay",
          triggerFlag: "receipt_followed",
          type: "white_light_overlay",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 960,
          height: 430,
          color: "#ffffff",
          secondaryColor: "#e8f1ff",
          count: 1,
          durationMs: 3600,
        }
      ],
      collectibles: [],
      exit: {
        x: 850,
        range: 90,
        label: "继续向前",
        message: "你将再次走进同样的便利店，铃声不会停。"
      }
    }
  ],
  endings: [
    {
      id: "loop-ending",
      title: "白色收据路的循环",
      text: "你走到门外，却只走进更白的一间同样便利店。铃声仍在里面响，像从未有人来过。"
    }
  ]
};
