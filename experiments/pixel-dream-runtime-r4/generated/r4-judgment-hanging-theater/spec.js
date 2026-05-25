export const generatedR4Spec = {
  "id": "r4-judgment-hanging-theater",
  "title": "悬灯审判",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "backstage-theater",
  "initialMessage": "你站在一间很旧的小剧场后台。头顶垂着许多没亮的纸灯，舞台中央的巨大空鸟笼里，一枚铜钥匙正缓慢摆动。",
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
      "id": "backstage-theater",
      "entities": [
        {
          "id": "__backdrop-backstage-theater",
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
            "ground": "#1b1a1a",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-backstage-theater",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#2a2623",
            "highlight": "#6b5b52"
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
          "id": "audience-backs",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 250,
            "width": 470,
            "height": 180
          },
          "visual": {
            "type": "seatWaveField",
            "color": "#ffffff",
            "alpha": 1,
            "density": 12,
            "driftX": 0,
            "openAmount": 0
          },
          "layer": "far",
          "parallax": 0.24
        },
        {
          "id": "stage-platform",
          "kind": "solid",
          "transform": {
            "x": 70,
            "y": 392,
            "width": 1140,
            "height": 56
          },
          "visual": {
            "type": "stagePlatform",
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
          "id": "curtain-shell",
          "kind": "prop",
          "transform": {
            "x": 880,
            "y": 110,
            "width": 260,
            "height": 320
          },
          "visual": {
            "type": "curtainAperture",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.04,
            "glowAlpha": 0,
            "driftX": 0
          },
          "layer": "world"
        },
        {
          "id": "corridor-threshold",
          "kind": "solid",
          "transform": {
            "x": 958,
            "y": 408,
            "width": 110,
            "height": 40
          },
          "visual": {
            "type": "corridorThreshold",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-enter-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-reveal-corridor_done"
          }
        },
        {
          "id": "birdcage",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 128,
            "width": 200,
            "height": 250
          },
          "visual": {
            "type": "birdcageWithKey",
            "color": "#ffffff",
            "alpha": 1,
            "driftX": 1,
            "glowAlpha": 0.22,
            "openAmount": 0
          },
          "layer": "world",
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "beat-approach-cage",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "beat-reveal-corridor",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "beat-approach-cage_done"
            }
          ]
        },
        {
          "id": "lantern-1",
          "kind": "prop",
          "transform": {
            "x": 170,
            "y": 36,
            "width": 34,
            "height": 54
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.1
          },
          "layer": "effect",
          "parallax": 0.96
        },
        {
          "id": "lantern-2",
          "kind": "prop",
          "transform": {
            "x": 255,
            "y": 44,
            "width": 36,
            "height": 56
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.15
          },
          "layer": "effect",
          "parallax": 0.97
        },
        {
          "id": "lantern-3",
          "kind": "prop",
          "transform": {
            "x": 340,
            "y": 32,
            "width": 34,
            "height": 54
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.2
          },
          "layer": "effect",
          "parallax": 0.98
        },
        {
          "id": "lantern-4",
          "kind": "prop",
          "transform": {
            "x": 430,
            "y": 46,
            "width": 35,
            "height": 55
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.25
          },
          "layer": "effect",
          "parallax": 0.99
        },
        {
          "id": "lantern-5",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 34,
            "width": 36,
            "height": 56
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.3
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-6",
          "kind": "prop",
          "transform": {
            "x": 615,
            "y": 48,
            "width": 34,
            "height": 54
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.35
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-7",
          "kind": "prop",
          "transform": {
            "x": 710,
            "y": 36,
            "width": 36,
            "height": 56
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.4
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-8",
          "kind": "prop",
          "transform": {
            "x": 805,
            "y": 44,
            "width": 34,
            "height": 54
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.45
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-9",
          "kind": "prop",
          "transform": {
            "x": 900,
            "y": 32,
            "width": 36,
            "height": 56
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.5
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "lantern-10",
          "kind": "prop",
          "transform": {
            "x": 995,
            "y": 42,
            "width": 34,
            "height": 54
          },
          "visual": {
            "type": "paperLantern",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0,
            "driftX": 0.55
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "front-curtain-edge",
          "kind": "prop",
          "transform": {
            "x": 860,
            "y": 92,
            "width": 34,
            "height": 340
          },
          "visual": {
            "type": "curtainEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "front-curtain-edge-2",
          "kind": "prop",
          "transform": {
            "x": 1138,
            "y": 92,
            "width": 26,
            "height": 340
          },
          "visual": {
            "type": "curtainEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "top-valance",
          "kind": "prop",
          "transform": {
            "x": 850,
            "y": 88,
            "width": 320,
            "height": 32
          },
          "visual": {
            "type": "valance",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "beat-approach-cage",
          "duration": 2.6,
          "doneFlag": "beat-approach-cage_done",
          "startMessage": "你靠近鸟笼时，铜钥匙忽然停住了。",
          "doneMessage": "纸灯没有一起摇，而是一盏接一盏亮起，像有看不见的人正沿着天花板走过。",
          "tracks": [
            {
              "entityId": "birdcage",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "driftX": 0,
                "glowAlpha": 0.32
              }
            },
            {
              "entityId": "lantern-1",
              "delay": 0.15,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "lantern-2",
              "delay": 0.35,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.72
              }
            },
            {
              "entityId": "lantern-3",
              "delay": 0.55,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.74
              }
            },
            {
              "entityId": "lantern-4",
              "delay": 0.75,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.76
              }
            },
            {
              "entityId": "lantern-5",
              "delay": 0.95,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.8
              }
            },
            {
              "entityId": "lantern-6",
              "delay": 1.15,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.76
              }
            },
            {
              "entityId": "lantern-7",
              "delay": 1.35,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.74
              }
            },
            {
              "entityId": "lantern-8",
              "delay": 1.55,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.72
              }
            },
            {
              "entityId": "lantern-9",
              "delay": 1.75,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "lantern-10",
              "delay": 1.95,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.68
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "cage_approached",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "亮意从左向右踩过天花板。",
              "at": 1.5
            }
          ]
        },
        {
          "id": "beat-reveal-corridor",
          "duration": 1.9,
          "doneFlag": "beat-reveal-corridor_done",
          "startMessage": "停住的钥匙像在等待下一次偏向。",
          "doneMessage": "幕布底下露出一条发亮的走廊。",
          "tracks": [
            {
              "entityId": "curtain-shell",
              "delay": 0,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "corridor-threshold",
              "delay": 0,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 958,
                "y": 430,
                "width": 110,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "corridor-threshold",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.85,
                "openAmount": 1
              }
            },
            {
              "entityId": "audience-backs",
              "delay": 0.2,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "driftX": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_revealed",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "远处椅背像潮水一样向后倒去。",
              "at": 0.8
            },
            {
              "type": "disableBody",
              "entityId": "corridor-threshold",
              "at": 1.15
            }
          ]
        },
        {
          "id": "beat-enter-corridor",
          "duration": 1.2,
          "doneFlag": "beat-enter-corridor_done",
          "startMessage": "你从幕布下方钻了进去。",
          "doneMessage": "走廊两侧，都是刚才那些椅子的背面。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_corridor",
              "at": 0.05
            },
            {
              "type": "switchScene",
              "sceneId": "chair-corridor",
              "message": "光亮收窄成一条夹在椅背之间的路。",
              "at": 0.8
            }
          ]
        }
      ]
    },
    {
      "id": "chair-corridor",
      "entities": [
        {
          "id": "__backdrop-chair-corridor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#070b14",
            "ground": "#17171c",
            "horizon": 0.68
          },
          "layer": "background"
        },
        {
          "id": "__ground-chair-corridor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#1e1c21",
            "highlight": "#5d5964"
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
          "id": "corridor-floor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 404,
            "width": 1280,
            "height": 44
          },
          "visual": {
            "type": "corridorFloor",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.22
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "left-chair-wall",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 110,
            "width": 230,
            "height": 300
          },
          "visual": {
            "type": "chairBackWall",
            "color": "#ffffff",
            "alpha": 1,
            "density": 8,
            "slant": -1
          },
          "layer": "world"
        },
        {
          "id": "right-chair-wall",
          "kind": "prop",
          "transform": {
            "x": 1010,
            "y": 110,
            "width": 230,
            "height": 300
          },
          "visual": {
            "type": "chairBackWall",
            "color": "#ffffff",
            "alpha": 1,
            "density": 8,
            "slant": 1
          },
          "layer": "world"
        },
        {
          "id": "corridor-glow",
          "kind": "prop",
          "transform": {
            "x": 270,
            "y": 120,
            "width": 740,
            "height": 260
          },
          "visual": {
            "type": "corridorDepthGlow",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35,
            "driftY": 0.2
          },
          "layer": "far",
          "parallax": 0.3
        },
        {
          "id": "rear-dark",
          "kind": "prop",
          "transform": {
            "x": 560,
            "y": 150,
            "width": 160,
            "height": 190
          },
          "visual": {
            "type": "rearVoid",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.22
        },
        {
          "id": "corridor-entrance-memory",
          "kind": "prop",
          "transform": {
            "x": 60,
            "y": 352,
            "width": 110,
            "height": 96
          },
          "visual": {
            "type": "thresholdMemory",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18
          },
          "layer": "effect"
        },
        {
          "id": "corridor-end-chair-face",
          "kind": "prop",
          "transform": {
            "x": 528,
            "y": 196,
            "width": 224,
            "height": 184
          },
          "visual": {
            "type": "endChairFace",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08,
            "openAmount": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-corridor-end-opens",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "corridor-end-chair-seat",
          "kind": "solid",
          "transform": {
            "x": 568,
            "y": 338,
            "width": 144,
            "height": 40
          },
          "visual": {
            "type": "endChairSeat",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.05,
            "openAmount": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-corridor-closure",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-corridor-end-opens_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "beat-corridor-end-opens",
          "duration": 2,
          "doneFlag": "beat-corridor-end-opens_done",
          "startMessage": "尽头那只椅背忽然像正面一样看着你。",
          "doneMessage": "座面慢慢翻下，像一小截被允许站上的地方。",
          "tracks": [
            {
              "entityId": "corridor-end-chair-face",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.34,
                "openAmount": 1
              }
            },
            {
              "entityId": "corridor-end-chair-seat",
              "delay": 0.35,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.42,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_end_seen",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "两边椅背没有散开，只把尽头的一只椅子翻成了可落脚的座面。",
              "at": 1
            },
            {
              "type": "enableBody",
              "entityId": "corridor-end-chair-seat",
              "at": 1.25
            }
          ]
        },
        {
          "id": "beat-corridor-closure",
          "duration": 1.4,
          "doneFlag": "beat-corridor-closure_done",
          "startMessage": "你踩上那只翻下来的座面。",
          "doneMessage": "走廊尽头的黑处像把你收住了，椅背仍在两侧竖立，梦停在这里。",
          "tracks": [
            {
              "entityId": "rear-dark",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "corridor-glow",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "corridor-end-chair-face",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.18
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_rest",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "你没有再穿出去，只被这条由椅背夹出的路静静留住。",
              "at": 0.9
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
