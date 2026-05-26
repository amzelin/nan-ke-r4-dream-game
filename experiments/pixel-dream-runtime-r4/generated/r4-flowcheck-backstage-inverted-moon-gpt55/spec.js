export const generatedR4Spec = {
  "id": "r4-flowcheck-backstage-inverted-moon-gpt55",
  "title": "后台剧场的倒挂月亮",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "backstage",
  "initialMessage": "红色安全灯低低照着旧戏服。天花板上的倒挂月亮几乎碰到地面，一根舞台绳垂在它旁边。",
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
      "id": "backstage",
      "entities": [
        {
          "id": "__backdrop-backstage",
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
          "id": "__ground-backstage",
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
            "highlight": "#7f1d1d"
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
          "id": "back_wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "backstageWall",
            "color": "#ffffff",
            "alpha": 1,
            "panels": 9,
            "density": 0.45
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "red_safety_light",
          "kind": "prop",
          "transform": {
            "x": 64,
            "y": 74,
            "width": 460,
            "height": 300
          },
          "visual": {
            "type": "redSafetyLight",
            "color": "#ffffff",
            "alpha": 0.75,
            "glowAlpha": 0.55
          },
          "layer": "effect",
          "parallax": 0.18
        },
        {
          "id": "costume_rack",
          "kind": "prop",
          "transform": {
            "x": 166,
            "y": 152,
            "width": 318,
            "height": 262
          },
          "visual": {
            "type": "costumeRack",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.75
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "white_costume",
          "kind": "platform",
          "transform": {
            "x": 350,
            "y": 198,
            "width": 74,
            "height": 190
          },
          "visual": {
            "type": "whiteCostumeBridge",
            "color": "#ffffff",
            "alpha": 1,
            "bridgeAmount": 0,
            "openAmount": 0
          },
          "layer": "actor",
          "parallax": 1,
          "body": {
            "type": "one_way_platform",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "white_costume_bridge",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "pull_stage_rope_done"
          }
        },
        {
          "id": "stage_rope",
          "kind": "prop",
          "transform": {
            "x": 646,
            "y": 46,
            "width": 26,
            "height": 354
          },
          "visual": {
            "type": "stageRope",
            "color": "#ffffff",
            "alpha": 1,
            "ropePull": 0,
            "length": 1
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "pull_stage_rope",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "moon_shadow",
          "kind": "prop",
          "transform": {
            "x": 526,
            "y": 418,
            "width": 244,
            "height": 28
          },
          "visual": {
            "type": "wateryShadow",
            "color": "#ffffff",
            "alpha": 0.62,
            "wave": 0,
            "density": 0.5
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "inverted_moon",
          "kind": "prop",
          "transform": {
            "x": 572,
            "y": 286,
            "width": 146,
            "height": 138
          },
          "visual": {
            "type": "invertedMoon",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.5,
            "swingAmp": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "curtain_opens_to_cold_street",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "white_costume_bridge_done"
          }
        },
        {
          "id": "stage_curtain_street",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 58,
            "width": 430,
            "height": 390
          },
          "visual": {
            "type": "curtainStreetAperture",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.2,
            "density": 0.65
          },
          "layer": "world",
          "parallax": 0.95
        }
      ],
      "timelines": [
        {
          "id": "pull_stage_rope",
          "duration": 1.6,
          "doneFlag": "pull_stage_rope_done",
          "startMessage": "你拉动舞台绳。绳子带着灰尘向下沉了一下。",
          "doneMessage": "倒挂月亮轻轻摆过，地上的影子像水一样晃开。",
          "tracks": [
            {
              "entityId": "stage_rope",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "ropePull": 1
              }
            },
            {
              "entityId": "inverted_moon",
              "delay": 0.05,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "swingAmp": 1,
                "glowAlpha": 0.7
              }
            },
            {
              "entityId": "moon_shadow",
              "delay": 0.05,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "wave": 1,
                "alpha": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "moon_sway",
              "at": 0.05
            },
            {
              "type": "message",
              "message": "旧戏服没有风也跟着抖了一下。",
              "at": 0.9
            }
          ]
        },
        {
          "id": "white_costume_bridge",
          "duration": 1.8,
          "doneFlag": "white_costume_bridge_done",
          "startMessage": "白色戏服从衣架上滑下来，像被看不见的手铺平。",
          "doneMessage": "它在地上变成一段很窄的布桥，通向低垂的月亮。",
          "tracks": [
            {
              "entityId": "white_costume",
              "delay": 0,
              "duration": 1.25,
              "ease": "inOutSine",
              "to": {
                "x": 388,
                "y": 414,
                "width": 332,
                "height": 24,
                "rotation": 0
              }
            },
            {
              "entityId": "white_costume",
              "delay": 0,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "bridgeAmount": 1,
                "openAmount": 1,
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "white_costume",
              "at": 1.18
            },
            {
              "type": "setFlag",
              "flag": "cloth_bridge_laid",
              "at": 1.18
            },
            {
              "type": "message",
              "message": "布桥窄得只能让脚尖相信它存在。",
              "at": 1.35
            }
          ]
        },
        {
          "id": "curtain_opens_to_cold_street",
          "duration": 3,
          "doneFlag": "curtain_opens_to_cold_street_done",
          "startMessage": "你沿着白布靠近倒挂月亮。厚重幕布开始慢慢分开。",
          "doneMessage": "幕布后没有观众席，只有一条亮着冷光的空街。",
          "tracks": [
            {
              "entityId": "stage_curtain_street",
              "delay": 0,
              "duration": 2.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.85,
                "density": 1
              }
            },
            {
              "entityId": "inverted_moon",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "swingAmp": 0.4
              }
            },
            {
              "entityId": "moon_shadow",
              "delay": 0.4,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "wave": 0.55,
                "alpha": 0.55
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "curtain_opening",
              "at": 0
            },
            {
              "type": "message",
              "message": "冷街的光沿着布桥爬进后台，却没有一个观众发出声音。",
              "at": 2.35
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
