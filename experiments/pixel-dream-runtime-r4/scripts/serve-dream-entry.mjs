import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "../..");
const port = Number(process.argv[2] || process.env.R4_USER_PORT || 4186);

dotenv.config({ path: path.join(repoRoot, ".env") });

const jobs = new Map();
let llmHealthCache = null;

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (request.method === "GET" && url.pathname === "/api/user-dreams/health") {
      writeJson(response, 200, { ok: true, service: "r4-user-dream-entry" });
      return;
    }
    if (request.method === "GET" && url.pathname === "/api/user-dreams/llm-health") {
      await handleLlmHealth(response);
      return;
    }
    if (request.method === "GET" && url.pathname.startsWith("/api/user-dreams/jobs/")) {
      handleGetJob(url, response);
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/user-dreams/generate") {
      await handleGenerateDream(request, response);
      return;
    }
    serveStatic(url, response);
  } catch (error) {
    writeJson(response, 500, {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

server.listen(port, () => {
  console.log(`R4 user dream entry server: http://localhost:${port}/dream-entry.html`);
});

async function handleGenerateDream(request, response) {
  const body = await readJsonBody(request);
  const dream = normalizeDreamText(body?.dream);
  if (dream.length < 4) {
    writeJson(response, 400, { ok: false, error: "Dream text is too short." });
    return;
  }
  if (dream.length > 900) {
    writeJson(response, 400, { ok: false, error: "Dream text is longer than 900 characters." });
    return;
  }

  const mode = body?.mode === "faithful" ? "faithful" : "expanded";
  const job = createGenerationJob(dream, mode);
  jobs.set(job.id, job);
  runFlowRunnerForJob(job);
  writeJson(response, 202, {
    ok: true,
    jobId: job.id,
    ...snapshotJob(job),
  });
}

function createGenerationJob(dream, mode) {
  const run = createRunDescriptor(dream);
  const runDir = path.join(repoRoot, ".tmp", "r4-user-dreams", run.runId);
  const inputDir = path.join(runDir, "inputs");
  mkdirSync(inputDir, { recursive: true });
  writeFileSync(path.join(inputDir, "dream.txt"), dream, "utf8");

  const manifest = createManifest(run, mode);
  const manifestPath = path.join(runDir, "manifest.json");
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return {
    id: run.runId,
    run,
    mode,
    rawCharCount: countChars(dream),
    manifest,
    manifestPath,
    briefDir: path.join(labRoot, "briefs", run.briefSlug),
    gameDir: path.join(labRoot, "generated", run.gameSlug),
    createdAt: new Date().toISOString(),
    startedAt: "",
    endedAt: "",
    status: "queued",
    stages: {
      brief: "pending",
      game: "pending",
      insights: "pending",
    },
    progress: 0,
    error: "",
    result: null,
  };
}

async function runFlowRunnerForJob(job) {
  job.status = "running";
  job.startedAt = new Date().toISOString();
  job.stages.brief = "running";
  job.progress = 8;

  const runnerResult = await runFlowRunner(job.manifestPath);
  updateJobFromFiles(job);
  const parsed = parseRunnerOutput(runnerResult.stdout);
  const sample = parsed?.samples?.[0] || null;
  if (!parsed || runnerResult.code !== 0 || !sample || sample.status !== "ok") {
    job.status = "failed";
    job.error = sample?.error || runnerResult.stderr.trim() || "R4 generation failed.";
    job.endedAt = new Date().toISOString();
    return;
  }

  job.status = "ok";
  job.stages.brief = "done";
  job.stages.game = "done";
  job.stages.insights = "done";
  job.progress = 100;
  job.endedAt = new Date().toISOString();
  job.result = {
    runId: parsed.runId || job.run.runId,
    slug: sample.gameSlug,
    rawCharCount: sample.rawCharCount,
    normalizedCharCount: sample.normalizedCharCount,
    scenes: sample.scenes,
    repairUsed: sample.repairUsed,
    runWallMs: parsed.runWallMs,
    group: parsed.mounted?.group || job.manifest.group,
  };
}

function handleGetJob(url, response) {
  const id = decodeURIComponent(url.pathname.slice("/api/user-dreams/jobs/".length));
  const job = jobs.get(id);
  if (!job) {
    writeJson(response, 404, { ok: false, error: "Unknown job." });
    return;
  }
  updateJobFromFiles(job);
  writeJson(response, 200, {
    ok: true,
    ...snapshotJob(job),
  });
}

function snapshotJob(job) {
  return {
    status: job.status,
    id: job.id,
    stages: job.stages,
    progress: job.progress,
    error: job.error || null,
    result: job.result,
    rawCharCount: job.rawCharCount,
    createdAt: job.createdAt,
    startedAt: job.startedAt || null,
    endedAt: job.endedAt || null,
  };
}

function updateJobFromFiles(job) {
  if (job.status !== "running" && job.status !== "queued") {
    return;
  }
  const briefDone = existsSync(path.join(job.briefDir, "normalized-dream.txt"));
  const gameDone = existsSync(path.join(job.gameDir, "spec.js")) && existsSync(path.join(job.gameDir, "extension.js"));
  const insightsDone = existsSync(path.join(job.gameDir, "dream-insights.json"));

  job.stages.brief = briefDone ? "done" : "running";
  job.stages.game = briefDone ? (gameDone ? "done" : "running") : "pending";
  job.stages.insights = gameDone ? (insightsDone ? "done" : "running") : "pending";
  job.progress = calculateProgress(job.stages);
}

function calculateProgress(stages) {
  const weights = { brief: 33, game: 34, insights: 33 };
  let total = 0;
  for (const [stage, weight] of Object.entries(weights)) {
    if (stages[stage] === "done") {
      total += weight;
    } else if (stages[stage] === "running") {
      total += Math.round(weight * 0.45);
    }
  }
  return total;
}

async function handleLlmHealth(response) {
  const now = Date.now();
  if (llmHealthCache && now - llmHealthCache.checkedAtMs < 60000) {
    writeJson(response, llmHealthCache.ok ? 200 : 503, { ...llmHealthCache, cached: true });
    return;
  }
  const result = await probeTextLlm();
  llmHealthCache = { ...result, checkedAtMs: now };
  writeJson(response, result.ok ? 200 : 503, result);
}

async function probeTextLlm() {
  const baseUrl = process.env.R4_USER_TEXT_BASE_URL?.trim() || "https://www.right.codes/codex-pro/v1";
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const model = process.env.R4_USER_TEXT_MODEL?.trim() || "gpt-5.5";
  if (!apiKey) {
    return {
      ok: false,
      providerPath: baseUrl,
      model,
      error: "Missing TEXT_API_KEY or OPENAI_API_KEY.",
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(`${baseUrl.replace(/\/+$/u, "")}/responses`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        input: "Return exactly OK.",
        max_output_tokens: 16,
      }),
      signal: controller.signal,
    });
    return {
      ok: response.ok,
      providerPath: baseUrl,
      model,
      status: response.status,
      durationMs: Date.now() - startedAt,
      error: response.ok ? "" : `HTTP ${response.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      providerPath: baseUrl,
      model,
      durationMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timeout);
  }
}

function createRunDescriptor(dream) {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    "-",
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join("");
  const hash = createHash("sha1").update(`${dream}:${now.toISOString()}`).digest("hex").slice(0, 8);
  const base = `${stamp}-${hash}`;
  return {
    runId: `user-dream-${base}`,
    briefSlug: `brief-user-dream-${base}-gpt55-pro`,
    gameSlug: `r4-user-dream-${base}-gpt55-pro`,
  };
}

function createManifest(run, mode) {
  return {
    runId: run.runId,
    group: `R4 user dream entry - ${formatLocalDate(new Date())}`,
    description: "User-facing R4 dream entry generation. Boundary: calls existing R4 Flow Runner; does not modify runtime, renderer, compiler, prompt, or generated game logic.",
    providerPath: "https://www.right.codes/codex-pro/v1",
    provider: "auto",
    apiMode: "responses",
    model: "gpt-5.5",
    briefMode: mode,
    targetDensity: mode === "expanded" ? "rich" : "compact",
    maxTokens: 22000,
    timeoutMs: 700000,
    repair: "critical",
    concurrency: 1,
    mount: true,
    runTests: false,
    includeInsights: true,
    overwrite: false,
    maxAsciiQuestionMarks: 12,
    samples: [
      {
        id: "user-dream",
        briefSlug: run.briefSlug,
        gameSlug: run.gameSlug,
        rawDreamFile: "inputs/dream.txt",
        label: `user dream / ${run.gameSlug}`,
      },
    ],
  };
}

function runFlowRunner(manifestPath) {
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [
        "experiments/pixel-dream-runtime-r4/scripts/run-r4-flow.mjs",
        "--manifest",
        manifestPath,
      ],
      {
        cwd: repoRoot,
        env: {
          ...process.env,
          TEXT_BASE_URL: "https://www.right.codes/codex-pro/v1",
          TEXT_MODEL: "gpt-5.5",
        },
        windowsHide: true,
      },
    );
    let stdout = "";
    let stderr = "";
    const timeout = setTimeout(() => {
      child.kill();
    }, 740000);
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      clearTimeout(timeout);
      resolve({ code, stdout, stderr });
    });
  });
}

function parseRunnerOutput(stdout) {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return null;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.lastIndexOf("\n{");
    if (start >= 0) {
      return JSON.parse(trimmed.slice(start + 1));
    }
    throw new Error("Could not parse R4 runner output.");
  }
}

function serveStatic(url, response) {
  const pathname = decodeURIComponent(url.pathname);
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(labRoot, safePath);

  if (!filePath.startsWith(labRoot)) {
    writeStatus(response, 403, "Forbidden");
    return;
  }

  if (!existsSync(filePath) && (pathname === "/" || pathname === "")) {
    filePath = path.join(labRoot, "dream-entry.html");
  }

  if (!existsSync(filePath)) {
    writeStatus(response, 404, "Not found");
    return;
  }

  if (statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "dream-entry.html");
  }

  if (!existsSync(filePath)) {
    writeStatus(response, 404, "Not found");
    return;
  }

  const ext = path.extname(filePath);
  response.writeHead(200, {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Content-Type": mimeTypes[ext] || "application/octet-stream",
    Expires: "0",
    Pragma: "no-cache",
  });
  createReadStream(filePath).pipe(response);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 24000) {
        reject(new Error("Request body is too large."));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Request body must be JSON."));
      }
    });
    request.on("error", reject);
  });
}

function normalizeDreamText(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function countChars(value) {
  return [...String(value || "")].length;
}

function writeJson(response, status, payload) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

function writeStatus(response, status, message) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(message);
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatLocalDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
