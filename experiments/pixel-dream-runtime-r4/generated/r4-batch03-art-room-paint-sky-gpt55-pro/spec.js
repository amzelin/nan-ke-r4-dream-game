export const generatedR4Spec = {
  "id": "r4-batch03-art-room-paint-sky-gpt55-pro",
  "title": "美术教室里卷开的夜空墙",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "art-room",
  "initialMessage": "学校美术教室很安静。桌上那支很大的旧画笔还泡着水，玻璃杯里却映着夜空。",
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
      "id": "art-room",
      "entities": [
        {
          "id": "__backdrop-art-room",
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
          "id": "__ground-art-room",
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
          "id": "room-back",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "artRoomBack",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "classroom-window",
          "kind": "prop",
          "transform": {
            "x": 650,
            "y": 58,
            "width": 250,
            "height": 138
          },
          "visual": {
            "type": "classroomWindow",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "far",
          "parallax": 0.22
        },
        {
          "id": "wet-paper-wall",
          "kind": "prop",
          "transform": {
            "x": 610,
            "y": 122,
            "width": 545,
            "height": 326
          },
          "visual": {
            "type": "wetPaperWall",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "curlAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "blue-light-shadows",
          "kind": "prop",
          "transform": {
            "x": 72,
            "y": 338,
            "width": 860,
            "height": 108
          },
          "visual": {
            "type": "blueShadowField",
            "color": "#ffffff",
            "alpha": 0,
            "length": 0,
            "density": 0.5
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "art-table",
          "kind": "solid",
          "transform": {
            "x": 150,
            "y": 330,
            "width": 420,
            "height": 42
          },
          "visual": {
            "type": "scarredArtTable",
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
          "id": "left-stool",
          "kind": "solid",
          "transform": {
            "x": 190,
            "y": 372,
            "width": 72,
            "height": 76
          },
          "visual": {
            "type": "classroomStool",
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
          "id": "right-stool",
          "kind": "solid",
          "transform": {
            "x": 455,
            "y": 374,
            "width": 70,
            "height": 74
          },
          "visual": {
            "type": "classroomStool",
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
          "id": "glass-water-cup",
          "kind": "prop",
          "transform": {
            "x": 492,
            "y": 222,
            "width": 84,
            "height": 110
          },
          "visual": {
            "type": "glassCupNightWater",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.25
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "old-giant-brush",
          "kind": "solid",
          "transform": {
            "x": 235,
            "y": 258,
            "width": 250,
            "height": 54
          },
          "visual": {
            "type": "oldGiantBrush",
            "color": "#ffffff",
            "alpha": 1,
            "starAlpha": 0,
            "lift": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "brush-hanging-handle",
          "kind": "prop",
          "transform": {
            "x": 242,
            "y": 292,
            "width": 38,
            "height": 142
          },
          "visual": {
            "type": "brushHangingHandle",
            "color": "#ffffff",
            "alpha": 1,
            "pull": 0,
            "starAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "lift-brush",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "wall-stroke-1",
          "kind": "prop",
          "transform": {
            "x": 688,
            "y": 215,
            "width": 282,
            "height": 26
          },
          "visual": {
            "type": "skySlit",
            "color": "#ffffff",
            "alpha": 0.12,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "wall-stroke-1-reachable-run",
          "kind": "prop",
          "transform": {
            "x": 684,
            "y": 230,
            "width": 44,
            "height": 192
          },
          "visual": {
            "type": "reachableSkyPaintRun",
            "color": "#ffffff",
            "alpha": 0.35,
            "openAmount": 0,
            "glowAlpha": 0,
            "tilt": -0.25
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "paint-first-stroke",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "lift-brush_done"
          }
        },
        {
          "id": "wall-stroke-2",
          "kind": "prop",
          "transform": {
            "x": 742,
            "y": 272,
            "width": 318,
            "height": 28
          },
          "visual": {
            "type": "skySlit",
            "color": "#ffffff",
            "alpha": 0.1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "wall-stroke-2-reachable-run",
          "kind": "prop",
          "transform": {
            "x": 738,
            "y": 287,
            "width": 46,
            "height": 140
          },
          "visual": {
            "type": "reachableSkyPaintRun",
            "color": "#ffffff",
            "alpha": 0.32,
            "openAmount": 0,
            "glowAlpha": 0,
            "tilt": 0.18
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "paint-second-stroke",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "paint-first-stroke_done"
          }
        },
        {
          "id": "wall-stroke-3",
          "kind": "prop",
          "transform": {
            "x": 665,
            "y": 332,
            "width": 372,
            "height": 30
          },
          "visual": {
            "type": "skySlit",
            "color": "#ffffff",
            "alpha": 0.1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "paint-third-wall-opens",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "paint-second-stroke_done"
          }
        },
        {
          "id": "paper-bridge-1",
          "kind": "platform",
          "transform": {
            "x": 835,
            "y": 394,
            "width": 205,
            "height": 24
          },
          "visual": {
            "type": "paperBridge",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0.25
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "paper-bridge-2",
          "kind": "platform",
          "transform": {
            "x": 1025,
            "y": 362,
            "width": 198,
            "height": 24
          },
          "visual": {
            "type": "paperBridge",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0.35
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "bridge-end",
          "kind": "prop",
          "transform": {
            "x": 1130,
            "y": 316,
            "width": 74,
            "height": 46
          },
          "visual": {
            "type": "paperBridgeEnd",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "step-onto-paper-bridge",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "paint-third-wall-opens_done"
          }
        },
        {
          "id": "foreground-brush-jar-rim",
          "kind": "prop",
          "transform": {
            "x": 489,
            "y": 220,
            "width": 90,
            "height": 116
          },
          "visual": {
            "type": "glassCupRim",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "lift-brush",
          "duration": 1.2,
          "doneFlag": "lift-brush_done",
          "startMessage": "你握住垂下来的旧笔柄。杯中的星星像湿颜料一样爬上笔尖。",
          "doneMessage": "笔尖沉甸甸地发蓝，像蘸满了一小片夜。",
          "tracks": [
            {
              "entityId": "brush-hanging-handle",
              "delay": 0,
              "duration": 0.75,
              "ease": "inOutSine",
              "visualTo": {
                "pull": 1,
                "starAlpha": 1
              }
            },
            {
              "entityId": "old-giant-brush",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "starAlpha": 1,
                "lift": 1
              }
            },
            {
              "entityId": "glass-water-cup",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.85
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "brush_lifted",
              "at": 0.25
            },
            {
              "type": "message",
              "message": "墙上的旧水渍忽然像等着被画开。",
              "at": 0.95
            }
          ]
        },
        {
          "id": "paint-first-stroke",
          "duration": 1.4,
          "doneFlag": "paint-first-stroke_done",
          "startMessage": "你从垂到手边的蓝色湿痕向上带出第一笔，粉灰没有掉下来，反而裂出一条真正的天空。",
          "doneMessage": "蓝光从细缝里伸出来，桌腿和椅脚的影子被拉长。",
          "tracks": [
            {
              "entityId": "wall-stroke-1-reachable-run",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "wall-stroke-1",
              "delay": 0.08,
              "duration": 1,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.65
              }
            },
            {
              "entityId": "blue-light-shadows",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.35,
                "length": 0.35,
                "density": 0.55
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "first_stroke",
              "at": 0.15
            }
          ]
        },
        {
          "id": "paint-second-stroke",
          "duration": 1.4,
          "doneFlag": "paint-second-stroke_done",
          "startMessage": "第二道湿痕垂在墙上，你顺着它把更长的一笔拖开，像把窗外和杯里的夜色一起拖到墙上。",
          "doneMessage": "两道天空缝隙互相照亮，教室里的木头边缘都变成深蓝色。",
          "tracks": [
            {
              "entityId": "wall-stroke-2-reachable-run",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.8
              }
            },
            {
              "entityId": "glass-water-cup",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1
              }
            },
            {
              "entityId": "wall-stroke-2",
              "delay": 0.08,
              "duration": 1,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.75
              }
            },
            {
              "entityId": "blue-light-shadows",
              "delay": 0.1,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.62,
                "length": 0.7,
                "density": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "second_stroke",
              "at": 0.15
            }
          ]
        },
        {
          "id": "paint-third-wall-opens",
          "duration": 2.2,
          "doneFlag": "paint-third-wall-opens_done",
          "startMessage": "第三笔落下时，整面墙软了，像浸湿的纸。",
          "doneMessage": "墙卷开，后面不是走廊，而是一条通向夜空的纸桥。",
          "tracks": [
            {
              "entityId": "wall-stroke-3",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "wet-paper-wall",
              "delay": 0.35,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "curlAmount": 1
              }
            },
            {
              "entityId": "blue-light-shadows",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "length": 1,
                "density": 0.95
              }
            },
            {
              "entityId": "paper-bridge-1",
              "delay": 0.8,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.6
              }
            },
            {
              "entityId": "paper-bridge-2",
              "delay": 1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "bridge-end",
              "delay": 1.25,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.85
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "wall_open",
              "at": 1.2
            },
            {
              "type": "enableBody",
              "entityId": "paper-bridge-1",
              "at": 1.55
            },
            {
              "type": "enableBody",
              "entityId": "paper-bridge-2",
              "at": 1.75
            },
            {
              "type": "message",
              "message": "纸桥在蓝光里轻轻起伏，但能站上去。",
              "at": 1.85
            }
          ]
        },
        {
          "id": "step-onto-paper-bridge",
          "duration": 0.9,
          "doneFlag": "step-onto-paper-bridge_done",
          "startMessage": "你踏到卷开的墙后面，教室的气味留在纸边。",
          "doneMessage": "脚下的纸桥漂在夜空里，远处还能看见卷成一筒的美术教室。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_sky_bridge",
              "at": 0.2
            },
            {
              "type": "switchScene",
              "sceneId": "night-sky-paper-bridge",
              "message": "纸桥没有尽头，只把你稳稳托在星光之间。",
              "at": 0.5
            }
          ]
        }
      ]
    },
    {
      "id": "night-sky-paper-bridge",
      "entities": [
        {
          "id": "__backdrop-night-sky-paper-bridge",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#030712",
            "ground": "#0f172a",
            "horizon": 0.9
          },
          "layer": "background"
        },
        {
          "id": "__ground-night-sky-paper-bridge",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 520,
            "width": 1280,
            "height": 20
          },
          "visual": {
            "type": "waterGround",
            "color": "#020617",
            "highlight": "#1e3a8a"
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
            "y": 350,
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
          "id": "sky-bridge-backdrop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 520
          },
          "visual": {
            "type": "skyBridgeBackdrop",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.8
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "distant-rolled-classroom",
          "kind": "prop",
          "transform": {
            "x": 38,
            "y": 128,
            "width": 180,
            "height": 190
          },
          "visual": {
            "type": "distantRolledClassroom",
            "color": "#ffffff",
            "alpha": 1,
            "curlAmount": 1
          },
          "layer": "far",
          "parallax": 0.25
        },
        {
          "id": "sky-paper-bridge-deck",
          "kind": "platform",
          "transform": {
            "x": 78,
            "y": 392,
            "width": 1120,
            "height": 34
          },
          "visual": {
            "type": "skyBridgeDeck",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.4
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": true
          }
        },
        {
          "id": "star-knot-on-paper-bridge",
          "kind": "prop",
          "transform": {
            "x": 310,
            "y": 332,
            "width": 86,
            "height": 70
          },
          "visual": {
            "type": "starKnotOnPaperBridge",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.35
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "night-bridge-settles",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "step-onto-paper-bridge_done"
          }
        },
        {
          "id": "loose-paper-edge",
          "kind": "prop",
          "transform": {
            "x": 90,
            "y": 424,
            "width": 1060,
            "height": 42
          },
          "visual": {
            "type": "loosePaperEdge",
            "color": "#ffffff",
            "alpha": 1,
            "driftY": 0.35
          },
          "layer": "foreground",
          "parallax": 1.05
        }
      ],
      "timelines": [
        {
          "id": "night-bridge-settles",
          "duration": 1.4,
          "doneFlag": "night-bridge-settles_done",
          "startMessage": "纸桥上的星结轻轻亮起，像把刚才笔尖上的夜色系在桥面。",
          "doneMessage": "卷开的美术教室留在身后，纸桥在星光里安静地托住你。",
          "tracks": [
            {
              "entityId": "star-knot-on-paper-bridge",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "sky-paper-bridge-deck",
              "delay": 0.15,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.85
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "sky_bridge_settled",
              "at": 0.8
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
