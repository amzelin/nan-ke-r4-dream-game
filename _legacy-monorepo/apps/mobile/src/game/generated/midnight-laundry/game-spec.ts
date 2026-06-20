import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const laundryPalette: PixelDreamV2Palette = {
  skyTop: "#09111f",
  skyBottom: "#17243a",
  far: "#20304a",
  mid: "#38506b",
  tileDark: "#0b1220",
  tileMid: "#1f2d40",
  tileLight: "#7f9ab3",
  accent: "#f5d76e",
  glow: "#e7f8ff",
  shadow: "#030712",
  text: "#f8fafc",
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "midnight-laundry-v2",
  title: "午夜洗衣房",
  subtitle: "投币、棉絮走廊、天台晾起整间洗衣房",
  player: {
    label: "取衣服的人",
    startLevelId: "laundromat-floor-v2",
  },
  levels: [
    {
      id: "laundromat-floor-v2",
      name: "第一幕：半夜自助洗衣房",
      objective: "找到中间的投币机。投币后，一排洗衣机圆窗会变成月亮，尽头烘干机门会打开。",
      width: 1240,
      groundY: 430,
      startX: 86,
      palette: laundryPalette,
      background: {
        stars: 0,
        parallax: [
          { id: "laundry-back-wall", kind: "ridge", x: 0, y: 92, width: 1240, height: 306, color: "#1c2a3d", opacity: 0.94 },
          { id: "laundry-ceiling-strip", kind: "ridge", x: 0, y: 0, width: 1240, height: 74, color: "#08111d", opacity: 0.96 },
          { id: "laundry-fluorescent", kind: "lights", x: 190, y: 54, width: 760, height: 82, color: "#c8f3ff", opacity: 0.18 }
        ],
      },
      tileLayers: [
        {
          id: "laundry-floor",
          tileSize: 16,
          tiles: [
            { id: "laundry-wet-floor", tile: "wet_tile", x: 0, y: 430, columns: 78, rows: 7 },
            { id: "laundry-front-edge", tile: "platform", x: 0, y: 398, columns: 78, rows: 2 }
          ],
        },
      ],
      objects: [
        {
          id: "laundry-room-before",
          sprite: "laundry_room_sleeping",
          layer: "backdrop",
          label: "沉睡的洗衣机墙",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "洗衣机圆窗全是黑玻璃，像一排还没睁开的眼睛。",
          hiddenWhenFlag: "laundry_coin_inserted"
        },
        {
          id: "laundry-room-after",
          sprite: "laundry_room_awake",
          layer: "backdrop",
          label: "发亮的洗衣机墙",
          x: 0,
          y: 0,
          width: 1240,
          height: 430,
          message: "每一扇机门里都有月面和水纹，洗衣房像被推到了夜空下面。",
          visibleWhenFlag: "laundry_coin_inserted"
        },
        {
          id: "coin-column",
          sprite: "coin_column",
          layer: "world",
          label: "投币机",
          x: 505,
          y: 238,
          width: 110,
          height: 178,
          message: "投币口旁边贴着褪色标签：只收梦里找到的硬币。",
          interaction: {
            triggerFlag: "laundry_coin_inserted",
            message: "你把硬币推进去。所有圆形机门从左到右亮起，水纹贴着玻璃转动，尽头烘干机门向里打开。",
            repeatMessage: "投币机还在轻轻震动，像机器已经收下了这场梦。"
          }
        },
        {
          id: "blue-laundry-basket",
          sprite: "blue_laundry_basket",
          layer: "world",
          label: "蓝色塑料篮",
          x: 270,
          y: 342,
          width: 126,
          height: 80,
          message: "篮子里没有衣服，只有一小片像天台灯光的蓝色反光。",
          interaction: {
            triggerFlag: "laundry_basket_checked",
            message: "你低头看篮子。篮底短暂映出一根晾衣线，然后又变回塑料网格。",
            repeatMessage: "篮子里的天台反光已经很浅，只剩湿漉漉的格子。"
          }
        },
        {
          id: "open-dryer-gate",
          sprite: "open_dryer_gate",
          layer: "world",
          label: "打开的烘干机门",
          x: 980,
          y: 214,
          width: 166,
          height: 206,
          message: "门里没有滚筒，只有一条蓝灰色的维修走廊。",
          visibleWhenFlag: "laundry_coin_inserted",
          interaction: {
            triggerFlag: "enter_drum_corridor",
            message: "你钻进烘干机门。圆形门框在身后合成一只巨大的眼睛。",
            repeatMessage: "烘干机门已经打开，里面的走廊在等你。",
            requiresFlag: "laundry_coin_inserted",
            requiresMessage: "烘干机门还没打开。先投币。",
            nextLevelId: "service-drum-corridor-v2"
          }
        },
        {
          id: "laundry-glass-streaks",
          sprite: "laundry_glass_streaks",
          layer: "foreground",
          label: "玻璃水痕",
          x: 0,
          y: 0,
          width: 1240,
          height: 540,
          message: "镜头前像隔着一层潮湿玻璃。"
        }
      ],
      collectibles: [
        {
          id: "warm-coin",
          label: "温热硬币",
          x: 452,
          y: 338,
          message: "硬币上压着一个很浅的月亮圆环。"
        }
      ],
      effects: [
        {
          id: "washer-moon-rise",
          triggerFlag: "laundry_coin_inserted",
          type: "washer_moon_rise",
          layer: "foreground",
          x: 118,
          y: 112,
          width: 910,
          height: 230,
          color: "#e7f8ff",
          secondaryColor: "#f5d76e",
          count: 10,
          durationMs: 7200
        },
        {
          id: "basket-rooftop-flicker",
          triggerFlag: "laundry_basket_checked",
          type: "basket_reflection",
          layer: "foreground",
          x: 250,
          y: 308,
          width: 170,
          height: 100,
          color: "#8fd3ff",
          secondaryColor: "#e7f8ff",
          count: 7,
          durationMs: 4200
        }
      ],
      exit: {
        x: 1048,
        range: 0,
        disabled: true,
        label: "钻进烘干机",
        message: "你钻进打开的烘干机门。",
        requiresFlag: "laundry_coin_inserted",
        requiresMessage: "烘干机门还没打开。先投币。"
      },
    },
    {
      id: "service-drum-corridor-v2",
      name: "第二幕：机器背后的滚筒走廊",
      objective: "沿着滚筒走廊前进，拉出墙上的棉絮过滤网，让棉絮变成通往天台的白线。",
      width: 1160,
      groundY: 430,
      startX: 78,
      palette: {
        ...laundryPalette,
        skyTop: "#06101a",
        skyBottom: "#122033",
        far: "#152338",
        mid: "#2c415b",
        accent: "#bfe8ff",
        glow: "#ffffff"
      },
      background: {
        stars: 0,
        parallax: [
          { id: "drum-corridor-dark", kind: "ridge", x: 0, y: 78, width: 1160, height: 326, color: "#152338", opacity: 0.96 },
          { id: "service-lamp-wash", kind: "lights", x: 130, y: 88, width: 780, height: 126, color: "#bfe8ff", opacity: 0.2 }
        ],
      },
      tileLayers: [
        {
          id: "service-floor",
          tileSize: 16,
          tiles: [
            { id: "service-floor-fill", tile: "cabin_floor", x: 0, y: 430, columns: 73, rows: 7 },
            { id: "service-narrow-platform", tile: "platform", x: 0, y: 398, columns: 73, rows: 2 }
          ],
        },
      ],
      objects: [
        {
          id: "drum-corridor-back",
          sprite: "drum_corridor",
          layer: "backdrop",
          label: "滚筒走廊",
          x: 0,
          y: 0,
          width: 1160,
          height: 430,
          message: "走廊像被拉直的滚筒，圆环一圈一圈向深处缩小。"
        },
        {
          id: "lint-filter",
          sprite: "lint_filter",
          layer: "world",
          label: "棉絮过滤网",
          x: 438,
          y: 250,
          width: 126,
          height: 142,
          message: "过滤网塞得很满，白色棉絮像一团还没写完的线。",
          hiddenWhenFlag: "lint_filter_pulled",
          interaction: {
            triggerFlag: "lint_filter_pulled",
            message: "你拉出过滤网。棉絮没有掉下来，而是被走廊抽成一条白线，搭到尽头亮起的检修口。",
            repeatMessage: "过滤网已经空了，白线桥还绷在走廊中间。"
          }
        },
        {
          id: "lint-bridge",
          sprite: "lint_bridge",
          layer: "world",
          label: "棉絮白线桥",
          x: 390,
          y: 218,
          width: 520,
          height: 188,
          message: "白线细得像棉絮，却稳稳指向天台检修口。",
          visibleWhenFlag: "lint_filter_pulled"
        },
        {
          id: "roof-hatch",
          sprite: "roof_hatch",
          layer: "world",
          label: "天台检修口",
          x: 908,
          y: 236,
          width: 126,
          height: 164,
          message: "检修口背后透出风和夜色。",
          visibleWhenFlag: "lint_filter_pulled",
          interaction: {
            triggerFlag: "enter_rooftop",
            message: "你沿着棉絮白线走到检修口，外面是有风的天台。",
            repeatMessage: "检修口已经打开，外面的晾衣线在动。",
            requiresFlag: "lint_filter_pulled",
            requiresMessage: "检修口还很暗。先拉出棉絮过滤网。",
            nextLevelId: "rooftop-clothesline-v2"
          }
        },
        {
          id: "turning-cloth-shadow",
          sprite: "turning_cloth_shadow",
          layer: "foreground",
          label: "转动的衣影",
          x: 140,
          y: 82,
          width: 840,
          height: 300,
          message: "几件衣服的影子绕着走廊旋转，偶尔排成楼梯的形状。",
          interaction: {
            triggerFlag: "cloth_shadow_checked",
            message: "你盯着衣影看。它们短暂排成向上的台阶，又被滚筒般的黑暗搅散。",
            repeatMessage: "衣影继续转动，台阶形状已经散了。"
          }
        }
      ],
      collectibles: [
        {
          id: "lint-thread",
          label: "一段白棉絮",
          x: 600,
          y: 312,
          message: "棉絮很轻，却像一小段路。"
        }
      ],
      effects: [
        {
          id: "lint-unspool",
          triggerFlag: "lint_filter_pulled",
          type: "lint_unspool",
          layer: "foreground",
          x: 384,
          y: 188,
          width: 570,
          height: 220,
          color: "#ffffff",
          secondaryColor: "#bfe8ff",
          count: 24,
          durationMs: 9000
        },
        {
          id: "cloth-shadow-step",
          triggerFlag: "cloth_shadow_checked",
          type: "cloth_shadow_step",
          layer: "foreground",
          x: 220,
          y: 136,
          width: 540,
          height: 220,
          color: "#bfe8ff",
          secondaryColor: "#ffffff",
          count: 9,
          durationMs: 4200
        }
      ],
      exit: {
        x: 960,
        range: 0,
        disabled: true,
        label: "上天台",
        message: "你走进检修口。",
        requiresFlag: "lint_filter_pulled",
        requiresMessage: "检修口还很暗。先拉出棉絮过滤网。"
      },
    },
    {
      id: "rooftop-clothesline-v2",
      name: "第三幕：月亮下的天台晾衣线",
      objective: "在天台上找到湿白衬衫，把它夹到晾衣线上。",
      width: 1180,
      groundY: 430,
      startX: 84,
      palette: {
        ...laundryPalette,
        skyTop: "#07101f",
        skyBottom: "#253a5c",
        far: "#223653",
        mid: "#445d79",
        accent: "#f5d76e",
        glow: "#f8fafc"
      },
      background: {
        stars: 38,
        parallax: [
          { id: "rooftop-far-buildings", kind: "ridge", x: 0, y: 294, width: 1180, height: 156, color: "#223653", opacity: 0.72 },
          { id: "rooftop-cloud", kind: "cloud", x: 690, y: 78, width: 300, height: 60, color: "#617493", opacity: 0.58 },
          { id: "rooftop-moon-wash", kind: "lights", x: 500, y: 86, width: 380, height: 190, color: "#e7f8ff", opacity: 0.18 }
        ],
      },
      tileLayers: [
        {
          id: "rooftop-floor",
          tileSize: 16,
          tiles: [
            { id: "rooftop-floor-fill", tile: "photo_floor", x: 0, y: 430, columns: 74, rows: 7 },
            { id: "rooftop-front-edge", tile: "platform", x: 0, y: 398, columns: 74, rows: 2 }
          ],
        },
      ],
      objects: [
        {
          id: "washer-moon",
          sprite: "washer_moon",
          layer: "backdrop",
          label: "洗衣机月亮",
          x: 598,
          y: 54,
          width: 260,
          height: 220,
          message: "月亮像一扇巨大的洗衣机圆窗，里面的水纹慢慢转。"
        },
        {
          id: "rooftop-before",
          sprite: "rooftop_before",
          layer: "backdrop",
          label: "空晾衣线",
          x: 0,
          y: 0,
          width: 1180,
          height: 430,
          message: "天台很空，晾衣线从一根水管拉到另一根水管。",
          hiddenWhenFlag: "shirt_clipped"
        },
        {
          id: "rooftop-after",
          sprite: "rooftop_after",
          layer: "backdrop",
          label: "被晾起的洗衣房",
          x: 0,
          y: 0,
          width: 1180,
          height: 430,
          message: "整间洗衣房的轮廓挂在夜空里，像一件终于拧干的衣服。",
          visibleWhenFlag: "shirt_clipped"
        },
        {
          id: "wet-shirt",
          sprite: "wet_white_shirt",
          layer: "world",
          label: "湿白衬衫",
          x: 476,
          y: 270,
          width: 132,
          height: 150,
          message: "衬衫还在滴水，衣领里有第一幕投币机的荧光。",
          hiddenWhenFlag: "shirt_clipped",
          interaction: {
            triggerFlag: "shirt_clipped",
            message: "你把湿衬衫夹到晾衣线上。线先沉了一下，然后整间洗衣房的轮廓被轻轻提到月亮下面。",
            repeatMessage: "衬衫已经夹好，夜风把它和洗衣房一起吹得很轻。"
          }
        },
        {
          id: "hanging-shirt",
          sprite: "hanging_white_shirt",
          layer: "world",
          label: "挂好的白衬衫",
          x: 500,
          y: 176,
          width: 132,
          height: 190,
          message: "衬衫挂在晾衣线上，滴下来的水像一串很小的月亮。",
          visibleWhenFlag: "shirt_clipped"
        },
        {
          id: "rooftop-water-tank",
          sprite: "rooftop_water_tank",
          layer: "world",
          label: "天台水箱",
          x: 202,
          y: 260,
          width: 178,
          height: 154,
          message: "水箱表面映着一排很小的洗衣机圆窗。",
          interaction: {
            triggerFlag: "water_tank_checked",
            message: "你看向水箱。第一幕那排洗衣机圆窗在水面上亮了一圈，又被风吹散。",
            repeatMessage: "水箱表面的圆窗影子已经散开。"
          }
        },
        {
          id: "clothesline-foreground",
          sprite: "clothesline_foreground",
          layer: "foreground",
          label: "近处晾衣线",
          x: 0,
          y: 0,
          width: 1180,
          height: 540,
          message: "几根线从镜头前方掠过，像梦被挂得很低。"
        }
      ],
      collectibles: [
        {
          id: "yellow-clothespin",
          label: "黄色衣夹",
          x: 684,
          y: 290,
          message: "衣夹小得像投币机吐出的最后一枚硬币。"
        }
      ],
      effects: [
        {
          id: "clothesline-lift",
          triggerFlag: "shirt_clipped",
          type: "clothesline_lift",
          layer: "foreground",
          x: 130,
          y: 86,
          width: 880,
          height: 300,
          color: "#f8fafc",
          secondaryColor: "#f5d76e",
          count: 18,
          durationMs: 10000
        },
        {
          id: "tank-reflection",
          triggerFlag: "water_tank_checked",
          type: "basket_reflection",
          layer: "foreground",
          x: 188,
          y: 250,
          width: 210,
          height: 120,
          color: "#8fd3ff",
          secondaryColor: "#e7f8ff",
          count: 8,
          durationMs: 4200
        }
      ],
      exit: {
        x: 1010,
        range: 160,
        label: "站到晾衣线尽头",
        message: "你站到晾衣线尽头。洗衣房被挂在月亮下面，水声终于停了。",
        requiresFlag: "shirt_clipped",
        requiresMessage: "晾衣线还空着。先把湿白衬衫夹上去。"
      },
    }
  ],
  endings: [
    {
      id: "release",
      title: "结局：被晾起的洗衣房",
      text: "你醒来时还记得洗衣机圆窗里的月亮。房间很安静，像刚刚被从夜里拧干。"
    },
    {
      id: "follow",
      title: "结局：带着衣夹醒来",
      text: "你带走了温热硬币、白棉絮和黄色衣夹。它们放在一起，像一条从洗衣房通到天台的路。"
    }
  ],
};
