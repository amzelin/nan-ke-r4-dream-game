export const generatedR4Spec = {
  "id": "r4-batch01-greenhouse-swimming-shadows",
  "title": "温室里游泳的影子鱼",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "greenhouse_roof",
  "initialMessage": "屋顶温室里，玻璃起雾，向日葵长得太高。花盆之间像灌满了水：有个穿泳衣的小孩在“空气”里游泳。",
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
      "id": "greenhouse_roof",
      "entities": [
        {
          "id": "__backdrop-greenhouse_roof",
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
          "id": "__ground-greenhouse_roof",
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
          "id": "gh_structure_far",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 420
          },
          "visual": {
            "type": "greenhouseStructure",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.65
          },
          "layer": "far",
          "parallax": 0.34
        },
        {
          "id": "sunflowers_left",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 70,
            "width": 360,
            "height": 380
          },
          "visual": {
            "type": "sunflowerTall",
            "color": "#ffffff",
            "alpha": 1,
            "segments": 7,
            "driftX": 0.3
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sunflowers_mid",
          "kind": "prop",
          "transform": {
            "x": 360,
            "y": 50,
            "width": 420,
            "height": 400
          },
          "visual": {
            "type": "sunflowerTall",
            "color": "#ffffff",
            "alpha": 1,
            "segments": 9,
            "driftX": 0.45
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "sunflowers_right",
          "kind": "prop",
          "transform": {
            "x": 780,
            "y": 70,
            "width": 420,
            "height": 380
          },
          "visual": {
            "type": "sunflowerTall",
            "color": "#ffffff",
            "alpha": 1,
            "segments": 8,
            "driftX": 0.4
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "pots_cluster",
          "kind": "prop",
          "transform": {
            "x": 120,
            "y": 332,
            "width": 920,
            "height": 118
          },
          "visual": {
            "type": "potCluster",
            "color": "#ffffff",
            "alpha": 1,
            "panels": 8,
            "density": 0.8
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "pots_collision_strip",
          "kind": "solid",
          "transform": {
            "x": 160,
            "y": 420,
            "width": 840,
            "height": 20
          },
          "visual": {
            "type": "walkableSurface",
            "color": "#ffffff",
            "alpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "air_water_field",
          "kind": "prop",
          "transform": {
            "x": 140,
            "y": 300,
            "width": 900,
            "height": 150
          },
          "visual": {
            "type": "airWaterField",
            "color": "#ffffff",
            "alpha": 0.85,
            "speed": 0.75,
            "density": 0.55
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "swimmer_kid",
          "kind": "prop",
          "transform": {
            "x": 520,
            "y": 352,
            "width": 62,
            "height": 46
          },
          "visual": {
            "type": "swimmerKid",
            "color": "#ffffff",
            "alpha": 1,
            "speed": 0.65,
            "driftX": 0.25
          },
          "layer": "actor",
          "parallax": 1
        },
        {
          "id": "foggy_glass_window",
          "kind": "prop",
          "transform": {
            "x": 900,
            "y": 92,
            "width": 300,
            "height": 280
          },
          "visual": {
            "type": "foggyGlassAperture",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0,
            "glowAlpha": 0.15,
            "density": 1
          },
          "layer": "foreground",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat_wipe_glass_reveal_sea",
            "repeatMessage": "The dream has already answered here."
          }
        },
        {
          "id": "greenhouse_door",
          "kind": "prop",
          "transform": {
            "x": 1048,
            "y": 284,
            "width": 150,
            "height": 164
          },
          "visual": {
            "type": "doorWithCrack",
            "color": "#ffffff",
            "alpha": 1,
            "openAmount": 0.05,
            "glowAlpha": 0
          },
          "layer": "world",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat_shadow_fish_enters",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat_wipe_glass_reveal_sea_done"
          }
        },
        {
          "id": "shadow_fish",
          "kind": "prop",
          "transform": {
            "x": 1042,
            "y": 406,
            "width": 84,
            "height": 28
          },
          "visual": {
            "type": "shadowFishGlow",
            "color": "#ffffff",
            "alpha": 0,
            "glowAlpha": 0.9,
            "speed": 0.7,
            "driftX": 0.2
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat_follow_fish_to_corridor",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat_shadow_fish_enters_done"
          }
        },
        {
          "id": "glass_film_haze",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 48,
            "width": 1200,
            "height": 360
          },
          "visual": {
            "type": "glassCondensationFilm",
            "color": "#ffffff",
            "alpha": 0.16,
            "density": 0.55,
            "speed": 0.25
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "glass_drip_foreground",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 48,
            "width": 1200,
            "height": 78
          },
          "visual": {
            "type": "glassCondensationEdge",
            "color": "#ffffff",
            "alpha": 0.65,
            "density": 0.75,
            "speed": 0.28
          },
          "layer": "foreground",
          "parallax": 1
        }
      ],
      "timelines": [
        {
          "id": "beat_wipe_glass_reveal_sea",
          "duration": 1.8,
          "doneFlag": "beat_wipe_glass_reveal_sea_done",
          "startMessage": "你靠近起雾的玻璃，手心贴上去，雾气被擦开一块。",
          "doneMessage": "擦开的地方像一个洞：操场的颜色退下去，深海顶了上来。",
          "tracks": [
            {
              "entityId": "foggy_glass_window",
              "delay": 0,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 1,
                "glowAlpha": 0.55,
                "density": 0.35,
                "alpha": 1
              }
            },
            {
              "entityId": "glass_film_haze",
              "delay": 0.1,
              "duration": 1.1,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.1,
                "density": 0.45,
                "speed": 0.22
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "ocean_revealed",
              "at": 0.25
            },
            {
              "type": "message",
              "message": "外面的篮球架慢慢弯下去，像海草在深处呼吸。",
              "at": 1.05
            },
            {
              "type": "setFlag",
              "flag": "hoop_bending",
              "at": 1.1
            }
          ]
        },
        {
          "id": "beat_shadow_fish_enters",
          "duration": 2.2,
          "doneFlag": "beat_shadow_fish_enters_done",
          "startMessage": "门缝里先是冷光一闪，像有东西从另一种介质里挤进来。",
          "doneMessage": "一条发光的影子鱼贴着地面游进温室，停一下，又向门口回头。",
          "tracks": [
            {
              "entityId": "greenhouse_door",
              "delay": 0,
              "duration": 0.8,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.65,
                "openAmount": 0.12,
                "alpha": 1
              }
            },
            {
              "entityId": "shadow_fish",
              "delay": 0.25,
              "duration": 0.5,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 1,
                "glowAlpha": 0.95,
                "speed": 0.75
              }
            },
            {
              "entityId": "shadow_fish",
              "delay": 0.35,
              "duration": 1.1,
              "ease": "inOutSine",
              "to": {
                "x": 900,
                "y": 398,
                "width": 96,
                "height": 30,
                "rotation": 0
              }
            },
            {
              "entityId": "shadow_fish",
              "delay": 1.55,
              "duration": 0.55,
              "ease": "outCubic",
              "to": {
                "x": 980,
                "y": 402,
                "width": 92,
                "height": 28,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "fish_invites",
              "at": 1.7
            }
          ]
        },
        {
          "id": "beat_follow_fish_to_corridor",
          "duration": 1.7,
          "doneFlag": "beat_follow_fish_to_corridor_done",
          "startMessage": "你跟着它往门口走。光像被它牵着，轻轻滑动。",
          "doneMessage": "门后不是楼梯，而是一段安静的蓝色走廊。",
          "tracks": [
            {
              "entityId": "greenhouse_door",
              "delay": 0,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "openAmount": 0.22,
                "glowAlpha": 0.85,
                "alpha": 1
              }
            },
            {
              "entityId": "shadow_fish",
              "delay": 0.05,
              "duration": 0.75,
              "ease": "outCubic",
              "to": {
                "x": 1078,
                "y": 410,
                "width": 84,
                "height": 26,
                "rotation": 0
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "door_threshold_blue",
              "at": 0.85
            },
            {
              "type": "switchScene",
              "sceneId": "blue_corridor",
              "message": "你跨过门槛，温室的湿热被留在身后。",
              "at": 1.25
            }
          ]
        }
      ]
    },
    {
      "id": "blue_corridor",
      "entities": [
        {
          "id": "__backdrop-blue_corridor",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#041223",
            "ground": "#051b2f",
            "horizon": 0.8
          },
          "layer": "background"
        },
        {
          "id": "__ground-blue_corridor",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#051b2f",
            "highlight": "#7dd3fc"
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
          "id": "corridor_shell",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 40,
            "width": 1280,
            "height": 408
          },
          "visual": {
            "type": "blueCorridorShell",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.55,
            "driftY": 0.18
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "corridor_entry_frame",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 250,
            "width": 220,
            "height": 198
          },
          "visual": {
            "type": "corridorEntryFrame",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.35
          },
          "layer": "foreground",
          "parallax": 1
        },
        {
          "id": "corridor_floor_glow",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 396,
            "width": 1280,
            "height": 52
          },
          "visual": {
            "type": "corridorFloorGlow",
            "color": "#ffffff",
            "alpha": 0.9,
            "glowAlpha": 0.35,
            "speed": 0.45
          },
          "layer": "effect",
          "parallax": 1
        },
        {
          "id": "corridor_fish_guide",
          "kind": "prop",
          "transform": {
            "x": 240,
            "y": 360,
            "width": 110,
            "height": 34
          },
          "visual": {
            "type": "shadowFishGlow",
            "color": "#ffffff",
            "alpha": 1,
            "glowAlpha": 0.95,
            "speed": 0.55,
            "driftX": 0.15
          },
          "layer": "effect",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "beat_corridor_fish_finds_quiet_end",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "beat_follow_fish_to_corridor_done"
          }
        },
        {
          "id": "corridor_end_dark",
          "kind": "prop",
          "transform": {
            "x": 980,
            "y": 120,
            "width": 240,
            "height": 300
          },
          "visual": {
            "type": "corridorEndVoid",
            "color": "#ffffff",
            "alpha": 1,
            "density": 0.7,
            "glowAlpha": 0.15
          },
          "layer": "far",
          "parallax": 0.85
        }
      ],
      "timelines": [
        {
          "id": "beat_corridor_fish_finds_quiet_end",
          "duration": 2.4,
          "doneFlag": "beat_corridor_fish_finds_quiet_end_done",
          "startMessage": "走廊里没有回声，只有蓝色在慢慢往前铺开。",
          "doneMessage": "影子鱼把光轻轻放进走廊尽头的暗处，蓝色因此更安静了。",
          "tracks": [
            {
              "entityId": "corridor_fish_guide",
              "delay": 0.05,
              "duration": 1.05,
              "ease": "inOutSine",
              "to": {
                "x": 820,
                "y": 366,
                "width": 110,
                "height": 34,
                "rotation": 0
              }
            },
            {
              "entityId": "corridor_end_dark",
              "delay": 0.9,
              "duration": 0.9,
              "ease": "inOutSine",
              "visualTo": {
                "glowAlpha": 0.42,
                "density": 0.78,
                "alpha": 1
              }
            },
            {
              "entityId": "corridor_fish_guide",
              "delay": 1.1,
              "duration": 0.7,
              "ease": "outCubic",
              "to": {
                "x": 1005,
                "y": 330,
                "width": 92,
                "height": 28,
                "rotation": 0
              }
            },
            {
              "entityId": "corridor_fish_guide",
              "delay": 1.85,
              "duration": 0.55,
              "ease": "inOutSine",
              "visualTo": {
                "alpha": 0.18,
                "glowAlpha": 0.55,
                "speed": 0.3
              }
            }
          ],
          "events": [
            {
              "type": "setFlag",
              "flag": "corridor_settled",
              "at": 2.05
            }
          ]
        }
      ]
    }
  ]
};

export default generatedR4Spec;
