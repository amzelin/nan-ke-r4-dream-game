export const generatedR4Spec = {
  "id": "r4-detemplate-plus-hanging-theater",
  "title": "悬钥旧剧场",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "backstage-theater",
  "initialMessage": "旧小剧场的后台很安静，空鸟笼里一枚铜钥匙正慢慢晃动。",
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
            "ground": "#1b2230",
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
            "color": "#1b2230",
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
          "id": "rear-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 300
          },
          "visual": {
            "type": "theaterWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "seat-wave",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 270,
            "width": 430,
            "height": 150
          },
          "visual": {
            "type": "seatWave",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "density": 11,
            "driftX": 0
          },
          "layer": "far",
          "parallax": 0.3
        },
        {
          "id": "stage-platform",
          "kind": "solid",
          "transform": {
            "x": 140,
            "y": 360,
            "width": 980,
            "height": 88
          },
          "visual": {
            "type": "stageFloor",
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
          "id": "curtain-portal",
          "kind": "prop",
          "transform": {
            "x": 930,
            "y": 160,
            "width": 190,
            "height": 248
          },
          "visual": {
            "type": "curtainPortal",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reveal-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "approach-cage_done"
          }
        },
        {
          "id": "curtain-threshold",
          "kind": "platform",
          "transform": {
            "x": 968,
            "y": 392,
            "width": 118,
            "height": 16
          },
          "visual": {
            "type": "thresholdGlow",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.2,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "reveal-corridor_done"
          }
        },
        {
          "id": "birdcage",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 135,
            "width": 220,
            "height": 235
          },
          "visual": {
            "type": "birdcageWithKey",
            "color": "#ffffff",
            "alpha": 1,
            "swing": 1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "approach-cage",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "paper-lantern-line",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 54,
            "width": 1040,
            "height": 92
          },
          "visual": {
            "type": "lanternLine",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "proscenium-left",
          "kind": "prop",
          "transform": {
            "x": 72,
            "y": 110,
            "width": 44,
            "height": 290
          },
          "visual": {
            "type": "sideMask",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.05
        },
        {
          "id": "proscenium-right",
          "kind": "prop",
          "transform": {
            "x": 1120,
            "y": 110,
            "width": 52,
            "height": 290
          },
          "visual": {
            "type": "sideMask",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.05
        },
        {
          "id": "top-rigging",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 64
          },
          "visual": {
            "type": "riggingTop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.02
        }
      ],
      "timelines": [
        {
          "id": "approach-cage",
          "duration": 2.2,
          "doneFlag": "approach-cage_done",
          "startMessage": "你走近空鸟笼，铜钥匙忽然停住。",
          "doneMessage": "纸灯没有一起摇动，而是像有什么从天花板上走过，一盏接一盏亮了。",
          "tracks": [
            {
              "entityId": "birdcage",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "swing": 0
              }
            },
            {
              "entityId": "paper-lantern-line",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "lantern_walk_started",
              "at": 0.2
            },
            {
              "type": "setFlag",
              "flag": "approach_cage_done",
              "at": 2
            }
          ]
        },
        {
          "id": "reveal-corridor",
          "duration": 1.8,
          "doneFlag": "reveal-corridor_done",
          "startMessage": "幕布底下慢慢露出一条发亮的走廊。",
          "doneMessage": "亮口足够让人俯身钻过去了。",
          "tracks": [
            {
              "entityId": "curtain-portal",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "curtain-threshold",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.7,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "curtain-threshold",
              "at": 1.1
            },
            {
              "type": "setFlag",
              "flag": "corridor_revealed",
              "at": 1.2
            }
          ]
        },
        {
          "id": "enter-corridor",
          "duration": 1.2,
          "doneFlag": "enter-corridor_done",
          "startMessage": "你从幕布下方钻了进去。",
          "doneMessage": "走廊两边，都是刚才那些椅子的背面。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_corridor",
              "at": 0.2
            },
            {
              "type": "switchScene",
              "sceneId": "chair-corridor",
              "message": "两侧椅背像墙一样排开，旧剧场把观众席翻到了背面。",
              "at": 0.9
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
            "sky": "#070b12",
            "ground": "#161d28",
            "horizon": 0.78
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
            "color": "#161d28",
            "highlight": "#4b5563"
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
          "id": "corridor-shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 380
          },
          "visual": {
            "type": "chairCorridor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1
          },
          "layer": "background",
          "parallax": 0.15,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "corridor-arrival",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "corridor-floor",
          "kind": "solid",
          "transform": {
            "x": 70,
            "y": 392,
            "width": 1140,
            "height": 56
          },
          "visual": {
            "type": "corridorFloor",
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
          "id": "corridor-glow",
          "kind": "prop",
          "transform": {
            "x": 80,
            "y": 170,
            "width": 1120,
            "height": 180
          },
          "visual": {
            "type": "corridorGlow",
            "color": "#ffffff",
            "alpha": 0.9,
            "glowAlpha": 0.45
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "corridor-closure",
          "kind": "prop",
          "transform": {
            "x": 1030,
            "y": 250,
            "width": 120,
            "height": 140
          },
          "visual": {
            "type": "endShadow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "corridor-top",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 70
          },
          "visual": {
            "type": "riggingTop",
            "color": "#ffffff",
            "alpha": 0.55
          },
          "layer": "foreground",
          "parallax": 1.02
        }
      ],
      "timelines": [
        {
          "id": "corridor-arrival",
          "duration": 1.6,
          "doneFlag": "corridor-arrival_done",
          "startMessage": "这里的两边，全是椅背。",
          "doneMessage": "它们静静立着，像刚才那阵后倒的潮水已经凝固。",
          "tracks": [
            {
              "entityId": "corridor-glow",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_arrival_done",
              "at": 1.2
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
