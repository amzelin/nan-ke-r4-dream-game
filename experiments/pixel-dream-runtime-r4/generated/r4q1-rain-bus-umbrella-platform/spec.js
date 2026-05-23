export const generatedR4Spec = {
  "id": "r4q1-rain-bus-umbrella-platform",
  "title": "雨夜公交与倒流的雨",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "rain_stop",
  "initialMessage": "雨夜里，站牌下挂着一把过大的黑伞。远处公交的灯正在靠近。",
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
            "width": 36,
            "height": 60,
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
          "id": "road",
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
            "color": "#1b2230",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "road_reflection",
          "kind": "prop",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 452,
            "width": 1280,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7ea3c8",
            "alpha": 0.18
          }
        },
        {
          "id": "rain_line_1",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 80,
            "y": 40,
            "width": 18,
            "height": 80,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.35,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_line_2",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 260,
            "y": 10,
            "width": 16,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.28,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_line_3",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 460,
            "y": 24,
            "width": 16,
            "height": 88,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.3,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_line_4",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 690,
            "y": 12,
            "width": 18,
            "height": 96,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.26,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_line_5",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 930,
            "y": 18,
            "width": 16,
            "height": 92,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.3,
            "strokeWidth": 2
          }
        },
        {
          "id": "rain_line_6",
          "kind": "effect",
          "layer": "foreground",
          "transform": {
            "x": 1130,
            "y": 30,
            "width": 18,
            "height": 86,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#b6c7da",
            "alpha": 0.27,
            "strokeWidth": 2
          }
        },
        {
          "id": "stop_pole",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 260,
            "y": 240,
            "width": 10,
            "height": 210,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6d7683",
            "alpha": 1
          }
        },
        {
          "id": "stop_sign",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 235,
            "y": 210,
            "width": 60,
            "height": 50,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d9e4ef",
            "alpha": 0.9,
            "stroke": "#32404f",
            "strokeWidth": 3
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "bus_arrive",
            "repeatMessage": "你摸了摸站牌，像敲醒一段还没抵达的路。"
          }
        },
        {
          "id": "umbrella_canopy",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 180,
            "y": 170,
            "width": 170,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#0b0d12",
            "alpha": 0.96
          }
        },
        {
          "id": "umbrella_handle",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 258,
            "y": 225,
            "width": 12,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2e3138",
            "alpha": 1
          }
        },
        {
          "id": "bench",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 320,
            "y": 392,
            "width": 110,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#505764",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "bench_leg_1",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 336,
            "y": 410,
            "width": 10,
            "height": 40,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#3f4652",
            "alpha": 1
          }
        },
        {
          "id": "bench_leg_2",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 400,
            "y": 410,
            "width": 10,
            "height": 40,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#3f4652",
            "alpha": 1
          }
        },
        {
          "id": "bus_body",
          "kind": "solid",
          "layer": "actor",
          "transform": {
            "x": 1090,
            "y": 280,
            "width": 420,
            "height": 150,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#616876",
            "alpha": 1,
            "stroke": "#2a2f39",
            "strokeWidth": 4
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "bus_window_1",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1120,
            "y": 300,
            "width": 78,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#95a8bd",
            "alpha": 0.55
          }
        },
        {
          "id": "bus_window_2",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1210,
            "y": 300,
            "width": 78,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#95a8bd",
            "alpha": 0.55
          }
        },
        {
          "id": "bus_window_3",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1300,
            "y": 300,
            "width": 78,
            "height": 46,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#95a8bd",
            "alpha": 0.55
          }
        },
        {
          "id": "bus_headlight_left",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1100,
            "y": 345,
            "width": 26,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#ffe9a6",
            "alpha": 0.65
          }
        },
        {
          "id": "bus_headlight_right",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1100,
            "y": 375,
            "width": 26,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#ffe9a6",
            "alpha": 0.5
          }
        },
        {
          "id": "bus_door_panel",
          "kind": "prop",
          "layer": "actor",
          "transform": {
            "x": 1400,
            "y": 315,
            "width": 46,
            "height": 115,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#474d58",
            "alpha": 1,
            "stroke": "#1f232a",
            "strokeWidth": 3
          }
        },
        {
          "id": "bus_entry_glow",
          "kind": "trigger",
          "layer": "effect",
          "transform": {
            "x": 1398,
            "y": 316,
            "width": 0,
            "height": 112,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d9f2ff",
            "alpha": 0.24
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "board_bus",
            "requiresTimelineDone": "bus_arrive",
            "repeatMessage": "门里有一层温暖的光，像邀请你上车。"
          }
        }
      ],
      "timelines": [
        {
          "id": "bus_arrive",
          "duration": 4,
          "startFlag": "called_bus",
          "doneFlag": "bus_stopped",
          "startMessage": "站牌轻轻震了一下，远处的灯开始认真地靠近。",
          "doneMessage": "公交在你面前停稳，门无声地滑开。",
          "tracks": [
            {
              "entityId": "bus_body",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 760,
                "y": 280,
                "width": 420,
                "height": 150,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_1",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 790,
                "y": 300,
                "width": 78,
                "height": 46,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_2",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 880,
                "y": 300,
                "width": 78,
                "height": 46,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_window_3",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 970,
                "y": 300,
                "width": 78,
                "height": 46,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_headlight_left",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 770,
                "y": 345,
                "width": 40,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_headlight_right",
              "delay": 0,
              "duration": 3.6,
              "ease": "outCubic",
              "to": {
                "x": 770,
                "y": 375,
                "width": 40,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_door_panel",
              "delay": 3,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1035,
                "y": 315,
                "width": 28,
                "height": 115,
                "rotation": 0
              }
            },
            {
              "entityId": "bus_entry_glow",
              "delay": 3.1,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 1002,
                "y": 316,
                "width": 32,
                "height": 112,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "轮胎擦过积水，路面的反光被灯切成两半。",
              "at": 2.2
            }
          ]
        },
        {
          "id": "board_bus",
          "duration": 1.2,
          "startFlag": "boarding",
          "doneFlag": "inside_bus",
          "startMessage": "你跨过门槛，车厢里的空气带着潮湿的回音。",
          "doneMessage": "窗外的雨忽然不往下落了。",
          "tracks": [
            {
              "entityId": "bus_entry_glow",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 998,
                "y": 312,
                "width": 40,
                "height": 120,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "bus_interior",
              "message": "你走进车厢。",
              "at": 1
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
            "x": 140,
            "y": 350,
            "width": 36,
            "height": 60,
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
          "id": "bus_floor",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 60,
            "y": 410,
            "width": 1120,
            "height": 40,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4e565e",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "water_floor",
          "kind": "prop",
          "layer": "effect",
          "transform": {
            "x": 60,
            "y": 398,
            "width": 1120,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#87a8be",
            "alpha": 0.35
          }
        },
        {
          "id": "ceiling",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 60,
            "y": 90,
            "width": 1120,
            "height": 24,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#505862",
            "alpha": 1
          }
        },
        {
          "id": "left_wall",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 60,
            "y": 114,
            "width": 24,
            "height": 296,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#59626d",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "right_wall",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 1156,
            "y": 114,
            "width": 24,
            "height": 296,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#59626d",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "seat_1",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 250,
            "y": 350,
            "width": 120,
            "height": 20,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7d5f5b",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "seat_2",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 470,
            "y": 350,
            "width": 120,
            "height": 20,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7d5f5b",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "seat_3",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 690,
            "y": 350,
            "width": 120,
            "height": 20,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7d5f5b",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "window_a",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 140,
            "y": 130,
            "width": 220,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#91a6bd",
            "alpha": 0.5
          }
        },
        {
          "id": "window_b",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 400,
            "y": 130,
            "width": 220,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#91a6bd",
            "alpha": 0.5
          }
        },
        {
          "id": "window_c",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 660,
            "y": 130,
            "width": 220,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#91a6bd",
            "alpha": 0.5
          }
        },
        {
          "id": "window_d",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 920,
            "y": 130,
            "width": 160,
            "height": 120,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#91a6bd",
            "alpha": 0.5
          }
        },
        {
          "id": "up_rain_1",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 170,
            "y": 220,
            "width": 12,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.4,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_2",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 260,
            "y": 230,
            "width": 12,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.4,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_3",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 455,
            "y": 225,
            "width": 12,
            "height": 72,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.38,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_4",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 555,
            "y": 238,
            "width": 12,
            "height": 68,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.38,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_5",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 735,
            "y": 228,
            "width": 12,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.42,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_6",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 820,
            "y": 240,
            "width": 12,
            "height": 66,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.42,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_7",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 970,
            "y": 224,
            "width": 12,
            "height": 72,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.4,
            "strokeWidth": 2
          }
        },
        {
          "id": "up_rain_8",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 1035,
            "y": 236,
            "width": 12,
            "height": 68,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#d2e5f4",
            "alpha": 0.4,
            "strokeWidth": 2
          }
        },
        {
          "id": "rear_door_frame",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1080,
            "y": 250,
            "width": 70,
            "height": 160,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5d636c",
            "alpha": 1,
            "stroke": "#262b31",
            "strokeWidth": 4
          }
        },
        {
          "id": "rear_door_panel",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1092,
            "y": 258,
            "width": 46,
            "height": 148,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#434952",
            "alpha": 1
          }
        },
        {
          "id": "rear_exit_glow",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 1092,
            "y": 258,
            "width": 0,
            "height": 148,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d8f3ff",
            "alpha": 0.22
          }
        },
        {
          "id": "wet_ticket",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 980,
            "y": 382,
            "width": 28,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d7d1b1",
            "alpha": 0.92,
            "stroke": "#7b755f",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "leave_bus",
            "repeatMessage": "湿车票贴在地上，像一小块记忆。"
          }
        }
      ],
      "timelines": [
        {
          "id": "leave_bus",
          "duration": 2.2,
          "startFlag": "ticket_found",
          "doneFlag": "rear_opened",
          "startMessage": "你碰到湿车票，车尾的门像被它认出来一样轻轻响了一声。",
          "doneMessage": "门外不再是原来的街道，而是另一处站台。",
          "tracks": [
            {
              "entityId": "rear_door_panel",
              "delay": 0.2,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 1138,
                "y": 258,
                "width": 16,
                "height": 148,
                "rotation": 0
              }
            },
            {
              "entityId": "rear_exit_glow",
              "delay": 0.5,
              "duration": 1,
              "ease": "outCubic",
              "to": {
                "x": 1094,
                "y": 258,
                "width": 42,
                "height": 148,
                "rotation": 0
              }
            },
            {
              "entityId": "wet_ticket",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 982,
                "y": 378,
                "width": 24,
                "height": 14,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "浅水一样的地面晃了一下，窗外倒流的雨更快了。",
              "at": 0.9
            },
            {
              "type": "switchScene",
              "sceneId": "umbrella_terminal",
              "message": "你从车尾走出。",
              "at": 2
            }
          ]
        }
      ]
    },
    {
      "id": "umbrella_terminal",
      "entities": [
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 150,
            "y": 370,
            "width": 36,
            "height": 60,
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
            "color": "#2d3340",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "platform_reflection",
          "kind": "prop",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 432,
            "width": 1280,
            "height": 26,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#9fb8c9",
            "alpha": 0.16
          }
        },
        {
          "id": "umbrella_roof_1",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 120,
            "y": 150,
            "width": 180,
            "height": 80,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#1a1d25",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_roof_2",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 280,
            "y": 120,
            "width": 190,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#20242e",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_roof_3",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 470,
            "y": 145,
            "width": 170,
            "height": 78,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#171b23",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_roof_4",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 630,
            "y": 112,
            "width": 210,
            "height": 96,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#242834",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_roof_5",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 840,
            "y": 140,
            "width": 190,
            "height": 86,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#1b1f29",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_roof_6",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 1010,
            "y": 118,
            "width": 190,
            "height": 88,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#20242e",
            "alpha": 0.95
          }
        },
        {
          "id": "umbrella_stem_1",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 205,
            "y": 225,
            "width": 8,
            "height": 205,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "umbrella_stem_2",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 370,
            "y": 205,
            "width": 8,
            "height": 225,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "umbrella_stem_3",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 550,
            "y": 220,
            "width": 8,
            "height": 210,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "umbrella_stem_4",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 735,
            "y": 208,
            "width": 8,
            "height": 222,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "umbrella_stem_5",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 925,
            "y": 224,
            "width": 8,
            "height": 206,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "umbrella_stem_6",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 1100,
            "y": 206,
            "width": 8,
            "height": 224,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#555c67",
            "alpha": 1
          }
        },
        {
          "id": "small_station_frame_top",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 70,
            "y": 250,
            "width": 160,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8b939e",
            "alpha": 1
          }
        },
        {
          "id": "small_station_frame_left",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 70,
            "y": 250,
            "width": 10,
            "height": 150,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8b939e",
            "alpha": 1
          }
        },
        {
          "id": "small_station_frame_right",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 220,
            "y": 250,
            "width": 10,
            "height": 150,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8b939e",
            "alpha": 1
          }
        },
        {
          "id": "small_station_glass",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 82,
            "y": 262,
            "width": 136,
            "height": 138,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "color": "#a6b8c7",
            "alpha": 0.28
          }
        }
      ],
      "timelines": []
    }
  ]
};
