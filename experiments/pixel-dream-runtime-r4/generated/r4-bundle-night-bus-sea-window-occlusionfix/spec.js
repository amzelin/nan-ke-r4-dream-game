export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window-occlusionfix",
  "title": "夜班公交，海贴着窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus",
  "initialMessage": "你坐在深夜公交的最后一排。车里几乎没人，司机始终没有回头。窗外不是城市，是一片缓慢后退的海。你身旁垂下一根停车铃拉绳，末端的小把手还亮着。",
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
            "ground": "#1f2937",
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
          "id": "outside-view",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "busWindowView",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far"
        },
        {
          "id": "distant-platform",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "distantPlatform",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far"
        },
        {
          "id": "rear-seats",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 292,
            "width": 236,
            "height": 118
          },
          "visual": {
            "type": "rearSeatBank",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "mid-seats",
          "kind": "prop",
          "transform": {
            "x": 420,
            "y": 300,
            "width": 220,
            "height": 104
          },
          "visual": {
            "type": "rearSeatBank",
            "color": "#ffffff",
            "alpha": 0.88
          },
          "layer": "world"
        },
        {
          "id": "front-seats",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 300,
            "width": 220,
            "height": 104
          },
          "visual": {
            "type": "rearSeatBank",
            "color": "#ffffff",
            "alpha": 0.82
          },
          "layer": "world"
        },
        {
          "id": "driver",
          "kind": "prop",
          "transform": {
            "x": 1088,
            "y": 176,
            "width": 82,
            "height": 156
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor"
        },
        {
          "id": "announcer-panel",
          "kind": "prop",
          "transform": {
            "x": 548,
            "y": 86,
            "width": 184,
            "height": 36
          },
          "visual": {
            "type": "announcerPanel",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "stop-bell",
          "kind": "prop",
          "transform": {
            "x": 236,
            "y": 92,
            "width": 58,
            "height": 270
          },
          "visual": {
            "type": "stopBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.45
          },
          "layer": "foreground",
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "bell-first",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "bell-second",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "bell-first_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "bell-third",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "bell-second_done"
            }
          ]
        },
        {
          "id": "bus-frame",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "busInteriorFrame",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "bell-first",
          "duration": 1.8,
          "doneFlag": "bell-first_done",
          "startMessage": "你拉了一下身旁垂下的停车铃拉绳。",
          "doneMessage": "报站器响起一个你已经忘掉的名字，窗外海面抬高了一点。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.16,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.08,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.95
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
              "message": "“——站到了。”名字像从水里念出来，你没有记住。",
              "at": 0.45
            }
          ]
        },
        {
          "id": "bell-second",
          "duration": 1.9,
          "doneFlag": "bell-second_done",
          "startMessage": "你又拉了一次那根拉绳。",
          "doneMessage": "海水的反光已经贴近窗沿，路灯像浮标一样倒退。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.16,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.08,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1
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
              "message": "又一个站名被报出来，立刻就从脑子里滑走了。",
              "at": 0.52
            }
          ]
        },
        {
          "id": "bell-third",
          "duration": 2.4,
          "doneFlag": "bell-third_done",
          "startMessage": "第三次，拉绳带出的铃声在空车厢里回荡。",
          "doneMessage": "车厢灯熄灭了。海水几乎贴满整面车窗，远处只剩一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "stop-bell",
              "delay": 0,
              "duration": 0.18,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "announcer-panel",
              "delay": 0.06,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1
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
              "type": "setFlag",
              "flag": "lights_out",
              "at": 0.38
            },
            {
              "type": "setFlag",
              "flag": "platform_seen",
              "at": 0.86
            },
            {
              "type": "message",
              "message": "司机没有回头。黑下去的窗边，只有远处一个小站台还亮着。",
              "at": 1.02
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
