export const generatedR4Spec = {
  "id": "r4-protocol-bridge-mirror-hall-v5",
  "title": "Mirror Hall After School",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "mirror-hall",
  "initialMessage": "After school, the hall narrows into mirrors that remember other rooms.",
  "player": {
    "entityId": "player",
    "start": {
      "x": 120,
      "y": 392
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "mirror-hall",
      "entities": [
        {
          "id": "hall-backdrop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "roomInterior",
            "horizon": 0.42,
            "floorRatio": 0.3,
            "panels": 7
          },
          "layer": "background"
        },
        {
          "id": "hall-depth",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 220
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.22,
            "panels": 6
          },
          "layer": "far"
        },
        {
          "id": "hall-motes",
          "kind": "effect",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "moteField",
            "alpha": 0.3,
            "count": 36,
            "driftX": -8,
            "driftY": 10,
            "size": 2
          },
          "layer": "effect"
        },
        {
          "id": "floor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 460,
            "width": 1280,
            "height": 80
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          },
          "layer": "world"
        },
        {
          "id": "left-mirror-frame",
          "kind": "frame",
          "transform": {
            "x": 130,
            "y": 120,
            "width": 150,
            "height": 220
          },
          "visual": {
            "type": "framedOpening",
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "left-mirror-view",
          "kind": "prop",
          "transform": {
            "x": 142,
            "y": 132,
            "width": 126,
            "height": 196
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.45,
            "panels": 4
          },
          "layer": "far"
        },
        {
          "id": "right-mirror-frame",
          "kind": "frame",
          "transform": {
            "x": 980,
            "y": 110,
            "width": 160,
            "height": 230
          },
          "visual": {
            "type": "framedOpening",
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "right-mirror-view",
          "kind": "prop",
          "transform": {
            "x": 992,
            "y": 122,
            "width": 136,
            "height": 206
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.4,
            "panels": 5
          },
          "layer": "far"
        },
        {
          "id": "main-mirror-frame",
          "kind": "frame",
          "transform": {
            "x": 500,
            "y": 90,
            "width": 230,
            "height": 300
          },
          "visual": {
            "type": "framedOpening",
            "openAmount": 0
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "build-stairs",
            "requiresTimelineDone": "reveal-classroom",
            "repeatMessage": "The chalky frame hums under my hand."
          },
          "layer": "world"
        },
        {
          "id": "main-mirror-empty",
          "kind": "prop",
          "transform": {
            "x": 516,
            "y": 106,
            "width": 198,
            "height": 268
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.52,
            "panels": 5
          },
          "layer": "far"
        },
        {
          "id": "main-mirror-classroom",
          "kind": "prop",
          "transform": {
            "x": 516,
            "y": 106,
            "width": 198,
            "height": 268
          },
          "visual": {
            "type": "roomInterior",
            "alpha": 0,
            "horizon": 0.48,
            "floorRatio": 0.26,
            "panels": 4
          },
          "layer": "far"
        },
        {
          "id": "chalk-dust",
          "kind": "effect",
          "transform": {
            "x": 516,
            "y": 106,
            "width": 198,
            "height": 268
          },
          "visual": {
            "type": "particleField",
            "alpha": 0,
            "count": 0,
            "density": 0,
            "driftX": -18,
            "driftY": -10,
            "speed": 20,
            "size": 3
          },
          "layer": "effect"
        },
        {
          "id": "mirror-touch",
          "kind": "trigger",
          "transform": {
            "x": 522,
            "y": 112,
            "width": 186,
            "height": 256
          },
          "visual": {
            "type": "rect",
            "alpha": 0.08
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reveal-classroom",
            "repeatMessage": "The glass is cold, but something cloudy is already moving inside it."
          },
          "layer": "world"
        },
        {
          "id": "classroom-window",
          "kind": "frame",
          "transform": {
            "x": 606,
            "y": 148,
            "width": 70,
            "height": 92
          },
          "visual": {
            "type": "window",
            "alpha": 0,
            "openAmount": 0
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "through-window",
            "requiresTimelineDone": "build-stairs",
            "repeatMessage": "The little window waits above the chalk steps."
          },
          "layer": "world"
        },
        {
          "id": "step-1",
          "kind": "platform",
          "transform": {
            "x": 520,
            "y": 404,
            "width": 76,
            "height": 12
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "layer": "world"
        },
        {
          "id": "step-2",
          "kind": "platform",
          "transform": {
            "x": 566,
            "y": 366,
            "width": 74,
            "height": 12
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "layer": "world"
        },
        {
          "id": "step-3",
          "kind": "platform",
          "transform": {
            "x": 610,
            "y": 328,
            "width": 72,
            "height": 12
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "layer": "world"
        },
        {
          "id": "step-4",
          "kind": "platform",
          "transform": {
            "x": 650,
            "y": 290,
            "width": 68,
            "height": 12
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "layer": "world"
        },
        {
          "id": "step-5",
          "kind": "platform",
          "transform": {
            "x": 684,
            "y": 252,
            "width": 60,
            "height": 12
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "layer": "world"
        },
        {
          "id": "step-line-1",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 398,
            "width": 76,
            "height": 4
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 3
          },
          "layer": "foreground"
        },
        {
          "id": "step-line-2",
          "kind": "prop",
          "transform": {
            "x": 566,
            "y": 360,
            "width": 74,
            "height": 4
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 3
          },
          "layer": "foreground"
        },
        {
          "id": "step-line-3",
          "kind": "prop",
          "transform": {
            "x": 610,
            "y": 322,
            "width": 72,
            "height": 4
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 3
          },
          "layer": "foreground"
        },
        {
          "id": "step-line-4",
          "kind": "prop",
          "transform": {
            "x": 650,
            "y": 284,
            "width": 68,
            "height": 4
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 3
          },
          "layer": "foreground"
        },
        {
          "id": "step-line-5",
          "kind": "prop",
          "transform": {
            "x": 684,
            "y": 246,
            "width": 60,
            "height": 4
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 3
          },
          "layer": "foreground"
        },
        {
          "id": "player",
          "kind": "player",
          "transform": {
            "x": 120,
            "y": 392,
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
        }
      ],
      "timelines": [
        {
          "id": "reveal-classroom",
          "duration": 2.4,
          "doneFlag": "classroomSeen",
          "startMessage": "One mirror powders over with chalk dust.",
          "doneMessage": "Behind the dust, a classroom stands where the corridor should be.",
          "tracks": [
            {
              "entityId": "chalk-dust",
              "delay": 0,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.92,
                "count": 60,
                "density": 80,
                "driftX": -26,
                "driftY": -12,
                "speed": 34,
                "size": 3
              }
            },
            {
              "entityId": "main-mirror-classroom",
              "delay": 0.5,
              "duration": 1.6,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "main-mirror-empty",
              "delay": 0.4,
              "duration": 1.4,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.08
              }
            },
            {
              "entityId": "classroom-window",
              "delay": 1.1,
              "duration": 1,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Rows and a high window appear inside the reflection.",
              "at": 1.6
            }
          ]
        },
        {
          "id": "build-stairs",
          "duration": 2.8,
          "doneFlag": "stairsReady",
          "startMessage": "The frame softens into chalk, and the reflection lays itself down as steps.",
          "doneMessage": "A shallow staircase holds in the air.",
          "tracks": [
            {
              "entityId": "step-1",
              "delay": 0.2,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 520,
                "y": 404,
                "width": 76,
                "height": 12
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-2",
              "delay": 0.5,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 566,
                "y": 366,
                "width": 74,
                "height": 12
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-3",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 610,
                "y": 328,
                "width": 72,
                "height": 12
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-4",
              "delay": 1.1,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 650,
                "y": 290,
                "width": 68,
                "height": 12
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-5",
              "delay": 1.4,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 684,
                "y": 252,
                "width": 60,
                "height": 12
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-line-1",
              "delay": 0.2,
              "duration": 0.7,
              "ease": "linear",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-line-2",
              "delay": 0.5,
              "duration": 0.7,
              "ease": "linear",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-line-3",
              "delay": 0.8,
              "duration": 0.7,
              "ease": "linear",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-line-4",
              "delay": 1.1,
              "duration": 0.7,
              "ease": "linear",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "step-line-5",
              "delay": 1.4,
              "duration": 0.7,
              "ease": "linear",
              "visualTo": {
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "step-1",
              "at": 0.9
            },
            {
              "type": "enableBody",
              "entityId": "step-2",
              "at": 1.2
            },
            {
              "type": "enableBody",
              "entityId": "step-3",
              "at": 1.5
            },
            {
              "type": "enableBody",
              "entityId": "step-4",
              "at": 1.8
            },
            {
              "type": "enableBody",
              "entityId": "step-5",
              "at": 2.1
            },
            {
              "type": "message",
              "message": "The chalk lines thicken just enough to carry weight.",
              "at": 2.2
            }
          ]
        },
        {
          "id": "through-window",
          "duration": 1.2,
          "doneFlag": "enteredWindow",
          "startMessage": "I climb into the classroom's small window.",
          "tracks": [
            {
              "entityId": "chalk-dust",
              "delay": 0,
              "duration": 1,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.35,
                "driftX": -10,
                "driftY": -18
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "window-ledge",
              "message": "The hall falls away as the window takes its true depth.",
              "at": 1.2
            }
          ]
        }
      ]
    },
    {
      "id": "window-ledge",
      "entities": [
        {
          "id": "room-backdrop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "roomInterior",
            "horizon": 0.4,
            "floorRatio": 0.22,
            "panels": 5
          },
          "layer": "background"
        },
        {
          "id": "night-outside",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 50,
            "width": 360,
            "height": 220
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.7,
            "panels": 3
          },
          "layer": "far"
        },
        {
          "id": "window-frame-close",
          "kind": "frame",
          "transform": {
            "x": 710,
            "y": 70,
            "width": 260,
            "height": 240
          },
          "visual": {
            "type": "window",
            "alpha": 1,
            "openAmount": 0.12
          },
          "layer": "world"
        },
        {
          "id": "sill",
          "kind": "platform",
          "transform": {
            "x": 640,
            "y": 360,
            "width": 360,
            "height": 18
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 1
          },
          "body": {
            "type": "one_way_platform",
            "enabled": true
          },
          "layer": "world"
        },
        {
          "id": "floor-close",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 470,
            "width": 1280,
            "height": 70
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          },
          "layer": "world"
        },
        {
          "id": "moon-glow",
          "kind": "effect",
          "transform": {
            "x": 800,
            "y": 92,
            "width": 220,
            "height": 180
          },
          "visual": {
            "type": "lightBeam",
            "alpha": 0.18,
            "glowAlpha": 0.2,
            "rotation": 0
          },
          "layer": "effect"
        },
        {
          "id": "paper-moon",
          "kind": "prop",
          "transform": {
            "x": 842,
            "y": 124,
            "width": 72,
            "height": 72
          },
          "visual": {
            "type": "circle",
            "alpha": 0.96
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "open-moon",
            "repeatMessage": "The moon is paper-thin, waiting on a crease."
          },
          "layer": "foreground"
        },
        {
          "id": "moon-crease",
          "kind": "prop",
          "transform": {
            "x": 876,
            "y": 126,
            "width": 4,
            "height": 68
          },
          "visual": {
            "type": "line",
            "alpha": 0.34,
            "strokeWidth": 2
          },
          "layer": "foreground"
        },
        {
          "id": "moon-dust",
          "kind": "effect",
          "transform": {
            "x": 760,
            "y": 80,
            "width": 300,
            "height": 220
          },
          "visual": {
            "type": "particleField",
            "alpha": 0.18,
            "count": 18,
            "density": 22,
            "driftX": 3,
            "driftY": -8,
            "speed": 14,
            "size": 2
          },
          "layer": "effect"
        },
        {
          "id": "player",
          "kind": "player",
          "transform": {
            "x": 680,
            "y": 292,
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
        }
      ],
      "timelines": [
        {
          "id": "open-moon",
          "duration": 2.4,
          "doneFlag": "moonOpened",
          "startMessage": "The paper moon parts along its fold.",
          "doneMessage": "It opens like a notebook, pale pages facing the room.",
          "tracks": [
            {
              "entityId": "paper-moon",
              "delay": 0,
              "duration": 2,
              "ease": "inOutSine",
              "to": {
                "x": 818,
                "y": 118,
                "width": 122,
                "height": 84,
                "rotation": -12
              }
            },
            {
              "entityId": "moon-crease",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 878,
                "y": 116,
                "width": 6,
                "height": 92,
                "rotation": -12
              },
              "visualTo": {
                "alpha": 0.7,
                "strokeWidth": 3
              }
            },
            {
              "entityId": "moon-glow",
              "delay": 0.3,
              "duration": 1.9,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 0.42,
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "moon-dust",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 0.55,
                "count": 42,
                "density": 58,
                "driftX": 8,
                "driftY": -18,
                "speed": 24,
                "size": 3
              }
            },
            {
              "entityId": "window-frame-close",
              "delay": 0.2,
              "duration": 1.6,
              "ease": "outCubic",
              "visualTo": {
                "openAmount": 0.28
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Its bright fold catches the chalk in the air.",
              "at": 1.3
            },
            {
              "type": "setFlag",
              "flag": "dreamClosure",
              "at": 2.4
            }
          ]
        }
      ]
    }
  ]
};
