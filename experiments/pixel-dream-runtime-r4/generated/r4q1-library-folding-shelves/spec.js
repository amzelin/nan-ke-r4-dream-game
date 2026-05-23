export const generatedR4Spec = {
  "id": "r4q1-library-folding-shelves",
  "title": "深夜图书馆：折页之桥",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "library-night",
  "initialMessage": "深夜的图书馆像一条狭长的巷子。服务台上的旧借书卡微微卷起。",
  "player": {
    "entityId": "player",
    "start": {
      "x": 160,
      "y": 390
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "library-night",
      "entities": [
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 28,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "player"
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          }
        },
        {
          "id": "back_wall",
          "kind": "prop",
          "layer": "background",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#0d1020",
            "alpha": 1
          }
        },
        {
          "id": "far_stacks_shadow",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 0,
            "y": 110,
            "width": 1280,
            "height": 310,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#15192b",
            "alpha": 0.7
          }
        },
        {
          "id": "ground",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 500,
            "width": 1280,
            "height": 40,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#26212d",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "ceiling_beam",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 0,
            "y": 70,
            "width": 1280,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#1a1622",
            "alpha": 0.95
          }
        },
        {
          "id": "desk_base",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 170,
            "y": 388,
            "width": 190,
            "height": 112,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4a342c",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "desk_top",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 160,
            "y": 372,
            "width": 210,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6a4a3d",
            "alpha": 1
          }
        },
        {
          "id": "old_card",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 246,
            "y": 350,
            "width": 42,
            "height": 24,
            "rotation": -6
          },
          "visual": {
            "type": "rect",
            "color": "#d6c3a0",
            "alpha": 1,
            "stroke": "#8f7d61",
            "strokeWidth": 1
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "timeline_shelves_unfold",
            "repeatMessage": "借书卡已经碰过了，书脊还在微微发蓝。"
          }
        },
        {
          "id": "shelf_1",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 430,
            "y": 178,
            "width": 92,
            "height": 322,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2e2530",
            "alpha": 1,
            "stroke": "#4f4152",
            "strokeWidth": 2
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "shelf_1_spines",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 442,
            "y": 190,
            "width": 68,
            "height": 296,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6aa7ff",
            "alpha": 0.08
          }
        },
        {
          "id": "shelf_2",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 620,
            "y": 166,
            "width": 92,
            "height": 334,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#312733",
            "alpha": 1,
            "stroke": "#54475a",
            "strokeWidth": 2
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "shelf_2_spines",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 632,
            "y": 178,
            "width": 68,
            "height": 308,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6aa7ff",
            "alpha": 0.08
          }
        },
        {
          "id": "shelf_3",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 810,
            "y": 182,
            "width": 92,
            "height": 318,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2f2631",
            "alpha": 1,
            "stroke": "#53455a",
            "strokeWidth": 2
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "shelf_3_spines",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 822,
            "y": 194,
            "width": 68,
            "height": 292,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6aa7ff",
            "alpha": 0.08
          }
        },
        {
          "id": "inner_shelf",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 964,
            "y": 170,
            "width": 76,
            "height": 330,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2b2230",
            "alpha": 1,
            "stroke": "#4d4155",
            "strokeWidth": 2
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "book_rest_1",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 982,
            "y": 236,
            "width": 24,
            "height": 14,
            "rotation": 12
          },
          "visual": {
            "type": "rect",
            "color": "#efe6d6",
            "alpha": 0.9,
            "stroke": "#bcae97",
            "strokeWidth": 1
          }
        },
        {
          "id": "book_rest_2",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 1008,
            "y": 228,
            "width": 26,
            "height": 16,
            "rotation": -10
          },
          "visual": {
            "type": "rect",
            "color": "#efe6d6",
            "alpha": 0.9,
            "stroke": "#bcae97",
            "strokeWidth": 1
          }
        },
        {
          "id": "window_frame_left",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 1080,
            "y": 136,
            "width": 12,
            "height": 230,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4d3f4b",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "window_frame_right",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 1176,
            "y": 136,
            "width": 12,
            "height": 230,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4d3f4b",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "window_frame_top",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 1092,
            "y": 136,
            "width": 84,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5b4c59",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "window_sill",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 1092,
            "y": 354,
            "width": 84,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5b4c59",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "window_pane",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 1094,
            "y": 150,
            "width": 80,
            "height": 202,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#7aa1d8",
            "alpha": 0.35,
            "stroke": "#b9d3ff",
            "strokeWidth": 1
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "timeline_paper_bridge",
            "requiresTimelineDone": "timeline_shelves_unfold",
            "repeatMessage": "窗边还没有回应。先让那张旧卡把书架唤醒。"
          }
        },
        {
          "id": "reading_room_void",
          "kind": "prop",
          "layer": "background",
          "transform": {
            "x": 1188,
            "y": 118,
            "width": 92,
            "height": 304,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#05060b",
            "alpha": 1
          }
        },
        {
          "id": "reading_room_floor",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 1190,
            "y": 390,
            "width": 90,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#16131d",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "reading_room_table",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 1210,
            "y": 344,
            "width": 44,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#1f1a24",
            "alpha": 0.95
          }
        },
        {
          "id": "reading_room_lamp",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1226,
            "y": 314,
            "width": 12,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#9fc3ff",
            "alpha": 0.22
          }
        },
        {
          "id": "bridge_book_1",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 1000,
            "y": 238,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f4ecd9",
            "alpha": 0,
            "stroke": "#c8bda5",
            "strokeWidth": 1
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "bridge_book_2",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 1012,
            "y": 236,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f4ecd9",
            "alpha": 0,
            "stroke": "#c8bda5",
            "strokeWidth": 1
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "bridge_book_3",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 1024,
            "y": 234,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f4ecd9",
            "alpha": 0,
            "stroke": "#c8bda5",
            "strokeWidth": 1
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "bridge_book_4",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 1036,
            "y": 232,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f4ecd9",
            "alpha": 0,
            "stroke": "#c8bda5",
            "strokeWidth": 1
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "bridge_glow",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1030,
            "y": 280,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#cfe2ff",
            "alpha": 0
          }
        }
      ],
      "timelines": [
        {
          "id": "timeline_shelves_unfold",
          "duration": 3.2,
          "startFlag": "card_touched",
          "doneFlag": "shelves_open",
          "startMessage": "你碰到旧借书卡，过道深处传来木轨摩擦的轻响。",
          "doneMessage": "几排书架像抽屉一样错落滑出，书脊泛起微弱蓝光。",
          "tracks": [
            {
              "entityId": "old_card",
              "delay": 0,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "rotation": 2,
                "alpha": 0.75
              }
            },
            {
              "entityId": "shelf_1",
              "delay": 0.2,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 468,
                "y": 178,
                "width": 92,
                "height": 322,
                "rotation": 0
              }
            },
            {
              "entityId": "shelf_1_spines",
              "delay": 0.2,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 480,
                "y": 190,
                "width": 68,
                "height": 296,
                "rotation": 0,
                "alpha": 0.48
              }
            },
            {
              "entityId": "shelf_2",
              "delay": 0.95,
              "duration": 0.75,
              "ease": "outCubic",
              "to": {
                "x": 674,
                "y": 166,
                "width": 92,
                "height": 334,
                "rotation": 0
              }
            },
            {
              "entityId": "shelf_2_spines",
              "delay": 0.95,
              "duration": 0.75,
              "ease": "outCubic",
              "to": {
                "x": 686,
                "y": 178,
                "width": 68,
                "height": 308,
                "rotation": 0,
                "alpha": 0.56
              }
            },
            {
              "entityId": "shelf_3",
              "delay": 1.7,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 880,
                "y": 182,
                "width": 92,
                "height": 318,
                "rotation": 0
              }
            },
            {
              "entityId": "shelf_3_spines",
              "delay": 1.7,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 892,
                "y": 194,
                "width": 68,
                "height": 292,
                "rotation": 0,
                "alpha": 0.62
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "蓝光顺着书脊一格一格亮过去。",
              "at": 1.6
            }
          ]
        },
        {
          "id": "timeline_paper_bridge",
          "duration": 4.4,
          "startFlag": "window_near",
          "doneFlag": "bridge_built",
          "startMessage": "你靠近最里面的窗户，几本摊开的书从架上缓缓翻落。",
          "doneMessage": "书页彼此折接，变成一座通向黑色阅读室的纸桥。",
          "tracks": [
            {
              "entityId": "window_pane",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "to": {
                "x": 1094,
                "y": 150,
                "width": 80,
                "height": 202,
                "rotation": 0,
                "alpha": 0.18
              }
            },
            {
              "entityId": "bridge_book_1",
              "delay": 0.2,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1006,
                "y": 286,
                "width": 76,
                "height": 12,
                "rotation": -10,
                "alpha": 0.96
              }
            },
            {
              "entityId": "bridge_book_2",
              "delay": 0.95,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1072,
                "y": 312,
                "width": 76,
                "height": 12,
                "rotation": -5,
                "alpha": 0.96
              }
            },
            {
              "entityId": "bridge_book_3",
              "delay": 1.7,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1138,
                "y": 338,
                "width": 76,
                "height": 12,
                "rotation": 2,
                "alpha": 0.96
              }
            },
            {
              "entityId": "bridge_book_4",
              "delay": 2.45,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1200,
                "y": 364,
                "width": 80,
                "height": 14,
                "rotation": 6,
                "alpha": 0.96
              }
            },
            {
              "entityId": "bridge_glow",
              "delay": 0.4,
              "duration": 3.2,
              "ease": "inOutSine",
              "to": {
                "x": 1130,
                "y": 326,
                "width": 220,
                "height": 18,
                "rotation": 8,
                "alpha": 0.18
              }
            },
            {
              "entityId": "book_rest_1",
              "delay": 0,
              "duration": 1,
              "ease": "outCubic",
              "to": {
                "x": 1012,
                "y": 270,
                "width": 20,
                "height": 12,
                "rotation": -28,
                "alpha": 0.5
              }
            },
            {
              "entityId": "book_rest_2",
              "delay": 0.6,
              "duration": 1,
              "ease": "outCubic",
              "to": {
                "x": 1068,
                "y": 296,
                "width": 22,
                "height": 12,
                "rotation": -18,
                "alpha": 0.5
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "bridge_book_1",
              "at": 1
            },
            {
              "type": "enableBody",
              "entityId": "bridge_book_2",
              "at": 1.75
            },
            {
              "type": "enableBody",
              "entityId": "bridge_book_3",
              "at": 2.5
            },
            {
              "type": "enableBody",
              "entityId": "bridge_book_4",
              "at": 3.25
            },
            {
              "type": "message",
              "message": "纸页并不急着落下，它们像记忆一样互相折叠、承重。",
              "at": 2.2
            }
          ]
        }
      ]
    }
  ]
};
