import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0b1020",
  skyBottom: "#1a2238",
  far: "#20263a",
  mid: "#3a2f2a",
  tileDark: "#2a1f1b",
  tileMid: "#4a352c",
  tileLight: "#6a4d3f",
  accent: "#e8e2c8",
  glow: "#b7c9ff",
  shadow: "#0a0a12",
  text: "#f0f2ff"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-rooted-origin-v2",
  title: "音乐教室琴键楼梯 v6.2 rooted origin",
  subtitle: "夜里旧教室里，白键从琴身长成通往高窗的窄梯。",
  player: {
    label: "独自的学生",
    startLevelId: "night-music-room"
  },
  levels: [
    {
      id: "night-music-room",
      name: "夜晚旧小学音乐教室",
      objective: "触摸自弹钢琴，沿白键楼梯上到高窗前。",
      width: 1440,
      groundY: 430,
      startX: 180,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "room-back-wall", kind: "ridge", x: 0, y: 70, width: 1440, height: 280, color: "#1c1b26", opacity: 1 },
          { id: "window-dark-yard", kind: "lights", x: 930, y: 105, width: 420, height: 170, color: "#0f1322", opacity: 0.9 },
          { id: "yard-horizon", kind: "ridge", x: 960, y: 205, width: 360, height: 40, color: "#1f2638", opacity: 0.8 },
          { id: "floor-falloff", kind: "ridge", x: 0, y: 360, width: 1440, height: 180, color: "#241912", opacity: 1 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 430, columns: 45, rows: 4 }
          ]
        },
        {
          id: "rear-platforms",
          tileSize: 16,
          tiles: [
            { id: "chalk-ledge", tile: "platform", x: 500, y: 238, columns: 20, rows: 1 },
            { id: "window-ledge", tile: "platform", x: 980, y: 256, columns: 18, rows: 1 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-root-1", x: 530, y: 398, width: 42, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 574, y: 388, width: 44, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 620, y: 376, width: 46, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 668, y: 362, width: 48, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 718, y: 346, width: 50, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 770, y: 328, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 824, y: 308, width: 54, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-8", x: 880, y: 286, width: 56, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key-step-9", x: 938, y: 262, width: 58, height: 8, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-room-system",
          sprite: "music_room_key_stair_system",
          layer: "world",
          label: "音乐教室系统",
          x: 40,
          y: 50,
          width: 1320,
          height: 430,
          message: "旧木地板、黑板、高窗和立式钢琴都在同一条轴线上。"
        },
        {
          id: "piano-touch-hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触摸钢琴",
          x: 500,
          y: 290,
          width: 170,
          height: 140,
          message: "你把手放上去，白键像被看不见的手依次拉长。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "键盘前缘松开，白键从琴身里一节节伸出，黑板上粉笔音符向高窗爬去。",
            repeatMessage: "白键楼梯已从原键盘长出，根部仍嵌在琴身里。"
          }
        },
        {
          id: "blackboard-observe-hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "看黑板",
          x: 700,
          y: 155,
          width: 250,
          height: 110,
          message: "粉笔音符还散着，像在等某个节拍。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "你盯着黑板，粉尘在谱线边抖动，音符像要爬起来。",
            repeatMessage: "黑板仍静着，音符没有离开它的边框。"
          }
        },
        {
          id: "window-end-hotspot",
          sprite: "window_end_hotspot",
          layer: "foreground",
          label: "窗前观察",
          x: 960,
          y: 214,
          width: 136,
          height: 90,
          message: "你站到最高一枚白键旁，窗外黑暗操场在窗框里抬升。",
          visibleWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "key_stair_climbed",
            message: "操场边线和栏杆缓慢升到窗中央，像一座安静舞台；低处教室地板留在你身后。",
            repeatMessage: "舞台般的操场高度保持着，白键仍从钢琴根部接到你脚下。",
            transitionDelayMs: 2600
          }
        }
      ],
      effects: [
        {
          id: "single-key-self-play",
          triggerFlag: "initial",
          type: "single_key_self_play",
          layer: "foreground",
          x: 510,
          y: 302,
          width: 180,
          height: 105,
          color: "#ddd7be",
          secondaryColor: "#5d5248",
          count: 9,
          durationMs: 2600
        },
        {
          id: "white-keys-stretch-stair",
          triggerFlag: "piano_touched",
          type: "white_keys_stretch_stair",
          layer: "foreground",
          x: 528,
          y: 248,
          width: 480,
          height: 170,
          color: "#f2edd9",
          secondaryColor: "#2a2a2f",
          count: 9,
          durationMs: 3600
        },
        {
          id: "chalk-notes-to-staff",
          triggerFlag: "piano_touched",
          type: "chalk_notes_to_staff",
          layer: "backdrop",
          x: 690,
          y: 132,
          width: 350,
          height: 130,
          color: "#e6e8f8",
          secondaryColor: "#b8c0df",
          count: 14,
          durationMs: 3400
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 968,
          y: 112,
          width: 330,
          height: 170,
          color: "#3e4a69",
          secondaryColor: "#a5b1d8",
          count: 3,
          durationMs: 4200
        }
      ],
      collectibles: [],
      exit: {
        x: 1020,
        range: 80,
        label: "停在窗前",
        message: "你停在键梯高处，窗外操场像无声舞台抬起，教室地板已远远落在身后。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先让白键长成楼梯并爬到窗前。"
      }
    }
  ],
  endings: [
    {
      id: "window-threshold-held",
      title: "窗框里的静音舞台",
      text: "白键楼梯仍连着立式钢琴。你站在高处，窗外操场被窗框裁成升起的舞台，身后那块教室地板像留在另一个高度。"
    }
  ]
};
