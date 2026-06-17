import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "..", "..");
const defaultProviderPath = "https://www.right.codes/codex-pro/v1";

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

if (!args.manifest) {
  printUsage();
  throw new Error("Missing required --manifest PATH");
}

const manifestPath = path.resolve(process.cwd(), args.manifest);
const manifestDir = path.dirname(manifestPath);
const manifest = readJson(manifestPath);
const config = normalizeManifest(manifest, manifestPath);

if (args.mount === true) {
  config.mount = true;
}
if (args["no-mount"] === true) {
  config.mount = false;
}
if (args["skip-tests"] === true) {
  config.runTests = false;
}
if (args.concurrency) {
  config.concurrency = positiveInteger(args.concurrency, "concurrency");
}

validateManifest(config);

if (args["dry-run"] === true) {
  printDryRun(config);
  process.exit(0);
}

const runStartedAt = new Date();
const inputSnapshotDir = path.join(repoRoot, ".tmp", "r4-flow-runner", config.runId, "inputs");
const logDir = path.join(labRoot, "generated", "_run-logs");
fs.mkdirSync(inputSnapshotDir, { recursive: true });
fs.mkdirSync(logDir, { recursive: true });

const records = await runWithConcurrency(config.samples, config.concurrency, (sample) => runSample(sample));
const mountResult = config.mount ? mountSuccessfulSamples(config, records) : { mounted: false, count: 0, reason: "mount disabled" };
const testResults = config.runTests ? await runValidationTests() : [];
const runEndedAt = new Date();
const log = {
  schemaVersion: "r4-flow-runner-log-v1",
  runnerName: "R4 Flow Runner",
  boundary: "Test orchestration only. Calls existing R4 scripts; does not modify runtime, renderer, compiler, prompts, or generated game content.",
  runId: config.runId,
  group: config.group,
  generatedAt: runEndedAt.toISOString(),
  manifestPath: path.relative(repoRoot, manifestPath).replaceAll("\\", "/"),
  providerPath: config.providerPath,
  provider: config.provider,
  apiMode: config.apiMode,
  model: config.model,
  briefMode: config.briefMode,
  targetDensity: config.targetDensity,
  includeInsights: config.includeInsights,
  parallel: config.concurrency > 1,
  concurrency: config.concurrency,
  runStartedAt: runStartedAt.toISOString(),
  runEndedAt: runEndedAt.toISOString(),
  runWallMs: runEndedAt.getTime() - runStartedAt.getTime(),
  mount: mountResult,
  tests: testResults,
  samples: records,
};
writeRunLog(config, log);

console.log(JSON.stringify({
  runnerName: "R4 Flow Runner",
  runId: config.runId,
  runWallMs: log.runWallMs,
  mounted: mountResult,
  tests: testResults.map((test) => ({ name: test.name, code: test.code, wallMs: test.wallMs })),
  samples: records.map((record) => ({
    id: record.id,
    status: record.status,
    gameSlug: record.gameSlug,
    rawCharCount: record.rawCharCount,
    normalizedCharCount: record.normalizedCharCount,
    scenes: record.stageMeta?.summary?.sceneCount ?? null,
    repairUsed: record.stageMeta?.game?.repairUsed ?? null,
    error: record.error || null,
  })),
}, null, 2));

const hasFailure = records.some((record) => record.status !== "ok") || testResults.some((test) => test.code !== 0);
if (hasFailure) {
  process.exitCode = 1;
}

async function runSample(sample) {
  const startedAt = new Date();
  const rawDream = readSampleDream(sample);
  const inputFile = path.join(inputSnapshotDir, `${sample.id}.txt`);
  fs.writeFileSync(inputFile, rawDream.trim() + "\n", "utf8");

  const record = {
    id: sample.id,
    briefSlug: sample.briefSlug,
    gameSlug: sample.gameSlug,
    label: sample.label || sample.id,
    inputFile: path.relative(repoRoot, inputFile).replaceAll("\\", "/"),
    rawCharCount: countChars(rawDream),
    rawAsciiQuestionMarks: countAsciiQuestionMarks(rawDream),
    rawReplacementChars: countReplacementChars(rawDream),
    startedAt: startedAt.toISOString(),
    status: "running",
    stages: {},
  };

  const encodingFailure = getEncodingFailure(record, config.maxAsciiQuestionMarks);
  if (encodingFailure) {
    return failRecord(record, encodingFailure);
  }

  const briefResult = await runNode([
    "experiments/pixel-dream-runtime-r4/scripts/normalize-dream-brief.mjs",
    "--api-mode",
    config.apiMode,
    "--model",
    config.model,
    "--mode",
    config.briefMode,
    "--target-density",
    config.targetDensity,
    "--slug",
    sample.briefSlug,
    "--dream",
    rawDream,
  ]);
  record.stages.briefCommand = briefResult;
  if (briefResult.code !== 0) {
    return failRecord(record, `brief failed with exit ${briefResult.code}`);
  }

  const normalizedDream = readText(path.join(labRoot, "briefs", sample.briefSlug, "normalized-dream.txt")).trim();
  record.normalizedCharCount = countChars(normalizedDream);

  const gameArgs = [
    "experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs",
    "--provider",
    config.provider,
    "--api-mode",
    config.apiMode,
    "--model",
    config.model,
    "--max-tokens",
    String(config.maxTokens),
    "--timeout-ms",
    String(config.timeoutMs),
    "--repair",
    config.repair,
    "--slug",
    sample.gameSlug,
    "--dream",
    normalizedDream,
  ];
  const gameResult = await runNode(gameArgs);
  record.stages.gameCommand = gameResult;
  if (gameResult.code !== 0) {
    return failRecord(record, `game failed with exit ${gameResult.code}`);
  }

  const summaryResult = await runNode([
    "experiments/pixel-dream-runtime-r4/scripts/build-r4-game-summary.mjs",
    sample.gameSlug,
  ]);
  record.stages.summaryCommand = summaryResult;
  if (summaryResult.code !== 0) {
    return failRecord(record, `summary failed with exit ${summaryResult.code}`);
  }

  if (config.includeInsights) {
    const insightsResult = await runNode([
      "experiments/pixel-dream-runtime-r4/scripts/generate-r4-insights.mjs",
      sample.gameSlug,
      "--provider",
      config.provider,
      "--api-mode",
      config.apiMode,
      "--model",
      config.model,
      "--brief",
      path.join(labRoot, "briefs", sample.briefSlug, "brief.json"),
    ]);
    record.stages.insightsCommand = insightsResult;
    if (insightsResult.code !== 0) {
      return failRecord(record, `insights failed with exit ${insightsResult.code}`);
    }
  }

  record.status = "ok";
  record.endedAt = new Date().toISOString();
  record.totalWallMs = Date.parse(record.endedAt) - startedAt.getTime();
  record.stageMeta = stageMeta(sample);
  return record;
}

function failRecord(record, error) {
  record.status = "failed";
  record.error = error;
  record.endedAt = new Date().toISOString();
  record.totalWallMs = Date.parse(record.endedAt) - Date.parse(record.startedAt);
  return record;
}

function runNode(childArgs) {
  const commandStartedAt = Date.now();
  return new Promise((resolve) => {
    const child = spawn(process.execPath, childArgs, {
      cwd: repoRoot,
      env: buildChildEnv(),
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("close", (code) => {
      resolve({
        code,
        command: formatCommand(childArgs),
        startedAt: new Date(commandStartedAt).toISOString(),
        endedAt: new Date().toISOString(),
        wallMs: Date.now() - commandStartedAt,
        stdoutTail: stdout.slice(-4000),
        stderrTail: stderr.slice(-4000),
      });
    });
  });
}

function formatCommand(childArgs) {
  return ["node", ...redactCommandArgs(childArgs)].join(" ");
}

function redactCommandArgs(childArgs) {
  const redacted = [];
  for (let index = 0; index < childArgs.length; index += 1) {
    const item = childArgs[index];
    redacted.push(item);
    if (item === "--dream") {
      redacted.push("[redacted-dream-text]");
      index += 1;
    } else if (item === "--brief") {
      const briefPath = childArgs[index + 1] || "";
      redacted.push(path.relative(repoRoot, briefPath).replaceAll("\\", "/"));
      index += 1;
    }
  }
  return redacted;
}

function buildChildEnv() {
  return {
    ...process.env,
    TEXT_BASE_URL: config.providerPath,
    TEXT_MODEL: config.model,
    DREAM_BRIEF_MODEL: config.model,
    DREAM_INSIGHTS_MODEL: config.insightsModel || config.model,
    DREAM_GAME_R4_BUNDLE_MAX_TOKENS: String(config.maxTokens),
    DREAM_GAME_R4_TIMEOUT_MS: String(config.timeoutMs),
  };
}

async function runValidationTests() {
  const tests = [
    { name: "smoke", args: ["experiments/pixel-dream-runtime-r4/tests/smoke.mjs"] },
    { name: "system-contract", args: ["experiments/pixel-dream-runtime-r4/tests/system-contract.mjs"] },
    { name: "git-diff-check", args: ["-e", "const { spawnSync } = require('node:child_process'); const r = spawnSync('git', ['diff', '--check'], { cwd: process.cwd(), stdio: 'inherit', shell: false }); process.exit(r.status || 0);"] },
  ];
  const results = [];
  for (const test of tests) {
    const result = await runNode(test.args);
    results.push({ name: test.name, ...result });
  }
  return results;
}

function stageMeta(sample) {
  const briefDir = path.join(labRoot, "briefs", sample.briefSlug);
  const gameDir = path.join(labRoot, "generated", sample.gameSlug);
  const brief = readJsonIfExists(path.join(briefDir, "brief.json"));
  const briefMeta = readJsonIfExists(path.join(briefDir, "response.meta.json"));
  const gameMeta = readJsonIfExists(path.join(gameDir, "response.initial.meta.json"));
  const summary = readJsonIfExists(path.join(gameDir, "game-summary.json"));
  const insights = readJsonIfExists(path.join(gameDir, "dream-insights.json"));
  const insightsMeta = readJsonIfExists(path.join(gameDir, "dream-insights.response.meta.json"));
  const insightValidation = readJsonIfExists(path.join(gameDir, "dream-insights-validation.json"));
  const validation = normalizeValidationSummary(sample.gameSlug);
  return {
    brief: {
      endpoint: briefMeta?.endpoint ?? null,
      model: briefMeta?.model ?? null,
      provider: briefMeta?.provider ?? null,
      transport: briefMeta?.transport ?? briefMeta?.apiMode ?? null,
      durationMs: briefMeta?.durationMs ?? null,
      usage: briefMeta?.diagnostics?.usage ?? briefMeta?.usage ?? null,
      rawCharCount: brief?.rawCharCount ?? null,
      normalizedCharCount: brief?.normalizedCharCount ?? null,
      sourceComplexity: brief?.sourceComplexity ?? null,
      densityLevel: brief?.densityLevel ?? null,
      sceneCountHint: brief?.sceneCountHint ?? null,
      mode: brief?.mode ?? null,
    },
    game: {
      endpoint: gameMeta?.endpoint ?? null,
      model: gameMeta?.model ?? null,
      provider: gameMeta?.provider ?? null,
      apiMode: gameMeta?.apiMode ?? null,
      durationMs: gameMeta?.durationMs ?? null,
      usage: gameMeta?.diagnostics?.usage ?? gameMeta?.usage ?? null,
      outputTextBytes: gameMeta?.outputTextBytes ?? null,
      completedEventReceived: gameMeta?.diagnostics?.completedEventReceived ?? null,
      repairUsed: fs.existsSync(path.join(gameDir, "response.repair.txt")),
      ...validation,
    },
    summary: {
      sceneCount: Array.isArray(summary?.scenes) ? summary.scenes.length : summary?.sceneCount ?? null,
    },
    insights: {
      endpoint: insightsMeta?.endpoint ?? null,
      model: insightsMeta?.model ?? null,
      provider: insightsMeta?.provider ?? null,
      apiMode: insightsMeta?.apiMode ?? null,
      durationMs: insightsMeta?.durationMs ?? null,
      usage: insightsMeta?.diagnostics?.usage ?? insightsMeta?.usage ?? null,
      itemCount: Array.isArray(insights?.items) ? insights.items.length : Array.isArray(insights) ? insights.length : null,
      errors: insightValidation?.errors?.length ?? null,
      warnings: insightValidation?.warnings?.length ?? null,
    },
  };
}

function normalizeValidationSummary(gameSlug) {
  const dir = path.join(labRoot, "generated", gameSlug);
  const ds = readJsonIfExists(path.join(dir, "dream-script-validation.json"));
  const spec = readJsonIfExists(path.join(dir, "validation.json"));
  const ext = readJsonIfExists(path.join(dir, "extension-validation.json"));
  const blockers = readJsonIfExists(path.join(dir, "authoring-blockers.json"));
  return {
    dreamScriptErrors: ds?.errors?.length ?? null,
    dreamScriptWarnings: ds?.warnings?.length ?? null,
    specErrors: spec?.errors?.length ?? null,
    specWarnings: spec?.warnings?.length ?? null,
    extensionErrors: ext?.errors?.length ?? null,
    extensionWarnings: ext?.warnings?.length ?? null,
    authoringBlockers: Array.isArray(blockers) ? blockers.length : blockers?.blockers?.length ?? null,
  };
}

function mountSuccessfulSamples(flowConfig, records) {
  const okRecords = records.filter((record) => record.status === "ok");
  if (okRecords.length === 0) {
    return { mounted: false, count: 0, reason: "no successful samples" };
  }
  const activeFile = path.join(labRoot, "generated", "active-drafts.json");
  const active = readJsonIfExists(activeFile) || [];
  const group = {
    group: flowConfig.group,
    description: flowConfig.description || `Generated by R4 Flow Runner. Timing record: generated/_run-logs/${flowConfig.runId}.json.`,
    items: okRecords.map((record) => ({
      key: record.gameSlug,
      label: record.label || `${record.id} / ${flowConfig.runId}`,
    })),
  };
  const filtered = active.filter((item) => item.group !== group.group);
  fs.writeFileSync(activeFile, JSON.stringify([group, ...filtered], null, 2) + "\n", "utf8");
  return { mounted: true, count: okRecords.length, group: group.group };
}

function writeRunLog(flowConfig, log) {
  fs.writeFileSync(path.join(logDir, `${flowConfig.runId}.json`), JSON.stringify(log, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(logDir, `${flowConfig.runId}.md`), buildMarkdownLog(log), "utf8");
}

function buildMarkdownLog(log) {
  const lines = [
    `# ${log.runId}`,
    "",
    "Runner: `R4 Flow Runner`",
    "",
    `Provider path: \`${log.providerPath}\``,
    "",
    `Model: \`${log.model}\` via \`${log.apiMode}\``,
    "",
    `Parallel: ${log.parallel}; concurrency: ${log.concurrency}`,
    "",
    `Run wall time: ${formatMs(log.runWallMs)}`,
    "",
    "Boundary: test orchestration only. Existing R4 scripts remain runnable without this runner.",
    "",
    "| Sample | Raw chars | Normalized chars | Hint | Scenes | Brief | Game | Summary | Insights | Total | Status | Repair | Validation | Insight items |",
    "| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |",
  ];
  for (const sample of log.samples) {
    const meta = sample.stageMeta || {};
    lines.push(`| \`${sample.gameSlug}\` | ${sample.rawCharCount ?? ""} | ${sample.normalizedCharCount ?? meta.brief?.normalizedCharCount ?? ""} | ${meta.brief?.sceneCountHint ?? ""} | ${meta.summary?.sceneCount ?? ""} | ${formatMs(sample.stages.briefCommand?.wallMs)} | ${formatMs(sample.stages.gameCommand?.wallMs)} | ${formatMs(sample.stages.summaryCommand?.wallMs)} | ${formatMs(sample.stages.insightsCommand?.wallMs)} | ${formatMs(sample.totalWallMs)} | ${sample.status} | ${meta.game?.repairUsed ? "yes" : "no"} | ${validationText(meta)} | ${meta.insights?.itemCount ?? ""} |`);
  }
  const failed = log.samples.filter((sample) => sample.status !== "ok");
  if (failed.length > 0) {
    lines.push("", "## Failed Samples", "");
    for (const sample of failed) {
      lines.push(`- ${sample.id}: ${sample.error || "unknown error"}`);
    }
  }
  if (log.tests.length > 0) {
    lines.push("", "## Tests", "");
    for (const test of log.tests) {
      lines.push(`- ${test.name}: exit ${test.code}, ${formatMs(test.wallMs)}`);
    }
  }
  return lines.join("\n") + "\n";
}

function validationText(meta) {
  const game = meta?.game || {};
  return `DS ${game.dreamScriptErrors}e/${game.dreamScriptWarnings}w, spec ${game.specErrors}e/${game.specWarnings}w, ext ${game.extensionErrors}e/${game.extensionWarnings}w, blockers ${game.authoringBlockers}`;
}

async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function loop() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, loop));
  return results;
}

function normalizeManifest(rawManifest, sourcePath) {
  const runId = stringValue(rawManifest.runId, "runId");
  return {
    runId,
    group: rawManifest.group || `R4 Flow Runner ${runId}`,
    description: rawManifest.description || "",
    provider: rawManifest.provider || "auto",
    providerPath: rawManifest.providerPath || process.env.R4_FLOW_TEXT_BASE_URL || defaultProviderPath,
    apiMode: rawManifest.apiMode || "responses",
    model: rawManifest.model || process.env.TEXT_MODEL || "gpt-5.5",
    insightsModel: rawManifest.insightsModel || "",
    briefMode: rawManifest.briefMode || "expanded",
    targetDensity: rawManifest.targetDensity || "rich",
    maxTokens: positiveInteger(rawManifest.maxTokens || 22000, "maxTokens"),
    timeoutMs: positiveInteger(rawManifest.timeoutMs || 700000, "timeoutMs"),
    repair: rawManifest.repair || "critical",
    concurrency: positiveInteger(rawManifest.concurrency || 1, "concurrency"),
    mount: rawManifest.mount === true,
    runTests: rawManifest.runTests !== false,
    includeInsights: rawManifest.includeInsights !== false,
    overwrite: rawManifest.overwrite === true,
    maxAsciiQuestionMarks: Number.isFinite(Number(rawManifest.maxAsciiQuestionMarks)) ? Number(rawManifest.maxAsciiQuestionMarks) : 0,
    manifestPath: sourcePath,
    manifestDir,
    samples: Array.isArray(rawManifest.samples) ? rawManifest.samples.map((sample, index) => normalizeSample(sample, index)) : [],
  };
}

function normalizeSample(sample, index) {
  const id = sample.id || `sample-${index + 1}`;
  return {
    id,
    label: sample.label || id,
    briefSlug: sample.briefSlug || `brief-${id}`,
    gameSlug: sample.gameSlug || `r4-${id}`,
    rawDream: sample.rawDream || "",
    rawDreamFile: sample.rawDreamFile || "",
  };
}

function validateManifest(flowConfig) {
  assertSafeSlug(flowConfig.runId, "runId");
  if (!Array.isArray(flowConfig.samples) || flowConfig.samples.length === 0) {
    throw new Error("Manifest must include samples[]");
  }
  const seen = new Set();
  for (const sample of flowConfig.samples) {
    assertSafeSlug(sample.id, `sample.id ${sample.id}`);
    assertSafeSlug(sample.briefSlug, `briefSlug ${sample.briefSlug}`);
    assertSafeSlug(sample.gameSlug, `gameSlug ${sample.gameSlug}`);
    for (const key of [sample.briefSlug, sample.gameSlug]) {
      if (seen.has(key)) {
        throw new Error(`Duplicate slug in manifest: ${key}`);
      }
      seen.add(key);
    }
    if (!sample.rawDream && !sample.rawDreamFile) {
      throw new Error(`Sample ${sample.id} must include rawDream or rawDreamFile`);
    }
    if (sample.rawDreamFile) {
      const inputFile = path.resolve(manifestDir, sample.rawDreamFile);
      if (!fs.existsSync(inputFile)) {
        throw new Error(`Sample ${sample.id} rawDreamFile does not exist: ${inputFile}`);
      }
    }
    const inputSummary = summarizeSampleInput(sample, flowConfig.maxAsciiQuestionMarks);
    if (inputSummary.encodingFailure) {
      throw new Error(`Sample ${sample.id} ${inputSummary.encodingFailure}`);
    }
    if (!flowConfig.overwrite) {
      const briefDir = path.join(labRoot, "briefs", sample.briefSlug);
      const generatedDir = path.join(labRoot, "generated", sample.gameSlug);
      if (fs.existsSync(briefDir) || fs.existsSync(generatedDir)) {
        throw new Error(`Refusing to overwrite existing output for ${sample.id}. Use new slugs or set manifest.overwrite=true.`);
      }
    }
  }
}

function readSampleDream(sample) {
  if (sample.rawDream) {
    return String(sample.rawDream).trim();
  }
  const file = path.resolve(manifestDir, sample.rawDreamFile);
  return fs.readFileSync(file, "utf8").trim();
}

function getEncodingFailure(record, maxAsciiQuestionMarks) {
  if (record.rawReplacementChars > 0) {
    return "UTF-8 guard failed: replacement character found";
  }
  if (record.rawAsciiQuestionMarks > maxAsciiQuestionMarks) {
    return `UTF-8 guard failed: ascii question marks ${record.rawAsciiQuestionMarks} exceeds ${maxAsciiQuestionMarks}`;
  }
  return "";
}

function summarizeSampleInput(sample, maxAsciiQuestionMarks) {
  const rawDream = readSampleDream(sample);
  const rawAsciiQuestionMarks = countAsciiQuestionMarks(rawDream);
  const rawReplacementChars = countReplacementChars(rawDream);
  const encodingFailure = getEncodingFailure(
    { rawAsciiQuestionMarks, rawReplacementChars },
    maxAsciiQuestionMarks,
  );
  return {
    rawCharCount: countChars(rawDream),
    rawAsciiQuestionMarks,
    rawReplacementChars,
    encodingFailure: encodingFailure || null,
  };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function readJsonIfExists(file) {
  try {
    return readJson(file);
  } catch {
    return null;
  }
}

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

function countChars(value) {
  return Array.from(String(value || "").trim()).length;
}

function countAsciiQuestionMarks(value) {
  return (String(value || "").match(/\?/g) || []).length;
}

function countReplacementChars(value) {
  return (String(value || "").match(/\uFFFD/g) || []).length;
}

function formatMs(ms) {
  if (!Number.isFinite(ms)) {
    return "";
  }
  return `${(ms / 1000).toFixed(1)}s`;
}

function stringValue(value, label) {
  const text = String(value || "").trim();
  if (!text) {
    throw new Error(`Missing required manifest.${label}`);
  }
  return text;
}

function positiveInteger(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    throw new Error(`${label} must be a positive integer`);
  }
  return number;
}

function assertSafeSlug(value, label) {
  if (!/^[a-z0-9][a-z0-9-_]*$/u.test(value)) {
    throw new Error(`${label} must be a safe lowercase slug: ${value}`);
  }
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }
    const key = item.slice(2);
    if (["dry-run", "help", "mount", "no-mount", "skip-tests"].includes(key)) {
      parsed[key] = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printDryRun(flowConfig) {
  console.log(JSON.stringify({
    runnerName: "R4 Flow Runner",
    mode: "dry-run",
    runId: flowConfig.runId,
    providerPath: flowConfig.providerPath,
    model: flowConfig.model,
    apiMode: flowConfig.apiMode,
    concurrency: flowConfig.concurrency,
    mount: flowConfig.mount,
    runTests: flowConfig.runTests,
    samples: flowConfig.samples.map((sample) => ({
      id: sample.id,
      briefSlug: sample.briefSlug,
      gameSlug: sample.gameSlug,
      rawDreamSource: sample.rawDreamFile ? path.resolve(manifestDir, sample.rawDreamFile) : "manifest.rawDream",
      ...summarizeSampleInput(sample, flowConfig.maxAsciiQuestionMarks),
    })),
  }, null, 2));
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/run-r4-flow.mjs --manifest path/to/flow.json");
  console.log("");
  console.log("Options:");
  console.log("  --manifest PATH   Required batch manifest");
  console.log("  --dry-run         Validate and print resolved flow without calling LLMs");
  console.log("  --mount           Override manifest.mount=true");
  console.log("  --no-mount        Override manifest.mount=false");
  console.log("  --skip-tests      Do not run smoke/system-contract/git diff check after generation");
  console.log("  --concurrency N   Override manifest concurrency");
}
