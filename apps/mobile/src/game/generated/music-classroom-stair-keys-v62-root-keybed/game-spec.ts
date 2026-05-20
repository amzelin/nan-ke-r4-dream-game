import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0b1020",
  skyBottom: "#1a2033",
  far: "#20263a",
  mid: "#2e3446",
  tileDark: "#3a2f2b",
  tileMid: "#5a4a42",
  tileLight: "#7a665b",
  accent: "#d9d2b6",
  glow: "#9cb8d8",
  shadow: "#0a0b12",
  text: "#e8e3d2"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-root-keybed-v2",
  title: "音乐教室琴键楼梯 v6.2 root keybed",
  subtitle: "夜里旧教室里，琴键向高窗伸成狭窄楼梯",
  player: {
    label: "独自的学生",
    startLevelId: "night-music-room"
  },
  levels: [
    {
      id: "night-music-room",
      name: "夜晚旧小学音乐教室",
      objective: "触碰自奏钢琴，沿白键楼梯爬到窗框下方",
      width: 1360,
      groundY: 430,
      startX: 180,
      palette,
      background: {
        stars: 10,
        parallax: [
          { id: "room-dark-mass", kind: "ridge", x: 0, y: 210, width: 1360, height: 260, color: "#151a28", opacity: 0.45 },
          { id: "window-night", kind: "lights", x: 880, y: 120, width: 340, height: 210, color: "#0f1628", opacity: 0.5 },
          { id: "outside-field-line", kind: "ridge", x: 900, y: 290, width: 300, height: 70, color: "#1f2538", opacity: 0.5 }
        ]
      },
      tileLayers: [
        {
          id: "classroom-floor",
          tileSize: 32,
          tiles: [
            { id: "wood-floor-main", tile: "wood_floor", x: 0, y: 430, columns: 43, rows: 4 }
          ]
        }
      ],
      walkableZones: [
        { id: "key-root-1", x: 392, y: 414, width: 68, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-2", x: 456, y: 396, width: 72, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-3", x: 524, y: 378, width: 76, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-4", x: 596, y: 360, width: 80, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-5", x: 672, y: 342, width: 84, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-6", x: 752, y: 324, width: 88, height: 12, visibleWhenFlag: "piano_touched" },
        { id: "key-step-7", x: 836, y: 306, width: 92, height: 12, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music-room-system",
          sprite: "music_room_keybed_system",
          layer: "world",
          label: "音乐教室系统",
          x: 60,
          y: 58,
          width: 1220,
          height: 410,
          message: "夜里的旧小学音乐教室。积灰立式钢琴在轻轻逐键自奏，右后高窗外是黑暗操场。"
        },
        {
          id: "piano-touch-hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "钢琴键床前缘",
          x: 386,
          y: 372,
          width: 118,
          height: 56,
          message: "你把手落在积灰白键前缘。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "白键从原键排一根根顶出，保留键缝与根部，慢慢伸成朝高窗的窄楼梯。",
            repeatMessage: "白键从原键排一根根顶出，保留键缝与根部，慢慢伸成朝高窗的窄楼梯。",}
        },
        {
          id: "blackboard-observe-hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "黑板粉笔音符",
          x: 618,
          y: 172,
          width: 250,
          height: 120,
          message: "黑板上零散粉笔音符停着。",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "粉笔音符沿灰痕爬进五线谱，谱线斜斜压向右后高窗。",
            repeatMessage: "粉笔音符沿灰痕爬进五线谱，谱线斜斜压向右后高窗。",}
        },
        {
          id: "window-top-hotspot",
          sprite: "window_top_hotspot",
          layer: "foreground",
          label: "窗框下最高白键",
          x: 846,
          y: 260,
          width: 112,
          height: 66,
          message: "最高白键贴近窗框下沿。",
          visibleWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "key_stair_climbed",
            requiresFlag: "piano_touched",
            requiresMessage: "白键还没伸到这里。",
            message: "你踩上最高白键，教室木地板明显落在身后下方。窗外黑操场抬升，前沿变成静默舞台。",
            repeatMessage: "你踩上最高白键，教室木地板明显落在身后下方。窗外黑操场抬升，前沿变成静默舞台。",}
        }
      ],
      effects: [
        {
          id: "one-key-at-time-press",
          triggerFlag: "piano_touched",
          type: "one_key_at_time_press",
          layer: "foreground",
          x: 360,
          y: 312,
          width: 300,
          height: 150,
          color: "#d8d2bb",
          secondaryColor: "#222531",
          count: 10,
          durationMs: 3800
        },
        {
          id: "key-stretch-growth",
          triggerFlag: "piano_touched",
          type: "key_stretch_time_growth",
          layer: "foreground",
          x: 388,
          y: 248,
          width: 560,
          height: 190,
          color: "#e0dbc6",
          secondaryColor: "#171a23",
          count: 7,
          durationMs: 4600
        },
        {
          id: "chalk-staff-crawl",
          triggerFlag: "blackboard_observed",
          type: "chalk_staff_crawl",
          layer: "foreground",
          x: 596,
          y: 154,
          width: 330,
          height: 156,
          color: "#cfc6aa",
          secondaryColor: "#8492a8",
          count: 14,
          durationMs: 3600
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 892,
          y: 122,
          width: 300,
          height: 220,
          color: "#2e374e",
          secondaryColor: "#5f6f86",
          count: 3,
          durationMs: 4200
        }
      ],
      collectibles: [],
      exit: {
        x: 892,
        range: 110,
        label: "悬在窗框阈限",
        message: "白键楼梯仍连着钢琴。你悬在教室与升起的窗外舞台之间，无法解释。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先让白键带你爬到窗框下，再看窗外如何升起。"
      }
    }
  ],
  endings: [
    {
      id: "terminal-threshold",
      title: "窗框与键床之间",
      text: "你站在最高白键上，回头能看见教室地板远留身后。窗外操场升成安静舞台，白键根部仍插在那架积灰立式钢琴里。"
    }
  ]
};
