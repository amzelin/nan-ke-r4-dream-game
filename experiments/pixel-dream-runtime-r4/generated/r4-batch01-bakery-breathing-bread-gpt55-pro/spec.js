export const generatedR4Spec = {
  "id": "r4-batch01-bakery-breathing-bread-gpt55-pro",
  "title": "凌晨面包店的呼吸",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "bakery-street",
  "initialMessage": "凌晨的街还没亮。面包店卷帘门只开着一条缝，里面的架子像睡着的胸口一样起伏。",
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
      "id": "bakery-street",
      "entities": [
        {
          "id": "__backdrop-bakery-street",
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
          "id": "__ground-bakery-street",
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
          "id": "bakery-facade",
          "kind": "prop",
          "transform": {
            "x": 230,
            "y": 104,
            "width": 360,
            "height": 344
          },
          "visual": {
            "type": "bakeryFacade",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08,
            "breath": 0.25
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "notice-shutter-breath",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "glass-cabinet",
          "kind": "prop",
          "transform": {
            "x": 430,
            "y": 286,
            "width": 230,
            "height": 126
          },
          "visual": {
            "type": "glassCabinet",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "pillow": 0.25,
            "glowAlpha": 0.15
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "cabinet-opens-bread-road",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "notice-shutter-breath_done"
          }
        },
        {
          "id": "wet-price-tag",
          "kind": "prop",
          "transform": {
            "x": 548,
            "y": 260,
            "width": 70,
            "height": 42
          },
          "visual": {
            "type": "wetPriceTag",
            "color": "#ffffff",
            "alpha": 1,
            "changeAmount": 0,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "cabinet-steam",
          "kind": "prop",
          "transform": {
            "x": 418,
            "y": 240,
            "width": 260,
            "height": 190
          },
          "visual": {
            "type": "cabinetSteam",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0.25,
            "driftX": 0,
            "driftY": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "soft-bread-road",
          "kind": "platform",
          "transform": {
            "x": 638,
            "y": 408,
            "width": 300,
            "height": 34
          },
          "visual": {
            "type": "breadRoad",
            "color": "#ffffff",
            "alpha": 0,
            "rise": 0,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "oven-mouth",
          "kind": "prop",
          "transform": {
            "x": 928,
            "y": 258,
            "width": 210,
            "height": 170
          },
          "visual": {
            "type": "ovenClassroom",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.12
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "oven-becomes-classroom",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "cabinet-opens-bread-road_done"
          }
        },
        {
          "id": "thin-morning-haze",
          "kind": "prop",
          "transform": {
            "x": 872,
            "y": 210,
            "width": 300,
            "height": 210
          },
          "visual": {
            "type": "ovenHaze",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0.25,
            "glowAlpha": 0.2
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "notice-shutter-breath",
          "duration": 1.2,
          "doneFlag": "notice-shutter-breath_done",
          "startMessage": "你弯下身看那条缝，卷帘门后面的面包架轻轻吸气。",
          "doneMessage": "铁皮门缝里传出温热的麦香。玻璃柜的吐司也跟着鼓了一下。",
          "tracks": [
            {
              "entityId": "bakery-facade",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.18,
                "breath": 1,
                "glowAlpha": 0.2
              }
            },
            {
              "entityId": "glass-cabinet",
              "delay": 0.35,
              "duration": 0.75,
              "ease": "inOutSine",
              "visualTo": {
                "pillow": 0.75,
                "glowAlpha": 0.25
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "shutter_breathed",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "货架一胀一缩，像一排还没醒的肋骨。",
              "at": 0.8
            }
          ]
        },
        {
          "id": "cabinet-opens-bread-road",
          "duration": 1.8,
          "doneFlag": "cabinet-opens-bread-road_done",
          "startMessage": "你靠近玻璃柜。吐司像小枕头一样塌下去，又慢慢鼓起。",
          "doneMessage": "柜门开了一点，热雾落在地上，铺成一条很软的面包路。",
          "tracks": [
            {
              "entityId": "glass-cabinet",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "pillow": 1,
                "glowAlpha": 0.45
              }
            },
            {
              "entityId": "wet-price-tag",
              "delay": 0.2,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "changeAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "cabinet-steam",
              "delay": 0.25,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.78,
                "density": 1,
                "driftX": 1,
                "driftY": 1
              }
            },
            {
              "entityId": "soft-bread-road",
              "delay": 0.55,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "rise": 1,
                "glowAlpha": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "seat_number_revealed",
              "at": 0.6
            },
            {
              "type": "message",
              "message": "被热气打湿的价签上，数字慢慢变成了你小学的座位号：27。",
              "at": 1.15
            },
            {
              "type": "enableBody",
              "entityId": "soft-bread-road",
              "at": 1.35
            },
            {
              "type": "setFlag",
              "flag": "bread_road_ready",
              "at": 1.35
            }
          ]
        },
        {
          "id": "oven-becomes-classroom",
          "duration": 1.7,
          "doneFlag": "oven-becomes-classroom_done",
          "startMessage": "你踩着软面包走到尽头。烤箱门从里面松开。",
          "doneMessage": "烤箱里没有火，只有一间被晨光照亮的教室。",
          "tracks": [
            {
              "entityId": "oven-mouth",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "thin-morning-haze",
              "delay": 0.3,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.65,
                "density": 1,
                "glowAlpha": 0.75
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "oven_opened",
              "at": 0.55
            },
            {
              "type": "message",
              "message": "课桌排在烤箱深处，像刚出炉的面包一样发亮。",
              "at": 1.05
            },
            {
              "type": "switchScene",
              "sceneId": "morning-classroom",
              "message": "你从炉口的晨光里走进了小学教室。",
              "at": 1.45
            }
          ]
        }
      ]
    },
    {
      "id": "morning-classroom",
      "entities": [
        {
          "id": "__backdrop-morning-classroom",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#f7d99b",
            "ground": "#374151",
            "horizon": 0.66
          },
          "layer": "background"
        },
        {
          "id": "__ground-morning-classroom",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#3b2f2f",
            "highlight": "#facc15"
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
          "id": "classroom-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 64,
            "width": 1280,
            "height": 384
          },
          "visual": {
            "type": "classroomInterior",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "seat-number-desk",
          "kind": "solid",
          "transform": {
            "x": 492,
            "y": 322,
            "width": 128,
            "height": 82
          },
          "visual": {
            "type": "seatNumberDesk",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.5,
            "breath": 0.2
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "seat-number-settles",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "chalk-toast-shadow",
          "kind": "prop",
          "transform": {
            "x": 710,
            "y": 168,
            "width": 170,
            "height": 72
          },
          "visual": {
            "type": "chalkToastShadow",
            "color": "#ffffff",
            "alpha": 1,
            "pillow": 0.6
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "seat-number-settles",
          "duration": 1.3,
          "doneFlag": "seat-number-settles_done",
          "startMessage": "那张桌子等在晨光里，桌角贴着同一个数字。",
          "doneMessage": "数字安静下来，像一块被热气捂软的名牌。",
          "tracks": [
            {
              "entityId": "seat-number-desk",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.9,
                "breath": 1
              }
            },
            {
              "entityId": "chalk-toast-shadow",
              "delay": 0.15,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "pillow": 1,
                "glowAlpha": 0.45
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "desk_number_answered",
              "at": 0.75
            },
            {
              "type": "message",
              "message": "27号座位没有人，却像刚呼吸过。",
              "at": 0.95
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
