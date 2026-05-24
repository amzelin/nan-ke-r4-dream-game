export const generatedR4Spec = {
  "id": "r4-quality-midnight-photo-studio-baseline",
  "title": "午夜旧照相馆",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "studio",
  "initialMessage": "你误入一间午夜旧照相馆。窗外无声落雨，墙上的黑白照片全都低着头。",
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
      "id": "studio",
      "entities": [
        {
          "id": "__backdrop-studio",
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
          "id": "__ground-studio",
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
          "id": "studio-interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "studioInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "silent-window",
          "kind": "prop",
          "transform": {
            "x": 900,
            "y": 78,
            "width": 250,
            "height": 210
          },
          "visual": {
            "type": "studioWindow",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 1,
            "density": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "photo-wall",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 70,
            "width": 620,
            "height": 200
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "driftY": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "counter",
          "kind": "solid",
          "transform": {
            "x": 80,
            "y": 332,
            "width": 360,
            "height": 88
          },
          "visual": {
            "type": "counterCabinet",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "old-camera",
          "kind": "prop",
          "transform": {
            "x": 222,
            "y": 258,
            "width": 92,
            "height": 70
          },
          "visual": {
            "type": "oldCamera",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "shutter-awakens",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "photo-runoff",
          "kind": "prop",
          "transform": {
            "x": 118,
            "y": 412,
            "width": 642,
            "height": 30
          },
          "visual": {
            "type": "photoRunoff",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "red-door",
          "kind": "prop",
          "transform": {
            "x": 1010,
            "y": 138,
            "width": 150,
            "height": 290
          },
          "visual": {
            "type": "redDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-darkroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "shutter-awakens_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "shutter-awakens",
          "duration": 2.8,
          "doneFlag": "shutter-awakens_done",
          "startMessage": "你按下老式相机的快门。",
          "doneMessage": "满墙照片同时抬头看向你，雨从相纸边缘淌到地板上，照相馆尽头亮起一扇暗红的门。",
          "tracks": [
            {
              "entityId": "old-camera",
              "delay": 0,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1
              }
            },
            {
              "entityId": "photo-wall",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "driftY": 1
              }
            },
            {
              "entityId": "photo-runoff",
              "delay": 0.9,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1
              }
            },
            {
              "entityId": "red-door",
              "delay": 1.45,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.9,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "shutter_pressed",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "那些照片像刚醒来的人，齐齐把脸转向你。",
              "at": 0.9
            },
            {
              "type": "setFlag",
              "flag": "red_door_shown",
              "at": 1.7
            }
          ]
        },
        {
          "id": "enter-darkroom",
          "duration": 1.5,
          "doneFlag": "enter-darkroom_done",
          "startMessage": "你走近红光里的门。",
          "doneMessage": "你进了暗房，空气里有潮湿药水的气味。",
          "tracks": [
            {
              "entityId": "red-door",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "alpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_darkroom",
              "at": 0.1
            },
            {
              "type": "message",
              "message": "门后的红光像从底片里漏出来。",
              "at": 0.5
            },
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "你穿过红光，来到暗房。",
              "at": 1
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
            "sky": "#12070a",
            "ground": "#1f2937",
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
            "color": "#22181b",
            "highlight": "#7f1d1d"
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
          "id": "darkroom-interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "darkroomInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "work-bench",
          "kind": "solid",
          "transform": {
            "x": 120,
            "y": 334,
            "width": 404,
            "height": 74
          },
          "visual": {
            "type": "workBench",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "developing-sheets",
          "kind": "prop",
          "transform": {
            "x": 168,
            "y": 78,
            "width": 710,
            "height": 210
          },
          "visual": {
            "type": "darkroomSheets",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "density": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "photo-door",
          "kind": "prop",
          "transform": {
            "x": 780,
            "y": 108,
            "width": 250,
            "height": 300
          },
          "visual": {
            "type": "photoDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop-image",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "enter-darkroom_done"
          }
        },
        {
          "id": "darkroom-red-haze",
          "kind": "prop",
          "transform": {
            "x": 720,
            "y": 80,
            "width": 360,
            "height": 340
          },
          "visual": {
            "type": "redHaze",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "develop-image",
          "duration": 2.6,
          "doneFlag": "develop-image_done",
          "startMessage": "你靠近那张最大的空白相纸。",
          "doneMessage": "空白终于显影，照片深处变成了一扇可以走近的门。",
          "tracks": [
            {
              "entityId": "developing-sheets",
              "delay": 0,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "density": 1
              }
            },
            {
              "entityId": "photo-door",
              "delay": 0.2,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.55
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "photo_develop_start",
              "at": 0
            },
            {
              "type": "message",
              "message": "灰影先浮上来，像有人在药水里慢慢站起。",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "photo_door_ready",
              "at": 2.1
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
