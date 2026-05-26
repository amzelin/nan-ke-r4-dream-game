export const generatedR4Spec = {
  "id": "r4-batch02-barber-hair-fish-gpt55-pro",
  "title": "旧理发店里的黑发溪流",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "old-barber-shop",
  "initialMessage": "你坐在很旧的理发店里。镜子前的椅子低得像要陷进瓷砖，脚边全是剪下来的黑头发。",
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
      "id": "old-barber-shop",
      "entities": [
        {
          "id": "__backdrop-old-barber-shop",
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
          "id": "__ground-old-barber-shop",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#151923",
            "highlight": "#64748b"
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
          "id": "back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 350
          },
          "visual": {
            "type": "oldBarberWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "tile-floor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 320,
            "width": 1280,
            "height": 128
          },
          "visual": {
            "type": "barberTileFloor",
            "color": "#ffffff",
            "alpha": 1,
            "driftX": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "low-chair",
          "kind": "solid",
          "transform": {
            "x": 160,
            "y": 294,
            "width": 150,
            "height": 154
          },
          "visual": {
            "type": "lowMirrorChair",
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
          "id": "barber-body",
          "kind": "prop",
          "transform": {
            "x": 405,
            "y": 150,
            "width": 118,
            "height": 250
          },
          "visual": {
            "type": "shadowlessBarber",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "bright-clipper",
          "kind": "prop",
          "transform": {
            "x": 510,
            "y": 198,
            "width": 82,
            "height": 46
          },
          "visual": {
            "type": "glowingClipper",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35,
            "speed": 0,
            "slant": 0.2
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "clipper-cord-handle",
          "kind": "prop",
          "transform": {
            "x": 532,
            "y": 232,
            "width": 38,
            "height": 198
          },
          "visual": {
            "type": "clipperCordHandle",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18,
            "sway": 0,
            "pull": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-air-clipper",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "hair-cluster-near",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 392,
            "width": 126,
            "height": 36
          },
          "visual": {
            "type": "fishTailHairTuft",
            "color": "#ffffff",
            "alpha": 1,
            "wiggle": 0,
            "density": 0.9,
            "speed": 1
          },
          "layer": "effect",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "beat-hair-twitch",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "beat-air-clipper_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "beat-black-stream",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "beat-hair-twitch_done"
            }
          ]
        },
        {
          "id": "hair-cluster-left",
          "kind": "prop",
          "transform": {
            "x": 80,
            "y": 404,
            "width": 102,
            "height": 30
          },
          "visual": {
            "type": "fishTailHairTuft",
            "color": "#ffffff",
            "alpha": 1,
            "wiggle": 0,
            "density": 0.65,
            "speed": 0.8
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "hair-cluster-under-chair",
          "kind": "prop",
          "transform": {
            "x": 178,
            "y": 422,
            "width": 150,
            "height": 28
          },
          "visual": {
            "type": "fishTailHairTuft",
            "color": "#ffffff",
            "alpha": 1,
            "wiggle": 0,
            "density": 0.75,
            "speed": 1.2
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "black-hair-stream",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 386,
            "width": 380,
            "height": 52
          },
          "visual": {
            "type": "blackHairStream",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0,
            "driftX": 0,
            "speed": 0.35,
            "length": 0.2
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "mirror",
          "kind": "prop",
          "transform": {
            "x": 640,
            "y": 68,
            "width": 310,
            "height": 276
          },
          "visual": {
            "type": "waterMirrorUpsideShop",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0,
            "driftY": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-mirror-water",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-black-stream_done"
          }
        },
        {
          "id": "mirror-bottom-ripple",
          "kind": "prop",
          "transform": {
            "x": 675,
            "y": 305,
            "width": 240,
            "height": 34
          },
          "visual": {
            "type": "mirrorBottomRipple",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "fallen-hair-fleck-field",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 365,
            "width": 600,
            "height": 78
          },
          "visual": {
            "type": "looseHairField",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.8,
            "wiggle": 0
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-air-clipper",
          "duration": 1.25,
          "doneFlag": "beat-air-clipper_done",
          "startMessage": "你伸手碰到垂下来的推子电线，理发师没有影子，只有发亮的推子在空中推了一下。",
          "doneMessage": "空气像被剪短了，脚边的一撮黑发轻轻抽动。",
          "tracks": [
            {
              "entityId": "clipper-cord-handle",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.65,
                "sway": 1,
                "pull": 1
              }
            },
            {
              "entityId": "bright-clipper",
              "delay": 0.05,
              "duration": 0.65,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.95,
                "speed": 1.5,
                "slant": 0.75
              }
            },
            {
              "entityId": "barber-body",
              "delay": 0.05,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.5
              }
            },
            {
              "entityId": "hair-cluster-near",
              "delay": 0.35,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "wiggle": 0.45
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "clipper_pushed",
              "at": 0.12
            },
            {
              "type": "message",
              "message": "推子没有碰到任何头，却像碰到了地上的头发。",
              "at": 0.9
            }
          ]
        },
        {
          "id": "beat-hair-twitch",
          "duration": 1.6,
          "doneFlag": "beat-hair-twitch_done",
          "startMessage": "你低头看脚边的头发。",
          "doneMessage": "那些断发一撮一撮摆尾，像刚醒来的小鱼。",
          "tracks": [
            {
              "entityId": "hair-cluster-near",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "wiggle": 1,
                "density": 1,
                "speed": 1.8
              }
            },
            {
              "entityId": "fallen-hair-fleck-field",
              "delay": 0.1,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "wiggle": 0.65,
                "density": 1
              }
            },
            {
              "entityId": "hair-cluster-left",
              "delay": 0.2,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "wiggle": 0.8,
                "density": 0.9,
                "speed": 1.4
              }
            },
            {
              "entityId": "hair-cluster-under-chair",
              "delay": 0.25,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "wiggle": 0.95,
                "density": 1,
                "speed": 1.6
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "hair_twitch",
              "at": 0.15
            },
            {
              "type": "message",
              "message": "黑发没有声音，只在瓷砖上轻轻拍尾。",
              "at": 1.05
            }
          ]
        },
        {
          "id": "beat-black-stream",
          "duration": 2.2,
          "doneFlag": "beat-black-stream_done",
          "startMessage": "你再碰那撮已经摆尾的黑发，它们沿着瓷砖缝游起来。",
          "doneMessage": "黑色溪流贴着地缝，流向镜子下面。",
          "tracks": [
            {
              "entityId": "hair-cluster-near",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.45,
                "wiggle": 0.35,
                "density": 0.55,
                "speed": 1.2
              }
            },
            {
              "entityId": "black-hair-stream",
              "delay": 0.08,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "driftX": 1,
                "speed": 1.1,
                "length": 1
              }
            },
            {
              "entityId": "hair-cluster-left",
              "delay": 0.35,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.35,
                "wiggle": 0.25
              }
            },
            {
              "entityId": "mirror-bottom-ripple",
              "delay": 1.1,
              "duration": 0.75,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.75,
                "openAmount": 0.25,
                "glowAlpha": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "stream_started",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "溪流不是水，是一根根黑发排成的方向。",
              "at": 1.35
            }
          ]
        },
        {
          "id": "beat-mirror-water",
          "duration": 2.4,
          "doneFlag": "beat-mirror-water_done",
          "startMessage": "溪流钻到镜子底部，玻璃的下沿像水面一样松开。",
          "doneMessage": "镜子里露出一间倒着的理发店，椅子和地上的头发都悬在水下。",
          "tracks": [
            {
              "entityId": "mirror",
              "delay": 0,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.7,
                "driftY": 1
              }
            },
            {
              "entityId": "mirror-bottom-ripple",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "black-hair-stream",
              "delay": 0.15,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "driftX": 1.6,
                "speed": 1.5,
                "length": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "mirror_opening",
              "at": 0.1
            },
            {
              "type": "message",
              "message": "倒着的理发店没有重力，只有镜底的黑水在轻轻晃。",
              "at": 1.45
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
