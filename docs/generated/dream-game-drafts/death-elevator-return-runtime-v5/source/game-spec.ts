import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const palette: PixelDreamV2Palette = {
  skyTop: "#0b0f1a",
  skyBottom: "#141a28",
  far: "#1e2435",
  mid: "#2f374d",
  tileDark: "#2b2f3a",
  tileMid: "#535a6d",
  tileLight: "#8a92a6",
  accent: "#c7d2ff",
  glow: "#f3c98b",
  shadow: "#07090f",
  text: "#e9edf7"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "death-elevator-return-runtime-v5-v2",
  title: "死亡前的电梯",
  subtitle: "在门开合之间，看见人间，最终抵达想去之处",
  player: {
    label: "梦者",
    startLevelId: "death-elevator-cabin"
  },
  levels: [
    {
      id: "death-elevator-cabin",
      name: "死亡前的一部电梯",
      objective: "靠近门缝并三次按下发亮按钮，见证门外片段直到抵达。",
      width: 1200,
      groundY: 430,
      startX: 170,
      palette,
      background: {
        stars: 0,
        parallax: [
          { id: "shaft-dark", kind: "ridge", x: 0, y: 0, width: 1200, height: 540, color: "#090c14", opacity: 0.95 },
          { id: "outside-strip", kind: "lights", x: 465, y: 120, width: 270, height: 300, color: "#1a1f2d", opacity: 0.85 },
          { id: "warm-hint", kind: "lights", x: 470, y: 330, width: 260, height: 95, color: "#5b4630", opacity: 0.2 }
        ]
      },
      tileLayers: [
        {
          id: "cabin-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "cabin_floor", x: 0, y: 430, columns: 38, rows: 4 },
            { id: "threshold", tile: "wet_tile", x: 456, y: 414, columns: 9, rows: 1 }
          ]
        }
      ],
      objects: [
        {
          id: "elevator-cabin-frame",
          sprite: "elevator_cabin_frame",
          layer: "backdrop",
          label: "电梯轿厢",
          x: 40,
          y: 40,
          width: 1120,
          height: 470,
          message: "狭窄金属壁包住你，门在正前方。"
        },
        {
          id: "floor-time-panel",
          sprite: "floor_time_panel",
          layer: "world",
          label: "楼层与时间灯",
          x: 515,
          y: 70,
          width: 170,
          height: 56,
          message: "数字像倒计时般微弱闪动。"
        },
        {
          id: "outside-threshold-strip",
          sprite: "outside_threshold_strip",
          layer: "backdrop",
          label: "门外短走廊",
          x: 455,
          y: 148,
          width: 280,
          height: 278,
          message: "门框切出的走廊片段，只有开门时能看清。"
        },
        {
          id: "elevator-split-doors",
          sprite: "elevator_split_doors",
          layer: "world",
          label: "双开电梯门",
          x: 430,
          y: 122,
          width: 330,
          height: 304,
          message: "厚重门板沿轨道贴合，中央留着一道暗缝。"
        },
        {
          id: "door-seam-focus",
          sprite: "player_small_cabin_body",
          layer: "foreground",
          label: "门缝",
          x: 580,
          y: 154,
          width: 24,
          height: 252,
          message: "你靠近门缝，细线亮起，轿厢轻颤。",
          interaction: {
            triggerFlag: "near_door",
            message: "缝隙里透出冷白线，像在等你继续。",
            repeatMessage: "门缝持续发亮，电梯仍在回应。"
          }
        },
        {
          id: "panel-first",
          sprite: "floor_time_panel",
          layer: "world",
          label: "发亮按钮",
          x: 810,
          y: 220,
          width: 72,
          height: 132,
          message: "唯一发亮的按钮在等待。",
          interaction: {
            triggerFlag: "saw_courier",
            message: "电梯先轻震，门开始打开。",
            repeatMessage: "第一次停靠已过去。",
            requiresFlag: "near_door",
            requiresMessage: "先贴近门缝，电梯才会回应。"
          }
        },
        {
          id: "courier-view",
          sprite: "courier_silhouette",
          layer: "world",
          label: "外卖小哥",
          x: 468,
          y: 178,
          width: 248,
          height: 226,
          message: "方形外卖箱先被门框切出，他横向掠过门外。",
          visibleWhenFlag: "saw_courier"
        },
        {
          id: "panel-second",
          sprite: "floor_time_panel",
          layer: "world",
          label: "再次按下",
          x: 810,
          y: 220,
          width: 72,
          height: 132,
          message: "你再次按下，门这次开得更慢。",
          visibleWhenFlag: "saw_courier",
          hiddenWhenFlag: "saw_grandmother",
          interaction: {
            triggerFlag: "saw_grandmother",
            message: "门缓慢分开，门槛外出现弯背轮廓。",
            repeatMessage: "老奶奶已在门外停驻过。",
            requiresFlag: "saw_courier",
            requiresMessage: "先经历第一次停靠。"
          }
        },
        {
          id: "grandmother-view",
          sprite: "grandmother_silhouette",
          layer: "world",
          label: "老奶奶",
          x: 480,
          y: 176,
          width: 228,
          height: 238,
          message: "她在门外短暂停住，像隔着门槛对视。",
          visibleWhenFlag: "saw_grandmother"
        },
        {
          id: "panel-final",
          sprite: "floor_time_panel",
          layer: "world",
          label: "第三次按下",
          x: 810,
          y: 220,
          width: 72,
          height: 132,
          message: "你按下最后一次，所有小灯逐个熄灭。",
          visibleWhenFlag: "saw_grandmother",
          hiddenWhenFlag: "returned_place",
          interaction: {
            triggerFlag: "returned_place",
            message: "门板完全退开，暖光开始越过门槛。",
            repeatMessage: "最终抵达已出现。",
            requiresFlag: "saw_grandmother",
            requiresMessage: "先看见那位停驻的老奶奶。"
          }
        },
        {
          id: "return-place-glow",
          sprite: "return_place_glow",
          layer: "backdrop",
          label: "想去之处",
          x: 440,
          y: 132,
          width: 360,
          height: 296,
          message: "门外变成暖光包裹的熟悉空间，却没有名字。",
          visibleWhenFlag: "returned_place"
        },
        {
          id: "final-observe",
          sprite: "player_small_cabin_body",
          layer: "foreground",
          label: "门口观察",
          x: 500,
          y: 350,
          width: 184,
          height: 80,
          message: "你走到门口，压迫感褪去，只剩安静的抵达。",
          visibleWhenFlag: "returned_place",
          interaction: {
            triggerFlag: "final_observe",
            message: "前景阴影减弱，暖光稳定停留。",
            repeatMessage: "门保持敞开，你只需看着。",
            requiresFlag: "returned_place",
            requiresMessage: "门还未完全打开。"
          }
        }
      ],
      effects: [
        {
          id: "cabin-flicker-idle",
          triggerFlag: "near_door",
          type: "cabin_light_flicker",
          layer: "foreground",
          x: 80,
          y: 52,
          width: 1030,
          height: 140,
          color: "#c8d2ef",
          secondaryColor: "#8b95af",
          count: 6,
          durationMs: 2400
        },
        {
          id: "door-motion-courier",
          triggerFlag: "saw_courier",
          type: "door_track_motion",
          layer: "foreground",
          x: 430,
          y: 122,
          width: 330,
          height: 304,
          color: "#cfd6e6",
          secondaryColor: "#3a4152",
          count: 2,
          durationMs: 2800
        },
        {
          id: "occlusion-pass-courier",
          triggerFlag: "saw_courier",
          type: "passing_occlusion_shadow",
          layer: "foreground",
          x: 450,
          y: 150,
          width: 290,
          height: 262,
          color: "#0d111b",
          secondaryColor: "#20283a",
          count: 3,
          durationMs: 3000
        },
        {
          id: "door-motion-grandmother",
          triggerFlag: "saw_grandmother",
          type: "door_track_motion",
          layer: "foreground",
          x: 430,
          y: 122,
          width: 330,
          height: 304,
          color: "#d6cfbf",
          secondaryColor: "#4a4353",
          count: 2,
          durationMs: 3600
        },
        {
          id: "elevator-tremor-mid",
          triggerFlag: "saw_grandmother",
          type: "elevator_tremor",
          layer: "foreground",
          x: 90,
          y: 118,
          width: 1000,
          height: 320,
          color: "#7f8798",
          secondaryColor: "#2b3140",
          count: 5,
          durationMs: 2200
        },
        {
          id: "final-light-push",
          triggerFlag: "returned_place",
          type: "warm_light_push",
          layer: "foreground",
          x: 430,
          y: 180,
          width: 380,
          height: 250,
          color: "#f3c98b",
          secondaryColor: "#fff0cf",
          count: 4,
          durationMs: 4600
        }
      ],
      collectibles: [],
      exit: {
        x: 540,
        range: 170,
        label: "门口",
        message: "门完全敞开，你回到了想去的地方。",
        requiresFlag: "returned_place",
        requiresMessage: "门还在停靠中，尚未抵达。"
      }
    }
  ],
  endings: [
    {
      id: "terminal-return",
      title: "回到想去的地方",
      text: "楼层灯停止跳动。暖光铺过门槛与脚边，电梯不再解释，只把你送回想去的地方。"
    }
  ]
};
