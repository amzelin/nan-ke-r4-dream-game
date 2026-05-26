export const generatedR4Spec = {
  "id": "r4-batch04-cinema-rain-screen-gpt55-pro",
  "title": "旧电影院的雨幕",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "old-cinema",
  "initialMessage": "你坐在一间很旧的小电影院里。前排空着几把红椅子，银幕抖动着，像一盘放坏的童年录像。银幕一侧垂着一根旧拉绳，绳尾几乎碰到湿冷的地板。",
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
      "id": "old-cinema",
      "entities": [
        {
          "id": "__backdrop-old-cinema",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#050814",
            "ground": "#141923",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-old-cinema",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#141923",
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
          "id": "back_wall_decay",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "oldCinemaWall",
            "color": "#ffffff",
            "alpha": 1,
            "stain": 0.55
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "screen_aperture",
          "kind": "prop",
          "transform": {
            "x": 410,
            "y": 62,
            "width": 500,
            "height": 250
          },
          "visual": {
            "type": "cinemaScreenAperture",
            "color": "#ffffff",
            "alpha": 1,
            "rainAmount": 0,
            "doorAmount": 0,
            "reflectionAmount": 0,
            "shake": 1,
            "glowAlpha": 0.2
          },
          "layer": "world",
          "parallax": 0.7
        },
        {
          "id": "screen_pull_rope",
          "kind": "prop",
          "transform": {
            "x": 888,
            "y": 286,
            "width": 46,
            "height": 162
          },
          "visual": {
            "type": "screenPullRope",
            "color": "#ffffff",
            "alpha": 1,
            "wetness": 0,
            "tugAmount": 0,
            "doorPull": 0
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "beat-screen-rain",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "beat-screen-doorway",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "beat-ticket-torn_done"
            }
          ]
        },
        {
          "id": "projector_beam",
          "kind": "prop",
          "transform": {
            "x": 82,
            "y": 86,
            "width": 800,
            "height": 230
          },
          "visual": {
            "type": "projectorBeamDust",
            "color": "#ffffff",
            "alpha": 0.65,
            "density": 0.75,
            "driftX": 0,
            "driftY": 0,
            "glowAlpha": 0.35
          },
          "layer": "effect",
          "parallax": 0.45
        },
        {
          "id": "front_red_chairs",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 328,
            "width": 360,
            "height": 82
          },
          "visual": {
            "type": "redSeatRow",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "wear": 0.7
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "pulled_seat_shadows",
          "kind": "prop",
          "transform": {
            "x": 304,
            "y": 404,
            "width": 420,
            "height": 42
          },
          "visual": {
            "type": "seatShadowFigures",
            "color": "#ffffff",
            "alpha": 0.12,
            "stretch": 0,
            "density": 0.4
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "screen_rain_spill",
          "kind": "prop",
          "transform": {
            "x": 410,
            "y": 306,
            "width": 500,
            "height": 142
          },
          "visual": {
            "type": "screenRainSpill",
            "color": "#ffffff",
            "alpha": 0,
            "depth": 0,
            "drip": 0,
            "glowAlpha": 0.25
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "side_door_usher",
          "kind": "prop",
          "transform": {
            "x": 970,
            "y": 210,
            "width": 120,
            "height": 238
          },
          "visual": {
            "type": "usherDoorTicket",
            "color": "#ffffff",
            "alpha": 1,
            "ticketTear": 0,
            "wetness": 0.15
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-ticket-torn",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-screen-rain_done"
          }
        },
        {
          "id": "aisle_floor_gloss",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 412,
            "width": 900,
            "height": 36
          },
          "visual": {
            "type": "aisleFloorGloss",
            "color": "#ffffff",
            "alpha": 0.12,
            "depth": 0,
            "reflectionAmount": 0
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-screen-rain",
          "duration": 1.8,
          "doneFlag": "beat-screen-rain_done",
          "startMessage": "你靠近银幕边垂下来的旧拉绳。童年巷子的画面抖了一下，雨声却像从影院里响起。",
          "doneMessage": "雨水从银幕下沿流出来，淌到电影院地板上。",
          "tracks": [
            {
              "entityId": "screen_pull_rope",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "tugAmount": 1,
                "wetness": 0.65
              }
            },
            {
              "entityId": "screen_aperture",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "rainAmount": 1,
                "glowAlpha": 0.5
              }
            },
            {
              "entityId": "screen_rain_spill",
              "delay": 0.35,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.85,
                "depth": 1,
                "drip": 1
              }
            },
            {
              "entityId": "aisle_floor_gloss",
              "delay": 0.45,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.55,
                "depth": 1,
                "reflectionAmount": 0.45
              }
            },
            {
              "entityId": "pulled_seat_shadows",
              "delay": 0.55,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72,
                "stretch": 1,
                "density": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "rain_started",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "前排椅子的影子被水拉长，慢慢像有人坐在那里。",
              "at": 1.15
            }
          ]
        },
        {
          "id": "beat-ticket-torn",
          "duration": 1.4,
          "doneFlag": "beat-ticket-torn_done",
          "startMessage": "检票员站在侧门旁边，没有看你。湿电影票贴在他的手指上。",
          "doneMessage": "他把湿掉的电影票撕成两半，纸边像被雨泡软的皮肤。",
          "tracks": [
            {
              "entityId": "side_door_usher",
              "delay": 0,
              "duration": 0.95,
              "ease": "inOutSine",
              "visualTo": {
                "ticketTear": 1,
                "wetness": 1
              }
            },
            {
              "entityId": "projector_beam",
              "delay": 0.1,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "driftX": 1,
                "driftY": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ticket_torn",
              "at": 0.7
            },
            {
              "type": "message",
              "message": "没有人进场，也没有人退场。只有那张票分成了两半。",
              "at": 1.05
            }
          ]
        },
        {
          "id": "beat-screen-doorway",
          "duration": 2,
          "doneFlag": "beat-screen-doorway_done",
          "startMessage": "你再次走近银幕边那根湿绳。银幕框的边缘开始变厚，像一座巷口的门洞。",
          "doneMessage": "门洞里是小时候的巷子，可门洞外仍映着电影院的红椅子。",
          "tracks": [
            {
              "entityId": "screen_pull_rope",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "tugAmount": 1.35,
                "wetness": 1,
                "doorPull": 1
              }
            },
            {
              "entityId": "screen_aperture",
              "delay": 0.08,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "doorAmount": 1,
                "reflectionAmount": 1,
                "rainAmount": 1,
                "glowAlpha": 0.75
              }
            },
            {
              "entityId": "screen_rain_spill",
              "delay": 0.15,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "depth": 1,
                "drip": 1.4,
                "glowAlpha": 0.45
              }
            },
            {
              "entityId": "aisle_floor_gloss",
              "delay": 0.25,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.75,
                "depth": 1,
                "reflectionAmount": 1
              }
            },
            {
              "entityId": "pulled_seat_shadows",
              "delay": 0.4,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9,
                "stretch": 1.35,
                "density": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "doorway_open",
              "at": 0.85
            },
            {
              "type": "message",
              "message": "巷口没有把影院带走；影院也没有放你离开。两边互相倒映着。",
              "at": 1.45
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
