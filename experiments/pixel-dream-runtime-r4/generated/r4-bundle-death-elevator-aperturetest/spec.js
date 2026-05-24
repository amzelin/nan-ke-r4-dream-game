export const generatedR4Spec = {
  "id": "r4-bundle-death-elevator-aperturetest",
  "title": "临终前的老电梯",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": {
    "width": 960,
    "height": 540
  },
  "activeSceneId": "elevator-cabin",
  "initialMessage": "你一直在这部狭窄的老电梯里。四周几乎全黑，只有门缝偶尔露出别的世界。",
  "player": {
    "entityId": "player",
    "start": {
      "x": 320,
      "y": 380
    },
    "speed": 230,
    "jumpVelocity": 650
  },
  "scenes": [
    {
      "id": "elevator-cabin",
      "entities": [
        {
          "id": "__backdrop-elevator-cabin",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#020409",
            "ground": "#111827",
            "horizon": 0.9
          },
          "layer": "background"
        },
        {
          "id": "__ground-elevator-cabin",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#161b22",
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
            "x": 320,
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
          "id": "left-cab-wall",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 250,
            "height": 448
          },
          "visual": {
            "type": "cabWall",
            "color": "#ffffff",
            "alpha": 1,
            "side": "left"
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "right-cab-wall",
          "kind": "solid",
          "transform": {
            "x": 1030,
            "y": 0,
            "width": 250,
            "height": 448
          },
          "visual": {
            "type": "cabWall",
            "color": "#ffffff",
            "alpha": 1,
            "side": "right"
          },
          "layer": "world",
          "parallax": 1,
          "body": {
            "type": "solid",
            "enabled": true
          }
        },
        {
          "id": "elevator-doors",
          "kind": "prop",
          "transform": {
            "x": 420,
            "y": 72,
            "width": 440,
            "height": 336
          },
          "visual": {
            "type": "elevatorPortal",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1,
          "triggers": [
            {
              "action": "startTimeline",
              "timelineId": "first-opening",
              "repeatMessage": "The dream has already answered here."
            },
            {
              "action": "startTimeline",
              "timelineId": "second-opening",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "first-opening_done"
            },
            {
              "action": "startTimeline",
              "timelineId": "final-opening",
              "repeatMessage": "The dream has already answered here.",
              "requiresFlag": "second-opening_done"
            }
          ]
        }
      ],
      "timelines": [
        {
          "id": "first-opening",
          "duration": 2.4,
          "doneFlag": "first-opening_done",
          "startMessage": "第一次停下时，门缝里先亮起一条冷白的线。",
          "doneMessage": "外卖小哥没有说话，只把塑料袋递进来，门又慢慢合上。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "beat1_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "门外站着一位外卖小哥。",
              "at": 0.45
            },
            {
              "type": "setFlag",
              "flag": "beat1_closing",
              "at": 1.25
            },
            {
              "type": "setFlag",
              "flag": "beat1_done",
              "at": 2.35
            }
          ]
        },
        {
          "id": "second-opening",
          "duration": 2.8,
          "doneFlag": "second-opening_done",
          "startMessage": "第二次门开时，光比刚才更暖一点。",
          "doneMessage": "老奶奶像是一直站在那里等你回家。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "beat2_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "她不催你，只是安静地看着你。",
              "at": 0.8
            },
            {
              "type": "setFlag",
              "flag": "beat2_closing",
              "at": 1.7
            },
            {
              "type": "setFlag",
              "flag": "beat2_done",
              "at": 2.75
            }
          ]
        },
        {
          "id": "final-opening",
          "duration": 3.4,
          "doneFlag": "final-opening_done",
          "startMessage": "最后一次停下时，门外不再像走廊。",
          "doneMessage": "暖光铺进轿厢地面，像终于轮到你抵达。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "beat3_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "那就是你一直想去的地方。",
              "at": 1
            },
            {
              "type": "switchScene",
              "sceneId": "desired-place",
              "message": "你从电梯里走出来。",
              "at": 3
            }
          ]
        }
      ]
    },
    {
      "id": "desired-place",
      "entities": [
        {
          "id": "__backdrop-desired-place",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 0,
            "width": 1280,
            "height": 540
          },
          "visual": {
            "type": "sceneBackdrop",
            "sky": "#2a1e18",
            "ground": "#3a2d22",
            "horizon": 0.7
          },
          "layer": "background"
        },
        {
          "id": "__ground-desired-place",
          "kind": "solid",
          "transform": {
            "x": 0,
            "y": 448,
            "width": 1280,
            "height": 92
          },
          "visual": {
            "type": "waterGround",
            "color": "#4b3a2a",
            "highlight": "#f1d19a"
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
          "id": "arrival-panorama",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 30,
            "width": 1280,
            "height": 390
          },
          "visual": {
            "type": "desiredPlace",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "far",
          "parallax": 0.22
        },
        {
          "id": "arrival-landing",
          "kind": "prop",
          "transform": {
            "x": 0,
            "y": 340,
            "width": 1280,
            "height": 108
          },
          "visual": {
            "type": "arrivalLanding",
            "color": "#ffffff",
            "alpha": 1
          },
          "layer": "world",
          "parallax": 1
        },
        {
          "id": "elevator-echo",
          "kind": "prop",
          "transform": {
            "x": 40,
            "y": 120,
            "width": 250,
            "height": 250
          },
          "visual": {
            "type": "elevatorEcho",
            "color": "#ffffff",
            "alpha": 0.9
          },
          "layer": "foreground",
          "parallax": 1,
          "trigger": {
            "action": "startTimeline",
            "timelineId": "arrival-settle",
            "repeatMessage": "The dream has already answered here.",
            "requiresFlag": "final-opening_done"
          }
        }
      ],
      "timelines": [
        {
          "id": "arrival-settle",
          "duration": 2.4,
          "doneFlag": "arrival-settle_done",
          "startMessage": "你回头看时，身后的电梯还留在原地，像一枚黑色的壳。",
          "doneMessage": "电梯里的黑慢慢退下去，暖光留在你脚边，前方终于像可以走进去。",
          "tracks": [],
          "events": [
            {
              "type": "setFlag",
              "flag": "arrival_started",
              "at": 0
            },
            {
              "type": "message",
              "message": "门框里的光安静地铺开，没有人再催你。",
              "at": 0.6
            },
            {
              "type": "setFlag",
              "flag": "arrival_soften",
              "at": 1.2
            },
            {
              "type": "setFlag",
              "flag": "arrival_done",
              "at": 2.3
            }
          ]
        }
      ]
    }
  ]
};
export default generatedR4Spec;
