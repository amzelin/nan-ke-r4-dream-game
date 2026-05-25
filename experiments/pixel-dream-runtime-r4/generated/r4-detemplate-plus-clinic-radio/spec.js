export const generatedR4Spec = {
  "id": "r4-detemplate-plus-clinic-radio",
  "title": "小诊所里的旧收音机",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "clinic-room",
  "initialMessage": "一间很小的诊所，静得像没人呼吸。墙上没有挂号牌，只有一台旧收音机。",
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
      "id": "clinic-room",
      "entities": [
        {
          "id": "__backdrop-clinic-room",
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
          "id": "__ground-clinic-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#1c2430",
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
          "id": "clinic-back-wall",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 70,
            "width": 1160,
            "height": 330
          },
          "visual": {
            "type": "clinicWall",
            "color": "#ffffff",
            "alpha": 1,
            "bulge": 0,
            "ear": 0
          },
          "layer": "world"
        },
        {
          "id": "clinic-floor-strip",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 398,
            "width": 1160,
            "height": 50
          },
          "visual": {
            "type": "floorStrip",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "radio-table",
          "kind": "solid",
          "transform": {
            "x": 760,
            "y": 330,
            "width": 170,
            "height": 72
          },
          "visual": {
            "type": "radioTable",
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
          "id": "old-radio",
          "kind": "solid",
          "transform": {
            "x": 788,
            "y": 248,
            "width": 130,
            "height": 82
          },
          "visual": {
            "type": "oldRadio",
            "color": "#ffffff",
            "alpha": 1,
            "dialStep": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          },
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "radio-step-1",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "radio-step-2",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "radio-step-1_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "radio-step-3",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "radio-step-2_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "wallpaper-listens",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "radio-step-3_done"
            }
          ]
        },
        {
          "id": "waiting-bench",
          "kind": "solid",
          "transform": {
            "x": 190,
            "y": 312,
            "width": 270,
            "height": 88
          },
          "visual": {
            "type": "waitingBench",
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
          "id": "shadow-patient",
          "kind": "prop",
          "transform": {
            "x": 220,
            "y": 238,
            "width": 180,
            "height": 162
          },
          "visual": {
            "type": "shadowPatient",
            "color": "#ffffff",
            "alpha": 1,
            "pose": 0,
            "driftX": 0,
            "driftY": 0
          },
          "layer": "actor"
        },
        {
          "id": "wallpaper-bulge-zone",
          "kind": "prop",
          "transform": {
            "x": 905,
            "y": 142,
            "width": 190,
            "height": 172
          },
          "visual": {
            "type": "wallBulge",
            "color": "#ffffff",
            "alpha": 1,
            "bulge": 0,
            "ear": 0,
            "glowAlpha": 0
          },
          "layer": "world"
        },
        {
          "id": "ceiling-light",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 92,
            "width": 150,
            "height": 58
          },
          "visual": {
            "type": "ceilingLight",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.2
          },
          "layer": "effect"
        },
        {
          "id": "foreground-vignette-left",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 70,
            "width": 30,
            "height": 330
          },
          "visual": {
            "type": "edgeMask",
            "color": "#ffffff",
            "alpha": 0.5
          },
          "layer": "foreground"
        },
        {
          "id": "foreground-vignette-right",
          "kind": "prop",
          "transform": {
            "x": 1170,
            "y": 70,
            "width": 30,
            "height": 330
          },
          "visual": {
            "type": "edgeMask",
            "color": "#ffffff",
            "alpha": 0.5
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "radio-step-1",
          "duration": 1.6,
          "doneFlag": "radio-step-1_done",
          "startMessage": "收音机没有声音，旋钮却自己慢慢转了一格。",
          "doneMessage": "候诊椅上的影子换了个坐姿。",
          "tracks": [
            {
              "entityId": "old-radio",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "dialStep": 1,
                "glowAlpha": 0.25
              }
            },
            {
              "entityId": "ceiling-light",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.28
              }
            },
            {
              "entityId": "shadow-patient",
              "delay": 0.45,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "pose": 1,
                "driftX": 6,
                "driftY": -2
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "radio_step_1_done",
              "at": 1.2
            },
            {
              "type": "message",
              "message": "明明没有播音，房间却像听见了什么。",
              "at": 1.25
            }
          ]
        },
        {
          "id": "radio-step-2",
          "duration": 1.7,
          "doneFlag": "radio-step-2_done",
          "startMessage": "旋钮又自己转了一格。",
          "doneMessage": "那团影子又换了姿势，像在等很久。",
          "tracks": [
            {
              "entityId": "old-radio",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "dialStep": 2,
                "glowAlpha": 0.32
              }
            },
            {
              "entityId": "ceiling-light",
              "delay": 0.3,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.22
              }
            },
            {
              "entityId": "shadow-patient",
              "delay": 0.45,
              "duration": 0.85,
              "ease": "inOutSine",
              "visualTo": {
                "pose": 2,
                "driftX": -5,
                "driftY": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "radio_step_2_done",
              "at": 1.25
            },
            {
              "type": "message",
              "message": "候诊椅没有响，只有坐姿在变。",
              "at": 1.3
            }
          ]
        },
        {
          "id": "radio-step-3",
          "duration": 1.8,
          "doneFlag": "radio-step-3_done",
          "startMessage": "第三格。旋钮像被一只看不见的手捏着。",
          "doneMessage": "影子坐直了，像忽然在听你。",
          "tracks": [
            {
              "entityId": "old-radio",
              "delay": 0,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "dialStep": 3,
                "glowAlpha": 0.38
              }
            },
            {
              "entityId": "ceiling-light",
              "delay": 0.2,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.3
              }
            },
            {
              "entityId": "shadow-patient",
              "delay": 0.5,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "pose": 3,
                "driftX": 0,
                "driftY": -4
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "radio_step_3_done",
              "at": 1.3
            },
            {
              "type": "message",
              "message": "你说不清是在看收音机，还是被什么东西听着。",
              "at": 1.38
            }
          ]
        },
        {
          "id": "wallpaper-listens",
          "duration": 2.4,
          "doneFlag": "wallpaper-listens_done",
          "startMessage": "最后一格转过去，收音机背后的墙纸忽然鼓了起来。",
          "doneMessage": "像有人贴在墙里面，把耳朵轻轻压向你。",
          "tracks": [
            {
              "entityId": "old-radio",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "dialStep": 4,
                "glowAlpha": 0.45
              }
            },
            {
              "entityId": "shadow-patient",
              "delay": 0.2,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "pose": 4,
                "driftX": 3,
                "driftY": 0
              }
            },
            {
              "entityId": "wallpaper-bulge-zone",
              "delay": 0.5,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "bulge": 1,
                "ear": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "clinic-back-wall",
              "delay": 0.5,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "bulge": 0.45,
                "ear": 0.6
              }
            },
            {
              "entityId": "ceiling-light",
              "delay": 0.6,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.12
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "wallpaper_listening",
              "at": 1.9
            },
            {
              "type": "message",
              "message": "墙里的人没有出来，只把耳朵贴得更近。",
              "at": 2
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
