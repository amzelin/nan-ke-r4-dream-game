export const generatedR4Spec = {
  "id": "authoring-proof-death-elevator-return",
  "title": "将死之前的电梯",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "quiet-building-hall",
  "initialMessage": "你只剩下一小段时间。安静的大楼里，几乎什么都没有，只有一台亮着的电梯。",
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
      "id": "quiet-building-hall",
      "entities": [
        {
          "id": "__backdrop-quiet-building-hall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#14161b",
            "ground": "#262a31",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-quiet-building-hall",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#2a2d33",
            "highlight": "#3b4048"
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
          "id": "hall-shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 48,
            "width": 960,
            "height": 400
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "background"
        },
        {
          "id": "hall-darkness",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 448
          },
          "visual": {
            "type": "sceneBackdrop",
            "color": "#ffffff",
            "alpha": 0.35
          },
          "layer": "far"
        },
        {
          "id": "elevator-doorway",
          "kind": "solid",
          "transform": {
            "x": 612,
            "y": 178,
            "width": 154,
            "height": 270
          },
          "visual": {
            "type": "framedOpening",
            "color": "#ffffff",
            "openAmount": 0.2,
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": false
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "enter-elevator",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "elevator-seam-light",
          "kind": "prop",
          "transform": {
            "x": 685,
            "y": 190,
            "width": 8,
            "height": 236
          },
          "visual": {
            "type": "lightBeam",
            "color": "#ffffff",
            "alpha": 0.2,
            "glowAlpha": 0.28
          },
          "layer": "effect"
        },
        {
          "id": "elevator-threshold",
          "kind": "solid",
          "transform": {
            "x": 604,
            "y": 434,
            "width": 170,
            "height": 14
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#ffffff",
            "alpha": 0.85
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        }
      ],
      "timelines": [
        {
          "id": "enter-elevator",
          "duration": 1.6,
          "doneFlag": "enter-elevator_done",
          "startMessage": "金属门缝里透出很暗的光。你走近时，电梯像在等你。",
          "doneMessage": "门收拢，外面的安静被切断了。",
          "tracks": [
            {
              "entityId": "elevator-doorway",
              "delay": 0,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "elevator-seam-light",
              "delay": 0,
              "duration": 0.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.3,
                "glowAlpha": 0.34
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "里面没有别的东西，只有停住的光。",
              "at": 0.7
            },
            {
              "type": "switchScene",
              "sceneId": "elevator-car",
              "message": "你走了进去。",
              "at": 1.2
            }
          ]
        }
      ]
    },
    {
      "id": "elevator-car",
      "entities": [
        {
          "id": "__backdrop-elevator-car",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#08090c",
            "ground": "#1a1c20",
            "horizon": 0.8
          },
          "layer": "background"
        },
        {
          "id": "__ground-elevator-car",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#1f2126",
            "highlight": "#343842"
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
            "x": 402,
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
          "id": "car-interior",
          "kind": "prop",
          "transform": {
            "x": 180,
            "y": 110,
            "width": 600,
            "height": 338
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff",
            "alpha": 0.92
          },
          "layer": "background"
        },
        {
          "id": "shaft-dark",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 960,
            "height": 448
          },
          "visual": {
            "type": "sceneBackdrop",
            "color": "#ffffff",
            "alpha": 0.55
          },
          "layer": "far"
        },
        {
          "id": "elevator-inner-door",
          "kind": "solid",
          "transform": {
            "x": 598,
            "y": 168,
            "width": 146,
            "height": 280
          },
          "visual": {
            "type": "framedOpening",
            "color": "#ffffff",
            "openAmount": 0,
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          },
          "trigger": {
            "action": "startTimeline",
            "timelineId": "final-open-return",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "second-door-peek-grandmother_done"
          }
        },
        {
          "id": "door-slit",
          "kind": "prop",
          "transform": {
            "x": 668,
            "y": 180,
            "width": 6,
            "height": 244
          },
          "visual": {
            "type": "lightBeam",
            "color": "#ffffff",
            "alpha": 0.14,
            "glowAlpha": 0.22
          },
          "layer": "effect",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "second-door-peek-grandmother",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "first-door-peek-courier_done"
          }
        },
        {
          "id": "long-shadow",
          "kind": "prop",
          "transform": {
            "x": 500,
            "y": 362,
            "width": 188,
            "height": 24
          },
          "visual": {
            "type": "rect",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "effect"
        },
        {
          "id": "courier-figure",
          "kind": "prop",
          "transform": {
            "x": 724,
            "y": 244,
            "width": 68,
            "height": 176
          },
          "visual": {
            "type": "personCluster",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "grandmother-figure",
          "kind": "prop",
          "transform": {
            "x": 706,
            "y": 222,
            "width": 86,
            "height": 198
          },
          "visual": {
            "type": "personCluster",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "actor"
        },
        {
          "id": "return-light",
          "kind": "prop",
          "transform": {
            "x": 594,
            "y": 156,
            "width": 160,
            "height": 292
          },
          "visual": {
            "type": "lightBeam",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0
          },
          "layer": "effect"
        }
      ],
      "timelines": [
        {
          "id": "slow-death-glide",
          "duration": 1.8,
          "doneFlag": "slow-death-glide_done",
          "startMessage": "门关上以后，电梯没有正常上升。",
          "doneMessage": "它像在一段将死的时间里，缓慢滑动。",
          "tracks": [
            {
              "entityId": "door-slit",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.08,
                "glowAlpha": 0.16
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "没有楼层，没有到达，只有很慢很慢的位移感。",
              "at": 0.9
            },
            {
              "type": "setFlag",
              "flag": "elevator_is_gliding",
              "at": 1.4
            }
          ]
        },
        {
          "id": "first-door-peek-courier",
          "duration": 2.4,
          "doneFlag": "first-door-peek-courier_done",
          "startMessage": "门第一次只打开一点。",
          "doneMessage": "他像只是路过，但影子被电梯的光拉得很长。",
          "tracks": [
            {
              "entityId": "elevator-inner-door",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.18
              }
            },
            {
              "entityId": "courier-figure",
              "delay": 0.2,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.95
              }
            },
            {
              "entityId": "long-shadow",
              "delay": 0.25,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.28
              }
            },
            {
              "entityId": "courier-figure",
              "delay": 1.55,
              "duration": 0.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "long-shadow",
              "delay": 1.55,
              "duration": 0.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "elevator-inner-door",
              "delay": 1.7,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "门缝外是一位外卖小哥，戴着头盔，手里提着保温袋。",
              "at": 0.8
            }
          ]
        },
        {
          "id": "second-door-peek-grandmother",
          "duration": 2.5,
          "doneFlag": "second-door-peek-grandmother_done",
          "startMessage": "又过了一阵，门第二次打开一点。",
          "doneMessage": "她站得很近，像已经知道你快要走了。",
          "tracks": [
            {
              "entityId": "elevator-inner-door",
              "delay": 0,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.16
              }
            },
            {
              "entityId": "grandmother-figure",
              "delay": 0.18,
              "duration": 0.35,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.98
              }
            },
            {
              "entityId": "grandmother-figure",
              "delay": 1.65,
              "duration": 0.3,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0
              }
            },
            {
              "entityId": "elevator-inner-door",
              "delay": 1.82,
              "duration": 0.45,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "这一次是一位老奶奶。她近得几乎就在门外，只是看着你。",
              "at": 0.85
            }
          ]
        },
        {
          "id": "final-open-return",
          "duration": 2.2,
          "doneFlag": "final-open-return_done",
          "startMessage": "最后一次，门终于真正打开。",
          "doneMessage": "你回到了真正想去的地方。",
          "tracks": [
            {
              "entityId": "elevator-inner-door",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "return-light",
              "delay": 0.15,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.42,
                "glowAlpha": 0.46
              }
            }
          ],
          "events": [
            {
              "type": "disableBody",
              "entityId": "elevator-inner-door",
              "at": 0.2
            },
            {
              "type": "message",
              "message": "那不一定是现实里的家，更像一个暖光的房间。",
              "at": 1
            },
            {
              "type": "switchScene",
              "sceneId": "warm-room",
              "message": "电梯井里的黑暗被留在了身后。",
              "at": 1.5
            }
          ]
        }
      ]
    },
    {
      "id": "warm-room",
      "entities": [
        {
          "id": "__backdrop-warm-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#2d231d",
            "ground": "#5b4738",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-warm-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#6a5140",
            "highlight": "#9a7b63"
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
            "x": 160,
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
          "id": "warm-room-shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 58,
            "width": 960,
            "height": 390
          },
          "visual": {
            "type": "roomInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background"
        },
        {
          "id": "room-glow",
          "kind": "prop",
          "transform": {
            "x": 80,
            "y": 120,
            "width": 760,
            "height": 250
          },
          "visual": {
            "type": "lightBeam",
            "color": "#ffffff",
            "alpha": 0.28,
            "glowAlpha": 0.36
          },
          "layer": "effect"
        },
        {
          "id": "dark-left-behind",
          "kind": "prop",
          "transform": {
            "x": 760,
            "y": 120,
            "width": 120,
            "height": 328
          },
          "visual": {
            "type": "framedOpening",
            "color": "#ffffff",
            "openAmount": 1,
            "alpha": 0.55
          },
          "layer": "world"
        },
        {
          "id": "outside-black",
          "kind": "prop",
          "transform": {
            "x": 770,
            "y": 132,
            "width": 100,
            "height": 304
          },
          "visual": {
            "type": "sceneBackdrop",
            "color": "#ffffff",
            "alpha": 0.7
          },
          "layer": "far"
        }
      ],
      "timelines": []
    }
  ]
};
