import {
  DEFAULT_PLAYER_SKIN_PARTS,
  PLAYER_SKIN_PARTS,
  PLAYER_SKIN_PART_SLOTS,
} from "../assets/player-skins/parts.js";

const STORAGE_KEY = "pixel-dream-r4.playerSkinId";
const PARTS_STORAGE_KEY = "pixel-dream-r4.playerSkinParts";
const DEFAULT_PLAYER_SKIN_ID = "default-dreamer";
const PLAYER_SKIN_ID_PATTERN = /^[a-z0-9][a-z0-9-_]*$/u;
const DEFAULT_COMPATIBLE_BODY_FAMILIES = ["biped-standard"];
const DEFAULT_PORTABLE_TRAITS = ["skinTone", "hairTone", "primaryColor", "accent", "neck", "badge"];
const EMPTY_PLAYER_SKIN_FLAGS = {
  hood: false,
  scarf: false,
  raincoat: false,
  sleepwear: false,
  longCoat: false,
  hairClip: false,
  chestGlow: false,
};

export const DEFAULT_PLAYER_SKIN_DEFINITION = {
  id: DEFAULT_PLAYER_SKIN_ID,
  name: "Default Dreamer",
  skeleton: "r4-dreamer-baseline-v1",
  bodyClass: "standard",
  compatibleBodyFamilies: DEFAULT_COMPATIBLE_BODY_FAMILIES,
  portableTraits: DEFAULT_PORTABLE_TRAITS,
  parts: DEFAULT_PLAYER_SKIN_PARTS,
  palette: {
    head: "#f3c7a2",
    hair: "#182033",
    coat: "#1f4f5f",
    coatHighlight: "#276b78",
    coatInner: "#163745",
    scarf: "#f97366",
    scarfShadow: "#b91c1c",
    legFront: "#1f2937",
    legBack: "#111827",
    shoe: "#0f172a",
    outline: "#051018",
    eye: "#0f172a",
    blush: "#bf7f5e",
    shadow: "#020617",
    trim: "#8dd7d0",
    hood: "#182033",
    top: "#8dd7e1",
    bottom: "#c8f0ff",
    accent: "#f9a8d4",
    rainShell: "#2c6776",
    rainTrim: "#9ee7e1",
    rainDark: "#13404c",
    accessory: "#f4c458",
    badge: "#9ee7e1",
    sole: "#e2e8f0",
  },
  flags: {
    hood: false,
    scarf: true,
    raincoat: false,
    sleepwear: false,
    longCoat: false,
    hairClip: false,
    chestGlow: false,
  },
};

export const PLAYER_SKIN_OPTIONS = [
  { id: "default-dreamer", label: "Default" },
  { id: "raincoat-dreamer", label: "Raincoat" },
  { id: "sleepwear-dreamer", label: "Sleepwear" },
];

export function resolvePlayerSkinId(params, storage = window.localStorage) {
  const requested = normalizePlayerSkinId(params?.get("playerSkinId") || params?.get("skin"));
  if (requested) {
    persistPlayerSkinId(requested, storage);
    return requested;
  }

  const stored = readStoredPlayerSkinId(storage);
  if (stored) {
    return stored;
  }

  persistPlayerSkinId(DEFAULT_PLAYER_SKIN_ID, storage);
  return DEFAULT_PLAYER_SKIN_ID;
}

export function persistPlayerSkinId(playerSkinId, storage = window.localStorage) {
  const normalized = normalizePlayerSkinId(playerSkinId);
  if (!normalized) {
    return DEFAULT_PLAYER_SKIN_ID;
  }
  try {
    if (storage && typeof storage.setItem === "function") {
      storage.setItem(STORAGE_KEY, normalized);
    }
  } catch {
    // Local storage can be unavailable in some browsers or modes.
  }
  return normalized;
}

export function resolvePlayerSkinParts(params, storage = window.localStorage) {
  const requested = readPlayerSkinPartsFromParams(params);
  if (requested) {
    persistPlayerSkinParts(requested, storage);
    return requested;
  }

  return readStoredPlayerSkinParts(storage);
}

export function persistPlayerSkinParts(parts, storage = window.localStorage) {
  const normalized = normalizePlayerSkinParts(parts);
  try {
    if (!storage || typeof storage.setItem !== "function") {
      return normalized;
    }
    if (!normalized) {
      storage.removeItem(PARTS_STORAGE_KEY);
      return null;
    }
    storage.setItem(PARTS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Local storage can be unavailable in some browsers or modes.
  }
  return normalized;
}

export function writePlayerSkinPartsToParams(params, parts) {
  for (const slot of PLAYER_SKIN_PART_SLOTS) {
    params.delete(getPlayerSkinPartQueryKey(slot.id));
  }
  const normalized = normalizePlayerSkinParts(parts);
  if (!normalized) {
    return params;
  }
  for (const slot of PLAYER_SKIN_PART_SLOTS) {
    if (normalized[slot.id]) {
      params.set(getPlayerSkinPartQueryKey(slot.id), normalized[slot.id]);
    }
  }
  return params;
}

export function listPlayerSkinPartSlots() {
  return PLAYER_SKIN_PART_SLOTS.map((slot) => ({
    ...slot,
    options: Object.entries(PLAYER_SKIN_PARTS[slot.id] || {}).map(([id, part]) => ({
      id,
      label: part.label || id,
    })),
  }));
}

export function getPlayerSkinIdQueryValue(params) {
  const value = normalizePlayerSkinId(params?.get("playerSkinId") || params?.get("skin"));
  return value || DEFAULT_PLAYER_SKIN_ID;
}

export function listPlayerSkinOptions() {
  return PLAYER_SKIN_OPTIONS.slice();
}

export async function loadPlayerSkinDefinition(playerSkinId, cacheBust = String(Date.now()), selectedParts = null) {
  return loadPlayerSkinDefinitionInternal(playerSkinId, cacheBust, 0, selectedParts);
}

export function normalizePlayerSkinId(value) {
  if (typeof value !== "string") {
    return "";
  }
  return PLAYER_SKIN_ID_PATTERN.test(value) ? value : "";
}

export function normalizePlayerSkinParts(parts) {
  if (!parts || typeof parts !== "object" || Array.isArray(parts)) {
    return null;
  }
  const normalized = {};
  for (const slot of PLAYER_SKIN_PART_SLOTS) {
    const value = typeof parts[slot.id] === "string" ? parts[slot.id] : "";
    if (value && PLAYER_SKIN_PARTS[slot.id]?.[value]) {
      normalized[slot.id] = value;
    }
  }
  return Object.keys(normalized).length > 0 ? normalized : null;
}

function readStoredPlayerSkinId(storage) {
  try {
    if (!storage || typeof storage.getItem !== "function") {
      return "";
    }
    return normalizePlayerSkinId(storage.getItem(STORAGE_KEY));
  } catch {
    return "";
  }
}

function readStoredPlayerSkinParts(storage) {
  try {
    if (!storage || typeof storage.getItem !== "function") {
      return null;
    }
    return normalizePlayerSkinParts(JSON.parse(storage.getItem(PARTS_STORAGE_KEY) || "null"));
  } catch {
    return null;
  }
}

function readPlayerSkinPartsFromParams(params) {
  if (!params || typeof params.get !== "function") {
    return null;
  }
  const parts = {};
  for (const slot of PLAYER_SKIN_PART_SLOTS) {
    const value = params.get(getPlayerSkinPartQueryKey(slot.id));
    if (value) {
      parts[slot.id] = value;
    }
  }
  return normalizePlayerSkinParts(parts);
}

async function loadPlayerSkinDefinitionInternal(playerSkinId, cacheBust, depth, selectedParts) {
  const normalizedId = normalizePlayerSkinId(playerSkinId) || DEFAULT_PLAYER_SKIN_DEFINITION.id;
  try {
    const module = await import(`../assets/player-skins/${normalizedId}/skin.js?t=${encodeURIComponent(cacheBust)}`);
    return (
      normalizePlayerSkinDefinition(module.playerSkinDefinition || module.default, selectedParts) ||
      normalizePlayerSkinDefinition(DEFAULT_PLAYER_SKIN_DEFINITION, selectedParts)
    );
  } catch {
    if (normalizedId !== DEFAULT_PLAYER_SKIN_DEFINITION.id && depth < 1) {
      return loadPlayerSkinDefinitionInternal(DEFAULT_PLAYER_SKIN_DEFINITION.id, cacheBust, depth + 1, selectedParts);
    }
    return normalizePlayerSkinDefinition(DEFAULT_PLAYER_SKIN_DEFINITION, selectedParts);
  }
}

function normalizePlayerSkinDefinition(definition, selectedParts) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return null;
  }
  if (!normalizePlayerSkinId(definition.id)) {
    return null;
  }
  const partOverride = normalizePlayerSkinParts(selectedParts);
  const baseSkinParts = normalizePlayerSkinParts(definition.parts) || DEFAULT_PLAYER_SKIN_PARTS;
  const skinParts = partOverride ? { ...baseSkinParts, ...partOverride } : baseSkinParts;
  const composed = composePlayerSkinParts(skinParts);
  const useExplicitSkinColors = !partOverride;
  return {
    id: definition.id,
    name: typeof definition.name === "string" && definition.name ? definition.name : definition.id,
    skeleton: typeof definition.skeleton === "string" ? definition.skeleton : DEFAULT_PLAYER_SKIN_DEFINITION.skeleton,
    bodyClass: typeof definition.bodyClass === "string" ? definition.bodyClass : DEFAULT_PLAYER_SKIN_DEFINITION.bodyClass,
    compatibleBodyFamilies: normalizeStringList(definition.compatibleBodyFamilies, DEFAULT_COMPATIBLE_BODY_FAMILIES),
    portableTraits: normalizeStringList(definition.portableTraits, DEFAULT_PORTABLE_TRAITS),
    parts: skinParts,
    palette: {
      ...DEFAULT_PLAYER_SKIN_DEFINITION.palette,
      ...composed.palette,
      ...(useExplicitSkinColors ? definition.palette || {} : {}),
    },
    flags: {
      ...EMPTY_PLAYER_SKIN_FLAGS,
      ...composed.flags,
      ...(useExplicitSkinColors ? definition.flags || {} : {}),
    },
  };
}

function normalizeStringList(values, fallback) {
  if (!Array.isArray(values)) {
    return fallback.slice();
  }
  const normalized = values.filter((value) => typeof value === "string" && value.length > 0);
  return normalized.length > 0 ? Array.from(new Set(normalized)) : fallback.slice();
}

function composePlayerSkinParts(parts) {
  const palette = {};
  const flags = {};
  for (const slot of PLAYER_SKIN_PART_SLOTS) {
    const part = PLAYER_SKIN_PARTS[slot.id]?.[parts[slot.id]];
    if (!part) {
      continue;
    }
    Object.assign(palette, part.palette || {});
    Object.assign(flags, part.flags || {});
  }
  return { palette, flags };
}

function getPlayerSkinPartQueryKey(slotId) {
  return `skinPart${slotId.slice(0, 1).toUpperCase()}${slotId.slice(1)}`;
}
