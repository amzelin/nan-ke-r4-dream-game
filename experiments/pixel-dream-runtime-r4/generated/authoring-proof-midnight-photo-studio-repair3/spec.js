export const generatedR4Spec = {
  "id": "authoring-proof-midnight-photo-studio-repair3",
  "title": "Midnight Photo Studio",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "silent-studio",
  "initialMessage": "Near midnight, you step into an old photo studio with no clerk, only silent rain beyond the window.",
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
      "id": "silent-studio",
      "entities": [
        {
          "id": "__backdrop-silent-studio",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#14161d",
            "ground": "#2b2624",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-silent-studio",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#3a302d",
            "highlight": "#5a4a44"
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
          "id": "studio-shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 70,
            "width": 960,
            "height": 378
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "silent-rain-window",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 110,
            "width": 220,
            "height": 180
          },
          "visual": {
            "type": "rainWindow",
            "color": "#ffffff",
            "alpha": 0.9,
            "tint": "#8fa3b8"
          },
          "layer": "far"
        },
        {
          "id": "window-rain-overlay",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 110,
            "width": 220,
            "height": 180
          },
          "visual": {
            "type": "rainField",
            "color": "#ffffff",
            "alpha": 0.7,
            "tint": "#8fa3b8"
          },
          "layer": "world"
        },
        {
          "id": "photo-wall",
          "kind": "prop",
          "transform": {
            "x": 315,
            "y": 95,
            "width": 350,
            "height": 210
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "photo-wall-awake",
          "kind": "prop",
          "transform": {
            "x": 315,
            "y": 95,
            "width": 350,
            "height": 210
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.18
          },
          "layer": "actor"
        },
        {
          "id": "photo-rain-floor",
          "kind": "prop",
          "transform": {
            "x": 335,
            "y": 406,
            "width": 310,
            "height": 28
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff",
            "alpha": 0,
            "tint": "#7f8fa0",
            "glowAlpha": 0.12
          },
          "layer": "effect"
        },
        {
          "id": "photo-rain-fall",
          "kind": "prop",
          "transform": {
            "x": 330,
            "y": 290,
            "width": 320,
            "height": 118
          },
          "visual": {
            "type": "particleField",
            "color": "#ffffff",
            "alpha": 0,
            "tint": "#8da0b2"
          },
          "layer": "effect"
        },
        {
          "id": "studio-counter",
          "kind": "solid",
          "transform": {
            "x": 380,
            "y": 338,
            "width": 220,
            "height": 110
          },
          "visual": {
            "type": "studioCounter",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "old-camera",
          "kind": "prop",
          "transform": {
            "x": 455,
            "y": 278,
            "width": 86,
            "height": 60
          },
          "visual": {
            "type": "oldCamera",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "camera-cord",
          "kind": "prop",
          "transform": {
            "x": 492,
            "y": 300,
            "width": 12,
            "height": 126
          },
          "visual": {
            "type": "line",
            "color": "#ffffff",
            "alpha": 0.95,
            "tint": "#6b625d",
            "glowAlpha": 0
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "press-shutter",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "darkroom-door",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 238,
            "width": 120,
            "height": 210
          },
          "visual": {
            "type": "darkroomDoor",
            "color": "#ffffff",
            "alpha": 0.08,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-darkroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "press-shutter_done"
          }
        },
        {
          "id": "studio-film-edge",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 540
          },
          "visual": {
            "type": "filmEdges",
            "color": "#ffffff",
            "alpha": 0.2
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "press-shutter",
          "duration": 1.8,
          "doneFlag": "press-shutter_done",
          "startMessage": "The lens is already aimed at you. A frayed shutter cord hangs down from the camera to hand height.",
          "doneMessage": "White light snaps through the studio. Faces on the wall slowly lift toward you as rain begins to seep from the paper edges.",
          "tracks": [
            {
              "entityId": "old-camera",
              "delay": 0,
              "duration": 0.15,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "camera-cord",
              "delay": 0,
              "duration": 0.15,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.45
              }
            },
            {
              "entityId": "studio-shell",
              "delay": 0.08,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.95
              }
            },
            {
              "entityId": "studio-shell",
              "delay": 0.34,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0
              }
            },
            {
              "entityId": "photo-wall-awake",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "window-rain-overlay",
              "delay": 0.35,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9
              }
            },
            {
              "entityId": "photo-rain-fall",
              "delay": 0.55,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.7
              }
            },
            {
              "entityId": "photo-rain-floor",
              "delay": 0.7,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.95,
                "glowAlpha": 0.22
              }
            },
            {
              "entityId": "darkroom-door",
              "delay": 0.9,
              "duration": 0.75,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.45
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "You press the shutter.",
              "at": 0.05
            },
            {
              "type": "setFlag",
              "flag": "shutter_pressed",
              "at": 1.4
            },
            {
              "type": "message",
              "message": "A door has appeared on the right, leaking red light through its seam.",
              "at": 1.45
            }
          ]
        },
        {
          "id": "enter-darkroom",
          "duration": 1.2,
          "doneFlag": "enter-darkroom_done",
          "startMessage": "Red light leaks across the floor from the newly appeared door.",
          "doneMessage": "You step into the darkroom.",
          "tracks": [
            {
              "entityId": "darkroom-door",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "The seam opens just enough to swallow the room behind you.",
              "at": 0.5
            },
            {
              "type": "switchScene",
              "sceneId": "red-darkroom",
              "message": "Rows of wet photographs hang in the red dark.",
              "at": 0.95
            }
          ]
        }
      ]
    },
    {
      "id": "red-darkroom",
      "entities": [
        {
          "id": "__backdrop-red-darkroom",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#120709",
            "ground": "#2b1115",
            "horizon": 0.76
          },
          "layer": "background"
        },
        {
          "id": "__ground-red-darkroom",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#34161b",
            "highlight": "#6f2a31"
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
            "x": 96,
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
          "id": "darkroom-shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 70,
            "width": 960,
            "height": 378
          },
          "visual": {
            "type": "darkroomBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "red-flow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 406,
            "width": 960,
            "height": 42
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff",
            "alpha": 0.7,
            "tint": "#9e2330",
            "glowAlpha": 0.35
          },
          "layer": "effect"
        },
        {
          "id": "developer-trays",
          "kind": "prop",
          "transform": {
            "x": 110,
            "y": 360,
            "width": 190,
            "height": 56
          },
          "visual": {
            "type": "chemicalTrays",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "world"
        },
        {
          "id": "developing-rope",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 130,
            "width": 650,
            "height": 28
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far"
        },
        {
          "id": "hanging-strips",
          "kind": "prop",
          "transform": {
            "x": 130,
            "y": 150,
            "width": 620,
            "height": 170
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "paper-door",
          "kind": "prop",
          "transform": {
            "x": 690,
            "y": 168,
            "width": 150,
            "height": 230
          },
          "visual": {
            "type": "photoDoor",
            "color": "#ffffff",
            "alpha": 0.35,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-paper-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "develop-paper-door_done"
          }
        },
        {
          "id": "other-self",
          "kind": "prop",
          "transform": {
            "x": 718,
            "y": 195,
            "width": 94,
            "height": 170
          },
          "visual": {
            "type": "personCluster",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.12
          },
          "layer": "far"
        },
        {
          "id": "darkroom-film-edge",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 540
          },
          "visual": {
            "type": "filmEdges",
            "color": "#ffffff",
            "alpha": 0.18
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "develop-paper-door",
          "duration": 2,
          "doneFlag": "develop-paper-door_done",
          "startMessage": "At the far end hangs a blank sheet of photo paper.",
          "doneMessage": "An image develops into a door. Behind its paper skin, another you presses a hand against it.",
          "tracks": [
            {
              "entityId": "paper-door",
              "delay": 0.15,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.55,
                "glowAlpha": 0.25
              }
            },
            {
              "entityId": "red-flow",
              "delay": 0.3,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.85,
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "other-self",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "The red light pools like liquid around your shoes.",
              "at": 0.65
            },
            {
              "type": "setFlag",
              "flag": "paper_door_developed",
              "at": 1.6
            }
          ]
        },
        {
          "id": "touch-paper-door",
          "duration": 1.8,
          "doneFlag": "touch-paper-door_done",
          "startMessage": "The hand beyond the paper meets yours through the brightening grain.",
          "doneMessage": "White light washes out the darkroom, the photographs, and the rain.",
          "tracks": [
            {
              "entityId": "paper-door",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "other-self",
              "delay": 0.15,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.2,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "darkroom-shell",
              "delay": 0.45,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.08,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "hanging-strips",
              "delay": 0.55,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "red-flow",
              "delay": 0.55,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "developing-rope",
              "delay": 0.6,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "developer-trays",
              "delay": 0.65,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "darkroom-film-edge",
              "delay": 0.7,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "The white inside the paper surges outward.",
              "at": 0.5
            },
            {
              "type": "setFlag",
              "flag": "washed_by_white",
              "at": 1.5
            }
          ]
        }
      ]
    }
  ]
};
