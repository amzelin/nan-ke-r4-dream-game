import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const hallPalette: PixelDreamV2Palette = {
  skyTop: "#1a1618",
  skyBottom: "#2a2024",
  far: "#3a3034",
  mid: "#5a474d",
  tileDark: "#2b2226",
  tileMid: "#4e3d43",
  tileLight: "#7a646c",
  accent: "#9f2f3f",
  glow: "#d9c7a3",
  shadow: "#120f11",
  text: "#f1e7d2"
};

const thresholdPalette: PixelDreamV2Palette = {
  skyTop: "#161316",
  skyBottom: "#2c2428",
  far: "#43363a",
  mid: "#6a565c",
  tileDark: "#272023",
  tileMid: "#524248",
  tileLight: "#846e75",
  accent: "#a83646",
  glow: "#d8c8a8",
  shadow: "#0f0c0e",
  text: "#f3ead7"
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "cinema-rain-screen-v623-stable-v2",
  title: "老电影院银幕下雨 v6.2.3 stable",
  subtitle: "银幕里的雨，越过边界落在放映厅",
  player: {
    label: "观影者",
    startLevelId: "old-cinema-hall"
  },
  levels: [
    {
      id: "old-cinema-hall",
      name: "旧放映厅",
      objective: "观察光束、靠近银幕下沿、再去侧门看检票员",
      width: 1400,
      groundY: 430,
      startX: 180,
      palette: hallPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "hall-back-wall", kind: "ridge", x: 0, y: 40, width: 1400, height: 360, color: "#2a2125", opacity: 0.9 },
          { id: "hall-screen-glow", kind: "lights", x: 360, y: 70, width: 700, height: 250, color: "#d8ccb4", opacity: 0.22 },
          { id: "hall-side-dark", kind: "cloud", x: 980, y: 90, width: 360, height: 290, color: "#1c171a", opacity: 0.8 }
        ]
      },
      tileLayers: [
        {
          id: "hall-floor",
          tileSize: 32,
          tiles: [
            { id: "floor-main", tile: "wood_floor", x: 0, y: 398, columns: 44, rows: 2 },
            { id: "floor-wet-zone", tile: "wet_tile", x: 430, y: 398, columns: 17, rows: 2 }
          ]
        }
      ],
      objects: [
        {
          id: "cinema-system",
          sprite: "old_cinema_screen_system",
          layer: "world",
          label: "旧电影院银幕系统",
          x: 70,
          y: 28,
          width: 1240,
          height: 420,
          message: "空荡的旧放映厅里，银幕占住了半个视野。前排几把红椅子静着，光束斜穿灰尘。"
        },
        {
          id: "beam-hotspot",
          sprite: "beam_inspect_hotspot",
          layer: "foreground",
          label: "放映光束",
          x: 300,
          y: 120,
          width: 300,
          height: 190,
          message: "你盯住光束：灰尘层层漂浮，银幕里的巷子开始像旧录像一样抖。",
          hiddenWhenFlag: "beam_observed",
          interaction: {
            triggerFlag: "beam_observed",
            message: "光束里的灰尘变密，扫描线和跳帧爬上巷子画面。",
            repeatMessage: "光束里的灰尘变密，扫描线和跳帧爬上巷子画面。",
          }
        },
        {
          id: "screen-lower-edge-hotspot",
          sprite: "screen_lower_edge_hotspot",
          layer: "foreground",
          label: "银幕下沿",
          x: 520,
          y: 285,
          width: 260,
          height: 120,
          message: "你靠近银幕下沿，雨先在画面里，再沿边缘汇成亮水线。",
          hiddenWhenFlag: "screen_rain_touched",
          interaction: {
            triggerFlag: "screen_rain_touched",
            message: "第一串水滴越过银幕框落地，浅水向前排椅脚扩散，红椅影被拉成长得像有人坐着。",
            repeatMessage: "第一串水滴越过银幕框落地，浅水向前排椅脚扩散，红椅影被拉成长得像有人坐着。",
            requiresFlag: "beam_observed",
            requiresMessage: "先看清光束和银幕抖动，再靠近下沿。"
          }
        },
        {
          id: "side-door-ticket-hotspot",
          sprite: "side_door_ticket_hotspot",
          layer: "foreground",
          label: "侧门检票员",
          x: 1010,
          y: 188,
          width: 190,
          height: 220,
          message: "侧门旁的检票员站着，不看你。湿票在他指间垂着水。",
          hiddenWhenFlag: "ticket_torn",
          interaction: {
            triggerFlag: "ticket_torn",
            message: "他不转头，只把湿电影票慢慢撕成两半。",
            repeatMessage: "他不转头，只把湿电影票慢慢撕成两半。",
            requiresFlag: "screen_rain_touched",
            requiresMessage: "先让银幕里的雨越过边界。"
          }
        },
        {
          id: "screen-frame-approach-hotspot",
          sprite: "screen_frame_approach_hotspot",
          layer: "foreground",
          label: "靠近银幕框",
          x: 620,
          y: 190,
          width: 160,
          height: 220,
          message: "银幕框边缘变暗变厚，像门框也像潮湿幕布。",
          interaction: {
            triggerFlag: "screen_approached",
            message: "银幕框向内收成门洞，框内是雨中巷子，门洞外水面却还映着红椅。",
            repeatMessage: "银幕框向内收成门洞，框内是雨中巷子，门洞外水面却还映着红椅。",
            requiresFlag: "ticket_torn",
            requiresMessage: "检票员那边先发生完撕票，再靠近这里。",
            nextLevelId: "screen-doorway-threshold",
            transitionDelayMs: 3400
          }
        }
      ],
      effects: [
        {
          id: "fx-projector-dust-vhs",
          triggerFlag: "beam_observed",
          type: "projector_dust_and_vhs_jitter",
          layer: "foreground",
          x: 260,
          y: 80,
          width: 620,
          height: 260,
          color: "#c8b78f",
          secondaryColor: "#8d8d8d",
          count: 56,
          durationMs: 3800
        },
        {
          id: "fx-screen-rain-spill",
          triggerFlag: "screen_rain_touched",
          type: "screen_rain_spill",
          layer: "foreground",
          x: 460,
          y: 220,
          width: 420,
          height: 210,
          color: "#a7b7c8",
          secondaryColor: "#dce6ee",
          count: 48,
          durationMs: 4200
        },
        {
          id: "fx-chair-shadow-stretch",
          triggerFlag: "screen_rain_touched",
          type: "chair_shadow_stretch",
          layer: "backdrop",
          x: 450,
          y: 292,
          width: 460,
          height: 140,
          color: "#251d21",
          secondaryColor: "#5f4a50",
          count: 14,
          durationMs: 4600
        },
        {
          id: "fx-wet-ticket-tear",
          triggerFlag: "ticket_torn",
          type: "wet_ticket_tear",
          layer: "foreground",
          x: 995,
          y: 170,
          width: 230,
          height: 220,
          color: "#d4c8ad",
          secondaryColor: "#6d6268",
          count: 10,
          durationMs: 3600
        }
      ],
      collectibles: [],
      exit: {
        x: 1320,
        range: 70,
        disabled: true,
        label: "留在放映厅",
        message: "出口像被雨声压住了。你只想看银幕边界继续变形。"
      }
    },
    {
      id: "screen-doorway-threshold",
      name: "门洞阈限",
      objective: "停在门洞前，读懂两个空间重叠",
      width: 980,
      groundY: 430,
      startX: 220,
      palette: thresholdPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "threshold-dark", kind: "ridge", x: 0, y: 40, width: 980, height: 360, color: "#261f23", opacity: 0.92 },
          { id: "threshold-gate-glow", kind: "lights", x: 280, y: 70, width: 430, height: 300, color: "#c7d0d6", opacity: 0.28 },
          { id: "threshold-side-haze", kind: "cloud", x: 700, y: 120, width: 260, height: 240, color: "#1c171a", opacity: 0.72 }
        ]
      },
      tileLayers: [
        {
          id: "threshold-floor",
          tileSize: 32,
          tiles: [
            { id: "threshold-wet", tile: "wet_tile", x: 0, y: 398, columns: 31, rows: 2 }
          ]
        }
      ],
      objects: [
        {
          id: "threshold-cinema-system",
          sprite: "old_cinema_screen_system",
          layer: "world",
          label: "银幕门洞系统",
          x: 80,
          y: 24,
          width: 820,
          height: 420,
          message: "你站在影院地板的浅水里。银幕框已成门洞，框内是雨巷，门洞外却映着红椅。"
        },
        {
          id: "threshold-view-mask",
          sprite: "threshold_view_mask",
          layer: "foreground",
          label: "阈限边框",
          x: 130,
          y: 60,
          width: 730,
          height: 340,
          message: "幕布残边和投影余辉还贴在门框上，说明你没真正离开电影院。"
        }
      ],
      effects: [
        {
          id: "fx-screen-frame-to-doorway",
          triggerFlag: "screen_approached",
          type: "screen_frame_to_alley_doorway",
          layer: "foreground",
          x: 220,
          y: 82,
          width: 560,
          height: 318,
          color: "#a7b6c5",
          secondaryColor: "#b23a49",
          count: 28,
          durationMs: 5000
        },
        {
          id: "fx-threshold-rain-spill",
          triggerFlag: "screen_approached",
          type: "screen_rain_spill",
          layer: "backdrop",
          x: 210,
          y: 100,
          width: 580,
          height: 320,
          color: "#98a8b6",
          secondaryColor: "#e2e9ef",
          count: 44,
          durationMs: 5200
        }
      ],
      collectibles: [],
      exit: {
        x: 900,
        range: 56,
        label: "停在门洞前",
        message: "雨一直下着，红椅倒影缓慢晃动。你停在两个空间重叠的边界。"
      }
    }
  ],
  endings: [
    {
      id: "ending-boundary-overlap",
      title: "门洞外仍是红椅",
      text: "你没有真正走进巷子，也没有回到过去。银幕变成门洞后，电影院仍在水面里反射自己。"
    }
  ]
};
