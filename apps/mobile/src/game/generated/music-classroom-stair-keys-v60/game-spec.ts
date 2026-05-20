import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const classroomPalette: PixelDreamV2Palette = {
  skyTop: "#0b1020",
  skyBottom: "#141a2b",
  far: "#1a2236",
  mid: "#2a3550",
  tileDark: "#2b201b",
  tileMid: "#5c463a",
  tileLight: "#8a6b56",
  accent: "#d6dee8",
  glow: "#dfe7ff",
  shadow: "#05070d",
  text: "#e7ecf7"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "music-classroom-stair-keys-v60-v2",
  title: "Music Classroom Stair Keys v6.0",
  subtitle: "夜里旧音乐教室里，琴键慢慢长成通向高窗的窄楼梯。",
  player: {
    label: "独自的你",
    startLevelId: "night-music-classroom"
  },
  levels: [
    {
      id: "night-music-classroom",
      name: "夜晚旧音乐教室",
      objective: "触摸自奏钢琴，观察黑板，再沿键梯攀向高窗。",
      width: 1360,
      groundY: 430,
      startX: 180,
      palette: classroomPalette,
      background: {
        stars: 18,
        parallax: [
          { id: "night-far", kind: "ridge", x: 0, y: 40, width: 1360, height: 170, color: "#121a2c", opacity: 0.55 },
          { id: "night-mid", kind: "lights", x: 0, y: 120, width: 1360, height: 130, color: "#1f2b44", opacity: 0.45 },
          { id: "classroom-dark", kind: "cloud", x: 0, y: 0, width: 1360, height: 540, color: "#0a0d16", opacity: 0.2 }
        ]
      },
      tileLayers: [
        {
          id: "wood-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 430, columns: 43, rows: 4 }
          ]
        }
      ],
      objects: [
        {
          id: "hero-room-system",
          sprite: "music_classroom_window_piano_system",
          layer: "world",
          label: "夜晚音乐教室系统",
          x: 40,
          y: 68,
          width: 1240,
          height: 360,
          message: "旧小学音乐教室沉在夜色里：钢琴自奏，黑板粉尘发白，高窗外操场黑而低。"
        },
        {
          id: "piano-touch",
          sprite: "piano_touch_hotspot",
          layer: "foreground",
          label: "触摸钢琴",
          x: 250,
          y: 266,
          width: 210,
          height: 130,
          message: "你把手放在键盘前沿，冰凉的白键像抽屉一样慢慢伸出。",
          hiddenWhenFlag: "piano_touched",
          interaction: {
            triggerFlag: "piano_touched",
            message: "白键一级级伸长、抬起，窄楼梯从琴身里指向右侧高窗。",
            repeatMessage: "白键一级级伸长、抬起，窄楼梯从琴身里指向右侧高窗。",}
        },
        {
          id: "blackboard-observe",
          sprite: "blackboard_observe_hotspot",
          layer: "foreground",
          label: "观察黑板",
          x: 520,
          y: 160,
          width: 240,
          height: 120,
          message: "黑板上的粉笔点在晃，像要沿线爬动。",
          hiddenWhenFlag: "blackboard_observed",
          interaction: {
            triggerFlag: "blackboard_observed",
            requiresFlag: "piano_touched",
            requiresMessage: "先让白键伸出来，黑板上的音符才会成形。",
            message: "粉笔音符一枚枚爬进五线谱，线尾慢慢弯向高窗。",
            repeatMessage: "粉笔音符一枚枚爬进五线谱，线尾慢慢弯向高窗。",}
        },
        {
          id: "key-stair-climb",
          sprite: "key_stair_climb_hotspot",
          layer: "foreground",
          label: "沿键梯攀爬",
          x: 650,
          y: 218,
          width: 370,
          height: 180,
          message: "白键窄得只能容下一步，窗框在前面压近。",
          hiddenWhenFlag: "key_stair_climbed",
          interaction: {
            triggerFlag: "key_stair_climbed",
            requiresFlag: "blackboard_observed",
            requiresMessage: "黑板的音符还没指向窗户，你暂时找不到上去的节奏。",
            message: "你沿着键梯往上，窗外操场从黑处缓慢升起，教室地板留在身后。",
            repeatMessage: "你沿着键梯往上，窗外操场从黑处缓慢升起，教室地板留在身后。",}
        },
        {
          id: "window-watch",
          sprite: "window_watch_hotspot",
          layer: "foreground",
          label: "停在窗前观看",
          x: 930,
          y: 130,
          width: 220,
          height: 240,
          message: "厚窗框切住视野，身后的木地板已经低远。",
          interaction: {
            triggerFlag: "window_watched",
            requiresFlag: "key_stair_climbed",
            requiresMessage: "先沿键梯攀到窗前。",
            message: "窗外操场像安静舞台继续极慢上升，距离不再缩短。",
            repeatMessage: "窗外操场像安静舞台继续极慢上升，距离不再缩短。",}
        }
      ],
      effects: [
        {
          id: "single-key-self-play-loop",
          triggerFlag: "initial_state",
          type: "single_key_self_play_loop",
          layer: "foreground",
          x: 240,
          y: 258,
          width: 230,
          height: 90,
          color: "#dbe4f2",
          secondaryColor: "#1e2432",
          durationMs: 3800
        },
        {
          id: "white-key-stair-extension",
          triggerFlag: "piano_touched",
          type: "white_key_stair_extension",
          layer: "foreground",
          x: 250,
          y: 220,
          width: 820,
          height: 180,
          color: "#eef2fb",
          secondaryColor: "#7f8ea8",
          durationMs: 4200
        },
        {
          id: "chalk-notes-crawl",
          triggerFlag: "blackboard_observed",
          type: "chalk_notes_crawl_to_staff",
          layer: "foreground",
          x: 500,
          y: 145,
          width: 320,
          height: 130,
          color: "#d7dce7",
          secondaryColor: "#9ca7bf",
          count: 9,
          durationMs: 3600
        },
        {
          id: "playground-stage-rise",
          triggerFlag: "key_stair_climbed",
          type: "playground_stage_rise",
          layer: "backdrop",
          x: 860,
          y: 86,
          width: 360,
          height: 280,
          color: "#1f2940",
          secondaryColor: "#6d7f9a",
          durationMs: 5200
        },
        {
          id: "quiet-window-hold",
          triggerFlag: "window_watched",
          type: "quiet_window_hold",
          layer: "foreground",
          x: 880,
          y: 96,
          width: 320,
          height: 250,
          color: "#d2d9e8",
          secondaryColor: "#23314d",
          durationMs: 4800
        }
      ],
      collectibles: [],
      exit: {
        x: 1110,
        range: 120,
        label: "悬在窗前",
        message: "你停在键梯尽头，窗外操场静静上升，身后地板已留在不可逆的远处。",
        requiresFlag: "key_stair_climbed",
        requiresMessage: "先沿白键楼梯攀到高窗前。"
      }
    }
  ],
  endings: [
    {
      id: "window-threshold-hold",
      title: "窗前停驻",
      text: "你还在教室里，却被白键推向高窗。窗外操场像无声舞台继续缓慢升起，木地板留在身后。"
    }
  ]
};
