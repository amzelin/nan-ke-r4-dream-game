import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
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

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

await main();

async function main() {
  const execute = Boolean(args.execute);
  const once = Boolean(args.once);
  const limit = parsePositiveInteger(args.limit, 1);
  const requestedDreamId = String(args["dream-id"] || "").trim();
  const maxIterations = once ? 1 : parsePositiveInteger(args["max-iterations"], 0);
  const pollSeconds = parsePositiveInteger(args["poll-seconds"], 20);
  const skipInsights = Boolean(args["skip-insights"]);
  const keepArtifacts = Boolean(args["keep-artifacts"]);
  const continueOnError = Boolean(args["continue-on-error"]);
  const env = readLocalEnv();
  const supabase = getSupabaseConfig(env);
  const llm = getR4LlmConfig(env);

  let iteration = 0;
  const allResults = [];
  while (true) {
    iteration += 1;
    const startedAt = Date.now();
    const dreams = requestedDreamId
      ? [await fetchDream(supabase, requestedDreamId)]
      : await fetchPendingDreams(supabase, limit);
    if (dreams.length === 0) {
      const idle = {
        execute,
        iteration,
        message: "No queued R4 dreams found.",
        runner: RUNNER_NAME,
      };
      console.log(JSON.stringify(idle));
    }

    for (const dream of dreams) {
      const result = execute
        ? await processDream({ dream, env, keepArtifacts, llm, skipInsights, supabase })
        : previewDream(dream);
      allResults.push(result);
      console.log(JSON.stringify(result));
      if (!result.ok && !continueOnError) {
        process.exitCode = 1;
        return;
      }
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

async function processDream({ dream, env, keepArtifacts, llm, skipInsights, supabase }) {
  const startedAt = Date.now();
  const slug = buildDreamSlug(dream);
  const gameResult = runGameGeneration(dream, slug);
  const result = {
    dreamId: dream.id,
    game: gameResult,
    ok: gameResult.ok,
    runner: RUNNER_NAME,
    slug,
    title: dream.title,
  };

  if (!gameResult.ok) {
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

function runGameGeneration(dream, slug) {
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

  const child = spawnSync(process.execPath, commandArgs, {
    cwd: repoRoot,
    encoding: "utf8",
    env: process.env,
    maxBuffer: 1024 * 1024 * 16,
  });
  const parsed = parseJsonOutput(child.stdout);
  return {
    durationMs: parsed?.durationMs ?? null,
    error: child.status === 0 ? null : tail(child.stderr || child.stdout),
    ok: child.status === 0,
    status: child.status,
    stdout: parsed,
  };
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
  for (const root of [generatedRoot, tmpGenerationRoot]) {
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
    if (["continue-on-error", "execute", "help", "keep-artifacts", "once", "skip-insights"].includes(key)) {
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
  console.log("");
  console.log("Default mode is dry-run. Add --execute to run queued dreams and write game/insights results to Supabase.");
}
