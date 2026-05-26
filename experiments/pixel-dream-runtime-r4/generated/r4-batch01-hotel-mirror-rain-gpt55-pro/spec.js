export const generatedR4Spec = {
  "id": "r4-batch01-hotel-mirror-rain-gpt55-pro",
  "title": "窄旅馆、逆雨与裂镜房间",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "narrow-hotel-room",
  "initialMessage": "你醒在一间窄得像走廊的旅馆房里。窗外的雨从地面升向天空，床头裂开的镜子里亮着另一个空房间。",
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
      "id": "narrow-hotel-room",
      "entities": [
        {
          "id": "__backdrop-narrow-hotel-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#07101d",
            "ground": "#171923",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-narrow-hotel-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#161a24",
            "highlight": "#475569"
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
          "id": "hotel-back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 42,
            "width": 1280,
            "height": 406
          },
          "visual": {
            "type": "narrowHotelBackWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.15
        },
        {
          "id": "rising-rain-window",
          "kind": "prop",
          "transform": {
            "x": 710,
            "y": 78,
            "width": 250,
            "height": 238
          },
          "visual": {
            "type": "risingRainWindow",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.75,
            "speed": 1,
            "glowAlpha": 0.2
          },
          "layer": "far",
          "parallax": 0.42
        },
        {
          "id": "narrow-bed",
          "kind": "solid",
          "transform": {
            "x": 214,
            "y": 374,
            "width": 318,
            "height": 74
          },
          "visual": {
            "type": "narrowBed",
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
          "id": "bed-headboard",
          "kind": "solid",
          "transform": {
            "x": 510,
            "y": 284,
            "width": 34,
            "height": 164
          },
          "visual": {
            "type": "thinHeadboard",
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
          "id": "cracked-bedside-mirror",
          "kind": "prop",
          "transform": {
            "x": 548,
            "y": 132,
            "width": 156,
            "height": 230
          },
          "visual": {
            "type": "crackedMirrorDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.25,
            "density": 0.45
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-mirror-listens-and-opens",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "mirror-rain-aura",
          "kind": "prop",
          "transform": {
            "x": 530,
            "y": 116,
            "width": 194,
            "height": 266
          },
          "visual": {
            "type": "mirrorRainAura",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0.2,
            "glowAlpha": 0
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "hotel-foreground-sidewall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 48,
            "width": 1280,
            "height": 400
          },
          "visual": {
            "type": "narrowRoomEdges",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.18
        }
      ],
      "timelines": [
        {
          "id": "beat-mirror-listens-and-opens",
          "duration": 2,
          "doneFlag": "beat-mirror-listens-and-opens_done",
          "startMessage": "你靠近床头镜。裂缝里的雨声忽然贴到耳边，像从地板倒灌进天空。",
          "doneMessage": "镜子的边缘向里开了，里面那间空房间正在等你。",
          "tracks": [
            {
              "entityId": "cracked-bedside-mirror",
              "delay": 0,
              "duration": 1.55,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.85,
                "density": 1
              }
            },
            {
              "entityId": "mirror-rain-aura",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "glowAlpha": 0.75
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "mirror_rain_loud",
              "at": 0
            },
            {
              "type": "message",
              "message": "镜面不是碎开，而是像一扇窄门往里让出缝隙。",
              "at": 1.05
            },
            {
              "type": "switchScene",
              "sceneId": "mirror-room",
              "message": "你穿过裂开的镜边，脚下立刻踩进浅水。",
              "at": 1.75
            }
          ]
        }
      ]
    },
    {
      "id": "mirror-room",
      "entities": [
        {
          "id": "__backdrop-mirror-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#030712",
            "ground": "#07111d",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-mirror-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#07111d",
            "highlight": "#38bdf8"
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
            "x": 180,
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
          "id": "mirror-room-walls",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 54,
            "width": 1280,
            "height": 394
          },
          "visual": {
            "type": "reflectionRoomInterior",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.18
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "inverted-city-window",
          "kind": "prop",
          "transform": {
            "x": 654,
            "y": 62,
            "width": 344,
            "height": 270
          },
          "visual": {
            "type": "invertedCityWindow",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.65,
            "driftY": 0,
            "glowAlpha": 0.25
          },
          "layer": "far",
          "parallax": 0.34
        },
        {
          "id": "mirror-room-water-floor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 386,
            "width": 1280,
            "height": 62
          },
          "visual": {
            "type": "blackWaterFloor",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "submerged-table-lamp",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 286,
            "width": 132,
            "height": 126
          },
          "visual": {
            "type": "lampInWater",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat-lamp-brightens-in-water",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "mirror-room-foreground-cracks",
          "kind": "prop",
          "transform": {
            "x": 636,
            "y": 44,
            "width": 384,
            "height": 310
          },
          "visual": {
            "type": "foregroundMirrorCracks",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.22
          },
          "layer": "foreground",
          "parallax": 1.02
        }
      ],
      "timelines": [
        {
          "id": "beat-lamp-brightens-in-water",
          "duration": 1.8,
          "doneFlag": "beat-lamp-brightens-in-water_done",
          "startMessage": "水里的台灯没有人碰，却像认出你一样亮起来。",
          "doneMessage": "窗外，原来的旅馆房和城市一起倒挂在雨里。",
          "tracks": [
            {
              "entityId": "submerged-table-lamp",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "mirror-room-water-floor",
              "delay": 0.15,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.55
              }
            },
            {
              "entityId": "inverted-city-window",
              "delay": 0.25,
              "duration": 1.25,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "driftY": 1,
                "glowAlpha": 0.7
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "lamp_answered",
              "at": 0
            },
            {
              "type": "message",
              "message": "你看见自己来时的房间变成窗外的一部分，窄窄地悬在城市上方。",
              "at": 1.2
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
