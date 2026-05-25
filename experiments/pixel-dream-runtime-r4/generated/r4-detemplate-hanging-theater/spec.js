export const generatedR4Spec = {
  "id": "r4-detemplate-hanging-theater",
  "title": "悬灯空笼",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "theater-backstage",
  "initialMessage": "你站在一个很旧的小剧场后台。天花板上挂着许多没点亮的纸灯，舞台中央垂着一只巨大的空鸟笼。",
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
      "id": "theater-backstage",
      "entities": [
        {
          "id": "__backdrop-theater-backstage",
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
          "id": "__ground-theater-backstage",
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
          "id": "theater-arch",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 24,
            "width": 1280,
            "height": 424
          },
          "visual": {
            "type": "theaterBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "audience-field",
          "kind": "prop",
          "transform": {
            "x": 736,
            "y": 216,
            "width": 404,
            "height": 182
          },
          "visual": {
            "type": "audienceSeatField",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1
          },
          "layer": "far",
          "parallax": 0.34
        },
        {
          "id": "stage-boards",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 396,
            "width": 1280,
            "height": 60
          },
          "visual": {
            "type": "stageBoards",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "lantern-0",
          "kind": "prop",
          "transform": {
            "x": 116,
            "y": 48,
            "width": 54,
            "height": 78
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 0
          },
          "layer": "effect",
          "parallax": 0.96
        },
        {
          "id": "lantern-1",
          "kind": "prop",
          "transform": {
            "x": 258,
            "y": 62,
            "width": 52,
            "height": 74
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 1
          },
          "layer": "effect",
          "parallax": 0.97
        },
        {
          "id": "lantern-2",
          "kind": "prop",
          "transform": {
            "x": 402,
            "y": 42,
            "width": 58,
            "height": 84
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 2
          },
          "layer": "effect",
          "parallax": 0.98
        },
        {
          "id": "lantern-3",
          "kind": "prop",
          "transform": {
            "x": 560,
            "y": 58,
            "width": 56,
            "height": 80
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 3
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-4",
          "kind": "prop",
          "transform": {
            "x": 716,
            "y": 40,
            "width": 60,
            "height": 86
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 4
          },
          "layer": "effect",
          "parallax": 0.99
        },
        {
          "id": "lantern-5",
          "kind": "prop",
          "transform": {
            "x": 882,
            "y": 60,
            "width": 52,
            "height": 74
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 5
          },
          "layer": "effect",
          "parallax": 0.97
        },
        {
          "id": "lantern-6",
          "kind": "prop",
          "transform": {
            "x": 1040,
            "y": 46,
            "width": 56,
            "height": 80
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "order": 6
          },
          "layer": "effect",
          "parallax": 0.95
        },
        {
          "id": "stage-center-cage",
          "kind": "prop",
          "transform": {
            "x": 502,
            "y": 104,
            "width": 224,
            "height": 250
          },
          "visual": {
            "type": "hangingBirdcage",
            "color": "#ffffff",
            "alpha": 1,
            "swingAmount": 1
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "cage-hush",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "curtain-aperture",
          "kind": "prop",
          "transform": {
            "x": 914,
            "y": 134,
            "width": 242,
            "height": 270
          },
          "visual": {
            "type": "curtainAperture",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "under-curtain",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "cage-hush_done"
          }
        },
        {
          "id": "front-curtain-edge",
          "kind": "prop",
          "transform": {
            "x": 1120,
            "y": 120,
            "width": 48,
            "height": 300
          },
          "visual": {
            "type": "curtainEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.03
        }
      ],
      "timelines": [
        {
          "id": "cage-hush",
          "duration": 3.6,
          "doneFlag": "cage-hush_done",
          "startMessage": "你走近鸟笼，里面那枚铜钥匙忽然停住了。",
          "doneMessage": "纸灯没有一起摇动，而是一盏接一盏亮起，像有人正从天花板上走过。",
          "tracks": [
            {
              "entityId": "stage-center-cage",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "swingAmount": 0
              }
            },
            {
              "entityId": "curtain-aperture",
              "delay": 1.2,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.92
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "key_stopped",
              "at": 0.15
            },
            {
              "type": "setFlag",
              "flag": "lantern_walk",
              "at": 0.35
            },
            {
              "type": "message",
              "message": "幕布底下慢慢露出一条发亮的走廊。",
              "at": 2.2
            },
            {
              "type": "setFlag",
              "flag": "corridor_revealed",
              "at": 2.35
            }
          ]
        },
        {
          "id": "under-curtain",
          "duration": 1.2,
          "doneFlag": "under-curtain_done",
          "startMessage": "你弯下身，从幕布下钻了进去。",
          "doneMessage": "走廊两边，全是刚才那些椅子的背面。",
          "tracks": [
            {
              "entityId": "curtain-aperture",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1.12,
                "glowAlpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "seat-back-corridor",
              "message": "亮着的狭长走廊把你吞进去。",
              "at": 0.8
            }
          ]
        }
      ]
    },
    {
      "id": "seat-back-corridor",
      "entities": [
        {
          "id": "__backdrop-seat-back-corridor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#070b12",
            "ground": "#111827",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-seat-back-corridor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 452,
            "width": 1280,
            "height": 88
          },
          "visual": {
            "type": "waterGround",
            "color": "#111827",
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
            "x": 160,
            "y": 384,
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
          "id": "corridor-shell",
          "kind": "prop",
          "transform": {
            "x": 112,
            "y": 84,
            "width": 1044,
            "height": 336
          },
          "visual": {
            "type": "corridorSeatTunnel",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.92
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "seat-backs-answer",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "under-curtain_done"
          }
        },
        {
          "id": "corridor-curtain-fringe",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 106,
            "width": 84,
            "height": 318
          },
          "visual": {
            "type": "curtainFringe",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.04
        }
      ],
      "timelines": [
        {
          "id": "seat-backs-answer",
          "duration": 2.2,
          "doneFlag": "seat-backs-answer_done",
          "startMessage": "你站稳后才看清，走廊两侧一排排竖起的，全是那些椅子的背面。",
          "doneMessage": "它们朝着同一个尽头退去，像把你夹在一场已经散去的演出里。",
          "tracks": [
            {
              "entityId": "corridor-shell",
              "delay": 0.15,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.72
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_entered",
              "at": 0.1
            },
            {
              "type": "message",
              "message": "亮光沿着地面慢慢收细，椅背的轮廓一层层向深处显出来。",
              "at": 0.9
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
