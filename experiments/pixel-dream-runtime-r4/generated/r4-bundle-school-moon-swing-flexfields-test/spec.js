export const generatedR4Spec = {
  "id": "r4-bundle-school-moon-swing-flexfields-test",
  "title": "月亮吊在秋千上",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-playground",
  "initialMessage": "夜里回到小学操场。教学楼一片漆黑，只有操场中央的秋千还在慢慢晃，月亮像一盏巨大的圆灯挂在秋千架上。",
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
      "id": "night-playground",
      "entities": [
        {
          "id": "__backdrop-night-playground",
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
          "id": "__ground-night-playground",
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
          "id": "school_building",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 126,
            "width": 760,
            "height": 156
          },
          "visual": {
            "type": "schoolBuildingSilhouette",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "track_field",
          "kind": "prop",
          "transform": {
            "x": 36,
            "y": 252,
            "width": 1208,
            "height": 196
          },
          "visual": {
            "type": "trackField",
            "color": "#ffffff",
            "alpha": 1,
            "ripple": 0,
            "orbit": 0,
            "speed": 0.15
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "swing_moon",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 132,
            "width": 190,
            "height": 246
          },
          "visual": {
            "type": "swingMoonRig",
            "color": "#ffffff",
            "alpha": 1,
            "swingAmp": 0.18,
            "glowAlpha": 0.34,
            "shadowPull": 0.2
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "push-the-swing",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "shadow_step_1",
          "kind": "platform",
          "transform": {
            "x": 648,
            "y": 428,
            "width": 132,
            "height": 18
          },
          "visual": {
            "type": "shadowStep",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0.1,
            "edgeGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "shadow_step_2",
          "kind": "platform",
          "transform": {
            "x": 790,
            "y": 430,
            "width": 132,
            "height": 18
          },
          "visual": {
            "type": "shadowStep",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0.1,
            "edgeGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "shadow_step_3",
          "kind": "platform",
          "transform": {
            "x": 932,
            "y": 432,
            "width": 132,
            "height": 18
          },
          "visual": {
            "type": "shadowStep",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0.1,
            "edgeGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "high_shadow_crest",
          "kind": "platform",
          "transform": {
            "x": 1068,
            "y": 434,
            "width": 124,
            "height": 18
          },
          "visual": {
            "type": "shadowStep",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0.1,
            "edgeGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "reach-the-high-shadow",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "push-the-swing_done"
          }
        },
        {
          "id": "gym_far",
          "kind": "prop",
          "transform": {
            "x": 976,
            "y": 162,
            "width": 246,
            "height": 188
          },
          "visual": {
            "type": "gymFacadeDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "far",
          "parallax": 0.28
        }
      ],
      "timelines": [
        {
          "id": "push-the-swing",
          "duration": 2.2,
          "doneFlag": "push-the-swing_done",
          "startMessage": "我伸手轻轻推了一下秋千。",
          "doneMessage": "月亮灯被绳子带着摆得更高，地上的影子慢慢拉长，叠成可以走上去的黑色台阶。",
          "tracks": [
            {
              "entityId": "swing_moon",
              "delay": 0,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "swingAmp": 0.82,
                "glowAlpha": 0.5,
                "shadowPull": 1
              }
            },
            {
              "entityId": "shadow_step_1",
              "delay": 0.2,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 648,
                "y": 404,
                "width": 132,
                "height": 20,
                "rotation": 0
              }
            },
            {
              "entityId": "shadow_step_1",
              "delay": 0.2,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "edgeGlow": 0.2
              }
            },
            {
              "entityId": "shadow_step_2",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 792,
                "y": 360,
                "width": 132,
                "height": 20,
                "rotation": 0
              }
            },
            {
              "entityId": "shadow_step_2",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "edgeGlow": 0.22
              }
            },
            {
              "entityId": "shadow_step_3",
              "delay": 0.5,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 936,
                "y": 316,
                "width": 132,
                "height": 20,
                "rotation": 0
              }
            },
            {
              "entityId": "shadow_step_3",
              "delay": 0.5,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "edgeGlow": 0.24
              }
            },
            {
              "entityId": "high_shadow_crest",
              "delay": 0.7,
              "duration": 1.1,
              "ease": "outCubic",
              "to": {
                "x": 1072,
                "y": 270,
                "width": 124,
                "height": 22,
                "rotation": 0
              }
            },
            {
              "entityId": "high_shadow_crest",
              "delay": 0.7,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 1,
                "edgeGlow": 0.28
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "moon_pushed",
              "at": 0
            },
            {
              "type": "message",
              "message": "影子像台阶一样一层层抬起。",
              "at": 1.2
            },
            {
              "type": "enableBody",
              "entityId": "shadow_step_1",
              "at": 1.35
            },
            {
              "type": "enableBody",
              "entityId": "shadow_step_2",
              "at": 1.5
            },
            {
              "type": "enableBody",
              "entityId": "shadow_step_3",
              "at": 1.65
            },
            {
              "type": "enableBody",
              "entityId": "high_shadow_crest",
              "at": 1.85
            }
          ]
        },
        {
          "id": "reach-the-high-shadow",
          "duration": 2.6,
          "doneFlag": "reach-the-high-shadow_done",
          "startMessage": "我沿着影子走到高处。",
          "doneMessage": "脚下的跑道线像水波一样绕着我旋转，远处体育馆的门自己打开，里面亮得像白天。",
          "tracks": [
            {
              "entityId": "high_shadow_crest",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "edgeGlow": 0.55,
                "openAmount": 1
              }
            },
            {
              "entityId": "track_field",
              "delay": 0,
              "duration": 1.7,
              "ease": "inOutSine",
              "visualTo": {
                "ripple": 1,
                "orbit": 1,
                "speed": 1
              }
            },
            {
              "entityId": "gym_far",
              "delay": 0.5,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "high_reached",
              "at": 0
            },
            {
              "type": "message",
              "message": "远处的体育馆门缝里，白光一下子涌出来。",
              "at": 1.4
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
