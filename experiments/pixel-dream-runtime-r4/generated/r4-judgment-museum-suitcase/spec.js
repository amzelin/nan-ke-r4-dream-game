export const generatedR4Spec = {
  "id": "r4-judgment-museum-suitcase",
  "title": "闭馆前的行李箱",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "museum-hall",
  "initialMessage": "快闭馆的展厅里没有游客。玻璃柜里摆着旧行李箱，卡片上的字像被擦掉了，只剩压痕。",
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
      "id": "museum-hall",
      "entities": [
        {
          "id": "__backdrop-museum-hall",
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
          "id": "__ground-museum-hall",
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
          "id": "hall-back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 408
          },
          "visual": {
            "type": "museumWall",
            "color": "#ffffff",
            "alpha": 1,
            "panels": 6,
            "density": 0.2
          },
          "layer": "background",
          "parallax": 0.05
        },
        {
          "id": "hall-floor-reflection",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "museumFloor",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08
          },
          "layer": "world"
        },
        {
          "id": "case-1",
          "kind": "prop",
          "transform": {
            "x": 130,
            "y": 190,
            "width": 220,
            "height": 180
          },
          "visual": {
            "type": "glassCase",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.12,
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "case-1-suitcase",
          "kind": "prop",
          "transform": {
            "x": 165,
            "y": 255,
            "width": 120,
            "height": 62
          },
          "visual": {
            "type": "suitcaseBrown",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.2
          },
          "layer": "world"
        },
        {
          "id": "case-1-card",
          "kind": "prop",
          "transform": {
            "x": 205,
            "y": 334,
            "width": 58,
            "height": 18
          },
          "visual": {
            "type": "blankCard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08
          },
          "layer": "world"
        },
        {
          "id": "case-2",
          "kind": "prop",
          "transform": {
            "x": 400,
            "y": 176,
            "width": 240,
            "height": 194
          },
          "visual": {
            "type": "glassCase",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.12,
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "case-2-suitcase",
          "kind": "prop",
          "transform": {
            "x": 445,
            "y": 246,
            "width": 132,
            "height": 66
          },
          "visual": {
            "type": "suitcaseGray",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.18
          },
          "layer": "world"
        },
        {
          "id": "case-2-card",
          "kind": "prop",
          "transform": {
            "x": 492,
            "y": 330,
            "width": 60,
            "height": 18
          },
          "visual": {
            "type": "blankCard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08
          },
          "layer": "world"
        },
        {
          "id": "case-3",
          "kind": "prop",
          "transform": {
            "x": 728,
            "y": 156,
            "width": 290,
            "height": 230
          },
          "visual": {
            "type": "glassCase",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.16,
            "openAmount": 0
          },
          "layer": "world"
        },
        {
          "id": "black-suitcase",
          "kind": "prop",
          "transform": {
            "x": 788,
            "y": 248,
            "width": 168,
            "height": 76
          },
          "visual": {
            "type": "breathingSuitcase",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0,
            "density": 0.22
          },
          "layer": "world"
        },
        {
          "id": "blank-card",
          "kind": "prop",
          "transform": {
            "x": 842,
            "y": 340,
            "width": 68,
            "height": 20
          },
          "visual": {
            "type": "blankCard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.05,
            "glowAlpha": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-card-numbers",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-reflection-turns_done"
          }
        },
        {
          "id": "display-glass",
          "kind": "prop",
          "transform": {
            "x": 728,
            "y": 156,
            "width": 290,
            "height": 230
          },
          "visual": {
            "type": "reflectiveMuseumGlass",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.2
          },
          "layer": "foreground",
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "beat-touch-glass",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "beat-reflection-turns",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "beat-touch-glass_done"
            }
          ]
        },
        {
          "id": "ceiling-lights",
          "kind": "prop",
          "transform": {
            "x": 60,
            "y": 54,
            "width": 1100,
            "height": 80
          },
          "visual": {
            "type": "ceilingLights",
            "color": "#ffffff",
            "alpha": 1,
            "segments": 6,
            "openAmount": 1
          },
          "layer": "far",
          "parallax": 0.12
        },
        {
          "id": "light-pull-cord",
          "kind": "prop",
          "transform": {
            "x": 868,
            "y": 134,
            "width": 28,
            "height": 264
          },
          "visual": {
            "type": "lightPullCord",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08,
            "openAmount": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-lights-dim",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-card-numbers_done"
          }
        },
        {
          "id": "far-door",
          "kind": "prop",
          "transform": {
            "x": 1130,
            "y": 138,
            "width": 90,
            "height": 210
          },
          "visual": {
            "type": "closedMuseumDoor",
            "color": "#ffffff",
            "alpha": 0.8
          },
          "layer": "far",
          "parallax": 0.2
        }
      ],
      "timelines": [
        {
          "id": "beat-touch-glass",
          "duration": 1.6,
          "doneFlag": "beat-touch-glass_done",
          "startMessage": "你把手贴上最里面那只玻璃柜。",
          "doneMessage": "玻璃里的你慢了半拍，才把手抬起来。",
          "tracks": [
            {
              "entityId": "display-glass",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.45,
                "openAmount": 1
              }
            },
            {
              "entityId": "black-suitcase",
              "delay": 0.15,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.55
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "glass_touched",
              "at": 0
            },
            {
              "type": "message",
              "message": "黑色行李箱像里面有人翻了个身，慢慢鼓起。",
              "at": 0.8
            }
          ]
        },
        {
          "id": "beat-reflection-turns",
          "duration": 1.8,
          "doneFlag": "beat-reflection-turns_done",
          "startMessage": "倒影忽然不再跟着你。",
          "doneMessage": "它转过身，去读那张空白卡片。",
          "tracks": [
            {
              "entityId": "display-glass",
              "delay": 0,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.62
              }
            },
            {
              "entityId": "blank-card",
              "delay": 0.7,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "reflection_turns",
              "at": 0
            },
            {
              "type": "message",
              "message": "你看见玻璃里的那个人影离开你的手势，向卡片侧过去。",
              "at": 0.95
            }
          ]
        },
        {
          "id": "beat-card-numbers",
          "duration": 1.7,
          "doneFlag": "beat-card-numbers_done",
          "startMessage": "卡片上的压痕开始聚拢。",
          "doneMessage": "那不是文字，是一排很小的门牌号。",
          "tracks": [
            {
              "entityId": "blank-card",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "display-glass",
              "delay": 0.1,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1.2
              }
            },
            {
              "entityId": "light-pull-cord",
              "delay": 0.4,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.32,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "card_numbers",
              "at": 0
            },
            {
              "type": "message",
              "message": "浅浅的压痕一格一格亮起，像小门牌。",
              "at": 0.9
            }
          ]
        },
        {
          "id": "beat-lights-dim",
          "duration": 2.4,
          "doneFlag": "beat-lights-dim_done",
          "startMessage": "你伸手碰到垂下的灯绳，展厅的灯一盏一盏变暗。",
          "doneMessage": "最后只剩那只黑色行李箱的缝里透出黄色的光。",
          "tracks": [
            {
              "entityId": "light-pull-cord",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.35,
                "glowAlpha": 0.16
              }
            },
            {
              "entityId": "ceiling-lights",
              "delay": 0.1,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0,
                "alpha": 0.22
              }
            },
            {
              "entityId": "hall-back-wall",
              "delay": 0.4,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.45
              }
            },
            {
              "entityId": "black-suitcase",
              "delay": 1.1,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.16,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "display-glass",
              "delay": 1.2,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.3
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "lights_dim",
              "at": 0
            },
            {
              "type": "message",
              "message": "黄光从箱缝里细细地漏出来。",
              "at": 1.9
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
