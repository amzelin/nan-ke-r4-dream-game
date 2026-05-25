export const generatedR4Spec = {
  "id": "r4-detemplate-post-office-drawers",
  "title": "深夜邮局的名字抽屉",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "post-office-night",
  "initialMessage": "深夜邮局里没有工作人员。柜台后是一整面贴着名字的小抽屉，只有一个你认得；那张写着你名字的签条从抽屉上垂下来，和抽屉本身一起微微发热。",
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
      "id": "post-office-night",
      "entities": [
        {
          "id": "__backdrop-post-office-night",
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
          "id": "__ground-post-office-night",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#1a2230",
            "highlight": "#7c8aa0"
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
          "id": "post-office-room",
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
          "parallax": 0.08
        },
        {
          "id": "drawer-wall",
          "kind": "prop",
          "transform": {
            "x": 150,
            "y": 86,
            "width": 980,
            "height": 218
          },
          "visual": {
            "type": "drawerWall",
            "color": "#ffffff",
            "alpha": 1,
            "fadeAlpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "counter-block",
          "kind": "solid",
          "transform": {
            "x": 220,
            "y": 324,
            "width": 860,
            "height": 100
          },
          "visual": {
            "type": "counterMorph",
            "color": "#ffffff",
            "alpha": 1,
            "morphWood": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "name-drawer-self",
          "kind": "prop",
          "transform": {
            "x": 690,
            "y": 184,
            "width": 220,
            "height": 86
          },
          "visual": {
            "type": "heatedDrawer",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.15,
            "lightPhase": 0,
            "reachAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "self-name-pull",
          "kind": "prop",
          "transform": {
            "x": 748,
            "y": 184,
            "width": 104,
            "height": 204
          },
          "visual": {
            "type": "hangingNamePull",
            "color": "#ffffff",
            "alpha": 1,
            "tension": 0,
            "labelGlow": 0.18,
            "streetAmount": 0,
            "reachAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "open-self-drawer",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "reach-into-drawer-street",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "open-self-drawer_done"
            }
          ]
        }
      ],
      "timelines": [
        {
          "id": "open-self-drawer",
          "duration": 1.5,
          "doneFlag": "open-self-drawer_done",
          "startMessage": "你拉住垂下来的名字签。它像掌心里的暖铁，一直连到写着自己名字的抽屉。",
          "doneMessage": "抽屉被你带开了。里面没有信，只有一条窄得不合比例的小街，路灯和邮箱都缩小得像模型。",
          "tracks": [
            {
              "entityId": "self-name-pull",
              "delay": 0,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "tension": 1,
                "labelGlow": 0.34
              }
            },
            {
              "entityId": "name-drawer-self",
              "delay": 0.15,
              "duration": 1.05,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.32
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "drawer_opened",
              "at": 1.1
            }
          ]
        },
        {
          "id": "reach-into-drawer-street",
          "duration": 3.2,
          "doneFlag": "reach-into-drawer-street_done",
          "startMessage": "抽屉开了，垂下来的名字签像纸舌一样把那条小街送到你手边。你把手伸进去。",
          "doneMessage": "路灯一盏一盏熄灭，最后只剩远处一扇亮着的厨房窗。",
          "tracks": [
            {
              "entityId": "self-name-pull",
              "delay": 0,
              "duration": 1.15,
              "ease": "inOutSine",
              "visualTo": {
                "streetAmount": 1,
                "labelGlow": 0.42
              }
            },
            {
              "entityId": "name-drawer-self",
              "delay": 0.1,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "lightPhase": 1
              }
            },
            {
              "entityId": "counter-block",
              "delay": 1,
              "duration": 1.8,
              "ease": "inOutSine",
              "visualTo": {
                "morphWood": 1
              }
            },
            {
              "entityId": "self-name-pull",
              "delay": 1.1,
              "duration": 1.35,
              "ease": "inOutSine",
              "visualTo": {
                "reachAmount": 1
              }
            },
            {
              "entityId": "drawer-wall",
              "delay": 1.1,
              "duration": 1.7,
              "ease": "inOutSine",
              "visualTo": {
                "fadeAlpha": 0.18
              }
            },
            {
              "entityId": "name-drawer-self",
              "delay": 1.2,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "reachAmount": 1,
                "glowAlpha": 0.4
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "柜台的边角开始变圆，漆黑的柜面浮起木纹，像桌子从另一间房里慢慢长出来。",
              "at": 1.9
            },
            {
              "type": "setFlag",
              "flag": "counter_became_table",
              "at": 2.2
            },
            {
              "type": "switchScene",
              "sceneId": "kitchen-arrival",
              "message": "再抬头时，你已经站在厨房桌旁。桌上放着一封还没有写地址的信。",
              "at": 2.7
            }
          ]
        }
      ]
    },
    {
      "id": "kitchen-arrival",
      "entities": [
        {
          "id": "__backdrop-kitchen-arrival",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#101522",
            "ground": "#242b38",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-kitchen-arrival",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#242b38",
            "highlight": "#8e98ab"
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
            "x": 420,
            "y": 292,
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
          "parallax": 0.06
        },
        {
          "id": "kitchen-window",
          "kind": "prop",
          "transform": {
            "x": 930,
            "y": 108,
            "width": 172,
            "height": 134
          },
          "visual": {
            "type": "litKitchenWindow",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.24
        },
        {
          "id": "kitchen-table",
          "kind": "solid",
          "transform": {
            "x": 300,
            "y": 336,
            "width": 660,
            "height": 92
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
          "id": "addressless-letter",
          "kind": "prop",
          "transform": {
            "x": 586,
            "y": 298,
            "width": 96,
            "height": 44
          },
          "visual": {
            "type": "addresslessLetter",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.06,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "touch-addressless-letter",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "reach-into-drawer-street_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "touch-addressless-letter",
          "duration": 1.2,
          "doneFlag": "touch-addressless-letter_done",
          "startMessage": "你碰了碰那封信。",
          "doneMessage": "信封正面仍然空着，像在等你先想起该寄给谁。",
          "tracks": [
            {
              "entityId": "addressless-letter",
              "delay": 0,
              "duration": 1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.32,
                "openAmount": 0.12
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "letter_touched",
              "at": 0.8
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
