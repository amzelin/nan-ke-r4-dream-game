export const generatedR4Spec = {
  "id": "r4q1-giant-broom-courtyard",
  "title": "巨扫帚操场",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "courtyard-night",
  "initialMessage": "夜里没有人，操场白线亮得像会流动。高高的清洁工正从教学楼后面出来。",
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
      "id": "courtyard-night",
      "entities": [
        {
          "id": "sky",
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
            "color": "#0b1430",
            "alpha": 1
          }
        },
        {
          "id": "moon",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 1010,
            "y": 44,
            "width": 86,
            "height": 86,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#d8e7ff",
            "alpha": 0.8
          }
        },
        {
          "id": "school_block",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 760,
            "y": 120,
            "width": 430,
            "height": 220,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#1f2744",
            "alpha": 1
          }
        },
        {
          "id": "window_row_1",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 792,
            "y": 154,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "window_row_2",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 896,
            "y": 154,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "window_row_3",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 1000,
            "y": 154,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "window_row_4",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 792,
            "y": 208,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "window_row_5",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 896,
            "y": 208,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "window_row_6",
          "kind": "frame",
          "layer": "far",
          "transform": {
            "x": 1000,
            "y": 208,
            "width": 84,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#94b8ff",
            "alpha": 0.55
          }
        },
        {
          "id": "court",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 450,
            "width": 1280,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#29304a",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "line_left_sideline",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 90,
            "y": 426,
            "width": 980,
            "height": 4,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f5f9ff",
            "alpha": 0.95
          }
        },
        {
          "id": "line_mid_lane",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 300,
            "y": 392,
            "width": 640,
            "height": 4,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f7fbff",
            "alpha": 0.98
          }
        },
        {
          "id": "line_key_left",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 220,
            "y": 330,
            "width": 4,
            "height": 100,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f5f9ff",
            "alpha": 0.9
          }
        },
        {
          "id": "line_key_right",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 930,
            "y": 330,
            "width": 4,
            "height": 100,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f5f9ff",
            "alpha": 0.9
          }
        },
        {
          "id": "line_arc",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 530,
            "y": 356,
            "width": 190,
            "height": 4,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#eef6ff",
            "alpha": 0.85
          }
        },
        {
          "id": "basket_pole",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 214,
            "y": 246,
            "width": 16,
            "height": 204,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7d869d",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "basket_base",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 188,
            "y": 432,
            "width": 68,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6b7488",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "basket_support",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 222,
            "y": 258,
            "width": 70,
            "height": 10,
            "rotation": -12
          },
          "visual": {
            "type": "rect",
            "color": "#8f97a8",
            "alpha": 1
          }
        },
        {
          "id": "backboard",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 284,
            "y": 228,
            "width": 72,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#dce8ff",
            "alpha": 0.75
          }
        },
        {
          "id": "rim",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 306,
            "y": 268,
            "width": 32,
            "height": 6,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#ff7a4d",
            "alpha": 1
          }
        },
        {
          "id": "red_rope",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 246,
            "y": 284,
            "width": 8,
            "height": 86,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d72323",
            "alpha": 1
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "rope_pull",
            "repeatMessage": "红绳已经被拉得发颤。"
          }
        },
        {
          "id": "cleaner_legs",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1012,
            "y": 332,
            "width": 30,
            "height": 118,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2b2d37",
            "alpha": 1
          }
        },
        {
          "id": "cleaner_body",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 970,
            "y": 138,
            "width": 116,
            "height": 212,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#43506d",
            "alpha": 1
          }
        },
        {
          "id": "cleaner_head",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 992,
            "y": 88,
            "width": 72,
            "height": 72,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#d6dbe5",
            "alpha": 0.95
          }
        },
        {
          "id": "cleaner_arm",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 906,
            "y": 240,
            "width": 118,
            "height": 18,
            "rotation": -12
          },
          "visual": {
            "type": "rect",
            "color": "#57657f",
            "alpha": 1
          }
        },
        {
          "id": "broom_handle",
          "kind": "solid",
          "layer": "actor",
          "transform": {
            "x": 836,
            "y": 296,
            "width": 430,
            "height": 18,
            "rotation": -34
          },
          "visual": {
            "type": "rect",
            "color": "#9a6b3a",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "broom_brush",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1148,
            "y": 370,
            "width": 88,
            "height": 36,
            "rotation": -8
          },
          "visual": {
            "type": "rect",
            "color": "#c9b27c",
            "alpha": 1
          }
        },
        {
          "id": "sweep_glow",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 860,
            "y": 404,
            "width": 120,
            "height": 10,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#dff6ff",
            "alpha": 0.25
          }
        },
        {
          "id": "river_knot",
          "kind": "trigger",
          "layer": "effect",
          "transform": {
            "x": 944,
            "y": 404,
            "width": 24,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#ffffff",
            "alpha": 0.95
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "river_flow",
            "requiresTimelineDone": "rope_pull",
            "repeatMessage": "亮点在脚边发抖，像等你再靠近一点。"
          }
        },
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 40,
            "height": 60,
            "rotation": 0
          },
          "visual": {
            "type": "player",
            "color": "#ffffff",
            "alpha": 1
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          }
        }
      ],
      "timelines": [
        {
          "id": "rope_pull",
          "duration": 2.6,
          "doneFlag": "bridgeDown",
          "startMessage": "你躲到篮球架下，猛地拉住红绳。",
          "doneMessage": "巨人的扫帚停在半空，扫帚柄慢慢倒下来，正好搭向你这边。",
          "tracks": [
            {
              "entityId": "red_rope",
              "delay": 0,
              "duration": 0.35,
              "ease": "outCubic",
              "to": {
                "x": 238,
                "y": 292,
                "width": 8,
                "height": 78,
                "rotation": -12
              }
            },
            {
              "entityId": "red_rope",
              "delay": 0.35,
              "duration": 0.35,
              "ease": "inOutSine",
              "to": {
                "x": 252,
                "y": 286,
                "width": 8,
                "height": 84,
                "rotation": 10
              }
            },
            {
              "entityId": "backboard",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 278,
                "y": 224,
                "width": 72,
                "height": 46,
                "rotation": -8
              }
            },
            {
              "entityId": "rim",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 300,
                "y": 264,
                "width": 32,
                "height": 6,
                "rotation": -10
              }
            },
            {
              "entityId": "cleaner_arm",
              "delay": 0.2,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 906,
                "y": 234,
                "width": 118,
                "height": 18,
                "rotation": -1
              }
            },
            {
              "entityId": "broom_handle",
              "delay": 0.7,
              "duration": 1.7,
              "ease": "outCubic",
              "to": {
                "x": 404,
                "y": 354,
                "width": 430,
                "height": 18,
                "rotation": -11
              }
            },
            {
              "entityId": "broom_brush",
              "delay": 0.7,
              "duration": 1.7,
              "ease": "outCubic",
              "to": {
                "x": 790,
                "y": 366,
                "width": 88,
                "height": 36,
                "rotation": -8
              }
            },
            {
              "entityId": "sweep_glow",
              "delay": 0.4,
              "duration": 1.9,
              "ease": "linear",
              "to": {
                "x": 784,
                "y": 402,
                "width": 188,
                "height": 14,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "篮球架轻轻摇起来，像替你挡住了那一下清扫。",
              "at": 0.5
            },
            {
              "type": "enableBody",
              "entityId": "broom_handle",
              "at": 2.35
            }
          ]
        },
        {
          "id": "river_flow",
          "duration": 2.4,
          "doneFlag": "riverAwake",
          "startMessage": "你踩到那团最亮的白光，它像水面一样散开。",
          "doneMessage": "整片操场白线都被扫成了发亮的河。",
          "tracks": [
            {
              "entityId": "line_left_sideline",
              "delay": 0,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 78,
                "y": 414,
                "width": 1008,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "line_mid_lane",
              "delay": 0.15,
              "duration": 1.9,
              "ease": "outCubic",
              "to": {
                "x": 268,
                "y": 378,
                "width": 704,
                "height": 24,
                "rotation": 0
              }
            },
            {
              "entityId": "line_key_left",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "outCubic",
              "to": {
                "x": 212,
                "y": 314,
                "width": 18,
                "height": 120,
                "rotation": 0
              }
            },
            {
              "entityId": "line_key_right",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "outCubic",
              "to": {
                "x": 922,
                "y": 314,
                "width": 18,
                "height": 120,
                "rotation": 0
              }
            },
            {
              "entityId": "line_arc",
              "delay": 0.3,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 500,
                "y": 344,
                "width": 250,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "sweep_glow",
              "delay": 0,
              "duration": 2.2,
              "ease": "linear",
              "to": {
                "x": 180,
                "y": 360,
                "width": 930,
                "height": 72,
                "rotation": 0
              }
            },
            {
              "entityId": "river_knot",
              "delay": 0.1,
              "duration": 1.6,
              "ease": "outCubic",
              "to": {
                "x": 914,
                "y": 388,
                "width": 84,
                "height": 56,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "白线先在你脚下融开，再往整座操场流去。",
              "at": 1.1
            },
            {
              "type": "setFlag",
              "flag": "dreamComplete",
              "at": 2.2
            }
          ]
        }
      ]
    }
  ]
};
