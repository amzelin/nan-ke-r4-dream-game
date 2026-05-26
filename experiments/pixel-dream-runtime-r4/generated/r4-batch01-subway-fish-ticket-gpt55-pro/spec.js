export const generatedR4Spec = {
  "id": "r4-batch01-subway-fish-ticket-gpt55-pro",
  "title": "末班车的鱼骨",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "deep-subway-platform",
  "initialMessage": "很深的地铁站空无一人。售票机屏幕里有小鱼游动，旧车票在闸机口发潮。",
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
      "id": "deep-subway-platform",
      "entities": [
        {
          "id": "__backdrop-deep-subway-platform",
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
          "id": "__ground-deep-subway-platform",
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
          "id": "station-depth",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "deepStationBackdrop",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.7,
            "glowAlpha": 0.18
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "platform-tiles",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 368,
            "width": 900,
            "height": 80
          },
          "visual": {
            "type": "emptySubwayTiles",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.65,
            "glowAlpha": 0.12
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "ticket-machine",
          "kind": "solid",
          "transform": {
            "x": 190,
            "y": 198,
            "width": 126,
            "height": 196
          },
          "visual": {
            "type": "ticketMachineWithFish",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.36,
            "density": 0.75
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "old-ticket",
          "kind": "prop",
          "transform": {
            "x": 405,
            "y": 383,
            "width": 68,
            "height": 28
          },
          "visual": {
            "type": "oldWetTicket",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "insert-old-ticket",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "turnstile-gate",
          "kind": "solid",
          "transform": {
            "x": 470,
            "y": 314,
            "width": 92,
            "height": 134
          },
          "visual": {
            "type": "closedTurnstile",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.06,
            "density": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "bubble-string",
          "kind": "prop",
          "transform": {
            "x": 512,
            "y": 368,
            "width": 72,
            "height": 38
          },
          "visual": {
            "type": "wetBubbleString",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0,
            "driftX": 0,
            "glowAlpha": 0.45
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "track-throat",
          "kind": "prop",
          "transform": {
            "x": 812,
            "y": 384,
            "width": 390,
            "height": 64
          },
          "visual": {
            "type": "risingTrackWater",
            "color": "#ffffff",
            "alpha": 1,
            "tideHeight": 0,
            "glowAlpha": 0.06,
            "density": 0.55
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "track-water-and-fishbone",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "insert-old-ticket_done"
          }
        },
        {
          "id": "track-edge-lip",
          "kind": "solid",
          "transform": {
            "x": 760,
            "y": 354,
            "width": 62,
            "height": 94
          },
          "visual": {
            "type": "trackEdgeLip",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "fishbone-train",
          "kind": "prop",
          "transform": {
            "x": 1240,
            "y": 245,
            "width": 370,
            "height": 126
          },
          "visual": {
            "type": "headlitFishboneTrain",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0.55,
            "segments": 8,
            "density": 0.8
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "fish-mouth-door",
          "kind": "prop",
          "transform": {
            "x": 902,
            "y": 296,
            "width": 132,
            "height": 116
          },
          "visual": {
            "type": "glowingFishMouthDoor",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0,
            "density": 0.5
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "board-through-fish-mouth",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "track-water-and-fishbone_done"
          }
        },
        {
          "id": "station-near-left-pillar",
          "kind": "prop",
          "transform": {
            "x": 42,
            "y": 66,
            "width": 34,
            "height": 382
          },
          "visual": {
            "type": "nearPillarOccluder",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.4,
            "glowAlpha": 0.08
          },
          "layer": "foreground",
          "parallax": 1.12
        },
        {
          "id": "station-near-right-glass-edge",
          "kind": "prop",
          "transform": {
            "x": 1118,
            "y": 86,
            "width": 26,
            "height": 362
          },
          "visual": {
            "type": "nearGlassEdgeOccluder",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.5,
            "glowAlpha": 0.1
          },
          "layer": "foreground",
          "parallax": 1.1
        }
      ],
      "timelines": [
        {
          "id": "insert-old-ticket",
          "duration": 1.8,
          "doneFlag": "insert-old-ticket_done",
          "startMessage": "你把旧车票塞进闸机。闸机没有开，里面传来像水管一样的吞咽声。",
          "doneMessage": "闸机吐出一串湿漉漉的气泡，它们贴着地砖往轨道边滚。",
          "tracks": [
            {
              "entityId": "old-ticket",
              "delay": 0,
              "duration": 0.75,
              "ease": "inOutSine",
              "to": {
                "x": 488,
                "y": 354,
                "width": 44,
                "height": 18,
                "rotation": 0
              }
            },
            {
              "entityId": "turnstile-gate",
              "delay": 0.2,
              "duration": 0.65,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.16,
                "glowAlpha": 0.28,
                "density": 1
              }
            },
            {
              "entityId": "old-ticket",
              "delay": 0.45,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.12,
                "glowAlpha": 0.2,
                "openAmount": 1
              }
            },
            {
              "entityId": "bubble-string",
              "delay": 0.55,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "driftX": 1,
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "bubble-string",
              "delay": 0.7,
              "duration": 0.95,
              "ease": "outCubic",
              "to": {
                "x": 730,
                "y": 386,
                "width": 116,
                "height": 38,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ticket_inserted",
              "at": 0.45
            },
            {
              "type": "setFlag",
              "flag": "bubbles_rolled",
              "at": 1.45
            },
            {
              "type": "message",
              "message": "气泡在轨道边挤成一串，像在等什么东西浮上来。",
              "at": 1.55
            }
          ]
        },
        {
          "id": "track-water-and-fishbone",
          "duration": 3.1,
          "doneFlag": "track-water-and-fishbone_done",
          "startMessage": "你靠近轨道。轨道里的黑暗开始涨潮。",
          "doneMessage": "远处来的不是列车，而是一排亮着车灯的鱼骨。它停下时，车门的位置变成发光的鱼嘴。",
          "tracks": [
            {
              "entityId": "track-throat",
              "delay": 0,
              "duration": 1.15,
              "ease": "inOutSine",
              "visualTo": {
                "tideHeight": 1,
                "glowAlpha": 0.34,
                "density": 1,
                "alpha": 1
              }
            },
            {
              "entityId": "station-depth",
              "delay": 0.15,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.32,
                "alpha": 1
              }
            },
            {
              "entityId": "fishbone-train",
              "delay": 0.7,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.9,
                "openAmount": 0.28,
                "density": 1,
                "segments": 8
              }
            },
            {
              "entityId": "fishbone-train",
              "delay": 0.75,
              "duration": 1.55,
              "ease": "outCubic",
              "to": {
                "x": 792,
                "y": 250,
                "width": 370,
                "height": 126,
                "rotation": 0
              }
            },
            {
              "entityId": "fish-mouth-door",
              "delay": 2.1,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.28,
                "glowAlpha": 0.75,
                "density": 0.75
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "darkness_rose",
              "at": 0.75
            },
            {
              "type": "setFlag",
              "flag": "fishbone_arrived",
              "at": 2.25
            },
            {
              "type": "message",
              "message": "车灯照在空站台上，鱼嘴的光像门牌一样一张一合。",
              "at": 2.6
            }
          ]
        },
        {
          "id": "board-through-fish-mouth",
          "duration": 1.7,
          "doneFlag": "board-through-fish-mouth_done",
          "startMessage": "你走到车门的位置。那不是门，是一张温暖发光的鱼嘴。",
          "doneMessage": "你从鱼嘴里上车，身后的站台沉到水声下面。",
          "tracks": [
            {
              "entityId": "fish-mouth-door",
              "delay": 0,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 1,
                "density": 1
              }
            },
            {
              "entityId": "fishbone-train",
              "delay": 0.2,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "glowAlpha": 1,
                "density": 1,
                "segments": 8
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "mouth_opened",
              "at": 0.55
            },
            {
              "type": "message",
              "message": "牙齿像扶手一样亮起来。",
              "at": 0.85
            },
            {
              "type": "switchScene",
              "sceneId": "inside-fishbone-car",
              "message": "鱼骨车厢里没有座位，只有潮湿的肋骨和慢慢上升的气泡。旧车票躺在地上，还在发光。",
              "at": 1.35
            }
          ]
        }
      ]
    },
    {
      "id": "inside-fishbone-car",
      "entities": [
        {
          "id": "__backdrop-inside-fishbone-car",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#06111a",
            "ground": "#0f172a",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-inside-fishbone-car",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#0f172a",
            "highlight": "#67e8f9"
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
          "id": "fish-car-cavity",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "insideFishboneCar",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.85,
            "glowAlpha": 0.5,
            "openAmount": 1
          },
          "layer": "background",
          "parallax": 0.18
        },
        {
          "id": "rib-floor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 378,
            "width": 1280,
            "height": 70
          },
          "visual": {
            "type": "ribbedWetFloor",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.9,
            "glowAlpha": 0.28
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "mouth-behind",
          "kind": "prop",
          "transform": {
            "x": 52,
            "y": 260,
            "width": 150,
            "height": 150
          },
          "visual": {
            "type": "glowingFishMouthDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.85,
            "density": 0.45
          },
          "layer": "far",
          "parallax": 0.45
        },
        {
          "id": "accepted-ticket",
          "kind": "prop",
          "transform": {
            "x": 610,
            "y": 392,
            "width": 76,
            "height": 30
          },
          "visual": {
            "type": "oldWetTicket",
            "color": "#ffffff",
            "alpha": 0.82,
            "glowAlpha": 0.45,
            "openAmount": 1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "inside-ticket-breathes",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "car-bubbles",
          "kind": "prop",
          "transform": {
            "x": 320,
            "y": 110,
            "width": 520,
            "height": 250
          },
          "visual": {
            "type": "cabinSlowBubbles",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.9,
            "glowAlpha": 0.38,
            "driftY": 0.55
          },
          "layer": "effect",
          "parallax": 0.75
        },
        {
          "id": "car-mouth-local-frame",
          "kind": "prop",
          "transform": {
            "x": 42,
            "y": 250,
            "width": 170,
            "height": 170
          },
          "visual": {
            "type": "localMouthFrameOccluder",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55,
            "glowAlpha": 0.24,
            "openAmount": 1
          },
          "layer": "foreground",
          "parallax": 1.06
        },
        {
          "id": "car-near-right-rib",
          "kind": "prop",
          "transform": {
            "x": 1110,
            "y": 42,
            "width": 44,
            "height": 406
          },
          "visual": {
            "type": "singleForegroundRib",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55,
            "glowAlpha": 0.24
          },
          "layer": "foreground",
          "parallax": 1.1
        }
      ],
      "timelines": [
        {
          "id": "inside-ticket-breathes",
          "duration": 2.1,
          "doneFlag": "inside-ticket-breathes_done",
          "startMessage": "你在鱼骨车厢里碰到那张旧车票，它像鳃一样轻轻张合。",
          "doneMessage": "车厢肋骨亮了一圈，身后的鱼嘴合拢，只剩水声在地板下面滚动。",
          "tracks": [
            {
              "entityId": "accepted-ticket",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.9,
                "openAmount": 1
              }
            },
            {
              "entityId": "fish-car-cavity",
              "delay": 0.25,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "glowAlpha": 0.82,
                "openAmount": 1
              }
            },
            {
              "entityId": "car-bubbles",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "glowAlpha": 0.72,
                "driftY": 1
              }
            },
            {
              "entityId": "mouth-behind",
              "delay": 0.7,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72,
                "openAmount": 0.18,
                "glowAlpha": 0.42,
                "density": 0.7
              }
            },
            {
              "entityId": "car-mouth-local-frame",
              "delay": 0.7,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 0.8,
                "glowAlpha": 0.5,
                "openAmount": 0.18
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "inside_car_acknowledged",
              "at": 1.25
            },
            {
              "type": "message",
              "message": "旧车票的湿光贴着肋骨传开，证明你已经在车里了。",
              "at": 1.55
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
