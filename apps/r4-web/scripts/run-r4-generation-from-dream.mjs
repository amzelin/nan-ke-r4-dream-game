import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const scriptDir = fileURLToPath(new URL(".", import.meta.url));
const appRoot = resolve(scriptDir, "..");
const repoRoot = resolve(appRoot, "..", "..");
const repoR4ScriptPath = join(repoRoot, "experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs");
const oldStableR4ScriptPath = "E:\\ai programs\\Nan Ke\\experiments\\pixel-dream-runtime-r4\\scripts\\generate-r4-bundle.mjs";
const oldStableR4ScriptHash = "sha256:6e38902057ab386d1c6e41518875c0b559d5bbe271a32202b0da72840b4a555c";

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

const dreamId = String(args["dream-id"] || "").trim();
if (!dreamId) {
  throw new Error("Missing --dream-id.");
}

const execute = Boolean(args.execute);
const slug = sanitizeSlug(args.slug || `r4-db-${dreamId.slice(0, 8)}`);
const model = String(args.model || "");
const apiMode = String(args["api-mode"] || "");
const maxTokens = String(args["max-tokens"] || "22000");
const timeoutMs = String(args["timeout-ms"] || "600000");
const repair = String(args.repair || "critical");

await main();

async function main() {
  const env = readLocalEnv();
  const supabase = getSupabaseConfig(env);
  const llm = getR4LlmConfig(env);
  const generator = resolveLocalGenerator(env);
  const dream = await fetchDream(supabase, dreamId);
  const normalizedDream = String(dream.normalized_dream || dream.brief_json?.normalizedDream || "").trim();

  validateDreamForGeneration(dream, normalizedDream);

  const command = buildGenerationCommand({ apiMode, generator, llm, maxTokens, model, normalizedDream, repair, slug, timeoutMs });
  const version = buildGenerationVersionMetadata({ command, dream, generator, normalizedDream });
  const summary = {
    dreamId: dream.id,
    execute,
    slug,
    inputStatus: dream.status,
    title: dream.title,
    normalizedDreamChars: Array.from(normalizedDream).length,
    briefSchema: dream.brief_json?.schemaVersion || null,
    commandPreview: redactCommand(command),
    version,
  };

  if (!execute) {
    console.log(JSON.stringify({ ...summary, dryRun: true }, null, 2));
    return;
  }

  const job = await createDreamJob(supabase, dream, {
    input_json: {
      briefSchema: dream.brief_json?.schemaVersion || null,
      normalizedDreamChars: Array.from(normalizedDream).length,
      slug,
      version,
    },
    model: command.model,
    provider_path: command.baseUrl,
  });

  const startedAt = Date.now();
  await patchDream(supabase, dream.id, {
    error_message: null,
    status: "game_running",
  });

  const child = spawnSync(process.execPath, command.args, {
    cwd: repoRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      TEXT_API_KEY: llm.apiKey,
      TEXT_BASE_URL: llm.baseUrl,
      TEXT_MODEL: command.model,
    },
    maxBuffer: 1024 * 1024 * 16,
  });

  const generatedDir = join(generator.generatedRoot, slug);
  const outputJson = {
    durationMs: Date.now() - startedAt,
    generatedDir: relativeFromRepo(generatedDir),
    slug,
    stderrTail: tail(child.stderr),
    stdoutTail: tail(child.stdout),
    status: child.status,
    version: {
      ...version,
      promptHash: hashFileIfExists(join(generatedDir, "prompt.txt")),
    },
  };

  if (child.status !== 0) {
    const message = `R4 generation failed with exit code ${child.status}.`;
    await patchDream(supabase, dream.id, {
      error_message: message,
      status: "failed",
    });
    await patchDreamJob(supabase, job.id, {
      error_message: message,
      finished_at: new Date().toISOString(),
      output_json: outputJson,
      progress: 100,
      status: "failed",
    });
    throw new Error(`${message}\n${child.stderr || child.stdout}`);
  }

  const specJsonPath = join(generatedDir, "spec.json");
  const extensionPath = join(generatedDir, "extension.js");
  if (!existsSync(specJsonPath) || !existsSync(extensionPath)) {
    const message = "R4 generation completed but spec.json or extension.js is missing.";
    await patchDream(supabase, dream.id, {
      error_message: message,
      status: "failed",
    });
    await patchDreamJob(supabase, job.id, {
      error_message: message,
      finished_at: new Date().toISOString(),
      output_json: outputJson,
      progress: 100,
      status: "failed",
    });
    throw new Error(message);
  }

  const latestDream = await fetchDream(supabase, dream.id);
  if (latestDream.status === "deleted") {
    await patchDreamJob(supabase, job.id, {
      error_message: null,
      finished_at: new Date().toISOString(),
      output_json: {
        ...outputJson,
        canceledBecauseDreamDeleted: true,
      },
      progress: 100,
      status: "canceled",
    });
    console.log(JSON.stringify({
      ...summary,
      canceledBecauseDreamDeleted: true,
      durationMs: Date.now() - startedAt,
      dreamStatus: "deleted",
      generatedDir: relativeFromRepo(generatedDir),
      jobId: job.id,
      ready: false,
    }, null, 2));
    return;
  }

  const specJson = JSON.parse(readFileSync(specJsonPath, "utf8"));
  const extensionSource = readFileSync(extensionPath, "utf8");
  const [updatedDream] = await patchDream(supabase, dream.id, {
    error_message: null,
    extension_source: extensionSource,
    spec_json: specJson,
    status: "ready",
  });
  await patchDreamJob(supabase, job.id, {
    error_message: null,
    finished_at: new Date().toISOString(),
    output_json: {
      ...outputJson,
      hasExtensionSource: true,
      hasSpecJson: true,
    },
    progress: 100,
    status: "succeeded",
  });

  console.log(JSON.stringify({
    ...summary,
    durationMs: Date.now() - startedAt,
    dreamStatus: updatedDream?.status || "ready",
    generatedDir: relativeFromRepo(generatedDir),
    jobId: job.id,
    ready: true,
  }, null, 2));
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

  if (!baseUrl || !apiKey) {
    throw new Error("Missing R4_LLM_BASE_URL/R4_LLM_API_KEY.");
  }

  return { apiKey, apiMode, baseUrl, model };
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

function validateDreamForGeneration(dream, normalizedDream) {
  if (dream.status === "deleted") {
    throw new Error("Cannot generate a deleted dream.");
  }
  if (dream.spec_json || dream.extension_source) {
    throw new Error("Dream already has R4 bundle fields. Refusing to overwrite.");
  }
  if (!normalizedDream) {
    throw new Error("Dream has no normalized_dream or brief_json.normalizedDream.");
  }
  if (dream.brief_json?.schemaVersion !== "r4-dream-brief-v2") {
    throw new Error("Dream is missing r4-dream-brief-v2 brief_json.");
  }
}

function resolveLocalGenerator(env) {
  const configuredPath = String(env.R4_LOCAL_GENERATOR_SCRIPT || env.R4_GENERATOR_SCRIPT || "").trim();
  const scriptPath = configuredPath
    ? resolve(configuredPath)
    : (existsSync(oldStableR4ScriptPath) ? oldStableR4ScriptPath : repoR4ScriptPath);

  if (!existsSync(scriptPath)) {
    throw new Error(`R4 generator script not found: ${scriptPath}`);
  }

  const generatedRoot = join(resolve(dirname(scriptPath), ".."), "generated");
  const hash = hashFile(scriptPath);
  const isOldStable = hash === oldStableR4ScriptHash;
  return {
    expectedHash: isOldStable ? oldStableR4ScriptHash : null,
    generatedRoot,
    hash,
    mode: isOldStable ? "old-stable-local-generator" : "repo-generator",
    repoRoot: resolve(dirname(scriptPath), "..", "..", ".."),
    scriptPath,
  };
}

function buildGenerationCommand({ apiMode, generator, llm, maxTokens, model, normalizedDream, repair, slug, timeoutMs }) {
  const resolvedApiMode = apiMode || llm.apiMode || "responses";
  const resolvedModel = model || llm.model || "gpt-5.5";
  return {
    apiMode: resolvedApiMode,
    args: [
      generator.scriptPath,
      "--api-mode",
      resolvedApiMode,
      "--model",
      resolvedModel,
      "--max-tokens",
      maxTokens,
      "--timeout-ms",
      timeoutMs,
      "--repair",
      repair,
      "--slug",
      slug,
      "--dream",
      normalizedDream,
    ],
    baseUrl: llm.baseUrl,
    maxTokens,
    model: resolvedModel,
    repair,
    timeoutMs,
  };
}

function buildGenerationVersionMetadata({ command, dream, generator, normalizedDream }) {
  const appCommit = readGitCommit(repoRoot);
  const generatorCommit = readGitCommit(generator.repoRoot);
  return {
    apiMode: command.apiMode,
    appCommit,
    dreamInputAppVersion: dream.input_json?.appVersion || null,
    generatorCommit,
    generatorExpectedHash: generator.expectedHash,
    generatorFileHash: generator.hash,
    generatorMode: generator.mode,
    generatorPath: displayPath(generator.scriptPath),
    maxTokens: command.maxTokens,
    model: command.model,
    normalizedDreamHash: hashText(normalizedDream),
    providerPath: command.baseUrl,
    repair: command.repair,
    timeoutMs: command.timeoutMs,
  };
}

function readGitCommit(root = repoRoot) {
  const envCommit = root === repoRoot
    ? String(process.env.CF_PAGES_COMMIT_SHA || process.env.APP_COMMIT || process.env.COMMIT_SHA || process.env.GITHUB_SHA || "").trim()
    : "";
  if (envCommit) {
    return envCommit;
  }

  const result = spawnSync("git", ["-c", `safe.directory=${root}`, "rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  });
  return result.status === 0 ? result.stdout.trim() : "unknown";
}

function hashFile(path) {
  return hashText(readFileSync(path, "utf8"));
}

function hashFileIfExists(path) {
  return existsSync(path) ? hashFile(path) : null;
}

function hashText(value) {
  return `sha256:${createHash("sha256").update(String(value || ""), "utf8").digest("hex")}`;
}

async function createDreamJob(supabase, dream, values) {
  const [job] = await supabaseRest(supabase, "POST", "dream_jobs", {
    dream_id: dream.id,
    input_json: values.input_json,
    model: values.model,
    progress: 5,
    provider_path: values.provider_path,
    stage: "game",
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

function sanitizeSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 72) || "r4-db-dream";
}

function redactCommand(command) {
  return [
    "node",
    displayPath(command.args[0]),
    "--api-mode",
    command.args[command.args.indexOf("--api-mode") + 1],
    "--model",
    command.model,
    "--max-tokens",
    command.args[command.args.indexOf("--max-tokens") + 1],
    "--timeout-ms",
    command.args[command.args.indexOf("--timeout-ms") + 1],
    "--repair",
    command.args[command.args.indexOf("--repair") + 1],
    "--slug",
    command.args[command.args.indexOf("--slug") + 1],
    "--dream",
    "<normalized_dream>",
  ].join(" ");
}

function relativeFromRepo(path) {
  return path.replace(repoRoot + "\\", "").replace(/\\/gu, "/");
}

function displayPath(path) {
  return path.startsWith(repoRoot + "\\") ? relativeFromRepo(path) : path.replace(/\\/gu, "/");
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
    if (key === "execute" || key === "help") {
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
  console.log("  node apps/r4-web/scripts/run-r4-generation-from-dream.mjs --dream-id <uuid>");
  console.log("  node apps/r4-web/scripts/run-r4-generation-from-dream.mjs --dream-id <uuid> --slug my-r4-dream --execute");
  console.log("");
  console.log("Default is dry-run. Add --execute to call the existing R4 generator and write spec_json/extension_source back to Supabase.");
}
