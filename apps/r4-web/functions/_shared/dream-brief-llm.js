import { normalizeDreamBriefResult } from "./dream-brief.js";

const DEFAULT_MODEL = "gpt-5.5";
const DEFAULT_MAX_TOKENS = 3200;
const DEFAULT_TIMEOUT_MS = 180000;

export function getDreamBriefLlmConfig(env) {
  const baseUrl = String(env.R4_LLM_BASE_URL || "").trim().replace(/\/+$/u, "");
  const apiKey = String(env.R4_LLM_API_KEY || "").trim();
  const model = String(env.R4_LLM_MODEL || DEFAULT_MODEL).trim();
  const requestedMode = String(env.R4_LLM_API_MODE || "auto").trim().toLowerCase();
  const maxTokens = parsePositiveInteger(env.R4_LLM_MAX_TOKENS, DEFAULT_MAX_TOKENS);
  const timeoutMs = parsePositiveInteger(env.R4_LLM_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);

  if (!baseUrl || !apiKey) {
    return null;
  }

  if (!["auto", "responses", "chat"].includes(requestedMode)) {
    throw new Error("R4_LLM_API_MODE must be auto, responses, or chat.");
  }

  const apiMode = requestedMode === "auto"
    ? (/(^|\/)codex\/v1$/iu.test(baseUrl) ? "responses" : "chat")
    : requestedMode;

  return {
    apiKey,
    apiMode,
    baseUrl,
    maxTokens,
    model,
    timeoutMs,
  };
}

export async function generateDreamBriefWithLlm({ config, inputType = "text", mode = "expanded", text, drawing = null }) {
  const startedAt = Date.now();
  const prompt = buildDreamBriefPrompt({ inputType, mode, text, drawing });
  const completion = config.apiMode === "responses"
    ? await callResponses({ config, drawing, inputType, prompt })
    : await callChat({ config, drawing, inputType, prompt });

  if (!completion.ok) {
    throw new Error(`DreamBrief LLM failed with ${completion.status || "unknown"}: ${summarizeFailure(completion.rawText)}`);
  }

  const parsed = parseGeneratedJson(completion.text);
  return normalizeDreamBriefResult(parsed, {
    inputType,
    mode,
    provenance: {
      durationMs: Date.now() - startedAt,
      mode: "llm",
      model: config.model,
      provider: "r4-llm",
      transport: config.apiMode,
    },
    drawing,
    text,
  });
}

function buildDreamBriefPrompt({ inputType, mode, text, drawing }) {
  const drawingInstruction = inputType === "drawing"
    ? `
Drawing input notes:
- The attached image is a dream seed, not final game art.
- Infer dream material cautiously from the drawing, using the optional user note only as context.
- Do not mention pixels, canvas, stroke quality, or image upload mechanics in normalizedDream.
- normalizedDream must still be a natural Chinese dream paragraph suitable for the existing R4 game generator.
- reading.summary, reading.interpretationText, tags, and generationHints should reflect both the visible drawing and the note.
- If the drawing is ambiguous, keep confidence.inputClarity lower and avoid inventing precise story facts.
Drawing metadata: ${JSON.stringify(drawing?.metadata || drawing || null)}
Optional user note: ${text || "(none)"}`
    : "";

  return `你是 R4 DreamBrief 输入层。你的任务是把用户原始梦境整理成后续 R4 横版互动梦境生成器可使用的稳定中间产物。

边界：
- 只做文本整理、梦境解读、标签和轻量生成提示。
- 不写游戏代码，不写 spec，不写 extension，不写 renderer 指令，不写谜题清单。
- 不把梦境解读文字混入 normalizedDream；normalizedDream 只给后续游戏生成使用。
- 不强行添加变形、水池、台阶、钥匙、门、怪物、任务、传送门或右边出口。
- 用户没有说主角身体变化时，不要为了展示能力而发明变形。
- 如果扩充，只从原梦的物件、空间、情绪和因果自然生长。

模式：
- 当前 mode = ${mode}
- faithful：澄清和补足空间关系，不添加主要新剧情。
- expanded：在保留原梦核心的前提下，增加更适合互动梦境的场景变化、可接近物件或后果。短梦通常扩展到 300-420 个中文字，已有多场景梦可压缩整理到 380-520 个中文字。

normalizedDream 要求：
- 写成一段自然中文梦境描述，不要列表化。
- 保留第一人称或贴近第一人称的梦感。
- 说明角色所处位置、近处/远处关系、主要可见物、变化过程、变化后的后果。
- 如果有场景转换，要通过梦里已有物件或边界自然过渡。
- 信息密度稳定，画面能被后续生成器理解，但不要像关卡设计文档。

返回且只返回一个 JSON 对象，形状如下：
{
  "schemaVersion": "r4-dream-brief-v2",
  "normalizedDream": "一段自然中文梦境描述",
  "reading": {
    "summary": "一句话概括梦的核心",
    "interpretationText": "给用户看的简短梦境解析，不要夸大心理诊断",
    "emotionalTone": ["情绪标签"],
    "symbols": [
      { "name": "符号名", "possibleMeaning": "可能含义", "sourceAnchor": "来自原梦的依据" }
    ]
  },
  "tags": {
    "mood": ["情绪"],
    "scene": ["场景"],
    "symbols": ["符号"],
    "themes": ["主题"]
  },
  "generationHints": {
    "visualAnchors": ["后续画面必须保留的可见物或空间"],
    "interactionSeeds": ["适合成为互动来源的可见物"],
    "capabilityHints": [
      { "capability": "bodyTransformation|objectTransformation|environmentLevelChange|boundedViewReveal|objectBecomesPath|materialMotion|lightReveal|none", "sourceAnchor": "依据", "reason": "为什么适合" }
    ],
    "doNotInvent": ["后续生成器不应擅自添加的内容"]
  },
  "confidence": {
    "overall": 0.0,
    "inputClarity": 0.0,
    "generationReadiness": 0.0
  }
}

原始梦境：
${text || ""}
${drawingInstruction}`;
}

async function callChat({ config, inputType, prompt, drawing }) {
  const content = buildChatContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    body: JSON.stringify({
      max_tokens: config.maxTokens,
      messages: [
        { role: "system", content: "Return only the requested JSON object. No markdown, no commentary." },
        { role: "user", content },
      ],
      model: config.model,
      temperature: 0.12,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  const rawText = await response.text();
  if (!response.ok) {
    return { ok: false, rawText, status: response.status, text: "" };
  }

  return {
    ok: true,
    rawText,
    status: response.status,
    text: extractChatCompletionText(rawText),
  };
}

async function callResponses({ config, inputType, prompt, drawing }) {
  const content = buildResponsesContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/responses`, {
    body: JSON.stringify({
      input: [{ role: "user", content }],
      instructions: "Return only the requested JSON object. Do not include markdown, commentary, code fences, or tool calls.",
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

  if (state.errors.length > 0) {
    return { ok: false, rawText: state.rawText, status: response.status, text: state.text };
  }

  const text = state.text || state.completedText || extractResponsesTextFromJson(state.rawText);
  return { ok: Boolean(text.trim()), rawText: state.rawText, status: response.status, text };
}

function buildResponsesContent({ inputType, prompt, drawing }) {
  const content = [{ type: "input_text", text: prompt }];
  if (inputType === "drawing" && drawing?.imageDataUrl) {
    content.push({ type: "input_image", image_url: drawing.imageDataUrl });
  }
  return content;
}

function buildChatContent({ inputType, prompt, drawing }) {
  if (inputType !== "drawing" || !drawing?.imageDataUrl) {
    return prompt;
  }

  return [
    { type: "text", text: prompt },
    { type: "image_url", image_url: { url: drawing.imageDataUrl } },
  ];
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

function parsePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function summarizeFailure(rawText) {
  return String(rawText || "")
    .replace(/\s+/gu, " ")
    .slice(0, 240);
}
