export const generatedR4Spec = {
  "id": "r4-bundle-midnight-photo-studio-jsonparse-test",
  "title": "午夜旧照相馆",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "lobby",
  "initialMessage": "午夜才开门的旧照相馆里，镜头正对着你，整面旧照片墙却都低着头。",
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
      "id": "lobby",
      "entities": [
        {
          "id": "__backdrop-lobby",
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
          "id": "__ground-lobby",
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
          "id": "lobby-flash",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "roomFlash",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "parallax": 0
        },
        {
          "id": "lobby-photo-wall",
          "kind": "prop",
          "transform": {
            "x": 780,
            "y": 78,
            "width": 390,
            "height": 270
          },
          "visual": {
            "type": "oldPhotoWall",
            "color": "#ffffff",
            "alpha": 1,
            "headLift": 0,
            "rainAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "lobby-counter",
          "kind": "solid",
          "transform": {
            "x": 420,
            "y": 338,
            "width": 270,
            "height": 110
          },
          "visual": {
            "type": "counterDesk",
            "color": "#ffffff",
            "alpha": 1,
            "passageGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "lobby-counter-gate",
          "kind": "prop",
          "transform": {
            "x": 626,
            "y": 350,
            "width": 54,
            "height": 98
          },
          "visual": {
            "type": "counterGate",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-darkroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "camera-flash_done"
          }
        },
        {
          "id": "lobby-darkroom-door",
          "kind": "prop",
          "transform": {
            "x": 492,
            "y": 188,
            "width": 136,
            "height": 150
          },
          "visual": {
            "type": "darkroomDoor",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "lobby-camera",
          "kind": "prop",
          "transform": {
            "x": 170,
            "y": 298,
            "width": 116,
            "height": 150
          },
          "visual": {
            "type": "cameraRig",
            "color": "#ffffff",
            "alpha": 1,
            "flashReady": 1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "camera-flash",
            "repeatMessage": "The dream has already answered here."
          }
        }
      ],
      "timelines": [
        {
          "id": "camera-flash",
          "duration": 2.2,
          "doneFlag": "camera-flash_done",
          "startMessage": "你按下快门。",
          "doneMessage": "强光退去后，照片墙里的人慢慢抬起了头，柜台后浮出一扇门。",
          "tracks": [
            {
              "entityId": "lobby-flash",
              "delay": 0,
              "duration": 0.12,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "lobby-flash",
              "delay": 0.16,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "lobby-photo-wall",
              "delay": 0.18,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "headLift": 1,
                "rainAmount": 1
              }
            },
            {
              "entityId": "lobby-counter",
              "delay": 0.45,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "passageGlow": 1
              }
            },
            {
              "entityId": "lobby-counter-gate",
              "delay": 0.55,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAmount": 1
              }
            },
            {
              "entityId": "lobby-darkroom-door",
              "delay": 0.8,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.28
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "camera_flash_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "旧照片的边缘开始滴下雨水。",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "lobby_revealed",
              "at": 2
            }
          ]
        },
        {
          "id": "enter-darkroom",
          "duration": 1,
          "doneFlag": "enter-darkroom_done",
          "startMessage": "你拨开柜台侧边的小门，朝柜台后的暗房门走去。",
          "doneMessage": "暗房里只有很低的红灯。",
          "tracks": [
            {
              "entityId": "lobby-counter-gate",
              "delay": 0,
              "duration": 0.32,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAmount": 0.4
              }
            },
            {
              "entityId": "lobby-counter",
              "delay": 0,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "passageGlow": 1
              }
            },
            {
              "entityId": "lobby-darkroom-door",
              "delay": 0.18,
              "duration": 0.36,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "门后是一间潮湿发冷的暗房。",
              "at": 0.6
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
            "sky": "#16070b",
            "ground": "#24161b",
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
            "color": "#24161b",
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
            "x": 140,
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
            "x": 70,
            "y": 58,
            "width": 1140,
            "height": 350
          },
          "visual": {
            "type": "darkroomShell",
            "color": "#ffffff",
            "alpha": 1,
            "emptyAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "darkroom-safelight",
          "kind": "prop",
          "transform": {
            "x": 975,
            "y": 84,
            "width": 78,
            "height": 78
          },
          "visual": {
            "type": "safelight",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "darkroom-line",
          "kind": "prop",
          "transform": {
            "x": 248,
            "y": 118,
            "width": 520,
            "height": 26
          },
          "visual": {
            "type": "dryingLine",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "darkroom-rope",
          "kind": "prop",
          "transform": {
            "x": 706,
            "y": 122,
            "width": 28,
            "height": 220
          },
          "visual": {
            "type": "pullRope",
            "color": "#ffffff",
            "alpha": 1,
            "pullAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop-paper",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "enter-darkroom_done"
          }
        },
        {
          "id": "darkroom-paper-door",
          "kind": "prop",
          "transform": {
            "x": 382,
            "y": 148,
            "width": 188,
            "height": 246
          },
          "visual": {
            "type": "photoPaperDoor",
            "color": "#ffffff",
            "alpha": 1,
            "developAmount": 0,
            "silhouetteAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-paper-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "develop-paper_done"
          }
        },
        {
          "id": "darkroom-wash",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "whiteWash",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect",
          "parallax": 0
        }
      ],
      "timelines": [
        {
          "id": "develop-paper",
          "duration": 2.5,
          "doneFlag": "develop-paper_done",
          "startMessage": "你拉动显影绳。",
          "doneMessage": "空白相纸里显出一扇门，门中站着你的剪影。",
          "tracks": [
            {
              "entityId": "darkroom-rope",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "pullAmount": 1
              }
            },
            {
              "entityId": "darkroom-paper-door",
              "delay": 0.25,
              "duration": 1.9,
              "ease": "inOutSine",
              "visualTo": {
                "developAmount": 1,
                "silhouetteAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "paper_develop_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "像水里的影子一样，门先出现，随后才是你。",
              "at": 1.6
            },
            {
              "type": "setFlag",
              "flag": "paper_ready",
              "at": 2.3
            }
          ]
        },
        {
          "id": "touch-paper-door",
          "duration": 2.4,
          "doneFlag": "touch-paper-door_done",
          "startMessage": "你伸手碰那张显影完成的门。",
          "doneMessage": "白光退尽后，暗房像被冲洗过一样空了。",
          "tracks": [
            {
              "entityId": "darkroom-wash",
              "delay": 0.15,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "darkroom-shell",
              "delay": 0.45,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "emptyAmount": 1
              }
            },
            {
              "entityId": "darkroom-paper-door",
              "delay": 0.55,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "darkroom-safelight",
              "delay": 0.6,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.2
              }
            },
            {
              "entityId": "darkroom-rope",
              "delay": 0.65,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "darkroom-line",
              "delay": 0.7,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "wash_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "房间里的器物一件件失去影像。",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "room_emptied",
              "at": 2.1
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
