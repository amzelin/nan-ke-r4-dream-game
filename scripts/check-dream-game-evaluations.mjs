#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const DREAMS_PATH = "docs/generated/dream-game-evaluations/dreams.json";
const PROMPT_RUNS_PATH = "docs/generated/dream-game-evaluations/prompt-runs.json";
const REGISTRY_PATH = "apps/mobile/src/game/dream-game-registry.ts";
const GENERATED_DIR = "apps/mobile/src/game/generated";
const GENERATED_V3_DIR = "apps/mobile/src/game/generated-v3";

const scoreKeys = ["readability", "dreamCore", "interactionResponse", "motionProcess", "sceneComposition", "visualDetail"];
const classifications = new Set(["excellent", "keep", "candidate", "regression", "broken", "unrated"]);
const visibilityValues = new Set(["visible", "hidden"]);
const promptDecisions = new Set([
  "active-baseline",
  "archive-reference",
  "archive-experimental",
  "reject-regression",
  "needs-more-samples",
  "reference-only",
]);

const errors = [];
const warnings = [];

function fromRoot(relativePath) {
  return path.join(repoRoot, relativePath);
}

function readText(relativePath) {
  return fs.readFileSync(fromRoot(relativePath), "utf8").replace(/^\uFEFF/, "");
}

function readJson(relativePath) {
  return JSON.parse(readText(relativePath));
}

function existsRelative(relativePath) {
  return fs.existsSync(fromRoot(relativePath));
}

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function parseStringArray(source) {
  return Array.from(source.matchAll(/"([^"]+)"/g)).map((match) => match[1]);
}

function extractNamedSet(source, setName) {
  const match = source.match(new RegExp("const\\s+" + setName + "\\s*=\\s*new Set\\(\\[([\\s\\S]*?)\\]\\);"));
  if (!match) {
    addError("Missing registry set: " + setName);
    return [];
  }
  return parseStringArray(match[1]);
}

function extractFirstString(source, fieldName) {
  const match = source.match(new RegExp("\\b" + fieldName + "\\s*:\\s*\"([^\"]+)\""));
  return match ? match[1] : null;
}

function extractExportedSpecIds(relativePath) {
  const source = readText(relativePath);
  const results = new Map();
  const regex = /export const (\w+)[\s\S]*?=\s*\{[\s\S]*?\bid:\s*"([^"]+)"/g;
  let match = regex.exec(source);
  while (match) {
    results.set(match[1], match[2]);
    match = regex.exec(source);
  }
  return results;
}

function addExportedSpecIds(results, relativePath) {
  if (!existsRelative(relativePath)) {
    return;
  }
  for (const [key, value] of extractExportedSpecIds(relativePath)) {
    results.set(key, value);
  }
}

function getDreamParam(previewUrl) {
  if (!previewUrl || typeof previewUrl !== "string") {
    return null;
  }
  const match = previewUrl.match(/[?&]dream=([^&#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function collectGeneratedEntries(relativeRoot, sourceKind) {
  const entries = [];
  const generatedRoot = fromRoot(relativeRoot);
  if (!fs.existsSync(generatedRoot)) {
    return entries;
  }
  for (const dirent of fs.readdirSync(generatedRoot, { withFileTypes: true })) {
    if (!dirent.isDirectory()) {
      continue;
    }

    const slug = dirent.name;
    const manifestPath = path.join(relativeRoot, slug, "manifest.ts");
    const specPath = path.join(relativeRoot, slug, "game-spec.ts");
    if (!existsRelative(manifestPath) || !existsRelative(specPath)) {
      continue;
    }

    const manifestSource = readText(manifestPath);
    const specSource = readText(specPath);
    const id = extractFirstString(specSource, "id");
    const manifestSlug = extractFirstString(manifestSource, "slug") || slug;
    const label = extractFirstString(manifestSource, "label") || manifestSlug;
    const aliasMatch = manifestSource.match(/\baliases\s*:\s*\[([^\]]*)\]/);
    const aliases = uniqueValues([manifestSlug, ...(aliasMatch ? parseStringArray(aliasMatch[1]) : [])]);

    if (!id) {
      addError("Generated game-spec missing id: " + specPath);
      continue;
    }

    entries.push({
      id,
      label,
      aliases,
      source: manifestPath,
      sourceKind,
    });
  }
  return entries;
}

function parseRegistryEntries() {
  const registrySource = readText(REGISTRY_PATH);
  const specIds = new Map();
  addExportedSpecIds(specIds, "apps/mobile/src/game/pixel-dream-v2-spec.ts");
  addExportedSpecIds(specIds, "apps/mobile/src/game/pixel-dream-game-spec.ts");
  addExportedSpecIds(specIds, "apps/mobile/src/game/pixel-dream-v3-walkable-test.tsx");
  addExportedSpecIds(specIds, "apps/mobile/src/game/pixel-dream-v3-occluding-frame-test.tsx");
  addExportedSpecIds(specIds, "apps/mobile/src/game/pixel-dream-v3-motion-effects-test.tsx");

  const entries = [
    ...collectGeneratedEntries(GENERATED_DIR, "generated"),
    ...collectGeneratedEntries(GENERATED_V3_DIR, "generated-v3"),
  ];

  const manualEntryRegex = /id:\s*(\w+)\.id,[\s\S]*?label:\s*"([^"]+)"[\s\S]*?aliases:\s*\[([^\]]*)\]/g;
  let match = manualEntryRegex.exec(registrySource);
  while (match) {
    const variableName = match[1];
    const id = specIds.get(variableName);
    if (id) {
      entries.push({
        id,
        label: match[2],
        aliases: uniqueValues(parseStringArray(match[3])),
        source: REGISTRY_PATH + "#" + variableName,
        sourceKind: "manual",
      });
    }
    match = manualEntryRegex.exec(registrySource);
  }

  return {
    entries,
    visibleIds: extractNamedSet(registrySource, "visiblePixelDreamEntryIds"),
    excellentIds: extractNamedSet(registrySource, "excellentPixelDreamEntryIds"),
  };
}

function validateUnique(items, fieldName, label) {
  const seen = new Set();
  for (const item of items) {
    const value = item[fieldName];
    if (!value) {
      addError(label + " missing " + fieldName);
      continue;
    }
    if (seen.has(value)) {
      addError(label + " has duplicate " + fieldName + ": " + value);
    }
    seen.add(value);
  }
}

function isFullyRated(dream) {
  return Boolean(dream.scores && scoreKeys.every((key) => typeof dream.scores[key] === "number"));
}

function isValidScore(score) {
  return score === null || (typeof score === "number" && Number.isFinite(score) && score >= 1 && score <= 5 && Number.isInteger(score * 2));
}

function computeAverageScores(records) {
  const rated = records.filter(isFullyRated);
  if (!rated.length) {
    return null;
  }

  const average = {};
  for (const key of scoreKeys) {
    average[key] = Number((rated.reduce((sum, record) => sum + record.scores[key], 0) / rated.length).toFixed(2));
  }
  average.overall = Number((scoreKeys.reduce((sum, key) => sum + average[key], 0) / scoreKeys.length).toFixed(2));
  return average;
}

function compareAverageScores(run, expected) {
  if (!expected) {
    return;
  }
  if (!run.averageScores) {
    addError("Prompt run missing averageScores: " + run.runId);
    return;
  }

  for (const key of [...scoreKeys, "overall"]) {
    if (run.averageScores[key] !== expected[key]) {
      addError("Prompt run average mismatch for " + run.runId + "." + key + ": expected " + expected[key] + ", got " + run.averageScores[key]);
    }
  }
}

function main() {
  const dreamsDocument = readJson(DREAMS_PATH);
  const promptRunsDocument = readJson(PROMPT_RUNS_PATH);
  const dreams = dreamsDocument.items;
  const promptRuns = promptRunsDocument.items;

  if (!Array.isArray(dreams)) {
    addError(DREAMS_PATH + " must contain an items array.");
  }
  if (!Array.isArray(promptRuns)) {
    addError(PROMPT_RUNS_PATH + " must contain an items array.");
  }
  if (errors.length) {
    printResultAndExit();
  }

  validateUnique(dreams, "slug", "dreams.json");
  validateUnique(promptRuns, "runId", "prompt-runs.json");

  const dreamsBySlug = new Map(dreams.map((dream) => [dream.slug, dream]));
  const promptRunsById = new Map(promptRuns.map((run) => [run.runId, run]));

  for (const dream of dreams) {
    if (!classifications.has(dream.classification)) {
      addError("Invalid classification for " + dream.slug + ": " + dream.classification);
    }
    if (!visibilityValues.has(dream.visibility)) {
      addError("Invalid visibility for " + dream.slug + ": " + dream.visibility);
    }
    if (dream.promptRunId && !promptRunsById.has(dream.promptRunId)) {
      addError("Missing promptRunId for " + dream.slug + ": " + dream.promptRunId);
    }
    if (!dream.userInput) {
      addWarning("Missing userInput: " + dream.slug);
    }
    if (!dream.generatedFiles || !dream.generatedFiles.appModulePath) {
      addError("Missing generatedFiles.appModulePath: " + dream.slug);
    } else if (!existsRelative(dream.generatedFiles.appModulePath)) {
      addError("Missing appModulePath on disk for " + dream.slug + ": " + dream.generatedFiles.appModulePath);
    }
    if (dream.generatedFiles && dream.generatedFiles.draftPath && !existsRelative(dream.generatedFiles.draftPath)) {
      addError("Missing draftPath on disk for " + dream.slug + ": " + dream.generatedFiles.draftPath);
    }

    if (!dream.scores) {
      addError("Missing scores object: " + dream.slug);
      continue;
    }
    const numericCount = scoreKeys.filter((key) => typeof dream.scores[key] === "number").length;
    const nullCount = scoreKeys.filter((key) => dream.scores[key] === null).length;
    if (numericCount !== 0 && nullCount !== 0) {
      addError("Scores must be either complete or all null: " + dream.slug);
    }
    for (const key of scoreKeys) {
      const score = dream.scores[key];
      if (!isValidScore(score)) {
        addError("Invalid score for " + dream.slug + "." + key + ": " + score);
      }
    }
  }

  for (const run of promptRuns) {
    if (!promptDecisions.has(run.decision)) {
      addError("Invalid prompt run decision for " + run.runId + ": " + run.decision);
    }
    if (!Array.isArray(run.generatedDreamSlugs)) {
      addError("Prompt run missing generatedDreamSlugs: " + run.runId);
      continue;
    }
    for (const slug of run.generatedDreamSlugs) {
      if (!dreamsBySlug.has(slug)) {
        addError("Prompt run references missing dream: " + run.runId + " -> " + slug);
      }
    }
    compareAverageScores(
      run,
      computeAverageScores(run.generatedDreamSlugs.map((slug) => dreamsBySlug.get(slug)).filter(Boolean)),
    );
  }

  validateRegistry(dreams);
  printResultAndExit();
}

function validateRegistry(dreams) {
  const { entries, visibleIds, excellentIds } = parseRegistryEntries();
  const entriesById = new Map();
  for (const entry of entries) {
    if (entriesById.has(entry.id)) {
      addError("Duplicate registry entry id: " + entry.id);
    }
    entriesById.set(entry.id, entry);
  }

  const visibleIdSet = new Set(visibleIds);
  const excellentIdSet = new Set(excellentIds);

  for (const id of visibleIds) {
    if (!entriesById.has(id)) {
      addError("visiblePixelDreamEntryIds references missing registry entry id: " + id);
    }
  }

  for (const id of excellentIds) {
    if (!entriesById.has(id)) {
      addError("excellentPixelDreamEntryIds references missing registry entry id: " + id);
    }
    if (!visibleIdSet.has(id)) {
      addError("excellent registry entry is not visible: " + id);
    }
  }

  const visibleDreams = dreams.filter((dream) => dream.visibility === "visible");
  const visibleDreamsByEntryId = new Map();

  for (const dream of visibleDreams) {
    const param = getDreamParam(dream.previewUrl);
    if (!param) {
      addError("Visible dream previewUrl missing ?dream=: " + dream.slug);
      continue;
    }
    const entry = entries.find((candidate) => candidate.id === param || candidate.aliases.includes(param));
    if (!entry) {
      addError("Visible dream does not resolve to registry entry: " + dream.slug + " via " + param);
      continue;
    }
    if (!visibleIdSet.has(entry.id)) {
      addError("dreams.json marks visible but registry hides it: " + dream.slug + " -> " + entry.id);
    }
    visibleDreamsByEntryId.set(entry.id, dream);
  }

  for (const id of visibleIds) {
    if (entriesById.has(id) && !visibleDreamsByEntryId.has(id)) {
      addError("Registry visible entry missing visible dreams.json record: " + id);
    }
  }

  for (const dream of dreams.filter((item) => item.classification === "excellent")) {
    const param = getDreamParam(dream.previewUrl);
    const entry = entries.find((candidate) => candidate.id === param || candidate.aliases.includes(param));
    if (!entry) {
      addError("Excellent dream does not resolve to registry entry: " + dream.slug);
      continue;
    }
    if (!excellentIdSet.has(entry.id)) {
      addError("dreams.json marks excellent but registry excellent set does not: " + dream.slug + " -> " + entry.id);
    }
  }

  for (const id of excellentIds) {
    const dream = visibleDreamsByEntryId.get(id);
    if (dream && dream.classification !== "excellent") {
      addError("Registry marks excellent but dreams.json classification differs: " + id + " -> " + dream.slug + " is " + dream.classification);
    }
  }
}

function printResultAndExit() {
  if (errors.length) {
    console.error("Dream game evaluation check failed:");
    for (const error of errors) {
      console.error("- " + error);
    }
    if (warnings.length) {
      console.error("\nWarnings:");
      for (const warning of warnings) {
        console.error("- " + warning);
      }
    }
    process.exit(1);
  }

  const dreams = readJson(DREAMS_PATH).items;
  const promptRuns = readJson(PROMPT_RUNS_PATH).items;
  const ratedCount = dreams.filter(isFullyRated).length;
  const visibleCount = dreams.filter((dream) => dream.visibility === "visible").length;
  const excellentCount = dreams.filter((dream) => dream.classification === "excellent").length;

  console.log("Dream game evaluation check passed.");
  console.log(
    JSON.stringify(
      {
        dreams: dreams.length,
        promptRuns: promptRuns.length,
        rated: ratedCount,
        visible: visibleCount,
        excellent: excellentCount,
        warnings: warnings.length,
      },
      null,
      2,
    ),
  );
  if (warnings.length) {
    console.warn("\nWarnings:");
    for (const warning of warnings) {
      console.warn("- " + warning);
    }
  }
}

main();
