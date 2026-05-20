import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const classroomPalette: PixelDreamV2Palette = {
  skyTop: "#0d1220",
  skyBottom: "#1a2032",
  far: "#1e2740",
  mid: "#2f3b58",
  tileDark: "#2a1f1a",
  tileMid: "#4b382d",
  tileLight: "#6f5646",
  accent: "#c9d6ff",
  glow: "#f5e6a8",
  shadow: "#0a0b12",
  text: "#e8ecff"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-continuous-v2",
  title: "Music Classroom Stair Keys v6.2 Continuous",
  subtitle: "夜晚旧音乐教室里，白键慢慢长成通往高窗的窄梯。",
  player: {
    label: "我",
    startLevelId: "night-music-classroom"
  },
  levels: [
    {
      id: "night-music-classroom",
      name: "夜晚旧小学音乐教室",
      objective: "触摸积灰立式钢琴，沿白键窄梯爬到高窗边观察窗外。",
      width: 1440,
      groundY: 430,
      startX: 190,
      palette: classroomPalette,
      background: {
        stars: 14,
        parallax: [
          { id: "night-far-ridge", kind: "ridge", x: 0, y: 170, width: 1440, height: 120, color: "#182238", opacity: 0.45 },
          { id: "window-glow-band", kind: "lights", x: 40, y: 120, width: 1360, height: 80, color: "#273451", opacity: 0.3 },
          { id: "room-shadow-mass", kind: "cloud", x: 0, y: 0, width: 1440, height: 240, color: "#0a0d18", opacity: 0.25 }
        ]
      },
      tileLayers: [
        {
          id: "classroom-floor",
          tileSize: 32,
          tiles: [
            { id: "wood-floor-main", tile: "wood_floor", x: 0, y: 430, columns: 45, rows: 4 }
          ]
        },
        {
          id: "rear-wall-band",
          tileSize: 32,
          tiles: [
            { id: "wall-dark-band", tile: "platform", x: 0, y: 250, columns: 45, rows: 6 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-step-1", x: 430, y: 404, width: 68, endY: 396, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 498, y: 388, width: 74, endY: 374, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 572, y: 368, width: 76, endY: 350, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 648, y: 344, width: 82, endY: 324, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 730, y: 318, width: 90, endY: 296, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 820, y: 290, width: 96, endY: 270, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 916, y: 266, width: 92, endY: 248, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-room-system",
          sprite: "music_room_key_stair_system",
          layer: "world",
          label: "夜间教室与钢琴窗景系统",
          x: 40,
          y: 70,
          width: 1320,
          height: 410,
          message: "整间旧音乐教室像一个安静剖面：左侧钢琴、后墙黑板、前景叠椅和右侧高窗。"
        },
        {
          id: "piano_touch_hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "积灰立式钢琴键盘",
          x: 412,
          y: 338,
          width: 132,
          height: 72,
          message: "一枚白键自己轻轻下沉又回弹，像在等你触碰。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "你按下积灰白键。整排白键从原键盘唇边一节节伸长，朝高窗搭成窄梯。",
            repeatMessage: "你按下积灰白键。整排白键从原键盘唇边一节节伸长，朝高窗搭成窄梯。",}
        },
        {
          id: "key_stair_climb_hotspot",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "白键窄梯",
          x: 730,
          y: 250,
          width: 290,
          height: 178,
          message: "白键顶面有清晰阴影，每一级都还连着原来的键盘排。",
          visibleWhenFlag: "piano_touched",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            requiresFlag: "piano_touched",
            requiresMessage: "白键还没有长出来，先去触摸钢琴。",
            message: "你沿着窄窄白键向上。窗框不动，窗外操场却像整块地台慢慢升起。",
            repeatMessage: "你沿着窄窄白键向上。窗框不动，窗外操场却像整块地台慢慢升起。",}
        },
        {
          id: "window_watch_hotspot",
          sprite: "window_watch_hotspot",
          layer: "foreground",
          label: "高窗边缘",
          x: 965,
          y: 186,
          width: 162,
          height: 92,
          message: "站在窗边，能同时看见下方教室木地板和被抬升到窗后的黑暗操场。",
          visibleWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "key_stair_climbed",
            requiresFlag: "piano_touched",
            requiresMessage: "先让白键伸成楼梯，再靠近高窗。",
            message: "你贴近窗框，远处操场线与栏杆继续上抬，像一座无声舞台停在夜里。",
            repeatMessage: "你贴近窗框，远处操场线与栏杆继续上抬，像一座无声舞台停在夜里。",}
        },
        {
          id: "blackboard_observe_hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "黑板粉笔痕",
          x: 640,
          y: 210,
          width: 210,
          height: 112,
          message: "粉笔音符正慢慢爬成五线谱，斜斜指向高窗那一侧。"
        }
      ],
      effects: [
        {
          id: "single_key_autoplay_motion",
          triggerFlag: "initial",
          type: "single_key_autoplay_motion",
          layer: "foreground",
          x: 410,
          y: 328,
          width: 150,
          height: 92,
          color: "#d8dce8",
          secondaryColor: "#2f2a26",
          count: 2,
          durationMs: 2800
        },
        {
          id: "white_key_stair_growth",
          triggerFlag: "piano_touched",
          type: "white_key_stair_growth",
          layer: "foreground",
          x: 418,
          y: 224,
          width: 640,
          height: 210,
          color: "#ece9df",
          secondaryColor: "#4f463d",
          count: 12,
          durationMs: 4200
        },
        {
          id: "chalk_staff_crawl",
          triggerFlag: "piano_touched",
          type: "chalk_staff_crawl",
          layer: "backdrop",
          x: 620,
          y: 190,
          width: 360,
          height: 120,
          color: "#d7dbe8",
          secondaryColor: "#8590ac",
          count: 10,
          durationMs: 3800
        },
        {
          id: "playground_stage_rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 900,
          y: 112,
          width: 360,
          height: 210,
          color: "#1f2a3f",
          secondaryColor: "#5f6f92",
          count: 4,
          durationMs: 3600
        }
      ],
      collectibles: [],
      exit: {
        x: 1060,
        range: 110,
        label: "停在窗边",
        message: "你站在白键尽头。教室还在脚下，窗外操场已升成静默舞台。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先沿白键窄梯爬到高窗，让窗外完成上升。"
      }
    }
  ],
  endings: [
    {
      id: "window-threshold-silence",
      title: "窗框里的静台",
      text: "你没有离开教室。白键仍扎根在旧钢琴上，窗外却抬成一块安静舞台，夜色停在不解释的高度。"
    }
  ]
};
