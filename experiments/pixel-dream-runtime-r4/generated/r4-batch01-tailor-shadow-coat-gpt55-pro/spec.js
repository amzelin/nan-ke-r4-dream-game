export const generatedR4Spec = {
  "id": "r4-batch01-tailor-shadow-coat-gpt55-pro",
  "title": "低镜裁缝铺里的黑外套",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "tailor-shop",
  "initialMessage": "老裁缝铺里有一件黑色外套。低低的镜子只照见胸口以下，裁缝举着长剪刀量你的影子。",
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
      "id": "tailor-shop",
      "entities": [
        {
          "id": "__backdrop-tailor-shop",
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
            "ground": "#171923",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-tailor-shop",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#171923",
            "highlight": "#475569"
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
          "id": "shop-wall-cloth",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 408
          },
          "visual": {
            "type": "tailorShopWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.18
        },
        {
          "id": "low-mirror",
          "kind": "prop",
          "transform": {
            "x": 78,
            "y": 198,
            "width": 192,
            "height": 174
          },
          "visual": {
            "type": "lowTailorMirror",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "black-coat-form",
          "kind": "prop",
          "transform": {
            "x": 324,
            "y": 112,
            "width": 138,
            "height": 276
          },
          "visual": {
            "type": "blackCoatOnForm",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "faceless-tailor",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 146,
            "width": 132,
            "height": 244
          },
          "visual": {
            "type": "facelessTailorWithScissors",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "length": 1
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-scissors-cut-shadow",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "floor-shadow",
          "kind": "prop",
          "transform": {
            "x": 352,
            "y": 392,
            "width": 322,
            "height": 52
          },
          "visual": {
            "type": "measuredFloorShadow",
            "color": "#ffffff",
            "alpha": 0.82,
            "biteAmount": 0,
            "driftX": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "hanging-cloth",
          "kind": "prop",
          "transform": {
            "x": 710,
            "y": 86,
            "width": 300,
            "height": 260
          },
          "visual": {
            "type": "hangingClothWithBlackPatches",
            "color": "#ffffff",
            "alpha": 1,
            "patchCount": 0,
            "density": 0.2
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sewing-machine",
          "kind": "prop",
          "transform": {
            "x": 830,
            "y": 330,
            "width": 184,
            "height": 92
          },
          "visual": {
            "type": "selfTurningSewingMachine",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 0,
            "threadPull": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-machine-stitches-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-scissors-cut-shadow_done"
          }
        },
        {
          "id": "patch-pocket-door",
          "kind": "prop",
          "transform": {
            "x": 1032,
            "y": 286,
            "width": 76,
            "height": 136
          },
          "visual": {
            "type": "narrowPatchPocketDoor",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "stitchGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-crawl-into-pocket-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-machine-stitches-door_done"
          }
        },
        {
          "id": "tailor-dust",
          "kind": "prop",
          "transform": {
            "x": 486,
            "y": 118,
            "width": 590,
            "height": 308
          },
          "visual": {
            "type": "tailorLintField",
            "color": "#ffffff",
            "alpha": 0.38,
            "density": 0.45,
            "driftX": 0.2
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-scissors-cut-shadow",
          "duration": 1.8,
          "doneFlag": "beat-scissors-cut-shadow_done",
          "startMessage": "无脸裁缝没有碰到你的身体，只把长剪刀合在地上的影子上。",
          "doneMessage": "影子缺了一块；墙上的挂布多出黑色补丁。",
          "tracks": [
            {
              "entityId": "faceless-tailor",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "floor-shadow",
              "delay": 0.25,
              "duration": 1.05,
              "ease": "inOutSine",
              "visualTo": {
                "biteAmount": 1,
                "driftX": 0.22
              }
            },
            {
              "entityId": "hanging-cloth",
              "delay": 0.55,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "patchCount": 3,
                "density": 0.85
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "shadow_cut",
              "at": 0.55
            },
            {
              "type": "message",
              "message": "剪刀每合一下，少掉的不是布，是你脚边的黑。",
              "at": 1.05
            }
          ]
        },
        {
          "id": "beat-machine-stitches-door",
          "duration": 2.25,
          "doneFlag": "beat-machine-stitches-door_done",
          "startMessage": "你靠近缝纫机，踏板没有脚，轮子却自己转起来。",
          "doneMessage": "黑色补丁被缝成一扇很窄很矮的门，像外套内衬里的口袋。",
          "tracks": [
            {
              "entityId": "sewing-machine",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "speed": 1,
                "threadPull": 1
              }
            },
            {
              "entityId": "hanging-cloth",
              "delay": 0.15,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "patchCount": 6,
                "density": 1
              }
            },
            {
              "entityId": "patch-pocket-door",
              "delay": 0.55,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.72,
                "stitchGlow": 0.85
              }
            },
            {
              "entityId": "sewing-machine",
              "delay": 1.75,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "speed": 0.25,
                "threadPull": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_sewn",
              "at": 1.25
            },
            {
              "type": "message",
              "message": "针脚把墙上的补丁拉直，缝线像一道窄窄的门缝。",
              "at": 1.45
            }
          ]
        },
        {
          "id": "beat-crawl-into-pocket-door",
          "duration": 1.35,
          "doneFlag": "beat-crawl-into-pocket-door_done",
          "startMessage": "你弯下身，钻进那扇口袋一样的矮门。",
          "doneMessage": "外套里面不是衬布，而是一条黑色走廊。",
          "tracks": [
            {
              "entityId": "patch-pocket-door",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "stitchGlow": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_pocket",
              "at": 0.35
            },
            {
              "type": "switchScene",
              "sceneId": "inside-coat-corridor",
              "message": "你从黑外套的内衬里站起来，前方只剩一条柔软、深黑的走廊。",
              "at": 0.9
            }
          ]
        }
      ]
    },
    {
      "id": "inside-coat-corridor",
      "entities": [
        {
          "id": "__backdrop-inside-coat-corridor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#020308",
            "ground": "#050507",
            "horizon": 0.74
          },
          "layer": "background"
        },
        {
          "id": "__ground-inside-coat-corridor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#050507",
            "highlight": "#1f2937"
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
            "x": 92,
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
          "id": "coat-corridor-body",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 52,
            "width": 1280,
            "height": 396
          },
          "visual": {
            "type": "blackCoatLiningCorridor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "length": 1
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "left-pocket-mouth",
          "kind": "prop",
          "transform": {
            "x": 42,
            "y": 148,
            "width": 156,
            "height": 300
          },
          "visual": {
            "type": "pocketMouthFrame",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "stitchGlow": 0.25
          },
          "layer": "foreground",
          "parallax": 1.05,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-pocket-mouth-tightens-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-crawl-into-pocket-door_done"
          }
        },
        {
          "id": "lining-seams",
          "kind": "prop",
          "transform": {
            "x": 210,
            "y": 96,
            "width": 900,
            "height": 326
          },
          "visual": {
            "type": "corridorLiningSeams",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 0.35,
            "density": 0.8,
            "tightness": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "far-thread-knot",
          "kind": "prop",
          "transform": {
            "x": 1050,
            "y": 214,
            "width": 126,
            "height": 112
          },
          "visual": {
            "type": "farThreadKnot",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.22,
            "pull": 0
          },
          "layer": "far",
          "parallax": 0.45
        },
        {
          "id": "corridor-black-breath",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 82,
            "width": 980,
            "height": 340
          },
          "visual": {
            "type": "coatInteriorBreath",
            "color": "#ffffff",
            "alpha": 0.5,
            "density": 0.7,
            "driftY": 0.15
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-pocket-mouth-tightens-corridor",
          "duration": 2.1,
          "doneFlag": "beat-pocket-mouth-tightens-corridor_done",
          "startMessage": "身后的口袋门还贴着肩背，像外套内衬的边缘。",
          "doneMessage": "口袋口在你身后收窄，黑色走廊的缝线一路向远处勒紧。",
          "tracks": [
            {
              "entityId": "left-pocket-mouth",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.34,
                "stitchGlow": 0.9
              }
            },
            {
              "entityId": "lining-seams",
              "delay": 0.25,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "speed": 0.9,
                "density": 1,
                "tightness": 1
              }
            },
            {
              "entityId": "coat-corridor-body",
              "delay": 0.35,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.62,
                "length": 1.18
              }
            },
            {
              "entityId": "far-thread-knot",
              "delay": 0.65,
              "duration": 1.05,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.62,
                "pull": 1
              }
            },
            {
              "entityId": "corridor-black-breath",
              "delay": 0.7,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72,
                "density": 1,
                "driftY": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "coat_corridor_answered",
              "at": 1.45
            },
            {
              "type": "message",
              "message": "你回头只能看见一圈窄窄的口袋边，外面的裁缝铺被衬布挡住了。",
              "at": 1.55
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
