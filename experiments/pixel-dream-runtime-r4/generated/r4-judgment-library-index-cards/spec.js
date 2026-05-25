export const generatedR4Spec = {
  "id": "r4-judgment-library-index-cards",
  "title": "无光白昼的索引卡盒",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "library-floor",
  "initialMessage": "白天的图书馆里没有一束阳光。矮书架像儿童家具。桌上的木制索引卡盒在等你。",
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
      "id": "library-floor",
      "entities": [
        {
          "id": "__backdrop-library-floor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#d9dde3",
            "ground": "#5b5048",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-library-floor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#5b5048",
            "highlight": "#8a7b70"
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
            "y": 70,
            "width": 1280,
            "height": 300
          },
          "visual": {
            "type": "libraryWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "shelf-row",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 300,
            "width": 430,
            "height": 110
          },
          "visual": {
            "type": "shelfRow",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "density": 0
          },
          "layer": "far",
          "parallax": 0.34
        },
        {
          "id": "left-shelf",
          "kind": "solid",
          "transform": {
            "x": 120,
            "y": 318,
            "width": 190,
            "height": 90
          },
          "visual": {
            "type": "lowShelf",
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
          "id": "table",
          "kind": "solid",
          "transform": {
            "x": 420,
            "y": 318,
            "width": 260,
            "height": 130
          },
          "visual": {
            "type": "indexTable",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "density": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "card-box",
          "kind": "prop",
          "transform": {
            "x": 488,
            "y": 252,
            "width": 124,
            "height": 66
          },
          "visual": {
            "type": "cardBox",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.18
          },
          "layer": "actor"
        },
        {
          "id": "card-1",
          "kind": "prop",
          "transform": {
            "x": 502,
            "y": 230,
            "width": 18,
            "height": 64
          },
          "visual": {
            "type": "indexCard",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08,
            "density": 0.18
          },
          "layer": "actor"
        },
        {
          "id": "card-2",
          "kind": "prop",
          "transform": {
            "x": 526,
            "y": 232,
            "width": 18,
            "height": 62
          },
          "visual": {
            "type": "indexCard",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.04,
            "density": 0.3
          },
          "layer": "actor"
        },
        {
          "id": "card-1-tab",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 294,
            "width": 22,
            "height": 42
          },
          "visual": {
            "type": "cardPullTab",
            "color": "#ffffff",
            "alpha": 1,
            "linkHeight": 42,
            "tilt": -0.04
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "pull-first-card",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "card-2-tab",
          "kind": "prop",
          "transform": {
            "x": 524,
            "y": 294,
            "width": 22,
            "height": 40
          },
          "visual": {
            "type": "cardPullTab",
            "color": "#ffffff",
            "alpha": 1,
            "linkHeight": 40,
            "tilt": 0.03
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "pull-second-card",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "pull-first-card_done"
          }
        },
        {
          "id": "closed-card-lid",
          "kind": "prop",
          "transform": {
            "x": 486,
            "y": 246,
            "width": 128,
            "height": 12
          },
          "visual": {
            "type": "boxLid",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "foreground"
        },
        {
          "id": "under-table-slit",
          "kind": "prop",
          "transform": {
            "x": 452,
            "y": 426,
            "width": 196,
            "height": 18
          },
          "visual": {
            "type": "floorSlit",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "effect"
        },
        {
          "id": "table-shadow-front",
          "kind": "prop",
          "transform": {
            "x": 430,
            "y": 410,
            "width": 240,
            "height": 24
          },
          "visual": {
            "type": "tableFrontShadow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "pull-first-card",
          "duration": 1.8,
          "doneFlag": "pull-first-card_done",
          "startMessage": "你抽出第一张卡片。卡面没有字，只有被压出的凹痕。",
          "doneMessage": "远处一整排书脊同时向内凹下去，像被看不见的手按了一下。",
          "tracks": [
            {
              "entityId": "card-1",
              "delay": 0,
              "duration": 0.9,
              "ease": "outCubic",
              "to": {
                "x": 458,
                "y": 214,
                "width": 18,
                "height": 64,
                "rotation": -8
              }
            },
            {
              "entityId": "card-1-tab",
              "delay": 0,
              "duration": 0.9,
              "ease": "outCubic",
              "to": {
                "x": 456,
                "y": 278,
                "width": 22,
                "height": 42,
                "rotation": -8
              }
            },
            {
              "entityId": "card-1",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.22,
                "alpha": 1,
                "density": 0.22
              }
            },
            {
              "entityId": "card-1-tab",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "linkHeight": 0,
                "tilt": -0.16,
                "alpha": 0.7
              }
            },
            {
              "entityId": "shelf-row",
              "delay": 0.35,
              "duration": 0.95,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "density": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "first_card_pulled",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "那些凹痕像目录，又像审问留下的压印。",
              "at": 1.15
            }
          ]
        },
        {
          "id": "pull-second-card",
          "duration": 2.1,
          "doneFlag": "pull-second-card_done",
          "startMessage": "你再抽出第二张卡片。",
          "doneMessage": "桌面的木纹重新排列，像一张楼层平面图，但每个房间都没有门。",
          "tracks": [
            {
              "entityId": "card-2",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 548,
                "y": 212,
                "width": 18,
                "height": 62,
                "rotation": 7
              }
            },
            {
              "entityId": "card-2-tab",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 546,
                "y": 274,
                "width": 22,
                "height": 40,
                "rotation": 7
              }
            },
            {
              "entityId": "card-2",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.24,
                "alpha": 1,
                "density": 0.95
              }
            },
            {
              "entityId": "card-2-tab",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "linkHeight": 0,
                "tilt": 0.16,
                "alpha": 0.7
              }
            },
            {
              "entityId": "table",
              "delay": 0.3,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "density": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "second_card_pulled",
              "at": 0.25
            },
            {
              "type": "switchScene",
              "sceneId": "floor-plan-space",
              "message": "木纹已经不像木纹了。",
              "at": 1.7
            }
          ]
        }
      ]
    },
    {
      "id": "floor-plan-space",
      "entities": [
        {
          "id": "__backdrop-floor-plan-space",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#d7dadf",
            "ground": "#5b5048",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-floor-plan-space",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#5b5048",
            "highlight": "#8a7b70"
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
          "id": "back-wall-2",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 70,
            "width": 1280,
            "height": 300
          },
          "visual": {
            "type": "libraryWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "shelf-row-quiet",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 300,
            "width": 430,
            "height": 110
          },
          "visual": {
            "type": "shelfRow",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.16,
            "density": 0
          },
          "layer": "far",
          "parallax": 0.34
        },
        {
          "id": "left-shelf-2",
          "kind": "solid",
          "transform": {
            "x": 120,
            "y": 318,
            "width": 190,
            "height": 90
          },
          "visual": {
            "type": "lowShelf",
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
          "id": "table-2",
          "kind": "solid",
          "transform": {
            "x": 420,
            "y": 318,
            "width": 260,
            "height": 130
          },
          "visual": {
            "type": "indexTable",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "density": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "card-box-2",
          "kind": "prop",
          "transform": {
            "x": 488,
            "y": 252,
            "width": 124,
            "height": 66
          },
          "visual": {
            "type": "cardBox",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.2
          },
          "layer": "actor"
        },
        {
          "id": "card-1-spent",
          "kind": "prop",
          "transform": {
            "x": 502,
            "y": 230,
            "width": 18,
            "height": 64
          },
          "visual": {
            "type": "indexCard",
            "color": "#ffffff",
            "alpha": 0.35,
            "glowAlpha": 0,
            "density": 0.18
          },
          "layer": "actor"
        },
        {
          "id": "card-2-live",
          "kind": "prop",
          "transform": {
            "x": 526,
            "y": 232,
            "width": 18,
            "height": 62
          },
          "visual": {
            "type": "indexCard",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.12,
            "density": 0.78
          },
          "layer": "actor"
        },
        {
          "id": "card-box-latch",
          "kind": "prop",
          "transform": {
            "x": 540,
            "y": 314,
            "width": 20,
            "height": 34
          },
          "visual": {
            "type": "boxLatch",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1
          },
          "layer": "actor",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "box-closes",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "pull-second-card_done"
          }
        },
        {
          "id": "closed-card-lid-2",
          "kind": "prop",
          "transform": {
            "x": 486,
            "y": 246,
            "width": 128,
            "height": 12
          },
          "visual": {
            "type": "boxLid",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "foreground"
        },
        {
          "id": "under-table-slit-2",
          "kind": "prop",
          "transform": {
            "x": 452,
            "y": 426,
            "width": 196,
            "height": 18
          },
          "visual": {
            "type": "floorSlit",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "effect"
        },
        {
          "id": "table-shadow-front-2",
          "kind": "prop",
          "transform": {
            "x": 430,
            "y": 410,
            "width": 240,
            "height": 24
          },
          "visual": {
            "type": "tableFrontShadow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "box-closes",
          "duration": 2.3,
          "doneFlag": "box-closes_done",
          "startMessage": "卡盒忽然自己合上。",
          "doneMessage": "桌子下方传来翻书声，像有人在地板里面查你。",
          "tracks": [
            {
              "entityId": "card-box-latch",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0,
                "alpha": 0.85
              }
            },
            {
              "entityId": "card-box-2",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0
              }
            },
            {
              "entityId": "card-1-spent",
              "delay": 0.05,
              "duration": 0.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "card-2-live",
              "delay": 0.05,
              "duration": 0.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "closed-card-lid-2",
              "delay": 0.15,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1
              }
            },
            {
              "entityId": "under-table-slit-2",
              "delay": 0.75,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.28,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "box_closed",
              "at": 0.2
            },
            {
              "type": "setFlag",
              "flag": "floor_searching",
              "at": 0.95
            },
            {
              "type": "message",
              "message": "翻页声在木地板下面，一页页对照你。",
              "at": 1.35
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
