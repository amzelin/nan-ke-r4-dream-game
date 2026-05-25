export const generatedR4Spec = {
  "id": "r4-judgment-post-office-drawers",
  "title": "深夜邮局的抽屉",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "post-office",
  "initialMessage": "深夜的邮局里没有人。整面墙的小抽屉都贴着名字，只有写着你名字的那一个微微发热。",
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
      "id": "post-office",
      "entities": [
        {
          "id": "__backdrop-post-office",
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
          "id": "__ground-post-office",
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
          "id": "postal-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "postOfficeInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "counter",
          "kind": "solid",
          "transform": {
            "x": 120,
            "y": 314,
            "width": 620,
            "height": 134
          },
          "visual": {
            "type": "counterBlock",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "drawer-wall",
          "kind": "prop",
          "transform": {
            "x": 780,
            "y": 92,
            "width": 392,
            "height": 286
          },
          "visual": {
            "type": "drawerWall",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "name-drawer",
          "kind": "prop",
          "transform": {
            "x": 926,
            "y": 188,
            "width": 90,
            "height": 56
          },
          "visual": {
            "type": "namedDrawerAperture",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.35,
            "density": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "name-ribbon",
          "kind": "prop",
          "transform": {
            "x": 962,
            "y": 244,
            "width": 18,
            "height": 150
          },
          "visual": {
            "type": "drawerPullRibbon",
            "color": "#ffffff",
            "alpha": 1,
            "warm": 1,
            "streetGlow": 0
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "open-my-drawer",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "lights-go-out",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "open-my-drawer_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "reach-into-street",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "lights-go-out_done"
            }
          ]
        },
        {
          "id": "drawer-edge-top",
          "kind": "prop",
          "transform": {
            "x": 926,
            "y": 188,
            "width": 90,
            "height": 8
          },
          "visual": {
            "type": "drawerEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "drawer-edge-bottom",
          "kind": "prop",
          "transform": {
            "x": 926,
            "y": 236,
            "width": 90,
            "height": 8
          },
          "visual": {
            "type": "drawerEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "drawer-edge-left",
          "kind": "prop",
          "transform": {
            "x": 926,
            "y": 188,
            "width": 8,
            "height": 56
          },
          "visual": {
            "type": "drawerEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "drawer-edge-right",
          "kind": "prop",
          "transform": {
            "x": 1008,
            "y": 188,
            "width": 8,
            "height": 56
          },
          "visual": {
            "type": "drawerEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "open-my-drawer",
          "duration": 1.6,
          "doneFlag": "open-my-drawer_done",
          "startMessage": "这个抽屉是温热的。",
          "doneMessage": "你把抽屉拉开，里面不是信。",
          "tracks": [
            {
              "entityId": "name-ribbon",
              "delay": 0,
              "duration": 0.6,
              "ease": "inOutSine",
              "visualTo": {
                "streetGlow": 0.35,
                "warm": 0.7
              }
            },
            {
              "entityId": "name-drawer",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.22
              }
            },
            {
              "entityId": "drawer-wall",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "drawer_opened",
              "at": 1.1
            },
            {
              "type": "message",
              "message": "抽屉里出现一条极窄的街道，路灯和邮箱都像模型一样缩小。",
              "at": 1.15
            }
          ]
        },
        {
          "id": "lights-go-out",
          "duration": 2.8,
          "doneFlag": "lights-go-out_done",
          "startMessage": "你望进那条街。",
          "doneMessage": "最后只剩远处一扇亮着的厨房窗。",
          "tracks": [
            {
              "entityId": "name-drawer",
              "delay": 0,
              "duration": 2.6,
              "ease": "inOutSine",
              "visualTo": {
                "density": 1,
                "glowAlpha": 0.12
              }
            },
            {
              "entityId": "name-ribbon",
              "delay": 0.2,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "streetGlow": 0.6,
                "warm": 0.35
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "路灯一盏一盏熄灭。",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "street_dimmed",
              "at": 2.4
            }
          ]
        },
        {
          "id": "reach-into-street",
          "duration": 2.2,
          "doneFlag": "reach-into-street_done",
          "startMessage": "你把手顺着抽屉垂下的拉带伸进去，像摸进那条街。",
          "doneMessage": "柜台慢慢变成了厨房桌面。",
          "tracks": [
            {
              "entityId": "name-ribbon",
              "delay": 0,
              "duration": 1.2,
              "ease": "inOutSine",
              "visualTo": {
                "streetGlow": 1,
                "warm": 0.18
              }
            },
            {
              "entityId": "counter",
              "delay": 0,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1
              }
            },
            {
              "entityId": "postal-room",
              "delay": 0.4,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.25
              }
            },
            {
              "entityId": "drawer-wall",
              "delay": 0.5,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.45
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "reached_into_drawer",
              "at": 1.4
            },
            {
              "type": "switchScene",
              "sceneId": "kitchen",
              "message": "桌上放着一封还没有写地址的信。",
              "at": 2
            }
          ]
        }
      ]
    },
    {
      "id": "kitchen",
      "entities": [
        {
          "id": "__backdrop-kitchen",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#0d1220",
            "ground": "#2b2a2a",
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-kitchen",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#2b2a2a",
            "highlight": "#cbd5e1"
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
            "x": 170,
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
          "id": "kitchen-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "kitchenInterior",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0
        },
        {
          "id": "table-surface",
          "kind": "solid",
          "transform": {
            "x": 130,
            "y": 326,
            "width": 760,
            "height": 122
          },
          "visual": {
            "type": "kitchenTable",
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
          "id": "blank-letter",
          "kind": "prop",
          "transform": {
            "x": 486,
            "y": 286,
            "width": 168,
            "height": 110
          },
          "visual": {
            "type": "blankLetter",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.14
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "window-glow",
          "kind": "prop",
          "transform": {
            "x": 955,
            "y": 112,
            "width": 172,
            "height": 134
          },
          "visual": {
            "type": "kitchenWindowGlow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.22
        }
      ],
      "timelines": []
    }
  ]
};
export default generatedR4Spec;
