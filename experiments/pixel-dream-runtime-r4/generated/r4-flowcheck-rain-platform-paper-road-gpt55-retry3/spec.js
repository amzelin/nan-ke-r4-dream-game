export const generatedR4Spec = {
  "id": "r4-flowcheck-rain-platform-paper-road-gpt55-retry3",
  "title": "雨夜站台的纸带路",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "elevated-rain-platform",
  "initialMessage": "细雨落在旧高架站台上。售票机空着，只剩吐票口泛着冷白光。",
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
      "id": "elevated-rain-platform",
      "entities": [
        {
          "id": "__backdrop-elevated-rain-platform",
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
          "id": "__ground-elevated-rain-platform",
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
          "id": "night-backdrop",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "oldStationBackdrop",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "distant-rain-over-station",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "fineRainSheet",
            "color": "#ffffff",
            "alpha": 0.72,
            "density": 0.72,
            "speed": 1.2,
            "slant": 0.35,
            "length": 24
          },
          "layer": "background",
          "parallax": 0.82
        },
        {
          "id": "black-water-under-rails",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 318,
            "width": 1280,
            "height": 130
          },
          "visual": {
            "type": "blackWaterUnderRails",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35,
            "density": 0.7
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "station-lamp-row",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 72,
            "width": 980,
            "height": 142
          },
          "visual": {
            "type": "stationLampRow",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.75,
            "density": 1
          },
          "layer": "far",
          "parallax": 0.72
        },
        {
          "id": "old-roof-posts",
          "kind": "prop",
          "transform": {
            "x": 12,
            "y": 42,
            "width": 1180,
            "height": 407
          },
          "visual": {
            "type": "oldStationPosts",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "ticket-machine",
          "kind": "solid",
          "transform": {
            "x": 92,
            "y": 248,
            "width": 96,
            "height": 200
          },
          "visual": {
            "type": "vendingMachineNoTickets",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.15,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "paper-from-ticket-machine",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "paper-road",
          "kind": "prop",
          "transform": {
            "x": 184,
            "y": 426,
            "width": 38,
            "height": 13
          },
          "visual": {
            "type": "paperRoadLetters",
            "color": "#ffffff",
            "alpha": 0.08,
            "glowAlpha": 0,
            "density": 0.15,
            "drillAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "letters-glow-and-bench-turns",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "paper-from-ticket-machine_done"
          }
        },
        {
          "id": "waiting-bench",
          "kind": "prop",
          "transform": {
            "x": 585,
            "y": 368,
            "width": 178,
            "height": 78
          },
          "visual": {
            "type": "waitingBenchTurn",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.05,
            "turnAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "train-door-slit",
          "kind": "solid",
          "transform": {
            "x": 935,
            "y": 214,
            "width": 180,
            "height": 234
          },
          "visual": {
            "type": "trainDoorSlit",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18,
            "openAmount": 0.06,
            "drillAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "paper-enters-narrow-train-door",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "letters-glow-and-bench-turns_done"
          }
        },
        {
          "id": "platform-edge-rain-streaks",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 438,
            "width": 1280,
            "height": 42
          },
          "visual": {
            "type": "platformEdgeRainStreaks",
            "color": "#ffffff",
            "alpha": 0.55,
            "density": 0.75,
            "speed": 1.2,
            "slant": 0.35,
            "length": 18
          },
          "layer": "foreground",
          "parallax": 1.01
        }
      ],
      "timelines": [
        {
          "id": "paper-from-ticket-machine",
          "duration": 2.1,
          "doneFlag": "paper-from-ticket-machine_done",
          "startMessage": "售票机没有票声，只从吐票口慢慢挤出一条白纸。",
          "doneMessage": "白色纸带贴住潮湿地面，向站台深处伸成一条窄路。",
          "tracks": [
            {
              "entityId": "ticket-machine",
              "delay": 0,
              "duration": 0.65,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.55,
                "openAmount": 1
              }
            },
            {
              "entityId": "paper-road",
              "delay": 0.12,
              "duration": 1.7,
              "ease": "outCubic",
              "to": {
                "x": 184,
                "y": 426,
                "width": 600,
                "height": 13,
                "rotation": 0
              }
            },
            {
              "entityId": "paper-road",
              "delay": 0.12,
              "duration": 1.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.16,
                "density": 0.35,
                "drillAmount": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "paper_issued",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "纸带很薄，却像认得路一样往前贴着雨水滑行。",
              "at": 1.55
            }
          ]
        },
        {
          "id": "letters-glow-and-bench-turns",
          "duration": 2.2,
          "doneFlag": "letters-glow-and-bench-turns_done",
          "startMessage": "你沿着纸带走，纸上的字被脚步唤亮。",
          "doneMessage": "站台边的候车椅已经慢慢转向你，像在等你读完纸带。",
          "tracks": [
            {
              "entityId": "paper-road",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.9,
                "density": 1,
                "drillAmount": 0.08
              }
            },
            {
              "entityId": "waiting-bench",
              "delay": 0.45,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.45,
                "turnAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "letters_lit",
              "at": 0.22
            },
            {
              "type": "setFlag",
              "flag": "bench_turning",
              "at": 0.55
            },
            {
              "type": "message",
              "message": "黑水里有一个背后的影子跟着动，却总慢半拍。",
              "at": 1.15
            }
          ]
        },
        {
          "id": "paper-enters-narrow-train-door",
          "duration": 2.4,
          "doneFlag": "paper-enters-narrow-train-door_done",
          "startMessage": "纸带的尽头钻向那扇只开了一条缝的车门。",
          "doneMessage": "门缝里没有车厢声，只有纸上的字在黑暗里继续发光。",
          "tracks": [
            {
              "entityId": "paper-road",
              "delay": 0,
              "duration": 1.05,
              "ease": "outCubic",
              "to": {
                "x": 184,
                "y": 426,
                "width": 815,
                "height": 13,
                "rotation": 0
              }
            },
            {
              "entityId": "paper-road",
              "delay": 0,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1,
                "density": 1,
                "drillAmount": 1
              }
            },
            {
              "entityId": "train-door-slit",
              "delay": 0.55,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.75,
                "openAmount": 0.34,
                "drillAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_slit_open",
              "at": 0.8
            },
            {
              "type": "message",
              "message": "纸带没有停下，它把自己折进门缝，像把路藏进一辆未到站的车。",
              "at": 1.65
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
