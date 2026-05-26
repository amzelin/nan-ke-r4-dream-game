export const generatedR4Spec = {
  "id": "r4-batch03-phone-booth-snow-voice-gpt55-pro",
  "title": "空街红色电话亭与无号码纸条",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "empty-snow-street",
  "initialMessage": "空街上只有红色电话亭亮着，亭里积着薄雪，听筒悬在半空。",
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
      "id": "empty-snow-street",
      "entities": [
        {
          "id": "__backdrop-empty-snow-street",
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
          "id": "__ground-empty-snow-street",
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
          "id": "street-haze",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "streetSnowHaze",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55,
            "slant": 0.35,
            "driftX": 0,
            "driftY": 0
          },
          "layer": "background",
          "parallax": 0.06
        },
        {
          "id": "empty-road",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 332,
            "width": 1280,
            "height": 116
          },
          "visual": {
            "type": "emptyRoad",
            "color": "#ffffff",
            "alpha": 1,
            "floorRatio": 0.68
          },
          "layer": "far",
          "parallax": 0.32
        },
        {
          "id": "road-lamps",
          "kind": "prop",
          "transform": {
            "x": 540,
            "y": 120,
            "width": 650,
            "height": 315
          },
          "visual": {
            "type": "snowCoveredRoadLamps",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.08,
            "openAmount": 0
          },
          "layer": "far",
          "parallax": 0.55
        },
        {
          "id": "phone-booth",
          "kind": "solid",
          "transform": {
            "x": 330,
            "y": 182,
            "width": 134,
            "height": 266
          },
          "visual": {
            "type": "redPhoneBooth",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.12
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "hanging-handset",
          "kind": "prop",
          "transform": {
            "x": 391,
            "y": 270,
            "width": 34,
            "height": 82
          },
          "visual": {
            "type": "hangingHandset",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "lift-receiver-hear-snow",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "black-phone-cord",
          "kind": "prop",
          "transform": {
            "x": 416,
            "y": 386,
            "width": 652,
            "height": 52
          },
          "visual": {
            "type": "phoneCordSnake",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.03,
            "length": 0.03,
            "slant": 0.45
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "cord-draws-black-line",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "lift-receiver-hear-snow_done"
          }
        },
        {
          "id": "cord-end-knot",
          "kind": "prop",
          "transform": {
            "x": 1034,
            "y": 398,
            "width": 46,
            "height": 32
          },
          "visual": {
            "type": "cordEndKnot",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "booth-opens-into-white-room",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "cord-draws-black-line_done"
          }
        },
        {
          "id": "booth-door-cold-light",
          "kind": "prop",
          "transform": {
            "x": 356,
            "y": 218,
            "width": 78,
            "height": 214
          },
          "visual": {
            "type": "boothDoorColdLight",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "street-foreground-flakes",
          "kind": "prop",
          "transform": {
            "x": 320,
            "y": 172,
            "width": 156,
            "height": 286
          },
          "visual": {
            "type": "nearSparseSnow",
            "color": "#ffffff",
            "alpha": 0.42,
            "density": 0.28,
            "slant": 0.25
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "lift-receiver-hear-snow",
          "duration": 1.8,
          "doneFlag": "lift-receiver-hear-snow_done",
          "startMessage": "你碰到冰冷的听筒。",
          "doneMessage": "听筒里没有人说话，只有风雪声贴着耳朵。",
          "tracks": [
            {
              "entityId": "hanging-handset",
              "delay": 0,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 383,
                "y": 304,
                "width": 40,
                "height": 58,
                "rotation": -7
              }
            },
            {
              "entityId": "hanging-handset",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.35,
                "openAmount": 1
              }
            },
            {
              "entityId": "street-haze",
              "delay": 0.25,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.95,
                "slant": 0.58,
                "driftX": 1,
                "driftY": 1
              }
            },
            {
              "entityId": "street-foreground-flakes",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.58,
                "density": 0.5,
                "slant": 0.42
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "receiver_lifted",
              "at": 0.15
            },
            {
              "type": "message",
              "message": "电话亭里的薄雪被风声震得轻轻抖动。",
              "at": 1.1
            }
          ]
        },
        {
          "id": "cord-draws-black-line",
          "duration": 3.1,
          "doneFlag": "cord-draws-black-line_done",
          "startMessage": "黑色电话线开始从亭子里往外爬。",
          "doneMessage": "它沿着马路画出弯弯曲曲的黑线，远处路灯一盏盏被雪盖住。",
          "tracks": [
            {
              "entityId": "black-phone-cord",
              "delay": 0,
              "duration": 2.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "length": 1,
                "slant": 0.72
              }
            },
            {
              "entityId": "street-haze",
              "delay": 0.2,
              "duration": 2.3,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1.18,
                "slant": 0.72,
                "driftX": 1.6,
                "driftY": 1.2
              }
            },
            {
              "entityId": "road-lamps",
              "delay": 0.35,
              "duration": 2.45,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "cord-end-knot",
              "delay": 2.05,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.18
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "cord_extended",
              "at": 2.45
            },
            {
              "type": "message",
              "message": "线的尽头停在雪上，像一条小蛇回头等你。",
              "at": 2.75
            }
          ]
        },
        {
          "id": "booth-opens-into-white-room",
          "duration": 2.4,
          "doneFlag": "booth-opens-into-white-room_done",
          "startMessage": "你顺着黑线走到尽头。",
          "doneMessage": "电话亭门自己打开，里面不是街道，而是一间很小的白色房间。",
          "tracks": [
            {
              "entityId": "phone-booth",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.55
              }
            },
            {
              "entityId": "booth-door-cold-light",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "booth_opened_to_room",
              "at": 0.8
            },
            {
              "type": "message",
              "message": "红门没有人推，却慢慢向外张开。",
              "at": 0.9
            },
            {
              "type": "disableBody",
              "entityId": "phone-booth",
              "at": 1.25
            },
            {
              "type": "switchScene",
              "sceneId": "numberless-white-room",
              "message": "你站在白色小房间里，墙上贴满没有号码的电话纸条。",
              "at": 1.75
            }
          ]
        }
      ]
    },
    {
      "id": "numberless-white-room",
      "entities": [
        {
          "id": "__backdrop-numberless-white-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#f8fafc",
            "ground": "#e5e7eb",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-numberless-white-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#e5e7eb",
            "highlight": "#ffffff"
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
          "id": "white-room-snow-dust",
          "kind": "prop",
          "transform": {
            "x": 170,
            "y": 64,
            "width": 620,
            "height": 384
          },
          "visual": {
            "type": "whiteRoomSnowDust",
            "color": "#ffffff",
            "alpha": 0.28,
            "density": 0.35
          },
          "layer": "background",
          "parallax": 1
        },
        {
          "id": "tiny-white-room-shell",
          "kind": "solid",
          "transform": {
            "x": 170,
            "y": 64,
            "width": 620,
            "height": 384
          },
          "visual": {
            "type": "tinyWhiteRoom",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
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
          "id": "numberless-phone-notes",
          "kind": "prop",
          "transform": {
            "x": 205,
            "y": 92,
            "width": 550,
            "height": 286
          },
          "visual": {
            "type": "numberlessPhoneNotes",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1,
            "openAmount": 0.2
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "notes-answer-with-snow",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "room-dangling-receiver-shadow",
          "kind": "prop",
          "transform": {
            "x": 442,
            "y": 124,
            "width": 78,
            "height": 236
          },
          "visual": {
            "type": "roomReceiverShadow",
            "color": "#ffffff",
            "alpha": 0.42,
            "length": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "room-floor-line",
          "kind": "prop",
          "transform": {
            "x": 220,
            "y": 390,
            "width": 520,
            "height": 36
          },
          "visual": {
            "type": "thinBlackLineOnWhiteFloor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1
          },
          "layer": "world",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "notes-answer-with-snow",
          "duration": 2.2,
          "doneFlag": "notes-answer-with-snow_done",
          "startMessage": "你靠近墙上的纸条。",
          "doneMessage": "每张纸都空着号码，只发出细小的风雪声。",
          "tracks": [
            {
              "entityId": "numberless-phone-notes",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "density": 1.25
              }
            },
            {
              "entityId": "room-dangling-receiver-shadow",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.7,
                "length": 1.18
              }
            },
            {
              "entityId": "white-room-snow-dust",
              "delay": 0.25,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.62,
                "density": 0.8
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "numberless_notes_rustle",
              "at": 0.4
            },
            {
              "type": "message",
              "message": "纸条轻轻翻起，却仍然没有一个号码出现。",
              "at": 1.35
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
