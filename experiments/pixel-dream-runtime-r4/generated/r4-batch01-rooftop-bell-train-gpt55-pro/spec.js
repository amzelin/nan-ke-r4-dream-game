export const generatedR4Spec = {
  "id": "r4-batch01-rooftop-bell-train-gpt55-pro",
  "title": "楼顶铜铃与无轨列车",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "rooftop",
  "initialMessage": "老小区的楼顶很低，白床单挂满铁丝。远处一列没有轨道的火车贴着天空边缘开过。中央那只旧铜铃像是在等你靠近。",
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
      "id": "rooftop",
      "entities": [
        {
          "id": "__backdrop-rooftop",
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
          "id": "__ground-rooftop",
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
          "id": "distant-sky-train",
          "kind": "prop",
          "transform": {
            "x": 650,
            "y": 82,
            "width": 390,
            "height": 54
          },
          "visual": {
            "type": "skyTrain",
            "color": "#ffffff",
            "alpha": 0.82,
            "speed": 1
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "left-roof-block",
          "kind": "solid",
          "transform": {
            "x": 20,
            "y": 328,
            "width": 150,
            "height": 120
          },
          "visual": {
            "type": "roofBlock",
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
          "id": "right-roof-block",
          "kind": "solid",
          "transform": {
            "x": 1110,
            "y": 330,
            "width": 130,
            "height": 118
          },
          "visual": {
            "type": "roofBlock",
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
          "id": "roof-water-tank",
          "kind": "solid",
          "transform": {
            "x": 920,
            "y": 268,
            "width": 110,
            "height": 180
          },
          "visual": {
            "type": "waterTank",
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
          "id": "laundry-wire-a",
          "kind": "prop",
          "transform": {
            "x": 178,
            "y": 176,
            "width": 708,
            "height": 18
          },
          "visual": {
            "type": "laundryWire",
            "color": "#ffffff",
            "alpha": 1,
            "sag": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "laundry-wire-b",
          "kind": "prop",
          "transform": {
            "x": 225,
            "y": 230,
            "width": 650,
            "height": 18
          },
          "visual": {
            "type": "laundryWire",
            "color": "#ffffff",
            "alpha": 1,
            "sag": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "white-sheets-front",
          "kind": "prop",
          "transform": {
            "x": 210,
            "y": 185,
            "width": 590,
            "height": 230
          },
          "visual": {
            "type": "rooftopSheets",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "shadowSwing": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "white-sheets-back",
          "kind": "prop",
          "transform": {
            "x": 360,
            "y": 238,
            "width": 485,
            "height": 178
          },
          "visual": {
            "type": "rooftopSheetsBack",
            "color": "#ffffff",
            "alpha": 0.82,
            "openAmount": 0,
            "shadowSwing": 0
          },
          "layer": "far",
          "parallax": 0.82
        },
        {
          "id": "old-copper-bell",
          "kind": "prop",
          "transform": {
            "x": 590,
            "y": 206,
            "width": 76,
            "height": 112
          },
          "visual": {
            "type": "oldCopperBell",
            "color": "#ffffff",
            "alpha": 1,
            "swing": 0,
            "glowAlpha": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "bell-stirs-sheets",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "carriage-door",
          "kind": "prop",
          "transform": {
            "x": 585,
            "y": 254,
            "width": 128,
            "height": 164
          },
          "visual": {
            "type": "revealedCarriageDoor",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-empty-carriage",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "bell-stirs-sheets_done"
          }
        },
        {
          "id": "roof-foreground-lines",
          "kind": "prop",
          "transform": {
            "x": 160,
            "y": 150,
            "width": 790,
            "height": 308
          },
          "visual": {
            "type": "foregroundClothesPins",
            "color": "#ffffff",
            "alpha": 1,
            "swing": 0
          },
          "layer": "foreground",
          "parallax": 1.08
        }
      ],
      "timelines": [
        {
          "id": "bell-stirs-sheets",
          "duration": 2.2,
          "doneFlag": "bell-stirs-sheets_done",
          "startMessage": "你靠近旧铜铃，它没有被碰到，却自己轻轻摆起来。",
          "doneMessage": "铜铃一响，床单上的影子像被另一阵风拉走，几张白床单掀开了。",
          "tracks": [
            {
              "entityId": "old-copper-bell",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "swing": 1,
                "glowAlpha": 0.55
              }
            },
            {
              "entityId": "roof-foreground-lines",
              "delay": 0.15,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "swing": 1
              }
            },
            {
              "entityId": "white-sheets-front",
              "delay": 0.35,
              "duration": 1.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "shadowSwing": 1
              }
            },
            {
              "entityId": "white-sheets-back",
              "delay": 0.45,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "shadowSwing": 1
              }
            },
            {
              "entityId": "carriage-door",
              "delay": 0.65,
              "duration": 1.15,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_rung",
              "at": 0.15
            },
            {
              "type": "message",
              "message": "床单后面不是墙，是一节空车厢的门。",
              "at": 1.65
            }
          ]
        },
        {
          "id": "enter-empty-carriage",
          "duration": 1.1,
          "doneFlag": "enter-empty-carriage_done",
          "startMessage": "你走进床单后露出的车厢门。",
          "doneMessage": "车厢里空着，扶手仍然像晾衣绳。窗外的楼顶开始慢慢后退。",
          "tracks": [
            {
              "entityId": "carriage-door",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 2
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_carriage",
              "at": 0.15
            },
            {
              "type": "switchScene",
              "sceneId": "empty-carriage",
              "message": "你站在空车厢里。扶手还是铁丝晾衣绳，窗外的楼顶慢慢退远。",
              "at": 0.85
            }
          ]
        }
      ]
    },
    {
      "id": "empty-carriage",
      "entities": [
        {
          "id": "__backdrop-empty-carriage",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#0b1220",
            "ground": "#111827",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-empty-carriage",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#111827",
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
            "x": 118,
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
          "id": "train-cabin",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 68,
            "width": 1280,
            "height": 382
          },
          "visual": {
            "type": "trainCabinWithWindows",
            "color": "#ffffff",
            "alpha": 1,
            "driftX": 1
          },
          "layer": "background",
          "parallax": 1
        },
        {
          "id": "train-floor-shadow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 418,
            "width": 1280,
            "height": 30
          },
          "visual": {
            "type": "carriageFloorShadow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "carriage-clothesline-rail",
          "kind": "prop",
          "transform": {
            "x": 190,
            "y": 132,
            "width": 900,
            "height": 34
          },
          "visual": {
            "type": "trainClotheslineRail",
            "color": "#ffffff",
            "alpha": 1,
            "swing": 1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-rail-memory",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "hanging-empty-sheets",
          "kind": "prop",
          "transform": {
            "x": 290,
            "y": 160,
            "width": 620,
            "height": 190
          },
          "visual": {
            "type": "trainHangingSheets",
            "color": "#ffffff",
            "alpha": 0.92,
            "swing": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "empty-seat-left",
          "kind": "solid",
          "transform": {
            "x": 205,
            "y": 350,
            "width": 230,
            "height": 98
          },
          "visual": {
            "type": "emptyCarriageSeat",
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
          "id": "empty-seat-right",
          "kind": "solid",
          "transform": {
            "x": 850,
            "y": 350,
            "width": 230,
            "height": 98
          },
          "visual": {
            "type": "emptyCarriageSeat",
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
          "id": "window-glass-foreground",
          "kind": "prop",
          "transform": {
            "x": 108,
            "y": 98,
            "width": 1064,
            "height": 256
          },
          "visual": {
            "type": "softWindowGlass",
            "color": "#ffffff",
            "alpha": 0.35
          },
          "layer": "foreground",
          "parallax": 1.02
        }
      ],
      "timelines": [
        {
          "id": "touch-rail-memory",
          "duration": 1.6,
          "doneFlag": "touch-rail-memory_done",
          "startMessage": "你抬手碰到扶手，它摸起来还是楼顶晒衣服的铁丝。",
          "doneMessage": "车厢没有人回答，只剩窗外老楼顶一排排向后退。",
          "tracks": [
            {
              "entityId": "carriage-clothesline-rail",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "swing": 2
              }
            },
            {
              "entityId": "train-cabin",
              "delay": 0,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "driftX": 2
              }
            },
            {
              "entityId": "hanging-empty-sheets",
              "delay": 0.1,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "swing": 2
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "rail_touched",
              "at": 0.1
            },
            {
              "type": "message",
              "message": "扶手和晾衣绳没有区别，像整座楼顶被悄悄拉进了车厢。",
              "at": 1.15
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
