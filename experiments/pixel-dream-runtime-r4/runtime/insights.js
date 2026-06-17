import { getEntity } from "./world.js";

const DEFAULT_FLOAT_DURATION = 3.2;

export function initializeDreamInsights(world, insights = null) {
  const items = normalizeRuntimeDreamInsights(insights);
  world.dreamInsightState = {
    items,
    shownIds: new Set(),
    floating: [],
  };
  return { errors: [], warnings: [] };
}

export function updateDreamInsights(world, dt = 0) {
  const state = world.dreamInsightState;
  if (!state) {
    return;
  }

  spawnReadyInsights(world, state);
  for (const item of state.floating) {
    item.age += dt;
    item.y -= 12 * dt;
  }
  state.floating = state.floating.filter((item) => item.age < item.duration);
}

export function getActiveDreamInsightTexts(world) {
  return world.dreamInsightState?.floating || [];
}

export function getDreamInsightItems(world) {
  return world.dreamInsightState?.items || [];
}

function spawnReadyInsights(world, state) {
  for (const item of state.items) {
    if (state.shownIds.has(item.id)) {
      continue;
    }
    if (item.sceneId && item.sceneId !== world.scene?.id) {
      continue;
    }
    if (!world.completedTimelines.has(item.beatId)) {
      continue;
    }
    const anchor = getEntity(world, item.anchorEntityId);
    if (!anchor) {
      continue;
    }
    state.shownIds.add(item.id);
    state.floating.push(createFloatingInsight(item, anchor, world.time));
  }
}

function createFloatingInsight(item, anchor, time) {
  const transform = anchor.transform || { x: 0, y: 0, width: 0, height: 0 };
  return {
    id: item.id,
    text: item.text,
    x: transform.x + transform.width / 2,
    y: Math.max(24, transform.y - 12),
    age: 0,
    duration: item.duration || DEFAULT_FLOAT_DURATION,
    seed: hashSeed(`${item.id}:${time}`),
  };
}

function normalizeRuntimeDreamInsights(insights) {
  if (!insights || !Array.isArray(insights.items)) {
    return [];
  }
  return insights.items
    .filter((item) => item && typeof item === "object")
    .map((item, index) => ({
      id: normalizeString(item.id) || `dream-insight-${index + 1}`,
      sceneId: normalizeString(item.sceneId),
      anchorEntityId: normalizeString(item.anchorEntityId),
      beatId: normalizeString(item.beatId || item.timelineId),
      text: normalizeString(item.text),
      duration: normalizeDuration(item.duration || item.durationSeconds),
    }))
    .filter((item) => item.anchorEntityId && item.beatId && item.text);
}

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeDuration(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.min(value, 8)
    : DEFAULT_FLOAT_DURATION;
}

function hashSeed(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}
