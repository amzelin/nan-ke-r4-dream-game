import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptDir = fileURLToPath(new URL(".", import.meta.url));
const appRoot = resolve(scriptDir, "..");
const repoRoot = resolve(appRoot, "..", "..");
const bridgeScriptPath = join(appRoot, "scripts/run-r4-generation-from-dream.mjs");

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

await main();

async function main() {
  const startedAt = Date.now();
  const execute = Boolean(args.execute);
  const limit = Math.max(1, Number.parseInt(String(args.limit || (args.once ? "1" : "1")), 10) || 1);
  const requestedDreamId = String(args["dream-id"] || "").trim();
  const allowFailed = Boolean(args["include-failed"]);

  if (!requestedDreamId && !args.once && !args.limit) {
    printUsage();
    throw new Error("Specify --dream-id <uuid>, --once, or --limit <n>.");
  }

  const env = readLocalEnv();
  const supabase = getSupabaseConfig(env);
  const dreams = requestedDreamId
    ? [await fetchDreamSummary(supabase, requestedDreamId)]
    : await fetchPendingDreams(supabase, { allowFailed, limit });

  if (dreams.length === 0) {
    console.log(JSON.stringify({
      execute,
      mode: requestedDreamId ? "dream-id" : "queue",
      processed: 0,
      message: "No queued R4 dreams found.",
      durationMs: Date.now() - startedAt,
    }, null, 2));
    return;
  }

  const results = [];
  for (const dream of dreams) {
    const slug = requestedDreamId && args.slug
      ? sanitizeSlug(args.slug)
      : buildDreamSlug(dream);
    const result = runBridgeForDream(dream, { execute, slug });
    results.push(result);
    if (!result.ok && !args["continue-on-error"]) {
      break;
    }
  }

  console.log(JSON.stringify({
    execute,
    mode: requestedDreamId ? "dream-id" : "queue",
    requested: dreams.length,
    processed: results.length,
    succeeded: results.filter((item) => item.ok).length,
    failed: results.filter((item) => !item.ok).length,
    durationMs: Date.now() - startedAt,
    results,
  }, null, 2));

  if (results.some((item) => !item.ok)) {
    process.exitCode = 1;
  }
}

function runBridgeForDream(dream, { execute, slug }) {
  const commandArgs = [
    bridgeScriptPath,
    "--dream-id",
    dream.id,
    "--slug",
    slug,
  ];
  for (const option of ["model", "api-mode", "max-tokens", "timeout-ms", "repair"]) {
    if (args[option]) {
      commandArgs.push(`--${option}`, String(args[option]));
    }
  }
  if (execute) {
    commandArgs.push("--execute");
  }

  const child = spawnSync(process.execPath, commandArgs, {
    cwd: repoRoot,
    encoding: "utf8",
    env: process.env,
    maxBuffer: 1024 * 1024 * 16,
  });

  const parsed = parseJsonOutput(child.stdout);
  const ok = child.status === 0;
  return {
    ok,
    dreamId: dream.id,
    title: dream.title,
    inputStatus: dream.status,
    slug,
    playPath: `./play?dreamId=${encodeURIComponent(dream.id)}`,
    bridge: parsed,
    error: ok ? null : tail(child.stderr || child.stdout),
  };
}

async function fetchDreamSummary(supabase, id) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    limit: "1",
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
  });
  const rows = await supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
  const dream = rows[0];
  if (!dream) {
    throw new Error(`Dream not found: ${id}`);
  }
  return dream;
}

async function fetchPendingDreams(supabase, { allowFailed, limit }) {
  const statuses = allowFailed ? "queued,failed" : "queued";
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
    status: `in.(${statuses})`,
    spec_json: "is.null",
    extension_source: "is.null",
    normalized_dream: "not.is.null",
    order: "created_at.asc",
    limit: String(limit),
  });
  return supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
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

function buildDreamSlug(dream) {
  const date = new Date(dream.created_at || Date.now()).toISOString().slice(0, 10).replace(/-/gu, "");
  const titlePart = sanitizeSlugPart(dream.title || "");
  const idPart = String(dream.id || "").slice(0, 8);
  return sanitizeSlug(["r4-online", date, titlePart, idPart].filter(Boolean).join("-"));
}

function sanitizeSlugPart(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 40);
}

function sanitizeSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 72) || "r4-online-dream";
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

function tail(value) {
  return String(value || "").slice(-4000);
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (item === "--") {
      continue;
    }
    if (!item.startsWith("--")) {
      continue;
    }

    const key = item.slice(2);
    if (["continue-on-error", "execute", "help", "include-failed", "once"].includes(key)) {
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
  console.log("  node apps/r4-web/scripts/run-r4-online-flow.mjs --once");
  console.log("  node apps/r4-web/scripts/run-r4-online-flow.mjs --once --execute");
  console.log("  node apps/r4-web/scripts/run-r4-online-flow.mjs --limit 3 --execute");
  console.log("  node apps/r4-web/scripts/run-r4-online-flow.mjs --dream-id <uuid> --execute");
  console.log("");
  console.log("Default is dry-run. Add --execute to run the old R4 generator and write spec_json/extension_source back to Supabase.");
}
