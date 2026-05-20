import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const corridorPalette: PixelDreamV2Palette = {
  skyTop: "#0b1020",
  skyBottom: "#151b2f",
  far: "#20283d",
  mid: "#2e374f",
  tileDark: "#1a2233",
  tileMid: "#2d3a52",
  tileLight: "#4b5f80",
  accent: "#a6b7d6",
  glow: "#d7e2ff",
  shadow: "#070a12",
  text: "#d9e1f2"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "hospital-drip-moon-v61-v2",
  title: "Hospital Drip Moon v6.1",
  subtitle: "走廊尽头的吊瓶月亮缓慢滴落",
  player: {
    label: "你",
    startLevelId: "low-lit-corridor"
  },
  levels: [
    {
      id: "low-lit-corridor",
      name: "低光走廊",
      objective: "沿走廊观察滴落，触摸床栏，见证空间被拉弯。",
      width: 1560,
      groundY: 430,
      startX: 120,
      palette: corridorPalette,
      background: {
        stars: 8,
        parallax: [
          { id: "night-ridge", kind: "ridge", x: 980, y: 130, width: 520, height: 210, color: "#1a2236", opacity: 0.6 },
          { id: "hospital-far-lights", kind: "lights", x: 1060, y: 190, width: 360, height: 110, color: "#7384a8", opacity: 0.45 },
          { id: "ceiling-falloff", kind: "cloud", x: 0, y: 0, width: 1560, height: 180, color: "#0a0f1d", opacity: 0.7 }
        ]
      },
      tileLayers: [
        {
          id: "corridor-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wet_tile", x: 0, y: 416, columns: 49, rows: 4 }
          ]
        },
        {
          id: "corridor-lower-wall",
          tileSize: 32,
          tiles: [
            { id: "wall-band", tile: "platform", x: 0, y: 352, columns: 49, rows: 2 }
          ]
        }
      ],
      objects: [
        {
          id: "corridor-system",
          sprite: "hospital_corridor_window_system",
          layer: "world",
          label: "走廊与窗户系统",
          x: 0,
          y: 58,
          width: 1560,
          height: 382,
          message: "昏暗走廊一直通向右端厚窗框，窗外巨型吊瓶像苍白月亮压着夜空。"
        },
        {
          id: "window-observe",
          sprite: "window_observe_hotspot",
          layer: "foreground",
          label: "观察窗外",
          x: 1270,
          y: 210,
          width: 180,
          height: 190,
          message: "你盯着窗外：吊瓶远大于外墙建筑，液滴慢得几乎停住。",
          hiddenWhenFlag: "observed_drip_window",
          interaction: {
            triggerFlag: "observed_drip_window",
            message: "一滴终于下坠，远端地砖先起涟漪，波纹沿走廊慢慢推来。",
            repeatMessage: "慢滴继续，地面像水面一样一次次轻微起伏。"
          }
        },
        {
          id: "shadow-observe",
          sprite: "shadow_wall_observe_hotspot",
          layer: "foreground",
          label: "看墙面影子",
          x: 520,
          y: 188,
          width: 170,
          height: 170,
          message: "门框旁有护士影子掠过，却没有人走进走廊。",
          interaction: {
            triggerFlag: "watched_shadow_wall",
            message: "影子沿扶手分段滑过，靠近窗光后变淡，走廊仍空无一人。",
            repeatMessage: "只有影子重复经过，实体始终缺席。"
          }
        },
        {
          id: "bed-rail-touch",
          sprite: "bed_rail_touch_hotspot",
          layer: "foreground",
          label: "触摸金属床栏",
          x: 842,
          y: 286,
          width: 158,
          height: 120,
          message: "冰冷的床栏在昏暗中反出短促亮线。",
          hiddenWhenFlag: "touched_bed_rail",
          interaction: {
            triggerFlag: "touched_bed_rail",
            requiresFlag: "observed_drip_window",
            requiresMessage: "先去窗边看清那一滴。",
            message: "你的手触到金属，窗外管线立刻绷紧，窗框开始向内弯曲。",
            repeatMessage: "管线已绷成牵引线，走廊继续被慢滴牵着起伏。"
          }
        },
        {
          id: "corridor-bounds",
          sprite: "corridor_walk_bounds",
          layer: "backdrop",
          label: "行走边界",
          x: 0,
          y: 120,
          width: 1560,
          height: 314,
          message: "墙与窗框限制了去路，空间仍是这条走廊。",
          softObstacle: true
        }
      ],
      effects: [
        {
          id: "drip-ripple-loop",
          triggerFlag: "observed_drip_window",
          type: "slow_drip_floor_ripple",
          layer: "foreground",
          x: 880,
          y: 322,
          width: 640,
          height: 118,
          color: "#9fb6d9",
          secondaryColor: "#dbe8ff",
          count: 4,
          durationMs: 4600
        },
        {
          id: "shadow-pass",
          triggerFlag: "watched_shadow_wall",
          type: "wall_shadow_pass",
          layer: "foreground",
          x: 360,
          y: 148,
          width: 500,
          height: 210,
          color: "#0b1020",
          secondaryColor: "#2b354c",
          count: 1,
          durationMs: 3400
        },
        {
          id: "tube-tension",
          triggerFlag: "touched_bed_rail",
          type: "tube_tension_pull",
          layer: "foreground",
          x: 930,
          y: 140,
          width: 510,
          height: 230,
          color: "#c8d8f7",
          secondaryColor: "#6e86aa",
          count: 1,
          durationMs: 3200
        },
        {
          id: "window-corridor-bend",
          triggerFlag: "touched_bed_rail",
          type: "window_corridor_bend",
          layer: "foreground",
          x: 700,
          y: 96,
          width: 860,
          height: 344,
          color: "#afc1e6",
          secondaryColor: "#1a2540",
          count: 1,
          durationMs: 5000
        }
      ],
      collectibles: [],
      exit: {
        x: 1460,
        range: 74,
        label: "停在弯曲窗前",
        message: "窗框像瓶口内压，慢滴让整条走廊反复起涟漪。你留在这循环里。",
        requiresFlag: "touched_bed_rail",
        requiresMessage: "先触摸中段床栏，让牵引发生。"
      }
    }
  ],
  endings: [
    {
      id: "looping-bottle-corridor",
      title: "被吊瓶纳入",
      text: "你没有离开医院。床栏、窗框与巨瓶被一条绷紧管线连成同一结构；每一滴缓慢落下，整条走廊都像瓶内液面一样回荡。"
    }
  ]
};
