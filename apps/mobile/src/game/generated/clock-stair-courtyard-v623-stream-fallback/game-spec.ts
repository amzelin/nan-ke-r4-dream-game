import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#18212b",
  skyBottom: "#2a3538",
  far: "#435055",
  mid: "#5b4f46",
  tileDark: "#2b2623",
  tileMid: "#5f5348",
  tileLight: "#8a7763",
  accent: "#c7b08a",
  glow: "#d8d1b0",
  shadow: "#0b0e10",
  text: "#efe7d6"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "clock-stair-courtyard-v623-stream-fallback-v2",
  title: "钟楼楼梯庭院 v6.2.3 stream fallback",
  subtitle: "",
  player: { label: "你", startLevelId: "old-clock-stairwell" },
  levels: [
    {
      id: "old-clock-stairwell",
      name: "旧钟楼楼梯间",
      objective: "沿窄楼梯上行，让钟声一层层慢下来。",
      width: 1320,
      groundY: 430,
      startX: 180,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "bg-brick-dark", kind: "ridge", x: 0, y: 80, width: 1320, height: 360, color: "#243039", opacity: 0.95 },
          { id: "bg-lamp-dim", kind: "lights", x: 180, y: 110, width: 900, height: 220, color: "#6b6458", opacity: 0.18 }
        ]
      },
      tileLayers: [
        { id: "floor", tileSize: 32, tiles: [{ id: "floor-1", tile: "platform", x: 0, y: 430, columns: 42, rows: 3 }] }
      ],
      objects: [
        { id: "stairwell-compositor", sprite: "clock_tower_stair_courtyard_system", layer: "backdrop", label: "钟楼楼梯系统", x: 40, y: 28, width: 1240, height: 392, message: "旧钟楼的窄楼梯压在墙里，很多小钟沿墙挂着，尽头有一扇低矮木门。" },
        { id: "stair-climb-hotspot", sprite: "stair_climb_hotspot", layer: "foreground", label: "上楼", x: 120, y: 210, width: 220, height: 180, message: "往上走。", interaction: { triggerFlag: "stair_climbed_once", message: "你上了一层，钟声慢了。",  repeatMessage: "你上了一层，钟声慢了。", transitionDelayMs: 0 } },
        { id: "wall-clock-inspect-hotspot", sprite: "wall_clock_inspect_hotspot", layer: "foreground", label: "看钟", x: 440, y: 120, width: 300, height: 200, message: "墙上挂着很多小钟，指针还没完全停住。", hiddenWhenFlag: "table_approached", interaction: { triggerFlag: "stair_climbed_once", message: "你看见钟摆拖慢，指针也跟着慢下来。",  repeatMessage: "你看见钟摆拖慢，指针也跟着慢下来。",} },
        { id: "stair-climb-hotspot-2", sprite: "stair_climb_hotspot", layer: "foreground", label: "继续上楼", x: 300, y: 150, width: 260, height: 190, visibleWhenFlag: "stair_climbed_once", message: "继续往上。", interaction: { triggerFlag: "stair_climbed_twice", message: "你到了最上层，低门露出来了。",  repeatMessage: "你到了最上层，低门露出来了。", transitionDelayMs: 1800 } },
        { id: "low-door-hotspot", sprite: "low_door_hotspot", layer: "foreground", label: "推门", x: 915, y: 92, width: 180, height: 180, visibleWhenFlag: "stair_climbed_twice", message: "一扇很低的木门。", interaction: { triggerFlag: "low_door_opened", message: "你推开门。门后不是外面。",  repeatMessage: "你推开门。门后不是外面。", nextLevelId: "low-door-courtyard-table", transitionDelayMs: 2400 } }
      ],
      effects: [
        { id: "clock-tick-slow-1", triggerFlag: "stair_climbed_once", type: "foreground", layer: "foreground", x: 340, y: 115, width: 560, height: 220, color: "#c7b08a", secondaryColor: "#7f7765", count: 10, durationMs: 2200 },
        { id: "clock-tick-slow-2", triggerFlag: "stair_climbed_twice", type: "foreground", layer: "foreground", x: 340, y: 95, width: 620, height: 240, color: "#d8d1b0", secondaryColor: "#5c574e", count: 12, durationMs: 2600 }
      ],
      collectibles: [],
      exit: { x: 1080, range: 90, label: "上方", message: "你朝上层走去。", requiresFlag: "stair_climbed_twice", requiresMessage: "门在上面。" }
    },
    {
      id: "low-door-courtyard-table",
      name: "低门后的很小庭院",
      objective: "靠近餐桌，看盘中的楼梯长出来。",
      width: 1440,
      groundY: 432,
      startX: 170,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "bg-courtyard-wall", kind: "ridge", x: 0, y: 86, width: 1440, height: 346, color: "#394447", opacity: 0.95 },
          { id: "bg-cold-light", kind: "lights", x: 110, y: 70, width: 980, height: 220, color: "#9caab1", opacity: 0.14 }
        ]
      },
      tileLayers: [
        { id: "courtyard-floor", tileSize: 32, tiles: [{ id: "courtyard-1", tile: "wet_tile", x: 0, y: 400, columns: 45, rows: 3 }] }
      ],
      objects: [
        { id: "courtyard-compositor", sprite: "clock_tower_stair_courtyard_system", layer: "backdrop", label: "钟楼楼梯庭院系统", x: 24, y: 16, width: 1392, height: 408, message: "低门的门框还在，门后却是一座很小的庭院。中央是一张桌子。" },
        { id: "low-door-frame", sprite: "low_door_hotspot", layer: "foreground", label: "门框", x: 136, y: 96, width: 210, height: 210, hiddenWhenFlag: "table_approached", message: "低矮木门的门框还压在前景里。" },
        { id: "table-approach-hotspot", sprite: "table_approach_hotspot", layer: "foreground", label: "靠近餐桌", x: 560, y: 210, width: 290, height: 170, visibleWhenFlag: "low_door_opened", message: "餐桌就在庭院中间。", interaction: { triggerFlag: "table_approached", message: "你靠近桌边。盘里的楼梯开始长出来。",  repeatMessage: "你靠近桌边。盘里的楼梯开始长出来。", transitionDelayMs: 3200 } },
        { id: "table-top-shadow", sprite: "clock_sound_slowing_overlay", layer: "world", label: "桌面与盘子", x: 610, y: 238, width: 200, height: 120, visibleWhenFlag: "low_door_opened", message: "桌上有个空盘子，里面只有一段正在转动的楼梯。", hiddenWhenFlag: "table_approached" },
        { id: "stair-growth-effect", sprite: "plate_stair_growth", layer: "foreground", label: "楼梯长出", x: 500, y: 180, width: 500, height: 220, visibleWhenFlag: "table_approached", message: "楼梯从盘里长出来，穿过桌面，接回身后。" },
        { id: "final-stillness", sprite: "final_stillness_vignette", layer: "foreground", label: "停住", x: 0, y: 0, width: 1440, height: 432, visibleWhenFlag: "table_approached", message: "所有小钟的指针停在同一个方向。" }
      ],
      effects: [
        { id: "door-threshold-open", triggerFlag: "low_door_opened", type: "foreground", layer: "foreground", x: 110, y: 76, width: 300, height: 240, color: "#d8d1b0", secondaryColor: "#6b736f", count: 1, durationMs: 1800 },
        { id: "plate-stair-growth", triggerFlag: "table_approached", type: "foreground", layer: "foreground", x: 560, y: 188, width: 420, height: 220, color: "#c7b08a", secondaryColor: "#8a7763", count: 1, durationMs: 3200 },
        { id: "all-clocks-align-stop", triggerFlag: "table_approached", type: "backdrop", layer: "backdrop", x: 0, y: 0, width: 1440, height: 432, color: "#efe7d6", secondaryColor: "#5b4f46", count: 14, durationMs: 2600 }
      ],
      collectibles: [],
      exit: { x: 1300, range: 100, disabled: true, label: "静止", message: "没有新的出口了。" }
    }
  ],
  endings: [
    { id: "terminal-stillness", title: "静止", text: "楼梯接回楼梯，所有钟指针停成同一方向。" }
  ]
};
