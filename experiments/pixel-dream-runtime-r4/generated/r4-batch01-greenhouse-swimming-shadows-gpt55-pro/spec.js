export const generatedR4Spec = {
  "id": "r4-batch01-greenhouse-swimming-shadows-gpt55-pro",
  "title": "楼顶温室里游泳的影子鱼",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "rooftop-greenhouse",
  "initialMessage": "学校楼顶的温室闷热安静，玻璃全是水汽，高高的向日葵把天花板撑得很近。",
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
      "id": "rooftop-greenhouse",
      "entities": [
        {
          "id": "__backdrop-rooftop-greenhouse",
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
            "ground": "#172033",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-rooftop-greenhouse",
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
            "highlight": "#6b7280"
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
          "id": "greenhouse-ribs",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 24,
            "width": 1280,
            "height": 424
          },
          "visual": {
            "type": "greenhouseRibs",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.16
        },
        {
          "id": "foggy-playground-glass",
          "kind": "prop",
          "transform": {
            "x": 610,
            "y": 64,
            "width": 520,
            "height": 260
          },
          "visual": {
            "type": "foggyDeepSeaGlass",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "fogDensity": 1,
            "glowAlpha": 0.12
          },
          "layer": "far",
          "parallax": 0.42,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "wipe-fogged-glass",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "left-sunflowers",
          "kind": "prop",
          "transform": {
            "x": 62,
            "y": 72,
            "width": 238,
            "height": 376
          },
          "visual": {
            "type": "tallSunflowers",
            "color": "#ffffff",
            "alpha": 1,
            "sway": 0.35,
            "density": 6
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "middle-sunflowers",
          "kind": "prop",
          "transform": {
            "x": 350,
            "y": 54,
            "width": 210,
            "height": 394
          },
          "visual": {
            "type": "tallSunflowers",
            "color": "#ffffff",
            "alpha": 1,
            "sway": 0.28,
            "density": 5
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "swimming-child",
          "kind": "prop",
          "transform": {
            "x": 278,
            "y": 300,
            "width": 92,
            "height": 70
          },
          "visual": {
            "type": "airSwimmingChild",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 1,
            "driftY": 0
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "pots-row",
          "kind": "solid",
          "transform": {
            "x": 70,
            "y": 390,
            "width": 850,
            "height": 58
          },
          "visual": {
            "type": "greenhousePots",
            "color": "#ffffff",
            "alpha": 1,
            "segments": 9
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "greenhouse-door",
          "kind": "solid",
          "transform": {
            "x": 1092,
            "y": 166,
            "width": 118,
            "height": 282
          },
          "visual": {
            "type": "greenhouseDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "shadow-fish-flows-in",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "wipe-fogged-glass_done"
          }
        },
        {
          "id": "shadow-fish",
          "kind": "prop",
          "transform": {
            "x": 1068,
            "y": 318,
            "width": 120,
            "height": 48
          },
          "visual": {
            "type": "shadowFish",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0,
            "length": 1,
            "speed": 1
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "door-becomes-blue-corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "shadow-fish-flows-in_done"
          }
        },
        {
          "id": "roof-top-glass-edge",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 20,
            "width": 1280,
            "height": 44
          },
          "visual": {
            "type": "nearGlassFramePiece",
            "color": "#ffffff",
            "alpha": 1,
            "orientation": "top"
          },
          "layer": "foreground",
          "parallax": 1.08
        },
        {
          "id": "roof-bottom-sill",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 430,
            "width": 1280,
            "height": 18
          },
          "visual": {
            "type": "nearGlassFramePiece",
            "color": "#ffffff",
            "alpha": 1,
            "orientation": "bottom"
          },
          "layer": "foreground",
          "parallax": 1.08
        },
        {
          "id": "roof-left-near-pole",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 24,
            "width": 48,
            "height": 424
          },
          "visual": {
            "type": "nearGlassFramePiece",
            "color": "#ffffff",
            "alpha": 1,
            "orientation": "left"
          },
          "layer": "foreground",
          "parallax": 1.08
        },
        {
          "id": "roof-right-near-pole",
          "kind": "prop",
          "transform": {
            "x": 1232,
            "y": 24,
            "width": 48,
            "height": 424
          },
          "visual": {
            "type": "nearGlassFramePiece",
            "color": "#ffffff",
            "alpha": 1,
            "orientation": "right"
          },
          "layer": "foreground",
          "parallax": 1.08
        }
      ],
      "timelines": [
        {
          "id": "wipe-fogged-glass",
          "duration": 1.8,
          "doneFlag": "wipe-fogged-glass_done",
          "startMessage": "你把手贴上起雾的玻璃，水汽在掌心下退开。",
          "doneMessage": "外面的操场沉到深海里，篮球架像海草一样慢慢弯下去。",
          "tracks": [
            {
              "entityId": "foggy-playground-glass",
              "delay": 0,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "fogDensity": 0.18,
                "glowAlpha": 0.72
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "glass_wiping",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "glass_wiped",
              "at": 1.05
            },
            {
              "type": "message",
              "message": "玻璃外没有天空，只有蓝黑色的水压和漂浮的操场线。",
              "at": 1.35
            }
          ]
        },
        {
          "id": "shadow-fish-flows-in",
          "duration": 2.1,
          "doneFlag": "shadow-fish-flows-in_done",
          "startMessage": "门缝里亮了一下，像有一条影子正在呼吸。",
          "doneMessage": "发光的影子鱼从门缝流进来，在花盆旁边等你。",
          "tracks": [
            {
              "entityId": "greenhouse-door",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.8
              }
            },
            {
              "entityId": "shadow-fish",
              "delay": 0.12,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.9,
                "length": 1.35
              }
            },
            {
              "entityId": "shadow-fish",
              "delay": 0.35,
              "duration": 1.25,
              "ease": "inOutSine",
              "to": {
                "x": 930,
                "y": 338,
                "width": 150,
                "height": 56,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "fish_entering",
              "at": 0
            },
            {
              "type": "setFlag",
              "flag": "fish_waiting",
              "at": 1.35
            },
            {
              "type": "message",
              "message": "它没有拍打鳍，只像一块会发光的水影向门口回望。",
              "at": 1.65
            }
          ]
        },
        {
          "id": "door-becomes-blue-corridor",
          "duration": 1.4,
          "doneFlag": "door-becomes-blue-corridor_done",
          "startMessage": "你跟着影子鱼走到温室门口。",
          "doneMessage": "门后没有楼梯，只有一段安静的蓝色走廊。",
          "tracks": [
            {
              "entityId": "greenhouse-door",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 1
              }
            },
            {
              "entityId": "shadow-fish",
              "delay": 0.1,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 1112,
                "y": 302,
                "width": 168,
                "height": 62,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "disableBody",
              "entityId": "greenhouse-door",
              "at": 0.55
            },
            {
              "type": "setFlag",
              "flag": "door_opened_blue",
              "at": 0.75
            },
            {
              "type": "switchScene",
              "sceneId": "quiet-blue-corridor",
              "message": "蓝色走廊很静，像空气终于承认自己是水。",
              "at": 1.05
            }
          ]
        }
      ]
    },
    {
      "id": "quiet-blue-corridor",
      "entities": [
        {
          "id": "__backdrop-quiet-blue-corridor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#031525",
            "ground": "#081827",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-quiet-blue-corridor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#071827",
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
            "x": 135,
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
          "id": "blue-corridor-space",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "blueCorridor",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.45,
            "length": 1
          },
          "layer": "background",
          "parallax": 0.12
        },
        {
          "id": "corridor-water-sheen",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 374,
            "width": 1280,
            "height": 74
          },
          "visual": {
            "type": "corridorSheen",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 0.7
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "corridor-shadow-fish",
          "kind": "prop",
          "transform": {
            "x": 590,
            "y": 244,
            "width": 180,
            "height": 70
          },
          "visual": {
            "type": "shadowFish",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.85,
            "length": 1.4,
            "speed": 0.45
          },
          "layer": "effect",
          "parallax": 0.78,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "blue-corridor-settles",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "door-becomes-blue-corridor_done"
          }
        },
        {
          "id": "corridor-doorframe",
          "kind": "prop",
          "transform": {
            "x": 68,
            "y": 104,
            "width": 170,
            "height": 344
          },
          "visual": {
            "type": "departedDoorFrame",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "blue-corridor-settles",
          "duration": 2,
          "doneFlag": "blue-corridor-settles_done",
          "startMessage": "影子鱼在蓝色走廊里停住，光慢慢贴到墙上。",
          "doneMessage": "走廊安静下来，只剩水一样的蓝色把门框和脚步包住。",
          "tracks": [
            {
              "entityId": "corridor-shadow-fish",
              "delay": 0,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.35,
                "length": 1.1,
                "speed": 0.2
              }
            },
            {
              "entityId": "corridor-shadow-fish",
              "delay": 0.15,
              "duration": 1.25,
              "ease": "inOutSine",
              "to": {
                "x": 642,
                "y": 236,
                "width": 150,
                "height": 58,
                "rotation": 0
              }
            },
            {
              "entityId": "blue-corridor-space",
              "delay": 0.2,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.72,
                "length": 1.16
              }
            },
            {
              "entityId": "corridor-water-sheen",
              "delay": 0.45,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "speed": 0.25
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_quieted",
              "at": 1.4
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
