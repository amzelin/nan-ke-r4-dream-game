export const generatedR4Spec = {
  "id": "r4-llm-corridor-window-smoke",
  "title": "Corridor Window Over Black Water",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "corridor-night",
  "initialMessage": "A quiet school corridor at night. The window holds a low moon over black water.",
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
            "color": "#1a1c28"
          }
        },
        {
          "id": "far_band",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 0,
            "y": 90,
            "width": 1280,
            "height": 280,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#202433"
          }
        },
        {
          "id": "ceiling_shadow",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 68,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#10131b"
          }
        },
        {
          "id": "floor_left",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 0,
            "y": 450,
            "width": 930,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4d4550"
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "floor_right",
          "kind": "solid",
          "layer": "world",
          "transform": {
            "x": 1110,
            "y": 450,
            "width": 170,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#4d4550"
          },
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "gap_shadow",
          "kind": "prop",
          "layer": "background",
          "transform": {
            "x": 930,
            "y": 450,
            "width": 180,
            "height": 90,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#0b0c12"
          }
        },
        {
          "id": "corridor_trim",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 0,
            "y": 432,
            "width": 1280,
            "height": 12,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6b6170"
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
            "height": 52,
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
        },
        {
          "id": "window_recess",
          "kind": "prop",
          "layer": "far",
          "transform": {
            "x": 560,
            "y": 105,
            "width": 380,
            "height": 250,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#171926"
          }
        },
        {
          "id": "window_view",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 590,
            "y": 125,
            "width": 320,
            "height": 210,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#0a1020",
            "stroke": "#283042",
            "strokeWidth": 2
          }
        },
        {
          "id": "moon",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 760,
            "y": 192,
            "width": 42,
            "height": 42,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#dfe7ff",
            "alpha": 0.9
          }
        },
        {
          "id": "water",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 590,
            "y": 307,
            "width": 320,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#0c1320",
            "alpha": 0.95
          }
        },
        {
          "id": "water_shine",
          "kind": "effect",
          "layer": "effect",
          "transform": {
            "x": 590,
            "y": 304,
            "width": 320,
            "height": 4,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6c87c8",
            "alpha": 0.35
          }
        },
        {
          "id": "window_frame_left",
          "kind": "frame",
          "layer": "foreground",
          "transform": {
            "x": 576,
            "y": 112,
            "width": 16,
            "height": 236,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5f5664"
          }
        },
        {
          "id": "window_frame_right",
          "kind": "frame",
          "layer": "foreground",
          "transform": {
            "x": 908,
            "y": 112,
            "width": 16,
            "height": 236,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#5f5664"
          }
        },
        {
          "id": "window_frame_top",
          "kind": "frame",
          "layer": "foreground",
          "transform": {
            "x": 576,
            "y": 112,
            "width": 348,
            "height": 16,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6b6170"
          }
        },
        {
          "id": "window_frame_bottom",
          "kind": "frame",
          "layer": "foreground",
          "transform": {
            "x": 576,
            "y": 332,
            "width": 348,
            "height": 16,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#6b6170"
          }
        },
        {
          "id": "switch_plate",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 286,
            "y": 244,
            "width": 26,
            "height": 42,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#7a6d63"
          }
        },
        {
          "id": "wall_switch",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 292,
            "y": 252,
            "width": 14,
            "height": 26,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#c7b89c"
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "raise-water",
            "repeatMessage": "The switch is already down. Water waits behind the glass."
          }
        },
        {
          "id": "bell_rope",
          "kind": "prop",
          "layer": "world",
          "transform": {
            "x": 970,
            "y": 118,
            "width": 4,
            "height": 122,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8f857e"
          }
        },
        {
          "id": "hanging_bell",
          "kind": "trigger",
          "layer": "world",
          "transform": {
            "x": 956,
            "y": 238,
            "width": 32,
            "height": 28,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#b39a63",
            "stroke": "#5f4d2d",
            "strokeWidth": 2
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "draw-moonlight",
            "requiresTimelineDone": "waterRaised",
            "repeatMessage": "The bell gives a soft note. The moonlit strip is already out."
          }
        },
        {
          "id": "moonlight_ledge",
          "kind": "platform",
          "layer": "effect",
          "transform": {
            "x": 822,
            "y": 334,
            "width": 12,
            "height": 8,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#dbe6ff",
            "alpha": 0.75
          },
          "body": {
            "type": "one_way_platform",
            "enabled": false
          }
        },
        {
          "id": "right_landing_marker",
          "kind": "prop",
          "layer": "foreground",
          "transform": {
            "x": 1130,
            "y": 424,
            "width": 90,
            "height": 8,
            "rotation": 0
          },
          "visual": {
            "type": "rect",
            "color": "#8d8294",
            "alpha": 0.45
          }
        }
      ],
      "timelines": [
        {
          "id": "raise-water",
          "duration": 2.2,
          "startFlag": "waterRising",
          "doneFlag": "waterRaised",
          "startMessage": "Dust lifts as the switch clicks. Behind the window, the water begins to rise.",
          "doneMessage": "The black water settles high beneath the moon.",
          "tracks": [
            {
              "entityId": "water",
              "delay": 0,
              "duration": 2,
              "ease": "inOutSine",
              "to": {
                "x": 590,
                "y": 222,
                "width": 320,
                "height": 113,
                "rotation": 0
              }
            },
            {
              "entityId": "water_shine",
              "delay": 0,
              "duration": 2,
              "ease": "inOutSine",
              "to": {
                "x": 590,
                "y": 218,
                "width": 320,
                "height": 4,
                "rotation": 0
              }
            },
            {
              "entityId": "moon",
              "delay": 0.2,
              "duration": 1.8,
              "ease": "outCubic",
              "to": {
                "x": 760,
                "y": 176,
                "width": 42,
                "height": 42,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "Dark water climbs the glass.",
              "at": 0.6
            },
            {
              "type": "setFlag",
              "flag": "windowAwake",
              "at": 1.4
            }
          ]
        },
        {
          "id": "draw-moonlight",
          "duration": 1.8,
          "startFlag": "moonlightMoving",
          "doneFlag": "moonlightBridgeReady",
          "startMessage": "The bell answers with one clear note. A strip of moonlight slips from the frame.",
          "doneMessage": "The moonlight holds like a narrow ledge.",
          "tracks": [
            {
              "entityId": "moonlight_ledge",
              "delay": 0,
              "duration": 1.5,
              "ease": "outCubic",
              "to": {
                "x": 822,
                "y": 334,
                "width": 288,
                "height": 8,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "enableBody",
              "entityId": "moonlight_ledge",
              "at": 1.1
            },
            {
              "type": "message",
              "message": "Pale light stretches over the gap.",
              "at": 0.8
            }
          ]
        }
      ]
    }
  ]
};
