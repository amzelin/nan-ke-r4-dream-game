export const generatedR4Spec = {
  "id": "r4-batch02-laundry-moon-window-gpt55-pro",
  "title": "半夜洗衣房里的小月亮",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "midnight-laundromat",
  "initialMessage": "半夜的自助洗衣房很安静，只有最角落那台洗衣机还在慢慢转。",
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
      "id": "midnight-laundromat",
      "entities": [
        {
          "id": "__backdrop-midnight-laundromat",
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
          "id": "__ground-midnight-laundromat",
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
          "id": "laundromat-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "laundromatBack",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "sleeping-washer-bank",
          "kind": "prop",
          "transform": {
            "x": 170,
            "y": 206,
            "width": 650,
            "height": 230
          },
          "visual": {
            "type": "washerBank",
            "color": "#ffffff",
            "alpha": 1,
            "panels": 5
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "corner-moon-washer",
          "kind": "solid",
          "transform": {
            "x": 870,
            "y": 166,
            "width": 250,
            "height": 282
          },
          "visual": {
            "type": "moonWasher",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.3,
            "speed": 0.22
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-washer-spits-coin",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "moonlight-puddle",
          "kind": "prop",
          "transform": {
            "x": 805,
            "y": 414,
            "width": 330,
            "height": 52
          },
          "visual": {
            "type": "moonPuddle",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "density": 0,
            "driftX": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "wet-coin",
          "kind": "prop",
          "transform": {
            "x": 947,
            "y": 398,
            "width": 26,
            "height": 26
          },
          "visual": {
            "type": "wetCoin",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.1,
            "spin": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-coin-return-opens-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-washer-spits-coin_done"
          }
        },
        {
          "id": "floor-reflection-lines",
          "kind": "prop",
          "transform": {
            "x": 790,
            "y": 426,
            "width": 360,
            "height": 18
          },
          "visual": {
            "type": "floorReflectionLines",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-washer-spits-coin",
          "duration": 1.9,
          "doneFlag": "beat-washer-spits-coin_done",
          "startMessage": "你靠近角落的机器，圆形玻璃里那轮小月亮在水中慢慢翻身。",
          "doneMessage": "投币口吐出一枚湿硬币，硬币滚落，水迹在地砖上亮成一圈圈月光。",
          "tracks": [
            {
              "entityId": "corner-moon-washer",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7,
                "speed": 0.55
              }
            },
            {
              "entityId": "wet-coin",
              "delay": 0.35,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.55,
                "spin": 1
              }
            },
            {
              "entityId": "wet-coin",
              "delay": 0.45,
              "duration": 0.9,
              "ease": "outCubic",
              "to": {
                "x": 930,
                "y": 430,
                "width": 26,
                "height": 26,
                "rotation": 0
              }
            },
            {
              "entityId": "moonlight-puddle",
              "delay": 0.7,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.75,
                "density": 1,
                "driftX": 1
              }
            },
            {
              "entityId": "floor-reflection-lines",
              "delay": 0.75,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "coin_spit_started",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "coin_spit_done",
              "at": 1.45
            }
          ]
        },
        {
          "id": "beat-coin-return-opens-corridor",
          "duration": 2.4,
          "doneFlag": "beat-coin-return-opens-corridor_done",
          "startMessage": "你把湿硬币捡起，重新塞回投币口。",
          "doneMessage": "洗衣机门自己打开，滚筒深处出现一条很窄的白色走廊，墙壁像湿衣服一样轻轻摆动。",
          "tracks": [
            {
              "entityId": "wet-coin",
              "delay": 0,
              "duration": 0.75,
              "ease": "inOutSine",
              "to": {
                "x": 962,
                "y": 270,
                "width": 18,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "corner-moon-washer",
              "delay": 0.55,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1,
                "speed": 0.08
              }
            },
            {
              "entityId": "wet-coin",
              "delay": 0.62,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0,
                "glowAlpha": 0
              }
            },
            {
              "entityId": "moonlight-puddle",
              "delay": 0.9,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1,
                "density": 1,
                "driftX": 2
              }
            },
            {
              "entityId": "floor-reflection-lines",
              "delay": 0.9,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.75,
                "density": 1.4
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "coin_return_started",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "corridor_open",
              "at": 1.55
            },
            {
              "type": "message",
              "message": "白色走廊窄得像从滚筒里拧出来，潮湿的墙面在呼吸。",
              "at": 1.8
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
