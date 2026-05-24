export const generatedR4Spec = {
  "id": "r4-bundle-midnight-photo-studio",
  "title": "午夜旧照相馆",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "midnight-studio",
  "initialMessage": "你误入一间午夜旧照相馆。窗外无声落雨，墙上的黑白照片都低着头。柜台上一台老式相机像在等你。",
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
      "id": "midnight-studio",
      "entities": [
        {
          "id": "__backdrop-midnight-studio",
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
          "id": "__ground-midnight-studio",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#1f2937",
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
          "id": "studio-window",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 78,
            "width": 220,
            "height": 170
          },
          "visual": {
            "type": "silentRainWindow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "photo-wall",
          "kind": "prop",
          "transform": {
            "x": 370,
            "y": 68,
            "width": 500,
            "height": 190
          },
          "visual": {
            "type": "bowedPhotoWall",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world"
        },
        {
          "id": "counter",
          "kind": "solid",
          "transform": {
            "x": 140,
            "y": 332,
            "width": 420,
            "height": 86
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
          "id": "camera",
          "kind": "prop",
          "transform": {
            "x": 320,
            "y": 268,
            "width": 96,
            "height": 64
          },
          "visual": {
            "type": "counterCamera",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "actor"
        },
        {
          "id": "camera-trigger",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 242,
            "width": 136,
            "height": 108
          },
          "visual": {
            "type": "triggerGlyph",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "press-the-camera",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "rain-spill",
          "kind": "prop",
          "transform": {
            "x": 350,
            "y": 258,
            "width": 540,
            "height": 190
          },
          "visual": {
            "type": "rainSpill",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0
          },
          "layer": "effect"
        },
        {
          "id": "red-door",
          "kind": "prop",
          "transform": {
            "x": 1000,
            "y": 232,
            "width": 118,
            "height": 216
          },
          "visual": {
            "type": "redLightDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "foreground"
        },
        {
          "id": "red-door-trigger",
          "kind": "prop",
          "transform": {
            "x": 990,
            "y": 220,
            "width": 138,
            "height": 228
          },
          "visual": {
            "type": "triggerGlyph",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-the-red-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "press-the-camera_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "press-the-camera",
          "duration": 2.2,
          "doneFlag": "press-the-camera_done",
          "startMessage": "你按下快门。没有闪光，只有一声像从湿纸里传出的轻响。",
          "doneMessage": "满墙照片同时抬头看向你。雨从相纸边缘流下，在地板上汇开，一扇通往暗房的红光门亮了起来。",
          "tracks": [
            {
              "entityId": "camera",
              "delay": 0,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0
              }
            },
            {
              "entityId": "photo-wall",
              "delay": 0.18,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.22
              }
            },
            {
              "entityId": "rain-spill",
              "delay": 0.45,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0
              }
            },
            {
              "entityId": "red-door",
              "delay": 1.05,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.75,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "camera_pressed",
              "at": 0
            },
            {
              "type": "message",
              "message": "那些原本低着头的黑白照片，一齐把脸转向了你。",
              "at": 0.82
            },
            {
              "type": "message",
              "message": "照片里的雨正沿着纸边滴到地上。",
              "at": 1.18
            }
          ]
        },
        {
          "id": "enter-the-red-door",
          "duration": 0.8,
          "doneFlag": "enter-the-red-door_done",
          "startMessage": "你走近红光门，像靠近一间还在呼吸的暗房。",
          "doneMessage": "你进入暗房。",
          "tracks": [
            {
              "entityId": "red-door",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_darkroom",
              "at": 0
            },
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "红光吞没了照相馆的墙面。",
              "at": 0.55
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
            "sky": "#10060b",
            "ground": "#201016",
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
            "color": "#201016",
            "highlight": "#6b7280"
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
          "id": "darkroom-glow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "darkroomGlow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "sink-counter",
          "kind": "solid",
          "transform": {
            "x": 160,
            "y": 344,
            "width": 340,
            "height": 74
          },
          "visual": {
            "type": "sinkCounter",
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
          "id": "develop-tray",
          "kind": "prop",
          "transform": {
            "x": 226,
            "y": 304,
            "width": 144,
            "height": 32
          },
          "visual": {
            "type": "developTray",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor"
        },
        {
          "id": "paper-door",
          "kind": "prop",
          "transform": {
            "x": 724,
            "y": 104,
            "width": 132,
            "height": 176
          },
          "visual": {
            "type": "blankPaperDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world"
        },
        {
          "id": "paper-door-trigger",
          "kind": "prop",
          "transform": {
            "x": 666,
            "y": 88,
            "width": 248,
            "height": 300
          },
          "visual": {
            "type": "triggerGlyph",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop-the-paper",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "enter-the-red-door_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "develop-the-paper",
          "duration": 2.6,
          "doneFlag": "develop-the-paper_done",
          "startMessage": "空白相纸在红光里慢慢显影。",
          "doneMessage": "最后，那张照片变成了一扇门，静静立在你面前。",
          "tracks": [
            {
              "entityId": "paper-door",
              "delay": 0.15,
              "duration": 2.15,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.48,
                "openAmount": 1
              }
            },
            {
              "entityId": "paper-door",
              "delay": 1.05,
              "duration": 1.2,
              "ease": "outCubic",
              "to": {
                "x": 678,
                "y": 92,
                "width": 220,
                "height": 320,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "paper_developing",
              "at": 0
            },
            {
              "type": "message",
              "message": "先出现的是模糊的灰影，像有人从水里站起。",
              "at": 0.72
            },
            {
              "type": "message",
              "message": "显影完成后，相纸不再像纸，更像一扇可以走近的门。",
              "at": 2.15
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
