export const generatedR4Spec = {
  "id": "r4-detemplate-rain-schoolyard-gpt55-pro-responses-retry2",
  "title": "裂缝里的细雨",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "schoolyard",
  "initialMessage": "傍晚的小学校门口，细雨从教学楼墙上的裂缝里斜斜流出。公告栏里有一张湿透的奖状像在呼吸。",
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
          "id": "dusk-building-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 408
          },
          "visual": {
            "type": "schoolWall",
            "color": "#ffffff",
            "alpha": 1,
            "density": 1,
            "slant": 1,
            "driftX": 0,
            "driftY": 0
          },
          "layer": "far",
          "parallax": 0.38
        },
        {
          "id": "wall-crack-rain",
          "kind": "prop",
          "transform": {
            "x": 365,
            "y": 120,
            "width": 470,
            "height": 210
          },
          "visual": {
            "type": "crackRain",
            "color": "#ffffff",
            "alpha": 0.85,
            "density": 1,
            "slant": 1,
            "length": 1,
            "speed": 1
          },
          "layer": "effect",
          "parallax": 0.42
        },
        {
          "id": "school-gate",
          "kind": "solid",
          "transform": {
            "x": 38,
            "y": 268,
            "width": 176,
            "height": 180
          },
          "visual": {
            "type": "wetSchoolGate",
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
          "id": "bulletin-board",
          "kind": "solid",
          "transform": {
            "x": 430,
            "y": 232,
            "width": 368,
            "height": 168
          },
          "visual": {
            "type": "wetBulletinBoard",
            "color": "#ffffff",
            "alpha": 1,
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
          "id": "award-left",
          "kind": "prop",
          "transform": {
            "x": 454,
            "y": 256,
            "width": 82,
            "height": 108
          },
          "visual": {
            "type": "smallWetAward",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.15,
            "density": 0.4
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "breathing-award",
          "kind": "prop",
          "transform": {
            "x": 558,
            "y": 250,
            "width": 96,
            "height": 118
          },
          "visual": {
            "type": "breathingAward",
            "color": "#ffffff",
            "alpha": 1,
            "bulge": 0,
            "sealWet": 0,
            "openAmount": 0.2,
            "glowAlpha": 0.1
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-award-breathes",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "award-right",
          "kind": "prop",
          "transform": {
            "x": 676,
            "y": 258,
            "width": 86,
            "height": 104
          },
          "visual": {
            "type": "smallWetAward",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.1,
            "density": 0.7
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "red-seal-water-line",
          "kind": "prop",
          "transform": {
            "x": 620,
            "y": 358,
            "width": 420,
            "height": 84
          },
          "visual": {
            "type": "crawlingReflectiveLine",
            "color": "#ffffff",
            "alpha": 0,
            "openAmount": 0,
            "glowAlpha": 0,
            "driftX": 0,
            "speed": 1
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "infirmary-door",
          "kind": "solid",
          "transform": {
            "x": 1018,
            "y": 248,
            "width": 106,
            "height": 200
          },
          "visual": {
            "type": "halfOpenInfirmaryDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.34,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-enter-infirmary",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat-award-breathes_done"
          }
        },
        {
          "id": "door-nameplate",
          "kind": "prop",
          "transform": {
            "x": 1040,
            "y": 284,
            "width": 58,
            "height": 20
          },
          "visual": {
            "type": "infirmaryNameplate",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "yard-puddles",
          "kind": "prop",
          "transform": {
            "x": 190,
            "y": 414,
            "width": 790,
            "height": 34
          },
          "visual": {
            "type": "lowYardPuddles",
            "color": "#ffffff",
            "alpha": 0.45,
            "density": 0.7,
            "driftX": 0
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat-award-breathes",
          "duration": 1.8,
          "doneFlag": "beat-award-breathes_done",
          "startMessage": "湿奖状的纸面向外鼓起，像有人隔着公告栏吸了一口气。",
          "doneMessage": "红章开始渗水，水没有往下滴，而是沿墙缝爬向地面。",
          "tracks": [
            {
              "entityId": "breathing-award",
              "delay": 0,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "bulge": 1,
                "sealWet": 1,
                "openAmount": 1,
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "wall-crack-rain",
              "delay": 0.15,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1.4,
                "length": 1.25,
                "slant": 1.15
              }
            },
            {
              "entityId": "red-seal-water-line",
              "delay": 0.55,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9,
                "openAmount": 1,
                "glowAlpha": 0.55,
                "driftX": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "award_breathed",
              "at": 0.2
            },
            {
              "type": "setFlag",
              "flag": "seal_water_started",
              "at": 0.75
            },
            {
              "type": "message",
              "message": "一条很浅的反光线指向半开的保健室门。",
              "at": 1.45
            }
          ]
        },
        {
          "id": "beat-enter-infirmary",
          "duration": 1.1,
          "doneFlag": "beat-enter-infirmary_done",
          "startMessage": "门缝里没有灯声，只有地上的水光延进去。",
          "doneMessage": "你走进保健室。",
          "tracks": [
            {
              "entityId": "infirmary-door",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.8,
                "glowAlpha": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "disableBody",
              "entityId": "infirmary-door",
              "at": 0.35
            },
            {
              "type": "setFlag",
              "flag": "infirmary_door_opened",
              "at": 0.35
            },
            {
              "type": "switchScene",
              "sceneId": "infirmary",
              "message": "房间里没有人。墙上的钟停在放学铃响之前。",
              "at": 0.9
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
            "sky": "#0b1220",
            "ground": "#172033",
            "horizon": 0.76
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
            "color": "#172033",
            "highlight": "#9ca3af"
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
            "x": 96,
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
            "y": 54,
            "width": 960,
            "height": 394
          },
          "visual": {
            "type": "emptyInfirmaryRoom",
            "color": "#ffffff",
            "alpha": 1,
            "floorRatio": 0.56,
            "glowAlpha": 0.18
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "infirmary-wet-floor",
          "kind": "prop",
          "transform": {
            "x": 130,
            "y": 364,
            "width": 660,
            "height": 78
          },
          "visual": {
            "type": "infirmaryWaterLight",
            "color": "#ffffff",
            "alpha": 0.72,
            "openAmount": 1,
            "driftX": 0,
            "glowAlpha": 0.3
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "stopped-clock",
          "kind": "prop",
          "transform": {
            "x": 440,
            "y": 106,
            "width": 84,
            "height": 84
          },
          "visual": {
            "type": "stoppedSchoolClock",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "turning-chair",
          "kind": "solid",
          "transform": {
            "x": 410,
            "y": 296,
            "width": 118,
            "height": 132
          },
          "visual": {
            "type": "slowTurningChair",
            "color": "#ffffff",
            "alpha": 1,
            "turnAmount": 0,
            "glowAlpha": 0.12,
            "driftX": 0
          },
          "layer": "actor",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-chair-turns",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "infirmary-door-inside",
          "kind": "solid",
          "transform": {
            "x": 34,
            "y": 238,
            "width": 104,
            "height": 210
          },
          "visual": {
            "type": "insideHalfOpenDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.45,
            "glowAlpha": 0.08
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "medicine-cabinet",
          "kind": "solid",
          "transform": {
            "x": 690,
            "y": 178,
            "width": 134,
            "height": 132
          },
          "visual": {
            "type": "quietMedicineCabinet",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        }
      ],
      "timelines": [
        {
          "id": "beat-chair-turns",
          "duration": 2,
          "doneFlag": "beat-chair-turns_done",
          "startMessage": "水光里，那把空椅子开始慢慢转动。",
          "doneMessage": "椅背停住，正对着你；钟仍停在铃响之前。",
          "tracks": [
            {
              "entityId": "turning-chair",
              "delay": 0,
              "duration": 1.7,
              "ease": "inOutSine",
              "visualTo": {
                "turnAmount": 1,
                "glowAlpha": 0.35,
                "driftX": 1
              }
            },
            {
              "entityId": "infirmary-wet-floor",
              "delay": 0.15,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.62,
                "driftX": 1
              }
            },
            {
              "entityId": "stopped-clock",
              "delay": 0.7,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.32,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "chair_faced_player",
              "at": 1.35
            },
            {
              "type": "message",
              "message": "没有铃声响起。只有雨从另一个房间的裂缝里继续斜斜流着。",
              "at": 1.75
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
