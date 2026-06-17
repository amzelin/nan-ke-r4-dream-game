import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  const slug = process.argv[2];
  if (!slug || !isSafeSlug(slug)) {
    throw new Error("Usage: node experiments/pixel-dream-runtime-r4/scripts/build-r4-game-summary.mjs <generated-slug> [--stdout]");
  }

  const generatedDir = path.join(root, "generated", slug);
  const spec = await loadGeneratedSpec(generatedDir);
  const dreamScript = await readOptionalJson(path.join(generatedDir, "dream-script.json"));
  const dreamText = await readOptionalText(path.join(generatedDir, "dream.txt"));
  const summary = buildR4GameSummary({ slug, spec, dreamScript, dreamText });

  const output = JSON.stringify(summary, null, 2);
  if (process.argv.includes("--stdout")) {
    process.stdout.write(`${output}\n`);
    return;
  }
  await fs.writeFile(path.join(generatedDir, "game-summary.json"), `${output}\n`, "utf8");
  console.log(`Wrote generated/${slug}/game-summary.json`);
}

export function buildR4GameSummary({ slug, spec, dreamScript = null, dreamText = "" }) {
  const scenes = Array.isArray(spec.scenes) ? spec.scenes : [];
  return {
    schemaVersion: "r4-game-summary-v1",
    slug,
    title: spec.title || slug,
    dreamText,
    preservedCore: Array.isArray(dreamScript?.preservedCore) ? dreamScript.preservedCore : [],
    scenes: scenes.map((scene) => summarizeScene(scene)),
  };
}

function summarizeScene(scene) {
  const entities = Array.isArray(scene.entities) ? scene.entities : [];
  const timelines = Array.isArray(scene.timelines) ? scene.timelines : [];
  return {
    id: scene.id,
    entities: entities.map((entity) => summarizeEntity(entity)),
    beats: timelines.map((timeline) => summarizeTimeline(timeline, entities)),
  };
}

function summarizeEntity(entity) {
  const triggers = getEntityTriggers(entity);
  return {
    id: entity.id,
    label: labelFromEntity(entity),
    kind: entity.kind || "",
    layer: entity.layer || "",
    visualType: entity.visual?.type || "",
    role: roleFromEntity(entity, triggers),
    triggers: triggers.map((trigger) => ({
      action: trigger.action || "",
      timelineId: trigger.timelineId || "",
      requiresTimelineDone: trigger.requiresTimelineDone || "",
      requiresFlag: trigger.requiresFlag || "",
    })),
  };
}

function summarizeTimeline(timeline, entities) {
  return {
    id: timeline.id,
    duration: timeline.duration || 0,
    triggerEntityIds: findTimelineTriggers(entities, timeline.id),
    startMessage: timeline.startMessage || "",
    doneMessage: timeline.doneMessage || "",
    visibleResults: summarizeVisibleResults(timeline),
    events: (timeline.events || []).map((event) => ({
      type: event.type || "",
      entityId: event.entityId || "",
      sceneId: event.sceneId || "",
      flag: event.flag || "",
      at: typeof event.at === "number" ? event.at : 0,
    })),
  };
}

function summarizeVisibleResults(timeline) {
  const results = [];
  for (const track of timeline.tracks || []) {
    if (track.to) {
      results.push(`${track.entityId} moves/resizes`);
    }
    if (track.visualTo) {
      results.push(`${track.entityId} changes visual state`);
    }
  }
  for (const event of timeline.events || []) {
    if (event.type === "switchScene") {
      results.push(`switches scene to ${event.sceneId}`);
    }
    if (event.type === "enableBody" || event.type === "disableBody") {
      results.push(`${event.entityId} ${event.type}`);
    }
    if (event.type === "setFlag") {
      results.push(`sets flag ${event.flag}`);
    }
  }
  return results;
}

function findTimelineTriggers(entities, timelineId) {
  return entities
    .filter((entity) => getEntityTriggers(entity).some((trigger) => trigger.timelineId === timelineId))
    .map((entity) => entity.id);
}

function getEntityTriggers(entity) {
  if (Array.isArray(entity.triggers)) {
    return entity.triggers;
  }
  return entity.trigger ? [entity.trigger] : [];
}

function roleFromEntity(entity, triggers) {
  if (entity.kind === "player") {
    return "player";
  }
  if (triggers.length > 0) {
    return "trigger";
  }
  if (entity.body?.type === "solid" || entity.body?.type === "one_way_platform") {
    return "walkable-or-blocking";
  }
  if (entity.layer === "background" || entity.layer === "far") {
    return "setting";
  }
  if (entity.layer === "effect") {
    return "effect";
  }
  return "visible-object";
}

function labelFromEntity(entity) {
  return String(entity.id || "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function loadGeneratedSpec(generatedDir) {
  const specPath = path.join(generatedDir, "spec.js");
  const module = await import(`${pathToFileURL(specPath).href}?t=${Date.now()}`);
  const spec = module.generatedR4Spec || module.default;
  if (!spec) {
    throw new Error(`${specPath} does not export generatedR4Spec`);
  }
  return spec;
}

async function readOptionalJson(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function readOptionalText(filePath) {
  try {
    return (await fs.readFile(filePath, "utf8")).trim();
  } catch {
    return "";
  }
}

function isSafeSlug(value) {
  return /^[a-z0-9][a-z0-9-_]*$/u.test(value);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

