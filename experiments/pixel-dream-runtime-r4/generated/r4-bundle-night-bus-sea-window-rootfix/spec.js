export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window-rootfix",
  "title": "夜班公交的海窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus",
  "initialMessage": "你坐在深夜公交的最后一排。车里几乎没有人，窗外不是城市，而是一片缓慢倒退的海。",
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
          "id": "outside-window-band",
          "kind": "prop",
          "transform": {
            "x": 188,
            "y": 88,
            "width": 888,
            "height": 226
          },
          "visual": {
            "type": "seaWindowBand",
            "color": "#ffffff",
            "alpha": 1,
            "seaLevel": 0.18,
            "platformAlpha": 0,
            "glassGlow": 0.18
          },
          "layer": "far"
        },
        {
          "id": "driver-silhouette",
          "kind": "prop",
          "transform": {
            "x": 1048,
            "y": 134,
            "width": 72,
            "height": 178
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "station-display",
          "kind": "prop",
          "transform": {
            "x": 810,
            "y": 74,
            "width": 196,
            "height": 34
          },
          "visual": {
            "type": "stationDisplay",
            "color": "#ffffff",
            "alpha": 1,
            "dimness": 0.08,
            "forgetfulness": 0.2
          },
          "layer": "world"
        },
        {
          "id": "stop-bell",
          "kind": "prop",
          "transform": {
            "x": 286,
            "y": 76,
            "width": 108,
            "height": 286
          },
          "visual": {
            "type": "stopBell",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "actor",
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
            },
            {
              "action": "startTimeline",
              "timelineId": "bell-last",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "bell-third_done"
            }
          ]
        },
        {
          "id": "bus-interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "busInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "cabin-darkness",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "cabinDarkness",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "ui"
        }
      ],
      "timelines": [
        {
          "id": "bell-first",
          "duration": 1.2,
          "doneFlag": "bell-first_done",
          "startMessage": "你按下停车铃。",
          "doneMessage": "窗外的海面抬高了一点。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_first",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器吐出一个你已经忘记的名字。",
              "at": 0.6
            }
          ]
        },
        {
          "id": "bell-second",
          "duration": 1.2,
          "doneFlag": "bell-second_done",
          "startMessage": "你又按了一次。",
          "doneMessage": "水光贴近了玻璃。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_second",
              "at": 0
            }
          ]
        },
        {
          "id": "bell-third",
          "duration": 1.35,
          "doneFlag": "bell-third_done",
          "startMessage": "铃声在空车厢里显得很远。",
          "doneMessage": "海水几乎与窗沿齐平了。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_third",
              "at": 0
            },
            {
              "type": "message",
              "message": "司机一直没有回头。",
              "at": 0.76
            }
          ]
        },
        {
          "id": "bell-last",
          "duration": 1.8,
          "doneFlag": "bell-last_done",
          "startMessage": "你最后一次按下停车铃。",
          "doneMessage": "车厢灯熄灭了，远处只剩一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "station-display",
              "delay": 0.24,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.38
              }
            },
            {
              "entityId": "cabin-darkness",
              "delay": 0.38,
              "duration": 0.82,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.78
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_last",
              "at": 0
            },
            {
              "type": "message",
              "message": "水光已经贴住整面车窗。",
              "at": 1.1
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
