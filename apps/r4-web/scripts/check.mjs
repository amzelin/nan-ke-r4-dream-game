import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  "public/index.html",
  "public/login.html",
  "public/dreams.html",
  "public/new.html",
  "public/play.html",
  "public/health.html",
  "public/src/index.js",
  "public/src/config.js",
  "public/src/supabase.js",
  "public/src/api.js",
  "public/src/login.js",
  "public/src/dreams.js",
  "public/src/new-dream.js",
  "public/src/play.js",
  "public/src/health.js",
  "wrangler.toml",
  "public/vendor/r4-runtime/backends/canvas/canvas-backend.js",
  "public/vendor/r4-runtime/capabilities/interaction-hints.js",
  "public/vendor/r4-runtime/capabilities/visual-reactions.js",
  "public/vendor/r4-runtime/runtime/input.js",
  "public/vendor/r4-runtime/runtime/insights.js",
  "public/vendor/r4-runtime/runtime/loop.js",
  "public/vendor/r4-runtime/runtime/player-skin-host.js",
  "public/vendor/r4-runtime/runtime/world.js",
  "public/vendor/r4-runtime/schema/dream-insights-schema.js",
  "public/vendor/r4-runtime/schema/validate-r4.js",
  "scripts/run-r4-generation-from-dream.mjs",
  "scripts/run-r4-local-dashboard.mjs",
  "scripts/run-r4-local-worker.mjs",
  "scripts/run-r4-online-flow.mjs",
  "scripts/sync-r4-runtime.mjs",
  "functions/api/config.js",
  "functions/api/health.js",
  "functions/api/me.js",
  "functions/api/dreams/index.js",
  "functions/api/dreams/[dreamId].js",
  "functions/api/internal/r4-engine-dry-run.js",
  "functions/_shared/http.js",
  "functions/_shared/supabase.js",
  "functions/_shared/supabase-service.js",
  "functions/_shared/version.js",
  "functions/_shared/dream-brief.js",
  "functions/_shared/dream-brief-llm.js",
];

for (const file of requiredFiles) {
  statSync(join(root, file));
}

const browserFiles = [
  "public/index.html",
  "public/login.html",
  "public/dreams.html",
  "public/new.html",
  "public/play.html",
  "public/health.html",
  "public/src/config.js",
  "public/src/supabase.js",
  "public/src/api.js",
  "public/src/login.js",
  "public/src/dreams.js",
  "public/src/new-dream.js",
  "public/src/play.js",
  "public/src/health.js",
];

const forbiddenBrowserPatterns = [
  /SUPABASE_SERVICE_ROLE_KEY/iu,
  /RIGHTCODE_API_KEY/iu,
  /TEXT_API_KEY/iu,
  /OPENAI_API_KEY/iu,
  /DEEPSEEK_API_KEY/iu,
  /R4_LLM_API_KEY/iu,
];

for (const file of browserFiles) {
  const source = readFileSync(join(root, file), "utf8");
  for (const pattern of forbiddenBrowserPatterns) {
    if (pattern.test(source)) {
      throw new Error(`Forbidden browser token ${pattern} found in ${file}`);
    }
  }
}

const dreamsApi = readFileSync(join(root, "functions/api/dreams/index.js"), "utf8");
if (!dreamsApi.includes("user_id")) {
  throw new Error("Dream list API must query by user_id.");
}

if (!dreamsApi.includes("onRequestPost") || !dreamsApi.includes("brief_json") || !dreamsApi.includes("input_type")) {
  throw new Error("Dream create API must support DreamBrief writes.");
}

if (!dreamsApi.includes("normalizeDrawingInput") || !dreamsApi.includes('"drawing"') || !dreamsApi.includes("drawing?.metadata")) {
  throw new Error("Dream create API must support drawing input metadata without storing image data.");
}

if (!dreamsApi.includes("R4_DREAM_QUEUE") || !dreamsApi.includes("dream remains queued for an external runner")) {
  throw new Error("Dream create API must enqueue to R4_DREAM_QUEUE only as an optional runner path.");
}
if (!dreamsApi.includes("R4_RUNNER_MODE") || !dreamsApi.includes("normalizeRunnerMode")) {
  throw new Error("Dream create API must support external runner mode without enqueueing Cloudflare Queue.");
}

const localWorker = readFileSync(join(root, "scripts/run-r4-local-worker.mjs"), "utf8");
if (!localWorker.includes("local-node-runner-v1") || !localWorker.includes("generateDreamInsights") || !localWorker.includes("run-r4-generation-from-dream.mjs") || !localWorker.includes("--dream-id <uuid>")) {
  throw new Error("Local runner worker must process queued dreams through R4 game generation and insights.");
}
if (!localWorker.includes("DEFAULT_CONCURRENCY = 3") || !localWorker.includes("mapWithConcurrency") || !localWorker.includes("--concurrency 3 --limit 3")) {
  throw new Error("Local runner worker must default to bounded parallel generation with concurrency 3.");
}
if (!localWorker.includes("--backfill-insights") || !localWorker.includes("fetchReadyDreamsMissingInsights") || !localWorker.includes("insights_json: \"is.null\"")) {
  throw new Error("Local runner worker must backfill recent ready dreams that are missing silver text insights.");
}
const localGeneration = readFileSync(join(root, "scripts/run-r4-generation-from-dream.mjs"), "utf8");
if (!localGeneration.includes("old-stable-local-generator") || !localGeneration.includes("6e38902057ab386d1c6e41518875c0b559d5bbe271a32202b0da72840b4a555c") || !localGeneration.includes("R4_LOCAL_GENERATOR_SCRIPT")) {
  throw new Error("Local runner generation bridge must prefer the old stable 6E3890 R4 generator without touching Cloudflare runner code.");
}
const localDashboard = readFileSync(join(root, "scripts/run-r4-local-dashboard.mjs"), "utf8");
if (!localDashboard.includes("R4 Local Runner") || !localDashboard.includes("/api/runner/start") || !localDashboard.includes("/api/status") || !localDashboard.includes("SUPABASE_SERVICE_ROLE_KEY") || !localDashboard.includes("user_id") || !localDashboard.includes("usernameFromAuthEmail")) {
  throw new Error("Local runner dashboard must expose a local status UI without browser-side secrets.");
}
if (!localDashboard.includes("DEFAULT_RUNNER_CONCURRENCY = 3") || !localDashboard.includes("--concurrency") || !localDashboard.includes("runnerConcurrency")) {
  throw new Error("Local runner dashboard must start and display the bounded concurrency 3 worker.");
}
if (!localDashboard.includes("--backfill-insights") || !localDashboard.includes("--insights-backfill-hours")) {
  throw new Error("Local runner dashboard must start the worker with recent silver text backfill enabled.");
}
if (!localDashboard.includes("oldStableR4ScriptHash") || !localDashboard.includes("generatorMode") || !localDashboard.includes("generatorHash")) {
  throw new Error("Local runner dashboard must show the active local R4 generator source and hash.");
}

const dreamBriefLlm = readFileSync(join(root, "functions/_shared/dream-brief-llm.js"), "utf8");
if (!dreamBriefLlm.includes("input_image") || !dreamBriefLlm.includes("image_url") || !dreamBriefLlm.includes("绘画输入补充要求")) {
  throw new Error("DreamBrief LLM must send drawing inputs as vision payloads.");
}

const newDreamHtml = readFileSync(join(root, "public/new.html"), "utf8");
const newDreamJs = readFileSync(join(root, "public/src/new-dream.js"), "utf8");
if (!newDreamJs.includes("canvas.toDataURL") || !newDreamJs.includes('inputType: "drawing"')) {
  throw new Error("New dream page must support drawing submission.");
}
if (!newDreamHtml.includes("submit-progress") || !newDreamJs.includes("startSubmitProgress")) {
  throw new Error("New dream page must show DreamBrief submission progress while waiting for the LLM.");
}

const wranglerConfig = readFileSync(join(root, "wrangler.toml"), "utf8");
if (!wranglerConfig.includes("R4_DREAM_QUEUE") || !wranglerConfig.includes("nanke-r4-dreams-preview")) {
  throw new Error("Pages Wrangler config must define the preview R4_DREAM_QUEUE producer binding.");
}
if (!wranglerConfig.includes("R4_RUNNER_MODE") || !wranglerConfig.includes('"external"')) {
  throw new Error("Pages preview config must keep R4_RUNNER_MODE=external for local/external runner tests.");
}

const dreamDetailApi = readFileSync(join(root, "functions/api/dreams/[dreamId].js"), "utf8");
if (!dreamDetailApi.includes("spec_json") || !dreamDetailApi.includes("extension_source") || !dreamDetailApi.includes("insights_json") || !dreamDetailApi.includes("brief_json") || !dreamDetailApi.includes("input_json")) {
  throw new Error("Dream detail API must expose DreamBrief and future R4 bundle fields.");
}
if (!dreamDetailApi.includes("dream_jobs") || !dreamDetailApi.includes("output_json") || !dreamDetailApi.includes("DREAM_JOB_SELECT")) {
  throw new Error("Dream detail API must expose owned dream job progress and telemetry.");
}

const playSource = readFileSync(join(root, "public/src/play.js"), "utf8");
const playHtml = readFileSync(join(root, "public/play.html"), "utf8");
if (!playSource.includes("initializeDreamInsights") || !playSource.includes("dream.insights_json")) {
  throw new Error("Play page must initialize optional dream insights before starting R4 runtime.");
}
if (!playSource.includes("updateInteractionHints") || !playSource.includes("capabilities/interaction-hints.js")) {
  throw new Error("Play page must run R4 interaction hint material sweeps through the mirrored runtime.");
}
if (!playSource.includes("DREAM_REFRESH_INTERVAL_MS") || !playSource.includes("scheduleDreamRefresh")) {
  throw new Error("Play page must auto-refresh while waiting for queued R4 bundles.");
}
if (!playHtml.includes("generation-progress") || !playSource.includes("getJobTelemetry") || !playSource.includes("describeTelemetryPhase")) {
  throw new Error("Play page must show R4 job progress and LLM telemetry phases.");
}
if (!playSource.includes("R4_CONTROL_BINDINGS") || !playSource.includes("initializeTouchControls") || !playSource.includes("initializeOrientationGuide")) {
  throw new Error("Play page must keep mobile touch controls behind the shared R4 action bridge.");
}
if (!playHtml.includes("data-r4-action=\"moveLeft\"") || !playHtml.includes("data-r4-action=\"moveDown\"") || !playHtml.includes("data-r4-action=\"jump\"") || !playHtml.includes("orientation-hint")) {
  throw new Error("Play page must expose mobile landscape controls and portrait orientation guidance.");
}

const healthApi = readFileSync(join(root, "functions/api/health.js"), "utf8");
if (healthApi.includes("SERVICE_ROLE") || healthApi.includes("RIGHTCODE") || healthApi.includes("LLM")) {
  throw new Error("Health API must only check public deployment environment.");
}

console.log("r4-web static checks passed");
