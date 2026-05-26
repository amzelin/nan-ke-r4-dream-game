export const generatedR4Spec = {
  "id": "r4-flowcheck-snow-greenhouse-glass-footprints-gpt55-retry1",
  "title": "雪地温室里的玻璃鞋印",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "snow-greenhouse",
  "initialMessage": "雪地白得没有边，温室里却潮湿发亮。低头的盆栽挤在路边，玻璃顶的水珠慢慢坠着。走到尽头，把手贴上那面结霜的玻璃门。",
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
      "id": "snow-greenhouse",
      "entities": [
        {
          "id": "__backdrop-snow-greenhouse",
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
            "ground": "#e5e7eb",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-snow-greenhouse",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#263238",
            "highlight": "#cbd5e1"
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
          "id": "white-snow-outside",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "greenhouseSnowfield",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1,
            "speed": 1,
            "glowAlpha": 0.25
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "greenhouse-glass-ribs",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 18,
            "width": 1280,
            "height": 430
          },
          "visual": {
            "type": "greenhouseGlassRibs",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.5,
            "segments": 9
          },
          "layer": "background",
          "parallax": 1
        },
        {
          "id": "wet-greenhouse-floor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 392,
            "width": 1280,
            "height": 56
          },
          "visual": {
            "type": "wetGreenhouseFloor",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.28
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-1",
          "kind": "prop",
          "transform": {
            "x": 205,
            "y": 318,
            "width": 74,
            "height": 130
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 0.78
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-2",
          "kind": "prop",
          "transform": {
            "x": 314,
            "y": 300,
            "width": 88,
            "height": 148
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-3",
          "kind": "prop",
          "transform": {
            "x": 458,
            "y": 326,
            "width": 70,
            "height": 122
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 0.72
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-4",
          "kind": "prop",
          "transform": {
            "x": 592,
            "y": 292,
            "width": 94,
            "height": 156
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 1.08
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-5",
          "kind": "prop",
          "transform": {
            "x": 744,
            "y": 320,
            "width": 78,
            "height": 128
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 0.82
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sleeping-plant-6",
          "kind": "prop",
          "transform": {
            "x": 882,
            "y": 302,
            "width": 86,
            "height": 146
          },
          "visual": {
            "type": "sleepingPottedPlant",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "size": 0.96
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "frosted-glass-door",
          "kind": "solid",
          "transform": {
            "x": 1050,
            "y": 158,
            "width": 154,
            "height": 290
          },
          "visual": {
            "type": "frostedGlassDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "frost": 1,
            "glowAlpha": 0.12
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "hand-on-frosted-door",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "floor-glass-footprints",
          "kind": "prop",
          "transform": {
            "x": 118,
            "y": 396,
            "width": 842,
            "height": 48
          },
          "visual": {
            "type": "floorGlassFootprints",
            "color": "#ffffff",
            "alpha": 0.55,
            "density": 0.35,
            "glowAlpha": 0.28,
            "openAmount": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "glass-footprint-path",
          "kind": "prop",
          "transform": {
            "x": 1063,
            "y": 188,
            "width": 128,
            "height": 226
          },
          "visual": {
            "type": "footprintPathOnGlass",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0
          },
          "layer": "foreground",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "follow-glass-footprints",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "hand-on-frosted-door_done"
          }
        },
        {
          "id": "roof-water-drops",
          "kind": "prop",
          "transform": {
            "x": 38,
            "y": 24,
            "width": 1160,
            "height": 170
          },
          "visual": {
            "type": "roofWaterDrops",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1,
            "driftY": 0.25,
            "glowAlpha": 0.3
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "hand-on-frosted-door",
          "duration": 2.8,
          "doneFlag": "hand-on-frosted-door_done",
          "startMessage": "你的手贴上霜面，冷意没有穿过来，反而像潮气一样回到温室里。",
          "doneMessage": "外面的雪停在半空。所有低头的植物同时抬起，门上的霜退开，亮鞋印连成一条小路。",
          "tracks": [
            {
              "entityId": "white-snow-outside",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "speed": 0,
                "density": 0.18,
                "glowAlpha": 0.08
              }
            },
            {
              "entityId": "frosted-glass-door",
              "delay": 0.15,
              "duration": 1.55,
              "ease": "inOutSine",
              "visualTo": {
                "frost": 0.22,
                "openAmount": 1,
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "sleeping-plant-1",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "sleeping-plant-2",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "sleeping-plant-3",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "sleeping-plant-4",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "sleeping-plant-5",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "sleeping-plant-6",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "floor-glass-footprints",
              "delay": 0.75,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.85,
                "openAmount": 1
              }
            },
            {
              "entityId": "glass-footprint-path",
              "delay": 1.05,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.95,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_touched",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "plants_lifted",
              "at": 0.7
            },
            {
              "type": "setFlag",
              "flag": "glass_path_visible",
              "at": 1.15
            },
            {
              "type": "message",
              "message": "黑色花园在门后显出来，不像夜晚，更像一块没有被雪覆盖的梦。",
              "at": 2.1
            }
          ]
        },
        {
          "id": "follow-glass-footprints",
          "duration": 1.4,
          "doneFlag": "follow-glass-footprints_done",
          "startMessage": "你靠近门上那串鞋印，像踩在自己刚刚留下的湿光里。",
          "doneMessage": "玻璃不再像门，像一层薄水。",
          "tracks": [
            {
              "entityId": "glass-footprint-path",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "frosted-glass-door",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "frost": 0.05,
                "openAmount": 1,
                "glowAlpha": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "switchScene",
              "sceneId": "black-garden-beyond",
              "message": "你站在门后的黑色花园里，回头还能看见温室潮湿的玻璃和停住的雪。",
              "at": 0.95
            }
          ]
        }
      ]
    },
    {
      "id": "black-garden-beyond",
      "entities": [
        {
          "id": "__backdrop-black-garden-beyond",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#020617",
            "ground": "#050505",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-black-garden-beyond",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#050505",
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
            "x": 112,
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
          "id": "garden-snow-silence",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "blackGardenSnowSilence",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18,
            "density": 0.4
          },
          "layer": "far",
          "parallax": 0.25
        },
        {
          "id": "garden-glass-echo",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 20,
            "width": 1280,
            "height": 428
          },
          "visual": {
            "type": "greenhouseGlassRibs",
            "color": "#ffffff",
            "alpha": 0.28,
            "glowAlpha": 0.18,
            "segments": 7
          },
          "layer": "background",
          "parallax": 1
        },
        {
          "id": "dark-garden-path",
          "kind": "prop",
          "transform": {
            "x": 118,
            "y": 392,
            "width": 980,
            "height": 56
          },
          "visual": {
            "type": "blackGardenFootprintPath",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.8,
            "openAmount": 1
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "black-garden-listens",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "door-behind-player",
          "kind": "prop",
          "transform": {
            "x": 34,
            "y": 160,
            "width": 128,
            "height": 288
          },
          "visual": {
            "type": "frostedGlassDoor",
            "color": "#ffffff",
            "alpha": 0.85,
            "openAmount": 1,
            "frost": 0.22,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "black-flower-bed",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 300,
            "width": 760,
            "height": 148
          },
          "visual": {
            "type": "blackFlowerBed",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.35
          },
          "layer": "world",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "black-garden-listens",
          "duration": 2.2,
          "doneFlag": "black-garden-listens_done",
          "startMessage": "你踩上门后延续的玻璃鞋印，黑色花园安静得像在听脚步。",
          "doneMessage": "身后的温室玻璃只剩一圈湿亮的边，黑花没有风也轻轻抬头，鞋印的小叶子在黑暗里发光。",
          "tracks": [
            {
              "entityId": "dark-garden-path",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "black-flower-bed",
              "delay": 0.25,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.75
              }
            },
            {
              "entityId": "door-behind-player",
              "delay": 0.45,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "frost": 0.05,
                "glowAlpha": 0.55,
                "openAmount": 1
              }
            },
            {
              "entityId": "garden-glass-echo",
              "delay": 0.75,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.12,
                "glowAlpha": 0.06
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "black_garden_answered",
              "at": 1.2
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
