export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window-utf8test",
  "title": "深夜公交，窗外是海",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus-cabin",
  "initialMessage": "你坐在深夜行驶的公交车最后一排。车里几乎没有人，窗外不是城市，而是一片缓慢移动的海。",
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
            "ground": "#1f2937",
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
          "id": "bus_window_band",
          "kind": "solid",
          "transform": {
            "x": 430,
            "y": 44,
            "width": 770,
            "height": 310
          },
          "visual": {
            "type": "busWindowSeaScene",
            "color": "#ffffff",
            "alpha": 1,
            "seaLevel": 0.24,
            "darkness": 0.12,
            "platformAlpha": 0,
            "buoyGlow": 0.28
          },
          "layer": "world",
          "parallax": 0.82,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "ceiling_lamp_strip",
          "kind": "solid",
          "transform": {
            "x": 300,
            "y": 30,
            "width": 770,
            "height": 28
          },
          "visual": {
            "type": "ceilingLampStrip",
            "color": "#ffffff",
            "alpha": 1,
            "brightness": 1
          },
          "layer": "effect",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "overhead_rail",
          "kind": "solid",
          "transform": {
            "x": 220,
            "y": 82,
            "width": 910,
            "height": 36
          },
          "visual": {
            "type": "handrailBar",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "pole_left",
          "kind": "solid",
          "transform": {
            "x": 250,
            "y": 118,
            "width": 16,
            "height": 330
          },
          "visual": {
            "type": "verticalPole",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "pole_mid",
          "kind": "solid",
          "transform": {
            "x": 620,
            "y": 118,
            "width": 16,
            "height": 330
          },
          "visual": {
            "type": "verticalPole",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "rear_seat",
          "kind": "solid",
          "transform": {
            "x": 48,
            "y": 316,
            "width": 260,
            "height": 120
          },
          "visual": {
            "type": "busSeatBench",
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
          "id": "side_seat",
          "kind": "solid",
          "transform": {
            "x": 360,
            "y": 338,
            "width": 160,
            "height": 98
          },
          "visual": {
            "type": "busSeatBench",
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
          "id": "driver_figure",
          "kind": "solid",
          "transform": {
            "x": 1080,
            "y": 152,
            "width": 88,
            "height": 182
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "bell_button",
          "kind": "solid",
          "transform": {
            "x": 900,
            "y": 94,
            "width": 48,
            "height": 48
          },
          "visual": {
            "type": "busBell",
            "color": "#ffffff",
            "alpha": 1,
            "ringStage": 0,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          }
        },
        {
          "id": "bell_cord",
          "kind": "solid",
          "transform": {
            "x": 912,
            "y": 110,
            "width": 24,
            "height": 250
          },
          "visual": {
            "type": "hangingBellCord",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": false
          },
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
              "timelineId": "ring-thrice",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "ring-twice_done"
            }
          ]
        },
        {
          "id": "front_glass_edge",
          "kind": "solid",
          "transform": {
            "x": 1188,
            "y": 44,
            "width": 26,
            "height": 392
          },
          "visual": {
            "type": "foregroundEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1.05,
          "body": {
            "type": "solid",
            "enabled": false
          }
        }
      ],
      "timelines": [
        {
          "id": "ring-once",
          "duration": 1.8,
          "doneFlag": "ring-once_done",
          "startMessage": "你按下第一次停车铃。",
          "doneMessage": "报站器吐出一个你已经忘记的站名，窗外海面升高一点。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring1",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器沙哑地念出：『栖潮路。』",
              "at": 0.34
            },
            {
              "type": "message",
              "message": "路灯像浮标一样，从玻璃外慢慢倒退。",
              "at": 0.92
            }
          ]
        },
        {
          "id": "ring-twice",
          "duration": 1.8,
          "doneFlag": "ring-twice_done",
          "startMessage": "你又按了一次铃。",
          "doneMessage": "水光贴近车窗中部，司机始终不回头。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring2",
              "at": 0
            },
            {
              "type": "message",
              "message": "司机的肩背一动不动，始终不回头。",
              "at": 0.62
            }
          ]
        },
        {
          "id": "ring-thrice",
          "duration": 2.1,
          "doneFlag": "ring-thrice_done",
          "startMessage": "第三次按铃时，你几乎是对着海发出请求。",
          "doneMessage": "车厢灯熄灭，海水几乎贴住整面车窗，远处只剩一个小站台还亮着。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring3",
              "at": 0
            },
            {
              "type": "message",
              "message": "车厢灯熄灭了。",
              "at": 0.28
            },
            {
              "type": "message",
              "message": "远处只剩下一个小站台，还亮着。",
              "at": 1.42
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
