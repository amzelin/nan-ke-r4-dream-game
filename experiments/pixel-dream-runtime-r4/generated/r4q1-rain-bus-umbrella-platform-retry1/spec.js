export const generatedR4Spec = {
  "id": "r4q1-rain-bus-umbrella-platform-retry1",
  "title": "雨夜公交站与反流的车窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "rain_stop",
  "initialMessage": "雨夜里，站牌下吊着一把过大的黑伞。远处两点车灯正在慢慢靠近。",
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
      "id": "rain_stop",
      "entities": [
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 40,
            "height": 70,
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
          "id": "night_backdrop",
          "kind": "frame",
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
            "color": "#141826",
            "alpha": 1
          }
        },
        {
          "id": "far_glow",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 900,
            "y": 170,
            "width": 220,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2c3d5f",
            "alpha": 0.22
          }
        },
        {
          "id": "road",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 458,
            "width": 1280,
            "height": 82,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2a2d35",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "road_reflection",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 428,
            "width": 1280,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7ea3c8",
            "alpha": 0.18
          }
        },
        {
          "id": "rain_1",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 180,
            "y": 40,
            "width": 8,
            "height": 70,
            "rotation": 18
          },
          "visual": {
            "type": "line",
            "color": "#b8c7df",
            "alpha": 0.35,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_2",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 420,
            "y": 30,
            "width": 8,
            "height": 82,
            "rotation": 18
          },
          "visual": {
            "type": "line",
            "color": "#b8c7df",
            "alpha": 0.32,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_3",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 760,
            "y": 20,
            "width": 8,
            "height": 92,
            "rotation": 18
          },
          "visual": {
            "type": "line",
            "color": "#b8c7df",
            "alpha": 0.28,
            "strokeWidth": 2
          }
        },
        {
          "id": "stop_pole",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 510,
            "y": 175,
            "width": 14,
            "height": 283,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8f9ab0",
            "alpha": 1
          }
        },
        {
          "id": "stop_sign",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 474,
            "y": 144,
            "width": 86,
            "height": 44,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#e7dba2",
            "alpha": 0.95,
            "stroke": "#4e4a37",
            "strokeWidth": 2
          }
        },
        {
          "id": "umbrella_handle",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 519,
            "y": 164,
            "width": 6,
            "height": 58,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#272727",
            "alpha": 1,
            "strokeWidth": 4
          }
        },
        {
          "id": "hanging_umbrella",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 440,
            "y": 86,
            "width": 164,
            "height": 96,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#111318",
            "alpha": 0.98,
            "stroke": "#2a2d35",
            "strokeWidth": 3
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "bus_arrives",
            "repeatMessage": "黑伞轻轻晃了一下，像在替你招手。"
          }
        },
        {
          "id": "bus_shell",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1460,
            "y": 278,
            "width": 430,
            "height": 152,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7f2630",
            "alpha": 1,
            "stroke": "#3f1218",
            "strokeWidth": 3
          }
        },
        {
          "id": "bus_window_a",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1548,
            "y": 304,
            "width": 84,
            "height": 48,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "bus_window_b",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1642,
            "y": 304,
            "width": 84,
            "height": 48,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "bus_window_c",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1736,
            "y": 304,
            "width": 84,
            "height": 48,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "bus_headlight_1",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1470,
            "y": 346,
            "width": 24,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#ffe9a8",
            "alpha": 0.95
          }
        },
        {
          "id": "bus_headlight_2",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1502,
            "y": 346,
            "width": 24,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#ffe9a8",
            "alpha": 0.95
          }
        },
        {
          "id": "bus_door",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 1492,
            "y": 310,
            "width": 58,
            "height": 112,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2e3138",
            "alpha": 0.92,
            "stroke": "#7b8699",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "board_bus",
            "requiresTimelineDone": "bus_arrives",
            "repeatMessage": "车门还没到你面前。"
          }
        },
        {
          "id": "bus_step",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1492,
            "y": 422,
            "width": 58,
            "height": 10,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5d6067",
            "alpha": 1
          }
        }
      ],
      "timelines": [
        {
          "id": "bus_arrives",
          "duration": 4,
          "startFlag": "busCalled",
          "doneFlag": "busReady",
          "startMessage": "远处的车灯像被雨声牵引，开始靠近。",
          "doneMessage": "公交车在站牌前停下，门缝里透出一点暖光。",
          "tracks": [
            {
              "entityId": "bus_shell",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 760,
                "y": 278,
                "width": 430,
                "height": 152,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_a",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 848,
                "y": 304,
                "width": 84,
                "height": 48,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_b",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 942,
                "y": 304,
                "width": 84,
                "height": 48,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_c",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 1036,
                "y": 304,
                "width": 84,
                "height": 48,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_headlight_1",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 770,
                "y": 346,
                "width": 24,
                "height": 24,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_headlight_2",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 802,
                "y": 346,
                "width": 24,
                "height": 24,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_door",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 792,
                "y": 310,
                "width": 58,
                "height": 112,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_step",
              "delay": 0,
              "duration": 4,
              "ease": "outCubic",
              "to": {
                "x": 792,
                "y": 422,
                "width": 58,
                "height": 10,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "轮胎压过积水，像把整条街的倒影推了过来。",
              "at": 2.4
            }
          ]
        },
        {
          "id": "board_bus",
          "duration": 1.4,
          "startFlag": "boarding",
          "doneFlag": "boarded",
          "startMessage": "你靠近车门，门板向内滑开。",
          "doneMessage": "你踩上台阶，雨声忽然被玻璃吞没了一半。",
          "tracks": [
            {
              "entityId": "bus_door",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "to": {
                "x": 838,
                "y": 310,
                "width": 12,
                "height": 112,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_step",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "to": {
                "x": 792,
                "y": 422,
                "width": 68,
                "height": 10,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "bus_interior",
              "message": "车厢里，地面像一层浅水。",
              "at": 1.2
            }
          ]
        }
      ]
    },
    {
      "id": "bus_interior",
      "entities": [
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 150,
            "y": 340,
            "width": 40,
            "height": 70,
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
          "id": "interior_back",
          "kind": "frame",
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
            "color": "#1b1e2b",
            "alpha": 1
          }
        },
        {
          "id": "ceiling",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 110,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#3c3741",
            "alpha": 1
          }
        },
        {
          "id": "bus_floor_water",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 412,
            "width": 1280,
            "height": 128,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#49687a",
            "alpha": 0.85,
            "stroke": "#94bfd3",
            "strokeWidth": 2
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "aisle_gloss",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 392,
            "width": 1280,
            "height": 26,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#c8ecff",
            "alpha": 0.18
          }
        },
        {
          "id": "front_door_inside",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 78,
            "y": 250,
            "width": 42,
            "height": 144,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2a2c33",
            "alpha": 0.96,
            "stroke": "#8b98a9",
            "strokeWidth": 2
          }
        },
        {
          "id": "window_frame_1",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 220,
            "y": 136,
            "width": 230,
            "height": 138,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "window_frame_2",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 136,
            "width": 230,
            "height": 138,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "window_frame_3",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 820,
            "y": 136,
            "width": 230,
            "height": 138,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 0.9
          }
        },
        {
          "id": "up_rain_1",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 280,
            "y": 200,
            "width": 6,
            "height": 50,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.7,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_2",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 360,
            "y": 185,
            "width": 6,
            "height": 64,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.72,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_3",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 590,
            "y": 192,
            "width": 6,
            "height": 58,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.72,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_4",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 690,
            "y": 178,
            "width": 6,
            "height": 72,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.72,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_5",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 900,
            "y": 190,
            "width": 6,
            "height": 56,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.72,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_6",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1000,
            "y": 176,
            "width": 6,
            "height": 74,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d8e7ff",
            "alpha": 0.72,
            "strokeWidth": 2
          }
        },
        {
          "id": "rear_ticket",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 1090,
            "y": 376,
            "width": 54,
            "height": 26,
            "rotation": -8
          },
          "visual": {
            "type": "rect",
            "color": "#d7d0b7",
            "alpha": 0.92,
            "stroke": "#7a7262",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "ticket_release",
            "repeatMessage": "车票湿得发亮，像刚从鞋底的水里浮上来。"
          }
        }
      ],
      "timelines": [
        {
          "id": "ticket_release",
          "duration": 2.2,
          "startFlag": "ticketTouched",
          "doneFlag": "ticketOpened",
          "startMessage": "你踩到湿车票的一角，前门那边传来气压泄开的声音。",
          "doneMessage": "门再一次打开，外面已经不是来时的街道。",
          "tracks": [
            {
              "entityId": "front_door_inside",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "to": {
                "x": 78,
                "y": 236,
                "width": 86,
                "height": 158,
                "rotation": 0
              }
            },
            {
              "entityId": "aisle_gloss",
              "delay": 0,
              "duration": 1.2,
              "ease": "outCubic",
              "to": {
                "x": 0,
                "y": 386,
                "width": 1280,
                "height": 34,
                "rotation": 0
              }
            },
            {
              "entityId": "up_rain_2",
              "delay": 0,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 360,
                "y": 150,
                "width": 6,
                "height": 98,
                "rotation": 0
              }
            },
            {
              "entityId": "up_rain_4",
              "delay": 0,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 690,
                "y": 146,
                "width": 6,
                "height": 104,
                "rotation": 0
              }
            },
            {
              "entityId": "up_rain_6",
              "delay": 0,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 1000,
                "y": 142,
                "width": 6,
                "height": 108,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "窗外的雨线突然都向上爬，好像整辆车在沉入天空。",
              "at": 0.9
            },
            {
              "type": "switchScene",
              "sceneId": "umbrella_platform",
              "message": "你从门口跨出去，来到一个被许多伞撑起屋顶的小站台。",
              "at": 2
            }
          ]
        }
      ]
    },
    {
      "id": "umbrella_platform",
      "entities": [
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 120,
            "y": 340,
            "width": 40,
            "height": 70,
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
          "id": "final_backdrop",
          "kind": "frame",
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
            "color": "#202236",
            "alpha": 1
          }
        },
        {
          "id": "platform_ground",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 430,
            "width": 1280,
            "height": 110,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4a4d59",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "platform_sheen",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 408,
            "width": 1280,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#b9d6ef",
            "alpha": 0.16
          }
        },
        {
          "id": "pole_1",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 220,
            "y": 170,
            "width": 10,
            "height": 260,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#758099",
            "alpha": 1
          }
        },
        {
          "id": "pole_2",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 470,
            "y": 150,
            "width": 10,
            "height": 280,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#758099",
            "alpha": 1
          }
        },
        {
          "id": "pole_3",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 730,
            "y": 165,
            "width": 10,
            "height": 265,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#758099",
            "alpha": 1
          }
        },
        {
          "id": "pole_4",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 980,
            "y": 155,
            "width": 10,
            "height": 275,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#758099",
            "alpha": 1
          }
        },
        {
          "id": "roof_umbrella_1",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 120,
            "y": 85,
            "width": 220,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#2d3142",
            "alpha": 0.96
          }
        },
        {
          "id": "roof_umbrella_2",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 350,
            "y": 55,
            "width": 250,
            "height": 140,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#34384c",
            "alpha": 0.96
          }
        },
        {
          "id": "roof_umbrella_3",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 610,
            "y": 78,
            "width": 230,
            "height": 126,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#2d3142",
            "alpha": 0.96
          }
        },
        {
          "id": "roof_umbrella_4",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 860,
            "y": 60,
            "width": 250,
            "height": 138,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#34384c",
            "alpha": 0.96
          }
        },
        {
          "id": "roof_umbrella_5",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 1050,
            "y": 90,
            "width": 180,
            "height": 110,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#2d3142",
            "alpha": 0.96
          }
        },
        {
          "id": "small_station_sign",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1040,
            "y": 288,
            "width": 132,
            "height": 42,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#e6ddae",
            "alpha": 0.94,
            "stroke": "#5c5846",
            "strokeWidth": 2
          }
        }
      ],
      "timelines": []
    }
  ]
};
