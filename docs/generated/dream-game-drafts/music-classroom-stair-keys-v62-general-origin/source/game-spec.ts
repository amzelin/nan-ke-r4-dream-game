import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0e1220",
  skyBottom: "#1a2133",
  far: "#232a3d",
  mid: "#3a4358",
  tileDark: "#2a2f3a",
  tileMid: "#4a4f5e",
  tileLight: "#6d7385",
  accent: "#d8d1b0",
  glow: "#f7efc5",
  shadow: "#12151f",
  text: "#f2f1ea"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v62-general-origin-v2",
  title: "音乐教室琴键楼梯 v6.2 general origin",
  subtitle: "夜晚旧教室里，白键从钢琴前缘伸成通往高窗的窄楼梯。",
  player: {
    label: "独自的孩子",
    startLevelId: "night-music-room"
  },
  levels: [
    {
      id: "night-music-room",
      name: "夜晚旧小学音乐教室",
      objective: "先观察自奏钢琴，再触摸它并沿白键楼梯爬到窗边高处。",
      width: 1360,
      groundY: 432,
      startX: 180,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "room_back", kind: "ridge", x: 0, y: 64, width: 1360, height: 300, color: "#1c2232", opacity: 0.85 },
          { id: "window_night", kind: "lights", x: 910, y: 86, width: 340, height: 190, color: "#0b0f18", opacity: 0.9 },
          { id: "far_playground", kind: "ridge", x: 940, y: 140, width: 300, height: 160, color: "#1d2433", opacity: 0.7 }
        ]
      },
      tileLayers: [
        {
          id: "music_floor",
          tileSize: 32,
          tiles: [
            { id: "floor_base", tile: "wood_floor", x: 0, y: 432, columns: 43, rows: 4 },
            { id: "front_shadow", tile: "wet_tile", x: 0, y: 464, columns: 43, rows: 2 },
            { id: "rear_wall_strip", tile: "platform", x: 0, y: 352, columns: 43, rows: 2 }
          ]
        }
      ],
      walkableZones: [
        { id: "key_step_0", x: 512, y: 404, width: 48, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_1", x: 556, y: 390, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_2", x: 604, y: 374, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_3", x: 652, y: 358, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_4", x: 700, y: 342, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_5", x: 748, y: 326, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_6", x: 796, y: 310, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_7", x: 844, y: 294, width: 52, height: 8, visibleWhenFlag: "piano_touched" },
        { id: "key_step_8", x: 892, y: 278, width: 56, height: 8, visibleWhenFlag: "piano_touched" }
      ],
      objects: [
        {
          id: "music_room_system",
          sprite: "music_room_key_stair_system",
          layer: "world",
          label: "音乐教室系统",
          x: 24,
          y: 70,
          width: 1270,
          height: 392,
          message: "旧教室里只剩你和那架立式钢琴。"
        },
        {
          id: "piano_touch_hotspot",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触摸钢琴",
          x: 492,
          y: 330,
          width: 190,
          height: 110,
          message: "白键一枚接一枚自己落下，像在等你伸手。",
          interaction: {
            triggerFlag: "piano_touched",
            message: "你碰到琴身，白键从前缘一节节拉长，黑板上的粉笔音符开始往窗边爬。",
            repeatMessage: "白键楼梯已经从钢琴前缘伸出。"
          }
        },
        {
          id: "key_stair_climb_hotspot",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "窗边高处",
          x: 896,
          y: 228,
          width: 112,
          height: 86,
          message: "最高几级白键贴着高窗，你能在这里看到窗外变化。",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            message: "你沿着窄白键爬到窗边，窗外操场抬升成安静的舞台边，教室地板沉到你身后。",
            repeatMessage: "你已经站在窗边高处。",
            requiresFlag: "piano_touched",
            requiresMessage: "白键还没伸成路，先触摸钢琴。"
          }
        },
        {
          id: "blackboard_observe_hotspot",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "看黑板",
          x: 250,
          y: 160,
          width: 280,
          height: 130,
          message: "黑板上有散乱粉笔痕。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "blackboard_observed",
            message: "你看见旧黑板和粉笔槽，暂时还只是零散音符。",
            repeatMessage: "黑板在暗处，像一面静止的墙。"
          }
        },
        {
          id: "stacked_chairs_reference",
          sprite: "stacked_chairs_reference",
          layer: "world",
          label: "堆叠椅子",
          x: 1048,
          y: 286,
          width: 156,
          height: 150,
          message: "椅子堆随着自奏节拍轻轻发颤。",
          softObstacle: true
        }
      ],
      effects: [
        {
          id: "self_playing_key_pulse",
          triggerFlag: "initial",
          type: "pulse",
          layer: "foreground",
          x: 500,
          y: 346,
          width: 196,
          height: 42,
          color: "#f2e8bb",
          secondaryColor: "#6f7481",
          count: 10,
          durationMs: 2800
        },
        {
          id: "white_key_stretch",
          triggerFlag: "piano_touched",
          type: "ripple",
          layer: "foreground",
          x: 512,
          y: 266,
          width: 438,
          height: 150,
          color: "#f1e7ba",
          secondaryColor: "#3f4658",
          count: 9,
          durationMs: 3600
        },
        {
          id: "chalk_staff_crawl",
          triggerFlag: "piano_touched",
          type: "spark",
          layer: "backdrop",
          x: 238,
          y: 146,
          width: 514,
          height: 164,
          color: "#e7e2cf",
          secondaryColor: "#7f879a",
          count: 18,
          durationMs: 4200
        },
        {
          id: "playground_stage_rise",
          triggerFlag: "key_stair_climbed",
          type: "mist",
          layer: "backdrop",
          x: 926,
          y: 90,
          width: 312,
          height: 198,
          color: "#98a3bc",
          secondaryColor: "#20283a",
          count: 12,
          durationMs: 4200
        }
      ],
      collectibles: [],
      exit: {
        x: 942,
        range: 94,
        label: "停在窗边",
        message: "你站在白键楼梯高处，窗外操场已抬成安静舞台，旧教室地板留在身后。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先沿白键楼梯爬到窗边高处。"
      }
    }
  ],
  endings: [
    {
      id: "window-stage-quiet",
      title: "窗边静舞台",
      text: "你停在高窗旁。白键楼梯仍连着钢琴前缘，窗外操场抬到舞台高度，教室地板低低地留在身后。"
    }
  ]
};
