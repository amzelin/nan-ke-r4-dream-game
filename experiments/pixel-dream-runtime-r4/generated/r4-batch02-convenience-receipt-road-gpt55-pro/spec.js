export const generatedR4Spec = {
  "id": "r4-batch02-convenience-receipt-road-gpt55-pro",
  "title": "凌晨便利店的小票路",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "convenience-store",
  "initialMessage": "凌晨的便利店空着，收银台上只有小票打印机不停作响。",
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
      "id": "convenience-store",
      "entities": [
        {
          "id": "__backdrop-convenience-store",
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
          "id": "__ground-convenience-store",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#172033",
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
          "id": "store-back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "storeBackWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.15
        },
        {
          "id": "empty-shelf-left",
          "kind": "prop",
          "transform": {
            "x": 66,
            "y": 180,
            "width": 230,
            "height": 220
          },
          "visual": {
            "type": "emptyShelves",
            "color": "#ffffff",
            "alpha": 0.72
          },
          "layer": "far",
          "parallax": 0.55
        },
        {
          "id": "empty-shelf-right",
          "kind": "prop",
          "transform": {
            "x": 702,
            "y": 172,
            "width": 170,
            "height": 226
          },
          "visual": {
            "type": "emptyShelves",
            "color": "#ffffff",
            "alpha": 0.55
          },
          "layer": "far",
          "parallax": 0.55
        },
        {
          "id": "checkout-counter",
          "kind": "solid",
          "transform": {
            "x": 388,
            "y": 334,
            "width": 270,
            "height": 114
          },
          "visual": {
            "type": "checkoutCounter",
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
          "id": "receipt-printer",
          "kind": "solid",
          "transform": {
            "x": 500,
            "y": 292,
            "width": 92,
            "height": 50
          },
          "visual": {
            "type": "receiptPrinter",
            "color": "#ffffff",
            "alpha": 1,
            "chatter": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-receipt-becomes-road",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "hanging-receipt",
          "kind": "prop",
          "transform": {
            "x": 536,
            "y": 328,
            "width": 38,
            "height": 108
          },
          "visual": {
            "type": "hangingReceipt",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08,
            "length": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "receipt-road",
          "kind": "platform",
          "transform": {
            "x": 548,
            "y": 420,
            "width": 420,
            "height": 26
          },
          "visual": {
            "type": "receiptPaperRoad",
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
          "id": "freezer-door",
          "kind": "solid",
          "transform": {
            "x": 940,
            "y": 198,
            "width": 210,
            "height": 250
          },
          "visual": {
            "type": "freezerDoorStreet",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.28
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-freezer-opens-to-street",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-receipt-becomes-road_done"
          }
        },
        {
          "id": "freezer-frost-light",
          "kind": "prop",
          "transform": {
            "x": 970,
            "y": 224,
            "width": 148,
            "height": 190
          },
          "visual": {
            "type": "freezerFrostLight",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55,
            "flicker": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "glass-edge-sheen",
          "kind": "prop",
          "transform": {
            "x": 932,
            "y": 190,
            "width": 226,
            "height": 266
          },
          "visual": {
            "type": "coolerForegroundEdges",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-receipt-becomes-road",
          "duration": 1.7,
          "doneFlag": "beat-receipt-becomes-road_done",
          "startMessage": "打印机吐出的不是商品名，是你刚走过的街道。",
          "doneMessage": "纸带落到地上，铺成一条窄窄的白路。",
          "tracks": [
            {
              "entityId": "hanging-receipt",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "length": 1.8,
                "alpha": 1
              }
            },
            {
              "entityId": "receipt-road",
              "delay": 0.3,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 0.34
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "receipt_unfurling",
              "at": 0
            },
            {
              "type": "enableBody",
              "entityId": "receipt-road",
              "at": 1.05
            },
            {
              "type": "message",
              "message": "白纸上细小的黑线像路口、斑马线和你身后的街灯。",
              "at": 1.25
            }
          ]
        },
        {
          "id": "beat-freezer-opens-to-street",
          "duration": 1.8,
          "doneFlag": "beat-freezer-opens-to-street_done",
          "startMessage": "冰柜门里的路灯忽明忽暗。",
          "doneMessage": "门自己开了，冷气后面是一条空荡荡的夜街。",
          "tracks": [
            {
              "entityId": "freezer-door",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.85
              }
            },
            {
              "entityId": "freezer-frost-light",
              "delay": 0.2,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.28,
                "glowAlpha": 0.9,
                "flicker": 0.2
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "freezer_opening",
              "at": 0
            },
            {
              "type": "disableBody",
              "entityId": "freezer-door",
              "at": 1.05
            },
            {
              "type": "setFlag",
              "flag": "street_lights_start",
              "at": 1.1
            },
            {
              "type": "message",
              "message": "一盏、又一盏，路灯往远处亮起来。",
              "at": 1.25
            },
            {
              "type": "switchScene",
              "sceneId": "freezer-night-street",
              "message": "你走进冰柜里的夜街，便利店的嗡鸣留在身后。",
              "at": 1.55
            }
          ]
        }
      ]
    },
    {
      "id": "freezer-night-street",
      "entities": [
        {
          "id": "__backdrop-freezer-night-street",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#050914",
            "ground": "#101827",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-freezer-night-street",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#0b1220",
            "highlight": "#e5e7eb"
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
          "id": "street-depth",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "nightStreet",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.6,
            "density": 1
          },
          "layer": "background",
          "parallax": 0.25
        },
        {
          "id": "white-receipt-road-street",
          "kind": "platform",
          "transform": {
            "x": 42,
            "y": 422,
            "width": 1130,
            "height": 26
          },
          "visual": {
            "type": "receiptPaperRoad",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.22
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": true
          }
        },
        {
          "id": "near-street-lamp",
          "kind": "prop",
          "transform": {
            "x": 278,
            "y": 184,
            "width": 76,
            "height": 264
          },
          "visual": {
            "type": "nearStreetLamp",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.9
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-night-street-lamps-recede",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "silent-shop-shadow",
          "kind": "prop",
          "transform": {
            "x": 18,
            "y": 198,
            "width": 190,
            "height": 250
          },
          "visual": {
            "type": "shopShadowFrame",
            "color": "#ffffff",
            "alpha": 0.7
          },
          "layer": "foreground",
          "parallax": 1.1
        }
      ],
      "timelines": [
        {
          "id": "beat-night-street-lamps-recede",
          "duration": 3,
          "doneFlag": "beat-night-street-lamps-recede_done",
          "startMessage": "最近的路灯在纸路旁嗡嗡亮着。",
          "doneMessage": "空街没有尽头，只有路灯一盏一盏向远处醒来。",
          "tracks": [
            {
              "entityId": "near-street-lamp",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1.25,
                "alpha": 1
              }
            },
            {
              "entityId": "street-depth",
              "delay": 0.2,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "density": 1.25
              }
            },
            {
              "entityId": "white-receipt-road-street",
              "delay": 0.35,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.38,
                "alpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "street_lights_continue",
              "at": 0
            },
            {
              "type": "message",
              "message": "纸路上的黑线像刚走过的街口，在脚下慢慢往夜色里延伸。",
              "at": 1.4
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
