export const generatedR4Spec = {
  "id": "r4-batch04-library-tide-drawer-gpt55-pro",
  "title": "旧图书馆的潮汐借书卡",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "reading-room",
  "initialMessage": "旧阅览室很安静。桌子排得太整齐，桌面却像浅水一样晃动。",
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
      "id": "reading-room",
      "entities": [
        {
          "id": "__backdrop-reading-room",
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
            "horizon": 0.72
          },
          "layer": "background"
        },
        {
          "id": "__ground-reading-room",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#111827",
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
          "id": "room-back-wall",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "readingRoomWall",
            "color": "#ffffff",
            "alpha": 1,
            "tideHeight": 0
          },
          "layer": "background",
          "parallax": 0.08
        },
        {
          "id": "window-glow-row",
          "kind": "prop",
          "transform": {
            "x": 70,
            "y": 62,
            "width": 320,
            "height": 92
          },
          "visual": {
            "type": "libraryWindows",
            "color": "#ffffff",
            "alpha": 0.45,
            "glowAlpha": 0.2
          },
          "layer": "far",
          "parallax": 0.18
        },
        {
          "id": "desk-row-near",
          "kind": "solid",
          "transform": {
            "x": 70,
            "y": 335,
            "width": 540,
            "height": 70
          },
          "visual": {
            "type": "waterDeskRow",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.35,
            "driftX": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "desk-row-mid",
          "kind": "solid",
          "transform": {
            "x": 110,
            "y": 270,
            "width": 500,
            "height": 52
          },
          "visual": {
            "type": "waterDeskRow",
            "color": "#ffffff",
            "alpha": 0.92,
            "density": 0.25,
            "driftX": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "stopped-clock",
          "kind": "prop",
          "transform": {
            "x": 508,
            "y": 62,
            "width": 96,
            "height": 96
          },
          "visual": {
            "type": "clockFishSecond",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "librarian-card-desk",
          "kind": "prop",
          "transform": {
            "x": 250,
            "y": 302,
            "width": 190,
            "height": 92
          },
          "visual": {
            "type": "librarianDeskCard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "borrow-card",
          "kind": "prop",
          "transform": {
            "x": 386,
            "y": 354,
            "width": 66,
            "height": 40
          },
          "visual": {
            "type": "borrowCard",
            "color": "#ffffff",
            "alpha": 0.95,
            "openAmount": 0,
            "glowAlpha": 0.05
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "accept-borrow-card",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "shelf-boat",
          "kind": "prop",
          "transform": {
            "x": 690,
            "y": 164,
            "width": 355,
            "height": 244
          },
          "visual": {
            "type": "shelfBoatBooks",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "tideHeight": 0,
            "driftX": 0
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "bottom-drawer",
          "kind": "prop",
          "transform": {
            "x": 720,
            "y": 354,
            "width": 240,
            "height": 48
          },
          "visual": {
            "type": "bottomDrawer",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "tideHeight": 0
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "pull-lowest-drawer",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "accept-borrow-card_done"
          }
        },
        {
          "id": "tide-door",
          "kind": "prop",
          "transform": {
            "x": 1090,
            "y": 174,
            "width": 122,
            "height": 274
          },
          "visual": {
            "type": "tideDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.08,
            "tideHeight": 0,
            "glowAlpha": 0,
            "dockAmount": 0
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "door-crack-sea",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "pull-lowest-drawer_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "card-to-dock",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "door-crack-sea_done"
            }
          ]
        },
        {
          "id": "page-sound",
          "kind": "prop",
          "transform": {
            "x": 1060,
            "y": 125,
            "width": 190,
            "height": 95
          },
          "visual": {
            "type": "pageSoundGlyphs",
            "color": "#ffffff",
            "alpha": 0,
            "density": 0.3,
            "driftY": 0
          },
          "layer": "effect",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "accept-borrow-card",
          "duration": 1.2,
          "doneFlag": "accept-borrow-card_done",
          "startMessage": "管理员不说话，只把那张借书卡推到你手边。",
          "doneMessage": "借书卡微微发潮，像刚从书页里取出。",
          "tracks": [
            {
              "entityId": "borrow-card",
              "delay": 0,
              "duration": 0.8,
              "ease": "outCubic",
              "to": {
                "x": 338,
                "y": 364,
                "width": 70,
                "height": 42,
                "rotation": 0
              }
            },
            {
              "entityId": "borrow-card",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.45,
                "alpha": 1
              }
            },
            {
              "entityId": "librarian-card-desk",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.25
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "card_taken",
              "at": 0.75
            }
          ]
        },
        {
          "id": "pull-lowest-drawer",
          "duration": 3.2,
          "doneFlag": "pull-lowest-drawer_done",
          "startMessage": "你拉开最底层书架的抽屉，潮气从书页缝里醒来。",
          "doneMessage": "整排书架离开墙面，像一艘载满书脊的船。",
          "tracks": [
            {
              "entityId": "bottom-drawer",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "tideHeight": 1
              }
            },
            {
              "entityId": "shelf-boat",
              "delay": 0.25,
              "duration": 2.2,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "tideHeight": 1,
                "driftX": 1
              }
            },
            {
              "entityId": "shelf-boat",
              "delay": 0.55,
              "duration": 2.3,
              "ease": "inOutSine",
              "to": {
                "x": 735,
                "y": 170,
                "width": 355,
                "height": 244,
                "rotation": 0
              }
            },
            {
              "entityId": "room-back-wall",
              "delay": 0.6,
              "duration": 2,
              "ease": "inOutSine",
              "visualTo": {
                "tideHeight": 0.55
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "水没有从地面来，而是从每一页之间渗出。",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "drawer_tide",
              "at": 1.5
            }
          ]
        },
        {
          "id": "door-crack-sea",
          "duration": 2.5,
          "doneFlag": "door-crack-sea_done",
          "startMessage": "门缝里出现黑色海面，门后有翻书声。",
          "doneMessage": "门仍在阅览室里，门缝却已经通向潮夜。",
          "tracks": [
            {
              "entityId": "tide-door",
              "delay": 0,
              "duration": 1.6,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.72,
                "tideHeight": 1,
                "glowAlpha": 0.25
              }
            },
            {
              "entityId": "page-sound",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "density": 1,
                "driftY": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_sea",
              "at": 0.7
            },
            {
              "type": "message",
              "message": "翻页声像浪，从门后一次次贴近。",
              "at": 1.45
            }
          ]
        },
        {
          "id": "card-to-dock",
          "duration": 2.1,
          "doneFlag": "card-to-dock_done",
          "startMessage": "你拿着借书卡走向门缝。",
          "doneMessage": "门框变成码头，远处的图书馆窗户像灯塔一样亮着。",
          "tracks": [
            {
              "entityId": "tide-door",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "tideHeight": 1,
                "glowAlpha": 0.75,
                "dockAmount": 1
              }
            },
            {
              "entityId": "borrow-card",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.9,
                "openAmount": 1
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "dock_opened",
              "at": 0.8
            },
            {
              "type": "switchScene",
              "sceneId": "black-sea-dock",
              "message": "门框下的木纹伸长成码头，黑海在书页声里起伏。",
              "at": 1.35
            }
          ]
        }
      ]
    },
    {
      "id": "black-sea-dock",
      "entities": [
        {
          "id": "__backdrop-black-sea-dock",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#030712",
            "ground": "#0f172a",
            "horizon": 0.64
          },
          "layer": "background"
        },
        {
          "id": "__ground-black-sea-dock",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#111827",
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
            "x": 128,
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
          "id": "sea-night",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 448
          },
          "visual": {
            "type": "dockSea",
            "color": "#ffffff",
            "alpha": 1,
            "tideHeight": 0.55,
            "density": 0.5
          },
          "layer": "background",
          "parallax": 0.05
        },
        {
          "id": "far-library-lighthouse",
          "kind": "prop",
          "transform": {
            "x": 750,
            "y": 118,
            "width": 180,
            "height": 210
          },
          "visual": {
            "type": "libraryLighthouse",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.55,
            "openAmount": 0
          },
          "layer": "far",
          "parallax": 0.22
        },
        {
          "id": "doorframe-dock",
          "kind": "solid",
          "transform": {
            "x": 76,
            "y": 192,
            "width": 570,
            "height": 256
          },
          "visual": {
            "type": "dockFromDoor",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.18
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "held-card-light",
          "kind": "prop",
          "transform": {
            "x": 178,
            "y": 342,
            "width": 72,
            "height": 42
          },
          "visual": {
            "type": "borrowCard",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 1,
            "glowAlpha": 0.7
          },
          "layer": "actor",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "dock-card-beacon-closure",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "card-to-dock_done"
          }
        },
        {
          "id": "distant-window-beacons",
          "kind": "prop",
          "transform": {
            "x": 742,
            "y": 152,
            "width": 195,
            "height": 86
          },
          "visual": {
            "type": "libraryWindows",
            "color": "#ffffff",
            "alpha": 0.9,
            "glowAlpha": 0.8
          },
          "layer": "effect",
          "parallax": 0.24
        }
      ],
      "timelines": [
        {
          "id": "dock-card-beacon-closure",
          "duration": 3,
          "doneFlag": "dock-card-beacon-closure_done",
          "startMessage": "你低头看手里的借书卡，潮气把卡面照亮。",
          "doneMessage": "远处图书馆的窗户一格格亮起，像灯塔回应最后一次翻页声。",
          "tracks": [
            {
              "entityId": "held-card-light",
              "delay": 0,
              "duration": 0.7,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1,
                "alpha": 1
              }
            },
            {
              "entityId": "held-card-light",
              "delay": 0,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 188,
                "y": 334,
                "width": 78,
                "height": 45,
                "rotation": 0
              }
            },
            {
              "entityId": "doorframe-dock",
              "delay": 0.25,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.35,
                "openAmount": 1
              }
            },
            {
              "entityId": "sea-night",
              "delay": 0.45,
              "duration": 1.5,
              "ease": "inOutSine",
              "visualTo": {
                "density": 0.75,
                "tideHeight": 0.7
              }
            },
            {
              "entityId": "far-library-lighthouse",
              "delay": 0.8,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "openAmount": 1
              }
            },
            {
              "entityId": "distant-window-beacons",
              "delay": 0.8,
              "duration": 1.4,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 1,
                "alpha": 1
              }
            }
          ],
          "events": [
            {
              "type": "message",
              "message": "黑海没有吞没阅览室；它只把窗光推得更远、更亮。",
              "at": 1.65
            },
            {
              "type": "setFlag",
              "flag": "dock_scene_closed",
              "at": 2.4
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
