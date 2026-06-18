import { errorJson, json } from "../../_shared/http.js";
import { requireUser, supabaseRestGet } from "../../_shared/supabase.js";
import {
  buildDreamTitle,
  normalizeDrawingInput,
  normalizeBriefMode,
  normalizeDreamText,
  validateDrawingDream,
  validateTextDream,
} from "../../_shared/dream-brief.js";
import { generateDreamBriefWithLlm, getDreamBriefLlmConfig } from "../../_shared/dream-brief-llm.js";
import { getSupabaseServiceConfig, supabaseRestPost } from "../../_shared/supabase-service.js";
import { resolveDeploymentVersion } from "../../_shared/version.js";

const DREAM_LIST_SELECT = [
  "id",
  "title",
  "input_type",
  "status",
  "visibility",
  "error_message",
  "created_at",
  "updated_at",
].join(",");

export async function onRequestGet({ request, env }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  const userId = encodeURIComponent(result.user.id);
  const query = new URLSearchParams({
    select: DREAM_LIST_SELECT,
    user_id: `eq.${userId}`,
    order: "created_at.desc",
    limit: "50",
  });

  try {
    const items = await supabaseRestGet(result.config, result.token, `dreams?${query.toString()}`);
    return json({ items });
  } catch (error) {
    return errorJson(502, error.message || "Failed to query dreams.");
  }
}

export async function onRequestPost({ request, env }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  const serviceConfig = getSupabaseServiceConfig(env);
  if (!serviceConfig) {
    return errorJson(500, "Supabase service environment is not configured.");
  }

  let llmConfig;
  try {
    llmConfig = getDreamBriefLlmConfig(env);
  } catch (error) {
    return errorJson(500, error.message || "DreamBrief LLM environment is invalid.");
  }

  if (!llmConfig) {
    return errorJson(500, "DreamBrief LLM environment is not configured.");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return errorJson(400, "Request body must be JSON.");
  }

  const inputType = String(body?.inputType || "text").trim();
  if (!["text", "drawing"].includes(inputType)) {
    return errorJson(400, "Only text and drawing input are supported.");
  }

  const mode = normalizeBriefMode(body?.mode);
  const text = normalizeDreamText(body?.text);
  let drawing = null;
  let validationError = "";

  if (inputType === "text") {
    validationError = validateTextDream(text);
  } else {
    const drawingResult = normalizeDrawingInput(body?.drawing);
    if (drawingResult.error) {
      return errorJson(400, drawingResult.error);
    }
    drawing = drawingResult;
    validationError = validateDrawingDream({ drawing: drawing.metadata, text });
  }

  if (validationError) {
    return errorJson(400, validationError);
  }

  let brief;
  try {
    brief = await generateDreamBriefWithLlm({
      config: llmConfig,
      inputType,
      mode,
      drawing,
      text,
    });
  } catch (error) {
    return errorJson(502, error.message || "DreamBrief LLM request failed.");
  }

  const submittedAt = new Date().toISOString();
  const rawDream = inputType === "drawing"
    ? (text || brief.reading?.summary || brief.normalizedDream.slice(0, 160) || "drawing input")
    : text;

  const inputJson = {
    schemaVersion: "r4-dream-input-v1",
    type: inputType,
    mode,
    text,
    drawing: drawing?.metadata || null,
    appVersion: resolveDeploymentVersion(env),
    briefProvider: {
      apiMode: llmConfig.apiMode,
      mode: brief.provenance.mode,
      model: brief.provenance.model,
      providerPath: llmConfig.baseUrl,
      transport: brief.provenance.transport,
    },
    submittedAt,
  };

  const payload = {
    user_id: result.user.id,
    title: buildDreamTitle(brief),
    raw_dream: rawDream,
    normalized_dream: brief.normalizedDream,
    status: "queued",
    visibility: "private",
    input_type: inputType,
    input_json: inputJson,
    brief_json: brief,
  };

  try {
    const rows = await supabaseRestPost(serviceConfig, "dreams", payload);
    const dream = Array.isArray(rows) ? rows[0] : rows;
    const generationQueue = await enqueueR4DreamIfConfigured(env, dream);
    return json({ dream, generationQueue }, { status: 201 });
  } catch (error) {
    return errorJson(502, error.message || "Failed to create dream.");
  }
}

async function enqueueR4DreamIfConfigured(env, dream) {
  const queue = env.R4_DREAM_QUEUE;
  if (!queue || typeof queue.send !== "function") {
    return {
      enqueued: false,
      reason: "R4_DREAM_QUEUE is not configured; dream remains queued for an external runner.",
    };
  }

  try {
    await queue.send({
      dreamId: dream.id,
      enqueuedAt: new Date().toISOString(),
      source: "r4-web-post-dreams",
    });
    return { enqueued: true };
  } catch (error) {
    return {
      enqueued: false,
      error: error?.message || "Failed to enqueue R4 dream.",
    };
  }
}
