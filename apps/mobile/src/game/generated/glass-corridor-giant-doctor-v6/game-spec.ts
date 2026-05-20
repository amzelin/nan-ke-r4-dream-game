import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const corridorPalette: PixelDreamV2Palette = {
  skyTop: "#6b5f8f",
  skyBottom: "#f29a6a",
  far: "#5e6a7c",
  mid: "#7f8ea3",
  tileDark: "#7c8791",
  tileMid: "#aeb8c2",
  tileLight: "#d8e0e8",
  accent: "#b44a4a",
  glow: "#dfe8ff",
  shadow: "#2b3140",
  text: "#eaf0f8"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "glass-corridor-giant-doctor-v6-v2",
  title: "玻璃连廊巨人校医",
  subtitle: "狭窄玻璃连廊把学校和医院缝在一起",
  player: {
    label: "你",
    startLevelId: "glass-corridor-core"
  },
  levels: [
    {
      id: "glass-corridor-core",
      name: "玻璃连廊",
      objective: "按下叫号机，观察连廊如何被改写",
      width: 1500,
      groundY: 432,
      startX: 120,
      palette: corridorPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "dusk-ridge", kind: "ridge", x: 0, y: 180, width: 1500, height: 220, color: "#5e6a7c", opacity: 0.42 },
          { id: "field-glow", kind: "nebula", x: 0, y: 210, width: 1500, height: 180, color: "#f29a6a", opacity: 0.22 },
          { id: "building-lights", kind: "lights", x: 40, y: 170, width: 1420, height: 120, color: "#dfe8ff", opacity: 0.2 }
        ]
      },
      tileLayers: [
        {
          id: "corridor-floor-base",
          tileSize: 32,
          tiles: [
            { id: "floor-strip", tile: "wet_tile", x: 0, y: 432, columns: 47, rows: 3 }
          ]
        },
        {
          id: "walk-mask",
          tileSize: 32,
          tiles: [
            { id: "walk-lane", tile: "platform", x: 0, y: 400, columns: 47, rows: 1 }
          ]
        }
      ],
      objects: [
        {
          id: "glass-corridor-system-main",
          sprite: "glass_corridor_system",
          layer: "world",
          label: "玻璃连廊系统",
          x: 0,
          y: 24,
          width: 1500,
          height: 470,
          message: "窄连廊两侧都是玻璃，外面傍晚操场上，巨大的校医正慢慢弯腰看门牌。"
        },
        {
          id: "glass-giant-inspect",
          sprite: "glass_giant_inspect_hotspot",
          layer: "foreground",
          label: "玻璃外的巨人校医",
          x: 300,
          y: 150,
          width: 360,
          height: 210,
          message: "她高得像教学楼，白大褂在风里像挂在楼上的帆。",
          interaction: {
            triggerFlag: "giant_bent_watching_numbers",
            message: "她隔着玻璃继续低头，视线沿每一扇门号码慢慢扫过去。",
            repeatMessage: "她隔着玻璃继续低头，视线沿每一扇门号码慢慢扫过去。",
          }
        },
        {
          id: "bed-pass-observe",
          sprite: "corridor_floor_walk_mask",
          layer: "foreground",
          label: "滑过的空病床",
          x: 440,
          y: 350,
          width: 320,
          height: 88,
          message: "连廊里一排空病床自己从左边滑过，床单拖地像雪。",
          hiddenWhenFlag: "bed_passed",
          interaction: {
            triggerFlag: "bed_passed",
            message: "床轮擦着地砖向右滑走，只留下一道短暂的白色拖痕。",
            repeatMessage: "床轮擦着地砖向右滑走，只留下一道短暂的白色拖痕。",
          }
        },
        {
          id: "call-machine-hotspot",
          sprite: "call_machine_hotspot",
          layer: "foreground",
          label: "墙上叫号机",
          x: 790,
          y: 262,
          width: 108,
          height: 132,
          message: "暗红数字窗轻轻抖动，按钮微凸在墙面上。",
          hiddenWhenFlag: "call_pressed",
          interaction: {
            triggerFlag: "call_pressed",
            message: "你按下叫号机。提示音压低回响，门牌翻页轴同时启动。",
            repeatMessage: "你按下叫号机。提示音压低回响，门牌翻页轴同时启动。",
          }
        },
        {
          id: "door-number-inspect-pre",
          sprite: "door_number_inspect_hotspot",
          layer: "foreground",
          label: "门牌号码",
          x: 925,
          y: 232,
          width: 260,
          height: 120,
          message: "一排门牌在玻璃和门框间排开，号码还保持原先顺序。",
          hiddenWhenFlag: "numbers_flipped",
          interaction: {
            triggerFlag: "numbers_flipped",
            message: "整排门牌围绕上沿小轴同步翻面，号码被替换成陌生序列。",
            repeatMessage: "整排门牌围绕上沿小轴同步翻面，号码被替换成陌生序列。",
            requiresFlag: "call_pressed",
            requiresMessage: "先按下叫号机，门牌才会一起翻面。"
          }
        },
        {
          id: "door-number-inspect-post",
          sprite: "door_number_inspect_hotspot",
          layer: "foreground",
          label: "翻面的门牌",
          x: 925,
          y: 232,
          width: 260,
          height: 120,
          message: "翻后的门牌定格下来，原本的号码秩序已经被改写。",
          visibleWhenFlag: "numbers_flipped"
        },
        {
          id: "end-door-threshold-hotspot",
          sprite: "end_door_threshold_hotspot",
          layer: "foreground",
          label: "尽头门槛",
          x: 1320,
          y: 252,
          width: 150,
          height: 176,
          message: "门外还是操场空气与边线，但门槛外地面正变成医院方砖。",
          interaction: {
            triggerFlag: "playground_tiles_hospital",
            message: "门板缓慢半开，橙紫晚光仍在，地砖却从门槛向外一格格医院化。",
            repeatMessage: "门板缓慢半开，橙紫晚光仍在，地砖却从门槛向外一格格医院化。",
            requiresFlag: "call_pressed",
            requiresMessage: "先让叫号机改写连廊，再去看尽头门。"
          }
        }
      ],
      effects: [
        {
          id: "evening-reflection-loop",
          triggerFlag: "scene_start",
          type: "mist",
          layer: "backdrop",
          x: 0,
          y: 120,
          width: 1500,
          height: 250,
          color: "#dfe8ff",
          secondaryColor: "#f29a6a",
          count: 26,
          durationMs: 3800
        },
        {
          id: "white-coat-sail-wind",
          triggerFlag: "giant_bent_watching_numbers",
          type: "wind",
          layer: "foreground",
          x: 180,
          y: 80,
          width: 880,
          height: 240,
          color: "#eaf0f8",
          secondaryColor: "#bfc9d8",
          count: 22,
          durationMs: 4200
        },
        {
          id: "bed-sheet-snow-drag",
          triggerFlag: "bed_passed",
          type: "shimmer",
          layer: "foreground",
          x: 420,
          y: 352,
          width: 400,
          height: 92,
          color: "#f6fbff",
          secondaryColor: "#dfe8ff",
          count: 18,
          durationMs: 2400
        },
        {
          id: "number-plate-flip-sync",
          triggerFlag: "numbers_flipped",
          type: "pulse",
          layer: "foreground",
          x: 900,
          y: 214,
          width: 310,
          height: 150,
          color: "#b44a4a",
          secondaryColor: "#dfe8ff",
          count: 14,
          durationMs: 2000
        },
        {
          id: "giant-eye-glass-press",
          triggerFlag: "call_pressed",
          type: "vignette",
          layer: "foreground",
          x: 120,
          y: 56,
          width: 1040,
          height: 306,
          color: "#2b3140",
          secondaryColor: "#dfe8ff",
          count: 1,
          durationMs: 3600
        },
        {
          id: "playground-hospital-tile-rewrite",
          triggerFlag: "playground_tiles_hospital",
          type: "scan",
          layer: "foreground",
          x: 1290,
          y: 334,
          width: 210,
          height: 118,
          color: "#d8e0e8",
          secondaryColor: "#7c8791",
          count: 16,
          durationMs: 3200
        }
      ],
      collectibles: [],
      exit: {
        x: 1428,
        range: 62,
        label: "停在门槛前",
        message: "玻璃上仍压着巨大的眼睛，门外是操场空气和医院地砖。",
        requiresFlag: "playground_tiles_hospital",
        requiresMessage: "先按下叫号机并看见门外地砖改写。"
      }
    }
  ],
  endings: [
    {
      id: "terminal-threshold",
      title: "门外仍是操场",
      text: "尽头门半开着。跑道边线还在晚光里，脚下却延伸出医院地砖。巨大的眼睛隔着玻璃不移开，连廊把学校和医院缝在同一口呼吸里。"
    }
  ]
};
