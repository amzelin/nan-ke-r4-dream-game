export const generatedR4Spec = {
  "id": "r4-quality-saturn-highway-baseline",
  "title": "土星压着公交站",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "roadside",
  "initialMessage": "你站在空旷公路旁的公交站，天幕上悬着近得不合常理的巨大土星，站牌被照得发白。",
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
      "id": "roadside",
      "entities": [
        {
          "id": "__backdrop-roadside",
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
          "id": "__ground-roadside",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#202a38",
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
          "id": "roadside_saturn",
          "kind": "prop",
          "transform": {
            "x": 260,
            "y": -116,
            "width": 830,
            "height": 360
          },
          "visual": {
            "type": "giantSaturn",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.7
          },
          "layer": "far",
          "parallax": 0.06
        },
        {
          "id": "roadside_road",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 392,
            "width": 1280,
            "height": 56
          },
          "visual": {
            "type": "roadSurface",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "roadside_stripe",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 418,
            "width": 1280,
            "height": 8
          },
          "visual": {
            "type": "roadStripe",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "stop_sign",
          "kind": "prop",
          "transform": {
            "x": 244,
            "y": 244,
            "width": 62,
            "height": 176
          },
          "visual": {
            "type": "stopSign",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.45
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-stop-sign",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "arrival_bus",
          "kind": "prop",
          "transform": {
            "x": 1110,
            "y": 322,
            "width": 228,
            "height": 98
          },
          "visual": {
            "type": "busExterior",
            "color": "#ffffff",
            "alpha": 0.12,
            "glowAlpha": 0.55,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "board-bus",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "touch-stop-sign_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "touch-stop-sign",
          "duration": 3.2,
          "doneFlag": "touch-stop-sign_done",
          "startMessage": "你伸手碰了碰被土星照白的站牌。",
          "doneMessage": "远处有一辆公交车，从土星的白光里慢慢开来。",
          "tracks": [
            {
              "entityId": "stop_sign",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.9
              }
            },
            {
              "entityId": "arrival_bus",
              "delay": 0.2,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.2
              }
            },
            {
              "entityId": "arrival_bus",
              "delay": 0.2,
              "duration": 2.8,
              "ease": "outCubic",
              "to": {
                "x": 758,
                "y": 322,
                "width": 228,
                "height": 98,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "车头像是先从光里显出轮廓，再有了重量。",
              "at": 1.5
            },
            {
              "type": "setFlag",
              "flag": "bus_arrived",
              "at": 2.9
            }
          ]
        },
        {
          "id": "board-bus",
          "duration": 1.4,
          "doneFlag": "board-bus_done",
          "startMessage": "你走近车身，车门像从亮光里切开一道缝。",
          "doneMessage": "你上了车。",
          "tracks": [
            {
              "entityId": "arrival_bus",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.08
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "bus_departed",
              "at": 0.4
            },
            {
              "type": "switchScene",
              "sceneId": "bus_interior",
              "message": "视角一下变成了车厢内部，只能透过车窗看外面。",
              "at": 1
            }
          ]
        }
      ]
    },
    {
      "id": "bus_interior",
      "entities": [
        {
          "id": "__backdrop-bus_interior",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#09111b",
            "ground": "#1e293b",
            "horizon": 0.74
          },
          "layer": "background"
        },
        {
          "id": "__ground-bus_interior",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#222b35",
            "highlight": "#64748b"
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
          "id": "interior_window_view",
          "kind": "prop",
          "transform": {
            "x": 220,
            "y": 108,
            "width": 760,
            "height": 174
          },
          "visual": {
            "type": "busWindowView",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.35
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "interior_upper_panel",
          "kind": "prop",
          "transform": {
            "x": 180,
            "y": 34,
            "width": 860,
            "height": 82
          },
          "visual": {
            "type": "interiorPanel",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "interior_lower_panel",
          "kind": "prop",
          "transform": {
            "x": 180,
            "y": 282,
            "width": 860,
            "height": 82
          },
          "visual": {
            "type": "interiorPanel",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.02
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "interior_window_rail",
          "kind": "prop",
          "transform": {
            "x": 240,
            "y": 286,
            "width": 720,
            "height": 32
          },
          "visual": {
            "type": "windowSillRail",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.08
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "look-through-window",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "interior_seat_left",
          "kind": "prop",
          "transform": {
            "x": 128,
            "y": 320,
            "width": 274,
            "height": 110
          },
          "visual": {
            "type": "busSeat",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "interior_seat_mid",
          "kind": "prop",
          "transform": {
            "x": 492,
            "y": 320,
            "width": 244,
            "height": 110
          },
          "visual": {
            "type": "busSeat",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "interior_exit_door",
          "kind": "prop",
          "transform": {
            "x": 1010,
            "y": 152,
            "width": 140,
            "height": 244
          },
          "visual": {
            "type": "busDoorInterior",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "leave-bus",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "look-through-window_done"
          }
        },
        {
          "id": "pillar_left",
          "kind": "prop",
          "transform": {
            "x": 220,
            "y": 108,
            "width": 22,
            "height": 174
          },
          "visual": {
            "type": "pillar",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "pillar_mid_a",
          "kind": "prop",
          "transform": {
            "x": 470,
            "y": 108,
            "width": 20,
            "height": 174
          },
          "visual": {
            "type": "pillar",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "pillar_mid_b",
          "kind": "prop",
          "transform": {
            "x": 720,
            "y": 108,
            "width": 20,
            "height": 174
          },
          "visual": {
            "type": "pillar",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "pillar_right",
          "kind": "prop",
          "transform": {
            "x": 958,
            "y": 108,
            "width": 22,
            "height": 174
          },
          "visual": {
            "type": "pillar",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "look-through-window",
          "duration": 1.4,
          "doneFlag": "look-through-window_done",
          "startMessage": "你把手扶在窗下的护栏上，朝窗外望去。",
          "doneMessage": "巨大的土星仍压在窗外，公路却已经开始向后退去。",
          "tracks": [
            {
              "entityId": "interior_window_rail",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.35
              }
            },
            {
              "entityId": "interior_window_view",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.9
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "looked_window",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "土星起初还是大得几乎要贴到玻璃上。",
              "at": 0.6
            }
          ]
        },
        {
          "id": "leave-bus",
          "duration": 1.6,
          "doneFlag": "leave-bus_done",
          "startMessage": "车在荒野边慢慢停下。",
          "doneMessage": "你下了车。",
          "tracks": [
            {
              "entityId": "interior_exit_door",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "disembark",
              "at": 0.8
            },
            {
              "type": "switchScene",
              "sceneId": "wilderness",
              "message": "风吹过路边的草，土星已经远了很多，但仍挂在天边。",
              "at": 1.2
            }
          ]
        }
      ]
    },
    {
      "id": "wilderness",
      "entities": [
        {
          "id": "__backdrop-wilderness",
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
            "ground": "#24303a",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-wilderness",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#24303a",
            "highlight": "#64748b"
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
            "x": 262,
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
          "id": "far_saturn",
          "kind": "prop",
          "transform": {
            "x": 930,
            "y": 132,
            "width": 228,
            "height": 108
          },
          "visual": {
            "type": "giantSaturn",
            "color": "#ffffff",
            "alpha": 0.82,
            "glowAlpha": 0.18
          },
          "layer": "far",
          "parallax": 0.08
        },
        {
          "id": "wild_road",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 392,
            "width": 438,
            "height": 56
          },
          "visual": {
            "type": "roadSurface",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "wild_bus",
          "kind": "prop",
          "transform": {
            "x": 34,
            "y": 314,
            "width": 258,
            "height": 108
          },
          "visual": {
            "type": "busExterior",
            "color": "#ffffff",
            "alpha": 0.95,
            "glowAlpha": 0.1,
            "openAmount": 0.32
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "wild_grass",
          "kind": "prop",
          "transform": {
            "x": 300,
            "y": 398,
            "width": 980,
            "height": 40
          },
          "visual": {
            "type": "grassField",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.8
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "stand-in-wind",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "leave-bus_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "stand-in-wind",
          "duration": 2.2,
          "doneFlag": "stand-in-wind_done",
          "startMessage": "你朝路边的草走近，风贴着地面吹过去。",
          "doneMessage": "公交车停在你身后，荒野把声音拉开，远处的土星只剩天边的一枚沉静轮廓。",
          "tracks": [
            {
              "entityId": "wild_grass",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1
              }
            },
            {
              "entityId": "far_saturn",
              "delay": 0.2,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.9,
                "glowAlpha": 0.12
              }
            },
            {
              "entityId": "wild_bus",
              "delay": 0.3,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0,
                "glowAlpha": 0.03
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "草梢一阵阵倾倒又立起，车门在你身后轻轻合拢。",
              "at": 1
            },
            {
              "type": "setFlag",
              "flag": "dream_settled",
              "at": 1.8
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
