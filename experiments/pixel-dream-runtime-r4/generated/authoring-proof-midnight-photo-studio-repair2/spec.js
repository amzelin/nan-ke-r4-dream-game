export const generatedR4Spec = {
  "id": "authoring-proof-midnight-photo-studio-repair2",
  "title": "半夜旧照相馆",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "studio",
  "initialMessage": "半夜误入一家旧照相馆。没有店员，窗外是没有声音的雨。",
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
            "sky": "#0f1118",
            "ground": "#26242a",
            "horizon": 0.7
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
            "color": "#2a272d",
            "highlight": "#3b3740"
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
            "x": 0,
            "y": 48,
            "width": 960,
            "height": 400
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
            "x": 48,
            "y": 92,
            "width": 210,
            "height": 170
          },
          "visual": {
            "type": "rainWindow",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "far"
        },
        {
          "id": "photo-wall-main",
          "kind": "prop",
          "transform": {
            "x": 276,
            "y": 68,
            "width": 420,
            "height": 204
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "studio-counter-main",
          "kind": "prop",
          "transform": {
            "x": 248,
            "y": 336,
            "width": 352,
            "height": 88
          },
          "visual": {
            "type": "studioCounter",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "old-camera-main",
          "kind": "prop",
          "transform": {
            "x": 398,
            "y": 272,
            "width": 92,
            "height": 64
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
          "id": "camera-shutter-cord",
          "kind": "prop",
          "transform": {
            "x": 432,
            "y": 320,
            "width": 18,
            "height": 102
          },
          "visual": {
            "type": "line",
            "color": "#6a5f5a",
            "alpha": 0.95,
            "thickness": 4
          },
          "layer": "actor"
        },
        {
          "id": "camera-shutter-handle",
          "kind": "prop",
          "transform": {
            "x": 422,
            "y": 406,
            "width": 38,
            "height": 24
          },
          "visual": {
            "type": "rect",
            "color": "#8e847c",
            "alpha": 1,
            "radius": 6
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "press-camera",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "photo-rain-floor",
          "kind": "prop",
          "transform": {
            "x": 286,
            "y": 414,
            "width": 400,
            "height": 24
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "darkroom-door-main",
          "kind": "prop",
          "transform": {
            "x": 740,
            "y": 236,
            "width": 120,
            "height": 176
          },
          "visual": {
            "type": "darkroomDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "world",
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
          "duration": 2.8,
          "doneFlag": "press-camera_done",
          "startMessage": "柜台上的旧相机镜头正对着你。你拉下垂到柜台边的快门绳。",
          "doneMessage": "白光退去后，墙上的脸都抬了起来，地板开始积起从相纸里流出的雨。",
          "tracks": [
            {
              "entityId": "old-camera-main",
              "delay": 0,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.65
              }
            },
            {
              "entityId": "camera-shutter-cord",
              "delay": 0,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.55
              }
            },
            {
              "entityId": "photo-wall-main",
              "delay": 0.45,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.28,
                "openAmount": 1
              }
            },
            {
              "entityId": "photo-rain-floor",
              "delay": 1.1,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.85,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "darkroom-door-main",
              "delay": 1.5,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.5,
                "openAmount": 0.18
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "整个房间被白光猛地闪了一下。",
              "at": 0.3
            },
            {
              "type": "message",
              "message": "老照片里原本低着头的人，慢慢抬头看向你。",
              "at": 1.15
            },
            {
              "type": "message",
              "message": "照片边缘开始滴雨，雨水从相纸里流到地板上。",
              "at": 1.7
            }
          ]
        },
        {
          "id": "enter-darkroom",
          "duration": 0.9,
          "doneFlag": "enter-darkroom_done",
          "startMessage": "照相馆右侧出现了一扇暗房门，门缝里透出像液体一样的红光。",
          "doneMessage": "你走进暗房。",
          "tracks": [
            {
              "entityId": "darkroom-door-main",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7,
                "openAmount": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "红光贴着地面流进你的脚边。",
              "at": 0.65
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
            "sky": "#17090c",
            "ground": "#241417",
            "horizon": 0.74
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
            "color": "#211214",
            "highlight": "#3a2023"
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
          "id": "darkroom-backdrop-main",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 56,
            "width": 960,
            "height": 392
          },
          "visual": {
            "type": "darkroomBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "developing-rope-main",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 114,
            "width": 700,
            "height": 18
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff",
            "alpha": 0.95
          },
          "layer": "far"
        },
        {
          "id": "hanging-strips-main",
          "kind": "prop",
          "transform": {
            "x": 132,
            "y": 126,
            "width": 676,
            "height": 168
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "red-light-floor",
          "kind": "prop",
          "transform": {
            "x": 72,
            "y": 420,
            "width": 816,
            "height": 28
          },
          "visual": {
            "type": "waterSurface",
            "color": "#ffffff",
            "alpha": 0.7,
            "glowAlpha": 0.35
          },
          "layer": "effect"
        },
        {
          "id": "blank-photo-paper",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 172,
            "width": 124,
            "height": 178
          },
          "visual": {
            "type": "photoPaper",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "paper-hanging-tail",
          "kind": "prop",
          "transform": {
            "x": 704,
            "y": 350,
            "width": 116,
            "height": 82
          },
          "visual": {
            "type": "photoPaper",
            "color": "#d8d0c8",
            "alpha": 0.95,
            "glowAlpha": 0.08
          },
          "layer": "actor"
        },
        {
          "id": "paper-tail-tab",
          "kind": "prop",
          "transform": {
            "x": 704,
            "y": 382,
            "width": 116,
            "height": 50
          },
          "visual": {
            "type": "photoPaper",
            "color": "#ece4dc",
            "alpha": 0.78,
            "glowAlpha": 0.12
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop-paper-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "enter-darkroom_done"
          }
        },
        {
          "id": "paper-door-main",
          "kind": "prop",
          "transform": {
            "x": 690,
            "y": 160,
            "width": 146,
            "height": 204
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
            "timelineId": "touch-photo-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "develop-paper-door_done"
          }
        },
        {
          "id": "darkroom-film-edges",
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
            "alpha": 0.22
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "develop-paper-door",
          "duration": 2.6,
          "doneFlag": "develop-paper-door_done",
          "startMessage": "房间尽头挂着一张空白相纸。你碰到垂下来的纸尾时，它开始慢慢显影。",
          "doneMessage": "空白相纸显成了一扇门，纸门背后还有另一个你，把手贴在门的另一面。",
          "tracks": [
            {
              "entityId": "red-light-floor",
              "delay": 0.1,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9,
                "glowAlpha": 0.55
              }
            },
            {
              "entityId": "blank-photo-paper",
              "delay": 0.15,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.18,
                "glowAlpha": 0.25
              }
            },
            {
              "entityId": "paper-hanging-tail",
              "delay": 0.15,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.45
              }
            },
            {
              "entityId": "paper-door-main",
              "delay": 0.65,
              "duration": 1.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.62,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "红光像水一样在地上流，纸里的门越来越清楚。",
              "at": 1.1
            },
            {
              "type": "message",
              "message": "门里那个你，正隔着纸把手贴向你。",
              "at": 1.95
            }
          ]
        },
        {
          "id": "touch-photo-door",
          "duration": 1.5,
          "doneFlag": "touch-photo-door_done",
          "startMessage": "你伸手触碰这扇照片门。",
          "doneMessage": "白光把暗房、照片和雨一起冲掉。",
          "tracks": [
            {
              "entityId": "paper-door-main",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "hanging-strips-main",
              "delay": 0.35,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.18
              }
            },
            {
              "entityId": "red-light-floor",
              "delay": 0.35,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "darkroom-film-edges",
              "delay": 0.45,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "门里的白光忽然涌了出来。",
              "at": 0.45
            },
            {
              "type": "switchScene",
              "sceneId": "whiteout",
              "message": "暗房、照片和雨一起被白光冲掉。",
              "at": 1.15
            }
          ]
        }
      ]
    },
    {
      "id": "whiteout",
      "entities": [
        {
          "id": "__backdrop-whiteout",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#f7f7f2",
            "ground": "#ecebe6",
            "horizon": 0.78
          },
          "layer": "background"
        },
        {
          "id": "__ground-whiteout",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#ecebe6",
            "highlight": "#ffffff"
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
          "id": "whiteout-backdrop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 448
          },
          "visual": {
            "type": "sceneBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "whiteout-motes",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 448
          },
          "visual": {
            "type": "moteField",
            "color": "#ffffff",
            "alpha": 0.28
          },
          "layer": "effect"
        },
        {
          "id": "whiteout-trace",
          "kind": "prop",
          "transform": {
            "x": 650,
            "y": 238,
            "width": 122,
            "height": 154
          },
          "visual": {
            "type": "framedOpening",
            "color": "#ffffff",
            "alpha": 0.22
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "whiteout-settle",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "touch-photo-door_done"
          }
        },
        {
          "id": "washing-film-edges",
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
            "alpha": 0.12
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "whiteout-settle",
          "duration": 1.8,
          "doneFlag": "whiteout-settle_done",
          "startMessage": "白光里还留着一圈很淡的门框痕迹。你走近它。",
          "doneMessage": "门框痕迹也褪掉了，只剩下被冲洗过一样安静的白。",
          "tracks": [
            {
              "entityId": "whiteout-trace",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "whiteout-motes",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.42
              }
            },
            {
              "entityId": "washing-film-edges",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.02
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "连最后一点门的轮廓，也像底片一样被洗淡了。",
              "at": 0.95
            }
          ]
        }
      ]
    }
  ]
};

export default generatedR4Spec;
