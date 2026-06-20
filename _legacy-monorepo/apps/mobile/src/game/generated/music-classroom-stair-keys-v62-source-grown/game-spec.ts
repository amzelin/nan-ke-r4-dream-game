import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0b1220",
  skyBottom: "#1a2233",
  far: "#253049",
  mid: "#3a2f2b",
  tileDark: "#2b211e",
  tileMid: "#5a463f",
  tileLight: "#8a6e63",
  accent: "#d9d2b6",
  glow: "#b7c8ff",
  shadow: "#120f14",
  text: "#e8e3d6"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-source-grown-v2",
  title: "音乐教室琴键楼梯 v6.2 源生成",
  subtitle: "夜教室里，白键生长成通向高窗的窄阶",
  player: {
    label: "独自的你",
    startLevelId: "night-music-room-key-stair"
  },
  levels: [
    {
      id: "night-music-room-key-stair",
      name: "夜晚旧小学音乐教室",
      objective: "触摸自弹钢琴，沿白键楼梯走到高窗下缘",
      width: 1360,
      groundY: 432,
      startX: 180,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "room-wall", kind: "ridge", x: 0, y: 40, width: 1360, height: 300, color: "#1d2029", opacity: 0.95 },
          { id: "window-cold", kind: "lights", x: 930, y: 70, width: 260, height: 150, color: "#233044", opacity: 0.85 },
          { id: "far-yard", kind: "ridge", x: 960, y: 180, width: 300, height: 170, color: "#1a1f2d", opacity: 0.9 },
          { id: "floor-perspective", kind: "ridge", x: 0, y: 320, width: 1360, height: 220, color: "#2d2422", opacity: 1 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-strip", tile: "wood_floor", x: 0, y: 416, columns: 43, rows: 4 }
          ]
        },
        {
          id: "rear-band",
          tileSize: 32,
          tiles: [
            { id: "rear-shadow", tile: "platform", x: 0, y: 352, columns: 43, rows: 2 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-step-1", x: 500, y: 410, width: 90, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 590, y: 392, width: 88, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 678, y: 372, width: 86, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 764, y: 350, width: 84, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 848, y: 328, width: 82, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 930, y: 306, width: 80, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 1010, y: 286, width: 78, height: 10, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-room-compositor",
          sprite: "music_room_piano_window_system",
          layer: "world",
          label: "夜晚音乐教室系统",
          x: 80,
          y: 66,
          width: 1210,
          height: 390,
          message: "落灰立式钢琴压在教室中央，黑板和高窗都被它牵住。",
          softObstacle: true
        },
        {
          id: "piano_touch_hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "琴键前缘",
          x: 488,
          y: 372,
          width: 160,
          height: 58,
          message: "无人演奏，单音却一枚一枚落下。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "你把手放上去，白键从原键排慢慢向外拉长并抬起。",
            repeatMessage: "你把手放上去，白键从原键排慢慢向外拉长并抬起。",}
        },
        {
          id: "blackboard_observe_hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "黑板谱线",
          x: 300,
          y: 148,
          width: 260,
          height: 100,
          message: "粉笔音符散在板面，像在等某个节拍。",
          hiddenWhenFlag: "blackboard_observed",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "音符贴着五线谱缓慢爬行，最后在末端指向高窗。",
            repeatMessage: "音符贴着五线谱缓慢爬行，最后在末端指向高窗。",}
        },
        {
          id: "window_reach_hotspot",
          sprite: "window_reach_hotspot",
          layer: "foreground",
          label: "高窗下缘",
          x: 1008,
          y: 238,
          width: 136,
          height: 92,
          message: "窗框很冷，外面还是低暗操场。",
          interaction: {
            triggerFlag: "key_stair_climbed",
            requiresFlag: "piano_touched",
            requiresMessage: "白键还没长成可走的窄阶。",
            message: "你站上键阶靠窗端，窗外操场在框内缓缓升成安静舞台。",
            repeatMessage: "你站上键阶靠窗端，窗外操场在框内缓缓升成安静舞台。",}
        }
      ],
      effects: [
        {
          id: "self-play-key-pulse",
          triggerFlag: "initial",
          type: "self_playing_key_pulse",
          layer: "foreground",
          x: 472,
          y: 350,
          width: 196,
          height: 82,
          color: "#d8cfb3",
          secondaryColor: "#1a1312",
          count: 8,
          durationMs: 2600
        },
        {
          id: "dust-shiver",
          triggerFlag: "initial",
          type: "dust_and_key_shiver_overlay",
          layer: "foreground",
          x: 452,
          y: 322,
          width: 232,
          height: 116,
          color: "#b2a78f",
          secondaryColor: "#5b5146",
          count: 18,
          durationMs: 2200
        },
        {
          id: "white-key-growth",
          triggerFlag: "piano_touched",
          type: "white_key_stretch_growth",
          layer: "foreground",
          x: 492,
          y: 268,
          width: 612,
          height: 168,
          color: "#eee5cc",
          secondaryColor: "#1b1718",
          count: 7,
          durationMs: 4200
        },
        {
          id: "chalk-crawl",
          triggerFlag: "blackboard_observed",
          type: "chalk_staff_crawl",
          layer: "foreground",
          x: 282,
          y: 132,
          width: 690,
          height: 148,
          color: "#ddd6bf",
          secondaryColor: "#8b816b",
          count: 15,
          durationMs: 3600
        },
        {
          id: "yard-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 946,
          y: 94,
          width: 268,
          height: 240,
          color: "#2a3244",
          secondaryColor: "#0f131b",
          count: 6,
          durationMs: 4200
        }
      ],
      collectibles: [],
      exit: {
        x: 1068,
        range: 96,
        label: "停在高处",
        message: "你停在连着钢琴的白键楼梯高处，身后教室地板远落，窗外已是安静舞台。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先沿白键楼梯靠近高窗。"
      }
    }
  ],
  endings: [
    {
      id: "stair-window-stage-terminal",
      title: "窗框里的舞台",
      text: "你没有离开教室。白键仍插在钢琴里，像从同一排键上长出的窄阶。地板留在身后，窗外操场静静抬成舞台，单音还在慢慢落下。"
    }
  ]
};
