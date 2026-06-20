import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";

const smokePalette: PixelDreamV2Palette = {
  skyTop: "#0a0f18",
  skyBottom: "#172133",
  far: "#1f2a3d",
  mid: "#334155",
  tileDark: "#0f172a",
  tileMid: "#1e293b",
  tileLight: "#64748b",
  accent: "#facc15",
  glow: "#f8fafc",
  shadow: "#020617",
  text: "#f8fafc",
};

export const gameSpec: PixelDreamV2GameSpec = {
  id: "assembler-smoke-v2",
  title: "Assembler Smoke",
  subtitle: "pipeline smoke test for generated dream modules",
  player: {
    label: "tester",
    startLevelId: "smoke-room-v2",
  },
  levels: [
    {
      id: "smoke-room-v2",
      name: "Smoke Room",
      objective: "Touch the switch, watch the wall change, then walk through the seam.",
      width: 960,
      groundY: 430,
      startX: 92,
      palette: smokePalette,
      background: {
        stars: 12,
        parallax: [
          { id: "smoke-back-wall", kind: "ridge", x: 0, y: 90, width: 960, height: 310, color: "#1f2a3d", opacity: 0.92 },
          { id: "smoke-light-band", kind: "lights", x: 340, y: 120, width: 260, height: 90, color: "#facc15", opacity: 0.16 }
        ],
      },
      tileLayers: [
        {
          id: "smoke-floor",
          tileSize: 16,
          tiles: [
            { id: "smoke-floor-fill", tile: "wet_tile", x: 0, y: 430, columns: 60, rows: 7 },
            { id: "smoke-floor-edge", tile: "platform", x: 0, y: 398, columns: 60, rows: 2 }
          ],
        },
      ],
      objects: [
        {
          id: "smoke-wall-before",
          sprite: "smoke_wall_closed",
          layer: "backdrop",
          label: "closed wall",
          x: 250,
          y: 132,
          width: 420,
          height: 270,
          message: "The wall is shut, but one line in it is too bright.",
          hiddenWhenFlag: "smoke_switch_touched"
        },
        {
          id: "smoke-wall-after",
          sprite: "smoke_wall_open",
          layer: "backdrop",
          label: "open wall",
          x: 250,
          y: 132,
          width: 420,
          height: 270,
          message: "The wall has folded around a white seam.",
          visibleWhenFlag: "smoke_switch_touched"
        },
        {
          id: "smoke-switch",
          sprite: "smoke_switch",
          layer: "world",
          label: "wall switch",
          x: 378,
          y: 326,
          width: 70,
          height: 80,
          message: "The switch is warm, like it has been waiting for one hand.",
          interaction: {
            triggerFlag: "smoke_switch_touched",
            message: "You touch the switch. The wall line brightens, opens, and holds as a seam.",
            repeatMessage: "The switch stays warm. The seam is already open."
          }
        },
        {
          id: "smoke-foreground-scratches",
          sprite: "smoke_foreground_scratches",
          layer: "foreground",
          label: "glass scratches",
          x: 0,
          y: 0,
          width: 960,
          height: 540,
          message: "Fine scratches cross the room like a bad exposure."
        }
      ],
      collectibles: [
        {
          id: "smoke-chip",
          label: "bright wall chip",
          x: 620,
          y: 344,
          message: "A small tile still remembers being a wall."
        }
      ],
      effects: [
        {
          id: "smoke-seam-flash",
          triggerFlag: "smoke_switch_touched",
          type: "smoke_seam_flash",
          layer: "foreground",
          x: 250,
          y: 120,
          width: 420,
          height: 300,
          color: "#f8fafc",
          secondaryColor: "#facc15",
          count: 12,
          durationMs: 3600
        }
      ],
      exit: {
        x: 600,
        range: 90,
        label: "enter seam",
        message: "You step through the bright seam. The smoke test closes cleanly.",
        requiresFlag: "smoke_switch_touched",
        requiresMessage: "The seam is still shut. Touch the switch first."
      },
    },
  ],
  endings: [
    {
      id: "release",
      title: "Smoke pass",
      text: "The generated module assembled, registered, and ended through the stable v2 engine."
    },
    {
      id: "follow",
      title: "Smoke pass with chip",
      text: "You carried the wall chip through the seam; the assembly path still stayed inside its boundaries."
    }
  ],
};
