import { runR4BundleEngine } from "../../../experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs";
import {
  SYNTAX_CHECK_ENGINE,
  checkExtensionSyntax,
  formatSyntaxCheckError,
} from "./syntax-check.js";

const DREAM_SELECT = [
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
].join(",");

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/health") {
      return json({ ok: false, error: "Not found." }, 404);
    }

    return json({
      ok: true,
      runner: "nanke-r4-runner-preview",
      checks: {
        supabaseUrl: Boolean(String(env.SUPABASE_URL || "").trim()),
        supabaseServiceRoleKey: Boolean(String(env.SUPABASE_SERVICE_ROLE_KEY || "").trim()),
        r4LlmBaseUrl: Boolean(String(env.R4_LLM_BASE_URL || "").trim()),
        r4LlmApiKey: Boolean(String(env.R4_LLM_API_KEY || "").trim()),
      },
      version: resolveWorkerVersion(env),
    });
  },

  async queue(batch, env) {
    for (const message of batch.messages) {
      await processMessage(message, env);
    }
  },
};

async function processMessage(message, env) {
  const startedAt = Date.now();
  const body = normalizeMessageBody(message.body);
  const dreamId = String(body?.dreamId || "").trim();
  if (!dreamId) {
    console.warn("R4 runner skipped message without dreamId.");
    return;
  }

  let job = null;
  let dream = null;
  let supabase = null;
  try {
    supabase = getSupabaseConfig(env);
    const llm = getR4LlmConfig(env);
    dream = await fetchDream(supabase, dreamId);
    const normalizedDream = getNormalizedDream(dream);
    if (shouldSkipDream(dream)) {
      console.log(`R4 runner skipped ${dream.id}: dream is not an eligible queued item.`);
      return;
    }
    validateDreamInput(dream, normalizedDream);

    const lockedDream = await lockDreamForGeneration(supabase, dream.id);
    if (!lockedDream) {
      console.log(`R4 runner skipped ${dream.id}: dream is no longer queued.`);
      return;
    }

    dream = { ...dream, ...lockedDream };
    const slug = buildDreamSlug(dream);
    const version = await buildGenerationVersionMetadata({
      dream,
      env,
      llm,
      normalizedDream,
      repairMode: llm.repairMode,
      slug,
    });

    job = await createDreamJob(supabase, dream, {
      input_json: {
        briefSchema: dream.brief_json?.schemaVersion || null,
        normalizedDreamChars: Array.from(normalizedDream).length,
        queueMessageId: message.id || null,
        queueAttempts: message.attempts ?? null,
        runner: "cloudflare-queue-runner-v1",
        slug,
        syntaxCheckEngine: SYNTAX_CHECK_ENGINE,
        version,
      },
      model: llm.model,
      provider_path: llm.baseUrl,
    });

    const engineStartedAt = Date.now();
    const result = await runR4BundleEngine({
      config: {
        apiKey: llm.apiKey,
        apiMode: llm.apiMode,
        baseUrl: llm.baseUrl,
        provider: "text",
      },
      dream: normalizedDream,
      maxTokens: llm.maxTokens,
      model: llm.model,
      repairMode: llm.repairMode,
      slug,
      timeoutMs: llm.timeoutMs,
    });
    const engineDurationMs = Date.now() - engineStartedAt;
    const validation = buildValidationSummary(result.evaluation);
    const promptHash = await hashText(result.prompt);
    const extensionSource = String(result.evaluation.extensionSource || "").trimEnd() + "\n";
    const specJson = result.evaluation.spec;
    const blockers = result.authoringBlockers || [];
    const syntaxCheck = checkExtensionSyntax(extensionSource);
    const fatalProblems = buildFatalProblems(validation, blockers, specJson, extensionSource, syntaxCheck);

    if (fatalProblems.length > 0) {
      const messageText = syntaxCheck.ok
        ? `R4 generation validation failed: ${fatalProblems.join("; ")}`
        : `R4 extension syntax check failed: ${formatSyntaxCheckError(syntaxCheck)}`;
      await markDreamFailed(supabase, dream.id, messageText);
      await markJobFailed(supabase, job.id, messageText, {
        authoringBlockers: blockers,
        durationMs: Date.now() - startedAt,
        engineDurationMs,
        promptHash,
        repaired: result.repaired,
        syntaxCheck,
        validation,
        version: { ...version, promptHash },
      });
      return;
    }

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
        authoringBlockers: blockers,
        durationMs: Date.now() - startedAt,
        engineDurationMs,
        hasExtensionSource: true,
        hasSpecJson: true,
        promptHash,
        repaired: result.repaired,
        runner: "cloudflare-queue-runner-v1",
        syntaxCheck,
        validation,
        version: { ...version, promptHash },
      },
      progress: 100,
      status: "succeeded",
    });

    console.log(JSON.stringify({
      dreamId: dream.id,
      durationMs: Date.now() - startedAt,
      engineDurationMs,
      ready: true,
      status: updatedDream?.status || "ready",
    }));
  } catch (error) {
    const messageText = summarizeError(error);
    console.error(`R4 runner failed for ${dreamId}: ${messageText}`);
    if (supabase && dreamId) {
      await markDreamFailed(supabase, dreamId, messageText).catch((patchError) => {
        console.error(`Failed to mark dream failed: ${summarizeError(patchError)}`);
      });
    }
    if (supabase && job?.id) {
      await markJobFailed(supabase, job.id, messageText, {
        durationMs: Date.now() - startedAt,
        runner: "cloudflare-queue-runner-v1",
      }).catch((patchError) => {
        console.error(`Failed to mark dream job failed: ${summarizeError(patchError)}`);
      });
    }
  }
}

function normalizeMessageBody(value) {
  if (value && typeof value === "object") {
    return value;
  }
  if (typeof value !== "string") {
    return {};
  }
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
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
  const baseUrl = String(env.R4_LLM_BASE_URL || "").replace(/\/+$/u, "");
  const apiKey = String(env.R4_LLM_API_KEY || "");
  const model = String(env.R4_LLM_MODEL || "gpt-5.5");
  const apiMode = String(env.R4_LLM_API_MODE || "responses");
  const maxTokens = parsePositiveInteger(env.R4_LLM_MAX_TOKENS, 22000);
  const timeoutMs = parsePositiveInteger(env.R4_LLM_TIMEOUT_MS, 600000);
  const repairMode = String(env.R4_REPAIR_MODE || "critical");
  if (!baseUrl || !apiKey) {
    throw new Error("Missing R4_LLM_BASE_URL or R4_LLM_API_KEY.");
  }
  return { apiKey, apiMode, baseUrl, maxTokens, model, repairMode, timeoutMs };
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function fetchDream(supabase, id) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    limit: "1",
    select: DREAM_SELECT,
  });
  const rows = await supabaseRest(supabase, "GET", `dreams?${query.toString()}`);
  const dream = rows[0];
  if (!dream) {
    throw new Error(`Dream not found: ${id}`);
  }
  return dream;
}

function getNormalizedDream(dream) {
  return String(dream.normalized_dream || dream.brief_json?.normalizedDream || "").trim();
}

function validateDreamInput(dream, normalizedDream) {
  if (!normalizedDream) {
    throw new Error("Dream has no normalized_dream or brief_json.normalizedDream.");
  }
  if (dream.brief_json?.schemaVersion !== "r4-dream-brief-v2") {
    throw new Error("Dream is missing r4-dream-brief-v2 brief_json.");
  }
}

function shouldSkipDream(dream) {
  return dream.status === "deleted" || dream.status !== "queued" || Boolean(dream.spec_json || dream.extension_source);
}

async function lockDreamForGeneration(supabase, id) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    status: "eq.queued",
    spec_json: "is.null",
    extension_source: "is.null",
  });
  const rows = await supabaseRest(supabase, "PATCH", `dreams?${query.toString()}`, {
    error_message: null,
    status: "game_running",
    updated_at: new Date().toISOString(),
  });
  return rows[0] || null;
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

async function markDreamFailed(supabase, id, message) {
  return patchDream(supabase, id, {
    error_message: message,
    status: "failed",
  });
}

async function markJobFailed(supabase, id, message, outputJson) {
  return patchDreamJob(supabase, id, {
    error_message: message,
    finished_at: new Date().toISOString(),
    output_json: outputJson,
    progress: 100,
    status: "failed",
  });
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

function buildValidationSummary(evaluation) {
  return {
    dreamScriptErrors: evaluation.scriptValidation.errors.length,
    dreamScriptWarnings: evaluation.scriptValidation.warnings.length,
    extensionErrors: evaluation.extensionValidation.errors.length,
    extensionWarnings: evaluation.extensionValidation.warnings.length,
    r4SpecErrors: evaluation.specValidation?.errors.length ?? null,
    r4SpecWarnings: evaluation.specValidation?.warnings.length ?? null,
  };
}

function buildFatalProblems(validation, blockers, specJson, extensionSource, syntaxCheck) {
  const problems = [];
  if (!specJson) {
    problems.push("missing spec_json");
  }
  if (!extensionSource.trim()) {
    problems.push("missing extension_source");
  }
  if (validation.dreamScriptErrors > 0) {
    problems.push(`${validation.dreamScriptErrors} dream script errors`);
  }
  if ((validation.r4SpecErrors ?? 0) > 0) {
    problems.push(`${validation.r4SpecErrors} R4 spec errors`);
  }
  if (validation.extensionErrors > 0) {
    problems.push(`${validation.extensionErrors} extension errors`);
  }
  if (blockers.length > 0) {
    problems.push(`${blockers.length} authoring blockers`);
  }
  if (syntaxCheck && !syntaxCheck.ok) {
    problems.push(formatSyntaxCheckError(syntaxCheck));
  }
  return problems;
}

async function buildGenerationVersionMetadata({ dream, env, llm, normalizedDream, repairMode, slug }) {
  return {
    apiMode: llm.apiMode,
    appCommit: resolveWorkerVersion(env).commit,
    dreamInputAppVersion: dream.input_json?.appVersion || null,
    enginePath: "experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs",
    generatorCommit: resolveWorkerVersion(env).commit,
    maxTokens: String(llm.maxTokens),
    model: llm.model,
    normalizedDreamHash: await hashText(normalizedDream),
    providerPath: llm.baseUrl,
    repair: repairMode,
    runner: "cloudflare-queue-runner-v1",
    slug,
    syntaxCheckEngine: SYNTAX_CHECK_ENGINE,
    timeoutMs: String(llm.timeoutMs),
  };
}

function resolveWorkerVersion(env = {}) {
  const commit = firstNonEmpty(env.APP_COMMIT, env.COMMIT_SHA, env.GITHUB_SHA) || "unknown";
  const branch = firstNonEmpty(env.APP_BRANCH, env.BRANCH_NAME) || "unknown";
  return {
    branch,
    commit,
    source: commit === "unknown" ? "unknown" : "env",
  };
}

function firstNonEmpty(...values) {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text) {
      return text;
    }
  }
  return "";
}

function buildDreamSlug(dream) {
  const date = new Date(dream.created_at || Date.now()).toISOString().slice(0, 10).replace(/-/gu, "");
  const titlePart = sanitizeSlugPart(dream.title || "");
  const idPart = String(dream.id || "").slice(0, 8);
  return sanitizeSlug(["r4-cf", date, titlePart, idPart].filter(Boolean).join("-"));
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
    .slice(0, 72) || "r4-cf-dream";
}

async function hashText(value) {
  const data = new TextEncoder().encode(String(value || ""));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return `sha256:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function summarizeError(error) {
  return String(error?.message || error || "Unknown R4 runner error.").slice(0, 1000);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    headers: {
      "cache-control": "no-store",
      "content-type": "application/json; charset=utf-8",
    },
    status,
  });
}
