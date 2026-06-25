export const DEFAULT_PLAYER_SKIN_PARTS = {
  skinTone: "warm",
  hair: "midnight-short",
  outfit: "teal-coat",
  neck: "red-scarf",
  headwear: "none",
};

export const PLAYER_SKIN_PART_SLOTS = [
  { id: "skinTone", label: "Skin Tone" },
  { id: "hair", label: "Hair" },
  { id: "outfit", label: "Outfit" },
  { id: "neck", label: "Neck" },
  { id: "headwear", label: "Headwear" },
];

export const PLAYER_SKIN_PARTS = {
  skinTone: {
    warm: {
      label: "Warm",
      palette: {
        head: "#f3c7a2",
        blush: "#bf7f5e",
      },
    },
    soft: {
      label: "Soft",
      palette: {
        head: "#f7d0b2",
        blush: "#d48a6b",
      },
    },
    amber: {
      label: "Amber",
      palette: {
        head: "#d99a72",
        blush: "#a65f46",
      },
    },
  },
  hair: {
    "midnight-short": {
      label: "Midnight",
      palette: {
        hair: "#182033",
        hood: "#182033",
      },
    },
    "indigo-soft": {
      label: "Indigo",
      palette: {
        hair: "#243049",
        hood: "#243049",
      },
    },
    "moss-crop": {
      label: "Moss",
      palette: {
        hair: "#264135",
        hood: "#264135",
      },
    },
    "silver-bob": {
      label: "Silver",
      palette: {
        hair: "#c7d2fe",
        hood: "#4b5563",
      },
    },
    "auburn-wave": {
      label: "Auburn",
      palette: {
        hair: "#7c2d12",
        hood: "#431407",
      },
    },
  },
  outfit: {
    "teal-coat": {
      label: "Teal Coat",
      palette: {
        coat: "#1f4f5f",
        coatHighlight: "#276b78",
        coatInner: "#163745",
        legFront: "#1f2937",
        legBack: "#111827",
        shoe: "#0f172a",
        trim: "#8dd7d0",
        badge: "#9ee7e1",
        sole: "#e2e8f0",
      },
      flags: {
        raincoat: false,
        sleepwear: false,
        longCoat: false,
        chestGlow: false,
      },
    },
    "moss-jacket": {
      label: "Moss Jacket",
      palette: {
        coat: "#2f5d50",
        coatHighlight: "#3f7b69",
        coatInner: "#1e3d36",
        legFront: "#253446",
        legBack: "#172235",
        shoe: "#111827",
        trim: "#b7e4c7",
        badge: "#f4c458",
        sole: "#d9f99d",
      },
      flags: {
        raincoat: false,
        sleepwear: false,
        longCoat: false,
        chestGlow: true,
      },
    },
    "violet-coat": {
      label: "Violet Coat",
      palette: {
        coat: "#4c3b70",
        coatHighlight: "#6d5a99",
        coatInner: "#302545",
        legFront: "#27213a",
        legBack: "#171324",
        shoe: "#111827",
        trim: "#f0abfc",
        badge: "#f9a8d4",
        sole: "#e9d5ff",
      },
      flags: {
        raincoat: false,
        sleepwear: false,
        longCoat: false,
        chestGlow: true,
      },
    },
    "raincoat-teal": {
      label: "Raincoat",
      palette: {
        rainShell: "#2c6776",
        rainTrim: "#9ee7e1",
        rainDark: "#13404c",
        legFront: "#17303c",
        legBack: "#10242d",
        shoe: "#081521",
        trim: "#9ee7e1",
        badge: "#f6d365",
        sole: "#c8f0ff",
      },
      flags: {
        raincoat: true,
        sleepwear: false,
        longCoat: true,
        chestGlow: false,
      },
    },
    "pink-sleepwear": {
      label: "Sleepwear",
      palette: {
        top: "#f8bbd0",
        bottom: "#b7e3ff",
        accent: "#f472b6",
        legFront: "#c8f0ff",
        legBack: "#b7e3ff",
        shoe: "#61748a",
        trim: "#f9a8d4",
        badge: "#f472b6",
        sole: "#e0f2fe",
      },
      flags: {
        raincoat: false,
        sleepwear: true,
        longCoat: false,
        chestGlow: false,
      },
    },
  },
  neck: {
    none: {
      label: "None",
      flags: {
        scarf: false,
      },
    },
    "red-scarf": {
      label: "Red Scarf",
      palette: {
        scarf: "#f97366",
        scarfShadow: "#b91c1c",
      },
      flags: {
        scarf: true,
      },
    },
    "gold-scarf": {
      label: "Gold Scarf",
      palette: {
        scarf: "#f6d365",
        scarfShadow: "#c88f11",
      },
      flags: {
        scarf: true,
      },
    },
    "blue-scarf": {
      label: "Blue Scarf",
      palette: {
        scarf: "#60a5fa",
        scarfShadow: "#1d4ed8",
      },
      flags: {
        scarf: true,
      },
    },
  },
  headwear: {
    none: {
      label: "None",
      flags: {
        hood: false,
      },
    },
    "rain-hood": {
      label: "Rain Hood",
      palette: {
        hood: "#113240",
      },
      flags: {
        hood: true,
      },
    },
    "night-hood": {
      label: "Night Hood",
      palette: {
        hood: "#182033",
      },
      flags: {
        hood: true,
      },
    },
    "moon-pin": {
      label: "Moon Pin",
      palette: {
        accessory: "#f4c458",
      },
      flags: {
        hood: false,
        hairClip: true,
      },
    },
    "sea-pin": {
      label: "Sea Pin",
      palette: {
        accessory: "#67e8f9",
      },
      flags: {
        hood: false,
        hairClip: true,
      },
    },
  },
};
