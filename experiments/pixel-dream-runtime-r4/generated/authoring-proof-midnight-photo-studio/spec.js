export const generatedR4Spec = {
  "id": "authoring-proof-midnight-photo-studio",
  "title": "Midnight Photo Studio",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "studio-front",
  "initialMessage": "Past midnight, you drift into an old photo studio with no clerk, only silent rain beyond the window.",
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
      "id": "studio-front",
      "entities": [
        {
          "id": "__backdrop-studio-front",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#101116",
            "ground": "#2a2624",
            "horizon": 0.71
          },
          "layer": "background"
        },
        {
          "id": "__ground-studio-front",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#342d29",
            "highlight": "#4a413b"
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
          "id": "studio-room",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 60,
            "width": 1180,
            "height": 360
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff"
          },
          "layer": "background"
        },
        {
          "id": "silent-rain-window",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 95,
            "width": 250,
            "height": 170
          },
          "visual": {
            "type": "rainWindow",
            "color": "#ffffff"
          },
          "layer": "far"
        },
        {
          "id": "photo-wall",
          "kind": "prop",
          "transform": {
            "x": 360,
            "y": 75,
            "width": 520,
            "height": 220
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "counter",
          "kind": "solid",
          "transform": {
            "x": 760,
            "y": 330,
            "width": 280,
            "height": 118
          },
          "visual": {
            "type": "studioCounter",
            "color": "#ffffff"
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
            "x": 840,
            "y": 275,
            "width": 110,
            "height": 70
          },
          "visual": {
            "type": "oldCamera",
            "color": "#ffffff"
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "press-camera",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "camera-flash",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "rect",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "photo-rain-drip",
          "kind": "prop",
          "transform": {
            "x": 390,
            "y": 285,
            "width": 500,
            "height": 150
          },
          "visual": {
            "type": "particleField",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "floor-rain",
          "kind": "prop",
          "transform": {
            "x": 360,
            "y": 420,
            "width": 560,
            "height": 28
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "darkroom-door",
          "kind": "solid",
          "transform": {
            "x": 1080,
            "y": 250,
            "width": 92,
            "height": 198
          },
          "visual": {
            "type": "darkroomDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-darkroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "press-camera_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "press-camera",
          "duration": 2.4,
          "doneFlag": "press-camera_done",
          "startMessage": "The old camera is already aimed at you.",
          "doneMessage": "After the white flash, every face on the wall has lifted toward you.",
          "tracks": [
            {
              "entityId": "camera-flash",
              "delay": 0,
              "duration": 0.12,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "camera-flash",
              "delay": 0.14,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "photo-wall",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "photo-rain-drip",
              "delay": 0.9,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "floor-rain",
              "delay": 1.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "darkroom-door",
              "delay": 1.3,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.45,
                "openAmount": 0.2
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Rain begins to drip from the photo edges, and a darkroom door appears on the right, leaking red light.",
              "at": 1.8
            },
            {
              "type": "enableBody",
              "entityId": "darkroom-door",
              "at": 2.05
            }
          ]
        },
        {
          "id": "enter-darkroom",
          "duration": 1.2,
          "doneFlag": "enter-darkroom_done",
          "startMessage": "Red light seeps through the narrow seam.",
          "doneMessage": "You step into the darkroom.",
          "tracks": [
            {
              "entityId": "darkroom-door",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "Inside, rows of wet photographs hang in red light that seems to flow across the floor.",
              "at": 0.8
            }
          ]
        }
      ]
    },
    {
      "id": "darkroom",
      "entities": [
        {
          "id": "__backdrop-darkroom",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#1a090d",
            "ground": "#2f1118",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-darkroom",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#2b1116",
            "highlight": "#651f2f"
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
            "x": 110,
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
          "id": "darkroom-space",
          "kind": "prop",
          "transform": {
            "x": 20,
            "y": 50,
            "width": 1220,
            "height": 370
          },
          "visual": {
            "type": "darkroomBackdrop",
            "color": "#ffffff"
          },
          "layer": "background"
        },
        {
          "id": "red-flow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 414,
            "width": 1280,
            "height": 34
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff"
          },
          "layer": "effect"
        },
        {
          "id": "rope-near",
          "kind": "prop",
          "transform": {
            "x": 110,
            "y": 120,
            "width": 360,
            "height": 12
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff"
          },
          "layer": "far"
        },
        {
          "id": "rope-mid",
          "kind": "prop",
          "transform": {
            "x": 350,
            "y": 150,
            "width": 390,
            "height": 12
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff"
          },
          "layer": "far"
        },
        {
          "id": "rope-far",
          "kind": "prop",
          "transform": {
            "x": 640,
            "y": 110,
            "width": 410,
            "height": 12
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff"
          },
          "layer": "far"
        },
        {
          "id": "strip-near",
          "kind": "prop",
          "transform": {
            "x": 150,
            "y": 128,
            "width": 230,
            "height": 150
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff"
          },
          "layer": "world"
        },
        {
          "id": "strip-mid",
          "kind": "prop",
          "transform": {
            "x": 420,
            "y": 158,
            "width": 220,
            "height": 145
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff"
          },
          "layer": "world"
        },
        {
          "id": "strip-far",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 118,
            "width": 220,
            "height": 160
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff"
          },
          "layer": "world"
        },
        {
          "id": "blank-paper",
          "kind": "prop",
          "transform": {
            "x": 1000,
            "y": 185,
            "width": 110,
            "height": 170
          },
          "visual": {
            "type": "photoPaper",
            "color": "#ffffff",
            "openAmount": 0
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop-paper-door",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "paper-door",
          "kind": "prop",
          "transform": {
            "x": 980,
            "y": 160,
            "width": 150,
            "height": 230
          },
          "visual": {
            "type": "photoDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-paper-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "develop-paper-door_done"
          }
        },
        {
          "id": "paper-self",
          "kind": "prop",
          "transform": {
            "x": 1010,
            "y": 185,
            "width": 90,
            "height": 165
          },
          "visual": {
            "type": "personCluster",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "film-border",
          "kind": "prop",
          "transform": {
            "x": 930,
            "y": 135,
            "width": 250,
            "height": 280
          },
          "visual": {
            "type": "filmEdges",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "foreground"
        },
        {
          "id": "white-wash",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "rect",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "ui"
        }
      ],
      "timelines": [
        {
          "id": "develop-paper-door",
          "duration": 2.6,
          "doneFlag": "develop-paper-door_done",
          "startMessage": "At the far end hangs a blank sheet of photo paper.",
          "doneMessage": "The blank sheet develops into a door, and another you waits behind it with a hand pressed to the paper.",
          "tracks": [
            {
              "entityId": "blank-paper",
              "delay": 0.2,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.35,
                "openAmount": 1
              }
            },
            {
              "entityId": "paper-door",
              "delay": 0.7,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.35,
                "openAmount": 1
              }
            },
            {
              "entityId": "film-border",
              "delay": 1.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "paper-self",
              "delay": 1.2,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "A second you appears inside the paper door, palm to palm with the thin white surface.",
              "at": 1.8
            }
          ]
        },
        {
          "id": "touch-paper-door",
          "duration": 2.2,
          "doneFlag": "touch-paper-door_done",
          "startMessage": "The paper door answers your approach with a deeper white.",
          "doneMessage": "White light washes out the darkroom, the photographs, and the rain.",
          "tracks": [
            {
              "entityId": "paper-door",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "white-wash",
              "delay": 0.3,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "strip-near",
              "delay": 0.7,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "strip-mid",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "red-flow",
              "delay": 0.8,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "strip-far",
              "delay": 0.9,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "paper-self",
              "delay": 0.9,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "darkroom-space",
              "delay": 1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Everything is swept away together: darkroom, photographs, silent rain.",
              "at": 1.7
            }
          ]
        }
      ]
    }
  ]
};
