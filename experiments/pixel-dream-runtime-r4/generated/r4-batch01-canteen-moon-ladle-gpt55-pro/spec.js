export const generatedR4Spec = {
  "id": "r4-batch01-canteen-moon-ladle-gpt55-pro",
  "title": "小学食堂的月亮汤勺",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "primary-canteen",
  "initialMessage": "你站在小学食堂长长的队尾。前面每只碗里都盛着黑色夜空，窗口里一把大铁勺正压着锅里的小月亮。",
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
      "id": "primary-canteen",
      "entities": [
        {
          "id": "__backdrop-primary-canteen",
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
          "id": "__ground-primary-canteen",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#334155",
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
          "id": "canteen-serving-hatch",
          "kind": "prop",
          "transform": {
            "x": 372,
            "y": 92,
            "width": 560,
            "height": 245
          },
          "visual": {
            "type": "servingHatch",
            "color": "#ffffff",
            "alpha": 1,
            "steam": 0.35
          },
          "layer": "far",
          "parallax": 0.72
        },
        {
          "id": "canteen-counter",
          "kind": "solid",
          "transform": {
            "x": 350,
            "y": 322,
            "width": 600,
            "height": 42
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#6b7280",
            "alpha": 1,
            "highlight": "#e5e7eb"
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "long-queue-night-bowls",
          "kind": "prop",
          "transform": {
            "x": 42,
            "y": 294,
            "width": 315,
            "height": 126
          },
          "visual": {
            "type": "queueNightBowls",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "wall-menu-losing-lines",
          "kind": "prop",
          "transform": {
            "x": 124,
            "y": 92,
            "width": 218,
            "height": 186
          },
          "visual": {
            "type": "vanishingMenu",
            "color": "#ffffff",
            "alpha": 1,
            "rows": 7,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "soup-cauldron-moon",
          "kind": "prop",
          "transform": {
            "x": 575,
            "y": 236,
            "width": 205,
            "height": 102
          },
          "visual": {
            "type": "moonSoupCauldron",
            "color": "#ffffff",
            "alpha": 1,
            "stir": 0,
            "moonLift": 0,
            "glowAlpha": 0.35
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "huge-iron-ladle",
          "kind": "prop",
          "transform": {
            "x": 625,
            "y": 148,
            "width": 150,
            "height": 164
          },
          "visual": {
            "type": "hugeIronLadle",
            "color": "#ffffff",
            "alpha": 1,
            "spin": 0,
            "glowAlpha": 0.15
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "reachable-ladle-handle",
          "kind": "prop",
          "transform": {
            "x": 548,
            "y": 288,
            "width": 82,
            "height": 132
          },
          "visual": {
            "type": "ladleHandleGrip",
            "color": "#ffffff",
            "alpha": 1,
            "pull": 0,
            "glowAlpha": 0.08
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "stir-ladle-erases-menu",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "black-sky-bowl-at-window",
          "kind": "prop",
          "transform": {
            "x": 806,
            "y": 266,
            "width": 86,
            "height": 58
          },
          "visual": {
            "type": "servingBowlNight",
            "color": "#ffffff",
            "alpha": 1,
            "full": 0,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "receive-bowl-moon-rises",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "stir-ladle-erases-menu_done"
          }
        },
        {
          "id": "canteen-ceiling-lamps",
          "kind": "prop",
          "transform": {
            "x": 382,
            "y": 28,
            "width": 610,
            "height": 72
          },
          "visual": {
            "type": "lampsTurningStars",
            "color": "#ffffff",
            "alpha": 1,
            "starAmount": 0,
            "glowAlpha": 0.25
          },
          "layer": "foreground",
          "parallax": 0.95
        },
        {
          "id": "low-moon-serving-hole",
          "kind": "prop",
          "transform": {
            "x": 1032,
            "y": 344,
            "width": 178,
            "height": 104
          },
          "visual": {
            "type": "lowMoonHole",
            "color": "#ffffff",
            "alpha": 0.08,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-low-moon-hole",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "receive-bowl-moon-rises_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "stir-ladle-erases-menu",
          "duration": 2,
          "doneFlag": "stir-ladle-erases-menu_done",
          "startMessage": "你靠近窗口，伸手拉住垂到柜台边的大铁勺长柄，勺头在锅里沉沉转了一圈。",
          "doneMessage": "菜单上的字少了几行，像被汤锅搅进夜里。",
          "tracks": [
            {
              "entityId": "reachable-ladle-handle",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "pull": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "huge-iron-ladle",
              "delay": 0.05,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "spin": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "soup-cauldron-moon",
              "delay": 0.1,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "stir": 1,
                "glowAlpha": 0.65
              }
            },
            {
              "entityId": "wall-menu-losing-lines",
              "delay": 0.35,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "rows": 3,
                "glowAlpha": 0.25
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ladle_stirred",
              "at": 0
            },
            {
              "type": "message",
              "message": "每转一圈，墙上的菜单就空下一块。",
              "at": 1.35
            }
          ]
        },
        {
          "id": "receive-bowl-moon-rises",
          "duration": 2.8,
          "doneFlag": "receive-bowl-moon-rises_done",
          "startMessage": "你接过自己的碗，碗底是一整片黑夜。",
          "doneMessage": "锅里的小月亮升上天花板，食堂灯一盏盏变成星星。",
          "tracks": [
            {
              "entityId": "black-sky-bowl-at-window",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "full": 1,
                "glowAlpha": 0.85
              }
            },
            {
              "entityId": "soup-cauldron-moon",
              "delay": 0.25,
              "duration": 1.7,
              "ease": "inOutSine",
              "visualTo": {
                "moonLift": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "canteen-ceiling-lamps",
              "delay": 0.7,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "starAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "wall-menu-losing-lines",
              "delay": 0.9,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "rows": 0,
                "glowAlpha": 0.55
              }
            },
            {
              "entityId": "low-moon-serving-hole",
              "delay": 1.25,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bowl_received",
              "at": 0
            },
            {
              "type": "message",
              "message": "取餐口矮了下去，变成一个贴着地面的月亮洞。",
              "at": 2.15
            }
          ]
        },
        {
          "id": "enter-low-moon-hole",
          "duration": 1.1,
          "doneFlag": "enter-low-moon-hole_done",
          "startMessage": "你只能端着碗，弯腰对准那个月亮洞。",
          "doneMessage": "洞里不是厨房，是低低的月光通道。",
          "tracks": [
            {
              "entityId": "low-moon-serving-hole",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_moon_hole",
              "at": 0.15
            },
            {
              "type": "switchScene",
              "sceneId": "low-moon-crawl",
              "message": "你弯腰走进月亮洞，碗里的夜空没有洒出来。",
              "at": 0.9
            }
          ]
        }
      ]
    },
    {
      "id": "low-moon-crawl",
      "entities": [
        {
          "id": "__backdrop-low-moon-crawl",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#050816",
            "ground": "#111827",
            "horizon": 0.78
          },
          "layer": "background"
        },
        {
          "id": "__ground-low-moon-crawl",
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
            "highlight": "#dbeafe"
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
            "x": 110,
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
          "id": "moon-crawl-tunnel",
          "kind": "prop",
          "transform": {
            "x": 56,
            "y": 178,
            "width": 860,
            "height": 270
          },
          "visual": {
            "type": "moonCrawlTunnel",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.75,
            "openAmount": 1,
            "crawlGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "crawl-with-night-bowl",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "carried-bowl-of-night",
          "kind": "prop",
          "transform": {
            "x": 148,
            "y": 328,
            "width": 92,
            "height": 62
          },
          "visual": {
            "type": "servingBowlNight",
            "color": "#ffffff",
            "alpha": 1,
            "full": 1,
            "glowAlpha": 0.8
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "tunnel-low-ceiling-stars",
          "kind": "prop",
          "transform": {
            "x": 80,
            "y": 96,
            "width": 790,
            "height": 130
          },
          "visual": {
            "type": "lampsTurningStars",
            "color": "#ffffff",
            "alpha": 1,
            "starAmount": 1,
            "glowAlpha": 0.9
          },
          "layer": "foreground",
          "parallax": 0.9
        }
      ],
      "timelines": [
        {
          "id": "crawl-with-night-bowl",
          "duration": 2.2,
          "doneFlag": "crawl-with-night-bowl_done",
          "startMessage": "低低的月光通道压在肩上，你端着碗继续弯腰往里走。",
          "doneMessage": "碗里的黑夜映到洞顶，队伍、菜单和食堂灯都安静地变成远处的星。",
          "tracks": [
            {
              "entityId": "moon-crawl-tunnel",
              "delay": 0,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "crawlGlow": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "carried-bowl-of-night",
              "delay": 0.25,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1
              }
            },
            {
              "entityId": "tunnel-low-ceiling-stars",
              "delay": 0.45,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "starAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "moon_crawl_closed",
              "at": 0
            },
            {
              "type": "message",
              "message": "你没有站直，只是把那碗夜空稳稳端进月亮深处。",
              "at": 1.55
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
