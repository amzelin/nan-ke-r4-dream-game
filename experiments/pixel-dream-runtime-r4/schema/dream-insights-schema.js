export const DREAM_INSIGHTS_SCHEMA_VERSION = "dream-insights-v1";

const MAX_INSIGHT_ITEMS = 8;
const MAX_INSIGHT_TEXT_LENGTH = 90;

export function validateDreamInsights(insights, spec = null) {
  const errors = [];
  const warnings = [];

  if (insights == null) {
    return { errors, warnings };
  }
  if (typeof insights !== "object" || Array.isArray(insights)) {
    errors.push("dreamInsights must be an object");
    return { errors, warnings };
  }
  if (insights.schemaVersion !== DREAM_INSIGHTS_SCHEMA_VERSION) {
    errors.push(`dreamInsights.schemaVersion must be ${DREAM_INSIGHTS_SCHEMA_VERSION}`);
  }
  if (!Array.isArray(insights.items)) {
    errors.push("dreamInsights.items must be an array");
    return { errors, warnings };
  }
  if (insights.items.length > MAX_INSIGHT_ITEMS) {
    errors.push(`dreamInsights.items must contain at most ${MAX_INSIGHT_ITEMS} items`);
  }

  const ids = new Set();
  for (const [index, item] of insights.items.entries()) {
    validateInsightItem(item, index, ids, errors, warnings, spec);
  }

  return { errors, warnings };
}

export function normalizeDreamInsights(insights) {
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

function validateInsightItem(item, index, ids, errors, warnings, spec) {
  const label = `dreamInsights.items[${index}]`;
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    errors.push(`${label} must be an object`);
    return;
  }

  const id = normalizeString(item.id);
  if (!id) {
    errors.push(`${label}.id is required`);
  } else if (ids.has(id)) {
    errors.push(`duplicate dream insight id: ${id}`);
  } else {
    ids.add(id);
  }

  const text = normalizeString(item.text);
  if (!text) {
    errors.push(`${label}.text is required`);
  } else if (text.length > MAX_INSIGHT_TEXT_LENGTH) {
    errors.push(`${label}.text must be ${MAX_INSIGHT_TEXT_LENGTH} characters or fewer`);
  } else if (text.length > 55) {
    warnings.push(`${label}.text is long; floating insight text should stay concise`);
  }

  const anchorEntityId = normalizeString(item.anchorEntityId);
  if (!anchorEntityId) {
    errors.push(`${label}.anchorEntityId is required`);
  }

  const beatId = normalizeString(item.beatId || item.timelineId);
  if (!beatId) {
    errors.push(`${label}.beatId or timelineId is required`);
  }

  if (item.sceneId != null && !normalizeString(item.sceneId)) {
    errors.push(`${label}.sceneId must be a non-empty string when provided`);
  }
  if (item.duration != null && !isPositiveNumber(item.duration)) {
    errors.push(`${label}.duration must be a positive number when provided`);
  }
  if (item.durationSeconds != null && !isPositiveNumber(item.durationSeconds)) {
    errors.push(`${label}.durationSeconds must be a positive number when provided`);
  }

  if (spec && typeof spec === "object") {
    validateInsightReferences({ item, label, spec, warnings });
  }
}

function validateInsightReferences({ item, label, spec, warnings }) {
  const sceneId = normalizeString(item.sceneId);
  const anchorEntityId = normalizeString(item.anchorEntityId);
  const beatId = normalizeString(item.beatId || item.timelineId);
  const scenes = Array.isArray(spec.scenes) ? spec.scenes : [];
  const scene = sceneId ? scenes.find((candidate) => candidate.id === sceneId) : null;

  if (sceneId && !scene) {
    warnings.push(`${label}.sceneId points to missing scene: ${sceneId}`);
  }
  if (anchorEntityId && !findEntity(scenes, anchorEntityId, scene)) {
    warnings.push(`${label}.anchorEntityId points to missing entity: ${anchorEntityId}`);
  }
  if (beatId && !findTimeline(scenes, beatId, scene)) {
    warnings.push(`${label}.beatId points to missing timeline/beat: ${beatId}`);
  }
}

function findEntity(scenes, entityId, scene = null) {
  const searchScenes = scene ? [scene] : scenes;
  return searchScenes.some((candidate) =>
    (candidate.entities || []).some((entity) => entity.id === entityId),
  );
}

function findTimeline(scenes, timelineId, scene = null) {
  const searchScenes = scene ? [scene] : scenes;
  return searchScenes.some((candidate) =>
    (candidate.timelines || []).some((timeline) => timeline.id === timelineId),
  );
}

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeDuration(value) {
  return isPositiveNumber(value) ? Math.min(Number(value), 8) : 3.2;
}

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

