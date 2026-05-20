import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const classroomPalette: PixelDreamV2Palette = {
  skyTop: "#0d1220",
  skyBottom: "#1a2033",
  far: "#22283a",
  mid: "#353f57",
  tileDark: "#2a1f1a",
  tileMid: "#4a372d",
  tileLight: "#705440",
  accent: "#d8e4ff",
  glow: "#b7c8ff",
  shadow: "#090b12",
  text: "#e7ecff"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-v2",
  title: "Music Classroom Stair Keys v6.2",
  subtitle: "夜晚旧小学音乐教室里，琴键把边界改写成可攀的阈限。",
  player: {
    label: "我",
    startLevelId: "night-music-classroom"
  },
  levels: [
    {
      id: "night-music-classroom",
      name: "夜音乐教室",
      objective: "触摸自弹钢琴，让白键伸成窄梯并爬到高窗前。",
      width: 1440,
      groundY: 430,
      startX: 220,
      palette: classroomPalette,
      background: {
        stars: 28,
        parallax: [
          { id: "night-ridge", kind: "ridge", x: 0, y: 150, width: 1440, height: 240, color: "#151a29", opacity: 0.55 },
          { id: "window-glow", kind: "lights", x: 930, y: 120, width: 360, height: 210, color: "#9fb3ff", opacity: 0.2 },
          { id: "far-school", kind: "cloud", x: 760, y: 180, width: 520, height: 140, color: "#1c2436", opacity: 0.45 }
        ]
      },
      tileLayers: [
        {
          id: "classroom-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 430, columns: 45, rows: 4 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-stair-step-01", x: 560, y: 420, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-02", x: 598, y: 409, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-03", x: 636, y: 398, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-04", x: 674, y: 387, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-05", x: 712, y: 376, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-06", x: 750, y: 365, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-07", x: 788, y: 354, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-08", x: 826, y: 343, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-09", x: 864, y: 332, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-10", x: 902, y: 321, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-11", x: 940, y: 310, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-12", x: 978, y: 299, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-13", x: 1016, y: 288, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-14", x: 1054, y: 277, width: 52, visibleWhenFlag: "piano_touched" },
        { id: "key-stair-step-15", x: 1092, y: 266, width: 52, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-classroom-system",
          sprite: "music_classroom_window_piano_system",
          layer: "world",
          label: "夜晚旧音乐教室系统",
          x: 40,
          y: 70,
          width: 1320,
          height: 390,
          message: "旧木地板、黑板、高窗与落尘立式钢琴被同一片夜色压住；琴键正一枚一枚自己按下。"
        },
        {
          id: "piano-touch-hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触摸钢琴",
          x: 505,
          y: 298,
          width: 168,
          height: 92,
          message: "你把手放在自弹的键沿上。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "白键没有弹回，而是连着相邻键慢慢向窗户拉长；黑板上的粉笔音符开始爬进五线谱。",
            repeatMessage: "白键没有弹回，而是连着相邻键慢慢向窗户拉长；黑板上的粉笔音符开始爬进五线谱。",}
        },
        {
          id: "blackboard-observe-hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "观察黑板",
          x: 760,
          y: 150,
          width: 240,
          height: 110,
          message: "黑板右侧散着粉笔音符，五线谱还是空的。",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "你盯着板面，粉笔屑静静挂在托盘边。",
            repeatMessage: "你盯着板面，粉笔屑静静挂在托盘边。",}
        },
        {
          id: "window-observe-hotspot",
          sprite: "window_observe_hotspot",
          layer: "foreground",
          label: "观察高窗",
          x: 1030,
          y: 125,
          width: 250,
          height: 180,
          message: "窗外 playground 低暗安静，秋千架和栏杆压在窗框下半格。",
          interaction: {
            triggerFlag: "window_observed",
            message: "窗框把外面的黑暗切成几格，像还没开灯的舞台。",
            repeatMessage: "窗框把外面的黑暗切成几格，像还没开灯的舞台。",}
        },
        {
          id: "key-stair-climb-hotspot",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "沿白键窄梯爬向窗边",
          x: 1015,
          y: 256,
          width: 160,
          height: 88,
          message: "你踩上变长的白键，地板在身后慢慢下沉。",
          visibleWhenFlag: "piano_touched",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            message: "你停在窗台前的高处；窗框后，playground 像安静剧场舞台一样被托起。",
            repeatMessage: "你停在窗台前的高处；窗框后，playground 像安静剧场舞台一样被托起。",
            transitionDelayMs: 3000
          }
        }
      ],
      effects: [
        {
          id: "single-key-press-rhythm",
          triggerFlag: "initial",
          type: "single_key_press_rhythm",
          layer: "foreground",
          x: 500,
          y: 286,
          width: 190,
          height: 72,
          color: "#dbe5ff",
          secondaryColor: "#2a334d",
          count: 6,
          durationMs: 4200
        },
        {
          id: "key-stair-extension",
          triggerFlag: "piano_touched",
          type: "key_stair_extension",
          layer: "foreground",
          x: 610,
          y: 248,
          width: 560,
          height: 170,
          color: "#f0f3ff",
          secondaryColor: "#1d2332",
          count: 14,
          durationMs: 3600
        },
        {
          id: "chalk-staff-crawl",
          triggerFlag: "piano_touched",
          type: "chalk_staff_crawl",
          layer: "foreground",
          x: 730,
          y: 138,
          width: 330,
          height: 135,
          color: "#e2ecff",
          secondaryColor: "#7f8ea8",
          count: 10,
          durationMs: 3400
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 980,
          y: 110,
          width: 300,
          height: 220,
          color: "#37435f",
          secondaryColor: "#9db1d9",
          count: 5,
          durationMs: 3600
        },
        {
          id: "floor-left-behind-parallax",
          triggerFlag: "key_stair_climbed",
          type: "floor_left_behind_parallax",
          layer: "foreground",
          x: 420,
          y: 300,
          width: 520,
          height: 130,
          color: "#5e4637",
          secondaryColor: "#241b16",
          count: 4,
          durationMs: 3000
        }
      ],
      collectibles: [],
      exit: {
        x: 1090,
        range: 130,
        label: "停在窗边阈限",
        message: "你站在琴键楼梯高处，身后教室地板留在下方；窗框后，playground 已安静升起。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先触摸钢琴并沿白键窄梯爬到窗边。"
      }
    }
  ],
  endings: [
    {
      id: "raised-playground-threshold",
      title: "窗框里的安静舞台",
      text: "你没有离开教室。白键仍从钢琴伸向窗前，木地板退在身后。窗框把升起的 playground 切成舞台般的几格夜色。"
    }
  ]
};
