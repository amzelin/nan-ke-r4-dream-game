import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  "package.json",
  "README.md",
  "wrangler.jsonc",
  ".env.example",
  "src/index.js",
  "src/insights.js",
  "src/syntax-check.js",
  "scripts/syntax-check-parity.mjs",
  "scripts/recover-stale-jobs.mjs",
];

for (const file of requiredFiles) {
  statSync(join(root, file));
}

const source = readFileSync(join(root, "src/index.js"), "utf8");
const requiredSnippets = [
  "r4-bundle-engine.mjs",
  "runR4BundleEngine",
  "checkExtensionSyntax",
  "syntaxCheck",
  "R4 runner timed out before Cloudflare consumer limit",
  "R4 runner stale game_running recovered",
  "withRunnerWatchdog",
  "r4-runner-telemetry-v1",
  "recordRunnerTelemetry",
  "onRequestStart",
  "onStreamProgress",
  "dream_jobs",
  "stage: \"insights\"",
  "generateDreamInsights",
  "insights_json",
  "status: \"ready\"",
  "status: \"failed\"",
];

for (const snippet of requiredSnippets) {
  if (!source.includes(snippet)) {
    throw new Error(`Missing runner source snippet: ${snippet}`);
  }
}

if (source.includes("skipped-cloudflare-runner-v1")) {
  throw new Error("Cloudflare runner must write a real syntaxCheck result, not the old skipped marker.");
}

for (const forbidden of ["node:fs", "node:path", "node:child_process", "spawnSync", "eval(", "new Function"]) {
  if (source.includes(forbidden)) {
    throw new Error(`Cloudflare runner must not use Node-only dependency: ${forbidden}`);
  }
}

const insightsSource = readFileSync(join(root, "src/insights.js"), "utf8");
for (const snippet of ["dream-insights-schema.js", "DREAM_INSIGHTS_SCHEMA_VERSION", "validateDreamInsights", "input_text"]) {
  if (!insightsSource.includes(snippet)) {
    throw new Error(`Insights runner source missing snippet: ${snippet}`);
  }
}

for (const forbidden of ["node:fs", "node:path", "node:child_process", "spawnSync", "eval(", "new Function"]) {
  if (insightsSource.includes(forbidden)) {
    throw new Error(`Insights runner must not use Node-only dependency: ${forbidden}`);
  }
}

const wranglerConfig = readFileSync(join(root, "wrangler.jsonc"), "utf8");
for (const snippet of ["\"max_concurrency\": 1", "\"R4_LLM_TIMEOUT_MS\": \"420000\""]) {
  if (!wranglerConfig.includes(snippet)) {
    throw new Error(`Runner Wrangler config missing snippet: ${snippet}`);
  }
}

const syntaxSource = readFileSync(join(root, "src/syntax-check.js"), "utf8");
for (const snippet of ["from \"acorn\"", "sourceType: \"module\"", "ecmaVersion: \"latest\"", "acorn-module-parse-v1"]) {
  if (!syntaxSource.includes(snippet)) {
    throw new Error(`Syntax checker missing snippet: ${snippet}`);
  }
}

for (const forbidden of ["eval(", "new Function"]) {
  if (syntaxSource.includes(forbidden)) {
    throw new Error(`Syntax checker must not use dynamic execution: ${forbidden}`);
  }
}

const recoverySource = readFileSync(join(root, "scripts/recover-stale-jobs.mjs"), "utf8");
for (const snippet of ["--execute", "--stale-minutes", "R4 runner stale game_running recovered"]) {
  if (!recoverySource.includes(snippet)) {
    throw new Error(`Recovery script missing snippet: ${snippet}`);
  }
}

console.log("r4-runner static checks passed");
