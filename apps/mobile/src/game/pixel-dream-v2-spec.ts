export interface PixelDreamV2GameSpec {
  id: string;
  title: string;
  subtitle: string;
  player: {
    label: string;
    startLevelId: string;
  };
  levels: PixelDreamV2LevelSpec[];
  endings: PixelDreamV2EndingSpec[];
}

export interface PixelDreamV2LevelSpec {
  id: string;
  name: string;
  objective: string;
  width: number;
  groundY: number;
  startX: number;
  palette: PixelDreamV2Palette;
  background: PixelDreamV2BackgroundSpec;
  tileLayers: PixelDreamV2TileLayerSpec[];
  walkableZones?: PixelDreamV2WalkableZoneSpec[];
  objects: PixelDreamV2ObjectSpec[];
  effects: PixelDreamV2EffectSpec[];
  collectibles: PixelDreamV2CollectibleSpec[];
  exit: PixelDreamV2ExitSpec;
}

export interface PixelDreamV2Palette {
  skyTop: string;
  skyBottom: string;
  far: string;
  mid: string;
  tileDark: string;
  tileMid: string;
  tileLight: string;
  accent: string;
  glow: string;
  shadow: string;
  text: string;
}

export interface PixelDreamV2BackgroundSpec {
  stars: number;
  parallax: Array<{
    id: string;
    kind: "cloud" | "ridge" | "nebula" | "lights";
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
    opacity?: number;
  }>;
}

export interface PixelDreamV2TileLayerSpec {
  id: string;
  tileSize: number;
  tiles: PixelDreamV2TileRectSpec[];
}

export interface PixelDreamV2TileRectSpec {
  id: string;
  tile: "road" | "platform" | "cabin_floor" | "wilderness" | "wood_floor" | "wet_tile" | "photo_floor";
  x: number;
  y: number;
  columns: number;
  rows: number;
}

export interface PixelDreamV2WalkableZoneSpec {
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  visibleWhenFlag?: string;
  hiddenWhenFlag?: string;
}

export type PixelDreamV2Sprite =
    | "saturn_near"
    | "saturn_far"
    | "bus_stop"
    | "bus"
    | "crowd"
    | "road_lines"
    | "bus_window_scene"
    | "bus_cabin"
    | "bus_door"
    | "horizon_mask"
    | "seat"
    | "empty_station"
    | "dust_lamp"
    | "photo_wall"
    | "photo_wall_awake"
    | "rain_window"
    | "studio_counter"
    | "old_camera"
    | "darkroom_door"
    | "darkroom_backdrop"
    | "chemical_trays"
    | "hanging_photo_strips"
    | "developing_rope"
    | "blank_photo"
    | "developed_photo"
    | "photo_door"
    | "film_edges"
    | "rain_bus_shelter"
    | "rain_station_sign"
    | "rain_station_sign_drip"
    | "station_bell"
    | "fish_bus_reflection"
    | "loop_puddle"
    | "stranger_raincoat"
    | "rain_curtain"
    | "classroom_blackboard"
    | "classroom_blackboard_bloom"
    | "chalk_window_closed"
    | "chalk_window_open"
    | "paper_desks_sprout"
    | "paper_desks_bloom"
    | "tree_shadow_floor"
    | "paper_orchard_canopy"
    | "paper_orchard_floor"
    | "paper_strip_foreground"
    | "paper_strip_bloom"
    | "classroom_notice"
    | "classroom_notice_bloom"
    | "deep_mall_arch"
    | "deep_mall_arch_awake"
    | "deep_mall_entrance"
    | "deep_mall_shops"
    | "deep_mall_shops_awake"
    | "deep_mall_escalator"
    | "deep_mall_escalator_awake"
    | "deep_mall_exit_sign"
    | "deep_mall_glow_fish"
    | "deep_mall_foreground"
    | "deep_mall_foreground_awake"
    | "lost_found_office"
    | "lost_found_office_gate"
    | "named_umbrella"
    | "empty_umbrella_spot"
    | "ticket_gate_belt"
    | "ownerless_umbrella_belt"
    | "umbrella_path"
    | "umbrella_forest"
    | "umbrella_forest_ticket_light"
    | "low_umbrella_rib"
    | (string & {});

export interface PixelDreamV2ObjectSpec {
  id: string;
  sprite: PixelDreamV2Sprite;
  layer: "backdrop" | "world" | "foreground";
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  message: string;
  hiddenWhenFlag?: string;
  visibleWhenFlag?: string;
  softObstacle?: boolean;
  interaction?: PixelDreamV2InteractionSpec;
}

export interface PixelDreamV2InteractionSpec {
  triggerFlag: string;
  message: string;
  repeatMessage: string;
  nextLevelId?: string;
  transitionDelayMs?: number;
  requiresFlag?: string;
  requiresMessage?: string;
}

export interface PixelDreamV2CollectibleSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  message: string;
}

export type PixelDreamV2EffectType =
    | "bus_arrival"
    | "saturn_recede"
    | "window_streaks"
    | "sparkles"
    | "pulse"
    | "camera_flash"
    | "photo_rain"
    | "develop_reveal"
    | "silhouette_reveal"
    | "paper_bloom"
    | "deepsea_shift"
    | "name_tag_wave"
    | "ticket_light"
    | (string & {});

export interface PixelDreamV2EffectSpec {
  id: string;
  triggerFlag: string;
  type: PixelDreamV2EffectType;
  layer: "backdrop" | "foreground";
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  secondaryColor?: string;
  count?: number;
  durationMs?: number;
}

export interface PixelDreamV2ExitSpec {
  x: number;
  range?: number;
  disabled?: boolean;
  label: string;
  message: string;
  nextLevelId?: string;
  transitionDelayMs?: number;
  requiresFlag?: string;
  requiresMessage?: string;
}

export interface PixelDreamV2EndingSpec {
  id: string;
  title: string;
  text: string;
}

const saturnNightPalette: PixelDreamV2Palette = {
  skyTop: "#101735",
  skyBottom: "#26316d",
  far: "#3b4376",
  mid: "#5a568a",
  tileDark: "#27263a",
  tileMid: "#44415f",
  tileLight: "#716b92",
  accent: "#f6c96b",
  glow: "#d8b4fe",
  shadow: "#070b1c",
  text: "#f8fafc",
};

const midnightPhotoPalette: PixelDreamV2Palette = {
  skyTop: "#140f1f",
  skyBottom: "#301a2c",
  far: "#3a2238",
  mid: "#5b3542",
  tileDark: "#201820",
  tileMid: "#493037",
  tileLight: "#8d5c55",
  accent: "#f2d27e",
  glow: "#ff6b7a",
  shadow: "#09070d",
  text: "#f8fafc",
};

const deepseaMallPalette: PixelDreamV2Palette = {
  skyTop: "#11141d",
  skyBottom: "#242530",
  far: "#282934",
  mid: "#353743",
  tileDark: "#090a10",
  tileMid: "#171920",
  tileLight: "#52616b",
  accent: "#d7dcdf",
  glow: "#7ff9ff",
  shadow: "#02050a",
  text: "#f8fafc",
};

const lostPropertyPalette: PixelDreamV2Palette = {
  skyTop: "#0b0e18",
  skyBottom: "#1a1f2f",
  far: "#242433",
  mid: "#3a3441",
  tileDark: "#17131a",
  tileMid: "#2d2630",
  tileLight: "#6f6271",
  accent: "#f4d38b",
  glow: "#f8fafc",
  shadow: "#06070d",
  text: "#f8fafc",
};

export const deepseaMallV2Game: PixelDreamV2GameSpec = {
  id: "deepsea-mall-v2",
  title: "深海商场",
  subtitle: "鱼鳞扶手、漂浮水族箱、发光鱼回到同一个入口",
  player: {
    label: "闯入者",
    startLevelId: "deepsea-mall-hall",
  },
  levels: [
    {
      id: "deepsea-mall-hall",
      name: "地下商场扶梯厅",
      objective: "沿着关门后的地下商场走到中央扶梯，触摸鱼鳞扶手。",
      width: 1240,
      groundY: 430,
      startX: 82,
      palette: deepseaMallPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "deep-mall-wall", kind: "ridge", x: 0, y: 102, width: 1240, height: 272, color: "#282934", opacity: 0.95 },
          { id: "deep-mall-ceiling", kind: "ridge", x: 0, y: 0, width: 1240, height: 66, color: "#0f121b", opacity: 0.95 },
          { id: "deep-mall-lights", kind: "lights", x: 120, y: 34, width: 920, height: 52, color: "#cfd7d8", opacity: 0.2 },
        ],
      },
      tileLayers: [
        {
          id: "deep-mall-floor",
          tileSize: 16,
          tiles: [
            { id: "deep-mall-floor-fill", tile: "wet_tile", x: 0, y: 430, columns: 78, rows: 7 },
            { id: "deep-mall-floor-front", tile: "platform", x: 0, y: 398, columns: 78, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "deep-mall-arch",
          sprite: "deep_mall_arch",
          layer: "backdrop",
          label: "关闭的地下商场",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "灯管还亮着，但没有任何脚步声。",
          hiddenWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-arch-awake",
          sprite: "deep_mall_arch_awake",
          layer: "backdrop",
          label: "深海商场",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "商场像沉到海底，灯管下面挂着水光。",
          visibleWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-entrance",
          sprite: "deep_mall_entrance",
          layer: "world",
          label: "B1 入口",
          x: 58,
          y: 156,
          width: 170,
          height: 250,
          message: "入口标牌写着 B1，像一直在等你绕回来。",
          visibleWhenFlag: "deepsea_handrail_touched",
          interaction: {
            triggerFlag: "deepsea_loop_return",
            message: "你靠近 B1 入口。发光鱼从右侧游回来，商场又回到关门后的白灯里。",
            repeatMessage: "B1 入口仍在这里，像回环没有真正结束。",
            nextLevelId: "deepsea-mall-hall",
          },
        },
        {
          id: "deep-mall-shops",
          sprite: "deep_mall_shops",
          layer: "backdrop",
          label: "半开的卷帘门",
          x: 92,
          y: 132,
          width: 1040,
          height: 264,
          message: "卷帘门后不是店铺，而是一排排睡着的水族箱。",
          hiddenWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-shops-awake",
          sprite: "deep_mall_shops_awake",
          layer: "backdrop",
          label: "漂浮的水族箱",
          x: 92,
          y: 70,
          width: 1040,
          height: 326,
          message: "水族箱已经游到了天花板附近。",
          visibleWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-escalator",
          sprite: "deep_mall_escalator",
          layer: "world",
          label: "鱼鳞扶手",
          x: 382,
          y: 122,
          width: 380,
          height: 332,
          message: "扶手上一片片反光，像湿掉的鱼鳞。",
          hiddenWhenFlag: "deepsea_handrail_touched",
          interaction: {
            triggerFlag: "deepsea_handrail_touched",
            message: "你触摸鱼鳞扶手。白灯变成深海蓝，水族箱从卷帘门后游向天花板，出口指示牌化成发光的鱼。",
            repeatMessage: "鱼鳞扶手已经湿透，整座商场都在水下发亮。",
          },
        },
        {
          id: "deep-mall-escalator-awake",
          sprite: "deep_mall_escalator_awake",
          layer: "world",
          label: "发亮的鱼鳞扶手",
          x: 382,
          y: 122,
          width: 380,
          height: 332,
          message: "每一级台阶都像鱼鳞一样亮着。",
          visibleWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-exit-sign",
          sprite: "deep_mall_exit_sign",
          layer: "world",
          label: "出口指示牌",
          x: 930,
          y: 266,
          width: 130,
          height: 54,
          message: "EXIT 的字有一点发潮。",
          hiddenWhenFlag: "deepsea_handrail_touched",
        },
        {
          id: "deep-mall-glow-fish",
          sprite: "deep_mall_glow_fish",
          layer: "world",
          label: "发光鱼",
          x: 910,
          y: 242,
          width: 180,
          height: 92,
          message: "发光鱼拖着水痕，朝 B1 入口的方向游。",
          visibleWhenFlag: "deepsea_handrail_touched",
          interaction: {
            triggerFlag: "deepsea_fish_followed",
            message: "你跟着发光鱼看过去，同一个 B1 入口被牵回视野里。",
            repeatMessage: "发光鱼仍绕着出口指示牌原来的位置打转。",
          },
        },
        {
          id: "deep-mall-foreground",
          sprite: "deep_mall_foreground",
          layer: "foreground",
          label: "商场前景立柱",
          x: 0,
          y: 0,
          width: 1240,
          height: 540,
          message: "前景立柱把商场切成一格一格的暗处。",
          hiddenWhenFlag: "deepsea_handrail_touched",
          softObstacle: true,
        },
        {
          id: "deep-mall-foreground-awake",
          sprite: "deep_mall_foreground_awake",
          layer: "foreground",
          label: "水下前景立柱",
          x: 0,
          y: 0,
          width: 1240,
          height: 540,
          message: "立柱像在水下轻轻晃。",
          visibleWhenFlag: "deepsea_handrail_touched",
          softObstacle: true,
        },
      ],
      collectibles: [
        {
          id: "deep-mall-wet-ticket",
          label: "湿掉的购物小票",
          x: 246,
          y: 356,
          message: "小票上没有价格，只印着一排细小的鱼鳞。",
        },
      ],
      effects: [
        {
          id: "deepsea-whole-scene-shift",
          triggerFlag: "deepsea_handrail_touched",
          type: "deepsea_shift",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 1240,
          height: 540,
          color: "#7ff9ff",
          secondaryColor: "#0a4454",
          count: 34,
          durationMs: 12000,
        },
      ],
      exit: {
        x: 1040,
        range: 118,
        disabled: false,
        label: "跟随发光鱼",
        message: "你跟着发光鱼走到右侧，又看见左侧同一个 B1 入口亮了起来。",
        requiresFlag: "deepsea_handrail_touched",
        requiresMessage: "出口指示牌还没有变成鱼。先去触摸中央扶梯的鱼鳞扶手。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "回环：同一个入口",
      text: "你跟着发光鱼绕了一圈，最后仍站在 B1 入口前。商场没有变大，只是你每次回来都更像在水下。",
    },
    {
      id: "follow",
      title: "回环：小票上的鱼鳞",
      text: "你带走了湿掉的小票。醒来时，手心里像还贴着一片很小的鱼鳞。",
    },
  ],
};

export const lostPropertyStationV2Game: PixelDreamV2GameSpec = {
  id: "lost-property-station-v2",
  title: "半夜失物招领处",
  subtitle: "姓名标签翻面、柜台成检票口、无主伞通向伞林",
  player: {
    label: "认领者",
    startLevelId: "lost-found-office-v2",
  },
  levels: [
    {
      id: "lost-found-office-v2",
      name: "第一幕：半夜失物招领处",
      objective: "找到角落里写着自己名字的湿雨伞。拿起它，姓名标签会开始翻面。",
      width: 1240,
      groundY: 430,
      startX: 80,
      palette: lostPropertyPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "lost-wall", kind: "ridge", x: 0, y: 92, width: 1240, height: 302, color: "#242433", opacity: 0.94 },
          { id: "lost-ceiling", kind: "ridge", x: 0, y: 0, width: 1240, height: 76, color: "#10121b", opacity: 0.96 },
          { id: "lost-lamp-glow", kind: "lights", x: 160, y: 54, width: 660, height: 80, color: "#f4d38b", opacity: 0.24 },
        ],
      },
      tileLayers: [
        {
          id: "lost-office-floor",
          tileSize: 16,
          tiles: [
            { id: "lost-office-floor-fill", tile: "wood_floor", x: 0, y: 430, columns: 78, rows: 7 },
            { id: "lost-office-front-edge", tile: "platform", x: 0, y: 398, columns: 78, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "lost-office-before",
          sprite: "lost_found_office",
          layer: "backdrop",
          label: "姓名标签墙",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "柜台后密密麻麻挂着别人的名字，标签像在等某个名字被认领。",
          hiddenWhenFlag: "lost_umbrella_claimed",
        },
        {
          id: "lost-office-after",
          sprite: "lost_found_office_gate",
          layer: "backdrop",
          label: "翻面的姓名标签",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "标签背面连成白色检票线，柜台已经折成闸口。",
          visibleWhenFlag: "lost_umbrella_claimed",
        },
        {
          id: "named-wet-umbrella",
          sprite: "named_umbrella",
          layer: "world",
          label: "写着你名字的湿雨伞",
          x: 188,
          y: 254,
          width: 124,
          height: 176,
          message: "伞柄上的姓名标签写着你的名字，水正从伞尖滴下来。",
          hiddenWhenFlag: "lost_umbrella_claimed",
          interaction: {
            triggerFlag: "lost_umbrella_claimed",
            message: "你拿起湿雨伞。柜台后所有姓名标签停了一秒，然后逐排翻面，柜台边缘折出检票口。",
            repeatMessage: "雨伞已经被认领，角落只剩一圈湿痕。",
          },
        },
        {
          id: "empty-umbrella-spot",
          sprite: "empty_umbrella_spot",
          layer: "world",
          label: "空出来的伞位",
          x: 188,
          y: 286,
          width: 124,
          height: 136,
          message: "伞位空了，地上留下写着你名字形状的水迹。",
          visibleWhenFlag: "lost_umbrella_claimed",
        },
        {
          id: "counter-bell-lost",
          sprite: "station_bell",
          layer: "world",
          label: "柜台铃",
          x: 436,
          y: 326,
          width: 58,
          height: 70,
          message: "铃没有响，只让几枚陌生姓名标签转向你。",
          interaction: {
            triggerFlag: "lost_counter_bell_checked",
            message: "你轻碰柜台铃。声音没有出现，反而有几枚标签露出空白背面。",
            repeatMessage: "柜台铃仍然不响，像这里只认名字，不认声音。",
          },
        },
      ],
      collectibles: [
        {
          id: "lost-small-tag",
          label: "空白姓名标签",
          x: 610,
          y: 332,
          message: "标签上没有字，只有一条像票根折痕的浅线。",
        },
      ],
      effects: [
        {
          id: "lost-name-tag-wave",
          triggerFlag: "lost_umbrella_claimed",
          type: "name_tag_wave",
          layer: "foreground",
          x: 0,
          y: 88,
          width: 980,
          height: 230,
          color: "#f8fafc",
          secondaryColor: "#f4d38b",
          count: 28,
          durationMs: 5600,
        },
      ],
      exit: {
        x: 1030,
        range: 150,
        label: "穿过检票口",
        message: "你穿过柜台折出的检票口。后面没有车站，只有一条黑色传送带。",
        nextLevelId: "lost-conveyor-gate-v2",
        requiresFlag: "lost_umbrella_claimed",
        requiresMessage: "柜台仍是柜台。先拿起写着你名字的湿雨伞。",
      },
    },
    {
      id: "lost-conveyor-gate-v2",
      name: "第二幕：检票口后的传送带",
      objective: "跟随传送带上的无主雨伞，让它们排成通往伞林的方向。",
      width: 1260,
      groundY: 430,
      startX: 72,
      palette: {
        ...lostPropertyPalette,
        skyTop: "#080b13",
        skyBottom: "#151a26",
        far: "#1d2130",
        mid: "#2b2c3a",
        accent: "#c8d7ff",
      },
      background: {
        stars: 0,
        parallax: [
          { id: "belt-dark-hall", kind: "ridge", x: 0, y: 92, width: 1260, height: 320, color: "#1d2130", opacity: 0.95 },
          { id: "belt-strip-light", kind: "lights", x: 160, y: 88, width: 760, height: 70, color: "#c8d7ff", opacity: 0.18 },
        ],
      },
      tileLayers: [
        {
          id: "belt-floor",
          tileSize: 16,
          tiles: [
            { id: "belt-floor-fill", tile: "wet_tile", x: 0, y: 430, columns: 79, rows: 7 },
            { id: "belt-front-edge", tile: "platform", x: 0, y: 398, columns: 79, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "ticket-gate-belt",
          sprite: "ticket_gate_belt",
          layer: "backdrop",
          label: "检票口后的黑色传送带",
          x: 0,
          y: 0,
          width: 1260,
          height: 430,
          message: "检票口后没有站台，只有行李传送带把无主雨伞送向黑暗。",
        },
        {
          id: "ownerless-umbrella-belt",
          sprite: "ownerless_umbrella_belt",
          layer: "world",
          label: "无主雨伞",
          x: 410,
          y: 270,
          width: 420,
          height: 150,
          message: "伞柄上都没有名字，它们杂乱地撞着传送带边缘。",
          hiddenWhenFlag: "lost_umbrellas_aligned",
          interaction: {
            triggerFlag: "lost_umbrellas_aligned",
            message: "你跟着无主雨伞走。伞柄像认出你手里的名字，逐把转向同一边，传送带尽头撑出伞林入口。",
            repeatMessage: "无主雨伞已经排好，像一条安静的队伍。",
          },
        },
        {
          id: "umbrella-path",
          sprite: "umbrella_path",
          layer: "world",
          label: "排成路的雨伞",
          x: 360,
          y: 242,
          width: 560,
          height: 178,
          message: "每把伞的伞柄都指向同一个方向，像行李带自己长出一条路。",
          visibleWhenFlag: "lost_umbrellas_aligned",
        },
        {
          id: "blank-luggage-tag",
          sprite: "classroom_notice",
          layer: "world",
          label: "空白行李牌",
          x: 206,
          y: 226,
          width: 128,
          height: 94,
          message: "牌面没有名字，只映出你雨伞上的水光。",
          interaction: {
            triggerFlag: "lost_blank_luggage_tag_checked",
            message: "你查看空白行李牌。它短暂折起一角，像一张还没有变成票根的姓名标签。",
            repeatMessage: "空白行李牌贴在检票口旁，什么也不写。",
          },
        },
      ],
      collectibles: [
        {
          id: "lost-belt-ticket-scrap",
          label: "传送带上的白边票屑",
          x: 720,
          y: 330,
          message: "票屑边缘有姓名标签的折痕。",
        },
      ],
      effects: [
        {
          id: "umbrella-path-shift",
          triggerFlag: "lost_umbrellas_aligned",
          type: "name_tag_wave",
          layer: "foreground",
          x: 330,
          y: 232,
          width: 640,
          height: 180,
          color: "#c8d7ff",
          secondaryColor: "#f8fafc",
          count: 18,
          durationMs: 5200,
        },
      ],
      exit: {
        x: 1048,
        range: 160,
        label: "进入伞林",
        message: "你沿着伞柄指向的路走下传送带，前面展开成一片伞林。",
        nextLevelId: "umbrella-forest-v2",
        requiresFlag: "lost_umbrellas_aligned",
        requiresMessage: "无主雨伞还没有排成路。先跟随传送带上的伞。",
      },
    },
    {
      id: "umbrella-forest-v2",
      name: "第三幕：伞林光幕",
      objective: "在伞林里打开自己的雨伞，看姓名标签折成白色票根。",
      width: 1180,
      groundY: 430,
      startX: 78,
      palette: {
        ...lostPropertyPalette,
        skyTop: "#071018",
        skyBottom: "#17242c",
        far: "#17333b",
        mid: "#2d4b4b",
        accent: "#f4d38b",
        glow: "#ffffff",
      },
      background: {
        stars: 0,
        parallax: [
          { id: "forest-umbrella-canopy", kind: "ridge", x: 0, y: 52, width: 1180, height: 350, color: "#17333b", opacity: 0.9 },
          { id: "forest-low-light", kind: "lights", x: 260, y: 72, width: 620, height: 120, color: "#f8fafc", opacity: 0.12 },
        ],
      },
      tileLayers: [
        {
          id: "forest-floor",
          tileSize: 16,
          tiles: [
            { id: "forest-floor-fill", tile: "wet_tile", x: 0, y: 430, columns: 74, rows: 7 },
            { id: "forest-front-edge", tile: "platform", x: 0, y: 398, columns: 74, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "umbrella-forest-before",
          sprite: "umbrella_forest",
          layer: "backdrop",
          label: "安静伞林",
          x: 0,
          y: 0,
          width: 1180,
          height: 430,
          message: "伞面一层层撑开，姓名标签像还没落下的叶子。",
          hiddenWhenFlag: "lost_own_umbrella_opened",
        },
        {
          id: "umbrella-forest-after",
          sprite: "umbrella_forest_ticket_light",
          layer: "backdrop",
          label: "票根光幕",
          x: 0,
          y: 0,
          width: 1180,
          height: 430,
          message: "白色票根挂满伞骨，光从每一道折痕里漏出来。",
          visibleWhenFlag: "lost_own_umbrella_opened",
        },
        {
          id: "own-umbrella-forest",
          sprite: "named_umbrella",
          layer: "world",
          label: "自己的雨伞",
          x: 510,
          y: 246,
          width: 146,
          height: 184,
          message: "这把伞在伞林里显得很小，伞柄上的名字却最亮。",
          interaction: {
            triggerFlag: "lost_own_umbrella_opened",
            message: "你打开自己的雨伞。远处姓名标签先对折，随后一排排挂到伞骨上，伞林变成白色票根光幕。",
            repeatMessage: "雨伞已经打开，伞骨上的票根仍在发光。",
          },
        },
        {
          id: "low-umbrella-rib",
          sprite: "low_umbrella_rib",
          layer: "world",
          label: "低垂伞骨",
          x: 268,
          y: 238,
          width: 180,
          height: 150,
          message: "伞骨低垂着，像等你确认那些票根以前确实是姓名标签。",
          interaction: {
            triggerFlag: "lost_low_rib_touched",
            message: "你碰到伞骨。附近几张票根轻轻响了一下，露出标签折过来的痕迹。",
            repeatMessage: "低垂伞骨上的票根还在轻响。",
          },
        },
      ],
      collectibles: [
        {
          id: "lost-white-ticket",
          label: "白色票根",
          x: 790,
          y: 290,
          message: "票根上没有站名，只留下很浅的姓名标签折痕。",
        },
      ],
      effects: [
        {
          id: "ticket-light-curtain",
          triggerFlag: "lost_own_umbrella_opened",
          type: "ticket_light",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 1180,
          height: 540,
          color: "#f8fafc",
          secondaryColor: "#f4d38b",
          count: 34,
          durationMs: 10000,
        },
      ],
      exit: {
        x: 1030,
        range: 170,
        label: "站在光幕前",
        message: "你站在票根光幕前。那些曾写着别人的名字的标签，终于变成一片可以通过的白光。",
        requiresFlag: "lost_own_umbrella_opened",
        requiresMessage: "伞林还没有打开。先打开你自己的雨伞。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "结局：白色票根",
      text: "你没有找到出口，只是被那些白色票根认出来。醒来时，伞柄上的名字还在脑子里微微发亮。",
    },
    {
      id: "follow",
      title: "结局：被认领的伞",
      text: "你带走了空白姓名标签、白边票屑和一张白色票根。它们放在一起，像一把伞终于知道自己属于谁。",
    },
  ],
};

export const midnightPhotoStudioV2Game: PixelDreamV2GameSpec = {
  id: "midnight-photo-studio-v2",
  title: "午夜照相馆",
  subtitle: "照片转头、暗房显影、照片门收束",
  player: {
    label: "误入者",
    startLevelId: "photo-studio-v2",
  },
  levels: [
    {
      id: "photo-studio-v2",
      name: "第一幕：旧照相馆大厅",
      objective: "找到柜台上的老式相机。按下快门后，照片里的雨会流到地板上。",
      width: 1180,
      groundY: 430,
      startX: 82,
      palette: midnightPhotoPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "studio-wall-shadow", kind: "ridge", x: 0, y: 128, width: 1180, height: 260, color: "#241827", opacity: 0.9 },
          { id: "street-rain-glow", kind: "lights", x: 40, y: 88, width: 280, height: 120, color: "#89d7ff", opacity: 0.28 },
          { id: "ceiling-dust", kind: "cloud", x: 520, y: 56, width: 330, height: 50, color: "#6f4c57", opacity: 0.46 },
        ],
      },
      tileLayers: [
        {
          id: "studio-floor",
          tileSize: 16,
          tiles: [
            { id: "studio-floor-fill", tile: "wood_floor", x: 0, y: 430, columns: 74, rows: 7 },
            { id: "studio-floor-front", tile: "platform", x: 0, y: 398, columns: 74, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "studio-rain-window",
          sprite: "rain_window",
          layer: "backdrop",
          label: "雨夜橱窗",
          x: 64,
          y: 92,
          width: 210,
          height: 242,
          message: "窗外的雨没有声音，像被玻璃贴住了。",
        },
        {
          id: "sleeping-photo-wall",
          sprite: "photo_wall",
          layer: "backdrop",
          label: "黑白照片墙",
          x: 310,
          y: 74,
          width: 570,
          height: 246,
          message: "照片里的人都低着头，像在等快门。",
          hiddenWhenFlag: "photo_camera_triggered",
        },
        {
          id: "awake-photo-wall",
          sprite: "photo_wall_awake",
          layer: "backdrop",
          label: "转头的照片墙",
          x: 310,
          y: 74,
          width: 570,
          height: 246,
          message: "所有照片都转过头看你，雨从相纸边缘滴下来。",
          visibleWhenFlag: "photo_camera_triggered",
        },
        {
          id: "studio-counter",
          sprite: "studio_counter",
          layer: "world",
          label: "旧柜台",
          x: 385,
          y: 326,
          width: 300,
          height: 96,
          message: "柜台上有压痕，像很多人曾把梦放在这里冲洗。",
        },
        {
          id: "old-camera",
          sprite: "old_camera",
          layer: "world",
          label: "老式相机",
          x: 492,
          y: 264,
          width: 104,
          height: 86,
          message: "镜头里没有你的脸，只有一间更暗的房间。",
          interaction: {
            triggerFlag: "photo_camera_triggered",
            message: "你按下快门。白光一闪，满墙照片同时转头，照片里的雨开始流到地板上。",
            repeatMessage: "快门已经按下，照片墙仍在看着你。",
          },
        },
        {
          id: "darkroom-door",
          sprite: "darkroom_door",
          layer: "world",
          label: "暗房门",
          x: 958,
          y: 252,
          width: 120,
          height: 178,
          message: "门缝里透出红光，像一条窄窄的走廊。",
          visibleWhenFlag: "photo_camera_triggered",
          interaction: {
            triggerFlag: "photo_enter_darkroom",
            message: "你推开暗房门。红光从门缝里铺出来，照片墙的雨声被关在身后。",
            repeatMessage: "暗房门已经打开。",
            nextLevelId: "darkroom-corridor-v2",
          },
        },
      ],
      collectibles: [
        {
          id: "negative-scrap",
          label: "湿掉的底片",
          x: 750,
          y: 342,
          message: "底片上没有人影，只有雨水倒着往上流。",
        },
      ],
      effects: [
        {
          id: "studio-camera-flash",
          triggerFlag: "photo_camera_triggered",
          type: "camera_flash",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 1180,
          height: 540,
          color: "#fff7d6",
          durationMs: 900,
        },
        {
          id: "photo-wall-rain",
          triggerFlag: "photo_camera_triggered",
          type: "photo_rain",
          layer: "foreground",
          x: 320,
          y: 120,
          width: 540,
          height: 300,
          color: "#9ee7ff",
          secondaryColor: "#f8fafc",
          count: 22,
          durationMs: 12000,
        },
      ],
      exit: {
        x: 1022,
        range: 0,
        disabled: true,
        label: "进暗房",
        message: "你走进暗房。",
        requiresFlag: "photo_camera_triggered",
        requiresMessage: "暗房门还没有出现。先去按下柜台上的快门。",
      },
    },
    {
      id: "darkroom-corridor-v2",
      name: "第二幕：暗房红光走廊",
      objective: "走进红光深处，拉动显影绳，让尽头的空白相纸显影。",
      width: 1120,
      groundY: 430,
      startX: 72,
      palette: {
        ...midnightPhotoPalette,
        skyTop: "#10070b",
        skyBottom: "#330b16",
        far: "#42121e",
        mid: "#7b2633",
        glow: "#ff405a",
      },
      background: {
        stars: 0,
        parallax: [
          { id: "darkroom-depth", kind: "ridge", x: 0, y: 92, width: 1120, height: 310, color: "#250711", opacity: 0.92 },
          { id: "safe-light", kind: "lights", x: 180, y: 84, width: 720, height: 150, color: "#ff405a", opacity: 0.45 },
        ],
      },
      tileLayers: [
        {
          id: "darkroom-floor",
          tileSize: 16,
          tiles: [
            { id: "darkroom-floor-fill", tile: "wet_tile", x: 0, y: 430, columns: 70, rows: 7 },
            { id: "darkroom-walk-strip", tile: "platform", x: 0, y: 398, columns: 70, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "darkroom-backdrop",
          sprite: "darkroom_backdrop",
          layer: "backdrop",
          label: "红光走廊",
          x: 0,
          y: 76,
          width: 1120,
          height: 350,
          message: "走廊很长，红光把每一张相纸都照得像眼皮。",
        },
        {
          id: "blank-photo",
          sprite: "blank_photo",
          layer: "backdrop",
          label: "空白相纸",
          x: 842,
          y: 142,
          width: 178,
          height: 240,
          message: "它还是空白的，但空白里有一条门缝。",
          hiddenWhenFlag: "photo_developed",
        },
        {
          id: "developed-photo",
          sprite: "developed_photo",
          layer: "backdrop",
          label: "显影照片",
          x: 842,
          y: 142,
          width: 178,
          height: 240,
          message: "照片显出一扇门，门后的白光没有影子。",
          visibleWhenFlag: "photo_developed",
          interaction: {
            triggerFlag: "photo_enter_door_room",
            message: "你靠近显影照片。相纸的边缘变厚，像门框一样立起来。",
            repeatMessage: "照片门已经在等你。",
            nextLevelId: "photo-door-room-v2",
          },
        },
        {
          id: "chemical-trays",
          sprite: "chemical_trays",
          layer: "world",
          label: "显影托盘",
          x: 210,
          y: 352,
          width: 250,
          height: 74,
          message: "托盘里的水纹像在倒放一场雨。",
        },
        {
          id: "developing-rope",
          sprite: "developing_rope",
          layer: "world",
          label: "显影绳",
          x: 514,
          y: 138,
          width: 64,
          height: 286,
          message: "绳子轻轻晃着，像有人刚刚拉过。",
          interaction: {
            triggerFlag: "photo_developed",
            message: "你拉下显影绳。红光抖了一下，尽头的空白相纸慢慢显出门的轮廓。",
            repeatMessage: "显影绳还在滴水，照片门已经出现。",
          },
        },
        {
          id: "hanging-photo-strips",
          sprite: "hanging_photo_strips",
          layer: "foreground",
          label: "悬挂相纸帘",
          x: 300,
          y: 104,
          width: 450,
          height: 318,
          message: "相纸贴到肩膀又松开，像走廊在检查你是不是照片里的人。",
          softObstacle: true,
        },
      ],
      collectibles: [
        {
          id: "red-negative",
          label: "红光底片",
          x: 336,
          y: 326,
          message: "底片被红光泡透，里面的门还没有完全显影。",
        },
      ],
      effects: [
        {
          id: "developed-photo-reveal",
          triggerFlag: "photo_developed",
          type: "develop_reveal",
          layer: "foreground",
          x: 800,
          y: 112,
          width: 250,
          height: 300,
          color: "#ff405a",
          secondaryColor: "#fff1f2",
          count: 18,
          durationMs: 5200,
        },
      ],
      exit: {
        x: 928,
        range: 0,
        disabled: true,
        label: "进照片",
        message: "你走近显影后的照片。",
        requiresFlag: "photo_developed",
        requiresMessage: "照片还没有显影。先拉动显影绳。",
      },
    },
    {
      id: "photo-door-room-v2",
      name: "第三幕：照片门前",
      objective: "靠近黑暗中的巨大照片门。触摸它，让自己被显影进照片里。",
      width: 1000,
      groundY: 430,
      startX: 80,
      palette: {
        ...midnightPhotoPalette,
        skyTop: "#07060b",
        skyBottom: "#17101a",
        far: "#17101a",
        mid: "#372334",
        accent: "#fff1b8",
        glow: "#f8fafc",
      },
      background: {
        stars: 34,
        parallax: [
          { id: "film-void", kind: "nebula", x: 110, y: 72, width: 720, height: 300, color: "#3b2336", opacity: 0.58 },
          { id: "paper-glow", kind: "lights", x: 520, y: 142, width: 300, height: 180, color: "#fff1b8", opacity: 0.18 },
        ],
      },
      tileLayers: [
        {
          id: "photo-door-floor",
          tileSize: 16,
          tiles: [
            { id: "photo-reflect-floor", tile: "photo_floor", x: 0, y: 430, columns: 63, rows: 7 },
            { id: "photo-floor-line", tile: "platform", x: 0, y: 398, columns: 63, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "photo-door",
          sprite: "photo_door",
          layer: "world",
          label: "照片门",
          x: 602,
          y: 150,
          width: 230,
          height: 280,
          message: "门还像一张照片，但你的影子已经在里面了。",
          interaction: {
            triggerFlag: "entered_photo",
            message: "你触摸照片。相纸向内打开，里面的你也伸出手。",
            repeatMessage: "照片门已经打开，白光从门缝里溢出来。",
          },
        },
        {
          id: "film-burn-edges",
          sprite: "film_edges",
          layer: "foreground",
          label: "胶片烧边",
          x: 0,
          y: 0,
          width: 1000,
          height: 540,
          message: "胶片边缘在无声地燃烧。",
        },
      ],
      collectibles: [
        {
          id: "paper-grain",
          label: "相纸颗粒",
          x: 368,
          y: 328,
          message: "相纸颗粒像微小的星点，沾在你的手心。",
        },
      ],
      effects: [
        {
          id: "photo-door-whiteout",
          triggerFlag: "entered_photo",
          type: "silhouette_reveal",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 1000,
          height: 540,
          color: "#fff7d6",
          secondaryColor: "#f8fafc",
          durationMs: 4200,
        },
      ],
      exit: {
        x: 716,
        range: 130,
        label: "进入照片",
        message: "你走进照片门。白光把房间、红灯和所有照片一起冲洗掉。",
        requiresFlag: "entered_photo",
        requiresMessage: "照片门还没有打开。先触摸它。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "结局：被显影的人",
      text: "你醒来时，仍记得暗房里的红光。梦像一张还没干的照片，轻轻贴在眼皮后面。",
    },
    {
      id: "follow",
      title: "结局：带着底片醒来",
      text: "你带走了湿底片、红光底片和相纸颗粒。醒来后，房间角落像暗房一样慢慢亮了一下。",
    },
  ],
};

const rainBusStopPalette: PixelDreamV2Palette = {
  skyTop: "#07111f",
  skyBottom: "#14263a",
  far: "#203346",
  mid: "#315069",
  tileDark: "#111b27",
  tileMid: "#243447",
  tileLight: "#5f7f96",
  accent: "#f2d37a",
  glow: "#80e7ff",
  shadow: "#050914",
  text: "#f8fafc",
};

export const rainBusStopLoopV2Game: PixelDreamV2GameSpec = {
  id: "rain-bus-stop-loop-v2",
  title: "雨站牌",
  subtitle: "按铃、倒影公交、回到同一站台",
  player: {
    label: "等车的人",
    startLevelId: "rain-bus-stop-loop",
  },
  levels: [
    {
      id: "rain-bus-stop-loop",
      name: "雨夜公交站",
      objective: "雨夜的站牌在发暗。按下小铃，让水洼里出现那辆不会停下的车。",
      width: 1180,
      groundY: 430,
      startX: 82,
      palette: rainBusStopPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "rain-street-depth", kind: "ridge", x: 0, y: 270, width: 1180, height: 170, color: "#172536", opacity: 0.94 },
          { id: "blurred-lamps-left", kind: "lights", x: 80, y: 135, width: 360, height: 125, color: "#80e7ff", opacity: 0.24 },
          { id: "blurred-lamps-right", kind: "lights", x: 600, y: 118, width: 430, height: 120, color: "#f2d37a", opacity: 0.22 },
          { id: "low-rain-cloud", kind: "cloud", x: 350, y: 72, width: 420, height: 64, color: "#41657b", opacity: 0.36 },
        ],
      },
      tileLayers: [
        {
          id: "wet-platform",
          tileSize: 16,
          tiles: [
            { id: "wet-platform-fill", tile: "wet_tile", x: 0, y: 430, columns: 74, rows: 7 },
            { id: "wet-platform-top", tile: "platform", x: 0, y: 398, columns: 74, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "rain-bus-shelter",
          sprite: "rain_bus_shelter",
          layer: "backdrop",
          label: "空候车亭",
          x: 210,
          y: 218,
          width: 420,
          height: 208,
          message: "候车亭空着，玻璃里只有一层又一层等车的影子。",
        },
        {
          id: "rain-station-sign",
          sprite: "rain_station_sign",
          layer: "world",
          label: "褪色站牌",
          x: 430,
          y: 250,
          width: 96,
          height: 178,
          message: "目的地被雨泡得很淡，像下一站从来没有写清楚。",
          hiddenWhenFlag: "rain_bell_pressed",
        },
        {
          id: "rain-station-sign-drip",
          sprite: "rain_station_sign_drip",
          layer: "world",
          label: "滴水站牌",
          x: 430,
          y: 250,
          width: 96,
          height: 178,
          message: "站名的字往下滴，像它们决定不再指路。",
          visibleWhenFlag: "rain_bell_pressed",
        },
        {
          id: "station-bell",
          sprite: "station_bell",
          layer: "world",
          label: "站牌下的小铃",
          x: 518,
          y: 342,
          width: 52,
          height: 60,
          message: "小铃没有按钮，只有一片湿亮的铜片。",
          interaction: {
            triggerFlag: "rain_bell_pressed",
            message: "你按下小铃。雨停了一秒，站牌文字滑成水滴，远处水洼里亮起一排像鱼鳞的车窗。",
            repeatMessage: "小铃还在轻轻震，雨声像刚刚被剪掉一小段。",
          },
        },
        {
          id: "fish-bus-reflection",
          sprite: "fish_bus_reflection",
          layer: "backdrop",
          label: "鱼形公交倒影",
          x: 760,
          y: 318,
          width: 260,
          height: 92,
          message: "一排亮窗从水洼里游过，车身像鱼，路线牌像一只眼睛。",
          visibleWhenFlag: "rain_bell_pressed",
        },
        {
          id: "right-puddle-loop",
          sprite: "loop_puddle",
          layer: "world",
          label: "右侧大水洼",
          x: 858,
          y: 386,
          width: 210,
          height: 48,
          message: "水面很浅，却映着一条比街道更长的路。",
          interaction: {
            triggerFlag: "rain_loop_once",
            message: "你踩进水洼。亮窗从脚下游过，下一步又落回同一个站牌前。",
            repeatMessage: "水洼恢复成普通倒影，只有站台上的雨衣证明你走过一次。",
            requiresFlag: "rain_bell_pressed",
            requiresMessage: "水洼只是普通水洼。先按下站牌下的小铃。",
            nextLevelId: "rain-bus-stop-loop",
          },
        },
        {
          id: "stranger-raincoat",
          sprite: "stranger_raincoat",
          layer: "world",
          label: "陌生雨衣",
          x: 268,
          y: 310,
          width: 74,
          height: 116,
          message: "这件雨衣不属于你。袖口还在滴水，像它比你更早循环回来。",
          visibleWhenFlag: "rain_loop_once",
        },
        {
          id: "rain-curtain",
          sprite: "rain_curtain",
          layer: "foreground",
          label: "候车亭雨帘",
          x: 620,
          y: 96,
          width: 300,
          height: 330,
          message: "雨帘贴到身上又滑开，像站台不太愿意放你过去。",
          softObstacle: true,
        },
      ],
      collectibles: [
        {
          id: "wet-ticket-drop",
          label: "湿车票",
          x: 735,
          y: 344,
          message: "车票上没有线路，只有一小排发亮的窗。",
        },
      ],
      effects: [
        {
          id: "bell-rain-pause",
          triggerFlag: "rain_bell_pressed",
          type: "photo_rain",
          layer: "foreground",
          x: 0,
          y: 72,
          width: 1180,
          height: 360,
          color: "#80e7ff",
          secondaryColor: "#f8fafc",
          count: 28,
          durationMs: 16000,
        },
        {
          id: "puddle-loop-glow",
          triggerFlag: "rain_bell_pressed",
          type: "sparkles",
          layer: "foreground",
          x: 830,
          y: 332,
          width: 260,
          height: 90,
          color: "#80e7ff",
          secondaryColor: "#f2d37a",
          count: 10,
          durationMs: 16000,
        },
        {
          id: "loop-return-pulse",
          triggerFlag: "rain_loop_once",
          type: "pulse",
          layer: "foreground",
          x: 242,
          y: 286,
          width: 118,
          height: 150,
          color: "#f2d37a",
          secondaryColor: "#f8fafc",
          durationMs: 9000,
        },
      ],
      exit: {
        x: 1040,
        range: 0,
        disabled: true,
        label: "走进水洼",
        message: "你走进水洼，又回到同一个站牌。",
        requiresFlag: "rain_bell_pressed",
        requiresMessage: "水洼还没有显影。先按铃。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "闭环：雨衣留在站台",
      text: "你没有真正离开站牌。只是雨衣出现以后，等待变得可以被证明。",
    },
    {
      id: "follow",
      title: "闭环：亮窗从水下游过",
      text: "湿车票贴在手心，水洼里的车窗还在游动。你知道下一次按铃，站台会再次认出你。",
    },
  ],
};

const paperOrchardPalette: PixelDreamV2Palette = {
  skyTop: "#17251f",
  skyBottom: "#314d3d",
  far: "#3e5b45",
  mid: "#6c7654",
  tileDark: "#1f1a18",
  tileMid: "#4b342b",
  tileLight: "#9b7557",
  accent: "#f5f1d8",
  glow: "#b7f0b1",
  shadow: "#070b08",
  text: "#f8fafc",
};

export const paperOrchardV2Game: PixelDreamV2GameSpec = {
  id: "paper-orchard-v2",
  title: "Paper Orchard",
  subtitle: "粉笔窗、纸芽课桌、安静果园",
  player: {
    label: "迟到学生",
    startLevelId: "paper-orchard-classroom",
  },
  levels: [
    {
      id: "paper-orchard-classroom",
      name: "空教室纸芽",
      objective: "走向黑板上的粉笔窗。触摸窗台，让教室慢慢开成一座纸果园。",
      width: 1160,
      groundY: 430,
      startX: 74,
      palette: paperOrchardPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "classroom-back-wall", kind: "ridge", x: 0, y: 132, width: 1160, height: 290, color: "#24302b", opacity: 0.92 },
          { id: "soft-tree-glow", kind: "cloud", x: 565, y: 78, width: 420, height: 76, color: "#91c987", opacity: 0.22 },
          { id: "chalk-dust-light", kind: "lights", x: 560, y: 118, width: 420, height: 140, color: "#f5f1d8", opacity: 0.14 },
        ],
      },
      tileLayers: [
        {
          id: "classroom-wood-floor",
          tileSize: 16,
          tiles: [
            { id: "classroom-floor-fill", tile: "wood_floor", x: 0, y: 430, columns: 73, rows: 7 },
            { id: "classroom-floor-top", tile: "platform", x: 0, y: 398, columns: 73, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "classroom-notice",
          sprite: "classroom_notice",
          layer: "world",
          label: "空白公告栏",
          x: 104,
          y: 138,
          width: 176,
          height: 118,
          message: "公告栏上没有通知，只留着被撕下来的白边。",
          hiddenWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "empty_notice_read",
            message: "你看见公告栏边缘有一行浅粉笔字：今天没有点名。纸芽在课桌上轻轻卷了一下。",
            repeatMessage: "公告栏仍然空着，那行字像被擦掉过很多次。",
          },
        },
        {
          id: "classroom-notice-bloom",
          sprite: "classroom_notice_bloom",
          layer: "world",
          label: "长出叶影的公告栏",
          x: 104,
          y: 138,
          width: 176,
          height: 118,
          message: "公告栏上的白边变成小叶影，像一张不再需要公布的试卷。",
          visibleWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "bloom_notice_read",
            message: "你靠近公告栏，叶影拼出一行字：下课以后，果园继续留在这里。",
            repeatMessage: "叶影慢慢散开，又回到空白边缘。",
          },
        },
        {
          id: "classroom-blackboard",
          sprite: "classroom_blackboard",
          layer: "backdrop",
          label: "深绿色黑板",
          x: 575,
          y: 92,
          width: 410,
          height: 248,
          message: "黑板占据整面墙，粉笔线条像刚刚被梦画上去。",
          hiddenWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "paper-orchard-canopy",
          sprite: "paper_orchard_canopy",
          layer: "backdrop",
          label: "纸果园树冠",
          x: 0,
          y: 44,
          width: 1160,
          height: 232,
          message: "教室上方变成安静树冠，叶片像被折过的白纸。",
          visibleWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "classroom-blackboard-bloom",
          sprite: "classroom_blackboard_bloom",
          layer: "backdrop",
          label: "变成果园的黑板",
          x: 575,
          y: 92,
          width: 410,
          height: 248,
          message: "黑板没有消失，只是长出树影，粉笔窗变成果园里的一块白光。",
          visibleWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "tree-shadow-floor",
          sprite: "tree_shadow_floor",
          layer: "backdrop",
          label: "流入教室的树影",
          x: 360,
          y: 306,
          width: 650,
          height: 118,
          message: "树影从黑板下方流出来，铺在地板上像很浅的水。",
          visibleWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "paper-orchard-floor",
          sprite: "paper_orchard_floor",
          layer: "world",
          label: "纸草地面",
          x: 0,
          y: 386,
          width: 1160,
          height: 48,
          message: "木地板的缝里长出纸草，走廊还在，但已经不像教室。",
          visibleWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "paper-desks-sprout",
          sprite: "paper_desks_sprout",
          layer: "world",
          label: "长出纸芽的课桌",
          x: 210,
          y: 310,
          width: 430,
          height: 118,
          message: "课桌边缘卷起白色纸芽，像作业本正在发芽。",
          hiddenWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "paper_sprouts_checked",
            message: "你碰了碰纸芽。它没有展开，只把一小片白纸卷得更紧，像在等黑板先开窗。",
            repeatMessage: "纸芽仍然收着，所有课桌都朝黑板那边倾了一点。",
          },
        },
        {
          id: "paper-desks-bloom",
          sprite: "paper_desks_bloom",
          layer: "world",
          label: "开成纸花的课桌",
          x: 210,
          y: 288,
          width: 470,
          height: 138,
          message: "纸芽一排排打开，课桌变成安静的白色纸花。",
          visibleWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "paper_flowers_answered",
            message: "你碰到纸花，花瓣像翻页一样开合，露出一行很小的作业题：把教室改写成果园。",
            repeatMessage: "纸花轻轻翻页，像已经交上了答案。",
          },
        },
        {
          id: "chalk-window-closed",
          sprite: "chalk_window_closed",
          layer: "world",
          label: "粉笔窗台",
          x: 715,
          y: 160,
          width: 180,
          height: 142,
          message: "这扇窗只是粉笔线，却有一截可以触摸的窗台。",
          hiddenWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "paper_orchard_bloomed",
            message: "你碰到粉笔窗台。粉笔灰像花粉一样散开，窗外的树影流进教室，课桌依次开成白色纸花。",
            repeatMessage: "粉笔窗已经打开，教室正在变成果园。",
          },
        },
        {
          id: "chalk-window-open",
          sprite: "chalk_window_open",
          layer: "world",
          label: "打开的粉笔窗",
          x: 705,
          y: 142,
          width: 206,
          height: 178,
          message: "窗里不是外面，而是一片浅绿色安静。",
          visibleWhenFlag: "paper_orchard_bloomed",
          interaction: {
            triggerFlag: "entered_chalk_light",
            message: "你靠近窗光。窗里浮出你的剪影，纸花和教室边缘一起慢慢变白。",
            repeatMessage: "窗光里只剩安静的纸花。",
          },
        },
        {
          id: "paper-strip-foreground",
          sprite: "paper_strip_foreground",
          layer: "foreground",
          label: "垂落纸条",
          x: 0,
          y: 62,
          width: 1160,
          height: 300,
          message: "纸条垂在前景，像教室把旧试卷挂成了树枝。",
          hiddenWhenFlag: "paper_orchard_bloomed",
        },
        {
          id: "paper-strip-bloom",
          sprite: "paper_strip_bloom",
          layer: "foreground",
          label: "纸枝前景",
          x: 0,
          y: 42,
          width: 1160,
          height: 330,
          message: "旧试卷变成前景纸枝，白色花瓣挂在上面。",
          visibleWhenFlag: "paper_orchard_bloomed",
        },
      ],
      collectibles: [
        {
          id: "paper-flower-piece",
          label: "白色纸花",
          x: 424,
          y: 312,
          message: "纸花没有香味，只有一点粉笔灰。",
        },
      ],
      effects: [
        {
          id: "paper-bloom-unfold",
          triggerFlag: "paper_orchard_bloomed",
          type: "paper_bloom",
          layer: "foreground",
          x: 214,
          y: 240,
          width: 500,
          height: 180,
          color: "#f5f1d8",
          secondaryColor: "#b7f0b1",
          count: 5,
          durationMs: 5200,
        },
        {
          id: "paper-sprout-rustle",
          triggerFlag: "paper_sprouts_checked",
          type: "sparkles",
          layer: "foreground",
          x: 236,
          y: 270,
          width: 330,
          height: 120,
          color: "#f5f1d8",
          secondaryColor: "#b7f0b1",
          count: 8,
          durationMs: 4200,
        },
        {
          id: "paper-flower-answer",
          triggerFlag: "paper_flowers_answered",
          type: "paper_bloom",
          layer: "foreground",
          x: 238,
          y: 232,
          width: 380,
          height: 170,
          color: "#f8fafc",
          secondaryColor: "#b7f0b1",
          count: 4,
          durationMs: 5600,
        },
        {
          id: "notice-leaf-words",
          triggerFlag: "bloom_notice_read",
          type: "sparkles",
          layer: "foreground",
          x: 92,
          y: 116,
          width: 210,
          height: 130,
          color: "#b7f0b1",
          secondaryColor: "#f5f1d8",
          count: 9,
          durationMs: 5200,
        },
        {
          id: "paper-orchard-fade",
          triggerFlag: "entered_chalk_light",
          type: "silhouette_reveal",
          layer: "foreground",
          x: 0,
          y: 0,
          width: 1160,
          height: 540,
          color: "#f5f1d8",
          secondaryColor: "#f8fafc",
          durationMs: 4200,
        },
      ],
      exit: {
        x: 810,
        range: 132,
        label: "进入窗光",
        message: "你走进粉笔窗的光里。纸花和教室边缘一同淡出。",
        requiresFlag: "entered_chalk_light",
        requiresMessage: "窗光还没有完全打开。先触摸粉笔窗台。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "结局：纸果园",
      text: "教室没有消失，只是变得很安静。醒来时，你还记得课桌开成白色纸花的顺序。",
    },
    {
      id: "follow",
      title: "结局：带走一朵纸花",
      text: "你把白色纸花攥在手里，粉笔灰落在掌心。窗外的树影像一行没有写完的字。",
    },
  ],
};

export const saturnHighwayV2Game: PixelDreamV2GameSpec = {
  id: "saturn-highway-renderer-v2",
  title: "公路尽头渐远的土星（Renderer v2）",
  subtitle: "站牌召车、车厢远离、荒野回望",
  player: {
    label: "坐过站的你",
    startLevelId: "saturn-stop-v2",
  },
  levels: [
    {
      id: "saturn-stop-v2",
      name: "第一幕：土星站牌",
      objective: "土星巨大地贴着地平线。按亮公交站牌，让车从土星的光里开来。",
      width: 1320,
      groundY: 430,
      startX: 90,
      palette: saturnNightPalette,
      background: {
        stars: 42,
        parallax: [
          { id: "near-ridge", kind: "ridge", x: 0, y: 306, width: 760, height: 150, color: "#354174", opacity: 0.9 },
          { id: "right-ridge", kind: "ridge", x: 550, y: 284, width: 860, height: 172, color: "#4a4575", opacity: 0.82 },
          { id: "cloud-a", kind: "cloud", x: 760, y: 74, width: 230, height: 54, color: "#7771aa", opacity: 0.78 },
          { id: "cloud-b", kind: "cloud", x: 1040, y: 128, width: 210, height: 48, color: "#555b91", opacity: 0.68 },
          { id: "station-lights", kind: "lights", x: 540, y: 296, width: 540, height: 90, color: "#f6c96b", opacity: 0.42 },
        ],
      },
      tileLayers: [
        {
          id: "station-road",
          tileSize: 16,
          tiles: [
            { id: "road-fill", tile: "road", x: 0, y: 430, columns: 83, rows: 7 },
            { id: "station-curb", tile: "platform", x: 420, y: 394, columns: 43, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "saturn-wall",
          sprite: "saturn_near",
          layer: "backdrop",
          label: "地平线上的巨大土星",
          x: -250,
          y: -140,
          width: 1280,
          height: 780,
          message: "土星近得像压在站台后面，整条公路都被它照亮。",
        },
        {
          id: "saturn-horizon-mask-v2",
          sprite: "horizon_mask",
          layer: "backdrop",
          label: "压住土星的地平线",
          x: 0,
          y: 284,
          width: 1320,
          height: 190,
          message: "地平线挡住了土星的下半边，像世界只露出一半。",
        },
        {
          id: "station-lines",
          sprite: "road_lines",
          layer: "world",
          label: "站台前的公路",
          x: 520,
          y: 402,
          width: 520,
          height: 48,
          message: "公路线朝土星弯过去，像梦在提醒你方向已经不稳定。",
        },
        {
          id: "saturn-bus-stop-v2",
          sprite: "bus_stop",
          layer: "world",
          label: "发光公交站牌",
          x: 512,
          y: 316,
          width: 96,
          height: 120,
          message: "站牌没有路线图，只亮着一圈土星环和一个模糊的站名。",
          interaction: {
            triggerFlag: "saturn_bus_called_v2",
            message: "你按亮站牌。远处传来刹车声，公交车从土星的光里驶来，停在站台边。",
            repeatMessage: "站牌还亮着，公交车已经停在前方。",
          },
        },
        {
          id: "waiting-crowd-v2",
          sprite: "crowd",
          layer: "world",
          label: "准备下车的人群",
          x: 640,
          y: 354,
          width: 160,
          height: 82,
          message: "人群很热闹，像他们早就知道该在这里下车。",
        },
        {
          id: "arriving-bus-v2",
          sprite: "bus",
          layer: "world",
          label: "开来的公交车",
          x: 842,
          y: 346,
          width: 220,
          height: 92,
          message: "车门打开，车厢里暗暗发亮。",
          visibleWhenFlag: "saturn_bus_called_v2",
          interaction: {
            triggerFlag: "board_bus_v2",
            message: "你走上公交车。车门在身后合上，土星的光变成一扇车窗。",
            repeatMessage: "车门已经合上。",
            nextLevelId: "bus-interior-v2",
          },
        },
      ],
      collectibles: [
        {
          id: "ticket-v2",
          label: "没有终点的车票",
          x: 930,
          y: 310,
          message: "车票上没有终点，只有一圈浅浅的土星环。",
        },
      ],
      effects: [
        {
          id: "bus-arrival-v2",
          triggerFlag: "saturn_bus_called_v2",
          type: "bus_arrival",
          layer: "foreground",
          x: 690,
          y: 344,
          width: 430,
          height: 96,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          count: 8,
          durationMs: 4600,
        },
      ],
      exit: {
        x: 940,
        range: 0,
        disabled: true,
        label: "上车",
        message: "你走进车厢。门合上的时候，土星还像站台一样贴在窗外。",
        requiresFlag: "saturn_bus_called_v2",
        requiresMessage: "公交车还没来。先去按亮公交站牌。",
      },
    },
    {
      id: "bus-interior-v2",
      name: "第二幕：车厢里",
      objective: "现在视角在公交车内部。看向车窗，土星会开始远去。",
      width: 1080,
      groundY: 430,
      startX: 90,
      palette: {
        ...saturnNightPalette,
        skyTop: "#0c112c",
        skyBottom: "#1a244d",
        tileDark: "#242236",
        tileMid: "#3c3853",
        tileLight: "#6d6688",
      },
      background: {
        stars: 22,
        parallax: [
          { id: "window-ridge-a", kind: "ridge", x: 0, y: 298, width: 560, height: 160, color: "#232b4e", opacity: 0.86 },
          { id: "window-ridge-b", kind: "ridge", x: 430, y: 306, width: 640, height: 150, color: "#332f52", opacity: 0.82 },
          { id: "window-cloud-a", kind: "cloud", x: 680, y: 112, width: 260, height: 54, color: "#545082", opacity: 0.65 },
        ],
      },
      tileLayers: [
        {
          id: "cabin-floor",
          tileSize: 16,
          tiles: [
            { id: "cabin-floor-fill", tile: "cabin_floor", x: 0, y: 430, columns: 68, rows: 7 },
            { id: "aisle-shadow", tile: "platform", x: 0, y: 396, columns: 68, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "bus-window-v2",
          sprite: "bus_window_scene",
          layer: "backdrop",
          label: "公交车窗",
          x: 92,
          y: 74,
          width: 840,
          height: 230,
          message: "窗框把土星切成三块，车厢里的震动越来越明显。",
          interaction: {
            triggerFlag: "bus_window_recede_v2",
            message: "你贴近车窗。车没有减速，土星从窗外滑向远处，站台和人群被甩成细小的光点。",
            repeatMessage: "土星已经退远，窗外只剩拉长的公路线。",
          },
        },
        {
          id: "bus-cabin-v2",
          sprite: "bus_cabin",
          layer: "foreground",
          label: "公交车厢",
          x: 0,
          y: 36,
          width: 1080,
          height: 420,
          message: "扶手、吊环和窗柱把窗外的土星变成被分割的梦。",
        },
        {
          id: "bus-door-v2",
          sprite: "bus_door",
          layer: "foreground",
          label: "车门",
          x: 948,
          y: 278,
          width: 92,
          height: 150,
          message: "车门的缝里有一道很蓝的光，像车在等你确认已经错过了那一站。",
          interaction: {
            triggerFlag: "leave_bus_v2",
            message: "车门打开。你下车，发现热闹站点已经不在这里。",
            repeatMessage: "车门向荒野敞开。",
            requiresFlag: "bus_window_recede_v2",
            requiresMessage: "车门还没有开。车窗外的土星还没有远去。",
            nextLevelId: "wilderness-v2",
          },
        },
        {
          id: "front-seat-v2",
          sprite: "seat",
          layer: "world",
          label: "前排空座",
          x: 270,
          y: 332,
          width: 134,
          height: 92,
          message: "座位轻轻震动，像车知道自己不会停下。",
        },
        {
          id: "window-seat-v2",
          sprite: "seat",
          layer: "world",
          label: "靠窗座位",
          x: 760,
          y: 326,
          width: 146,
          height: 100,
          message: "靠窗座位空着，像刚有人在土星那站下去了。",
          interaction: {
            triggerFlag: "window_memory_v2",
            message: "你坐到靠窗的位置，玻璃里短暂映出一个更近的土星，随后又被真实的远方覆盖。",
            repeatMessage: "倒影已经淡下去，只剩车厢的震动。",
          },
        },
      ],
      collectibles: [
        {
          id: "reflection-v2",
          label: "车窗倒影",
          x: 640,
          y: 314,
          message: "倒影里，土星比真实的更近一点。",
        },
      ],
      effects: [
        {
          id: "window-streaks-v2",
          triggerFlag: "bus_window_recede_v2",
          type: "window_streaks",
          layer: "backdrop",
          x: 122,
          y: 116,
          width: 760,
          height: 148,
          count: 12,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 15000,
        },
        {
          id: "seat-memory-v2",
          triggerFlag: "window_memory_v2",
          type: "sparkles",
          layer: "foreground",
          x: 560,
          y: 126,
          width: 220,
          height: 120,
          count: 8,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 5200,
        },
      ],
      exit: {
        x: 930,
        range: 0,
        disabled: true,
        label: "下车",
        message: "车终于停下。门外没有热闹站点，只有一片太空感的荒野。",
        requiresFlag: "bus_window_recede_v2",
        requiresMessage: "车还没有错过那一站。先看向车窗。",
      },
    },
    {
      id: "wilderness-v2",
      name: "第三幕：荒野下车",
      objective: "你在荒野下车，回头只能看见很远很小的土星。",
      width: 1180,
      groundY: 430,
      startX: 90,
      palette: {
        ...saturnNightPalette,
        skyTop: "#0e1329",
        skyBottom: "#202b54",
        accent: "#8fd3ff",
        glow: "#b7d7ff",
      },
      background: {
        stars: 50,
        parallax: [
          { id: "empty-ridge-a", kind: "ridge", x: 0, y: 316, width: 560, height: 150, color: "#252b4f", opacity: 0.88 },
          { id: "empty-ridge-b", kind: "ridge", x: 420, y: 286, width: 740, height: 180, color: "#343052", opacity: 0.78 },
          { id: "empty-cloud-a", kind: "cloud", x: 260, y: 118, width: 220, height: 52, color: "#30385f", opacity: 0.65 },
          { id: "empty-cloud-b", kind: "cloud", x: 820, y: 94, width: 230, height: 52, color: "#3f4671", opacity: 0.65 },
        ],
      },
      tileLayers: [
        {
          id: "wilderness-road",
          tileSize: 16,
          tiles: [
            { id: "wilderness-fill", tile: "wilderness", x: 0, y: 430, columns: 74, rows: 7 },
            { id: "broken-platform-left", tile: "platform", x: 300, y: 382, columns: 10, rows: 2 },
            { id: "broken-platform-mid", tile: "platform", x: 660, y: 350, columns: 10, rows: 2 },
          ],
        },
      ],
      objects: [
        {
          id: "far-saturn-v2",
          sprite: "saturn_far",
          layer: "backdrop",
          label: "远处的土星",
          x: 790,
          y: 92,
          width: 96,
          height: 66,
          message: "土星已经远得像一个被留在后面的站名。",
          interaction: {
            triggerFlag: "far_saturn_pulse_v2",
            message: "你回头看它，它亮了一下，但没有靠近。梦把距离保留了下来。",
            repeatMessage: "土星仍在远处，只偶尔闪一下。",
          },
        },
        {
          id: "empty-stop-v2",
          sprite: "empty_station",
          layer: "world",
          label: "荒野空站牌",
          x: 500,
          y: 318,
          width: 96,
          height: 120,
          message: "站牌上没有站名，只有一条向后延伸的线。",
        },
        {
          id: "wilderness-lines-v2",
          sprite: "road_lines",
          layer: "world",
          label: "荒野公路痕迹",
          x: 220,
          y: 402,
          width: 720,
          height: 42,
          message: "路痕断断续续，像车开走后留下的回声。",
        },
        {
          id: "leaving-bus-v2",
          sprite: "bus",
          layer: "world",
          label: "远去的公交车",
          x: 118,
          y: 346,
          width: 220,
          height: 92,
          message: "那辆车就停在你身后，门像刚刚才合上。",
        },
        {
          id: "dust-lamp-v2",
          sprite: "dust_lamp",
          layer: "world",
          label: "荒野尘光",
          x: 690,
          y: 306,
          width: 44,
          height: 88,
          message: "尘光悬在路边，像一段回不去的路。",
        },
      ],
      collectibles: [
        {
          id: "dust-v2",
          label: "荒野尘光",
          x: 708,
          y: 302,
          message: "你收起一粒尘光，像收起一段回不去的路。",
        },
      ],
      effects: [
        {
          id: "far-pulse-v2",
          triggerFlag: "far_saturn_pulse_v2",
          type: "pulse",
          layer: "foreground",
          x: 752,
          y: 68,
          width: 150,
          height: 126,
          color: "#8fd3ff",
          secondaryColor: "#f8fafc",
          durationMs: 7000,
        },
      ],
      exit: {
        x: 1030,
        range: 220,
        label: "继续往回走",
        message: "你继续沿着荒野公路往回走，土星在身后像一个没有追上的站点。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "结局：错过的站",
      text: "你没有回到那个热闹的土星站，只记得车窗外它变小的速度。醒来时，公路还在脑子里往后退。",
    },
    {
      id: "follow",
      title: "结局：带着车票回望",
      text: "你把过站车票和荒野尘光放在一起，土星远远闪了一下。你知道自己没有回去，但也没有完全失去它。",
    },
  ],
};
