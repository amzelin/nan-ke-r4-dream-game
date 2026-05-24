export const generatedR4Spec = {
  "id": "proof-night-bus-sea-window-r4",
  "title": "夜车与海窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-stop",
  "initialMessage": "夜里你在雨中等车。字被水泡开，远处的黑暗里有灯正慢慢靠近。",
  "player": {
    "entityId": "player",
    "start": {
      "x": 120,
      "y": 380
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "night-stop",
      "entities": [
        {
          "id": "__backdrop-night-stop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#08111b",
            "ground": "#18222c",
            "horizon": 0.74
          },
          "layer": "background"
        },
        {
          "id": "__ground-night-stop",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#202a33",
            "highlight": "#4d5f6e"
          },
          "body": {
            "type": "solid",
            "enabled": true
          },
          "layer": "world",
          "depth": -50
        },
        {
          "id": "player",
          "kind": "player",
          "transform": {
            "x": 120,
            "y": 380,
            "width": 34,
            "height": 68
          },
          "visual": {
            "type": "player"
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          },
          "layer": "actor"
        },
        {
          "id": "dense-rain",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 448
          },
          "visual": {
            "type": "rainField",
            "color": "#b8c7d8",
            "alpha": 0.95,
            "density": 0.95
          },
          "layer": "effect"
        },
        {
          "id": "wet-road-glow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 360,
            "width": 960,
            "height": 88
          },
          "visual": {
            "type": "waterSurface",
            "color": "#73879a",
            "alpha": 0.28
          },
          "layer": "far"
        },
        {
          "id": "stop-shelter",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 238,
            "width": 250,
            "height": 170
          },
          "visual": {
            "type": "busShelter",
            "color": "#ffffff",
            "alpha": 0.85
          },
          "layer": "world"
        },
        {
          "id": "soaked-stop-sign",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 214,
            "width": 70,
            "height": 150
          },
          "visual": {
            "type": "signPost",
            "color": "#ffffff",
            "alpha": 0.92,
            "blurAmount": 0.7
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "bus-arrives",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "road-lamp",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 126,
            "width": 70,
            "height": 260
          },
          "visual": {
            "type": "streetLamp",
            "color": "#ffffff",
            "alpha": 0.75
          },
          "layer": "far"
        },
        {
          "id": "headlight-beam",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 260,
            "width": 180,
            "height": 120
          },
          "visual": {
            "type": "lightBeam",
            "color": "#fff2c8",
            "alpha": 0.08
          },
          "layer": "effect"
        },
        {
          "id": "night-bus",
          "kind": "prop",
          "transform": {
            "x": 860,
            "y": 262,
            "width": 340,
            "height": 150
          },
          "visual": {
            "type": "busBody",
            "color": "#ffffff",
            "alpha": 0.2,
            "openAmount": 0
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "board-the-bus",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "bus-arrives_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "bus-arrives",
          "duration": 2.6,
          "doneFlag": "bus-arrives_done",
          "startMessage": "站牌上的字像被水泡开，几乎认不清了。",
          "doneMessage": "公交车终于从黑暗里开来。",
          "tracks": [
            {
              "entityId": "night-bus",
              "delay": 0.1,
              "duration": 2,
              "ease": "outCubic",
              "to": {
                "x": 470,
                "y": 262,
                "width": 340,
                "height": 150,
                "rotation": 0
              }
            },
            {
              "entityId": "night-bus",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0
              }
            },
            {
              "entityId": "headlight-beam",
              "delay": 0.3,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.92,
                "glowAlpha": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "车灯把雨丝照得很亮。",
              "at": 1.5
            }
          ]
        },
        {
          "id": "board-the-bus",
          "duration": 1.1,
          "doneFlag": "board-the-bus_done",
          "startMessage": "车门没有声音地开了。",
          "doneMessage": "你上车，坐到靠窗的位置。",
          "tracks": [
            {
              "entityId": "night-bus",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "bus-window",
              "message": "车厢里很安静。",
              "at": 0.8
            }
          ]
        }
      ]
    },
    {
      "id": "bus-window",
      "entities": [
        {
          "id": "__backdrop-bus-window",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#101821",
            "ground": "#1d2730",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-bus-window",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 432,
            "width": 1280,
            "height": 108
          },
          "visual": {
            "type": "waterGround",
            "color": "#2a3138",
            "highlight": "#58626c"
          },
          "body": {
            "type": "solid",
            "enabled": true
          },
          "layer": "world",
          "depth": -50
        },
        {
          "id": "player",
          "kind": "player",
          "transform": {
            "x": 150,
            "y": 364,
            "width": 34,
            "height": 68
          },
          "visual": {
            "type": "player"
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          },
          "layer": "actor"
        },
        {
          "id": "quiet-bus-interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 960,
            "height": 392
          },
          "visual": {
            "type": "busInterior",
            "color": "#ffffff",
            "alpha": 0.96
          },
          "layer": "world"
        },
        {
          "id": "window-frame",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 96,
            "width": 286,
            "height": 214
          },
          "visual": {
            "type": "window",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "rain-window-view",
          "kind": "prop",
          "transform": {
            "x": 534,
            "y": 108,
            "width": 258,
            "height": 188
          },
          "visual": {
            "type": "rainWindow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far"
        },
        {
          "id": "road-lights-outside",
          "kind": "prop",
          "transform": {
            "x": 534,
            "y": 150,
            "width": 258,
            "height": 120
          },
          "visual": {
            "type": "buildingRow",
            "color": "#ffffff",
            "alpha": 0.24
          },
          "layer": "far"
        },
        {
          "id": "sea-surface",
          "kind": "prop",
          "transform": {
            "x": 534,
            "y": 286,
            "width": 258,
            "height": 18
          },
          "visual": {
            "type": "waterSurface",
            "color": "#9bb7c9",
            "alpha": 0.18
          },
          "layer": "far"
        },
        {
          "id": "sea-mass",
          "kind": "prop",
          "transform": {
            "x": 534,
            "y": 304,
            "width": 258,
            "height": 2
          },
          "visual": {
            "type": "waterGround",
            "color": "#183244",
            "alpha": 0.14
          },
          "layer": "far"
        },
        {
          "id": "moon-on-water",
          "kind": "prop",
          "transform": {
            "x": 662,
            "y": 154,
            "width": 74,
            "height": 74
          },
          "visual": {
            "type": "circle",
            "color": "#f2f0da",
            "alpha": 0.78
          },
          "layer": "far"
        },
        {
          "id": "window-pull-strap",
          "kind": "prop",
          "transform": {
            "x": 648,
            "y": 108,
            "width": 18,
            "height": 236
          },
          "visual": {
            "type": "line",
            "color": "#d5d0c2",
            "alpha": 0.9,
            "thickness": 3
          },
          "layer": "actor"
        },
        {
          "id": "window-handle",
          "kind": "prop",
          "transform": {
            "x": 638,
            "y": 328,
            "width": 38,
            "height": 18
          },
          "visual": {
            "type": "rect",
            "color": "#c9c2b0",
            "alpha": 0.95
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "sea-rises-at-window",
            "repeatMessage": "The dream has already answered here."
          }
        }
      ],
      "timelines": [
        {
          "id": "sea-rises-at-window",
          "duration": 4.4,
          "doneFlag": "sea-rises-at-window_done",
          "startMessage": "你轻轻拉住窗边垂下的带子。窗外先是路灯和湿路面。",
          "doneMessage": "海水升到窗边，像整辆车正在海底行驶。",
          "tracks": [
            {
              "entityId": "window-pull-strap",
              "delay": 0,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "x": 648,
                "y": 120,
                "width": 18,
                "height": 248,
                "rotation": 0
              }
            },
            {
              "entityId": "window-handle",
              "delay": 0,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "x": 638,
                "y": 342,
                "width": 38,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "road-lights-outside",
              "delay": 0.2,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.08
              }
            },
            {
              "entityId": "sea-surface",
              "delay": 0.8,
              "duration": 2.3,
              "ease": "inOutSine",
              "to": {
                "x": 534,
                "y": 214,
                "width": 258,
                "height": 20,
                "rotation": 0
              }
            },
            {
              "entityId": "sea-surface",
              "delay": 0.8,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.96,
                "glowAlpha": 0.2
              }
            },
            {
              "entityId": "sea-mass",
              "delay": 1,
              "duration": 2.2,
              "ease": "inOutSine",
              "to": {
                "x": 534,
                "y": 234,
                "width": 258,
                "height": 72,
                "rotation": 0
              }
            },
            {
              "entityId": "sea-mass",
              "delay": 1,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.88
              }
            },
            {
              "entityId": "moon-on-water",
              "delay": 1.6,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 622,
                "y": 120,
                "width": 150,
                "height": 150,
                "rotation": 0
              }
            },
            {
              "entityId": "moon-on-water",
              "delay": 1.6,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.95,
                "glowAlpha": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "月亮贴在窗外的水面上，随着海水靠近变得越来越大。",
              "at": 2.8
            },
            {
              "type": "switchScene",
              "sceneId": "empty-platform",
              "message": "车停下时，外面已经没有人了。",
              "at": 4
            }
          ]
        }
      ]
    },
    {
      "id": "empty-platform",
      "entities": [
        {
          "id": "__backdrop-empty-platform",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#0b1016",
            "ground": "#1f2730",
            "horizon": 0.76
          },
          "layer": "background"
        },
        {
          "id": "__ground-empty-platform",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#26303a",
            "highlight": "#596976"
          },
          "body": {
            "type": "solid",
            "enabled": true
          },
          "layer": "world",
          "depth": -50
        },
        {
          "id": "player",
          "kind": "player",
          "transform": {
            "x": 180,
            "y": 380,
            "width": 34,
            "height": 68
          },
          "visual": {
            "type": "player"
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          },
          "layer": "actor"
        },
        {
          "id": "platform-shelter",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 220,
            "width": 360,
            "height": 170
          },
          "visual": {
            "type": "busShelter",
            "color": "#ffffff",
            "alpha": 0.88
          },
          "layer": "world"
        },
        {
          "id": "suspended-rain",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 420
          },
          "visual": {
            "type": "rainField",
            "color": "#c1ccd6",
            "alpha": 0.82,
            "density": 0.8,
            "speed": 0
          },
          "layer": "effect"
        },
        {
          "id": "empty-platform-sign",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 220,
            "width": 70,
            "height": 150
          },
          "visual": {
            "type": "signPost",
            "color": "#ffffff",
            "alpha": 0.65
          },
          "layer": "far"
        },
        {
          "id": "still-bell",
          "kind": "prop",
          "transform": {
            "x": 448,
            "y": 236,
            "width": 44,
            "height": 90
          },
          "visual": {
            "type": "hangingBell",
            "color": "#ffffff",
            "alpha": 0.96
          },
          "layer": "actor"
        },
        {
          "id": "bell-rope",
          "kind": "prop",
          "transform": {
            "x": 466,
            "y": 302,
            "width": 10,
            "height": 122
          },
          "visual": {
            "type": "line",
            "color": "#d8cfb2",
            "alpha": 0.95,
            "thickness": 4
          },
          "layer": "actor"
        },
        {
          "id": "bell-pull",
          "kind": "prop",
          "transform": {
            "x": 456,
            "y": 412,
            "width": 30,
            "height": 18
          },
          "visual": {
            "type": "rect",
            "color": "#d3c7a5",
            "alpha": 0.95
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "ring-the-still-bell",
            "repeatMessage": "The dream has already answered here."
          }
        }
      ],
      "timelines": [
        {
          "id": "ring-the-still-bell",
          "duration": 1.5,
          "doneFlag": "ring-the-still-bell_done",
          "startMessage": "伞棚下面挂着一只铃。雨停在半空。你伸手拽住垂下来的铃绳。",
          "doneMessage": "铃响了，但没有摆动。",
          "tracks": [
            {
              "entityId": "bell-rope",
              "delay": 0.05,
              "duration": 0.28,
              "ease": "outCubic",
              "to": {
                "x": 466,
                "y": 314,
                "width": 10,
                "height": 110,
                "rotation": 0
              }
            },
            {
              "entityId": "bell-pull",
              "delay": 0.05,
              "duration": 0.28,
              "ease": "outCubic",
              "to": {
                "x": 456,
                "y": 424,
                "width": 30,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "still-bell",
              "delay": 0.1,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.45,
                "alpha": 1
              }
            },
            {
              "entityId": "suspended-rain",
              "delay": 0.35,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.96,
                "density": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "四周没有人，连雨也没有落下。",
              "at": 0.9
            },
            {
              "type": "setFlag",
              "flag": "bell_rang_without_motion",
              "at": 1.1
            }
          ]
        }
      ]
    }
  ]
};
