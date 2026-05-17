export interface PixelDreamGameSpec {
  id: string;
  title: string;
  subtitle: string;
  player: {
    label: string;
    startLevelId: string;
  };
  levels: PixelDreamLevelSpec[];
  endings: PixelDreamEndingSpec[];
}

export interface PixelDreamLevelSpec {
  id: string;
  name: string;
  objective: string;
  width: number;
  groundY: number;
  startX: number;
  palette: PixelDreamPalette;
  background: PixelDreamBackgroundSpec;
  platforms: PixelDreamPlatformSpec[];
  props: PixelDreamPropSpec[];
  collectibles: PixelDreamCollectibleSpec[];
  effects: PixelDreamVisualEffectSpec[];
  exit: PixelDreamExitSpec;
}

export interface PixelDreamPalette {
  sky: string;
  far: string;
  mid: string;
  ground: string;
  platform: string;
  accent: string;
  shadow: string;
  text: string;
}

export interface PixelDreamBackgroundSpec {
  sun?: {
    x: number;
    y: number;
    size: number;
    color: string;
  };
  clouds: Array<{
    x: number;
    y: number;
    width: number;
    color: string;
  }>;
  hills: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
  }>;
}

export interface PixelDreamPlatformSpec {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PixelDreamPropSpec {
  id: string;
  type:
    | "tree"
    | "sign"
    | "bird"
    | "door"
    | "moon"
    | "lantern"
    | "planet"
    | "bus"
    | "crowd"
    | "station"
    | "window"
    | "seat"
    | "road_lines"
    | "bus_frame";
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  message: string;
  interaction?: PixelDreamInteractionSpec;
  hiddenWhenFlag?: string;
  visibleWhenFlag?: string;
}

export interface PixelDreamInteractionSpec {
  triggerFlag: string;
  message: string;
  repeatMessage: string;
}

export interface PixelDreamCollectibleSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  message: string;
}

export interface PixelDreamExitSpec {
  x: number;
  label: string;
  nextLevelId?: string;
  message: string;
  requiresFlag?: string;
  requiresMessage?: string;
}

export interface PixelDreamEndingSpec {
  id: string;
  title: string;
  text: string;
}

export interface PixelDreamVisualEffectSpec {
  id: string;
  triggerFlag: string;
  type: "leaf_birds" | "sparkles" | "door_glow" | "moon_pulse" | "planet_recede" | "vehicle_pass";
  layer?: "backdrop" | "foreground";
  x: number;
  y: number;
  width: number;
  height: number;
  emitters?: PixelDreamEffectEmitterSpec[];
  count?: number;
  color?: string;
  secondaryColor?: string;
  durationMs?: number;
}

export interface PixelDreamEffectEmitterSpec {
  x: number;
  y: number;
  width?: number;
  height?: number;
  count?: number;
}

export const samplePixelDreamGame: PixelDreamGameSpec = {
  id: "leaf-birds-side-scroller",
  title: "树叶化鸟的乡间小路",
  subtitle: "一场可以走进去的像素梦境",
  player: {
    label: "醒来的你",
    startLevelId: "country-road",
  },
  levels: [
    {
      id: "country-road",
      name: "第一幕：清晨小路",
      objective: "找到发光的树叶，然后唤醒整排路边树。",
      width: 1760,
      groundY: 454,
      startX: 82,
      palette: {
        sky: "#9edbd0",
        far: "#74b78c",
        mid: "#3f8f72",
        ground: "#6b6f3d",
        platform: "#455c35",
        accent: "#ffe08a",
        shadow: "#20363a",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 128, y: 72, size: 58, color: "#ffe08a" },
        clouds: [
          { x: 260, y: 74, width: 142, color: "#e8fff5" },
          { x: 820, y: 112, width: 188, color: "#d7f7ef" },
          { x: 1210, y: 68, width: 130, color: "#f3fff9" },
        ],
        hills: [
          { x: 0, y: 292, width: 600, height: 180, color: "#6aa978" },
          { x: 450, y: 260, width: 680, height: 214, color: "#4f956f" },
          { x: 1020, y: 304, width: 560, height: 168, color: "#6fa65e" },
        ],
      },
      platforms: [
        { id: "road-stone-1", x: 360, y: 384, width: 150, height: 24 },
        { id: "road-stone-2", x: 700, y: 338, width: 132, height: 24 },
        { id: "road-stone-3", x: 1020, y: 392, width: 180, height: 24 },
      ],
      props: [
        {
          id: "old-sign",
          type: "sign",
          label: "歪斜路牌",
          x: 238,
          y: 356,
          width: 54,
          height: 92,
          message: "路牌上写着：不要急着解释梦，先往前走。",
        },
        {
          id: "roadside-tree-1",
          type: "tree",
          label: "第一棵路边树",
          x: 520,
          y: 224,
          width: 118,
          height: 230,
          message: "第一棵树的叶片在发亮，像一群还没睁眼的小鸟。",
          interaction: {
            triggerFlag: "country_tree_birds",
            message: "你把发光树叶举起来。整排树同时震动，所有叶子一起变成小鸟，从路边飞向天空。",
            repeatMessage: "整排树已经安静下来，枝头像鸟群飞走后留下的线条。",
          },
        },
        {
          id: "roadside-tree-2",
          type: "tree",
          label: "第二棵路边树",
          x: 760,
          y: 206,
          width: 132,
          height: 248,
          message: "这棵树的树冠更密，叶子像在等某个信号。",
          interaction: {
            triggerFlag: "country_tree_birds",
            message: "你轻碰树干。整排树叶像被同一阵风叫醒，变成小鸟从枝头飞走。",
            repeatMessage: "枝头空了，鸟群还在远处盘旋。",
          },
        },
        {
          id: "roadside-tree-3",
          type: "tree",
          label: "第三棵路边树",
          x: 1010,
          y: 216,
          width: 126,
          height: 238,
          message: "树叶细细发抖，像藏着整条路的声音。",
          interaction: {
            triggerFlag: "country_tree_birds",
            message: "你站到树下，整条路边的树叶一起脱离枝头，变成小鸟往上飞。",
            repeatMessage: "树叶已经飞走了，树影变得更轻。",
          },
        },
        {
          id: "roadside-tree-4",
          type: "tree",
          label: "第四棵路边树",
          x: 1268,
          y: 198,
          width: 138,
          height: 256,
          message: "最后一棵树像路的尽头，树冠里有一阵很轻的拍翅声。",
          interaction: {
            triggerFlag: "country_tree_birds",
            message: "你把发光树叶放回风里。整排树冠同时散开，叶子全部化成小鸟飞向天空。",
            repeatMessage: "整排树只剩枝条，像一排打开的梯子。",
          },
        },
      ],
      collectibles: [
        {
          id: "glowing-leaf",
          label: "发光树叶",
          x: 736,
          y: 292,
          message: "你捡起一片温热的叶子，它在掌心里跳了一下。",
        },
      ],
      effects: [
        {
          id: "country-tree-leaf-birds",
          triggerFlag: "country_tree_birds",
          type: "leaf_birds",
          x: 500,
          y: 176,
          width: 980,
          height: 280,
          count: 38,
          emitters: [
            { x: 520, y: 214, width: 118, height: 108, count: 9 },
            { x: 760, y: 196, width: 132, height: 118, count: 10 },
            { x: 1010, y: 206, width: 126, height: 112, count: 9 },
            { x: 1268, y: 188, width: 138, height: 124, count: 10 },
          ],
          color: "#ffe08a",
          secondaryColor: "#f8fafc",
          durationMs: 7200,
        },
      ],
      exit: {
        x: 1548,
        label: "穿过空枝",
        nextLevelId: "under-tree",
        message: "整排树的枝条像门廊一样打开，里面露出第二段梦。",
      },
    },
    {
      id: "under-tree",
      name: "第二幕：树叶成群飞起",
      objective: "唤醒鸟群，收集羽毛碎片。",
      width: 1420,
      groundY: 454,
      startX: 84,
      palette: {
        sky: "#7bb2d9",
        far: "#6a8fbd",
        mid: "#416586",
        ground: "#3f4f4a",
        platform: "#273d41",
        accent: "#f2b56b",
        shadow: "#17272f",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 990, y: 82, size: 46, color: "#f2b56b" },
        clouds: [
          { x: 168, y: 96, width: 176, color: "#bdd7e8" },
          { x: 720, y: 62, width: 146, color: "#dbeafe" },
          { x: 1120, y: 142, width: 196, color: "#b6cadc" },
        ],
        hills: [
          { x: 0, y: 288, width: 620, height: 188, color: "#516c74" },
          { x: 390, y: 246, width: 720, height: 238, color: "#3c5864" },
          { x: 1020, y: 302, width: 520, height: 176, color: "#4a6470" },
        ],
      },
      platforms: [
        { id: "branch-1", x: 262, y: 360, width: 190, height: 22 },
        { id: "branch-2", x: 590, y: 310, width: 190, height: 22 },
        { id: "branch-3", x: 908, y: 354, width: 170, height: 22 },
      ],
      props: [
        {
          id: "root-door",
          type: "door",
          label: "树根里的门",
          x: 154,
          y: 344,
          width: 62,
          height: 110,
          message: "门后没有房间，只有更多叶子的影子。",
          interaction: {
            triggerFlag: "root_door_glow",
            message: "你碰了一下门。树根里的缝隙亮起来，像有一条小路正在门后慢慢形成。",
            repeatMessage: "门缝还亮着，但它暂时只愿意照亮脚边。",
          },
        },
        {
          id: "bird-swarm",
          type: "bird",
          label: "第一群小鸟",
          x: 930,
          y: 186,
          width: 148,
          height: 96,
          message: "小鸟们围着你转了一圈，像在等你决定追不追。",
          interaction: {
            triggerFlag: "bird_swarm_scatter",
            message: "你伸出手，鸟群忽然散开，又在更高的地方重新聚成一条路。",
            repeatMessage: "鸟群已经飞高了，只剩几片亮羽毛慢慢落下。",
          },
        },
      ],
      collectibles: [
        {
          id: "soft-feather",
          label: "蓝色羽毛",
          x: 640,
          y: 262,
          message: "羽毛落下时没有重量，却让整段梦变亮了。",
        },
      ],
      effects: [
        {
          id: "root-door-glow",
          triggerFlag: "root_door_glow",
          type: "door_glow",
          x: 148,
          y: 330,
          width: 86,
          height: 132,
          color: "#f2b56b",
          durationMs: 6000,
        },
        {
          id: "bird-swarm-scatter",
          triggerFlag: "bird_swarm_scatter",
          type: "leaf_birds",
          x: 928,
          y: 188,
          width: 360,
          height: 148,
          count: 8,
          color: "#f2b56b",
          secondaryColor: "#e0f2fe",
          durationMs: 4600,
        },
      ],
      exit: {
        x: 1190,
        label: "追向天空",
        nextLevelId: "sky-edge",
        message: "鸟群飞向高处，树冠变成通往天空的路。",
      },
    },
    {
      id: "sky-edge",
      name: "第三幕：天空边缘",
      objective: "找到最后一只鸟，选择留下或跟随。",
      width: 1320,
      groundY: 454,
      startX: 82,
      palette: {
        sky: "#29335c",
        far: "#4b4f88",
        mid: "#6d6ca8",
        ground: "#242946",
        platform: "#383e68",
        accent: "#ffd1dc",
        shadow: "#101729",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 1110, y: 76, size: 64, color: "#ffd1dc" },
        clouds: [
          { x: 208, y: 116, width: 196, color: "#8d91c7" },
          { x: 630, y: 66, width: 156, color: "#b7b6df" },
          { x: 928, y: 150, width: 198, color: "#8a8ec4" },
        ],
        hills: [
          { x: 0, y: 318, width: 560, height: 158, color: "#3b4074" },
          { x: 430, y: 280, width: 620, height: 206, color: "#50538f" },
          { x: 890, y: 332, width: 520, height: 144, color: "#3d4274" },
        ],
      },
      platforms: [
        { id: "cloud-1", x: 238, y: 372, width: 180, height: 22 },
        { id: "cloud-2", x: 526, y: 314, width: 170, height: 22 },
        { id: "cloud-3", x: 812, y: 360, width: 210, height: 22 },
      ],
      props: [
        {
          id: "pink-moon",
          type: "moon",
          label: "粉色月亮",
          x: 1036,
          y: 76,
          width: 132,
          height: 132,
          message: "月亮低声说：有些梦不用抓住，只要记得它飞过。",
          interaction: {
            triggerFlag: "moon_pulse",
            message: "月亮像心跳一样亮了一下，云层被染成粉色，远处的小路在天空里浮现。",
            repeatMessage: "月亮还在缓慢呼吸，像替梦保管最后一句话。",
          },
        },
        {
          id: "last-bird",
          type: "bird",
          label: "最后一只小鸟",
          x: 732,
          y: 236,
          width: 96,
          height: 72,
          message: "它停在空中，像一个还没说出口的答案。",
          interaction: {
            triggerFlag: "last_bird_sparkles",
            message: "最后一只鸟抖落几粒星光，像把醒来的路标在了空中。",
            repeatMessage: "星光还在，它们排成一条很短的路。",
          },
        },
      ],
      collectibles: [
        {
          id: "sky-seed",
          label: "天空种子",
          x: 566,
          y: 266,
          message: "你收起一粒天空种子，听见远处的小路在发芽。",
        },
      ],
      effects: [
        {
          id: "moon-heartbeat",
          triggerFlag: "moon_pulse",
          type: "moon_pulse",
          x: 1018,
          y: 58,
          width: 158,
          height: 158,
          color: "#ffd1dc",
          secondaryColor: "#f8fafc",
          durationMs: 6800,
        },
        {
          id: "last-bird-stars",
          triggerFlag: "last_bird_sparkles",
          type: "sparkles",
          x: 710,
          y: 210,
          width: 240,
          height: 180,
          count: 10,
          color: "#ffd1dc",
          secondaryColor: "#f8fafc",
          durationMs: 5200,
        },
      ],
      exit: {
        x: 1120,
        label: "抵达梦的出口",
        message: "你站在天空边缘，梦开始变轻。",
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "结局：让鸟飞走",
      text: "你没有追上最后一只鸟，只是看着它穿过月光。醒来时，手心像还留着一片叶子的温度。",
    },
    {
      id: "follow",
      title: "结局：跟随鸟群",
      text: "你跨过天空边缘，鸟群把你带回那条小路。树还在那里，但每片叶子都像一扇小门。",
    },
  ],
};

export const saturnHighwayPixelDreamGame: PixelDreamGameSpec = {
  id: "saturn-highway-side-scroller",
  title: "公路尽头渐远的土星（重做版）",
  subtitle: "站牌召车、车厢远离、荒野回望",
  player: {
    label: "坐过站的你",
    startLevelId: "saturn-stop",
  },
  levels: [
    {
      id: "saturn-stop",
      name: "第一幕：土星站牌",
      objective: "土星巨大地贴在地平线上，先去按亮公交站牌。",
      width: 1180,
      groundY: 454,
      startX: 86,
      palette: {
        sky: "#182457",
        far: "#4b3f83",
        mid: "#6c5f9a",
        ground: "#36344a",
        platform: "#55506b",
        accent: "#f6c96b",
        shadow: "#0c132b",
        text: "#f8fafc",
      },
      background: {
        clouds: [
          { x: 610, y: 82, width: 180, color: "#716ba7" },
          { x: 910, y: 132, width: 230, color: "#4a4f86" },
        ],
        hills: [
          { x: 0, y: 314, width: 620, height: 168, color: "#333c75" },
          { x: 460, y: 286, width: 720, height: 196, color: "#4b4576" },
        ],
      },
      platforms: [
        { id: "station-curb", x: 386, y: 410, width: 560, height: 18 },
      ],
      props: [
        {
          id: "horizon-saturn",
          type: "planet",
          label: "地平线上的巨大土星",
          x: 126,
          y: 22,
          width: 560,
          height: 356,
          message: "土星大得不像天体，更像一堵靠近地平线的发光墙。",
        },
        {
          id: "station-road-lines",
          type: "road_lines",
          label: "站台前的公路",
          x: 500,
          y: 420,
          width: 540,
          height: 42,
          message: "公路线朝土星弯过去，像梦在提醒你方向已经不稳定。",
        },
        {
          id: "saturn-bus-stop",
          type: "station",
          label: "发光公交站牌",
          x: 470,
          y: 332,
          width: 92,
          height: 122,
          message: "站牌没有写路线，只亮着一个像土星环的符号。",
          interaction: {
            triggerFlag: "saturn_bus_called",
            message: "你按亮站牌。远处响起刹车声，公交车从土星的光里开来，停在站台边。",
            repeatMessage: "站牌还亮着，公交车已经停在前方。",
          },
        },
        {
          id: "waiting-crowd",
          type: "crowd",
          label: "准备下车的人群",
          x: 590,
          y: 360,
          width: 168,
          height: 92,
          message: "人群很热闹，像他们早就知道该在这里下车。",
        },
        {
          id: "arriving-bus",
          type: "bus",
          label: "开来的公交车",
          x: 780,
          y: 350,
          width: 190,
          height: 86,
          message: "车门打开，车厢里暗暗发亮。",
          visibleWhenFlag: "saturn_bus_called",
        },
      ],
      collectibles: [
        {
          id: "station-ticket",
          label: "没有终点的车票",
          x: 842,
          y: 314,
          message: "车票上没有终点，只有一圈浅浅的土星环。",
        },
      ],
      effects: [
        {
          id: "bus-arrival-lines",
          triggerFlag: "saturn_bus_called",
          type: "vehicle_pass",
          x: 650,
          y: 350,
          width: 390,
          height: 90,
          count: 7,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 4200,
        },
      ],
      exit: {
        x: 872,
        label: "上车",
        nextLevelId: "inside-bus-clean",
        message: "你走进车厢。门合上的时候，土星还像站台一样贴在窗外。",
        requiresFlag: "saturn_bus_called",
        requiresMessage: "公交车还没来。先去按亮公交站牌。",
      },
    },
    {
      id: "inside-bus-clean",
      name: "第二幕：车厢里",
      objective: "现在视角在公交车内部。看向车窗，土星会开始远去。",
      width: 980,
      groundY: 454,
      startX: 88,
      palette: {
        sky: "#10183a",
        far: "#302b5d",
        mid: "#58517f",
        ground: "#2b293e",
        platform: "#49445e",
        accent: "#f6c96b",
        shadow: "#080d21",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 92, y: 104, size: 150, color: "#d8b4fe" },
        clouds: [
          { x: 300, y: 138, width: 220, color: "#3f4671" },
          { x: 650, y: 112, width: 260, color: "#545082" },
        ],
        hills: [
          { x: 0, y: 314, width: 500, height: 160, color: "#242b4c" },
          { x: 420, y: 306, width: 560, height: 176, color: "#322f52" },
        ],
      },
      platforms: [
        { id: "bus-aisle-floor", x: 0, y: 424, width: 980, height: 30 },
      ],
      props: [
        {
          id: "window-saturn-close",
          type: "planet",
          label: "车窗外的土星",
          x: 92,
          y: 96,
          width: 360,
          height: 140,
          message: "土星贴在车窗外，近得像车正沿着它的光环行驶。",
          hiddenWhenFlag: "bus_window_recede",
        },
        {
          id: "window-road-lines-clean",
          type: "road_lines",
          label: "窗外倒退的公路",
          x: 160,
          y: 214,
          width: 690,
          height: 46,
          message: "公路线在玻璃后面慢慢向后退。",
        },
        {
          id: "bus-window-clean",
          type: "window",
          label: "公交车窗",
          x: 94,
          y: 78,
          width: 790,
          height: 214,
          message: "窗框把土星切成三块，车厢里的震动越来越明显。",
          interaction: {
            triggerFlag: "bus_window_recede",
            message: "你贴近车窗。车没有减速，土星从窗外滑向远处，站台和人群被甩成细小的光点。",
            repeatMessage: "土星已经退远，窗外只剩拉长的公路线。",
          },
        },
        {
          id: "bus-cabin-frame-clean",
          type: "bus_frame",
          label: "公交车厢",
          x: 0,
          y: 42,
          width: 980,
          height: 412,
          message: "车厢的扶手和窗柱让你确认自己已经在车里。",
        },
        {
          id: "front-empty-seat",
          type: "seat",
          label: "前排空座",
          x: 256,
          y: 342,
          width: 130,
          height: 90,
          message: "座位轻轻震动，像车知道自己不会停下。",
        },
        {
          id: "window-seat",
          type: "seat",
          label: "靠窗座位",
          x: 704,
          y: 334,
          width: 140,
          height: 98,
          message: "靠窗座位空着，像刚有人在土星那站下去了。",
          interaction: {
            triggerFlag: "bus_window_memory",
            message: "你坐到靠窗的位置，玻璃里短暂映出一个更近的土星，随后又被真实的远方覆盖。",
            repeatMessage: "倒影已经淡下去，只剩车厢的震动。",
          },
        },
      ],
      collectibles: [
        {
          id: "window-reflection-clean",
          label: "车窗倒影",
          x: 620,
          y: 316,
          message: "倒影里，土星比真实的更近一点。",
        },
      ],
      effects: [
        {
          id: "window-speed-clean",
          triggerFlag: "bus_window_recede",
          type: "vehicle_pass",
          layer: "backdrop",
          x: 138,
          y: 118,
          width: 720,
          height: 146,
          count: 10,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 15000,
        },
        {
          id: "saturn-recede-clean",
          triggerFlag: "bus_window_recede",
          type: "planet_recede",
          layer: "backdrop",
          x: 112,
          y: 96,
          width: 650,
          height: 158,
          color: "#d8b4fe",
          secondaryColor: "#f6c96b",
          durationMs: 15000,
        },
        {
          id: "window-memory-clean",
          triggerFlag: "bus_window_memory",
          type: "sparkles",
          x: 500,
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
        x: 858,
        label: "下车",
        nextLevelId: "wilderness-clean",
        message: "车终于停下。门外没有热闹站点，只有一片太空感的荒野。",
        requiresFlag: "bus_window_recede",
        requiresMessage: "车还没有错过那一站。先看向车窗。",
      },
    },
    {
      id: "wilderness-clean",
      name: "第三幕：荒野下车",
      objective: "你在荒野下车，回头只能看见很远很小的土星。",
      width: 1120,
      groundY: 454,
      startX: 92,
      palette: {
        sky: "#11172d",
        far: "#30365a",
        mid: "#464467",
        ground: "#2f2b3e",
        platform: "#4d465d",
        accent: "#8fd3ff",
        shadow: "#080d1d",
        text: "#f8fafc",
      },
      background: {
        clouds: [
          { x: 210, y: 124, width: 210, color: "#30385f" },
          { x: 760, y: 104, width: 210, color: "#3f4671" },
        ],
        hills: [
          { x: 0, y: 330, width: 520, height: 144, color: "#252b4f" },
          { x: 390, y: 292, width: 700, height: 196, color: "#343052" },
        ],
      },
      platforms: [
        { id: "broken-road-clean-1", x: 300, y: 386, width: 160, height: 24 },
        { id: "broken-road-clean-2", x: 650, y: 350, width: 168, height: 24 },
      ],
      props: [
        {
          id: "far-saturn-clean",
          type: "planet",
          label: "远处的土星",
          x: 760,
          y: 96,
          width: 92,
          height: 64,
          message: "土星已经远得像一个被留在后面的站名。",
          interaction: {
            triggerFlag: "far_saturn_clean_pulse",
            message: "你回头看它，它亮了一下，但没有靠近。梦把距离保留了下来。",
            repeatMessage: "土星仍在远处，只偶尔闪一下。",
          },
        },
        {
          id: "empty-stop-clean",
          type: "station",
          label: "荒野空站牌",
          x: 500,
          y: 332,
          width: 92,
          height: 122,
          message: "站牌上没有站名，只有一条向后延伸的线。",
        },
        {
          id: "wilderness-road-lines-clean",
          type: "road_lines",
          label: "荒野公路痕迹",
          x: 220,
          y: 420,
          width: 720,
          height: 42,
          message: "路痕断断续续，像车开走后留下的回声。",
        },
        {
          id: "leaving-bus-clean",
          type: "bus",
          label: "远去的公交车",
          x: 884,
          y: 370,
          width: 140,
          height: 64,
          message: "那辆车越来越小，仍然没有真正停下来的意思。",
        },
      ],
      collectibles: [
        {
          id: "wilderness-dust-clean",
          label: "荒野尘光",
          x: 704,
          y: 304,
          message: "你收起一粒尘光，像收起一段回不去的路。",
        },
      ],
      effects: [
        {
          id: "far-saturn-clean-pulse",
          triggerFlag: "far_saturn_clean_pulse",
          type: "moon_pulse",
          x: 730,
          y: 70,
          width: 140,
          height: 120,
          color: "#8fd3ff",
          secondaryColor: "#f8fafc",
          durationMs: 7000,
        },
      ],
      exit: {
        x: 990,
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

export const saturnHighwayPixelDreamGameLegacy: PixelDreamGameSpec = {
  id: "saturn-highway-side-scroller-legacy",
  title: "公路尽头渐远的土星（旧版）",
  subtitle: "上一轮保留下来的可试玩版本",
  player: {
    label: "坐过站的你",
    startLevelId: "saturn-road",
  },
  levels: [
    {
      id: "saturn-road",
      name: "土星公路：热闹站点",
      objective: "土星巨大地压在地平线上，沿着公路找到那辆会停不下来的车。",
      width: 1320,
      groundY: 454,
      startX: 82,
      palette: {
        sky: "#1e2756",
        far: "#5d4f95",
        mid: "#8b6f9c",
        ground: "#39364f",
        platform: "#57506e",
        accent: "#f6c96b",
        shadow: "#10172f",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 214, y: 62, size: 132, color: "#d8b4fe" },
        clouds: [
          { x: 520, y: 82, width: 168, color: "#6d6ca8" },
          { x: 1020, y: 126, width: 220, color: "#4b4f88" },
          { x: 1320, y: 72, width: 160, color: "#7c6aa6" },
        ],
        hills: [
          { x: 0, y: 318, width: 680, height: 158, color: "#3b4074" },
          { x: 460, y: 278, width: 780, height: 206, color: "#4b4576" },
          { x: 1120, y: 334, width: 620, height: 144, color: "#2e345f" },
        ],
      },
      platforms: [
        { id: "overpass-1", x: 410, y: 382, width: 180, height: 24 },
        { id: "overpass-2", x: 1010, y: 364, width: 210, height: 24 },
      ],
      props: [
        {
          id: "near-saturn",
          type: "planet",
          label: "地平线上的巨大土星",
          x: 28,
          y: 30,
          width: 560,
          height: 350,
          message: "土星巨大地贴着地平线，近得像整片天空都被它压低了。",
          hiddenWhenFlag: "bus_overshoots_saturn",
        },
        {
          id: "saturn-crowd",
          type: "crowd",
          label: "准备下车的人群",
          x: 612,
          y: 360,
          width: 178,
          height: 92,
          message: "很多人都知道要在这里下去，只有你还在确认方向。",
        },
        {
          id: "saturn-road-lines",
          type: "road_lines",
          label: "站台旁的公路线",
          x: 566,
          y: 420,
          width: 540,
          height: 42,
          message: "公路线像被土星拉弯了一点。",
        },
        {
          id: "wrong-bus",
          type: "bus",
          label: "驶来的公交车",
          x: 842,
          y: 350,
          width: 182,
          height: 86,
          message: "公交车从土星的光环下驶来，车门在你面前停住。",
          visibleWhenFlag: "bus_arrives_at_saturn_stop",
        },
        {
          id: "route-sign",
          type: "station",
          label: "公交站牌",
          x: 740,
          y: 332,
          width: 92,
          height: 122,
          message: "站牌上没有路线图，只亮着一圈土星环和一个模糊的站名。",
          interaction: {
            triggerFlag: "bus_arrives_at_saturn_stop",
            message: "你按亮站牌。远处传来刹车声，一辆公交车从土星的光里开过来，停在站台边。",
            repeatMessage: "站牌还亮着，公交车已经停在前方。",
          },
        },
      ],
      collectibles: [
        {
          id: "saturn-ticket",
          label: "过站车票",
          x: 1030,
          y: 314,
          message: "车票上没有目的地，只有一圈淡淡的土星环。",
        },
      ],
      effects: [
        {
          id: "bus-door-motion",
          triggerFlag: "bus_arrives_at_saturn_stop",
          type: "vehicle_pass",
          x: 700,
          y: 350,
          width: 420,
          height: 88,
          count: 6,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 3600,
        },
      ],
      exit: {
        x: 930,
        label: "进入车厢",
        nextLevelId: "inside-bus",
        message: "你上了车，车门在身后合上。土星还贴在窗外，但车已经开始往前滑。",
        requiresFlag: "bus_arrives_at_saturn_stop",
        requiresMessage: "公交车还没到。先去按亮站牌。",
      },
    },
    {
      id: "inside-bus",
      name: "第二幕：公交车里",
      objective: "你坐在公交车厢里，窗外的土星和公路开始向后退。",
      width: 1100,
      groundY: 454,
      startX: 88,
      palette: {
        sky: "#151b3d",
        far: "#433b72",
        mid: "#686091",
        ground: "#2d2b3f",
        platform: "#4a425e",
        accent: "#f6c96b",
        shadow: "#0c1027",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 64, y: 104, size: 150, color: "#d8b4fe" },
        clouds: [
          { x: 260, y: 136, width: 260, color: "#3f4671" },
          { x: 650, y: 112, width: 300, color: "#545082" },
          { x: 940, y: 156, width: 240, color: "#34385f" },
        ],
        hills: [
          { x: 0, y: 310, width: 520, height: 168, color: "#252b4f" },
          { x: 420, y: 306, width: 560, height: 172, color: "#343052" },
          { x: 880, y: 332, width: 360, height: 136, color: "#242842" },
        ],
      },
      platforms: [
        { id: "bus-floor-1", x: 0, y: 424, width: 1100, height: 30 },
      ],
      props: [
        {
          id: "bus-window-near-saturn",
          type: "planet",
          label: "窗外贴近的土星",
          x: 104,
          y: 92,
          width: 360,
          height: 140,
          message: "土星还贴在车窗外，近得像整辆车正从它的环边驶过。",
          hiddenWhenFlag: "bus_overshoots_saturn",
        },
        {
          id: "bus-window-road-lines",
          type: "road_lines",
          label: "窗外后退的公路",
          x: 160,
          y: 212,
          width: 760,
          height: 48,
          message: "窗外的公路线贴着玻璃慢慢向后滑。",
        },
        {
          id: "wide-bus-window",
          type: "window",
          label: "公交车窗",
          x: 108,
          y: 78,
          width: 830,
          height: 214,
          message: "土星贴在窗外，车厢里安静得只能听见轮胎贴着公路震动。",
          interaction: {
            triggerFlag: "bus_overshoots_saturn",
            message: "你贴近车窗，车突然不再减速。巨大的土星从玻璃左侧滑向远处，站台的人群被甩成一排发光的点。",
            repeatMessage: "窗外还在后退，玻璃里只剩你和远去的环。",
          },
        },
        {
          id: "bus-cabin-frame",
          type: "bus_frame",
          label: "公交车厢",
          x: 0,
          y: 42,
          width: 1100,
          height: 412,
          message: "车厢把窗外的土星切成几块玻璃里的画面。",
        },
        {
          id: "bus-seat-left",
          type: "seat",
          label: "空座位",
          x: 270,
          y: 342,
          width: 126,
          height: 90,
          message: "座位微微震动，像车知道自己停不下来。",
        },
        {
          id: "bus-seat-right",
          type: "seat",
          label: "靠窗座位",
          x: 790,
          y: 334,
          width: 138,
          height: 98,
          message: "靠窗座位空着，好像刚有人在土星那站下去了。",
          interaction: {
            triggerFlag: "bus_window_memory",
            message: "你坐到靠窗的位置，玻璃里短暂映出一个更近的土星，随后又被真实的远方覆盖。",
            repeatMessage: "座位还在轻轻震，倒影已经淡下去了。",
          },
        },
      ],
      collectibles: [
        {
          id: "window-reflection",
          label: "车窗倒影",
          x: 760,
          y: 320,
          message: "你收起一片车窗倒影，里面的土星比真实的更近。",
        },
      ],
      effects: [
        {
          id: "bus-window-speed",
          triggerFlag: "bus_overshoots_saturn",
          type: "vehicle_pass",
          layer: "backdrop",
          x: 148,
          y: 118,
          width: 780,
          height: 146,
          count: 9,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 16000,
        },
        {
          id: "bus-window-saturn-recede",
          triggerFlag: "bus_overshoots_saturn",
          type: "planet_recede",
          layer: "backdrop",
          x: 128,
          y: 96,
          width: 680,
          height: 158,
          color: "#d8b4fe",
          secondaryColor: "#f6c96b",
          durationMs: 15000,
        },
        {
          id: "bus-window-memory",
          triggerFlag: "bus_window_memory",
          type: "sparkles",
          x: 500,
          y: 126,
          width: 240,
          height: 120,
          count: 8,
          color: "#f6c96b",
          secondaryColor: "#f8fafc",
          durationMs: 5200,
        },
      ],
      exit: {
        x: 980,
        label: "到达荒野",
        nextLevelId: "wilderness-return",
        message: "车终于停下。门外没有热闹站点，只有一片太空感的荒野。",
      },
    },
    {
      id: "wilderness-return",
      name: "第三幕：荒野下车",
      objective: "你在荒野下车，回头只能看见很远很小的土星。",
      width: 1240,
      groundY: 454,
      startX: 92,
      palette: {
        sky: "#14182f",
        far: "#34385f",
        mid: "#4a476b",
        ground: "#2f2b3e",
        platform: "#4d465d",
        accent: "#8fd3ff",
        shadow: "#090d1d",
        text: "#f8fafc",
      },
      background: {
        sun: { x: 1180, y: 94, size: 58, color: "#b7b6df" },
        clouds: [
          { x: 168, y: 110, width: 210, color: "#30385f" },
          { x: 706, y: 84, width: 176, color: "#3f4671" },
          { x: 1080, y: 158, width: 244, color: "#2b3158" },
        ],
        hills: [
          { x: 0, y: 330, width: 580, height: 144, color: "#252b4f" },
          { x: 380, y: 292, width: 760, height: 196, color: "#343052" },
          { x: 1060, y: 340, width: 540, height: 128, color: "#242842" },
        ],
      },
      platforms: [
        { id: "broken-road-1", x: 312, y: 386, width: 160, height: 24 },
        { id: "broken-road-2", x: 698, y: 350, width: 168, height: 24 },
        { id: "broken-road-3", x: 1110, y: 392, width: 190, height: 24 },
      ],
      props: [
        {
          id: "far-saturn",
          type: "planet",
          label: "远处的土星",
          x: 812,
          y: 92,
          width: 96,
          height: 66,
          message: "土星已经远得像路灯里的一个点，热闹声也听不见了。",
          interaction: {
            triggerFlag: "far_saturn_pulse",
            message: "你回头看它，它亮了一下，但没有靠近。梦把距离保留了下来。",
            repeatMessage: "土星仍在远处，只偶尔闪一下。",
          },
        },
        {
          id: "empty-station",
          type: "station",
          label: "空站牌",
          x: 520,
          y: 332,
          width: 92,
          height: 122,
          message: "站牌上没有站名，只有一条向后延伸的线。",
        },
        {
          id: "wilderness-road-lines",
          type: "road_lines",
          label: "荒野里的旧路痕",
          x: 220,
          y: 420,
          width: 760,
          height: 42,
          message: "路痕断断续续，像车开走后留下的回声。",
        },
        {
          id: "leaving-bus",
          type: "bus",
          label: "远去的车",
          x: 860,
          y: 370,
          width: 138,
          height: 64,
          message: "那辆车已经小了很多，但仍然没有停下来的意思。",
        },
      ],
      collectibles: [
        {
          id: "wilderness-dust",
          label: "荒野尘光",
          x: 740,
          y: 304,
          message: "你收起一粒尘光，像收起一段回不去的路。",
        },
      ],
      effects: [
        {
          id: "far-saturn-pulse",
          triggerFlag: "far_saturn_pulse",
          type: "moon_pulse",
          x: 1138,
          y: 68,
          width: 132,
          height: 132,
          color: "#8fd3ff",
          secondaryColor: "#f8fafc",
          durationMs: 7000,
        },
      ],
      exit: {
        x: 1080,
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
