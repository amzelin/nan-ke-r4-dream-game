export const generatedR4Spec = {
  "id": "r4-quality-night-bus-sea-window-baseline",
  "title": "夜班公交，海贴近车窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus",
  "initialMessage": "你坐在深夜公交车的最后一排。车里几乎没有人。窗外不是城市，只有一片缓慢移动的海。路灯像浮标一样倒退，司机始终没有回头。",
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
      "id": "night-bus",
      "entities": [
        {
          "id": "__backdrop-night-bus",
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
          "id": "__ground-night-bus",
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
          "id": "bus-window-compositor",
          "kind": "prop",
          "transform": {
            "x": 20,
            "y": 34,
            "width": 1240,
            "height": 308
          },
          "visual": {
            "type": "busWindowSea",
            "color": "#ffffff",
            "alpha": 1,
            "tideHeight": 0.18,
            "darkAmount": 0.02,
            "stationGlow": 0,
            "driftX": 0.12,
            "driftY": 0.08
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bus-floor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "busFloor",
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
          "id": "rear-seat-left",
          "kind": "prop",
          "transform": {
            "x": 42,
            "y": 340,
            "width": 210,
            "height": 82
          },
          "visual": {
            "type": "busSeat",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.2
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "rear-seat-center",
          "kind": "prop",
          "transform": {
            "x": 264,
            "y": 340,
            "width": 210,
            "height": 82
          },
          "visual": {
            "type": "busSeat",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.16
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "rear-seat-right",
          "kind": "prop",
          "transform": {
            "x": 486,
            "y": 340,
            "width": 210,
            "height": 82
          },
          "visual": {
            "type": "busSeat",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.18
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "aisle-pole-mid",
          "kind": "prop",
          "transform": {
            "x": 738,
            "y": 88,
            "width": 18,
            "height": 360
          },
          "visual": {
            "type": "aislePole",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "aisle-pole-front",
          "kind": "prop",
          "transform": {
            "x": 1038,
            "y": 84,
            "width": 18,
            "height": 364
          },
          "visual": {
            "type": "aislePole",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "announcer-panel",
          "kind": "prop",
          "transform": {
            "x": 864,
            "y": 80,
            "width": 228,
            "height": 58
          },
          "visual": {
            "type": "announcerPanel",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.18,
            "glowAlpha": 0.28
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "driver-silhouette",
          "kind": "prop",
          "transform": {
            "x": 1106,
            "y": 146,
            "width": 92,
            "height": 148
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.2
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bell-button",
          "kind": "prop",
          "transform": {
            "x": 588,
            "y": 140,
            "width": 44,
            "height": 44
          },
          "visual": {
            "type": "busBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.2,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "stop-cord",
          "kind": "prop",
          "transform": {
            "x": 584,
            "y": 92,
            "width": 52,
            "height": 244
          },
          "visual": {
            "type": "stopCord",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08,
            "pull": 0
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "ring-once",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "ring-twice",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "ring-once_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "ring-final",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "ring-twice_done"
            }
          ]
        },
        {
          "id": "darkness-veil",
          "kind": "prop",
          "transform": {
            "x": 20,
            "y": 34,
            "width": 1240,
            "height": 308
          },
          "visual": {
            "type": "darknessVeil",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "world",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "ring-once",
          "duration": 1.6,
          "doneFlag": "ring-once_done",
          "startMessage": "你伸手拉了一下垂下来的停车绳。",
          "doneMessage": "报站器报出一个你已经忘记的名字。",
          "tracks": [
            {
              "entityId": "stop-cord",
              "delay": 0,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7,
                "pull": 1
              }
            },
            {
              "entityId": "bell-button",
              "delay": 0.02,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.95,
                "openAmount": 1
              }
            },
            {
              "entityId": "bus-window-compositor",
              "delay": 0.08,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "tideHeight": 0.36,
                "darkAmount": 0.1,
                "driftY": 0.14
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.12,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.42,
                "glowAlpha": 0.4
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring_once",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "海面升高了一点，水光更贴近玻璃。",
              "at": 0.92
            }
          ]
        },
        {
          "id": "ring-twice",
          "duration": 1.7,
          "doneFlag": "ring-twice_done",
          "startMessage": "你又拉了一次那根停车绳。",
          "doneMessage": "这次的站名更短，也更陌生。",
          "tracks": [
            {
              "entityId": "stop-cord",
              "delay": 0,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.9,
                "pull": 1
              }
            },
            {
              "entityId": "bell-button",
              "delay": 0.02,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "bus-window-compositor",
              "delay": 0.08,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "tideHeight": 0.58,
                "darkAmount": 0.24,
                "driftY": 0.22
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.1,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.68,
                "glowAlpha": 0.52
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring_twice",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "路灯像浮标一样从窗边倒退，海水已经抬到窗框中段。",
              "at": 1
            }
          ]
        },
        {
          "id": "ring-final",
          "duration": 2.2,
          "doneFlag": "ring-final_done",
          "startMessage": "你第三次拉动停车绳。",
          "doneMessage": "车厢灯熄灭了，远处只剩一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "stop-cord",
              "delay": 0,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.5,
                "pull": 1
              }
            },
            {
              "entityId": "bell-button",
              "delay": 0.02,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.7,
                "openAmount": 1
              }
            },
            {
              "entityId": "bus-window-compositor",
              "delay": 0.08,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "tideHeight": 0.92,
                "darkAmount": 0.84,
                "stationGlow": 1,
                "driftY": 0.32
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.12,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.94,
                "glowAlpha": 0.16
              }
            },
            {
              "entityId": "darkness-veil",
              "delay": 0.2,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.72
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring_final",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "整面车窗外几乎都是海，只有远处那个小站台还亮着。",
              "at": 1.5
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
