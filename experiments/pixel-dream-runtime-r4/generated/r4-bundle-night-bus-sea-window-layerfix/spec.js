export const generatedR4Spec = {
  "id": "r4-bundle-night-bus-sea-window-layerfix",
  "title": "夜班公交，海贴近车窗",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "night-bus",
  "initialMessage": "我坐在深夜行驶的公交车最后一排。车里几乎没有人，窗外不是城市，而是一片缓慢移动的海。",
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
          "id": "sea_window",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 84,
            "width": 900,
            "height": 228
          },
          "visual": {
            "type": "busWindowSea",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.18,
            "glowAlpha": 0.26
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "distant_platform",
          "kind": "prop",
          "transform": {
            "x": 1010,
            "y": 192,
            "width": 96,
            "height": 68
          },
          "visual": {
            "type": "distantPlatform",
            "color": "#ffffff",
            "alpha": 0.08,
            "glowAlpha": 0.1
          },
          "layer": "far",
          "parallax": 0.16
        },
        {
          "id": "bus_interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "nightBusInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "driver",
          "kind": "prop",
          "transform": {
            "x": 64,
            "y": 126,
            "width": 118,
            "height": 182
          },
          "visual": {
            "type": "driverSilhouette",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "rear_seat",
          "kind": "solid",
          "transform": {
            "x": 32,
            "y": 334,
            "width": 232,
            "height": 84
          },
          "visual": {
            "type": "rearBusSeat",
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
          "id": "seat_row_1",
          "kind": "solid",
          "transform": {
            "x": 356,
            "y": 342,
            "width": 156,
            "height": 72
          },
          "visual": {
            "type": "busSeat",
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
          "id": "seat_row_2",
          "kind": "solid",
          "transform": {
            "x": 610,
            "y": 342,
            "width": 156,
            "height": 72
          },
          "visual": {
            "type": "busSeat",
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
          "id": "seat_row_3",
          "kind": "solid",
          "transform": {
            "x": 864,
            "y": 342,
            "width": 156,
            "height": 72
          },
          "visual": {
            "type": "busSeat",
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
          "id": "announcer",
          "kind": "prop",
          "transform": {
            "x": 504,
            "y": 48,
            "width": 260,
            "height": 40
          },
          "visual": {
            "type": "announcementBox",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "stop_bell",
          "kind": "prop",
          "transform": {
            "x": 1062,
            "y": 206,
            "width": 58,
            "height": 58
          },
          "visual": {
            "type": "stopBell",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.14,
            "openAmount": 0
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "bell_rope",
          "kind": "prop",
          "transform": {
            "x": 1085,
            "y": 254,
            "width": 16,
            "height": 156
          },
          "visual": {
            "type": "stopBellRope",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.12,
            "openAmount": 0
          },
          "layer": "foreground",
          "parallax": 1,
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
              "timelineId": "bell-final",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "bell-second_done"
            }
          ]
        },
        {
          "id": "window_frame_top",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 84,
            "width": 900,
            "height": 16
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "top"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "window_frame_bottom",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 296,
            "width": 900,
            "height": 16
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "bottom"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "window_frame_left",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 84,
            "width": 16,
            "height": 228
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "left"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "window_frame_right",
          "kind": "prop",
          "transform": {
            "x": 1134,
            "y": 84,
            "width": 16,
            "height": 228
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "right"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "window_mullion_1",
          "kind": "prop",
          "transform": {
            "x": 544,
            "y": 84,
            "width": 12,
            "height": 228
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "mullion"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "window_mullion_2",
          "kind": "prop",
          "transform": {
            "x": 841,
            "y": 84,
            "width": 12,
            "height": 228
          },
          "visual": {
            "type": "busWindowFrameEdge",
            "color": "#ffffff",
            "alpha": 1,
            "edge": "mullion"
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "cabin_lights",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 118
          },
          "visual": {
            "type": "cabinLightBand",
            "color": "#ffffff",
            "alpha": 0.88
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "bell-first",
          "duration": 1.8,
          "doneFlag": "bell-first_done",
          "startMessage": "我按下了停车铃。",
          "doneMessage": "报站器吐出一个我已经忘记的名字。",
          "tracks": [
            {
              "entityId": "bell_rope",
              "delay": 0,
              "duration": 0.22,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.48,
                "openAmount": 1
              }
            },
            {
              "entityId": "stop_bell",
              "delay": 0.04,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.78,
                "openAmount": 1
              }
            },
            {
              "entityId": "sea_window",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.34,
                "glowAlpha": 0.34
              }
            },
            {
              "entityId": "announcer",
              "delay": 0.2,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.36
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_1",
              "at": 0
            },
            {
              "type": "message",
              "message": "窗外的海面升高了一点，路灯像浮标一样从玻璃外倒退。",
              "at": 1
            }
          ]
        },
        {
          "id": "bell-second",
          "duration": 1.9,
          "doneFlag": "bell-second_done",
          "startMessage": "我又按了一次。",
          "doneMessage": "那个站名更像是被海水泡过，发音已经模糊。",
          "tracks": [
            {
              "entityId": "bell_rope",
              "delay": 0,
              "duration": 0.22,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.62,
                "openAmount": 1
              }
            },
            {
              "entityId": "stop_bell",
              "delay": 0.04,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.86,
                "openAmount": 1
              }
            },
            {
              "entityId": "sea_window",
              "delay": 0.08,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.56,
                "glowAlpha": 0.42
              }
            },
            {
              "entityId": "announcer",
              "delay": 0.18,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.62
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_2",
              "at": 0
            },
            {
              "type": "message",
              "message": "水光已经贴近车窗中部，整辆车像在更深的夜里开。",
              "at": 1.05
            }
          ]
        },
        {
          "id": "bell-final",
          "duration": 2.5,
          "doneFlag": "bell-final_done",
          "startMessage": "第三次按下停车铃时，车里还是只有我和那个从不回头的司机。",
          "doneMessage": "车厢灯熄灭了。海水几乎贴住整面车窗，远处只剩一个小站台还亮着。",
          "tracks": [
            {
              "entityId": "bell_rope",
              "delay": 0,
              "duration": 0.24,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.84,
                "openAmount": 1
              }
            },
            {
              "entityId": "stop_bell",
              "delay": 0.04,
              "duration": 0.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "sea_window",
              "delay": 0.08,
              "duration": 1.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "openAmount": 0.84,
                "glowAlpha": 0.56
              }
            },
            {
              "entityId": "announcer",
              "delay": 0.1,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.65,
                "openAmount": 0.9
              }
            },
            {
              "entityId": "cabin_lights",
              "delay": 0.75,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.06
              }
            },
            {
              "entityId": "distant_platform",
              "delay": 1,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.95
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bell_3",
              "at": 0
            },
            {
              "type": "message",
              "message": "报站器又报了一次站名，可我已经完全想不起那是什么地方。",
              "at": 0.55
            },
            {
              "type": "setFlag",
              "flag": "lights_out",
              "at": 0.9
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
