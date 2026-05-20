import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0c1120",
  skyBottom: "#1a2236",
  far: "#1b2433",
  mid: "#2b3647",
  tileDark: "#3a2e2a",
  tileMid: "#5a463d",
  tileLight: "#7b6353",
  accent: "#d6e6ff",
  glow: "#9fb7ff",
  shadow: "#0a0d14",
  text: "#e7edf8"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-aligned-v2",
  title: "Music Classroom Stair Keys v6.2 Aligned",
  subtitle: "夜里的旧小学音乐教室里，白键伸成通往高窗的窄阶。",
  player: {
    label: "独自一人",
    startLevelId: "night-music-room"
  },
  levels: [
    {
      id: "night-music-room",
      name: "夜晚音乐教室",
      objective: "触碰自弹钢琴，沿白键窄阶爬到高窗前观看升起的操场。",
      width: 1420,
      groundY: 430,
      startX: 210,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "room-shadow", kind: "ridge", x: 0, y: 70, width: 1420, height: 390, color: "#121826", opacity: 0.9 },
          { id: "window-night", kind: "lights", x: 980, y: 90, width: 320, height: 180, color: "#0a1020", opacity: 0.95 },
          { id: "far-yard", kind: "ridge", x: 980, y: 245, width: 320, height: 70, color: "#1a2334", opacity: 0.8 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "wood-main", tile: "wood_floor", x: 0, y: 430, columns: 45, rows: 4 }
          ]
        },
        {
          id: "rear-band",
          tileSize: 32,
          tiles: [
            { id: "rear-wall-band", tile: "platform", x: 0, y: 356, columns: 45, rows: 3 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-step-0", x: 454, y: 404, width: 56, visibleWhenFlag: "piano_touched" },
        { id: "key-step-1", x: 506, y: 392, width: 60, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 562, y: 380, width: 62, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 620, y: 368, width: 64, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 680, y: 356, width: 66, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 742, y: 344, width: 68, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 806, y: 332, width: 70, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 872, y: 320, width: 74, visibleWhenFlag: "piano_touched" },
        { id: "key-step-8", x: 940, y: 308, width: 78, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-room-system",
          sprite: "music_room_key_stair_system",
          layer: "world",
          label: "旧小学音乐教室系统",
          x: 40,
          y: 62,
          width: 1320,
          height: 398,
          message: "后墙黑板、高窗与落灰立式钢琴在同一壳体里，窗外操场沉在黑暗中。"
        },
        {
          id: "piano_touch_hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触碰白键",
          x: 430,
          y: 322,
          width: 110,
          height: 102,
          message: "单键在空教室里自己下沉回弹。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "你按上去，整排白键从琴口一节节向右前方拉长，根部仍插在琴身下沿。",
            repeatMessage: "白键已持续伸展成窄阶，黑键缝隙被一起拉开。"
          }
        },
        {
          id: "blackboard_observe_hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "看黑板",
          x: 620,
          y: 170,
          width: 300,
          height: 120,
          message: "黑板上有散乱粉笔痕。",
          hiddenWhenFlag: "blackboard_observed",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "粉笔音符开始缓慢爬行，拖出倾向高窗的五线谱箭头。",
            repeatMessage: "箭头已固定朝向高窗。"
          }
        },
        {
          id: "key_stair_climb_hotspot",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "沿白键窄阶上行",
          x: 900,
          y: 250,
          width: 130,
          height: 74,
          message: "阶顶在高窗下方，地板线被压到身后。",
          visibleWhenFlag: "piano_touched",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            message: "你踏上连着琴身的白键阶，抬高到窗下，窗外黑操场像台口一样慢慢升起。",
            repeatMessage: "你已站在阶顶，教室地板远在后下方。"
          }
        },
        {
          id: "window_watch_hotspot",
          sprite: "window_watch_hotspot",
          layer: "foreground",
          label: "看向高窗外",
          x: 994,
          y: 168,
          width: 168,
          height: 132,
          message: "窗框压着外沿，黑暗里有低低的操场边。",interaction: {
            triggerFlag: "key_stair_climbed",
            message: "操场边缘停在窗框中线，像安静舞台，白键楼梯仍牢牢连在钢琴上。",
            repeatMessage: "阈限维持着：窗外升起，教室留在后方。"
          }
        }
      ],
      effects: [
        {
          id: "single-key-depress-loop",
          triggerFlag: "piano_touched",
          type: "single_key_depress_loop",
          layer: "foreground",
          x: 430,
          y: 324,
          width: 116,
          height: 94,
          color: "#d7e5ff",
          secondaryColor: "#6f7fa8",
          count: 1,
          durationMs: 3200
        },
        {
          id: "white-key-stretch",
          triggerFlag: "piano_touched",
          type: "white_key_stretch_effect",
          layer: "foreground",
          x: 448,
          y: 296,
          width: 600,
          height: 132,
          color: "#f4f6fb",
          secondaryColor: "#1f2430",
          count: 12,
          durationMs: 4200
        },
        {
          id: "chalk-staff-crawl",
          triggerFlag: "blackboard_observed",
          type: "chalk_staff_crawl_effect",
          layer: "foreground",
          x: 620,
          y: 166,
          width: 324,
          height: 134,
          color: "#dde6ff",
          secondaryColor: "#96a8d4",
          count: 10,
          durationMs: 3600
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise_effect",
          layer: "backdrop",
          x: 980,
          y: 108,
          width: 320,
          height: 208,
          color: "#2a344a",
          secondaryColor: "#0f1626",
          count: 3,
          durationMs: 4400
        }
      ],
      collectibles: [],
      exit: {
        x: 1038,
        range: 110,
        label: "停在窗下阈限",
        message: "你站在白键阶顶，窗外操场抬到窗框中线，教室地板低低留在身后。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先让白键伸成窄阶并爬到窗下。"
      }
    }
  ],
  endings: [
    {
      id: "window-threshold-still",
      title: "窗前静止阈限",
      text: "白键楼梯仍连着落灰立式钢琴。你在高窗前不再下降，窗外黑暗操场像被悄悄抬起的舞台，停在同一条中线。"
    }
  ]
};
