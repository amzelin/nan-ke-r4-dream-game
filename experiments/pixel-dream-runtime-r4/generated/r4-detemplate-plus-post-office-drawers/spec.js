export const generatedR4Spec = {
  "id": "r4-detemplate-plus-post-office-drawers",
  "title": "深夜邮局的抽屉街道",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "post-office",
  "initialMessage": "深夜的邮局没有人，只有整面墙的小抽屉。你的名字在其中一个上面，微微发热。",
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
          "id": "po-back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 408
          },
          "visual": {
            "type": "postOfficeWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "po-counter",
          "kind": "solid",
          "transform": {
            "x": 120,
            "y": 320,
            "width": 1040,
            "height": 128
          },
          "visual": {
            "type": "counterBlock",
            "color": "#ffffff",
            "alpha": 1,
            "morphToTable": 0
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "po-drawer-wall",
          "kind": "prop",
          "transform": {
            "x": 330,
            "y": 88,
            "width": 610,
            "height": 196
          },
          "visual": {
            "type": "drawerWall",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world"
        },
        {
          "id": "po-name-drawer",
          "kind": "prop",
          "transform": {
            "x": 534,
            "y": 166,
            "width": 96,
            "height": 46
          },
          "visual": {
            "type": "magicDrawerStreet",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.42,
            "streetDepth": 0,
            "lampOffProgress": 0,
            "windowGlow": 0.15,
            "ropeDrop": 1,
            "reachGlow": 0
          },
          "layer": "world"
        },
        {
          "id": "po-drawer-pull",
          "kind": "prop",
          "transform": {
            "x": 566,
            "y": 206,
            "width": 32,
            "height": 164
          },
          "visual": {
            "type": "drawerPullRope",
            "color": "#ffffff",
            "alpha": 1,
            "warmAlpha": 0.42,
            "taut": 0.2
          },
          "layer": "world",
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "open-self-drawer",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "street-lights-go-out",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "open-self-drawer_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "reach-into-drawer",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "street-lights-go-out_done"
            }
          ]
        },
        {
          "id": "po-foreground-counter-edge",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 304,
            "width": 1040,
            "height": 28
          },
          "visual": {
            "type": "counterTopEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        },
        {
          "id": "po-name-plaque",
          "kind": "prop",
          "transform": {
            "x": 548,
            "y": 176,
            "width": 68,
            "height": 14
          },
          "visual": {
            "type": "namePlaqueSelf",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "open-self-drawer",
          "duration": 1.8,
          "doneFlag": "open-self-drawer_done",
          "startMessage": "这个贴着你名字的抽屉是温热的，垂下来的拉绳也带着一点热意。",
          "doneMessage": "你顺着拉绳拉开抽屉，里面不是信，而是一条很窄的街道。",
          "tracks": [
            {
              "entityId": "po-drawer-pull",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "warmAlpha": 0.6,
                "taut": 1
              }
            },
            {
              "entityId": "po-name-drawer",
              "delay": 0.2,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.55,
                "streetDepth": 1,
                "windowGlow": 0.4,
                "reachGlow": 0.2
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "drawer_opened",
              "at": 1.5
            }
          ]
        },
        {
          "id": "street-lights-go-out",
          "duration": 2.6,
          "doneFlag": "street-lights-go-out_done",
          "startMessage": "你扶着那根拉绳往里看，里面的路灯一盏一盏熄灭。",
          "doneMessage": "最后只剩远处一扇亮着的厨房窗。",
          "tracks": [
            {
              "entityId": "po-name-drawer",
              "delay": 0,
              "duration": 2.4,
              "ease": "inOutSine",
              "visualTo": {
                "lampOffProgress": 1,
                "windowGlow": 1,
                "glowAlpha": 0.28,
                "reachGlow": 0.35
              }
            },
            {
              "entityId": "po-drawer-pull",
              "delay": 0.2,
              "duration": 2.1,
              "ease": "inOutSine",
              "visualTo": {
                "warmAlpha": 0.28,
                "taut": 0.6
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "street_darkened",
              "at": 2.3
            }
          ]
        },
        {
          "id": "reach-into-drawer",
          "duration": 2,
          "doneFlag": "reach-into-drawer_done",
          "startMessage": "你顺着拉开的抽屉和垂下来的拉绳，把手伸进那条街道里。",
          "doneMessage": "柜台慢慢变成了厨房桌面。",
          "tracks": [
            {
              "entityId": "po-name-drawer",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "reachGlow": 1,
                "glowAlpha": 0.18
              }
            },
            {
              "entityId": "po-counter",
              "delay": 0,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "morphToTable": 1
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "木头的颜色在柜台表面缓慢浮出来。",
              "at": 1.1
            },
            {
              "type": "switchScene",
              "sceneId": "kitchen",
              "message": "桌上放着一封还没有写地址的信。",
              "at": 1.7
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
            "sky": "#0b1020",
            "ground": "#2a2f2a",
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
            "color": "#2a2f2a",
            "highlight": "#b7b39a"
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
          "id": "kitchen-room",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 52,
            "width": 1280,
            "height": 396
          },
          "visual": {
            "type": "kitchenRoom",
            "color": "#ffffff",
            "alpha": 1,
            "tableMorph": 1,
            "windowGlow": 1
          },
          "layer": "background",
          "parallax": 0.1
        },
        {
          "id": "kitchen-table",
          "kind": "solid",
          "transform": {
            "x": 90,
            "y": 316,
            "width": 1100,
            "height": 132
          },
          "visual": {
            "type": "kitchenTable",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "blank-letter",
          "kind": "prop",
          "transform": {
            "x": 716,
            "y": 272,
            "width": 170,
            "height": 108
          },
          "visual": {
            "type": "blankLetter",
            "color": "#ffffff",
            "alpha": 0.92,
            "glowAlpha": 0.12,
            "addressFade": 0
          },
          "layer": "world",
          "trigger": {
            "action": "startTimeline",
            "timelineId": "regard-blank-letter",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "kitchen-window-far",
          "kind": "prop",
          "transform": {
            "x": 944,
            "y": 110,
            "width": 178,
            "height": 126
          },
          "visual": {
            "type": "kitchenWindowGlow",
            "color": "#ffffff",
            "alpha": 1,
            "windowGlow": 1
          },
          "layer": "far",
          "parallax": 0.24
        },
        {
          "id": "table-front-edge",
          "kind": "prop",
          "transform": {
            "x": 90,
            "y": 304,
            "width": 1100,
            "height": 28
          },
          "visual": {
            "type": "tableEdge",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "foreground"
        }
      ],
      "timelines": [
        {
          "id": "regard-blank-letter",
          "duration": 1.4,
          "doneFlag": "regard-blank-letter_done",
          "startMessage": "信封安静地躺在桌上，收件地址还是空白。",
          "doneMessage": "像是只差你认出来该寄往哪里。",
          "tracks": [
            {
              "entityId": "blank-letter",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.32,
                "addressFade": 0.08
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "letter_seen",
              "at": 1
            },
            {
              "type": "message",
              "message": "厨房窗还亮着，像抽屉深处最后留下的那一点光。",
              "at": 1.15
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
