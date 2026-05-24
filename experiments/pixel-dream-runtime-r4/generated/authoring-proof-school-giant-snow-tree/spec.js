export const generatedR4Spec = {
  "id": "authoring-proof-school-giant-snow-tree",
  "title": "广场上的巨女子与雪树闪回",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "school-plaza",
  "initialMessage": "小学广场被教学楼围住。远处一个几乎与五六层楼等高的女人缓缓走来，黄衣融进环境，绿色布料发着诡光，嘴角僵硬地笑着。",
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
      "id": "school-plaza",
      "entities": [
        {
          "id": "__backdrop-school-plaza",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#cdbf8e",
            "ground": "#8c8b7a",
            "horizon": 0.66
          },
          "layer": "background"
        },
        {
          "id": "__ground-school-plaza",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#7e7b72",
            "highlight": "#a39f93"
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
          "id": "school-row-rear",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 138,
            "width": 1040,
            "height": 188
          },
          "visual": {
            "type": "buildingRow",
            "color": "#b6b1a2",
            "windowColor": "#78756f",
            "alpha": 0.95
          },
          "layer": "far"
        },
        {
          "id": "hide-building-left",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 110,
            "width": 240,
            "height": 338
          },
          "visual": {
            "type": "buildingRow",
            "color": "#9e9a8d",
            "windowColor": "#66635d",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "gap-peek",
          "kind": "prop",
          "transform": {
            "x": 248,
            "y": 184,
            "width": 52,
            "height": 188
          },
          "visual": {
            "type": "framedOpening",
            "color": "#4b4945",
            "alpha": 0.9,
            "openAmount": 0.2
          },
          "layer": "foreground",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "peek-the-gap",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "school-row-right",
          "kind": "prop",
          "transform": {
            "x": 334,
            "y": 126,
            "width": 706,
            "height": 236
          },
          "visual": {
            "type": "buildingRow",
            "color": "#bdb7a8",
            "windowColor": "#76726c",
            "alpha": 0.96
          },
          "layer": "world"
        },
        {
          "id": "giant-woman-body",
          "kind": "prop",
          "transform": {
            "x": 860,
            "y": 104,
            "width": 156,
            "height": 292
          },
          "visual": {
            "type": "rect",
            "color": "#d7be55",
            "alpha": 0.96
          },
          "layer": "actor"
        },
        {
          "id": "giant-woman-head",
          "kind": "prop",
          "transform": {
            "x": 890,
            "y": 40,
            "width": 96,
            "height": 96
          },
          "visual": {
            "type": "circle",
            "color": "#d9c2a7",
            "alpha": 0.98
          },
          "layer": "actor"
        },
        {
          "id": "giant-woman-sash",
          "kind": "prop",
          "transform": {
            "x": 930,
            "y": 176,
            "width": 44,
            "height": 148
          },
          "visual": {
            "type": "rect",
            "color": "#5fd06a",
            "alpha": 0.92,
            "glowAlpha": 0.68
          },
          "layer": "effect"
        },
        {
          "id": "giant-smoking-pipe",
          "kind": "prop",
          "transform": {
            "x": 842,
            "y": 138,
            "width": 78,
            "height": 8
          },
          "visual": {
            "type": "line",
            "color": "#4b3427",
            "alpha": 0.95
          },
          "layer": "actor"
        },
        {
          "id": "gap-smoke",
          "kind": "prop",
          "transform": {
            "x": 314,
            "y": 118,
            "width": 136,
            "height": 176
          },
          "visual": {
            "type": "particleField",
            "color": "#d6d1bf",
            "alpha": 0.18,
            "glowAlpha": 0.14
          },
          "layer": "effect"
        }
      ],
      "timelines": [
        {
          "id": "peek-the-gap",
          "duration": 3,
          "doneFlag": "peek-the-gap_done",
          "startMessage": "你躲到楼后，又忍不住从楼缝里窥探她。",
          "doneMessage": "她的烟雾被慢慢吐进楼与楼之间的缝隙，像在往校园的骨架里灌气。",
          "tracks": [
            {
              "entityId": "giant-woman-body",
              "delay": 0.1,
              "duration": 2.2,
              "ease": "outCubic",
              "to": {
                "x": 700,
                "y": 96,
                "width": 170,
                "height": 308,
                "rotation": 0
              }
            },
            {
              "entityId": "giant-woman-head",
              "delay": 0.1,
              "duration": 2.2,
              "ease": "outCubic",
              "to": {
                "x": 734,
                "y": 30,
                "width": 102,
                "height": 102,
                "rotation": 0
              }
            },
            {
              "entityId": "giant-woman-sash",
              "delay": 0.1,
              "duration": 2.2,
              "ease": "outCubic",
              "to": {
                "x": 778,
                "y": 168,
                "width": 48,
                "height": 160,
                "rotation": 0
              }
            },
            {
              "entityId": "giant-smoking-pipe",
              "delay": 0.1,
              "duration": 2.2,
              "ease": "outCubic",
              "to": {
                "x": 690,
                "y": 136,
                "width": 88,
                "height": 8,
                "rotation": 0
              }
            },
            {
              "entityId": "giant-woman-sash",
              "delay": 0.5,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.98,
                "glowAlpha": 0.84
              }
            },
            {
              "entityId": "gap-smoke",
              "delay": 0.8,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.74,
                "glowAlpha": 0.26
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "她僵笑着偏头，看向每一道楼缝，像在确认里面藏着谁。",
              "at": 1.4
            },
            {
              "type": "switchScene",
              "sceneId": "snow-rest-room",
              "message": "画面突然切断，像从一个梦层掉进另一条世界线。",
              "at": 2.8
            }
          ]
        }
      ]
    },
    {
      "id": "snow-rest-room",
      "entities": [
        {
          "id": "__backdrop-snow-rest-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#dfe6ef",
            "ground": "#cfd6de",
            "horizon": 0.58
          },
          "layer": "background"
        },
        {
          "id": "__ground-snow-rest-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 432,
            "width": 1280,
            "height": 108
          },
          "visual": {
            "type": "waterGround",
            "color": "#6d655f",
            "highlight": "#8e8680"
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
            "x": 118,
            "y": 364,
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
          "id": "rest-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 72,
            "width": 470,
            "height": 360
          },
          "visual": {
            "type": "roomInterior",
            "color": "#766d66",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "door-frame",
          "kind": "prop",
          "transform": {
            "x": 382,
            "y": 132,
            "width": 118,
            "height": 236
          },
          "visual": {
            "type": "framedOpening",
            "color": "#4b413a",
            "alpha": 1,
            "openAmount": 0.18
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reopen-door-to-snow",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "outside-yard",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 178,
            "width": 540,
            "height": 254
          },
          "visual": {
            "type": "yard",
            "color": "#d8dde3",
            "alpha": 0.9
          },
          "layer": "far"
        },
        {
          "id": "sapling-trunk",
          "kind": "prop",
          "transform": {
            "x": 646,
            "y": 268,
            "width": 8,
            "height": 92
          },
          "visual": {
            "type": "line",
            "color": "#6a5845",
            "alpha": 1
          },
          "layer": "actor"
        },
        {
          "id": "sapling-crown",
          "kind": "prop",
          "transform": {
            "x": 626,
            "y": 232,
            "width": 44,
            "height": 44
          },
          "visual": {
            "type": "circle",
            "color": "#e7edf2",
            "alpha": 0.92
          },
          "layer": "actor"
        },
        {
          "id": "snow-drift",
          "kind": "prop",
          "transform": {
            "x": 574,
            "y": 370,
            "width": 148,
            "height": 44
          },
          "visual": {
            "type": "rect",
            "color": "#eef3f7",
            "alpha": 0.42
          },
          "layer": "world"
        },
        {
          "id": "snowstorm",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 86,
            "width": 540,
            "height": 330
          },
          "visual": {
            "type": "particleField",
            "color": "#f5f8fb",
            "alpha": 0.06,
            "glowAlpha": 0.08
          },
          "layer": "effect"
        },
        {
          "id": "packing-machine",
          "kind": "prop",
          "transform": {
            "x": 458,
            "y": 352,
            "width": 88,
            "height": 54
          },
          "visual": {
            "type": "rect",
            "color": "#7d8a92",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "machine-handle",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 330,
            "width": 30,
            "height": 24
          },
          "visual": {
            "type": "signPost",
            "color": "#515b61",
            "alpha": 1
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "pack-snow-again",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "undo-the-loop_done"
          }
        },
        {
          "id": "undo-key",
          "kind": "prop",
          "transform": {
            "x": 238,
            "y": 300,
            "width": 62,
            "height": 24
          },
          "visual": {
            "type": "ticket",
            "color": "#d9d4c8",
            "alpha": 0.95,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "undo-the-loop",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "pack-snow-first-time_done"
          }
        },
        {
          "id": "cold-air",
          "kind": "prop",
          "transform": {
            "x": 402,
            "y": 122,
            "width": 186,
            "height": 252
          },
          "visual": {
            "type": "lightBeam",
            "color": "#e7f2ff",
            "alpha": 0.04
          },
          "layer": "effect"
        },
        {
          "id": "door-threshold",
          "kind": "prop",
          "transform": {
            "x": 392,
            "y": 368,
            "width": 90,
            "height": 48
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#8e857e",
            "alpha": 0.4
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "step-into-the-cold",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "pack-snow-again_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "reopen-door-to-snow",
          "duration": 2.4,
          "doneFlag": "reopen-door-to-snow_done",
          "startMessage": "你在休息室里再次把门打开。",
          "doneMessage": "树苗几乎没长大，门外却已风雪漫天，像千树万树梨花开。",
          "tracks": [
            {
              "entityId": "door-frame",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.92,
                "alpha": 1
              }
            },
            {
              "entityId": "snowstorm",
              "delay": 0.4,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.92,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "snow-drift",
              "delay": 0.6,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.76
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "树还是那棵小树，时间却像只落在天气上。",
              "at": 1
            }
          ]
        },
        {
          "id": "pack-snow-first-time",
          "duration": 2.2,
          "doneFlag": "pack-snow-first-time_done",
          "startMessage": "你推动机器，想把树苗周围的雪堆实。",
          "doneMessage": "机器带着雪地一起震动，树苗又被震倒了。",
          "tracks": [
            {
              "entityId": "packing-machine",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 548,
                "y": 352,
                "width": 88,
                "height": 54,
                "rotation": 0
              }
            },
            {
              "entityId": "snow-drift",
              "delay": 0.4,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 560,
                "y": 378,
                "width": 170,
                "height": 38,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-trunk",
              "delay": 0.8,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "x": 632,
                "y": 334,
                "width": 92,
                "height": 10,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-crown",
              "delay": 0.8,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "x": 708,
                "y": 314,
                "width": 34,
                "height": 34,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "震动不是只压实雪，它把根也一并摇松了。",
              "at": 1.3
            },
            {
              "type": "setFlag",
              "flag": "first_topple_seen",
              "at": 1.6
            }
          ]
        },
        {
          "id": "undo-the-loop",
          "duration": 1.3,
          "doneFlag": "undo-the-loop_done",
          "startMessage": "这一条世界线像电脑系统一样，你按下撤回键。",
          "doneMessage": "树苗与雪坑恢复原样，像刚才只是一次试运行。",
          "tracks": [
            {
              "entityId": "packing-machine",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 458,
                "y": 352,
                "width": 88,
                "height": 54,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-trunk",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 646,
                "y": 268,
                "width": 8,
                "height": 92,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-crown",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 626,
                "y": 232,
                "width": 44,
                "height": 44,
                "rotation": 0
              }
            },
            {
              "entityId": "snow-drift",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "to": {
                "x": 574,
                "y": 370,
                "width": 148,
                "height": 44,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "撤回很顺手，失败却没有减少一点。",
              "at": 0.7
            }
          ]
        },
        {
          "id": "pack-snow-again",
          "duration": 2,
          "doneFlag": "pack-snow-again_done",
          "startMessage": "你又试着去填补雪坑。",
          "doneMessage": "还是一样，雪地震动，树苗再次倒下，循环像被固定住了。",
          "tracks": [
            {
              "entityId": "packing-machine",
              "delay": 0.1,
              "duration": 0.9,
              "ease": "outCubic",
              "to": {
                "x": 556,
                "y": 352,
                "width": 88,
                "height": 54,
                "rotation": 0
              }
            },
            {
              "entityId": "snow-drift",
              "delay": 0.3,
              "duration": 0.7,
              "ease": "inOutSine",
              "to": {
                "x": 552,
                "y": 380,
                "width": 178,
                "height": 36,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-trunk",
              "delay": 0.7,
              "duration": 0.5,
              "ease": "outCubic",
              "to": {
                "x": 630,
                "y": 336,
                "width": 94,
                "height": 10,
                "rotation": 0
              }
            },
            {
              "entityId": "sapling-crown",
              "delay": 0.7,
              "duration": 0.5,
              "ease": "outCubic",
              "to": {
                "x": 710,
                "y": 316,
                "width": 34,
                "height": 34,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "你知道可以撤回，却依然先看见它倒下。",
              "at": 1.2
            }
          ]
        },
        {
          "id": "step-into-the-cold",
          "duration": 1.8,
          "doneFlag": "step-into-the-cold_done",
          "startMessage": "后来你不再修补，直接出了门。",
          "doneMessage": "冷空气猛地压来，你跪进雪里。",
          "tracks": [
            {
              "entityId": "door-frame",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "cold-air",
              "delay": 0.1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.82
              }
            },
            {
              "entityId": "snowstorm",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.24
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "不是摔倒，更像身体被外面的寒意强行按低了一截。",
              "at": 1
            }
          ]
        }
      ]
    }
  ]
};
