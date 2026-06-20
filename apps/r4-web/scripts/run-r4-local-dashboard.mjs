import { createServer } from "node:http";
import { createWriteStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const RUNNER_NAME = "local-node-runner-v1";
const ACCOUNT_EMAIL_DOMAIN = "@accounts.nanke.local";
const DEFAULT_PORT = 8899;
const DEFAULT_POLL_SECONDS = 20;
const DEFAULT_RUNNER_CONCURRENCY = 3;
const PREVIEW_URL = "https://preview-r4-cloudflare-supaba.nanke-r4-web.pages.dev";

const scriptDir = fileURLToPath(new URL(".", import.meta.url));
const appRoot = resolve(scriptDir, "..");
const repoRoot = resolve(appRoot, "..", "..");
const tmpRoot = join(repoRoot, ".tmp");
const runnerScriptPath = join(appRoot, "scripts/run-r4-local-worker.mjs");
const repoR4ScriptPath = join(repoRoot, "experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs");
const oldStableR4ScriptPath = "E:\\ai programs\\Nan Ke\\experiments\\pixel-dream-runtime-r4\\scripts\\generate-r4-bundle.mjs";
const oldStableR4ScriptHash = "sha256:6e38902057ab386d1c6e41518875c0b559d5bbe271a32202b0da72840b4a555c";

const args = parseArgs(process.argv.slice(2));
const port = parsePositiveInteger(args.port, DEFAULT_PORT);
const pollSeconds = parsePositiveInteger(args["poll-seconds"], DEFAULT_POLL_SECONDS);
const autoStart = !args["no-auto-start"];
const shouldOpen = Boolean(args.open);
const env = readLocalEnv();
const runnerConcurrency = parsePositiveInteger(
  args.concurrency || env.R4_LOCAL_RUNNER_CONCURRENCY,
  DEFAULT_RUNNER_CONCURRENCY,
);
const supabase = getSupabaseConfig(env);

let managedRunner = null;
let dashboardStartedAt = Date.now();

mkdirSync(tmpRoot, { recursive: true });

if (autoStart) {
  await startRunner().catch((error) => {
    console.error(`Failed to auto-start local runner: ${summarizeError(error)}`);
  });
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (request.method === "GET" && url.pathname === "/") {
      return sendHtml(response, renderDashboardHtml());
    }
    if (request.method === "GET" && url.pathname === "/api/status") {
      return sendJson(response, await buildStatus());
    }
    if (request.method === "POST" && url.pathname === "/api/runner/start") {
      return sendJson(response, await startRunner());
    }
    if (request.method === "POST" && url.pathname === "/api/runner/stop") {
      return sendJson(response, await stopRunner());
    }
    if (request.method === "POST" && url.pathname === "/api/runner/restart") {
      await stopRunner();
      return sendJson(response, await startRunner());
    }
    sendJson(response, { ok: false, error: "Not found." }, 404);
  } catch (error) {
    sendJson(response, { ok: false, error: summarizeError(error) }, 500);
  }
});

server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`R4 local runner dashboard: ${url}`);
  if (shouldOpen) {
    openBrowser(url);
  }
});

async function buildStatus() {
  const [cloudflare, supabaseStatus, runner, tasks, logTail, supabaseAudit] = await Promise.all([
    checkCloudflare(),
    checkSupabase(),
    getRunnerStatus(),
    fetchTaskSnapshot(),
    readRunnerLogTail(),
    fetchSupabaseAudit(),
  ]);

  return {
    ok: true,
    cloudflare,
    dashboard: {
      port,
      startedAt: new Date(dashboardStartedAt).toISOString(),
      uptimeMs: Date.now() - dashboardStartedAt,
    },
    env: {
      r4LlmApiKey: Boolean(env.R4_LLM_API_KEY || env.TEXT_API_KEY),
      r4LlmBaseUrl: Boolean(env.R4_LLM_BASE_URL || env.TEXT_BASE_URL),
      r4LocalRunnerConcurrency: runnerConcurrency,
      r4RunnerMode: env.R4_RUNNER_MODE || "",
      supabasePublishableKey: Boolean(env.SUPABASE_PUBLISHABLE_KEY),
      supabaseServiceRoleKey: Boolean(env.SUPABASE_SERVICE_ROLE_KEY),
      supabaseUrl: Boolean(env.SUPABASE_URL),
    },
    generator: getLocalGeneratorStatus(),
    logTail,
    runner,
    supabase: supabaseStatus,
    supabaseAudit,
    tasks,
  };
}

function getLocalGeneratorStatus() {
  const configuredPath = String(env.R4_LOCAL_GENERATOR_SCRIPT || env.R4_GENERATOR_SCRIPT || "").trim();
  const scriptPath = configuredPath
    ? resolve(configuredPath)
    : (existsSync(oldStableR4ScriptPath) ? oldStableR4ScriptPath : repoR4ScriptPath);
  const hash = existsSync(scriptPath) ? hashFile(scriptPath) : "";
  const matchesOldStable = hash === oldStableR4ScriptHash;
  return {
    expectedHash: matchesOldStable ? oldStableR4ScriptHash : "",
    hash,
    matchesOldStable,
    mode: matchesOldStable ? "old-stable-local-generator" : "repo-generator",
    ok: Boolean(hash),
    path: displayPath(scriptPath),
  };
}

async function checkCloudflare() {
  const startedAt = Date.now();
  try {
    const health = await fetchJson(`${PREVIEW_URL}/api/health`, { timeoutMs: 10000 });
    return {
      ok: Boolean(health.ok),
      durationMs: Date.now() - startedAt,
      previewUrl: PREVIEW_URL,
      version: health.version || null,
    };
  } catch (error) {
    return {
      ok: false,
      durationMs: Date.now() - startedAt,
      error: summarizeError(error),
      previewUrl: PREVIEW_URL,
    };
  }
}

async function checkSupabase() {
  const startedAt = Date.now();
  try {
    await supabaseRest("GET", "dreams?select=id&limit=1");
    return {
      ok: true,
      durationMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      ok: false,
      durationMs: Date.now() - startedAt,
      error: summarizeError(error),
    };
  }
}

async function fetchSupabaseAudit() {
  const startedAt = Date.now();
  try {
    const [dreams, jobs, scores, profiles, storageBuckets, authUsers] = await Promise.all([
      fetchAuditDreams(),
      fetchAuditJobs(),
      fetchAuditScores(),
      fetchAuditProfiles(),
      fetchStorageBuckets(),
      fetchAuthUsersSummary(),
    ]);

    const dreamFieldBytes = summarizeFieldBytes(dreams, [
      "raw_dream",
      "normalized_dream",
      "input_json",
      "brief_json",
      "spec_json",
      "extension_source",
      "insights_json",
      "error_message",
    ]);
    const jobFieldBytes = summarizeFieldBytes(jobs, [
      "input_json",
      "output_json",
      "error_message",
    ]);
    const profileTextBytes = profiles.reduce((sum, row) => (
      sum + byteLength(row.email) + byteLength(row.display_name)
    ), 0);
    const scoreTextBytes = scores.reduce((sum, row) => sum + byteLength(row.note), 0);
    const dreamsTotalBytes = sumObjectValues(dreamFieldBytes);
    const jobsTotalBytes = sumObjectValues(jobFieldBytes);
    const totalBytes = dreamsTotalBytes + jobsTotalBytes + profileTextBytes + scoreTextBytes;

    return {
      ok: true,
      authUsers,
      durationMs: Date.now() - startedAt,
      distributions: {
        dreamsByInputType: countBy(dreams, "input_type"),
        dreamsByStatus: countBy(dreams, "status"),
        jobsByStage: countBy(jobs, "stage"),
        jobsByStatus: countBy(jobs, "status"),
      },
      largestDreams: dreams
        .map((dream) => summarizeDreamSize(dream))
        .sort((a, b) => b.totalBytes - a.totalBytes)
        .slice(0, 6),
      largestJobs: jobs
        .map((job) => summarizeJobSize(job))
        .sort((a, b) => b.totalBytes - a.totalBytes)
        .slice(0, 6),
      storage: {
        bucketCount: Array.isArray(storageBuckets) ? storageBuckets.length : null,
        buckets: Array.isArray(storageBuckets)
          ? storageBuckets.map((bucket) => ({
            id: bucket.id,
            name: bucket.name,
            public: Boolean(bucket.public),
          }))
          : [],
        error: Array.isArray(storageBuckets) ? "" : storageBuckets?.error || "",
      },
      stale: {
        gameRunningWithoutBundle: dreams
          .filter((dream) => (
            dream.status === "game_running"
            && !dream.spec_json
            && !dream.extension_source
          ))
          .map((dream) => ({
            ageHours: ageHours(dream.updated_at),
            id: dream.id,
            title: dream.title || "(untitled)",
            updatedAt: dream.updated_at,
          })),
        runningJobs: jobs
          .filter((job) => job.status === "running")
          .map((job) => ({
            ageHours: ageHours(job.started_at || job.updated_at),
            dreamId: job.dream_id,
            id: job.id,
            stage: job.stage || "",
            startedAt: job.started_at || "",
            updatedAt: job.updated_at,
          })),
      },
      storageEstimate: {
        dreamJobsFieldMb: toMbObject(jobFieldBytes),
        dreamJobsTotalMb: toMb(jobsTotalBytes),
        dreamsFieldMb: toMbObject(dreamFieldBytes),
        dreamsTotalMb: toMb(dreamsTotalBytes),
        profilesTextMb: toMb(profileTextBytes),
        scoresTextMb: toMb(scoreTextBytes),
        totalMb: toMb(totalBytes),
      },
      tableCounts: {
        dream_jobs: jobs.length,
        dream_scores: scores.length,
        dreams: dreams.length,
        profiles: profiles.length,
      },
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      durationMs: Date.now() - startedAt,
      error: summarizeError(error),
      updatedAt: new Date().toISOString(),
    };
  }
}

function fetchAuditDreams() {
  const query = new URLSearchParams({
    select: [
      "id",
      "title",
      "status",
      "input_type",
      "raw_dream",
      "normalized_dream",
      "input_json",
      "brief_json",
      "spec_json",
      "extension_source",
      "insights_json",
      "error_message",
      "created_at",
      "updated_at",
    ].join(","),
    order: "created_at.asc",
  });
  return supabaseRestRows(`dreams?${query.toString()}`);
}

function fetchAuditJobs() {
  const query = new URLSearchParams({
    select: [
      "id",
      "dream_id",
      "status",
      "stage",
      "progress",
      "input_json",
      "output_json",
      "error_message",
      "started_at",
      "finished_at",
      "created_at",
      "updated_at",
    ].join(","),
    order: "created_at.asc",
  });
  return supabaseRestRows(`dream_jobs?${query.toString()}`);
}

function fetchAuditScores() {
  const query = new URLSearchParams({
    select: "id,user_id,dream_id,note,created_at",
    order: "created_at.asc",
  });
  return supabaseRestRows(`dream_scores?${query.toString()}`);
}

function fetchAuditProfiles() {
  const query = new URLSearchParams({
    select: "id,email,display_name,created_at,updated_at",
    order: "created_at.asc",
  });
  return supabaseRestRows(`profiles?${query.toString()}`);
}

async function fetchStorageBuckets() {
  try {
    const response = await fetch(`${supabase.supabaseUrl}/storage/v1/bucket`, {
      headers: {
        accept: "application/json",
        apikey: supabase.serviceRoleKey,
        authorization: `Bearer ${supabase.serviceRoleKey}`,
      },
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(text || `Storage bucket lookup failed with ${response.status}`);
    }
    return text ? JSON.parse(text) : [];
  } catch (error) {
    return { error: summarizeError(error) };
  }
}

async function fetchAuthUsersSummary() {
  const response = await fetch(`${supabase.supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
    headers: {
      accept: "application/json",
      apikey: supabase.serviceRoleKey,
      authorization: `Bearer ${supabase.serviceRoleKey}`,
    },
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `Auth users lookup failed with ${response.status}`);
  }
  const payload = text ? JSON.parse(text) : {};
  const users = Array.isArray(payload.users) ? payload.users : [];
  return {
    count: Number(response.headers.get("x-total-count") || users.length),
    lastCreatedAt: users
      .map((user) => user.created_at)
      .filter(Boolean)
      .sort()
      .at(-1) || "",
  };
}

async function supabaseRestRows(path) {
  const pageSize = 1000;
  const rows = [];
  let offset = 0;
  while (true) {
    const response = await fetch(`${supabase.supabaseUrl}/rest/v1/${path}`, {
      headers: {
        accept: "application/json",
        apikey: supabase.serviceRoleKey,
        authorization: `Bearer ${supabase.serviceRoleKey}`,
        range: `${offset}-${offset + pageSize - 1}`,
      },
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(text || `Supabase REST lookup failed with ${response.status}`);
    }
    const chunk = text ? JSON.parse(text) : [];
    rows.push(...chunk);
    if (chunk.length < pageSize) {
      return rows;
    }
    offset += pageSize;
  }
}

function summarizeFieldBytes(rows, fields) {
  return Object.fromEntries(fields.map((field) => [
    field,
    rows.reduce((sum, row) => sum + byteLength(row[field]), 0),
  ]));
}

function summarizeDreamSize(dream) {
  return summarizeSizedRow(dream, [
    "raw_dream",
    "normalized_dream",
    "input_json",
    "brief_json",
    "spec_json",
    "extension_source",
    "insights_json",
    "error_message",
  ], {
    id: dream.id,
    status: dream.status || "",
    title: dream.title || "(untitled)",
    updatedAt: dream.updated_at,
  });
}

function summarizeJobSize(job) {
  return summarizeSizedRow(job, [
    "input_json",
    "output_json",
    "error_message",
  ], {
    dreamId: job.dream_id,
    id: job.id,
    stage: job.stage || "",
    status: job.status || "",
    updatedAt: job.updated_at,
  });
}

function summarizeSizedRow(row, fields, base) {
  const fieldBytes = Object.fromEntries(fields.map((field) => [field, byteLength(row[field])]));
  const [largestField, largestBytes] = Object.entries(fieldBytes).sort((a, b) => b[1] - a[1])[0] || ["", 0];
  const totalBytes = sumObjectValues(fieldBytes);
  return {
    ...base,
    largestBytes,
    largestField,
    totalBytes,
    totalMb: toMb(totalBytes),
  };
}

function byteLength(value) {
  if (value == null) {
    return 0;
  }
  if (typeof value === "string") {
    return Buffer.byteLength(value, "utf8");
  }
  return Buffer.byteLength(JSON.stringify(value), "utf8");
}

function countBy(rows, field) {
  const counts = {};
  for (const row of rows) {
    const value = row[field] == null ? "unknown" : String(row[field]);
    counts[value] = (counts[value] || 0) + 1;
  }
  return Object.fromEntries(
    Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
  );
}

function sumObjectValues(value) {
  return Object.values(value).reduce((sum, item) => sum + item, 0);
}

function toMb(value) {
  return Number((value / 1024 / 1024).toFixed(3));
}

function toMbObject(value) {
  return Object.fromEntries(Object.entries(value).map(([key, bytes]) => [key, toMb(bytes)]));
}

function ageHours(value) {
  if (!value) {
    return null;
  }
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Number(((Date.now() - date) / 3600000).toFixed(2));
}

async function getRunnerStatus() {
  const processes = await findRunnerProcesses();
  const managedPid = managedRunner?.child?.pid || null;
  return {
    command: `node apps/r4-web/scripts/run-r4-local-worker.mjs --execute --poll-seconds ${pollSeconds} --concurrency ${runnerConcurrency} --limit ${runnerConcurrency} --backfill-insights --insights-backfill-hours 6 --continue-on-error`,
    concurrency: runnerConcurrency,
    managed: managedPid ? {
      pid: managedPid,
      startedAt: managedRunner.startedAt,
    } : null,
    name: RUNNER_NAME,
    processes,
    running: processes.length > 0,
  };
}

async function startRunner() {
  const existing = await findRunnerProcesses();
  if (existing.length > 0) {
    return {
      ok: true,
      alreadyRunning: true,
      processes: existing,
      runner: RUNNER_NAME,
    };
  }

  const outLogPath = join(tmpRoot, "r4-local-dashboard-runner.out.log");
  const errLogPath = join(tmpRoot, "r4-local-dashboard-runner.err.log");
  const out = createWriteStream(outLogPath, { flags: "a" });
  const err = createWriteStream(errLogPath, { flags: "a" });
  const child = spawn(process.execPath, [
    "apps/r4-web/scripts/run-r4-local-worker.mjs",
    "--execute",
    "--poll-seconds",
    String(pollSeconds),
    "--concurrency",
    String(runnerConcurrency),
    "--limit",
    String(runnerConcurrency),
    "--backfill-insights",
    "--insights-backfill-hours",
    "6",
    "--continue-on-error",
  ], {
    cwd: repoRoot,
    env: process.env,
    windowsHide: true,
  });

  child.stdout.pipe(out);
  child.stderr.pipe(err);
  managedRunner = {
    child,
    errLogPath,
    outLogPath,
    startedAt: new Date().toISOString(),
  };

  child.on("exit", (code, signal) => {
    out.end();
    err.end();
    if (managedRunner?.child?.pid === child.pid) {
      managedRunner = null;
    }
    console.log(`R4 local runner exited: pid=${child.pid} code=${code} signal=${signal}`);
  });

  return {
    ok: true,
    pid: child.pid,
    runner: RUNNER_NAME,
    started: true,
  };
}

async function stopRunner() {
  const processes = await findRunnerProcesses();
  for (const processInfo of processes) {
    try {
      process.kill(processInfo.pid);
    } catch {
      // The process may already have exited.
    }
  }

  if (managedRunner) {
    managedRunner = null;
  }

  return {
    ok: true,
    runner: RUNNER_NAME,
    stopped: processes.map((processInfo) => processInfo.pid),
  };
}

async function fetchTaskSnapshot() {
  try {
    const dreams = await fetchRecentDreams();
    const jobs = dreams.length ? await fetchJobsForDreams(dreams.map((dream) => dream.id)) : [];
    const jobsByDream = groupJobsByDream(jobs);
    const usersById = await fetchUsersById([...new Set(dreams.map((dream) => dream.user_id).filter(Boolean))]);
    const counts = countDreamStatuses(dreams);
    const rows = dreams.map((dream) => {
      const dreamJobs = jobsByDream.get(dream.id) || [];
      const gameJob = dreamJobs.find((job) => job.stage === "game") || null;
      const insightsJob = dreamJobs.find((job) => job.stage === "insights") || null;
      const user = usersById.get(dream.user_id) || fallbackUser(dream.user_id);
      return {
        createdAt: dream.created_at,
        dreamId: dream.id,
        errorMessage: dream.error_message || "",
        game: summarizeJob(gameJob),
        hasBundle: Boolean(dream.spec_json || dream.extension_source),
        hasInsights: Boolean(dream.insights_json),
        inputType: dream.input_type || "",
        insights: summarizeJob(insightsJob),
        status: dream.status || "",
        title: dream.title || "(untitled)",
        updatedAt: dream.updated_at,
        user,
      };
    });

    return {
      counts,
      ok: true,
      rows,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      error: summarizeError(error),
      rows: [],
    };
  }
}

async function fetchRecentDreams() {
  const query = new URLSearchParams({
    select: [
      "id",
      "user_id",
      "title",
      "status",
      "input_type",
      "error_message",
      "spec_json",
      "extension_source",
      "insights_json",
      "created_at",
      "updated_at",
    ].join(","),
    order: "updated_at.desc",
    limit: "30",
  });
  return supabaseRest("GET", `dreams?${query.toString()}`);
}

async function fetchJobsForDreams(dreamIds) {
  const ids = dreamIds.map((id) => `"${id}"`).join(",");
  const query = new URLSearchParams({
    select: [
      "id",
      "dream_id",
      "stage",
      "status",
      "progress",
      "model",
      "input_json",
      "output_json",
      "error_message",
      "started_at",
      "finished_at",
      "created_at",
      "updated_at",
    ].join(","),
    dream_id: `in.(${ids})`,
    order: "created_at.desc",
    limit: "80",
  });
  return supabaseRest("GET", `dream_jobs?${query.toString()}`);
}

async function fetchUsersById(userIds) {
  const users = new Map();
  for (const userId of userIds) {
    const user = await fetchAuthUser(userId).catch(() => null);
    users.set(userId, user || fallbackUser(userId));
  }
  return users;
}

async function fetchAuthUser(userId) {
  const response = await fetch(`${supabase.supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    headers: {
      apikey: supabase.serviceRoleKey,
      authorization: `Bearer ${supabase.serviceRoleKey}`,
      "content-type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error(`Supabase Auth user lookup failed with ${response.status}`);
  }
  const user = await response.json();
  return {
    id: user.id || userId,
    label: usernameFromAuthEmail(user.email) || shortUserId(user.id || userId),
    source: usernameFromAuthEmail(user.email) ? "account" : "user_id",
  };
}

function usernameFromAuthEmail(email) {
  const value = String(email || "").toLowerCase();
  return value.endsWith(ACCOUNT_EMAIL_DOMAIN) ? value.slice(0, -ACCOUNT_EMAIL_DOMAIN.length) : "";
}

function fallbackUser(userId) {
  return {
    id: userId || "",
    label: shortUserId(userId),
    source: "user_id",
  };
}

function shortUserId(userId) {
  const value = String(userId || "");
  return value ? `user:${value.slice(0, 8)}` : "unknown";
}

function groupJobsByDream(jobs) {
  const groups = new Map();
  for (const job of jobs) {
    const list = groups.get(job.dream_id) || [];
    list.push(job);
    groups.set(job.dream_id, list);
  }
  return groups;
}

function summarizeJob(job) {
  if (!job) {
    return null;
  }
  const telemetry = job.output_json?.telemetry || null;
  return {
    durationMs: job.output_json?.durationMs ?? job.output_json?.stdout?.durationMs ?? null,
    errorMessage: job.error_message || "",
    finishedAt: job.finished_at || "",
    itemCount: job.output_json?.itemCount ?? null,
    phase: telemetry?.phase || "",
    progress: job.progress ?? null,
    runner: job.output_json?.runner || job.input_json?.runner || "",
    startedAt: job.started_at || "",
    status: job.status || "",
  };
}

function countDreamStatuses(dreams) {
  const counts = {};
  for (const dream of dreams) {
    const status = dream.status || "unknown";
    counts[status] = (counts[status] || 0) + 1;
  }
  return counts;
}

async function readRunnerLogTail() {
  const paths = [
    join(tmpRoot, "r4-local-dashboard-runner.out.log"),
    join(tmpRoot, "r4-local-dashboard-runner.err.log"),
    join(tmpRoot, "local-runner-service.out.log"),
    join(tmpRoot, "local-runner-service.err.log"),
  ];
  const lines = [];
  for (const path of paths) {
    if (!existsSync(path)) {
      continue;
    }
    const content = readFileSync(path, "utf8").split(/\r?\n/u).filter(Boolean);
    for (const line of content.slice(-12)) {
      lines.push(`${path.replace(repoRoot + "\\", "")}: ${line}`);
    }
  }
  return lines.slice(-30);
}

async function findRunnerProcesses() {
  if (process.platform === "win32") {
    return findRunnerProcessesWindows();
  }
  return findRunnerProcessesPosix();
}

async function findRunnerProcessesWindows() {
  const script = [
    "Get-CimInstance Win32_Process -Filter \"name = 'node.exe'\"",
    "| Where-Object { $_.CommandLine -like '*run-r4-local-worker.mjs*' }",
    "| Select-Object ProcessId,CommandLine",
    "| ConvertTo-Json -Depth 3",
  ].join(" ");
  const output = await runCommand("powershell", ["-NoProfile", "-Command", script], { timeoutMs: 10000 });
  if (!output.trim()) {
    return [];
  }
  const parsed = JSON.parse(output);
  const rows = Array.isArray(parsed) ? parsed : [parsed];
  return rows
    .filter((row) => row?.ProcessId)
    .map((row) => ({
      commandLine: String(row.CommandLine || ""),
      pid: Number(row.ProcessId),
    }));
}

async function findRunnerProcessesPosix() {
  const output = await runCommand("ps", ["-eo", "pid=,args="], { timeoutMs: 10000 });
  return output
    .split(/\r?\n/u)
    .filter((line) => line.includes("run-r4-local-worker.mjs"))
    .map((line) => {
      const match = line.trim().match(/^(\d+)\s+(.+)$/u);
      return match ? { commandLine: match[2], pid: Number(match[1]) } : null;
    })
    .filter(Boolean);
}

function runCommand(command, commandArgs, { timeoutMs }) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, commandArgs, {
      cwd: repoRoot,
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`${command} timed out`));
    }, timeoutMs);
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolvePromise(stdout);
      } else {
        reject(new Error(stderr || stdout || `${command} exited with ${code}`));
      }
    });
  });
}

async function supabaseRest(method, path, body) {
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

async function fetchJson(url, { timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(text || `HTTP ${response.status}`);
    }
    return JSON.parse(text);
  } finally {
    clearTimeout(timeout);
  }
}

function readLocalEnv() {
  const loaded = {};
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
      loaded[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim().replace(/^["']|["']$/gu, "");
    }
  }
  return { ...loaded, ...process.env };
}

function getSupabaseConfig(localEnv) {
  const supabaseUrl = String(localEnv.SUPABASE_URL || "").replace(/\/+$/u, "");
  const serviceRoleKey = String(localEnv.SUPABASE_SERVICE_ROLE_KEY || "");
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }
  return { serviceRoleKey, supabaseUrl };
}

function sendJson(response, value, status = 200) {
  response.writeHead(status, {
    "cache-control": "no-store",
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(value));
}

function sendHtml(response, value) {
  response.writeHead(200, {
    "cache-control": "no-store",
    "content-type": "text/html; charset=utf-8",
  });
  response.end(value);
}

function openBrowser(url) {
  if (process.platform === "win32") {
    const child = spawn("cmd", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    child.unref();
    return;
  }
  const command = process.platform === "darwin" ? "open" : "xdg-open";
  const child = spawn(command, [url], {
    detached: true,
    stdio: "ignore",
  });
  child.unref();
}

function renderDashboardHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>R4 Local Runner</title>
  <style>
    :root {
      color-scheme: dark;
      font-family: Inter, "Segoe UI", system-ui, sans-serif;
      background: #0f1115;
      color: #eef1f6;
    }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #0f1115; }
    .shell { max-width: 1280px; margin: 0 auto; padding: 24px; }
    header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 22px; }
    h1 { margin: 0 0 6px; font-size: 24px; font-weight: 650; letter-spacing: 0; }
    .subtle { color: #9aa3b2; font-size: 13px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button {
      border: 1px solid #303744;
      background: #191d25;
      color: #f5f7fb;
      border-radius: 6px;
      padding: 9px 12px;
      font-size: 13px;
      cursor: pointer;
    }
    button.primary { background: #d7e35f; color: #11140d; border-color: #d7e35f; }
    button.danger { background: #3a1d22; border-color: #71323c; color: #ffd9df; }
    button:disabled { opacity: .5; cursor: wait; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
    .panel {
      border: 1px solid #252b35;
      background: #151922;
      border-radius: 8px;
      padding: 14px;
    }
    .panel h2 { margin: 0 0 10px; font-size: 13px; color: #cdd3de; font-weight: 600; }
    .metric { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; line-height: 1.8; }
    .value { color: #f6f8fb; text-align: right; overflow-wrap: anywhere; }
    .audit-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
    .audit-card { border: 1px solid #252b35; background: #10141b; border-radius: 6px; padding: 10px; min-height: 86px; }
    .audit-label { color: #9aa3b2; font-size: 12px; margin-bottom: 6px; }
    .audit-number { color: #f6f8fb; font-size: 22px; font-weight: 650; line-height: 1.2; }
    .audit-detail { color: #9aa3b2; font-size: 12px; margin-top: 4px; overflow-wrap: anywhere; }
    .audit-columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
    .audit-list { border-top: 1px solid #252b35; padding-top: 10px; }
    .audit-list h3 { margin: 0 0 8px; font-size: 12px; color: #cdd3de; font-weight: 600; }
    .inline-pills { display: flex; gap: 6px; flex-wrap: wrap; }
    .mini-list { display: grid; gap: 6px; color: #c4ccd8; font-size: 12px; }
    .mini-row { display: flex; justify-content: space-between; gap: 10px; border-bottom: 1px solid #222833; padding-bottom: 6px; }
    .mini-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .mini-row span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mini-row span:last-child { color: #9aa3b2; flex: 0 0 auto; }
    .task-progress-cell { width: 78px; }
    .task-ring { position: relative; width: 54px; height: 54px; }
    .task-ring svg { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }
    .task-ring circle {
      fill: none;
      stroke: rgba(148, 163, 184, 0.24);
      stroke-dasharray: 16 84;
      stroke-linecap: round;
      stroke-width: 9;
    }
    .task-ring circle:nth-child(1) { stroke-dashoffset: 0; }
    .task-ring circle:nth-child(2) { stroke-dashoffset: -20; }
    .task-ring circle:nth-child(3) { stroke-dashoffset: -40; }
    .task-ring circle:nth-child(4) { stroke-dashoffset: -60; }
    .task-ring circle:nth-child(5) { stroke-dashoffset: -80; }
    .task-ring circle[data-state="active"] { stroke: #38bdf8; }
    .task-ring circle[data-state="done"] { stroke: #22c55e; }
    .task-ring circle[data-state="error"] { stroke: #ef4444; }
    .task-ring-label {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: #f8fafc;
      font-size: 11px;
      font-weight: 800;
    }
    .ok { color: #9de3bd; }
    .bad { color: #ff9faf; }
    .warn { color: #f4d06f; }
    .tasks { overflow: hidden; padding: 0; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #252b35; text-align: left; vertical-align: top; }
    th { color: #9aa3b2; font-weight: 600; background: #11151c; position: sticky; top: 0; }
    td.title { min-width: 260px; }
    .pill { display: inline-flex; align-items: center; min-height: 22px; padding: 2px 8px; border-radius: 999px; background: #222936; color: #dbe1eb; font-size: 12px; }
    .pill.ready { background: #163224; color: #9de3bd; }
    .pill.failed { background: #3a1d22; color: #ffb3be; }
    .pill.running { background: #342d17; color: #f4d06f; }
    .pill.queued { background: #202a3f; color: #aac8ff; }
    pre { margin: 0; white-space: pre-wrap; word-break: break-word; color: #adb7c7; font-size: 12px; line-height: 1.45; max-height: 260px; overflow: auto; }
    .wide { grid-column: 1 / -1; }
    @media (max-width: 900px) {
      .shell { padding: 16px; }
      header { display: block; }
      .actions { margin-top: 14px; }
      .grid { grid-template-columns: 1fr; }
      .audit-grid, .audit-columns { grid-template-columns: 1fr; }
      table { min-width: 900px; }
      .tasks { overflow-x: auto; }
    }
  </style>
</head>
<body>
  <main class="shell">
    <header>
      <div>
        <h1>R4 Local Runner</h1>
        <div class="subtle" id="updated">正在读取状态</div>
      </div>
      <div class="actions">
        <button class="primary" id="start">启动 Runner</button>
        <button id="restart">重启 Runner</button>
        <button class="danger" id="stop">停止 Runner</button>
        <button id="refresh">刷新</button>
      </div>
    </header>
    <section class="grid">
    <article class="panel">
      <h2>Runner</h2>
      <div class="metric"><span>状态</span><span class="value" id="runnerState">-</span></div>
      <div class="metric"><span>PID</span><span class="value" id="runnerPid">-</span></div>
      <div class="metric"><span>并行</span><span class="value" id="runnerConcurrency">-</span></div>
      <div class="metric"><span>生成器</span><span class="value" id="generatorMode">-</span></div>
      <div class="metric"><span>hash</span><span class="value" id="generatorHash">-</span></div>
      <div class="metric"><span>模式</span><span class="value" id="runnerMode">-</span></div>
    </article>
      <article class="panel">
        <h2>Cloudflare</h2>
        <div class="metric"><span>连接</span><span class="value" id="cloudflareState">-</span></div>
        <div class="metric"><span>commit</span><span class="value" id="cloudflareCommit">-</span></div>
        <div class="metric"><span>耗时</span><span class="value" id="cloudflareMs">-</span></div>
      </article>
      <article class="panel">
        <h2>Supabase</h2>
        <div class="metric"><span>连接</span><span class="value" id="supabaseState">-</span></div>
        <div class="metric"><span>耗时</span><span class="value" id="supabaseMs">-</span></div>
        <div class="metric"><span>service role</span><span class="value" id="serviceRole">-</span></div>
      </article>
      <article class="panel">
        <h2>队列</h2>
        <div class="metric"><span>queued</span><span class="value" id="countQueued">0</span></div>
        <div class="metric"><span>running</span><span class="value" id="countRunning">0</span></div>
        <div class="metric"><span>failed</span><span class="value" id="countFailed">0</span></div>
      </article>
      <article class="panel wide">
        <h2>Supabase 数据体检</h2>
        <div class="audit-grid">
          <div class="audit-card">
            <div class="audit-label">连接 / 耗时</div>
            <div class="audit-number" id="auditState">-</div>
            <div class="audit-detail" id="auditMs">-</div>
          </div>
          <div class="audit-card">
            <div class="audit-label">估算大字段</div>
            <div class="audit-number" id="auditTotalMb">-</div>
            <div class="audit-detail" id="auditBreakdown">-</div>
          </div>
          <div class="audit-card">
            <div class="audit-label">dreams / jobs</div>
            <div class="audit-number" id="auditRows">-</div>
            <div class="audit-detail" id="auditRowsDetail">-</div>
          </div>
          <div class="audit-card">
            <div class="audit-label">Auth / Storage</div>
            <div class="audit-number" id="auditAuthStorage">-</div>
            <div class="audit-detail" id="auditStorageDetail">-</div>
          </div>
          <div class="audit-card">
            <div class="audit-label">残留运行</div>
            <div class="audit-number" id="auditStale">-</div>
            <div class="audit-detail" id="auditStaleDetail">-</div>
          </div>
        </div>
        <div class="audit-columns">
          <div class="audit-list">
            <h3>状态分布</h3>
            <div class="inline-pills" id="auditDistributions"></div>
          </div>
          <div class="audit-list">
            <h3>最大记录</h3>
            <div class="mini-list" id="auditLargest"></div>
          </div>
        </div>
      </article>
      <article class="panel tasks wide">
        <table>
          <thead>
            <tr>
              <th>状态</th>
              <th>进度</th>
              <th>账号</th>
              <th>标题</th>
              <th>Dream</th>
              <th>Game</th>
              <th>Insights</th>
              <th>更新时间</th>
            </tr>
          </thead>
          <tbody id="taskRows"></tbody>
        </table>
      </article>
      <article class="panel wide">
        <h2>日志</h2>
        <pre id="logs"></pre>
      </article>
    </section>
  </main>
  <script>
    const els = {
      auditAuthStorage: document.querySelector("#auditAuthStorage"),
      auditBreakdown: document.querySelector("#auditBreakdown"),
      auditDistributions: document.querySelector("#auditDistributions"),
      auditLargest: document.querySelector("#auditLargest"),
      auditMs: document.querySelector("#auditMs"),
      auditRows: document.querySelector("#auditRows"),
      auditRowsDetail: document.querySelector("#auditRowsDetail"),
      auditStale: document.querySelector("#auditStale"),
      auditStaleDetail: document.querySelector("#auditStaleDetail"),
      auditState: document.querySelector("#auditState"),
      auditStorageDetail: document.querySelector("#auditStorageDetail"),
      auditTotalMb: document.querySelector("#auditTotalMb"),
      cloudflareCommit: document.querySelector("#cloudflareCommit"),
      cloudflareMs: document.querySelector("#cloudflareMs"),
      cloudflareState: document.querySelector("#cloudflareState"),
      countFailed: document.querySelector("#countFailed"),
      countQueued: document.querySelector("#countQueued"),
      countRunning: document.querySelector("#countRunning"),
      logs: document.querySelector("#logs"),
      refresh: document.querySelector("#refresh"),
      generatorHash: document.querySelector("#generatorHash"),
      generatorMode: document.querySelector("#generatorMode"),
      restart: document.querySelector("#restart"),
      runnerMode: document.querySelector("#runnerMode"),
      runnerConcurrency: document.querySelector("#runnerConcurrency"),
      runnerPid: document.querySelector("#runnerPid"),
      runnerState: document.querySelector("#runnerState"),
      serviceRole: document.querySelector("#serviceRole"),
      start: document.querySelector("#start"),
      stop: document.querySelector("#stop"),
      supabaseMs: document.querySelector("#supabaseMs"),
      supabaseState: document.querySelector("#supabaseState"),
      taskRows: document.querySelector("#taskRows"),
      updated: document.querySelector("#updated"),
    };

    els.start.addEventListener("click", () => mutate("/api/runner/start"));
    els.stop.addEventListener("click", () => mutate("/api/runner/stop"));
    els.restart.addEventListener("click", () => mutate("/api/runner/restart"));
    els.refresh.addEventListener("click", refresh);

    refresh();
    setInterval(refresh, 5000);

    async function mutate(path) {
      setBusy(true);
      try {
        await fetch(path, { method: "POST" });
        await refresh();
      } finally {
        setBusy(false);
      }
    }

    async function refresh() {
      const response = await fetch("/api/status", { cache: "no-store" });
      const data = await response.json();
      render(data);
    }

    function render(data) {
      const runner = data.runner || {};
      const generator = data.generator || {};
      const cloudflare = data.cloudflare || {};
      const supabase = data.supabase || {};
      const audit = data.supabaseAudit || {};
      const counts = data.tasks?.counts || {};
      const rows = data.tasks?.rows || [];

      els.updated.textContent = "最后刷新 " + new Date().toLocaleTimeString();
      els.runnerState.innerHTML = statusText(runner.running);
      els.runnerPid.textContent = (runner.processes || []).map((item) => item.pid).join(", ") || "-";
      els.runnerConcurrency.textContent = String(runner.concurrency || data.env?.r4LocalRunnerConcurrency || "-");
      els.generatorMode.innerHTML = generator.matchesOldStable ? '<span class="ok">old-stable</span>' : '<span class="warn">' + escapeHtml(generator.mode || "-") + "</span>";
      els.generatorHash.textContent = generator.hash ? generator.hash.replace("sha256:", "").slice(0, 12) : "-";
      els.generatorHash.title = generator.path || "";
      els.runnerMode.textContent = data.env?.r4RunnerMode || "local";
      els.cloudflareState.innerHTML = statusText(cloudflare.ok);
      els.cloudflareCommit.textContent = cloudflare.version?.commit ? cloudflare.version.commit.slice(0, 8) : "-";
      els.cloudflareMs.textContent = cloudflare.durationMs == null ? "-" : cloudflare.durationMs + "ms";
      els.supabaseState.innerHTML = statusText(supabase.ok);
      els.supabaseMs.textContent = supabase.durationMs == null ? "-" : supabase.durationMs + "ms";
      els.serviceRole.innerHTML = statusText(data.env?.supabaseServiceRoleKey);
      els.countQueued.textContent = counts.queued || 0;
      els.countRunning.textContent = (counts.game_running || 0) + (counts.insights_running || 0) + (counts.brief_running || 0);
      els.countFailed.textContent = counts.failed || 0;
      els.logs.textContent = (data.logTail || []).join("\\n") || "暂无日志";
      renderSupabaseAudit(audit);

      els.taskRows.innerHTML = rows.map((row) => {
        const statusClass = row.status === "ready" ? "ready" : row.status === "failed" ? "failed" : row.status === "queued" ? "queued" : row.status.includes("running") ? "running" : "";
        return \`<tr>
          <td><span class="pill \${statusClass}">\${escapeHtml(row.status)}</span></td>
          <td class="task-progress-cell">\${renderTaskRing(row)}</td>
          <td><strong>\${escapeHtml(row.user?.label || "-")}</strong><br><span class="subtle">\${escapeHtml(row.user?.source || "")}</span></td>
          <td class="title">\${escapeHtml(row.title)}</td>
          <td><code>\${escapeHtml(row.dreamId.slice(0, 8))}</code><br>\${escapeHtml(row.inputType || "")}</td>
          <td>\${renderJob(row.game, row.hasBundle)}</td>
          <td>\${renderJob(row.insights, row.hasInsights)}</td>
          <td>\${formatTime(row.updatedAt)}</td>
        </tr>\`;
      }).join("");
    }

    function renderSupabaseAudit(audit) {
      if (!audit.ok) {
        els.auditState.innerHTML = '<span class="bad">error</span>';
        els.auditMs.textContent = audit.error || "-";
        els.auditTotalMb.textContent = "-";
        els.auditBreakdown.textContent = "-";
        els.auditRows.textContent = "-";
        els.auditRowsDetail.textContent = "-";
        els.auditAuthStorage.textContent = "-";
        els.auditStorageDetail.textContent = "-";
        els.auditStale.textContent = "-";
        els.auditStaleDetail.textContent = "-";
        els.auditDistributions.textContent = audit.error || "Supabase audit failed.";
        els.auditLargest.textContent = "-";
        return;
      }

      const counts = audit.tableCounts || {};
      const distributions = audit.distributions || {};
      const estimate = audit.storageEstimate || {};
      const storage = audit.storage || {};
      const authUsers = audit.authUsers || {};
      const staleDreams = audit.stale?.gameRunningWithoutBundle || [];
      const runningJobs = audit.stale?.runningJobs || [];
      const staleTotal = staleDreams.length + runningJobs.length;

      els.auditState.innerHTML = statusText(true);
      els.auditMs.textContent = audit.durationMs == null ? "-" : audit.durationMs + "ms";
      els.auditTotalMb.textContent = formatMb(estimate.totalMb);
      els.auditBreakdown.textContent = "dreams " + formatMb(estimate.dreamsTotalMb) + " / jobs " + formatMb(estimate.dreamJobsTotalMb);
      els.auditRows.textContent = String(counts.dreams ?? 0) + " / " + String(counts.dream_jobs ?? 0);
      els.auditRowsDetail.textContent = "scores " + String(counts.dream_scores ?? 0) + " / profiles " + String(counts.profiles ?? 0);
      els.auditAuthStorage.textContent = String(authUsers.count ?? "-") + " / " + String(storage.bucketCount ?? "-");
      els.auditStorageDetail.textContent = storage.error ? storage.error : "users / buckets";
      els.auditStale.textContent = String(staleTotal);
      els.auditStale.className = "audit-number " + (staleTotal ? "warn" : "ok");
      els.auditStaleDetail.textContent = "dreams " + staleDreams.length + " / jobs " + runningJobs.length;
      els.auditDistributions.innerHTML = [
        renderDistribution("dream", distributions.dreamsByStatus),
        renderDistribution("input", distributions.dreamsByInputType),
        renderDistribution("job", distributions.jobsByStatus),
        renderDistribution("stage", distributions.jobsByStage),
      ].join("");
      els.auditLargest.innerHTML = renderLargestRows(audit);
    }

    function renderDistribution(label, value) {
      const entries = Object.entries(value || {});
      if (!entries.length) {
        return "";
      }
      return entries.map(([key, count]) => (
        '<span class="pill">' + escapeHtml(label + ":" + key + " " + count) + "</span>"
      )).join("");
    }

    function renderLargestRows(audit) {
      const dreamRows = (audit.largestDreams || []).slice(0, 3).map((row) => ({
        detail: row.largestField || "field",
        label: "dream " + row.title,
        size: row.totalMb,
      }));
      const jobRows = (audit.largestJobs || []).slice(0, 3).map((row) => ({
        detail: (row.stage || "job") + " " + (row.status || ""),
        label: "job " + String(row.dreamId || row.id || "").slice(0, 8),
        size: row.totalMb,
      }));
      const rows = [...dreamRows, ...jobRows].sort((a, b) => Number(b.size || 0) - Number(a.size || 0)).slice(0, 5);
      if (!rows.length) {
        return "-";
      }
      return rows.map((row) => (
        '<div class="mini-row"><span title="' + escapeHtml(row.label) + '">' + escapeHtml(row.label)
        + '</span><span>' + formatMb(row.size) + " · " + escapeHtml(row.detail) + "</span></div>"
      )).join("");
    }

    function renderTaskRing(row) {
      const view = buildTaskProgressView(row);
      const segments = ["brief", "queue", "game", "write", "insights"].map((step) => (
        '<circle data-state="' + escapeHtml(view.steps[step] || "pending") + '" cx="60" cy="60" r="48" pathLength="100"></circle>'
      )).join("");
      return '<div class="task-ring" title="' + escapeHtml(view.label) + '">'
        + '<svg viewBox="0 0 120 120" aria-hidden="true">' + segments + "</svg>"
        + '<span class="task-ring-label">' + escapeHtml(String(view.percent)) + "%</span>"
        + "</div>";
    }

    function buildTaskProgressView(row) {
      const steps = {
        brief: "done",
        queue: row.status === "queued" ? "active" : "done",
        game: "pending",
        write: "pending",
        insights: "pending",
      };

      if (row.game) {
        steps.queue = "done";
        steps.game = stateFromJob(row.game);
      }
      if (row.hasBundle) {
        steps.game = "done";
        steps.write = "done";
      } else if (row.game?.phase === "ready_write_started") {
        steps.write = "active";
      }
      if (row.insights) {
        steps.insights = stateFromJob(row.insights);
      }
      if (row.hasInsights) {
        steps.insights = "done";
      }
      if (row.status === "failed" && !row.hasBundle) {
        steps.game = "error";
      }

      const doneCount = Object.values(steps).filter((state) => state === "done").length;
      const hasActive = Object.values(steps).some((state) => state === "active");
      const hasError = Object.values(steps).some((state) => state === "error");
      const percent = row.status === "ready" && row.hasInsights
        ? 100
        : hasError
          ? 100
          : Math.min(99, doneCount * 20 + (hasActive ? 10 : 0));

      return {
        label: [
          "DreamBrief",
          labelForStep("queue", steps.queue),
          labelForStep("game", steps.game),
          labelForStep("write", steps.write),
          labelForStep("insights", steps.insights),
        ].join(" / "),
        percent,
        steps,
      };
    }

    function stateFromJob(job) {
      if (!job) {
        return "pending";
      }
      if (job.status === "succeeded") {
        return "done";
      }
      if (job.status === "failed") {
        return "error";
      }
      if (job.status === "queued" || job.status === "running") {
        return "active";
      }
      return "pending";
    }

    function labelForStep(step, state) {
      const names = {
        game: "R4",
        insights: "银字",
        queue: "队列",
        write: "写回",
      };
      return (names[step] || step) + ":" + state;
    }

    function renderJob(job, hasOutput) {
      if (!job) {
        return hasOutput ? '<span class="pill ready">ready</span>' : "-";
      }
      const cls = job.status === "succeeded" ? "ready" : job.status === "failed" ? "failed" : "running";
      const duration = job.durationMs == null ? "" : "<br>" + Math.round(job.durationMs / 1000) + "s";
      const runner = job.runner ? "<br>" + escapeHtml(job.runner) : "";
      return \`<span class="pill \${cls}">\${escapeHtml(job.status)}</span>\${duration}\${runner}\`;
    }

    function statusText(ok) {
      return ok ? '<span class="ok">connected</span>' : '<span class="bad">offline</span>';
    }

    function formatMb(value) {
      const number = Number(value);
      return Number.isFinite(number) ? number.toFixed(3) + " MB" : "-";
    }

    function formatTime(value) {
      if (!value) return "-";
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
    }

    function escapeHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      }[char]));
    }

    function setBusy(busy) {
      for (const button of [els.start, els.stop, els.restart, els.refresh]) {
        button.disabled = busy;
      }
    }
  </script>
</body>
</html>`;
}

function hashFile(path) {
  return `sha256:${createHash("sha256").update(readFileSync(path, "utf8"), "utf8").digest("hex")}`;
}

function displayPath(path) {
  return path.startsWith(repoRoot + "\\")
    ? path.replace(repoRoot + "\\", "").replace(/\\/gu, "/")
    : path.replace(/\\/gu, "/");
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function summarizeError(error) {
  return error?.message || String(error || "Unknown error");
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }
    const key = item.slice(2);
    if (["help", "no-auto-start", "open"].includes(key)) {
      parsed[key] = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}
