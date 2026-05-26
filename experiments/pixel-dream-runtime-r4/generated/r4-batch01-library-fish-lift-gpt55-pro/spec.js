export const generatedR4Spec = {
  "id": "r4-batch01-library-fish-lift-gpt55-pro",
  "title": "夜图书馆的鱼鳞书与窄电梯",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-library",
  "initialMessage": "夜里的图书馆很潮。借书台上的湿书在暗处泛着水光。",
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
      "id": "night-library",
      "entities": [
        {
          "id": "__backdrop-night-library",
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
            "ground": "#111827",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-night-library",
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
            "highlight": "#334155"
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
          "id": "library-dark",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "libraryBackdrop",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "far-shelves-left",
          "kind": "prop",
          "transform": {
            "x": 30,
            "y": 70,
            "width": 360,
            "height": 350
          },
          "visual": {
            "type": "tallShelves",
            "color": "#ffffff",
            "alpha": 0.82,
            "density": 0.45
          },
          "layer": "far",
          "parallax": 0.35
        },
        {
          "id": "far-shelves-right",
          "kind": "prop",
          "transform": {
            "x": 720,
            "y": 62,
            "width": 440,
            "height": 360
          },
          "visual": {
            "type": "tallShelves",
            "color": "#ffffff",
            "alpha": 0.78,
            "density": 0.55
          },
          "layer": "far",
          "parallax": 0.35
        },
        {
          "id": "water-shadow-floor",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 394,
            "width": 660,
            "height": 52
          },
          "visual": {
            "type": "waterShadow",
            "color": "#ffffff",
            "alpha": 0.2,
            "density": 0.15,
            "driftX": 0,
            "speed": 0.6
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "return-desk",
          "kind": "solid",
          "transform": {
            "x": 210,
            "y": 302,
            "width": 360,
            "height": 90
          },
          "visual": {
            "type": "readingDesk",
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
          "id": "wet-book-pile",
          "kind": "prop",
          "transform": {
            "x": 252,
            "y": 244,
            "width": 250,
            "height": 72
          },
          "visual": {
            "type": "wetBooks",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.15,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "wet-book-drips",
          "kind": "prop",
          "transform": {
            "x": 258,
            "y": 318,
            "width": 238,
            "height": 104
          },
          "visual": {
            "type": "wetBookDrips",
            "color": "#ffffff",
            "alpha": 0.75,
            "density": 0.2,
            "glowAlpha": 0.04
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "wet-books-breathe",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "untitled-book",
          "kind": "prop",
          "transform": {
            "x": 515,
            "y": 263,
            "width": 72,
            "height": 48
          },
          "visual": {
            "type": "untitledBook",
            "color": "#ffffff",
            "alpha": 0.88,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "untitled-book-ribbon",
          "kind": "prop",
          "transform": {
            "x": 544,
            "y": 302,
            "width": 22,
            "height": 118
          },
          "visual": {
            "type": "bookRibbon",
            "color": "#ffffff",
            "alpha": 0.9,
            "openAmount": 0,
            "glowAlpha": 0.08
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "fish-scale-pages",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "wet-books-breathe_done"
          }
        },
        {
          "id": "librarian",
          "kind": "prop",
          "transform": {
            "x": 620,
            "y": 206,
            "width": 92,
            "height": 192
          },
          "visual": {
            "type": "facelessLibrarian",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "librarian-bookmark",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "fish-scale-pages_done"
          }
        },
        {
          "id": "bookmark",
          "kind": "prop",
          "transform": {
            "x": 690,
            "y": 272,
            "width": 30,
            "height": 72
          },
          "visual": {
            "type": "bookmark",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.2,
            "openAmount": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "inner-shelf-elevator",
          "kind": "solid",
          "transform": {
            "x": 890,
            "y": 74,
            "width": 260,
            "height": 366
          },
          "visual": {
            "type": "elevatorShelf",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "narrow-elevator-opens",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "librarian-bookmark_done"
          }
        },
        {
          "id": "elevator-threshold",
          "kind": "platform",
          "transform": {
            "x": 980,
            "y": 424,
            "width": 82,
            "height": 10
          },
          "visual": {
            "type": "elevatorThreshold",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "foreground-dust",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "libraryDust",
            "color": "#ffffff",
            "alpha": 0.35,
            "density": 0.4
          },
          "layer": "effect",
          "parallax": 0.15
        }
      ],
      "timelines": [
        {
          "id": "wet-books-breathe",
          "duration": 1.4,
          "doneFlag": "wet-books-breathe_done",
          "startMessage": "你碰到从湿书堆垂到桌边的冷水线，书脊之间咕噜一声，像有人在书架深处换气。",
          "doneMessage": "书脊缝里升起细小气泡，借书台边缘开始滴水。",
          "tracks": [
            {
              "entityId": "wet-book-pile",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "wet-book-drips",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "water-shadow-floor",
              "delay": 0.25,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.38,
                "density": 0.55,
                "speed": 1.1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "wet_books_awake",
              "at": 0.1
            }
          ]
        },
        {
          "id": "fish-scale-pages",
          "duration": 1.6,
          "doneFlag": "fish-scale-pages_done",
          "startMessage": "你拉住那本没有标题的书垂下来的湿书带。它没有字，只有一层层冷亮的页。",
          "doneMessage": "书页忽然变成鱼鳞般翻动，地板的影子也跟着起伏。",
          "tracks": [
            {
              "entityId": "untitled-book-ribbon",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.6
              }
            },
            {
              "entityId": "untitled-book-ribbon",
              "delay": 0.1,
              "duration": 0.6,
              "ease": "outCubic",
              "to": {
                "x": 550,
                "y": 304,
                "width": 18,
                "height": 116,
                "rotation": 0
              }
            },
            {
              "entityId": "untitled-book",
              "delay": 0.12,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 498,
                "y": 238,
                "width": 108,
                "height": 66,
                "rotation": 0
              }
            },
            {
              "entityId": "untitled-book",
              "delay": 0.15,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.75
              }
            },
            {
              "entityId": "water-shadow-floor",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.7,
                "density": 1,
                "driftX": 1,
                "speed": 1.8
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "fish_pages_open",
              "at": 0.3
            }
          ]
        },
        {
          "id": "librarian-bookmark",
          "duration": 1.5,
          "doneFlag": "librarian-bookmark_done",
          "startMessage": "没有脸的图书管理员抬起手，袖口像一块干燥的黑布。",
          "doneMessage": "一枚细长书签被递到你面前，绿光在纸边上停住。",
          "tracks": [
            {
              "entityId": "librarian",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "bookmark",
              "delay": 0.35,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.85,
                "openAmount": 1
              }
            },
            {
              "entityId": "bookmark",
              "delay": 0.45,
              "duration": 0.75,
              "ease": "inOutSine",
              "to": {
                "x": 735,
                "y": 318,
                "width": 30,
                "height": 72,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bookmark_given",
              "at": 0.8
            }
          ]
        },
        {
          "id": "narrow-elevator-opens",
          "duration": 1.8,
          "doneFlag": "narrow-elevator-opens_done",
          "startMessage": "你拿着书签靠近最里面的书架。书脊忽然向两边缩窄。",
          "doneMessage": "书架中间打开一扇很窄的电梯门，里面亮着绿色的楼层数字。",
          "tracks": [
            {
              "entityId": "inner-shelf-elevator",
              "delay": 0,
              "duration": 1.2,
              "ease": "outCubic",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "elevator-threshold",
              "delay": 0.92,
              "duration": 0.36,
              "ease": "outCubic",
              "to": {
                "x": 980,
                "y": 398,
                "width": 82,
                "height": 22,
                "rotation": 0
              }
            },
            {
              "entityId": "elevator-threshold",
              "delay": 0.92,
              "duration": 0.36,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.65
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "elevator_opened",
              "at": 0.45
            },
            {
              "type": "enableBody",
              "entityId": "elevator-threshold",
              "at": 1.34
            },
            {
              "type": "message",
              "message": "绿色数字没有显示楼层，只像水下的标记一样一格格亮起。",
              "at": 1.35
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
