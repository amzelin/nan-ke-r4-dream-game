export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window",
  "title": "深夜公交车最后一排的海",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus-cabin",
  "initialMessage": "你坐在深夜行驶的公交车最后一排。车里几乎没有人，司机始终没有回头。窗外不是城市，而是一片缓慢移动的海。",
  "player": {
    "entityId": "player",
    "start": {
      "x": 130,
      "y": 330
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "night-bus-cabin",
      "entities": [
        {
          "id": "__backdrop-night-bus-cabin",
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
          "id": "__ground-night-bus-cabin",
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
            "x": 130,
            "y": 330,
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
          "id": "bus-frame",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "busInteriorFrame",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "rear-seat",
          "kind": "solid",
          "transform": {
            "x": 56,
            "y": 368,
            "width": 240,
            "height": 22
          },
          "visual": {
            "type": "rearSeatBench",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "sea-window",
          "kind": "solid",
          "transform": {
            "x": 336,
            "y": 86,
            "width": 784,
            "height": 268
          },
          "visual": {
            "type": "busSeaWindow",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.16
          },
          "layer": "far",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "driver",
          "kind": "solid",
          "transform": {
            "x": 1088,
            "y": 170,
            "width": 92,
            "height": 182
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "route-display",
          "kind": "solid",
          "transform": {
            "x": 520,
            "y": 40,
            "width": 260,
            "height": 30
          },
          "visual": {
            "type": "routeDisplay",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.45
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "stop-bell",
          "kind": "solid",
          "transform": {
            "x": 284,
            "y": 238,
            "width": 34,
            "height": 34
          },
          "visual": {
            "type": "stopBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.2
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "press-bell-1",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "press-bell-2",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "press-bell-1_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "press-bell-3",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "press-bell-2_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "press-bell-4",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "press-bell-3_done"
            }
          ]
        },
        {
          "id": "cabin-light-1",
          "kind": "solid",
          "transform": {
            "x": 180,
            "y": 28,
            "width": 118,
            "height": 16
          },
          "visual": {
            "type": "cabinLight",
            "color": "#ffffff",
            "alpha": 0.85,
            "glowAlpha": 0.55
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "cabin-light-2",
          "kind": "solid",
          "transform": {
            "x": 510,
            "y": 28,
            "width": 118,
            "height": 16
          },
          "visual": {
            "type": "cabinLight",
            "color": "#ffffff",
            "alpha": 0.85,
            "glowAlpha": 0.55
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "cabin-light-3",
          "kind": "solid",
          "transform": {
            "x": 840,
            "y": 28,
            "width": 118,
            "height": 16
          },
          "visual": {
            "type": "cabinLight",
            "color": "#ffffff",
            "alpha": 0.85,
            "glowAlpha": 0.55
          },
          "layer": "foreground",
          "body": {
            "type": "solid",
            "enabled": false
          }
        }
      ],
      "timelines": [
        {
          "id": "press-bell-1",
          "duration": 1.4,
          "doneFlag": "press-bell-1_done",
          "startMessage": "你按下停车铃。",
          "doneMessage": "窗外的海面抬高了一点，水光更靠近玻璃。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "sea-window",
              "delay": 0.15,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.24
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_1",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器报出一个你已经忘记的站名。",
              "at": 0.55
            }
          ]
        },
        {
          "id": "press-bell-2",
          "duration": 1.5,
          "doneFlag": "press-bell-2_done",
          "startMessage": "你又按了一次。",
          "doneMessage": "海面再次升高，像在跟车窗平行地呼吸。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.82
              }
            },
            {
              "entityId": "sea-window",
              "delay": 0.1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.3
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_2",
              "at": 0
            },
            {
              "type": "message",
              "message": "路灯像浮标一样从窗外倒退。",
              "at": 0.75
            }
          ]
        },
        {
          "id": "press-bell-3",
          "duration": 1.6,
          "doneFlag": "press-bell-3_done",
          "startMessage": "你第三次按下停车铃。",
          "doneMessage": "水光已经贴近整排车窗的下沿。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.25,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.92
              }
            },
            {
              "entityId": "sea-window",
              "delay": 0.1,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.38
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_3",
              "at": 0
            },
            {
              "type": "message",
              "message": "司机还是没有回头。",
              "at": 0.9
            }
          ]
        },
        {
          "id": "press-bell-4",
          "duration": 2.3,
          "doneFlag": "press-bell-4_done",
          "startMessage": "你最后一次按下停车铃。",
          "doneMessage": "车厢灯熄灭了。海水几乎贴住整面车窗，远处只有一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "cabin-light-1",
              "delay": 1.1,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.06,
                "glowAlpha": 0.04
              }
            },
            {
              "entityId": "route-display",
              "delay": 1.1,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.35,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "sea-window",
              "delay": 1.1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.52
              }
            },
            {
              "entityId": "cabin-light-2",
              "delay": 1.16,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.06,
                "glowAlpha": 0.04
              }
            },
            {
              "entityId": "cabin-light-3",
              "delay": 1.22,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.06,
                "glowAlpha": 0.04
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_4",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器又报出一个名字，但你已经完全想不起来它属于哪里。",
              "at": 0.5
            },
            {
              "type": "setFlag",
              "flag": "blackout",
              "at": 1.1
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
