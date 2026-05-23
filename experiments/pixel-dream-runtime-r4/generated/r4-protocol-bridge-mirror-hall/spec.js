export const generatedR4Spec = {
  "id": "r4-protocol-bridge-mirror-hall",
  "title": "Chalk Stair in the Mirror Hall",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "mirror-hall",
  "initialMessage": "After school, the corridor narrows into a hall of mirrors.",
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
          "id": "backdrop",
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
            "type": "sceneBackdrop",
            "palette": "indigo_hall"
          }
        },
        {
          "id": "hall-shell",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 40,
            "y": 40,
            "width": 1200,
            "height": 430,
            "rotation": 0
          },
          "visual": {
            "type": "roomInterior",
            "palette": "school_corridor_dusk"
          }
        },
        {
          "id": "hall-motes",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 80,
            "y": 60,
            "width": 1120,
            "height": 360,
            "rotation": 0
          },
          "visual": {
            "type": "moteField",
            "color": "#cfd6e6",
            "density": 0.22,
            "alpha": 0.18
          }
        },
        {
          "id": "floor",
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
            "type": "walkableSurface",
            "color": "#676d79",
            "edgeColor": "#8c92a0"
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "left-mirror-frame",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 170,
            "y": 118,
            "width": 140,
            "height": 250,
            "rotation": 0
          },
          "visual": {
            "type": "framedOpening",
            "frameColor": "#7a6d63",
            "innerColor": "#243148"
          }
        },
        {
          "id": "left-mirror-glass",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 184,
            "y": 132,
            "width": 112,
            "height": 222,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#31415d",
            "alpha": 0.75
          }
        },
        {
          "id": "mirror-frame",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 410,
            "y": 104,
            "width": 240,
            "height": 288,
            "rotation": 0
          },
          "visual": {
            "type": "framedOpening",
            "frameColor": "#8c7a6e",
            "innerColor": "#202c40"
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "draw-chalk-stairs",
            "requiresTimelineDone": "reveal-classroom",
            "repeatMessage": "The frame remembers your hand. Chalk waits inside it."
          }
        },
        {
          "id": "mirror-glass",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 430,
            "y": 124,
            "width": 200,
            "height": 248,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2d3d5a",
            "alpha": 0.72
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reveal-classroom",
            "repeatMessage": "Chalk hangs in the glass, almost ready to settle."
          }
        },
        {
          "id": "classroom-view",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 432,
            "y": 126,
            "width": 196,
            "height": 244,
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
            "x": 426,
            "y": 120,
            "width": 208,
            "height": 256,
            "rotation": 0
          },
          "visual": {
            "type": "particleField",
            "color": "#f4f7ff",
            "density": 0.08,
            "driftX": -12,
            "driftY": -18,
            "alpha": 0
          }
        },
        {
          "id": "step-1",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#edf1ff",
            "edgeColor": "#d9e0f6",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "step-2",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#edf1ff",
            "edgeColor": "#d9e0f6",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "step-3",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#edf1ff",
            "edgeColor": "#d9e0f6",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "step-4",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#edf1ff",
            "edgeColor": "#d9e0f6",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "step-5",
          "kind": "platform",
          "layer": "world",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#edf1ff",
            "edgeColor": "#d9e0f6",
            "alpha": 0
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "window-frame",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 936,
            "y": 86,
            "width": 132,
            "height": 110,
            "rotation": 0
          },
          "visual": {
            "type": "window",
            "frameColor": "#776d64",
            "glassColor": "#c8dbff",
            "alpha": 0.95
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "open-paper-moon",
            "requiresTimelineDone": "draw-chalk-stairs",
            "repeatMessage": "The little window waits above the chalk stair."
          }
        },
        {
          "id": "moon-disc",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 980,
            "y": 96,
            "width": 34,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "circle",
            "color": "#f2f4e8",
            "alpha": 0.96
          }
        },
        {
          "id": "moon-left-page",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 997,
            "y": 112,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f7f5ea",
            "alpha": 0
          }
        },
        {
          "id": "moon-right-page",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 997,
            "y": 112,
            "width": 1,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#f7f5ea",
            "alpha": 0
          }
        },
        {
          "id": "moon-crease",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 997,
            "y": 96,
            "width": 2,
            "height": 34,
            "rotation": 0
          },
          "visual": {
            "type": "line",
            "color": "#c9c6b7",
            "alpha": 0
          }
        },
        {
          "id": "moon-beam",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 962,
            "y": 138,
            "width": 88,
            "height": 1,
            "rotation": 0
          },
          "visual": {
            "type": "lightBeam",
            "color": "#eef4ff",
            "alpha": 0
          }
        },
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 36,
            "height": 68,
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
        }
      ],
      "timelines": [
        {
          "id": "reveal-classroom",
          "duration": 2.8,
          "doneFlag": "classroom_revealed",
          "startMessage": "The mirror clouds with chalk dust.",
          "doneMessage": "Behind the dust, a classroom settles into place.",
          "tracks": [
            {
              "entityId": "chalk-dust",
              "delay": 0,
              "duration": 1.4,
              "ease": "outCubic",
              "to": {
                "alpha": 0.88
              }
            },
            {
              "entityId": "classroom-view",
              "delay": 1.1,
              "duration": 1.4,
              "ease": "inOutSine",
              "to": {
                "alpha": 1
              }
            },
            {
              "entityId": "mirror-glass",
              "delay": 0.6,
              "duration": 1.8,
              "ease": "inOutSine",
              "to": {
                "alpha": 0.24
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Desks and a blackboard emerge where the corridor should be.",
              "at": 2.2
            }
          ]
        },
        {
          "id": "draw-chalk-stairs",
          "duration": 2.6,
          "doneFlag": "stairs_drawn",
          "startMessage": "The frame cools under your hand. Chalk lines begin to climb.",
          "doneMessage": "A shallow staircase holds in the air.",
          "tracks": [
            {
              "entityId": "step-1",
              "delay": 0,
              "duration": 0.45,
              "ease": "outCubic",
              "to": {
                "x": 548,
                "y": 392,
                "width": 92,
                "height": 10,
                "rotation": 0,
                "alpha": 1
              }
            },
            {
              "entityId": "step-2",
              "delay": 0.35,
              "duration": 0.45,
              "ease": "outCubic",
              "to": {
                "x": 652,
                "y": 328,
                "width": 92,
                "height": 10,
                "rotation": 0,
                "alpha": 1
              }
            },
            {
              "entityId": "step-3",
              "delay": 0.7,
              "duration": 0.45,
              "ease": "outCubic",
              "to": {
                "x": 756,
                "y": 264,
                "width": 92,
                "height": 10,
                "rotation": 0,
                "alpha": 1
              }
            },
            {
              "entityId": "step-4",
              "delay": 1.05,
              "duration": 0.45,
              "ease": "outCubic",
              "to": {
                "x": 860,
                "y": 200,
                "width": 92,
                "height": 10,
                "rotation": 0,
                "alpha": 1
              }
            },
            {
              "entityId": "step-5",
              "delay": 1.4,
              "duration": 0.45,
              "ease": "outCubic",
              "to": {
                "x": 930,
                "y": 152,
                "width": 84,
                "height": 10,
                "rotation": 0,
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "step-1",
              "at": 0.42
            },
            {
              "type": "enableBody",
              "entityId": "step-2",
              "at": 0.78
            },
            {
              "type": "enableBody",
              "entityId": "step-3",
              "at": 1.12
            },
            {
              "type": "enableBody",
              "entityId": "step-4",
              "at": 1.48
            },
            {
              "type": "enableBody",
              "entityId": "step-5",
              "at": 1.82
            },
            {
              "type": "message",
              "message": "Each pale tread is only a line, yet it bears weight.",
              "at": 1.9
            }
          ]
        },
        {
          "id": "open-paper-moon",
          "duration": 2.4,
          "doneFlag": "moon_opened",
          "startMessage": "At the small window, the paper moon creases down the middle.",
          "doneMessage": "The moon opens like a notebook and holds there.",
          "tracks": [
            {
              "entityId": "moon-disc",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "to": {
                "x": 997,
                "y": 112,
                "width": 1,
                "height": 1,
                "rotation": 0,
                "alpha": 0
              }
            },
            {
              "entityId": "moon-left-page",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 966,
                "y": 98,
                "width": 34,
                "height": 46,
                "rotation": -12,
                "alpha": 1
              }
            },
            {
              "entityId": "moon-right-page",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 1000,
                "y": 98,
                "width": 34,
                "height": 46,
                "rotation": 12,
                "alpha": 1
              }
            },
            {
              "entityId": "moon-crease",
              "delay": 0.3,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 999,
                "y": 96,
                "width": 2,
                "height": 50,
                "rotation": 0,
                "alpha": 1
              }
            },
            {
              "entityId": "moon-beam",
              "delay": 0.9,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 948,
                "y": 136,
                "width": 116,
                "height": 200,
                "rotation": 0,
                "alpha": 0.62
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "dream_rest",
              "at": 2
            },
            {
              "type": "message",
              "message": "The open paper moon brightens the chalk stair without erasing it.",
              "at": 2.1
            }
          ]
        }
      ]
    }
  ]
};
