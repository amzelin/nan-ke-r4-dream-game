import {
  DREAM_INSIGHTS_SCHEMA_VERSION,
  normalizeDreamInsights,
  validateDreamInsights,
} from "../../../experiments/pixel-dream-runtime-r4/schema/dream-insights-schema.js";

const DEFAULT_INSIGHTS_MAX_TOKENS = 1800;
const DEFAULT_INSIGHTS_TIMEOUT_MS = 180000;
const INSIGHTS_SOURCE = "cloudflare-queue-runner-v1";

export async function generateDreamInsights({ dream, env, llm, source = INSIGHTS_SOURCE, spec, slug }) {
  const config = getInsightsLlmConfig(env, llm);
  const gameSummary = buildR4GameSummary({
    dreamText: getNormalizedDream(dream),
    slug,
    spec,
  });
  const prompt = buildInsightsPrompt({
    brief: dream.brief_json,
    gameSummary,
    normalizedDream: getNormalizedDream(dream),
    rawDream: dream.raw_dream,
    source,
    slug,
  });
  const startedAt = Date.now();
  const completion = config.apiMode === "responses"
    ? await callResponses({ config, prompt })
    : await callChat({ config, prompt });

  if (!completion.ok) {
    throw new Error(`Dream insights LLM failed with ${completion.status || "unknown"}: ${summarizeFailure(completion.rawText)}`);
  }

  const parsed = parseGeneratedJson(completion.text);
  const insights = normalizeInsightOutput(parsed, source);
  const validation = validateDreamInsights(insights, spec);
  if (validation.errors.length > 0) {
    throw new Error(`Generated dream insights failed validation: ${validation.errors.join("; ")}`);
  }

  return {
    completion,
    durationMs: Date.now() - startedAt,
    gameSummary,
    insights,
    promptHash: await hashText(prompt),
    validation,
    version: {
      apiMode: config.apiMode,
      maxTokens: String(config.maxTokens),
      model: config.model,
      providerPath: config.baseUrl,
      source,
      slug,
      timeoutMs: String(config.timeoutMs),
    },
  };
}

export function buildR4GameSummary({ slug, spec, dreamText = "" }) {
  const scenes = Array.isArray(spec?.scenes) ? spec.scenes : [];
  return {
    schemaVersion: "r4-game-summary-v1",
    slug,
    title: spec?.title || slug,
    dreamText,
    scenes: scenes.map((scene) => summarizeScene(scene)),
  };
}

function getInsightsLlmConfig(env, llm) {
  const maxTokens = parsePositiveInteger(env.R4_INSIGHTS_MAX_TOKENS, DEFAULT_INSIGHTS_MAX_TOKENS);
  const timeoutMs = parsePositiveInteger(env.R4_INSIGHTS_TIMEOUT_MS, DEFAULT_INSIGHTS_TIMEOUT_MS);
  return {
    apiKey: llm.apiKey,
    apiMode: llm.apiMode,
    baseUrl: llm.baseUrl,
    maxTokens,
    model: String(env.R4_INSIGHTS_MODEL || llm.model || "gpt-5.5"),
    timeoutMs,
  };
}

function buildInsightsPrompt({ brief, gameSummary, normalizedDream, rawDream, source, slug }) {
  const reading = brief?.reading && typeof brief.reading === "object" ? brief.reading : {};
  const tags = brief?.tags && typeof brief.tags === "object" ? brief.tags : {};

  return `You generate an optional PixelDream R4 dream interpretation layer.

Return only one JSON object. No markdown. No comments outside JSON.

Output shape:
{
  "schemaVersion": "${DREAM_INSIGHTS_SCHEMA_VERSION}",
  "source": "${source || INSIGHTS_SOURCE}",
  "items": [
    {
      "id": "short-kebab-id",
      "sceneId": "scene-id-from-gameSummary",
      "anchorEntityId": "entity-id-from-gameSummary",
      "beatId": "beat-id-from-gameSummary",
      "text": "short floating Chinese insight text"
    }
  ]
}

Hard rules:
- Generate 2-5 insight items, or fewer if the game has fewer meaningful beats.
- Choose sceneId, anchorEntityId, and beatId only from gameSummary. Do not invent ids.
- Meaning comes from rawDream, normalizedDream, and DreamBrief reading. Binding comes from gameSummary.
- Bind text to visible dream objects and completed beats, not to abstract ideas.
- Text style: 银色飘字，贴着梦中物体说清含义；比诗句直接一点，比心理诊断克制一点。
- Do not diagnose the player. Do not use medical language, certainty, advice, or labels.
- Each text must be Chinese, 16-55 characters when possible, and at most 90 characters.
- Do not make insight text required for gameplay. This is only a floating interpretation layer.

rawDream:
${rawDream || "(missing)"}

normalizedDream:
${normalizedDream || "(missing)"}

DreamBrief reading:
${JSON.stringify({
    summary: reading.summary || "",
    interpretationText: reading.interpretationText || "",
    emotionalTone: reading.emotionalTone || [],
    symbols: reading.symbols || [],
    tags,
  }, null, 2)}

gameSummary for slug ${slug}:
${JSON.stringify(gameSummary, null, 2)}
`;
}

function normalizeInsightOutput(parsed, source = INSIGHTS_SOURCE) {
  const items = normalizeDreamInsights(parsed).map((item) => ({
    id: item.id,
    sceneId: item.sceneId,
    anchorEntityId: item.anchorEntityId,
    beatId: item.beatId,
    text: item.text,
    duration: item.duration,
  }));
  return {
    schemaVersion: DREAM_INSIGHTS_SCHEMA_VERSION,
    source: typeof parsed?.source === "string" && parsed.source.trim() ? parsed.source.trim() : source,
    items,
  };
}

function summarizeScene(scene) {
  const entities = Array.isArray(scene.entities) ? scene.entities : [];
  const timelines = Array.isArray(scene.timelines) ? scene.timelines : [];
  return {
    id: scene.id,
    entities: entities.map((entity) => summarizeEntity(entity)),
    beats: timelines.map((timeline) => summarizeTimeline(timeline, entities)),
  };
}

function summarizeEntity(entity) {
  const triggers = getEntityTriggers(entity);
  return {
    id: entity.id,
    label: labelFromEntity(entity),
    kind: entity.kind || "",
    layer: entity.layer || "",
    visualType: entity.visual?.type || "",
    role: roleFromEntity(entity, triggers),
    triggers: triggers.map((trigger) => ({
      action: trigger.action || "",
      timelineId: trigger.timelineId || "",
      requiresTimelineDone: trigger.requiresTimelineDone || "",
      requiresFlag: trigger.requiresFlag || "",
    })),
  };
}

function summarizeTimeline(timeline, entities) {
  return {
    id: timeline.id,
    duration: timeline.duration || 0,
    triggerEntityIds: findTimelineTriggers(entities, timeline.id),
    startMessage: timeline.startMessage || "",
    doneMessage: timeline.doneMessage || "",
    visibleResults: summarizeVisibleResults(timeline),
    events: (timeline.events || []).map((event) => ({
      at: typeof event.at === "number" ? event.at : 0,
      entityId: event.entityId || "",
      flag: event.flag || "",
      sceneId: event.sceneId || "",
      type: event.type || "",
    })),
  };
}

function summarizeVisibleResults(timeline) {
  const results = [];
  for (const track of timeline.tracks || []) {
    if (track.to) {
      results.push(`${track.entityId} moves/resizes`);
    }
    if (track.visualTo) {
      results.push(`${track.entityId} changes visual state`);
    }
  }
  for (const event of timeline.events || []) {
    if (event.type === "switchScene") {
      results.push(`switches scene to ${event.sceneId}`);
    }
    if (event.type === "enableBody" || event.type === "disableBody") {
      results.push(`${event.entityId} ${event.type}`);
    }
    if (event.type === "setFlag") {
      results.push(`sets flag ${event.flag}`);
    }
  }
  return results;
}

function findTimelineTriggers(entities, timelineId) {
  return entities
    .filter((entity) => getEntityTriggers(entity).some((trigger) => trigger.timelineId === timelineId))
    .map((entity) => entity.id);
}

function getEntityTriggers(entity) {
  if (Array.isArray(entity.triggers)) {
    return entity.triggers;
  }
  return entity.trigger ? [entity.trigger] : [];
}

function roleFromEntity(entity, triggers) {
  if (entity.kind === "player") {
    return "player";
  }
  if (triggers.length > 0) {
    return "trigger";
  }
  if (entity.body?.type === "solid" || entity.body?.type === "one_way_platform") {
    return "walkable-or-blocking";
  }
  if (entity.layer === "background" || entity.layer === "far") {
    return "setting";
  }
  if (entity.layer === "effect") {
    return "effect";
  }
  return "visible-object";
}

function labelFromEntity(entity) {
  return String(entity.id || "")
    .replace(/[-_]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

async function callChat({ config, prompt }) {
  const response = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    body: JSON.stringify({
      max_tokens: config.maxTokens,
      messages: [
        { role: "system", content: "Return only the requested JSON object. No commentary or markdown." },
        { role: "user", content: prompt },
      ],
      model: config.model,
      temperature: 0.12,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });
  const rawText = await response.text();
  return {
    ok: response.ok,
    rawText,
    status: response.status,
    text: response.ok ? extractChatCompletionText(rawText) : "",
  };
}

async function callResponses({ config, prompt }) {
  const response = await fetchWithTimeout(`${config.baseUrl}/responses`, {
    body: JSON.stringify({
      input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }],
      instructions: "Return only the requested JSON object. Do not include commentary, markdown, code fences, or tool calls.",
      max_output_tokens: config.maxTokens,
      model: config.model,
      stream: true,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  if (!response.ok || !response.body) {
    return { ok: false, rawText: await response.text(), status: response.status, text: "" };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const state = { buffer: "", completedText: "", errors: [], rawText: "", text: "" };
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      const chunk = decoder.decode(value, { stream: true });
      state.rawText += chunk;
      state.buffer += chunk;
      consumeResponsesSseBuffer(state, false);
    }
  } finally {
    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);
  }

  const text = state.text || state.completedText || extractResponsesTextFromJson(state.rawText);
  return {
    ok: Boolean(text.trim()) && state.errors.length === 0,
    rawText: state.rawText,
    status: response.status,
    text,
  };
}

async function fetchWithTimeout(url, { timeoutMs, ...init }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function buildHeaders(apiKey) {
  return {
    authorization: `Bearer ${apiKey}`,
    "content-type": "application/json; charset=utf-8",
  };
}

function consumeResponsesSseBuffer(state, flush) {
  while (true) {
    const newlineIndex = state.buffer.search(/\r?\n/u);
    if (newlineIndex < 0) {
      if (flush && state.buffer.trim()) {
        processResponsesSseLine(state.buffer, state);
        state.buffer = "";
      }
      return;
    }
    const line = state.buffer.slice(0, newlineIndex);
    state.buffer = state.buffer.slice(state.buffer[newlineIndex] === "\r" && state.buffer[newlineIndex + 1] === "\n" ? newlineIndex + 2 : newlineIndex + 1);
    processResponsesSseLine(line, state);
  }
}

function processResponsesSseLine(line, state) {
  if (!line.startsWith("data:")) {
    return;
  }
  const data = line.slice(5).trim();
  if (!data || data === "[DONE]") {
    return;
  }

  let event;
  try {
    event = JSON.parse(data);
  } catch {
    return;
  }

  if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
    state.text += event.delta;
  }
  if (event.type === "response.output_text.done" && typeof event.text === "string") {
    state.completedText = event.text;
  }
  if (event.type === "response.completed") {
    state.completedText = extractResponsesTextFromObject(event.response) || state.completedText;
  }
  if (event.type === "response.failed" || event.type === "response.error") {
    state.errors.push(event.response?.error?.message ?? event.error?.message ?? JSON.stringify(event));
  }
}

function extractChatCompletionText(rawText) {
  const parsed = JSON.parse(rawText);
  const content = parsed.choices?.[0]?.message?.content;
  return Array.isArray(content)
    ? content.map((block) => (typeof block === "string" ? block : block?.text ?? "")).join("\n")
    : String(content ?? "");
}

function extractResponsesTextFromJson(rawText) {
  try {
    return extractResponsesTextFromObject(JSON.parse(rawText));
  } catch {
    return "";
  }
}

function extractResponsesTextFromObject(value) {
  if (!value || typeof value !== "object") {
    return "";
  }
  if (typeof value.output_text === "string") {
    return value.output_text;
  }
  const blocks = Array.isArray(value.output) ? value.output : [];
  return blocks
    .flatMap((item) => Array.isArray(item.content) ? item.content : [])
    .map((content) => content?.text || "")
    .join("\n")
    .trim();
}

function parseGeneratedJson(text) {
  const trimmed = String(text || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/iu);
  const source = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(extractFirstJsonObject(source));
}

function extractFirstJsonObject(source) {
  const text = String(source || "").trim();
  const start = text.indexOf("{");
  if (start < 0) {
    return text;
  }
  let depth = 0;
  let escaped = false;
  let inString = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }
    if (char === "\"") {
      inString = true;
      continue;
    }
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }
  return text.slice(start);
}

function getNormalizedDream(dream) {
  return String(dream?.normalized_dream || dream?.brief_json?.normalizedDream || "").trim();
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function hashText(value) {
  const data = new TextEncoder().encode(String(value || ""));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return `sha256:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function summarizeFailure(rawText) {
  return String(rawText || "")
    .replace(/\s+/gu, " ")
    .slice(0, 240);
}
