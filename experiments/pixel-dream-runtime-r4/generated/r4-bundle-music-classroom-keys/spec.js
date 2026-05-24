export const generatedR4Spec = {
  "id": "r4-bundle-music-classroom-keys",
  "title": "Music Classroom Keys",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "music-classroom",
  "initialMessage": "You are alone in an old elementary school music classroom at night. Dust hangs over an upright piano. Beyond the tall windows, the playground is almost invisible.",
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
      "id": "music-classroom",
      "entities": [
        {
          "id": "__backdrop-music-classroom",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#08111f",
            "ground": "#1f2937",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-music-classroom",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#2a3342",
            "highlight": "#94a3b8"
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
          "id": "classroom-rear-wall",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "classroomInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "blackboard",
          "kind": "solid",
          "transform": {
            "x": 716,
            "y": 100,
            "width": 336,
            "height": 150
          },
          "visual": {
            "type": "chalkboardMusic",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "stacked-chairs",
          "kind": "solid",
          "transform": {
            "x": 610,
            "y": 280,
            "width": 118,
            "height": 146
          },
          "visual": {
            "type": "stackedChairs",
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
          "id": "windows",
          "kind": "solid",
          "transform": {
            "x": 924,
            "y": 68,
            "width": 278,
            "height": 232
          },
          "visual": {
            "type": "tallWindows",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "playground-stage-up",
          "kind": "solid",
          "transform": {
            "x": 948,
            "y": 302,
            "width": 226,
            "height": 116
          },
          "visual": {
            "type": "playgroundStage",
            "color": "#ffffff",
            "alpha": 0.92,
            "glowAlpha": 0.1
          },
          "layer": "far",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "piano",
          "kind": "solid",
          "transform": {
            "x": 286,
            "y": 284,
            "width": 246,
            "height": 152
          },
          "visual": {
            "type": "uprightPiano",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "piano-listen-zone",
          "kind": "solid",
          "transform": {
            "x": 232,
            "y": 264,
            "width": 356,
            "height": 188
          },
          "visual": {
            "type": "invisibleTrigger",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "piano-begins",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "piano-touch-zone",
          "kind": "solid",
          "transform": {
            "x": 362,
            "y": 300,
            "width": 134,
            "height": 74
          },
          "visual": {
            "type": "invisibleTrigger",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "keys-stretch",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "piano-begins_done"
          }
        },
        {
          "id": "key-1",
          "kind": "solid",
          "transform": {
            "x": 374,
            "y": 352,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "key-2",
          "kind": "solid",
          "transform": {
            "x": 400,
            "y": 350,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "key-3",
          "kind": "solid",
          "transform": {
            "x": 426,
            "y": 348,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "key-4",
          "kind": "solid",
          "transform": {
            "x": 452,
            "y": 346,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "key-5",
          "kind": "solid",
          "transform": {
            "x": 478,
            "y": 344,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "key-6",
          "kind": "solid",
          "transform": {
            "x": 504,
            "y": 342,
            "width": 26,
            "height": 10
          },
          "visual": {
            "type": "pianoKeyStep",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "top-step-trigger",
          "kind": "solid",
          "transform": {
            "x": 792,
            "y": 126,
            "width": 92,
            "height": 74
          },
          "visual": {
            "type": "invisibleTrigger",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "through-the-window-view",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "keys-stretch_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "piano-begins",
          "duration": 2.2,
          "doneFlag": "piano-begins_done",
          "startMessage": "The piano begins to play by itself, one key at a time.",
          "doneMessage": "The room listens with you.",
          "tracks": [
            {
              "entityId": "piano",
              "delay": 0,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.28
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "piano_awake",
              "at": 0
            },
            {
              "type": "message",
              "message": "Single notes tap outward into the dark.",
              "at": 1.1
            }
          ]
        },
        {
          "id": "keys-stretch",
          "duration": 2.6,
          "doneFlag": "keys-stretch_done",
          "startMessage": "When you touch the piano, the white keys begin stretching forward.",
          "doneMessage": "The keys have become a narrow staircase.",
          "tracks": [
            {
              "entityId": "key-1",
              "delay": 0,
              "duration": 0.9,
              "ease": "outCubic",
              "to": {
                "x": 468,
                "y": 332,
                "width": 54,
                "height": 16,
                "rotation": 0
              }
            },
            {
              "entityId": "key-2",
              "delay": 0.12,
              "duration": 0.92,
              "ease": "outCubic",
              "to": {
                "x": 534,
                "y": 302,
                "width": 54,
                "height": 16,
                "rotation": 0
              }
            },
            {
              "entityId": "blackboard",
              "delay": 0.15,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.24
              }
            },
            {
              "entityId": "key-3",
              "delay": 0.24,
              "duration": 0.94,
              "ease": "outCubic",
              "to": {
                "x": 600,
                "y": 272,
                "width": 54,
                "height": 16,
                "rotation": 0
              }
            },
            {
              "entityId": "playground-stage-up",
              "delay": 0.3,
              "duration": 1.6,
              "ease": "inOutSine",
              "to": {
                "x": 948,
                "y": 220,
                "width": 226,
                "height": 158,
                "rotation": 0
              }
            },
            {
              "entityId": "key-4",
              "delay": 0.36,
              "duration": 0.96,
              "ease": "outCubic",
              "to": {
                "x": 666,
                "y": 242,
                "width": 54,
                "height": 16,
                "rotation": 0
              }
            },
            {
              "entityId": "playground-stage-up",
              "delay": 0.4,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "key-5",
              "delay": 0.48,
              "duration": 0.98,
              "ease": "outCubic",
              "to": {
                "x": 732,
                "y": 212,
                "width": 54,
                "height": 16,
                "rotation": 0
              }
            },
            {
              "entityId": "key-6",
              "delay": 0.6,
              "duration": 1,
              "ease": "outCubic",
              "to": {
                "x": 798,
                "y": 182,
                "width": 58,
                "height": 16,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "key_stair_started",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "chalk_notes_started",
              "at": 0.15
            },
            {
              "type": "setFlag",
              "flag": "playground_rising",
              "at": 0.3
            },
            {
              "type": "enableBody",
              "entityId": "key-1",
              "at": 0.92
            },
            {
              "type": "enableBody",
              "entityId": "key-2",
              "at": 1.08
            },
            {
              "type": "message",
              "message": "Chalk notes crawl into staff lines and point toward the windows.",
              "at": 1.2
            },
            {
              "type": "enableBody",
              "entityId": "key-3",
              "at": 1.24
            },
            {
              "type": "enableBody",
              "entityId": "key-4",
              "at": 1.4
            },
            {
              "type": "enableBody",
              "entityId": "key-5",
              "at": 1.56
            },
            {
              "type": "enableBody",
              "entityId": "key-6",
              "at": 1.72
            },
            {
              "type": "setFlag",
              "flag": "top_key_ready",
              "at": 1.8
            }
          ]
        },
        {
          "id": "through-the-window-view",
          "duration": 1.3,
          "doneFlag": "through-the-window-view_done",
          "startMessage": "As you climb, the playground rises like a quiet theater stage. The classroom floor stays behind you.",
          "doneMessage": "You are no longer in the same place.",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "leaving_classroom",
              "at": 0
            },
            {
              "type": "message",
              "message": "The room falls still behind the last white key.",
              "at": 0.6
            },
            {
              "type": "switchScene",
              "sceneId": "playground-stage",
              "message": "You step out onto the lifted playground-stage.",
              "at": 1
            }
          ]
        }
      ]
    },
    {
      "id": "playground-stage",
      "entities": [
        {
          "id": "__backdrop-playground-stage",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#060b14",
            "ground": "#141b26",
            "horizon": 0.68
          },
          "layer": "background"
        },
        {
          "id": "__ground-playground-stage",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#141b26",
            "highlight": "#7c8ca3"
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
            "x": 236,
            "y": 320,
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
          "id": "night-sky",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "outsideNight",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "quiet-stage-platform",
          "kind": "solid",
          "transform": {
            "x": 140,
            "y": 356,
            "width": 760,
            "height": 26
          },
          "visual": {
            "type": "quietStagePlatform",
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
          "id": "school-exterior",
          "kind": "solid",
          "transform": {
            "x": 780,
            "y": 88,
            "width": 360,
            "height": 250
          },
          "visual": {
            "type": "schoolExterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "body": {
            "type": "solid",
            "enabled": false
          }
        }
      ],
      "timelines": []
    }
  ]
};
export default generatedR4Spec;
