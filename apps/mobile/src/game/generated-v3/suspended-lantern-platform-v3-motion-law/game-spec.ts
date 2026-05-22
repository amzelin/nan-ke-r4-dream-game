import type { PixelDreamV3GameSpec } from "../../pixel-dream-v3-runtime-types";

export const gameSpec: PixelDreamV3GameSpec = {
  id: "suspended-lantern-platform-v3-motion-law-lab",
  rendererVersion: "v3",
  title: "V3 悬挂灯笼站台 motion law",
  subtitle: "A midnight platform where old paper lanterns cast solid stair shadows above black water.",
  player: {
    label: "dreamer silhouette",
    startLevelId: "midnight-platform"
  },
  levels: [
    {
      id: "midnight-platform",
      name: "Midnight elevated platform",
      objective: "Read the first swinging lantern, wait for its stair shadow to land, then cross the visible shadow treads to the final lantern room.",
      width: 960,
      groundY: 424,
      startX: 92,
      palette: {
        skyTop: "#05070f",
        skyBottom: "#0b1020",
        far: "#11182b",
        mid: "#1b2740",
        tileDark: "#11131b",
        tileMid: "#2d3345",
        tileLight: "#596077",
        accent: "#d9b46a",
        glow: "#ffd98a",
        shadow: "#02040a",
        text: "#edf0ff"
      },
      background: {
        stars: 38,
        parallax: [
          {
            id: "far-station-ridge",
            kind: "ridge",
            x: 0,
            y: 242,
            width: 960,
            height: 86,
            color: "#101728",
            opacity: 0.62
          },
          {
            id: "low-water-sheen",
            kind: "lights",
            x: 0,
            y: 452,
            width: 960,
            height: 72,
            color: "#071225",
            opacity: 0.86
          },
          {
            id: "thin-night-cloud",
            kind: "cloud",
            x: 170,
            y: 70,
            width: 520,
            height: 52,
            color: "#1a2340",
            opacity: 0.34
          }
        ]
      },
      tileLayers: [
        {
          id: "platform-slab-layer",
          tileSize: 32,
          tiles: [
            {
              id: "start-platform-slabs",
              tile: "wet_tile",
              x: 32,
              y: 424,
              columns: 12,
              rows: 2
            },
            {
              id: "platform-tip-slabs",
              tile: "wet_tile",
              x: 810,
              y: 424,
              columns: 4,
              rows: 2
            },
            {
              id: "black-water-below-platform",
              tile: "wilderness",
              x: 0,
              y: 488,
              columns: 30,
              rows: 2
            }
          ]
        }
      ],
      geometryAnchors: [
        {
          id: "station-system-frame",
          role: "compositor",
          x: 0,
          y: 0,
          width: 960,
          height: 540,
          debugLabel: "complete platform, canopy, water edge, lantern row, and shadow-stair route"
        },
        {
          id: "canopy-frame",
          role: "frame",
          x: 48,
          y: 58,
          width: 852,
          height: 104,
          debugLabel: "roof canopy beams clipping lantern wires"
        },
        {
          id: "black-water-edge",
          role: "surface",
          x: 0,
          y: 452,
          width: 960,
          height: 86,
          debugLabel: "deep black water below the rail-less platform edge"
        },
        {
          id: "start-platform-surface",
          role: "surface",
          x: 32,
          y: 424,
          width: 382,
          height: 64,
          debugLabel: "safe station slabs before the shadow route"
        },
        {
          id: "near-lantern-pivot",
          role: "subject",
          x: 196,
          y: 104,
          width: 94,
          height: 238,
          debugLabel: "nearest paper lantern, thin wire, and reachable rhythm cord"
        },
        {
          id: "shadow-stair-path",
          role: "path",
          x: 382,
          y: 296,
          width: 472,
          height: 130,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "projected lantern-shadow treads; each walkable zone matches a visible tread"
        },
        {
          id: "final-lantern-room-frame",
          role: "frame",
          x: 762,
          y: 112,
          width: 122,
          height: 192,
          debugLabel: "last paper lantern rim containing the miniature waiting room"
        },
        {
          id: "final-approach-tread",
          role: "hotspot",
          x: 772,
          y: 296,
          width: 74,
          height: 30,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "last shadow tread directly beneath the final lantern"
        },
        {
          id: "platform-end-exit-anchor",
          role: "exit",
          x: 824,
          y: 292,
          width: 54,
          height: 74,
          visibleWhenFlag: "waiting_room_revealed",
          debugLabel: "hold position under the revealed lantern room"
        }
      ],
      walkableZones: [
        {
          id: "start-platform-walk",
          anchorId: "start-platform-surface",
          x: 32,
          y: 424,
          width: 382,
          height: 24,
          debugLabel: "ordinary station platform slabs before the rail-less edge"
        },
        {
          id: "shadow-tread-01-from-near-lantern",
          anchorId: "shadow-stair-path",
          x: 386,
          y: 410,
          width: 72,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible first dark tread cast from the nearest lantern"
        },
        {
          id: "shadow-tread-02-from-near-lantern",
          anchorId: "shadow-stair-path",
          x: 446,
          y: 394,
          width: 70,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible second dark tread"
        },
        {
          id: "shadow-tread-03-from-middle-lantern",
          anchorId: "shadow-stair-path",
          x: 506,
          y: 378,
          width: 70,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible third dark tread following the lantern sequence"
        },
        {
          id: "shadow-tread-04-from-middle-lantern",
          anchorId: "shadow-stair-path",
          x: 566,
          y: 362,
          width: 70,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible fourth dark tread"
        },
        {
          id: "shadow-tread-05-from-far-lantern",
          anchorId: "shadow-stair-path",
          x: 626,
          y: 346,
          width: 70,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible fifth dark tread"
        },
        {
          id: "shadow-tread-06-from-far-lantern",
          anchorId: "shadow-stair-path",
          x: 686,
          y: 330,
          width: 70,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible sixth dark tread"
        },
        {
          id: "shadow-tread-07-under-final-lantern",
          anchorId: "final-approach-tread",
          x: 746,
          y: 314,
          width: 88,
          height: 14,
          oneWay: true,
          dropThrough: true,
          visibleWhenFlag: "shadow_steps_cast",
          debugLabel: "visible last dark tread beneath the final lantern room"
        }
      ],
      occludingFrames: [
        {
          id: "front-canopy-occluder",
          anchorId: "canopy-frame",
          x: 48,
          y: 58,
          width: 852,
          height: 48,
          debugLabel: "foreground canopy beam clips wires and lantern tops"
        },
        {
          id: "platform-lip-occluder",
          anchorId: "black-water-edge",
          x: 24,
          y: 438,
          width: 898,
          height: 28,
          debugLabel: "platform edge hides lower water motion"
        },
        {
          id: "final-paper-lantern-rim-occluder",
          anchorId: "final-lantern-room-frame",
          x: 762,
          y: 112,
          width: 122,
          height: 192,
          visibleWhenFlag: "waiting_room_revealed",
          debugLabel: "paper shell clips the miniature waiting room and swaying chair"
        }
      ],
      objects: [
        {
          id: "suspended-lantern-station-compositor",
          anchorId: "station-system-frame",
          sprite: "suspended_lantern_station_system",
          layer: "world",
          label: "suspended lantern station system",
          x: 0,
          y: 0,
          width: 960,
          height: 540,
          message: "The whole station reads as one mechanism: canopy, water, thin wires, swinging lanterns, and the shadow stairs they cast."
        },
        {
          id: "nearest-lantern-rhythm-marker",
          anchorId: "near-lantern-pivot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "nearest lantern rhythm marker",
          x: 204,
          y: 318,
          width: 72,
          height: 116,
          message: "The closest lantern swings above a low, reachable cord; a small stair silhouette flickers inside its paper shade.",
          interaction: {
            triggerFlag: "nearest_lantern_read",
            message: "You stand with the cord and follow the first lantern to the top of its arc. The others begin to answer one after another.",
            repeatMessage: "The lantern row is already moving in delayed order, pushed by wind rising from the black water."
          }
        },
        {
          id: "nearest-lantern-high-point-wait",
          anchorId: "near-lantern-pivot",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "wait for the stair shadow to fall",
          x: 214,
          y: 330,
          width: 58,
          height: 96,
          message: "At the high point, the stair shape inside the lantern sharpens and begins to drop toward the floor.",
          visibleWhenFlag: "nearest_lantern_read",
          hiddenWhenFlag: "shadow_steps_cast",
          interaction: {
            triggerFlag: "shadow_steps_cast",
            message: "The lantern swings back through center. Its inner stair shadow stretches down and lands as narrow dark treads you can stand on.",
            repeatMessage: "The shadow treads have settled on the floor, each one visible underfoot."
          }
        },
        {
          id: "last-shadow-tread-contact",
          anchorId: "final-approach-tread",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "last shadow tread",
          x: 752,
          y: 286,
          width: 92,
          height: 58,
          message: "The final tread trembles in the same rhythm as the last lantern overhead.",
          visibleWhenFlag: "shadow_steps_cast",
          hiddenWhenFlag: "end_lantern_reached",
          interaction: {
            triggerFlag: "end_lantern_reached",
            message: "From the last tread, the end lantern stops looking like a flame and starts looking like a tiny room behind paper.",
            repeatMessage: "The final lantern is waiting above the last tread."
          }
        },
        {
          id: "final-lantern-interior-hotspot",
          anchorId: "final-lantern-room-frame",
          sprite: "v3_empty_hotspot",
          layer: "world",
          label: "tiny waiting room inside the last lantern",
          x: 776,
          y: 154,
          width: 92,
          height: 154,
          message: "Inside the lantern rim is a miniature waiting room; an empty chair moves with the lantern instead of the floor.",
          visibleWhenFlag: "end_lantern_reached",
          interaction: {
            triggerFlag: "waiting_room_revealed",
            message: "The paper glow dims into room light. The tiny chair sways, phase-locked to the lantern shell.",
            repeatMessage: "The empty chair keeps rocking inside the suspended room."
          }
        }
      ],
      effects: [
        {
          id: "underwater-wind-rise",
          anchorId: "black-water-edge",
          triggerFlag: "scene_start",
          type: "underwater_wind_rise",
          layer: "backdrop",
          x: 0,
          y: 392,
          width: 960,
          height: 126,
          color: "#15213a",
          secondaryColor: "#070b15",
          count: 34,
          durationMs: 2600
        },
        {
          id: "paper-lantern-glow-pulse",
          anchorId: "canopy-frame",
          triggerFlag: "nearest_lantern_read",
          type: "paper_lantern_glow_pulse",
          layer: "foreground",
          x: 176,
          y: 120,
          width: 704,
          height: 176,
          color: "#ffd98a",
          secondaryColor: "#9c6d35",
          count: 7,
          durationMs: 4200
        },
        {
          id: "shadow-projection-ribbon",
          anchorId: "shadow-stair-path",
          triggerFlag: "shadow_steps_cast",
          type: "shadow_projection_ribbon",
          layer: "foreground",
          x: 222,
          y: 206,
          width: 626,
          height: 222,
          color: "#03050c",
          secondaryColor: "#32384b",
          count: 7,
          durationMs: 1900
        },
        {
          id: "chair-sway-sync",
          anchorId: "final-lantern-room-frame",
          triggerFlag: "waiting_room_revealed",
          type: "chair_sway_sync",
          layer: "foreground",
          x: 788,
          y: 184,
          width: 68,
          height: 86,
          color: "#f2d18a",
          secondaryColor: "#161522",
          count: 1,
          durationMs: 3600
        }
      ],
      collectibles: [
        {
          id: "cold-water-reflection",
          label: "black water reflection",
          x: 142,
          y: 404,
          message: "The water below reflects no tracks, only the trembling line of the platform edge."
        }
      ],
      exit: {
        anchorId: "platform-end-exit-anchor",
        x: 836,
        range: 34,
        label: "hold under the lantern room",
        message: "The route ends beneath the last paper lantern, where the tiny chair continues to sway.",
        requiresFlag: "waiting_room_revealed",
        requiresMessage: "The last lantern is still only a dim paper glow. Stand on the final tread and face it until the waiting room appears.",
        transitionDelayMs: 1200
      }
    }
  ],
  endings: [
    {
      id: "waiting-room-in-lantern",
      title: "The suspended waiting room",
      text: "The platform stops at black water. Above the last shadow tread, a paper lantern holds a room too small for you to enter, and the empty chair keeps time with the wind from below."
    }
  ]
};
