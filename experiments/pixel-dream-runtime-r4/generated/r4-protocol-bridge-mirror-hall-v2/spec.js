export const generatedR4Spec = {
  "id": "r4-protocol-bridge-mirror-hall-v2",
  "title": "Chalk Stair in the Mirror Hall",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "mirror-hall",
  "initialMessage": "After school, the narrow hall keeps reflecting corridors that do not end.",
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
      "id": "mirror-hall",
      "entities": [
        {
          "id": "hall-backdrop",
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
            "type": "roomInterior",
            "alpha": 1,
            "floorRatio": 0.24,
            "panels": 6
          }
        },
        {
          "id": "hall-depth",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 40,
            "y": 70,
            "width": 1180,
            "height": 300,
            "rotation": 0
          },
          "visual": {
            "type": "sceneBackdrop",
            "alpha": 0.55,
            "horizon": 0.6,
            "panels": 5
          }
        },
        {
          "id": "ceiling-light",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 300,
            "y": 0,
            "width": 420,
            "height": 260,
            "rotation": 0
          },
          "visual": {
            "type": "lightBeam",
            "alpha": 0.22,
            "glowAlpha": 0.2
          }
        },
        {
          "id": "hall-motes",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 360,
            "rotation": 0
          },
          "visual": {
            "type": "moteField",
            "alpha": 0.35,
            "count": 42,
            "driftX": 10,
            "driftY": -8,
            "speed": 10,
            "size": 2
          }
        },
        {
          "id": "hall-floor",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 470,
            "width": 1280,
            "height": 70,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 1
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 34,
            "height": 68,
            "rotation": 0
          },
          "visual": {
            "type": "player",
            "alpha": 1
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          }
        },
        {
          "id": "mirror-frame",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 500,
            "y": 135,
            "width": 240,
            "height": 270,
            "rotation": 0
          },
          "visual": {
            "type": "framedOpening",
            "alpha": 1,
            "innerAlpha": 0.3,
            "openAmount": 0
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reveal-classroom",
            "repeatMessage": "The mirror still shows only an empty corridor."
          }
        },
        {
          "id": "mirror-glass",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 522,
            "y": 157,
            "width": 196,
            "height": 216,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "alpha": 0.32
          }
        },
        {
          "id": "mirror-corridor-lines",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 534,
            "y": 175,
            "width": 170,
            "height": 170,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "alpha": 0.22,
            "strokeWidth": 3
          }
        },
        {
          "id": "mirror-classroom",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 522,
            "y": 157,
            "width": 196,
            "height": 216,
            "rotation": 0
          },
          "visual": {
            "type": "classroomBackground",
            "alpha": 0
          }
        },
        {
          "id": "chalk-dust",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 522,
            "y": 157,
            "width": 196,
            "height": 216,
            "rotation": 0
          },
          "visual": {
            "type": "particleField",
            "alpha": 0,
            "count": 0,
            "density": 0,
            "driftX": 0,
            "driftY": 0,
            "speed": 0,
            "size": 1
          }
        },
        {
          "id": "frame-chalk-edge",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 584,
            "y": 382,
            "width": 72,
            "height": 10,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 5
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "form-stair",
            "requiresTimelineDone": "reveal-classroom",
            "repeatMessage": "Chalk gathers along the frame, waiting for your hand."
          }
        },
        {
          "id": "chalk-step-1",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 614,
            "y": 392,
            "width": 1,
            "height": 6,
            "rotation": -3
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "chalk-step-2",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 685,
            "y": 344,
            "width": 1,
            "height": 6,
            "rotation": -3
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "chalk-step-3",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 756,
            "y": 296,
            "width": 1,
            "height": 6,
            "rotation": -3
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "chalk-step-4",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 827,
            "y": 248,
            "width": 1,
            "height": 6,
            "rotation": -3
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "window-sill",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 888,
            "y": 214,
            "width": 98,
            "height": 10,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "alpha": 0.95
          },
          "body": {
            "type": "one_way_platform",
            "enabled": true
          }
        },
        {
          "id": "small-window",
          "kind": "frame",
          "layer": "foreground",
          "transform": {
            "x": 892,
            "y": 104,
            "width": 92,
            "height": 102,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "alpha": 1,
            "glowAlpha": 0.1,
            "openAmount": 0
          }
        },
        {
          "id": "window-glow",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 886,
            "y": 98,
            "width": 116,
            "height": 130,
            "rotation": 0
          },
          "visual": {
            "type": "lightBeam",
            "alpha": 0,
            "glowAlpha": 0.3
          }
        },
        {
          "id": "paper-moon",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 923,
            "y": 128,
            "width": 28,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "alpha": 0.82
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "open-moon",
            "requiresTimelineDone": "form-stair",
            "repeatMessage": "The paper moon waits at the little window."
          }
        },
        {
          "id": "moon-fold",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 936,
            "y": 128,
            "width": 2,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "alpha": 0,
            "strokeWidth": 2
          }
        }
      ],
      "timelines": [
        {
          "id": "reveal-classroom",
          "duration": 2.4,
          "startFlag": "mirrorTouched",
          "doneFlag": "classroomShown",
          "startMessage": "Chalk breathes across one mirror.",
          "doneMessage": "Behind the dust, a classroom is waiting.",
          "tracks": [
            {
              "entityId": "mirror-classroom",
              "delay": 0.3,
              "duration": 1.6,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 0.96
              }
            },
            {
              "entityId": "chalk-dust",
              "delay": 0,
              "duration": 1.8,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.82,
                "count": 36,
                "density": 34,
                "driftX": 14,
                "driftY": -20,
                "speed": 16,
                "size": 3
              }
            },
            {
              "entityId": "mirror-glass",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 0.14
              }
            },
            {
              "entityId": "mirror-corridor-lines",
              "delay": 0,
              "duration": 0.8,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.04
              }
            },
            {
              "entityId": "frame-chalk-edge",
              "delay": 1.2,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Desks and a blackboard emerge inside the reflection.",
              "at": 1.6
            }
          ]
        },
        {
          "id": "form-stair",
          "duration": 2.3,
          "startFlag": "frameTouched",
          "doneFlag": "stairReady",
          "startMessage": "The frame turns soft with chalk under your fingers.",
          "doneMessage": "A shallow staircase holds inside the mirror.",
          "tracks": [
            {
              "entityId": "mirror-glass",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.05
              }
            },
            {
              "entityId": "chalk-dust",
              "delay": 0.2,
              "duration": 1.6,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.3,
                "density": 12,
                "driftX": 6,
                "driftY": -10,
                "speed": 8
              }
            },
            {
              "entityId": "chalk-step-1",
              "delay": 0.2,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 614,
                "y": 392,
                "width": 82,
                "height": 6,
                "rotation": -3
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "chalk-step-2",
              "delay": 0.5,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 685,
                "y": 344,
                "width": 82,
                "height": 6,
                "rotation": -3
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "chalk-step-3",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 756,
                "y": 296,
                "width": 82,
                "height": 6,
                "rotation": -3
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "chalk-step-4",
              "delay": 1.1,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 827,
                "y": 248,
                "width": 82,
                "height": 6,
                "rotation": -3
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "small-window",
              "delay": 1.2,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.2
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "chalk-step-1",
              "at": 1
            },
            {
              "type": "enableBody",
              "entityId": "chalk-step-2",
              "at": 1.3
            },
            {
              "type": "enableBody",
              "entityId": "chalk-step-3",
              "at": 1.6
            },
            {
              "type": "enableBody",
              "entityId": "chalk-step-4",
              "at": 1.9
            },
            {
              "type": "message",
              "message": "The reflection flattens into steps you can trust.",
              "at": 1.7
            }
          ]
        },
        {
          "id": "open-moon",
          "duration": 2.5,
          "startFlag": "moonTouched",
          "doneFlag": "moonOpened",
          "startMessage": "At the little window, the moon is only folded paper.",
          "doneMessage": "It opens like a notebook and holds the hall in pale silence.",
          "tracks": [
            {
              "entityId": "paper-moon",
              "delay": 0.2,
              "duration": 1.5,
              "ease": "outCubic",
              "to": {
                "x": 909,
                "y": 122,
                "width": 62,
                "height": 38,
                "rotation": 0
              },
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "moon-fold",
              "delay": 0.2,
              "duration": 1.2,
              "ease": "inOutSine",
              "to": {
                "x": 939,
                "y": 120,
                "width": 3,
                "height": 42,
                "rotation": 0
              },
              "visualTo": {
                "alpha": 0.9,
                "strokeWidth": 3
              }
            },
            {
              "entityId": "small-window",
              "delay": 0.1,
              "duration": 1.5,
              "ease": "outCubic",
              "visualTo": {
                "glowAlpha": 0.45,
                "openAmount": 0.2
              }
            },
            {
              "entityId": "window-glow",
              "delay": 0.4,
              "duration": 1.6,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 0.68
              }
            },
            {
              "entityId": "chalk-dust",
              "delay": 0.8,
              "duration": 1.2,
              "ease": "linear",
              "visualTo": {
                "alpha": 0.12,
                "density": 4,
                "driftY": -4,
                "speed": 4
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "A crease appears down the moon's center.",
              "at": 1
            },
            {
              "type": "setFlag",
              "flag": "dreamAtRest",
              "at": 2.2
            }
          ]
        }
      ]
    }
  ]
};
