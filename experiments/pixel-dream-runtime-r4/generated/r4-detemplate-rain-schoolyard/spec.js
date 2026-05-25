export const generatedR4Spec = {
  "id": "r4-detemplate-rain-schoolyard",
  "title": "裂缝里的细雨",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "schoolyard",
  "initialMessage": "傍晚的小学校门口，雨不是从天上落下，而是从教学楼墙上的裂缝里斜着流出来。",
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
      "id": "schoolyard",
      "entities": [
        {
          "id": "__backdrop-schoolyard",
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
          "id": "__ground-schoolyard",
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
          "id": "building-facade",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 88,
            "width": 1280,
            "height": 278
          },
          "visual": {
            "type": "schoolWallCrackRain",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.9,
            "length": 26,
            "slant": 20
          },
          "layer": "far",
          "parallax": 0.3
        },
        {
          "id": "gate-left",
          "kind": "prop",
          "transform": {
            "x": 56,
            "y": 178,
            "width": 68,
            "height": 270
          },
          "visual": {
            "type": "schoolGatePost",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "gate-right",
          "kind": "prop",
          "transform": {
            "x": 182,
            "y": 196,
            "width": 20,
            "height": 252
          },
          "visual": {
            "type": "schoolGatePost",
            "color": "#ffffff",
            "alpha": 0.85
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bulletin-board",
          "kind": "prop",
          "transform": {
            "x": 700,
            "y": 238,
            "width": 248,
            "height": 164
          },
          "visual": {
            "type": "bulletinBoard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0,
            "density": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "award-breathes",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "water-line",
          "kind": "prop",
          "transform": {
            "x": 790,
            "y": 388,
            "width": 332,
            "height": 22
          },
          "visual": {
            "type": "reflectiveWaterLine",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "openAmount": 0,
            "length": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "infirmary-door",
          "kind": "prop",
          "transform": {
            "x": 1072,
            "y": 238,
            "width": 112,
            "height": 188
          },
          "visual": {
            "type": "infirmaryDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.46,
            "glowAlpha": 0.08
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-infirmary",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "award-breathes_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "award-breathes",
          "duration": 2.6,
          "doneFlag": "award-breathes_done",
          "startMessage": "靠近公告栏时，最中间那张湿透的奖状轻轻鼓起，像纸里有人在呼吸。",
          "doneMessage": "红章渗出水，沿墙缝爬下去，在地面连成一条很浅的反光线。",
          "tracks": [
            {
              "entityId": "bulletin-board",
              "delay": 0,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.75,
                "density": 1
              }
            },
            {
              "entityId": "water-line",
              "delay": 0.6,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.95,
                "glowAlpha": 0.5,
                "openAmount": 1,
                "length": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "board_awake",
              "at": 0
            },
            {
              "type": "message",
              "message": "那条水线像是在地上写方向，直直指向半开的保健室门。",
              "at": 1.8
            }
          ]
        },
        {
          "id": "enter-infirmary",
          "duration": 1.4,
          "doneFlag": "enter-infirmary_done",
          "startMessage": "门缝里没有灯，只有一层冷白的水光。",
          "doneMessage": "你推开门，雨声像被墙吸进去了一样。",
          "tracks": [
            {
              "entityId": "infirmary-door",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.82,
                "glowAlpha": 0.22
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "entered_infirmary",
              "at": 0.4
            },
            {
              "type": "switchScene",
              "sceneId": "infirmary",
              "message": "里面没有人。",
              "at": 1
            }
          ]
        }
      ]
    },
    {
      "id": "infirmary",
      "entities": [
        {
          "id": "__backdrop-infirmary",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#0a0f18",
            "ground": "#202833",
            "horizon": 0.78
          },
          "layer": "background"
        },
        {
          "id": "__ground-infirmary",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#202833",
            "highlight": "#7c8b9b"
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
            "x": 150,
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
          "id": "infirmary-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 92,
            "width": 1280,
            "height": 326
          },
          "visual": {
            "type": "infirmaryInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "infirmary-inner-door",
          "kind": "prop",
          "transform": {
            "x": 108,
            "y": 228,
            "width": 116,
            "height": 182
          },
          "visual": {
            "type": "infirmaryDoor",
            "color": "#ffffff",
            "alpha": 0.9,
            "openAmount": 0.66,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "floor-water-glow",
          "kind": "prop",
          "transform": {
            "x": 366,
            "y": 378,
            "width": 380,
            "height": 40
          },
          "visual": {
            "type": "floorWaterGlow",
            "color": "#ffffff",
            "alpha": 0.36,
            "glowAlpha": 0.16,
            "driftX": 10
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "turning-chair",
          "kind": "prop",
          "transform": {
            "x": 606,
            "y": 314,
            "width": 76,
            "height": 112
          },
          "visual": {
            "type": "chairTurn",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "driftX": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "chair-turns",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "stopped-clock",
          "kind": "prop",
          "transform": {
            "x": 916,
            "y": 126,
            "width": 62,
            "height": 62
          },
          "visual": {
            "type": "stoppedClock",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.04
          },
          "layer": "world",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "chair-turns",
          "duration": 2.2,
          "doneFlag": "chair-turns_done",
          "startMessage": "房间里空着，只有那把椅子浸在水光里。",
          "doneMessage": "椅子慢慢转向你，墙上的钟停在放学铃响之前。",
          "tracks": [
            {
              "entityId": "turning-chair",
              "delay": 0,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "driftX": 8
              }
            },
            {
              "entityId": "floor-water-glow",
              "delay": 0.2,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.62,
                "glowAlpha": 0.34,
                "driftX": 20
              }
            },
            {
              "entityId": "stopped-clock",
              "delay": 0.6,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.18
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "chair_turning",
              "at": 0
            },
            {
              "type": "message",
              "message": "秒针没有走，像铃声永远卡在还没响的那一格。",
              "at": 1.6
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
