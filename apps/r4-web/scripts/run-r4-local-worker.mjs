import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { generateDreamInsights } from "../../r4-runner/src/insights.js";

const RUNNER_NAME = "local-node-runner-v1";
const scriptDir = fileURLToPath(new URL(".", import.meta.url));
const appRoot = resolve(scriptDir, "..");
const repoRoot = resolve(appRoot, "..", "..");
const generationScriptPath = join(appRoot, "scripts/run-r4-generation-from-dream.mjs");
const generatedRoot = join(repoRoot, "experiments/pixel-dream-runtime-r4/generated");
const tmpGenerationRoot = join(repoRoot, ".tmp/r4-bundle-generation");
const oldStableRepoRoot = "E:\\ai programs\\Nan Ke";
const oldStableGeneratedRoot = join(oldStableRepoRoot, "experiments/pixel-dream-runtime-r4/generated");
const oldStableTmpGenerationRoot = join(oldStableRepoRoot, ".tmp/r4-bundle-generation");
const DEFAULT_CONCURRENCY = 3;
const DEFAULT_INSIGHTS_BACKFILL_HOURS = 6;
const CHILD_OUTPUT_LIMIT = 1024 * 1024 * 16;

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

await main();

async function main() {
  const execute = Boolean(args.execute);
  const once = Boolean(args.once);
  const requestedDreamId = String(args["dream-id"] || "").trim();
  const env = readLocalEnv();
  const concurrency = requestedDreamId
    ? 1
    : parsePositiveInteger(args.concurrency || env.R4_LOCAL_RUNNER_CONCURRENCY, DEFAULT_CONCURRENCY);
  const limit = requestedDreamId
    ? 1
    : parsePositiveInteger(args.limit || env.R4_LOCAL_RUNNER_LIMIT, concurrency);
  const maxIterations = once ? 1 : parsePositiveInteger(args["max-iterations"], 0);
  const pollSeconds = parsePositiveInteger(args["poll-seconds"], 20);
  const skipInsights = Boolean(args["skip-insights"]);
  const backfillInsights = !skipInsights && Boolean(args["backfill-insights"]);
  const insightsBackfillHours = parsePositiveInteger(
    args["insights-backfill-hours"] || env.R4_LOCAL_RUNNER_INSIGHTS_BACKFILL_HOURS,
    DEFAULT_INSIGHTS_BACKFILL_HOURS,
  );
  const keepArtifacts = Boolean(args["keep-artifacts"]);
  const continueOnError = Boolean(args["continue-on-error"]);
  const supabase = getSupabaseConfig(env);
  const llm = getR4LlmConfig(env);

  if (execute && !requestedDreamId && !once) {
    await runContinuousWorker({
      concurrency,
      backfillInsights,
      continueOnError,
      env,
      insightsBackfillHours,
      keepArtifacts,
      limit,
      llm,
      maxIterations,
      pollSeconds,
      skipInsights,
      supabase,
    });
    return;
  }

  let iteration = 0;
  const allResults = [];
  while (true) {
    iteration += 1;
    const startedAt = Date.now();
    const dreams = requestedDreamId
      ? [await fetchDream(supabase, requestedDreamId)]
      : await fetchPendingDreams(supabase, limit);
    const insightBackfills = (!requestedDreamId && dreams.length === 0 && backfillInsights)
      ? await fetchReadyDreamsMissingInsights(supabase, limit, insightsBackfillHours)
      : [];
    if (dreams.length === 0 && insightBackfills.length === 0) {
      const idle = {
        backfillInsights,
        execute,
        iteration,
        message: backfillInsights ? "No queued R4 dreams or insight backfills found." : "No queued R4 dreams found.",
        runner: RUNNER_NAME,
      };
      console.log(JSON.stringify(idle));
    }

    const results = execute
      ? await mapWithConcurrency(dreams, concurrency, (dream) => processDream({
        dream,
        env,
        keepArtifacts,
        llm,
        skipInsights,
        supabase,
      }))
      : dreams.map(previewDream);
    const insightResults = execute
      ? await mapWithConcurrency(insightBackfills, concurrency, (dream) => processInsightsBackfill({
        dream,
        env,
        llm,
        supabase,
      }))
      : insightBackfills.map(previewInsightBackfill);

    for (const result of [...results, ...insightResults]) {
      allResults.push(result);
      console.log(JSON.stringify(result));
    }

    if ([...results, ...insightResults].some((result) => !result.ok) && !continueOnError) {
      process.exitCode = 1;
      return;
    }

    if (requestedDreamId || once || (maxIterations > 0 && iteration >= maxIterations)) {
      console.log(JSON.stringify({
        durationMs: Date.now() - startedAt,
        iterations: iteration,
        processed: allResults.length,
        runner: RUNNER_NAME,
        succeeded: allResults.filter((item) => item.ok).length,
      }, null, 2));
      return;
    }

    await sleep(pollSeconds * 1000);
  }
}

async function runContinuousWorker({
  backfillInsights,
  concurrency,
  continueOnError,
  env,
  insightsBackfillHours,
  keepArtifacts,
  limit,
  llm,
  maxIterations,
  pollSeconds,
  skipInsights,
  supabase,
}) {
  const active = new Map();
  const allResults = [];
  let idleIteration = 0;
  let stopScheduling = false;

  while (true) {
    if (!stopScheduling) {
      await fillRunnerSlots();
    }

    if (active.size === 0) {
      if (stopScheduling || (maxIterations > 0 && allResults.length >= maxIterations)) {
        printContinuousSummary(allResults);
        return;
      }

      idleIteration += 1;
      console.log(JSON.stringify({
        active: 0,
        backfillInsights,
        concurrency,
        execute: true,
        iteration: idleIteration,
        message: backfillInsights ? "No queued R4 dreams or insight backfills found." : "No queued R4 dreams found.",
        runner: RUNNER_NAME,
      }));
      await sleep(pollSeconds * 1000);
      continue;
    }

    const settled = await Promise.race(active.values());
    active.delete(settled.dreamId);
    allResults.push(settled.result);
    console.log(JSON.stringify(settled.result));

    if (!settled.result.ok && !continueOnError) {
      stopScheduling = true;
      process.exitCode = 1;
    }

    if (maxIterations > 0 && allResults.length >= maxIterations) {
      stopScheduling = true;
    }
  }

  async function fillRunnerSlots() {
    while (active.size < concurrency) {
      const slotCount = Math.min(concurrency - active.size, limit);
      let dreams = await fetchPendingDreams(supabase, slotCount);
      let taskKind = "game";
      if (dreams.length === 0 && backfillInsights) {
        dreams = await fetchReadyDreamsMissingInsights(supabase, slotCount, insightsBackfillHours);
        taskKind = "insights";
      }
      if (dreams.length === 0) {
        return;
      }

      let added = 0;
      for (const dream of dreams) {
        if (active.has(dream.id) || active.size >= concurrency) {
          continue;
        }
        const task = (taskKind === "insights"
          ? processInsightsBackfill({
            dream,
            env,
            llm,
            supabase,
          })
          : processDream({
            dream,
            env,
            keepArtifacts,
            llm,
            skipInsights,
            supabase,
          }))
          .then((result) => ({ dreamId: dream.id, result }))
          .catch((error) => ({
            dreamId: dream.id,
            result: {
              dreamId: dream.id,
              error: summarizeError(error),
              ok: false,
              runner: RUNNER_NAME,
              title: dream.title,
            },
          }));
        active.set(dream.id, task);
        added += 1;
      }

      if (added === 0) {
        return;
      }
    }
  }
}

function printContinuousSummary(results) {
  console.log(JSON.stringify({
    processed: results.length,
    runner: RUNNER_NAME,
    succeeded: results.filter((item) => item.ok).length,
  }, null, 2));
}

function previewDream(dream) {
  return {
    dreamId: dream.id,
    execute: false,
    ok: true,
    runner: RUNNER_NAME,
    status: dream.status,
    title: dream.title,
  };
}

function previewInsightBackfill(dream) {
  return {
    dreamId: dream.id,
    execute: false,
    ok: true,
    runner: RUNNER_NAME,
    status: dream.status,
    task: "insights",
    title: dream.title,
  };
}

async function processDream({ dream, env, keepArtifacts, llm, skipInsights, supabase }) {
  const startedAt = Date.now();
  const slug = buildDreamSlug(dream);
  const gameResult = await runGameGeneration(dream, slug);
  const result = {
    dreamId: dream.id,
    game: gameResult,
    ok: gameResult.ok,
    runner: RUNNER_NAME,
    slug,
    title: dream.title,
  };

  if (!gameResult.ok) {
    await markDreamFailedUnlessDeleted(supabase, dream.id, gameResult.error);
    if (!keepArtifacts) {
      cleanupGeneratedArtifacts(slug);
    }
    return result;
  }

  const updatedDream = await fetchDream(supabase, dream.id);
  if (!skipInsights && updatedDream.status === "ready" && updatedDream.spec_json && updatedDream.extension_source) {
    result.insights = await runInsightsStage({ dream: updatedDream, env, llm, slug, supabase });
  } else {
    result.insights = { ok: true, skipped: true, reason: skipInsights ? "skip-insights" : "game bundle not ready" };
  }

  if (!keepArtifacts) {
    cleanupGeneratedArtifacts(slug);
  }

  result.durationMs = Date.now() - startedAt;
  result.ok = gameResult.ok && result.insights.ok;
  return result;
}

async function processInsightsBackfill({ dream, env, llm, supabase }) {
  const startedAt = Date.now();
  const latestInsightsJob = await fetchLatestDreamJob(supabase, dream.id, "insights");
  if (latestInsightsJob?.status === "running") {
    return {
      dreamId: dream.id,
      insights: {
        ok: true,
        skipped: true,
        reason: "insights job already running",
      },
      ok: true,
      runner: RUNNER_NAME,
      task: "insights",
      title: dream.title,
    };
  }

  const slug = `${buildDreamSlug(dream)}-insights`;
  const insights = await runInsightsStage({ dream, env, llm, slug, supabase });
  return {
    dreamId: dream.id,
    durationMs: Date.now() - startedAt,
    insights,
    ok: insights.ok,
    runner: RUNNER_NAME,
    slug,
    task: "insights",
    title: dream.title,
  };
}

async function markDreamFailedUnlessDeleted(supabase, dreamId, error) {
  try {
    const latestDream = await fetchDream(supabase, dreamId);
    if (latestDream.status === "deleted") {
      return;
    }
    await patchDream(supabase, dreamId, {
      error_message: error || "Local runner game generation failed.",
      status: "failed",
    });
  } catch {
    // The child generation script already writes normal failures. This is only a fallback for preflight failures.
  }
}

async function runGameGeneration(dream, slug) {
  const commandArgs = [
    generationScriptPath,
    "--dream-id",
    dream.id,
    "--slug",
    slug,
    "--execute",
  ];

  for (const option of ["model", "api-mode", "max-tokens", "timeout-ms", "repair"]) {
    if (args[option]) {
      commandArgs.push(`--${option}`, String(args[option]));
    }
  }

  const startedAt = Date.now();
  const child = spawn(process.execPath, commandArgs, {
    cwd: repoRoot,
    env: process.env,
  });

  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    stdout = appendLimited(stdout, chunk, CHILD_OUTPUT_LIMIT);
  });
  child.stderr.on("data", (chunk) => {
    stderr = appendLimited(stderr, chunk, CHILD_OUTPUT_LIMIT);
  });

  return new Promise((resolvePromise) => {
    child.on("error", (error) => {
      resolvePromise({
        durationMs: Date.now() - startedAt,
        error: summarizeError(error),
        ok: false,
        status: null,
        stdout: null,
      });
    });
    child.on("close", (status) => {
      const parsed = parseJsonOutput(stdout);
      resolvePromise({
        durationMs: parsed?.durationMs ?? Date.now() - startedAt,
        error: status === 0 ? null : tail(stderr || stdout),
        ok: status === 0,
        status,
        stdout: parsed,
      });
    });
  });
}

async function runInsightsStage({ dream, env, llm, slug, supabase }) {
  const startedAt = Date.now();
  let job = null;
  try {
    if (dream.insights_json) {
      return { ok: true, skipped: true, reason: "insights already exist" };
    }

    job = await createDreamJob(supabase, dream, {
      input_json: {
        briefSchema: dream.brief_json?.schemaVersion || null,
        gameReady: true,
        runner: RUNNER_NAME,
        slug,
        version: buildVersionMetadata({ llm, slug }),
      },
      model: String(env.R4_INSIGHTS_MODEL || llm.model || "gpt-5.5"),
      provider_path: llm.baseUrl,
      stage: "insights",
    });

    const generated = await generateDreamInsights({
      dream,
      env: {
        ...env,
        R4_INSIGHTS_SOURCE: RUNNER_NAME,
      },
      llm,
      slug,
      source: RUNNER_NAME,
      spec: dream.spec_json,
    });

    await patchDream(supabase, dream.id, {
      insights_json: generated.insights,
      status: "ready",
    });
    await patchDreamJob(supabase, job.id, {
      error_message: null,
      finished_at: new Date().toISOString(),
      output_json: {
        durationMs: Date.now() - startedAt,
        hasInsightsJson: true,
        itemCount: generated.insights.items.length,
        promptHash: generated.promptHash,
        runner: RUNNER_NAME,
        validation: {
          errors: generated.validation.errors.length,
          warnings: generated.validation.warnings,
        },
        version: {
          ...buildVersionMetadata({ llm, slug }),
          insights: generated.version,
          promptHash: generated.promptHash,
        },
      },
      progress: 100,
      status: "succeeded",
    });

    return {
      durationMs: Date.now() - startedAt,
      itemCount: generated.insights.items.length,
      ok: true,
    };
  } catch (error) {
    const message = summarizeError(error);
    if (job?.id) {
      await patchDreamJob(supabase, job.id, {
        error_message: message,
        finished_at: new Date().toISOString(),
        output_json: {
          durationMs: Date.now() - startedAt,
          error: message,
          gameStillReady: true,
          runner: RUNNER_NAME,
        },
        progress: 100,
        status: "failed",
      }).catch(() => null);
    }
    return { error: message, ok: false };
  }
}

async function fetchPendingDreams(supabase, limit) {
  const query = new URLSearchParams({
    select: [
      "id",
      "title",
      "status",
      "normalized_dream",
      "brief_json",
      "spec_json",
      "extension_source",
      "created_at",
      "updated_at",
    ].join(","),
    status: "eq.queued",
    spec_json: "is.null",
    extension_source: "is.null",
    normalized_dream: "not.is.null",
    order: "created_at.asc",
    limit: String(limit),
  });
  return supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
}

async function fetchReadyDreamsMissingInsights(supabase, limit, hours) {
  const since = new Date(Date.now() - Math.max(1, hours) * 60 * 60 * 1000).toISOString();
  const query = new URLSearchParams({
    select: [
      "id",
      "user_id",
      "title",
      "status",
      "raw_dream",
      "normalized_dream",
      "input_json",
      "brief_json",
      "spec_json",
      "extension_source",
      "insights_json",
      "created_at",
      "updated_at",
    ].join(","),
    status: "eq.ready",
    spec_json: "not.is.null",
    extension_source: "not.is.null",
    insights_json: "is.null",
    updated_at: `gte.${since}`,
    order: "updated_at.asc",
    limit: String(limit),
  });
  return supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
}

async function fetchDream(supabase, id) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    limit: "1",
    select: [
      "id",
      "user_id",
      "title",
      "status",
      "raw_dream",
      "normalized_dream",
      "input_json",
      "brief_json",
      "spec_json",
      "extension_source",
      "insights_json",
      "created_at",
      "updated_at",
    ].join(","),
  });
  const rows = await supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
  const dream = rows[0];
  if (!dream) {
    throw new Error(`Dream not found: ${id}`);
  }
  return dream;
}

async function fetchLatestDreamJob(supabase, dreamId, stage) {
  const query = new URLSearchParams({
    dream_id: `eq.${dreamId}`,
    stage: `eq.${stage}`,
    order: "started_at.desc",
    limit: "1",
    select: [
      "id",
      "dream_id",
      "stage",
      "status",
      "started_at",
      "finished_at",
      "updated_at",
      "error_message",
    ].join(","),
  });
  const rows = await supabaseRest(supabase, "GET", `dream_jobs?${query.toString()}`);
  return rows[0] || null;
}

async function createDreamJob(supabase, dream, values) {
  const [job] = await supabaseRest(supabase, "POST", "dream_jobs", {
    dream_id: dream.id,
    input_json: values.input_json,
    model: values.model,
    progress: 5,
    provider_path: values.provider_path,
    stage: values.stage,
    started_at: new Date().toISOString(),
    status: "running",
    user_id: dream.user_id,
  });
  return job;
}

async function patchDream(supabase, id, values) {
  return supabaseRest(supabase, "PATCH", `dreams?id=eq.${encodeURIComponent(id)}`, {
    ...values,
    updated_at: new Date().toISOString(),
  });
}

async function patchDreamJob(supabase, id, values) {
  return supabaseRest(supabase, "PATCH", `dream_jobs?id=eq.${encodeURIComponent(id)}`, {
    ...values,
    updated_at: new Date().toISOString(),
  });
}

async function supabaseRest(supabase, method, path, body) {
  const response = await fetch(`${supabase.supabaseUrl}/rest/v1/${path}`, {
    method,
    headers: {
      accept: "application/json",
      apikey: supabase.serviceRoleKey,
      authorization: `Bearer ${supabase.serviceRoleKey}`,
      "content-type": "application/json",
      prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(details || `Supabase REST ${method} failed with ${response.status}`);
  }

  return response.json();
}

function readLocalEnv() {
  const env = {};
  for (const path of [
    join(repoRoot, ".env"),
    join(repoRoot, ".env.local"),
    join(appRoot, ".env.local"),
    join(appRoot, ".dev.vars"),
  ]) {
    if (!existsSync(path)) {
      continue;
    }

    for (const line of readFileSync(path, "utf8").split(/\r?\n/u)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const index = trimmed.indexOf("=");
      if (index < 0) {
        continue;
      }

      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/gu, "");
      env[key] = value;
    }
  }

  return {
    ...env,
    ...process.env,
  };
}

function getSupabaseConfig(env) {
  const supabaseUrl = String(env.SUPABASE_URL || "").replace(/\/+$/u, "");
  const serviceRoleKey = String(env.SUPABASE_SERVICE_ROLE_KEY || "");
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }
  return { serviceRoleKey, supabaseUrl };
}

function getR4LlmConfig(env) {
  const baseUrl = String(env.R4_LLM_BASE_URL || env.TEXT_BASE_URL || "").replace(/\/+$/u, "");
  const apiKey = String(env.R4_LLM_API_KEY || env.TEXT_API_KEY || "");
  const model = String(env.R4_LLM_MODEL || env.TEXT_MODEL || "gpt-5.5");
  const apiMode = String(env.R4_LLM_API_MODE || env.TEXT_API_MODE || "responses");
  const maxTokens = String(env.R4_LLM_MAX_TOKENS || "22000");
  const timeoutMs = String(env.R4_LLM_TIMEOUT_MS || "600000");
  if (!baseUrl || !apiKey) {
    throw new Error("Missing R4_LLM_BASE_URL/R4_LLM_API_KEY.");
  }
  return { apiKey, apiMode, baseUrl, maxTokens, model, timeoutMs };
}

function buildDreamSlug(dream) {
  const date = new Date(dream.created_at || Date.now()).toISOString().slice(0, 10).replace(/-/gu, "");
  const idPart = String(dream.id || "").slice(0, 8);
  return sanitizeSlug(["r4-local-worker", date, idPart].filter(Boolean).join("-"));
}

function sanitizeSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 72) || "r4-local-worker-dream";
}

function buildVersionMetadata({ llm, slug }) {
  const commit = readGitCommit();
  return {
    apiMode: llm.apiMode,
    appCommit: commit,
    generatorCommit: commit,
    model: llm.model,
    providerPath: llm.baseUrl,
    runner: RUNNER_NAME,
    slug,
  };
}

function readGitCommit() {
  const result = spawnSync("git", ["-c", `safe.directory=${repoRoot}`, "rev-parse", "HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  return result.status === 0 ? result.stdout.trim() : "unknown";
}

function cleanupGeneratedArtifacts(slug) {
  for (const root of uniquePaths([generatedRoot, tmpGenerationRoot, oldStableGeneratedRoot, oldStableTmpGenerationRoot])) {
    const target = join(root, slug);
    if (!existsSync(target)) {
      continue;
    }
    const resolvedRoot = resolve(root);
    const resolvedTarget = resolve(target);
    if (!resolvedTarget.startsWith(resolvedRoot) || !slug.startsWith("r4-local-worker-")) {
      throw new Error(`Refusing to remove unexpected artifact path: ${resolvedTarget}`);
    }
    rmSync(resolvedTarget, { force: true, recursive: true });
  }
}

function uniquePaths(paths) {
  return [...new Set(paths.map((path) => resolve(path)))];
}

function parseJsonOutput(value) {
  const text = String(value || "").trim();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return { rawTail: tail(text) };
  }
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function mapWithConcurrency(items, concurrency, callback) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await callback(items[index], index);
    }
  }));
  return results;
}

function appendLimited(current, chunk, limit) {
  const next = current + String(chunk || "");
  return next.length > limit ? next.slice(-limit) : next;
}

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

function summarizeError(error) {
  return error?.message || String(error || "Unknown error");
}

function tail(value) {
  return String(value || "").slice(-4000);
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }

    const key = item.slice(2);
    if (["backfill-insights", "continue-on-error", "execute", "help", "keep-artifacts", "once", "skip-insights"].includes(key)) {
      parsed[key] = true;
      continue;
    }

    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printUsage() {
  console.log("Usage:");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --once");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --once --execute");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --dream-id <uuid> --execute");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --execute --poll-seconds 20");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --execute --concurrency 3 --limit 3");
  console.log("  node apps/r4-web/scripts/run-r4-local-worker.mjs --execute --backfill-insights");
  console.log("");
  console.log("Default mode is dry-run. Add --execute to run queued dreams and write game/insights results to Supabase.");
  console.log("Default queue mode processes up to 3 dreams in parallel unless --concurrency or R4_LOCAL_RUNNER_CONCURRENCY overrides it.");
  console.log("With --backfill-insights, idle queue time also fills recent ready dreams that are missing silver text insights.");
}
