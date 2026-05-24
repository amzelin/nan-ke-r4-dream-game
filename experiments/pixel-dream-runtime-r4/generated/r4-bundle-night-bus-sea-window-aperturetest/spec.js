export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window-aperturetest",
  "title": "夜班公交，海面升高",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus-rear",
  "initialMessage": "你坐在深夜公交车最后一排。车里几乎没人。右侧长窗外不是城市，而是一片缓慢移动的海。头顶侧边那枚旧停车铃按钮下，垂着一段磨旧的拉绳和把手。",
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
      "id": "night-bus-rear",
      "entities": [
        {
          "id": "__backdrop-night-bus-rear",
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
          "id": "__ground-night-bus-rear",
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
          "id": "bus-ceiling-strip",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "busCeilingStrip",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bus-left-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 92,
            "width": 120,
            "height": 356
          },
          "visual": {
            "type": "busLeftWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bus-window",
          "kind": "prop",
          "transform": {
            "x": 254,
            "y": 96,
            "width": 836,
            "height": 198
          },
          "visual": {
            "type": "busWindowAperture",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.92
        },
        {
          "id": "bus-lower-wall",
          "kind": "prop",
          "transform": {
            "x": 218,
            "y": 294,
            "width": 914,
            "height": 154
          },
          "visual": {
            "type": "busLowerWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "rear-bench",
          "kind": "prop",
          "transform": {
            "x": 34,
            "y": 322,
            "width": 238,
            "height": 90
          },
          "visual": {
            "type": "busRearBench",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "pole-near",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 90,
            "width": 18,
            "height": 358
          },
          "visual": {
            "type": "busPole",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "pole-mid",
          "kind": "prop",
          "transform": {
            "x": 620,
            "y": 90,
            "width": 18,
            "height": 358
          },
          "visual": {
            "type": "busPole",
            "color": "#ffffff",
            "alpha": 0.92
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "front-seats",
          "kind": "prop",
          "transform": {
            "x": 748,
            "y": 246,
            "width": 250,
            "height": 150
          },
          "visual": {
            "type": "frontSeats",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "driver-silhouette",
          "kind": "prop",
          "transform": {
            "x": 1080,
            "y": 138,
            "width": 94,
            "height": 226
          },
          "visual": {
            "type": "busDriver",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bell-button",
          "kind": "prop",
          "transform": {
            "x": 212,
            "y": 128,
            "width": 44,
            "height": 30
          },
          "visual": {
            "type": "stopBellButton",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.28
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bell-cord-handle",
          "kind": "prop",
          "transform": {
            "x": 220,
            "y": 128,
            "width": 28,
            "height": 260
          },
          "visual": {
            "type": "stopBellCordHandle",
            "color": "#ffffff",
            "alpha": 1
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
              "timelineId": "ring-thrice",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "ring-twice_done"
            }
          ]
        },
        {
          "id": "cabin-light",
          "kind": "prop",
          "transform": {
            "x": 92,
            "y": 56,
            "width": 1032,
            "height": 30
          },
          "visual": {
            "type": "cabinLight",
            "color": "#ffffff",
            "alpha": 0.82
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "ring-once",
          "duration": 1.6,
          "doneFlag": "ring-once_done",
          "startMessage": "你第一次拉下停车铃。",
          "doneMessage": "报站器吐出一个你已经忘记的站名。窗外海面悄悄高了一点。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring1",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器说出一个站名，但你已经想不起它了。",
              "at": 0.28
            }
          ]
        },
        {
          "id": "ring-twice",
          "duration": 1.7,
          "doneFlag": "ring-twice_done",
          "startMessage": "你第二次拉铃。",
          "doneMessage": "水光已经贴近车窗中部，路灯像浮标一样从玻璃外倒退。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring2",
              "at": 0
            },
            {
              "type": "message",
              "message": "司机始终没有回头。",
              "at": 0.62
            }
          ]
        },
        {
          "id": "ring-thrice",
          "duration": 2.2,
          "doneFlag": "ring-thrice_done",
          "startMessage": "你第三次拉铃。",
          "doneMessage": "车厢灯熄灭了。海水几乎贴住整面车窗，远处只剩一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "cabin-light",
              "delay": 0.18,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.06
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ring3",
              "at": 0
            },
            {
              "type": "message",
              "message": "前方很远的地方，只剩一个小站台还亮着。",
              "at": 1.24
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
