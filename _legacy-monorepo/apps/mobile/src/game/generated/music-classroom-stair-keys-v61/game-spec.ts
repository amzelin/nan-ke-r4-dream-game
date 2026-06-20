import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const classroomPalette: PixelDreamV2Palette = {
  skyTop: "#0c1120",
  skyBottom: "#1a2236",
  far: "#1e2a3f",
  mid: "#2f3e58",
  tileDark: "#3a2b26",
  tileMid: "#6a4a3a",
  tileLight: "#9a7258",
  accent: "#d9e6ff",
  glow: "#c7d8ff",
  shadow: "#0a0d14",
  text: "#f2f4ff"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v61-v2",
  title: "Music Classroom Stair Keys v6.1",
  subtitle: "夜晚旧小学音乐教室里，琴键把房间谱成楼梯",
  player: {
    label: "独自的你",
    startLevelId: "night-music-classroom"
  },
  levels: [
    {
      id: "night-music-classroom",
      name: "夜间音乐教室",
      objective: "触摸自奏钢琴，观察黑板，再沿琴键楼梯攀向高窗",
      width: 1500,
      groundY: 430,
      startX: 180,
      palette: classroomPalette,
      background: {
        stars: 28,
        parallax: [
          {
            id: "room-shell",
            kind: "ridge",
            x: 0,
            y: 40,
            width: 1500,
            height: 360,
            color: "#1b2436",
            opacity: 0.7
          },
          {
            id: "night-yard-far",
            kind: "lights",
            x: 980,
            y: 130,
            width: 420,
            height: 220,
            color: "#22324a",
            opacity: 0.55
          },
          {
            id: "yard-horizon",
            kind: "ridge",
            x: 980,
            y: 300,
            width: 460,
            height: 120,
            color: "#172235",
            opacity: 0.7
          }
        ]
      },
      tileLayers: [
        {
          id: "classroom-floor",
          tileSize: 32,
          tiles: [
            {
              id: "wood-main",
              tile: "wood_floor",
              x: 0,
              y: 398,
              columns: 47,
              rows: 5
            },
            {
              id: "wood-back-strip",
              tile: "wood_floor",
              x: 180,
              y: 372,
              columns: 34,
              rows: 1
            }
          ]
        }
      ],
      objects: [
        {
          id: "music-classroom-space",
          sprite: "music_classroom_space_system",
          layer: "world",
          label: "旧音乐教室空间",
          x: 20,
          y: 42,
          width: 1440,
          height: 430,
          message: "夜晚的旧小学音乐教室沉在月光里：左前是立式钢琴，后墙黑板，远处高窗外是黑暗操场。"
        },
        {
          id: "piano-touch-hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触摸自奏钢琴",
          x: 340,
          y: 286,
          width: 170,
          height: 126,
          message: "白键自己一键一键下沉回弹。你把手放上去。",
          interaction: {
            triggerFlag: "piano_touched",
            message: "钢琴口沿前，白键开始逐段向高窗伸长，窄得像临时长出的台阶。",
            repeatMessage: "钢琴口沿前，白键开始逐段向高窗伸长，窄得像临时长出的台阶。",}
        },
        {
          id: "blackboard-observe-hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "观察黑板",
          x: 710,
          y: 180,
          width: 230,
          height: 120,
          message: "黑板上零散粉笔音符轻抖。",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "音符沿黑板爬进五线谱，谱线末端弯成箭头，稳稳指向高窗。",
            repeatMessage: "音符沿黑板爬进五线谱，谱线末端弯成箭头，稳稳指向高窗。",
            requiresFlag: "piano_touched",
            requiresMessage: "先触摸钢琴，粉笔才会被琴声牵动。"
          }
        },
        {
          id: "key-stair-climb-hotspot",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "沿琴键攀行",
          x: 560,
          y: 228,
          width: 420,
          height: 148,
          message: "伸出的白键抖着月光，像一条窄楼梯通向窗台。",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            message: "你沿着琴键升高；窗框里操场整体抬起，像安静舞台被缓缓托到窗台高度。",
            repeatMessage: "你沿着琴键升高；窗框里操场整体抬起，像安静舞台被缓缓托到窗台高度。",}
        },
        {
          id: "window-threshold-hotspot",
          sprite: "window_threshold_hotspot",
          layer: "foreground",
          label: "停在高窗阈限",
          x: 1000,
          y: 120,
          width: 210,
          height: 190,
          message: "窗框压在眼前，身后教室地板已退到后下方。",interaction: {
            triggerFlag: "key_stair_climbed",
            message: "你不再回到普通地面，只能悬在窗框与琴键之间，看操场静静齐平。",
            repeatMessage: "同一幅阈限画面反复成立：窗外像舞台，教室地板留在身后。"
          }
        }
      ],
      effects: [
        {
          id: "single-key-self-play-loop",
          triggerFlag: "initial",
          type: "single_key_self_play",
          layer: "foreground",
          x: 350,
          y: 278,
          width: 172,
          height: 92,
          color: "#dfe8ff",
          secondaryColor: "#6c7a96",
          count: 1,
          durationMs: 2600
        },
        {
          id: "dust-moonbeam-overlay-loop",
          triggerFlag: "initial",
          type: "dust_moonbeam_overlay",
          layer: "foreground",
          x: 900,
          y: 92,
          width: 290,
          height: 280,
          color: "#c7d8ff",
          secondaryColor: "#233452",
          count: 18,
          durationMs: 4200
        },
        {
          id: "keys-stretch-stair",
          triggerFlag: "piano_touched",
          type: "white_keys_stretch_stair",
          layer: "foreground",
          x: 430,
          y: 212,
          width: 610,
          height: 190,
          color: "#f3f6ff",
          secondaryColor: "#1b2235",
          count: 12,
          durationMs: 3600
        },
        {
          id: "moonlight-on-stair",
          triggerFlag: "piano_touched",
          type: "moonlight_on_key_stair",
          layer: "foreground",
          x: 520,
          y: 196,
          width: 560,
          height: 170,
          color: "#c7d8ff",
          secondaryColor: "#8ea4d6",
          count: 9,
          durationMs: 3400
        },
        {
          id: "chalk-notes-crawl",
          triggerFlag: "blackboard_observed",
          type: "chalk_notes_crawl_staff",
          layer: "foreground",
          x: 688,
          y: 154,
          width: 296,
          height: 154,
          color: "#f4f4f0",
          secondaryColor: "#b6b4ab",
          count: 10,
          durationMs: 3000
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 968,
          y: 124,
          width: 432,
          height: 236,
          color: "#304564",
          secondaryColor: "#1a2538",
          count: 5,
          durationMs: 4000
        },
        {
          id: "floor-distance-mask",
          triggerFlag: "key_stair_climbed",
          type: "floor_distance_mask",
          layer: "foreground",
          x: 120,
          y: 338,
          width: 980,
          height: 170,
          color: "#161b2b",
          secondaryColor: "#0d101a",
          count: 1,
          durationMs: 3600
        }
      ],
      collectibles: [],
      exit: {
        x: 1080,
        range: 120,
        label: "停在窗台前",
        message: "白键窄阶悬向窗框，操场升成无声舞台，教室地板远在身后。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先沿琴键楼梯攀到高窗。"
      }
    }
  ],
  endings: [
    {
      id: "threshold-held",
      title: "窗框里的舞台",
      text: "你停在高窗阈限：窗外操场与窗台齐平，像一座无声舞台；身后教室木地板已经退远，仍在下方。"
    }
  ]
};
