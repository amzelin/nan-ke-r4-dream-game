import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0c1022",
  skyBottom: "#1a1f33",
  far: "#20263b",
  mid: "#2a3147",
  tileDark: "#3a2f2a",
  tileMid: "#5a4a40",
  tileLight: "#7a6758",
  accent: "#c8d8ff",
  glow: "#b7c9ff",
  shadow: "#0a0d18",
  text: "#e8ecff"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-source-grown-local-v2",
  title: "音乐教室琴键楼梯 v6.2 源生成 local",
  subtitle: "夜里，白键从琴身长成窄梯，窗外操场静静升成舞台。",
  player: {
    label: "独自的你",
    startLevelId: "night-music-room"
  },
  levels: [
    {
      id: "night-music-room",
      name: "夜晚旧小学音乐教室",
      objective: "触摸自弹钢琴，沿白键窄梯爬到高窗前。",
      width: 1440,
      groundY: 432,
      startX: 220,
      palette,
      background: {
        stars: 10,
        parallax: [
          { id: "night-far", kind: "ridge", x: 0, y: 70, width: 1440, height: 220, color: "#131a2e", opacity: 0.5 },
          { id: "room-shadow", kind: "lights", x: 0, y: 180, width: 1440, height: 240, color: "#101426", opacity: 0.45 },
          { id: "window-glow-band", kind: "nebula", x: 760, y: 88, width: 620, height: 180, color: "#2a3555", opacity: 0.35 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 432, columns: 45, rows: 4 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-step-1", x: 430, y: 412, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 495, y: 394, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 560, y: 376, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 625, y: 358, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 690, y: 340, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 755, y: 322, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 820, y: 304, width: 62, height: 10, visibleWhenFlag: "piano_touched" },
        { id: "key-step-8", x: 885, y: 286, width: 70, height: 10, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "hero-room-system",
          sprite: "music_room_piano_window_system",
          layer: "world",
          label: "音乐教室系统",
          x: 70,
          y: 86,
          width: 1240,
          height: 360,
          message: "后墙上的黑板、高窗和落灰立式钢琴都在夜里沉着不动。"
        },
        {
          id: "piano_touch_hotspot",
          sprite: "transparent_piano_touch_hotspot",
          layer: "foreground",
          label: "触摸钢琴白键",
          x: 390,
          y: 340,
          width: 170,
          height: 86,
          message: "你把手放上去，冰凉白键正一键一键自己落下又弹起。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "白键前缘从琴壳处慢慢抽长，一级一级接成窄梯。",
            repeatMessage: "白键已连着琴身伸出，窄梯还在低声颤动。"
          }
        },
        {
          id: "blackboard_observe_hotspot",
          sprite: "transparent_blackboard_observe_hotspot",
          layer: "foreground",
          label: "看黑板",
          x: 600,
          y: 176,
          width: 300,
          height: 128,
          message: "粉笔灰贴在旧黑板上，几个音符像在等什么。",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "你盯着黑板，音符悄悄开始往五线谱上爬。",
            repeatMessage: "五线谱已经朝高窗偏过去，像在指路。"
          }
        },
        {
          id: "key_stair_climb_hotspot",
          sprite: "transparent_key_stair_climb_hotspot",
          layer: "foreground",
          label: "沿白键窄梯上行",
          x: 520,
          y: 250,
          width: 460,
          height: 170,
          message: "每一步都踩在发白的键面上，教室地板慢慢落在身后。",
          visibleWhenFlag: "piano_touched",
          hiddenWhenFlag: "keys_climbed",
          interaction: {
            triggerFlag: "keys_climbed",
            message: "黑板音符爬成指向窗户的五线谱，窗外操场在线条里升成安静舞台。",
            repeatMessage: "你已经站上高处，窗外舞台安静地悬在窗框中。"
          }
        },
        {
          id: "window_look_hotspot",
          sprite: "transparent_window_look_hotspot",
          layer: "foreground",
          label: "窗前观察",
          x: 900,
          y: 222,
          width: 160,
          height: 110,
          message: "厚窗框压住上升后的舞台边，原木地板低低地远在身后。",
          visibleWhenFlag: "keys_climbed",
          interaction: {
            triggerFlag: "window_seen",
            message: "你不再前进，只看着窗外舞台停在夜色里。",
            repeatMessage: "安静没有结束，钢琴仍在后方一键一键自弹。"
          }
        }
      ],
      effects: [
        {
          id: "key-press-dust-tremor",
          triggerFlag: "piano_observed",
          type: "key_press_dust_tremor",
          layer: "foreground",
          x: 382,
          y: 322,
          width: 190,
          height: 108,
          color: "#c6baa8",
          secondaryColor: "#8d7f73",
          count: 18,
          durationMs: 2600
        },
        {
          id: "white-key-stair-growth",
          triggerFlag: "piano_touched",
          type: "white_key_stair_growth",
          layer: "foreground",
          x: 420,
          y: 274,
          width: 560,
          height: 166,
          color: "#ece9e0",
          secondaryColor: "#262626",
          count: 8,
          durationMs: 3600
        },
        {
          id: "chalk-staff-crawl",
          triggerFlag: "keys_climbed",
          type: "chalk_staff_crawl",
          layer: "foreground",
          x: 610,
          y: 172,
          width: 360,
          height: 130,
          color: "#ddd7cd",
          secondaryColor: "#9a9387",
          count: 14,
          durationMs: 3000
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "keys_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 860,
          y: 112,
          width: 330,
          height: 220,
          color: "#2b3550",
          secondaryColor: "#6d7ea3",
          count: 6,
          durationMs: 4200
        }
      ],
      collectibles: [],
      exit: {
        x: 930,
        range: 90,
        label: "停在窗前",
        message: "你站在琴键楼梯高处，窗外操场已升成安静舞台。",
        requiresFlag: "window_seen",
        requiresMessage: "先沿白键窄梯到窗前，看见外面升起。"
      }
    }
  ],
  endings: [
    {
      id: "terminal-window-stage-still",
      title: "窗框内的安静舞台",
      text: "白键楼梯仍连着落灰钢琴，夜教室地板低低留在你身后。窗外操场像舞台一样升着，没有掌声，也没有解释。"
    }
  ]
};
