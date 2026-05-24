export const generatedR4Spec = {
  "id": "authoring-proof-midnight-photo-studio-repair1",
  "title": "午夜旧照相馆",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "studio",
  "initialMessage": "半夜误入一间旧照相馆。没有店员，窗外的雨无声地下着。",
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
            "sky": "#0f1016",
            "ground": "#2a2525",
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
            "color": "#362c2b",
            "highlight": "#4a3c3a"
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
          "id": "studio_room",
          "kind": "prop",
          "transform": {
            "x": 20,
            "y": 70,
            "width": 920,
            "height": 340
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff"
          },
          "layer": "background"
        },
        {
          "id": "silent_rain_window",
          "kind": "prop",
          "transform": {
            "x": 90,
            "y": 90,
            "width": 220,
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
          "id": "photo_wall_main",
          "kind": "prop",
          "transform": {
            "x": 360,
            "y": 78,
            "width": 450,
            "height": 210
          },
          "visual": {
            "type": "photoWall",
            "color": "#ffffff",
            "alpha": 0.92,
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "photo_wall_rain",
          "kind": "prop",
          "transform": {
            "x": 390,
            "y": 250,
            "width": 390,
            "height": 160
          },
          "visual": {
            "type": "rainField",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "studio_counter",
          "kind": "solid",
          "transform": {
            "x": 180,
            "y": 320,
            "width": 300,
            "height": 70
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
          "id": "old_camera",
          "kind": "prop",
          "transform": {
            "x": 285,
            "y": 252,
            "width": 92,
            "height": 68
          },
          "visual": {
            "type": "oldCamera",
            "color": "#ffffff",
            "glowAlpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "camera_shutter_cord",
          "kind": "prop",
          "transform": {
            "x": 326,
            "y": 286,
            "width": 12,
            "height": 128
          },
          "visual": {
            "type": "shutterCord",
            "color": "#ffffff",
            "alpha": 0.96
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "press_camera_shutter",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "flash_white",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 540
          },
          "visual": {
            "type": "rect",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "ui"
        },
        {
          "id": "darkroom_door",
          "kind": "prop",
          "transform": {
            "x": 780,
            "y": 248,
            "width": 94,
            "height": 160
          },
          "visual": {
            "type": "darkroomDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter_darkroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "press_camera_shutter_done"
          }
        },
        {
          "id": "darkroom_light_spill",
          "kind": "prop",
          "transform": {
            "x": 752,
            "y": 360,
            "width": 148,
            "height": 48
          },
          "visual": {
            "type": "lightSpill",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "effect"
        }
      ],
      "timelines": [
        {
          "id": "press_camera_shutter",
          "duration": 1.8,
          "doneFlag": "press_camera_shutter_done",
          "startMessage": "镜头正对着你，垂下来的快门线像在等你轻轻一拉。",
          "doneMessage": "白光退去后，墙上的人全都慢慢抬起头看向你。",
          "tracks": [
            {
              "entityId": "old_camera",
              "delay": 0,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "camera_shutter_cord",
              "delay": 0,
              "duration": 0.12,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.7
              }
            },
            {
              "entityId": "flash_white",
              "delay": 0.1,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "flash_white",
              "delay": 0.32,
              "duration": 0.42,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "photo_wall_main",
              "delay": 0.45,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "photo_wall_rain",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72
              }
            },
            {
              "entityId": "darkroom_door",
              "delay": 1,
              "duration": 0.7,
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
              "message": "照片边缘开始往地板滴雨，像有水正从相纸里流出来。",
              "at": 1.15
            },
            {
              "type": "setFlag",
              "flag": "darkroom_revealed",
              "at": 1.4
            }
          ]
        },
        {
          "id": "enter_darkroom",
          "duration": 0.8,
          "doneFlag": "enter_darkroom_done",
          "startMessage": "右侧不知何时出现了一扇暗房门，门缝里透出红光。",
          "doneMessage": "你走进暗房，红光像水一样在地上流。",
          "tracks": [
            {
              "entityId": "darkroom_light_spill",
              "delay": 0,
              "duration": 0.24,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.82,
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "darkroom_door",
              "delay": 0.08,
              "duration": 0.26,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.85
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "darkroom",
              "message": "暗房里挂着一排排正在显影的相纸。",
              "at": 0.45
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
            "sky": "#170b0e",
            "ground": "#29191d",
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
            "color": "#231417",
            "highlight": "#4b232b"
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
            "x": 100,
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
          "id": "darkroom_backdrop",
          "kind": "prop",
          "transform": {
            "x": 20,
            "y": 60,
            "width": 920,
            "height": 360
          },
          "visual": {
            "type": "darkroomBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "developing_rope",
          "kind": "prop",
          "transform": {
            "x": 90,
            "y": 102,
            "width": 740,
            "height": 34
          },
          "visual": {
            "type": "developingRope",
            "color": "#ffffff"
          },
          "layer": "far"
        },
        {
          "id": "hanging_strips_left",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 126,
            "width": 220,
            "height": 170
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "world"
        },
        {
          "id": "hanging_strips_right",
          "kind": "prop",
          "transform": {
            "x": 410,
            "y": 126,
            "width": 250,
            "height": 170
          },
          "visual": {
            "type": "hangingPhotoStrips",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "world"
        },
        {
          "id": "red_flow",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 395,
            "width": 790,
            "height": 42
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
          "id": "chemical_trays",
          "kind": "prop",
          "transform": {
            "x": 155,
            "y": 334,
            "width": 220,
            "height": 56
          },
          "visual": {
            "type": "chemicalTrays",
            "color": "#ffffff"
          },
          "layer": "world"
        },
        {
          "id": "blank_photo_paper",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 160,
            "width": 110,
            "height": 160
          },
          "visual": {
            "type": "photoPaper",
            "color": "#ffffff",
            "alpha": 0.98
          },
          "layer": "actor"
        },
        {
          "id": "blank_photo_pull_tab",
          "kind": "prop",
          "transform": {
            "x": 804,
            "y": 320,
            "width": 22,
            "height": 96
          },
          "visual": {
            "type": "paperPullTab",
            "color": "#ffffff",
            "alpha": 0.98
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "develop_paper_door",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "paper_door",
          "kind": "prop",
          "transform": {
            "x": 748,
            "y": 142,
            "width": 136,
            "height": 206
          },
          "visual": {
            "type": "photoDoor",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "paper_door_flap",
          "kind": "prop",
          "transform": {
            "x": 790,
            "y": 348,
            "width": 52,
            "height": 68
          },
          "visual": {
            "type": "paperDoorEdge",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch_paper_door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "develop_paper_door_done"
          }
        },
        {
          "id": "paper_figure",
          "kind": "prop",
          "transform": {
            "x": 790,
            "y": 180,
            "width": 56,
            "height": 118
          },
          "visual": {
            "type": "personCluster",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "white_wash",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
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
          "id": "develop_paper_door",
          "duration": 2.2,
          "doneFlag": "develop_paper_door_done",
          "startMessage": "房间尽头那张空白相纸垂下一截湿软的纸尾，像在等你靠近。",
          "doneMessage": "空白相纸慢慢显影成一扇门，门里有另一个你把手贴在纸门背后。",
          "tracks": [
            {
              "entityId": "blank_photo_pull_tab",
              "delay": 0.05,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.35
              }
            },
            {
              "entityId": "blank_photo_paper",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.3
              }
            },
            {
              "entityId": "paper_door",
              "delay": 0.4,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.4
              }
            },
            {
              "entityId": "paper_door_flap",
              "delay": 0.8,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.2
              }
            },
            {
              "entityId": "paper_figure",
              "delay": 1.1,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.82
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "纸门背后那只手掌正贴在你的方向，像隔着一层湿亮的相纸回应你。",
              "at": 1.5
            },
            {
              "type": "setFlag",
              "flag": "paper_door_formed",
              "at": 1.8
            }
          ]
        },
        {
          "id": "touch_paper_door",
          "duration": 1.8,
          "doneFlag": "touch_paper_door_done",
          "startMessage": "你伸手去碰那扇照片门垂落到面前的纸边。",
          "doneMessage": "门里的白光把暗房、照片和雨一起冲掉了。",
          "tracks": [
            {
              "entityId": "paper_door",
              "delay": 0,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1
              }
            },
            {
              "entityId": "paper_door_flap",
              "delay": 0,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "white_wash",
              "delay": 0.2,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "darkroom_backdrop",
              "delay": 0.45,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "hanging_strips_left",
              "delay": 0.5,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "hanging_strips_right",
              "delay": 0.55,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "red_flow",
              "delay": 0.55,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "paper_figure",
              "delay": 0.75,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "白光没有声音，像一整张底片从近处翻过去。",
              "at": 1.1
            }
          ]
        }
      ]
    }
  ]
};
