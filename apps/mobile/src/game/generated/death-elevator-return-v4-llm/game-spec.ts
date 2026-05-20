import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const paletteCold: PixelDreamV2Palette = {
  skyTop: "#11141d",
  skyBottom: "#1c2230",
  far: "#2a3242",
  mid: "#3a4559",
  tileDark: "#242a36",
  tileMid: "#3b4658",
  tileLight: "#5b677d",
  accent: "#c5b26a",
  glow: "#e8d58a",
  shadow: "#0a0c12",
  text: "#e9edf5"
};

const paletteColder: PixelDreamV2Palette = {
  skyTop: "#0d1018",
  skyBottom: "#171d29",
  far: "#222a38",
  mid: "#323d50",
  tileDark: "#1d2330",
  tileMid: "#313c4e",
  tileLight: "#4f5d74",
  accent: "#b8a96b",
  glow: "#d9ca8d",
  shadow: "#07090f",
  text: "#e9edf5"
};

const paletteWarmReturn: PixelDreamV2Palette = {
  skyTop: "#3a2d22",
  skyBottom: "#5d4430",
  far: "#7f5a3b",
  mid: "#a77849",
  tileDark: "#2a2521",
  tileMid: "#5f4e3d",
  tileLight: "#b3956c",
  accent: "#f0c985",
  glow: "#ffdca3",
  shadow: "#151311",
  text: "#fff3df"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "death-elevator-return-v4-llm-v2",
  title: "临终电梯归处 v4 LLM",
  subtitle: "门缝里依次看见他们，最后回到想去的地方。",
  player: {
    label: "临终的我",
    startLevelId: "elevator-before-death"
  },
  levels: [
    {
      id: "elevator-before-death",
      name: "第一次停靠：外卖小哥",
      objective: "靠近按钮或门缝，让电梯显出第一次相遇。",
      width: 1180,
      groundY: 430,
      startX: 230,
      palette: paletteCold,
      background: {
        stars: 0,
        parallax: [
          { id: "shaft-dark", kind: "ridge", x: 0, y: 0, width: 1180, height: 540, color: "#0a0c12", opacity: 0.95 },
          { id: "cabin-far", kind: "lights", x: 40, y: 70, width: 1040, height: 380, color: "#202838", opacity: 0.4 }
        ]
      },
      tileLayers: [
        {
          id: "floor-grid",
          tileSize: 32,
          tiles: [
            { id: "cabin-floor-main", tile: "cabin_floor", x: 100, y: 414, columns: 24, rows: 2 },
            { id: "door-threshold", tile: "wet_tile", x: 690, y: 414, columns: 3, rows: 2 }
          ]
        }
      ],
      objects: [
        { id: "cabin-shell", sprite: "elevator_cabin", layer: "backdrop", label: "老旧电梯轿厢", x: 70, y: 66, width: 1020, height: 386, message: "金属墙与扶手把你困在这里。" },
        { id: "doorframe", sprite: "doorframe_shadow", layer: "foreground", label: "门框阴影", x: 650, y: 58, width: 360, height: 402, message: "双开门压住了右侧空间。", softObstacle: true },
        { id: "doors-closed", sprite: "elevator_doors", layer: "world", label: "双开门", x: 690, y: 94, width: 290, height: 332, message: "门缝像一条喘不过气的线。", hiddenWhenFlag: "flag_seen_courier" },
        { id: "doors-open-slit", sprite: "elevator_doors", layer: "world", label: "半开门", x: 690, y: 94, width: 290, height: 332, message: "门只开到半身宽，门外时间被切进来。", visibleWhenFlag: "flag_seen_courier" },
        { id: "panel", sprite: "floor_panel", layer: "world", label: "按钮面板", x: 505, y: 170, width: 88, height: 180, message: "楼层灯微弱闪动，却没有正常数字。", interaction: { triggerFlag: "flag_seen_courier", message: "你按住按钮，电梯轻震，门缝慢慢扩大。", repeatMessage: "按钮已经发黄，第一次相遇已被看见。" } },
        { id: "courier", sprite: "delivery_rider", layer: "world", label: "外卖小哥", x: 920, y: 182, width: 140, height: 240, message: "他侧身经过，只在门外停留一瞬。", visibleWhenFlag: "flag_seen_courier" },
        { id: "player-scale-ref", sprite: "player_dying_silhouette", layer: "foreground", label: "你的影子", x: 265, y: 236, width: 84, height: 188, message: "你的影子被拉长到门口。" },
        {
          id: "to-second-stop",
          sprite: "elevator_doors",
          layer: "foreground",
          label: "继续停靠",
          x: 675,
          y: 118,
          width: 320,
          height: 300,
          message: "门重新合拢后，轿厢更暗，只剩下一次可继续触发的停靠。",
          visibleWhenFlag: "flag_seen_courier",
          interaction: {
            triggerFlag: "flag_second_stop_ready",
            message: "你守在门前，电梯再次停靠。",
            repeatMessage: "电梯已经停到第二次相遇前。",
            nextLevelId: "elevator-second-stop",
            transitionDelayMs: 3000,
            requiresFlag: "flag_seen_courier",
            requiresMessage: "先让第一次停靠显影。"
          }
        }
      ],
      effects: [
        { id: "light-breath-1", triggerFlag: "flag_seen_courier", type: "terminal_light_breath", layer: "foreground", x: 80, y: 70, width: 1000, height: 360, color: "#d7c67b", secondaryColor: "#1a1f2b", durationMs: 4200 },
        { id: "door-slit-1", triggerFlag: "flag_seen_courier", type: "door_slit_reveal", layer: "foreground", x: 700, y: 100, width: 270, height: 326, color: "#d5c27f", secondaryColor: "#2f3646", durationMs: 3000 },
        { id: "jolt-1", triggerFlag: "flag_seen_courier", type: "elevator_jolt", layer: "foreground", x: 120, y: 76, width: 930, height: 350, color: "#ffe8a1", count: 1, durationMs: 1800 }
      ],
      collectibles: [],
      exit: {
        x: 1140,
        range: 40,
        disabled: true,
        label: "门仍在流程中",
        message: "你还不能离开电梯。"
      }
    },
    {
      id: "elevator-second-stop",
      name: "第二次停靠：老奶奶",
      objective: "在半开的门前按住交互，让她慢慢经过。",
      width: 1220,
      groundY: 430,
      startX: 250,
      palette: paletteColder,
      background: {
        stars: 0,
        parallax: [
          { id: "shaft-darker", kind: "ridge", x: 0, y: 0, width: 1220, height: 540, color: "#07090f", opacity: 0.98 },
          { id: "weak-lamp", kind: "lights", x: 90, y: 86, width: 980, height: 338, color: "#1f2735", opacity: 0.34 }
        ]
      },
      tileLayers: [
        {
          id: "floor-grid-2",
          tileSize: 32,
          tiles: [
            { id: "cabin-floor-2", tile: "cabin_floor", x: 108, y: 414, columns: 25, rows: 2 },
            { id: "doorline-2", tile: "wet_tile", x: 700, y: 414, columns: 4, rows: 2 }
          ]
        }
      ],
      objects: [
        { id: "cabin-shell-2", sprite: "elevator_cabin", layer: "backdrop", label: "更窄的轿厢", x: 70, y: 70, width: 1060, height: 380, message: "空间比刚才更窄更静。" },
        { id: "doorframe-2", sprite: "doorframe_shadow", layer: "foreground", label: "门框边界", x: 654, y: 60, width: 368, height: 404, message: "门框把外面切成一段慢动作。", softObstacle: true },
        { id: "half-door", sprite: "elevator_doors", layer: "world", label: "半开的门", x: 694, y: 98, width: 294, height: 328, message: "门板在合拢和反弹之间犹豫。" },
        { id: "panel-dark", sprite: "floor_panel", layer: "world", label: "熄弱按钮面板", x: 504, y: 172, width: 88, height: 178, message: "只有最底部一点微光。" },
        { id: "grandmother", sprite: "grandmother_figure", layer: "world", label: "老奶奶", x: 905, y: 172, width: 142, height: 252, message: "她扶着门框，慢慢走完整个门口宽度。", visibleWhenFlag: "flag_seen_grandmother" },
        {
          id: "hold-door",
          sprite: "elevator_doors",
          layer: "foreground",
          label: "按住门前停留",
          x: 676,
          y: 112,
          width: 326,
          height: 296,
          message: "你按住交互，门短暂反弹，为她多停一会。",
          interaction: {
            triggerFlag: "flag_seen_grandmother",
            message: "门夹住又松开，她的慢步被完整看见。",
            repeatMessage: "她已经走过，光从她身后变暖了一层。"
          }
        },
        {
          id: "to-return-place",
          sprite: "return_threshold",
          layer: "foreground",
          label: "最后一站的门缝暖光",
          x: 820,
          y: 150,
          width: 190,
          height: 276,
          message: "按钮熄灭后，门缝自己发出稳定暖光。",
          visibleWhenFlag: "flag_seen_grandmother",
          interaction: {
            triggerFlag: "flag_return_open",
            message: "你走向门缝，轿厢地板线与门外暖光地面连成路径。",
            repeatMessage: "归处已经贴到门口。",
            nextLevelId: "elevator-return-place",
            transitionDelayMs: 3400,
            requiresFlag: "flag_seen_grandmother",
            requiresMessage: "先让她经过这扇门。"
          }
        }
      ],
      effects: [
        { id: "jolt-2", triggerFlag: "flag_seen_grandmother", type: "elevator_jolt", layer: "foreground", x: 130, y: 80, width: 940, height: 346, color: "#cbb777", count: 1, durationMs: 1800 },
        { id: "door-slit-2", triggerFlag: "flag_seen_grandmother", type: "door_slit_reveal", layer: "foreground", x: 705, y: 106, width: 280, height: 316, color: "#dcc88d", secondaryColor: "#2b3445", durationMs: 3200 },
        { id: "light-breath-2", triggerFlag: "flag_return_open", type: "terminal_light_breath", layer: "foreground", x: 100, y: 72, width: 1000, height: 360, color: "#f0d089", secondaryColor: "#131926", durationMs: 3600 }
      ],
      collectibles: [],
      exit: {
        x: 1180,
        range: 38,
        disabled: true,
        label: "尚未抵达",
        message: "这次停靠还不是终点。"
      }
    },
    {
      id: "elevator-return-place",
      name: "归处门槛",
      objective: "跨过门槛，走出电梯。",
      width: 1280,
      groundY: 430,
      startX: 350,
      palette: paletteWarmReturn,
      background: {
        stars: 0,
        parallax: [
          { id: "warm-field", kind: "lights", x: 560, y: 0, width: 760, height: 540, color: "#f3c784", opacity: 0.78 },
          { id: "left-cabin-shadow", kind: "ridge", x: 0, y: 0, width: 640, height: 540, color: "#101318", opacity: 0.92 }
        ]
      },
      tileLayers: [
        {
          id: "threshold-floor",
          tileSize: 32,
          tiles: [
            { id: "cabin-left", tile: "cabin_floor", x: 64, y: 414, columns: 15, rows: 2 },
            { id: "warm-ground", tile: "wood_floor", x: 544, y: 414, columns: 23, rows: 2 }
          ]
        }
      ],
      objects: [
        { id: "doorframe-final", sprite: "doorframe_shadow", layer: "foreground", label: "最后的门框", x: 430, y: 54, width: 320, height: 408, message: "门框是电梯与归处之间最后的边界。", softObstacle: true },
        { id: "doors-open-final", sprite: "elevator_doors", layer: "world", label: "完全打开的门", x: 454, y: 92, width: 274, height: 334, message: "门不再催促关闭。" },
        { id: "panel-black", sprite: "floor_panel", layer: "world", label: "全黑按钮面板", x: 278, y: 176, width: 82, height: 170, message: "所有按钮都熄灭了。" },
        { id: "return-glow", sprite: "return_threshold", layer: "backdrop", label: "未命名归处", x: 560, y: 86, width: 700, height: 344, message: "暖光铺开，安静而不解释。" },
        { id: "player-ref-final", sprite: "player_dying_silhouette", layer: "world", label: "门槛内侧的你", x: 360, y: 238, width: 82, height: 186, message: "你站在门槛内侧，准备离开电梯。" },
        {
          id: "cross-threshold",
          sprite: "return_threshold",
          layer: "foreground",
          label: "跨过门槛",
          x: 522,
          y: 130,
          width: 730,
          height: 300,
          message: "向右走出电梯，回到你想去的地方。",
          interaction: {
            triggerFlag: "flag_returned",
            message: "你跨过门槛，电梯内光熄灭，门在身后无声合拢。",
            repeatMessage: "你已经抵达，不再需要解释。"
          }
        }
      ],
      effects: [
        { id: "warm-spill", triggerFlag: "flag_return_open", type: "return_warm_spill", layer: "backdrop", x: 520, y: 70, width: 760, height: 370, color: "#ffdca3", secondaryColor: "#8d6a45", durationMs: 5200 },
        { id: "closure-silence", triggerFlag: "flag_returned", type: "silent_closure", layer: "foreground", x: 430, y: 82, width: 320, height: 352, color: "#171b24", secondaryColor: "#000000", durationMs: 3000 },
        { id: "final-breath", triggerFlag: "flag_returned", type: "terminal_light_breath", layer: "foreground", x: 560, y: 66, width: 700, height: 372, color: "#ffe2b0", secondaryColor: "#6c5137", durationMs: 2800 }
      ],
      collectibles: [],
      exit: {
        x: 1160,
        range: 80,
        label: "留在归处",
        message: "你最终回到了想去的地方。",
        requiresFlag: "flag_returned",
        requiresMessage: "先跨过门槛。"
      }
    }
  ],
  endings: [
    {
      id: "ending-returned",
      title: "门在身后合上",
      text: "外面的暖光没有名字，你也不再需要名字。电梯留在身后安静地合拢，你回到了想去的地方。"
    }
  ]
};
