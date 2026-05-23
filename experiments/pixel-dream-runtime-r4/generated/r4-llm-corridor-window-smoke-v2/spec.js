export const generatedR4Spec = {
  "id": "r4-llm-corridor-window-smoke-v2",
  "title": "Corridor Window Over Black Water",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "corridor-night",
  "initialMessage": "A quiet school corridor at night. The moon hangs low beyond a huge window.",
  "player": {
    "entityId": "player",
    "start": {
      "x": 160,
      "y": 390
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "corridor-night",
      "entities": [
        {
          "id": "back_wall",
          "kind": "prop",
          "layer": "background",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#141826"
          }
        },
        {
          "id": "upper_band",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 0,
            "y": 78,
            "width": 1280,
            "height": 36,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#1e2433",
            "alpha": 0.8
          }
        },
        {
          "id": "ceiling_shadow",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 50,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#0c1019"
          }
        },
        {
          "id": "floor",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 460,
            "width": 1280,
            "height": 80,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#2a2f3a"
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "floor_trim",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#3d4452"
          }
        },
        {
          "id": "window_void",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 820,
            "y": 130,
            "width": 220,
            "height": 220,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#09101a"
          }
        },
        {
          "id": "night_sky",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 824,
            "y": 134,
            "width": 212,
            "height": 212,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#101a28"
          }
        },
        {
          "id": "moon",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 902,
            "y": 174,
            "width": 44,
            "height": 44,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#d7e7ff",
            "alpha": 0.95
          }
        },
        {
          "id": "water",
          "kind": "effect",
          "layer": "far",
          "transform": {
            "x": 824,
            "y": 304,
            "width": 212,
            "height": 42,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#05080d",
            "alpha": 0.96
          }
        },
        {
          "id": "window_frame_left",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 804,
            "y": 118,
            "width": 18,
            "height": 244,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5c6472"
          }
        },
        {
          "id": "window_frame_right",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 1040,
            "y": 118,
            "width": 18,
            "height": 244,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5c6472"
          }
        },
        {
          "id": "window_frame_top",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 804,
            "y": 118,
            "width": 254,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#697282"
          }
        },
        {
          "id": "window_frame_bottom",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 804,
            "y": 350,
            "width": 254,
            "height": 18,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#697282"
          }
        },
        {
          "id": "window_midbar",
          "kind": "frame",
          "layer": "world",
          "transform": {
            "x": 912,
            "y": 136,
            "width": 14,
            "height": 214,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#58606e"
          }
        },
        {
          "id": "switch_plate",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 272,
            "y": 334,
            "width": 22,
            "height": 42,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7c7f84",
            "stroke": "#494c53",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "water_rise",
            "repeatMessage": "The dusty switch has already been pulled."
          }
        },
        {
          "id": "switch_handle",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 279,
            "y": 343,
            "width": 8,
            "height": 20,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#c9c1a6"
          }
        },
        {
          "id": "bell_rope",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 955,
            "y": 210,
            "width": 4,
            "height": 112,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8e7f5d"
          }
        },
        {
          "id": "bell",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 939,
            "y": 304,
            "width": 36,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#b2955e",
            "stroke": "#6f5832",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "moonbeam_extend",
            "requiresTimelineDone": "water_rise",
            "repeatMessage": "The bell waits for the water to rise behind the glass."
          }
        },
        {
          "id": "moonbeam",
          "kind": "platform",
          "layer": "effect",
          "transform": {
            "x": 824,
            "y": 338,
            "width": 10,
            "height": 10,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#e9f2ff",
            "alpha": 0.88
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "moonbeam_touch",
          "kind": "trigger",
          "layer": "effect",
          "transform": {
            "x": 650,
            "y": 286,
            "width": 90,
            "height": 80,
            "rotation": 0
          },
          "visual": {
            "type": "none"
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "moon_whisper",
            "requiresTimelineDone": "moonbeam_extend",
            "repeatMessage": "A pale strip of light has not reached this far yet."
          }
        },
        {
          "id": "player",
          "kind": "player",
          "layer": "actor",
          "transform": {
            "x": 160,
            "y": 390,
            "width": 28,
            "height": 44,
            "rotation": 0
          },
          "visual": {
            "type": "player"
          },
          "body": {
            "type": "dynamic",
            "vx": 0,
            "vy": 0,
            "grounded": false
          }
        }
      ],
      "timelines": [
        {
          "id": "water_rise",
          "duration": 2.4,
          "startFlag": "switch_pulled",
          "doneFlag": "water_high",
          "startMessage": "The switch clicks. Behind the window, the black water begins to rise.",
          "doneMessage": "The water settles high beneath the moon.",
          "tracks": [
            {
              "entityId": "water",
              "delay": 0,
              "duration": 2.4,
              "ease": "inOutSine",
              "to": {
                "x": 824,
                "y": 212,
                "width": 212,
                "height": 134,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Dark ripples climb the glass.",
              "at": 1.2
            }
          ]
        },
        {
          "id": "moonbeam_extend",
          "duration": 1.8,
          "startFlag": "bell_touched",
          "doneFlag": "moonbeam_ready",
          "startMessage": "The bell gives a soft note. Moonlight slides out from the frame.",
          "doneMessage": "The strip of moonlight hardens into a narrow ledge.",
          "tracks": [
            {
              "entityId": "moonbeam",
              "delay": 0,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 654,
                "y": 338,
                "width": 180,
                "height": 10,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "moonbeam",
              "at": 1.35
            },
            {
              "type": "message",
              "message": "The corridor catches a thin silver edge.",
              "at": 0.9
            }
          ]
        },
        {
          "id": "moon_whisper",
          "duration": 0.4,
          "startFlag": "stood_in_moonlight",
          "doneFlag": "dream_heard",
          "startMessage": "Standing on the ledge, you feel the night press close to the glass.",
          "doneMessage": "The water below the moon is silent, but it seems to be waiting for you.",
          "tracks": [],
          "events": [
            {
              "type": "message",
              "message": "Your footsteps weigh almost nothing here.",
              "at": 0.2
            }
          ]
        }
      ]
    }
  ]
};
