import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_STALE_MINUTES = 12;
const STALE_RECOVERY_MESSAGE = "R4 runner stale game_running recovered";
const RUNNER_NAME = "cloudflare-queue-runner-v1";

const root = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = resolve(root, "../..");
const args = parseArgs(process.argv.slice(2));
const staleMinutes = args.staleMinutes;
const staleMs = staleMinutes * 60 * 1000;
const nowMs = Date.now();
const env = loadLocalEnv();
const supabase = getSupabaseConfig(env);

const candidates = await findStaleCandidates(supabase, nowMs, staleMs);

console.log(JSON.stringify({
  dryRun: !args.execute,
  execute: args.execute,
  staleMinutes,
  found: candidates.length,
  candidates: candidates.map((candidate) => formatCandidate(candidate, nowMs)),
}, null, 2));

if (args.execute) {
  for (const candidate of candidates) {
    await recoverCandidate(supabase, candidate, nowMs, staleMs);
  }
  console.log(JSON.stringify({
    recovered: candidates.length,
    status: "done",
  }, null, 2));
}

function parseArgs(values) {
  const result = {
    execute: false,
    staleMinutes: DEFAULT_STALE_MINUTES,
  };

  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (value === "--execute") {
      result.execute = true;
      continue;
    }
    if (value === "--stale-minutes") {
      const next = values[index + 1];
      index += 1;
      result.staleMinutes = parsePositiveNumber(next, DEFAULT_STALE_MINUTES);
      continue;
    }
    if (value.startsWith("--stale-minutes=")) {
      result.staleMinutes = parsePositiveNumber(value.split("=").slice(1).join("="), DEFAULT_STALE_MINUTES);
      continue;
    }
    if (value === "--help" || value === "-h") {
      printUsage();
      process.exit(0);
    }
    throw new Error(`Unknown argument: ${value}`);
  }

  return result;
}

function parsePositiveNumber(value, fallback) {
  const parsed = Number.parseFloat(String(value || ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function printUsage() {
  console.log(`Usage: node apps/r4-runner/scripts/recover-stale-jobs.mjs [--stale-minutes N] [--execute]

Default mode is dry-run. It scans stale game_running dreams and running game jobs,
then prints the dream/job ids and stale age. Use --execute to mark them failed.`);
}

function loadLocalEnv() {
  const loaded = {};
  for (const file of [
    resolve(root, ".dev.vars"),
    resolve(repoRoot, "apps/r4-web/.dev.vars"),
  ]) {
    if (!existsSync(file)) {
      continue;
    }
    Object.assign(loaded, parseEnvFile(readFileSync(file, "utf8")));
  }
  return { ...loaded, ...process.env };
}

function parseEnvFile(text) {
  const env = {};
  for (const line of text.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const index = trimmed.indexOf("=");
    if (index <= 0) {
      continue;
    }
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    env[key] = value;
  }
  return env;
}

function getSupabaseConfig(envValues) {
  const supabaseUrl = String(envValues.SUPABASE_URL || "").replace(/\/+$/u, "");
  const serviceRoleKey = String(envValues.SUPABASE_SERVICE_ROLE_KEY || "");
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }
  return { serviceRoleKey, supabaseUrl };
}

async function findStaleCandidates(supabase, now, thresholdMs) {
  const query = new URLSearchParams({
    status: "eq.game_running",
    spec_json: "is.null",
    extension_source: "is.null",
    select: "id,title,status,updated_at,created_at,error_message",
    order: "updated_at.asc",
    limit: "100",
  });
  const dreams = await supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
  const candidates = [];
  for (const dream of dreams) {
    const job = await fetchLatestRunningGameJob(supabase, dream.id);
    const stale = getStaleness(dream, job, now);
    if (stale.ageMs > thresholdMs) {
      candidates.push({ dream, job, stale });
    }
  }
  return candidates;
}

async function fetchLatestRunningGameJob(supabase, dreamId) {
  const query = new URLSearchParams({
    dream_id: `eq.${dreamId}`,
    stage: "eq.game",
    status: "eq.running",
    order: "created_at.desc",
    limit: "1",
    select: "id,dream_id,stage,status,started_at,created_at,updated_at,error_message,input_json,output_json",
  });
  const rows = await supabaseRest(supabase, "GET", `dream_jobs?${query.toString()}`);
  return rows[0] || null;
}

function getStaleness(dream, job, now) {
  const jobStartedAt = job?.started_at || job?.created_at || "";
  const jobAgeMs = getAgeMs(jobStartedAt, now);
  if (jobAgeMs !== null) {
    return {
      ageMs: jobAgeMs,
      source: "dream_jobs.started_at",
      timestamp: jobStartedAt,
    };
  }

  const dreamTimestamp = dream.updated_at || dream.created_at || "";
  const dreamAgeMs = getAgeMs(dreamTimestamp, now) ?? 0;
  return {
    ageMs: dreamAgeMs,
    source: "dreams.updated_at",
    timestamp: dreamTimestamp,
  };
}

function getAgeMs(timestamp, now) {
  if (!timestamp) {
    return null;
  }
  const parsed = Date.parse(timestamp);
  return Number.isFinite(parsed) ? Math.max(0, now - parsed) : null;
}

function formatCandidate(candidate, now) {
  return {
    dreamId: candidate.dream.id,
    dreamTitle: candidate.dream.title || "",
    dreamUpdatedAt: candidate.dream.updated_at || null,
    jobId: candidate.job?.id || null,
    jobStartedAt: candidate.job?.started_at || null,
    jobUpdatedAt: candidate.job?.updated_at || null,
    staleAgeMinutes: Number((candidate.stale.ageMs / 60000).toFixed(2)),
    staleSource: candidate.stale.source,
    staleSince: candidate.stale.timestamp,
    checkedAt: new Date(now).toISOString(),
  };
}

async function recoverCandidate(supabase, candidate, now, thresholdMs) {
  await patchDream(supabase, candidate.dream.id, {
    error_message: STALE_RECOVERY_MESSAGE,
    status: "failed",
  });
  if (candidate.job?.id) {
    await patchDreamJob(supabase, candidate.job.id, {
      error_message: STALE_RECOVERY_MESSAGE,
      finished_at: new Date(now).toISOString(),
      output_json: {
        durationMs: candidate.stale.ageMs,
        recovery: {
          staleAgeMs: candidate.stale.ageMs,
          staleSource: candidate.stale.source,
          staleThresholdMs: thresholdMs,
          triggered: true,
        },
        runner: RUNNER_NAME,
      },
      progress: 100,
      status: "failed",
    });
  }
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
