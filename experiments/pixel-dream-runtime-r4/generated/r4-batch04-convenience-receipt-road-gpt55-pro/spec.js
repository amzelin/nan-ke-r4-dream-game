export const generatedR4Spec = {
  "id": "r4-batch04-convenience-receipt-road-gpt55-pro",
  "title": "半夜便利店的收据路",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "midnight-store",
  "initialMessage": "半夜的便利店亮得像没有影子。收银台上只有一只小铃在等你。",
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
      "id": "midnight-store",
      "entities": [
        {
          "id": "__backdrop-midnight-store",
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
          "id": "__ground-midnight-store",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#d9e3ef",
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
          "id": "store-white-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "convenienceStoreInterior",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.38,
            "panels": 5
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "ceiling-light-wash",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 24,
            "width": 1120,
            "height": 88
          },
          "visual": {
            "type": "fluorescentWash",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55,
            "density": 0.45
          },
          "layer": "effect",
          "parallax": 0.05
        },
        {
          "id": "freezer-moon-glass",
          "kind": "prop",
          "transform": {
            "x": 72,
            "y": 126,
            "width": 226,
            "height": 236
          },
          "visual": {
            "type": "freezerMoonGlass",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35,
            "driftX": 0,
            "driftY": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "watching-shelves",
          "kind": "solid",
          "transform": {
            "x": 360,
            "y": 168,
            "width": 545,
            "height": 206
          },
          "visual": {
            "type": "watchingShelves",
            "color": "#ffffff",
            "alpha": 1,
            "faceAlpha": 0,
            "openAmount": 0,
            "density": 0.35
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "counter-register-bell",
          "kind": "solid",
          "transform": {
            "x": 760,
            "y": 306,
            "width": 272,
            "height": 104
          },
          "visual": {
            "type": "counterRegisterBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.12,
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
            "timelineId": "press-the-small-bell",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "receipt-road",
          "kind": "platform",
          "transform": {
            "x": 842,
            "y": 360,
            "width": 74,
            "height": 18
          },
          "visual": {
            "type": "receiptRoad",
            "color": "#ffffff",
            "alpha": 0,
            "curl": 0,
            "length": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "glass-door-to-next-store",
          "kind": "prop",
          "transform": {
            "x": 1138,
            "y": 150,
            "width": 102,
            "height": 298
          },
          "visual": {
            "type": "doorToIdenticalStore",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "walk-the-receipt-road",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "press-the-small-bell_done"
          }
        },
        {
          "id": "front-door-edge",
          "kind": "prop",
          "transform": {
            "x": 1128,
            "y": 140,
            "width": 122,
            "height": 308
          },
          "visual": {
            "type": "narrowDoorFrame",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.22
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "press-the-small-bell",
          "duration": 3.6,
          "doneFlag": "press-the-small-bell_done",
          "startMessage": "你按下小铃。声音很小，却像在每排货架背后继续响。",
          "doneMessage": "收银机吐出的收据垂到地上，卷成一条白色的小路。",
          "tracks": [
            {
              "entityId": "counter-register-bell",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.85
              }
            },
            {
              "entityId": "watching-shelves",
              "delay": 0.35,
              "duration": 2.25,
              "ease": "inOutSine",
              "to": {
                "x": 395,
                "y": 132,
                "width": 470,
                "height": 164,
                "rotation": 0
              }
            },
            {
              "entityId": "watching-shelves",
              "delay": 0.55,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "faceAlpha": 1,
                "openAmount": 1,
                "density": 0.9
              }
            },
            {
              "entityId": "receipt-road",
              "delay": 1.05,
              "duration": 2.05,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "curl": 1,
                "length": 1,
                "glowAlpha": 0.28
              }
            },
            {
              "entityId": "receipt-road",
              "delay": 1.15,
              "duration": 1.9,
              "ease": "outCubic",
              "to": {
                "x": 804,
                "y": 386,
                "width": 360,
                "height": 52,
                "rotation": 0
              }
            },
            {
              "entityId": "glass-door-to-next-store",
              "delay": 2.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.75,
                "openAmount": 0.08
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_pressed",
              "at": 0
            },
            {
              "type": "message",
              "message": "包装纸上浮出睡着的人脸。它们没有醒，却都朝向你。",
              "at": 2.25
            },
            {
              "type": "enableBody",
              "entityId": "receipt-road",
              "at": 2.55
            },
            {
              "type": "setFlag",
              "flag": "receipt_path_ready",
              "at": 3.05
            }
          ]
        },
        {
          "id": "walk-the-receipt-road",
          "duration": 1.35,
          "doneFlag": "walk-the-receipt-road_done",
          "startMessage": "你沿着收据路走到门口。玻璃门外没有街道。",
          "doneMessage": "门外仍是便利店，只是更白；小铃声还在里面响。",
          "tracks": [
            {
              "entityId": "glass-door-to-next-store",
              "delay": 0,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "front-door-edge",
              "delay": 0,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.75
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_opened_to_echo",
              "at": 0.5
            },
            {
              "type": "switchScene",
              "sceneId": "echo-store",
              "message": "你走进另一间一模一样的便利店。灯光更白，铃声没有停。",
              "at": 0.92
            }
          ]
        }
      ]
    },
    {
      "id": "echo-store",
      "entities": [
        {
          "id": "__backdrop-echo-store",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#f8fbff",
            "ground": "#f1f5f9",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-echo-store",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#f8fafc",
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
          "id": "echo-store-white-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "convenienceStoreInterior",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.82,
            "panels": 7
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "echo-ceiling-light-wash",
          "kind": "prop",
          "transform": {
            "x": 55,
            "y": 18,
            "width": 1170,
            "height": 100
          },
          "visual": {
            "type": "fluorescentWash",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.95,
            "density": 0.8
          },
          "layer": "effect",
          "parallax": 0.05
        },
        {
          "id": "echo-freezer-moon-glass",
          "kind": "prop",
          "transform": {
            "x": 72,
            "y": 126,
            "width": 226,
            "height": 236
          },
          "visual": {
            "type": "freezerMoonGlass",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.58,
            "driftX": 0.16,
            "driftY": 0.08
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "echo-watching-shelves",
          "kind": "solid",
          "transform": {
            "x": 360,
            "y": 168,
            "width": 545,
            "height": 206
          },
          "visual": {
            "type": "watchingShelves",
            "color": "#ffffff",
            "alpha": 1,
            "faceAlpha": 0.75,
            "openAmount": 0.18,
            "density": 0.7
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "echo-counter-register-bell",
          "kind": "solid",
          "transform": {
            "x": 760,
            "y": 306,
            "width": 272,
            "height": 104
          },
          "visual": {
            "type": "counterRegisterBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.75,
            "openAmount": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "echo-bell-keeps-ringing",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "echo-receipt-road-stub",
          "kind": "prop",
          "transform": {
            "x": 14,
            "y": 392,
            "width": 260,
            "height": 46
          },
          "visual": {
            "type": "receiptRoad",
            "color": "#ffffff",
            "alpha": 0.82,
            "curl": 0.85,
            "length": 1,
            "glowAlpha": 0.2
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "echo-glass-door",
          "kind": "prop",
          "transform": {
            "x": 1138,
            "y": 150,
            "width": 102,
            "height": 298
          },
          "visual": {
            "type": "doorToIdenticalStore",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.48,
            "openAmount": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "echo-front-door-edge",
          "kind": "prop",
          "transform": {
            "x": 1128,
            "y": 140,
            "width": 122,
            "height": 308
          },
          "visual": {
            "type": "narrowDoorFrame",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "echo-bell-keeps-ringing",
          "duration": 2.4,
          "doneFlag": "echo-bell-keeps-ringing_done",
          "startMessage": "你碰到这间店里同一只小铃；它像已经被按过，仍在发亮。",
          "doneMessage": "更白的灯光把货架又推远一点。铃声留在玻璃和月亮之间，没有店员出现。",
          "tracks": [
            {
              "entityId": "echo-counter-register-bell",
              "delay": 0,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "echo-ceiling-light-wash",
              "delay": 0.15,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "density": 1
              }
            },
            {
              "entityId": "echo-watching-shelves",
              "delay": 0.25,
              "duration": 1.55,
              "ease": "inOutSine",
              "to": {
                "x": 410,
                "y": 130,
                "width": 452,
                "height": 158,
                "rotation": 0
              }
            },
            {
              "entityId": "echo-watching-shelves",
              "delay": 0.25,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "faceAlpha": 1,
                "openAmount": 1,
                "density": 1
              }
            },
            {
              "entityId": "echo-freezer-moon-glass",
              "delay": 0.5,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.82,
                "driftX": 0.28,
                "driftY": 0.16
              }
            },
            {
              "entityId": "echo-receipt-road-stub",
              "delay": 0.8,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "curl": 1,
                "length": 1,
                "glowAlpha": 0.36
              }
            },
            {
              "entityId": "echo-glass-door",
              "delay": 1.15,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.78,
                "openAmount": 0.12
              }
            },
            {
              "entityId": "echo-front-door-edge",
              "delay": 1.15,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.72
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "第二间便利店没有变成街道；它只是把第一间店的光和铃声重复得更白。",
              "at": 1.85
            },
            {
              "type": "setFlag",
              "flag": "echo_store_acknowledged",
              "at": 2.05
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
