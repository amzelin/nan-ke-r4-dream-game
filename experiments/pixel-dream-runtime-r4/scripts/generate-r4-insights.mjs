import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildR4GameSummary } from "./build-r4-game-summary.mjs";
import { DREAM_INSIGHTS_SCHEMA_VERSION, normalizeDreamInsights, validateDreamInsights } from "../schema/dream-insights-schema.js";

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "..", "..");

const args = parseArgs(process.argv.slice(2));
const provider = normalizeProvider(args.provider || process.env.DREAM_INSIGHTS_PROVIDER || process.env.TEXT_PROVIDER || "auto");
const slug = args.slug || args._[0];
const model = args.model || getDefaultModel(provider);
const maxTokens = Number(args["max-tokens"] || process.env.DREAM_INSIGHTS_MAX_TOKENS || 1800);
const timeoutMs = Number(args["timeout-ms"] || process.env.DREAM_INSIGHTS_TIMEOUT_MS || 180000);

if (args.help) {
  printUsage();
  process.exit(0);
}

await main();

async function main() {
  if (!slug || !isSafeSlug(slug)) {
    throw new Error("Missing safe generated slug. Use: node experiments/pixel-dream-runtime-r4/scripts/generate-r4-insights.mjs <generated-slug>");
  }

  const generatedDir = path.join(labRoot, "generated", slug);
  const outputPath = path.join(generatedDir, "dream-insights.json");
  if (!args["dry-run"] && !args.stdout && !args.overwrite && await exists(outputPath)) {
    throw new Error(`dream-insights.json already exists for ${slug}. Pass --overwrite to replace it.`);
  }

  const input = await buildInsightInput(generatedDir);
  const prompt = buildPrompt(input);

  if (args["dry-run"]) {
    process.stdout.write(`${prompt}\n`);
    return;
  }

  const config = readTextApiConfig(args["api-mode"], provider);
  const startedAt = Date.now();
  const response = await callText({ config, maxTokens, model, prompt, timeoutMs });
  await fs.writeFile(path.join(generatedDir, "dream-insights.prompt.txt"), prompt, "utf8");
  await fs.writeFile(path.join(generatedDir, "dream-insights.response.txt"), response.text || response.rawText || "", "utf8");
  await writeResponseMeta({
    config,
    generatedDir,
    maxTokens,
    model,
    response,
    startedAt,
    timeoutMs,
  });

  if (!response.ok) {
    throw new Error(`R4 insight generation failed: HTTP ${response.status}`);
  }

  const responseText = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText);
  const parsed = parseGeneratedJson(responseText);
  const normalized = normalizeInsightOutput(parsed);
  const validation = validateDreamInsights(normalized, input.spec);
  await fs.writeFile(path.join(generatedDir, "dream-insights-validation.json"), JSON.stringify(validation, null, 2), "utf8");
  if (validation.errors.length > 0) {
    await fs.writeFile(path.join(generatedDir, "dream-insights.candidate.json"), JSON.stringify(normalized, null, 2), "utf8");
    throw new Error(`Generated dream insights failed validation: ${validation.errors.join("; ")}`);
  }

  const output = JSON.stringify(normalized, null, 2);
  if (args.stdout) {
    process.stdout.write(`${output}\n`);
    return;
  }
  await fs.writeFile(outputPath, `${output}\n`, "utf8");
  console.log(`R4 insights generated in ${Date.now() - startedAt}ms via ${config.apiMode}`);
  console.log(`output: ${path.relative(repoRoot, outputPath)}`);
  if (validation.warnings.length > 0) {
    console.log("warnings:");
    for (const warning of validation.warnings) {
      console.log(`- ${warning}`);
    }
  }
}

async function buildInsightInput(generatedDir) {
  const spec = await loadGeneratedSpec(generatedDir);
  const dreamScript = await readOptionalJson(path.join(generatedDir, "dream-script.json"));
  const brief = args.brief ? await readOptionalJson(path.resolve(args.brief)) : null;
  const dreamText = await readOptionalText(path.join(generatedDir, "dream.txt"));
  const rawDream = args["raw-dream"] || brief?.rawDream || dreamText;
  const normalizedDream = args["normalized-dream"] || brief?.normalizedDream || brief?.dream || dreamText || rawDream;
  const preservedCore = Array.isArray(brief?.preservedCore)
    ? brief.preservedCore
    : Array.isArray(dreamScript?.preservedCore)
      ? dreamScript.preservedCore
      : [];
  const gameSummary = buildR4GameSummary({
    dreamScript: { ...dreamScript, preservedCore },
    dreamText: normalizedDream,
    slug,
    spec,
  });

  return {
    gameSummary,
    normalizedDream,
    preservedCore,
    rawDream,
    slug,
    spec,
  };
}

function buildPrompt({ gameSummary, normalizedDream, preservedCore, rawDream, slug }) {
  return `You generate an optional PixelDream R4 dream interpretation layer.

Return only one JSON object. No markdown. No comments outside JSON.

Output shape:
{
  "schemaVersion": "${DREAM_INSIGHTS_SCHEMA_VERSION}",
  "source": "analysis-llm",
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
- Meaning comes from rawDream / normalizedDream. Binding comes from gameSummary.
- Bind text to visible dream objects and completed beats, not to abstract ideas.
- Text style: 贴着梦中物体说清楚含义，比诗句直接一点，比心理诊断克制一点。
- Do not diagnose the player. Do not use medical language, certainty, advice, or labels.
- Each text must be Chinese, 16-55 characters when possible, and at most 90 characters.
- Do not make insight text required for gameplay. This is only a floating interpretation layer.

rawDream:
${rawDream || "(missing)"}

normalizedDream:
${normalizedDream || "(missing)"}

preservedCore:
${JSON.stringify(preservedCore || [], null, 2)}

gameSummary for slug ${slug}:
${JSON.stringify(gameSummary, null, 2)}
`;
}

function normalizeInsightOutput(parsed) {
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
    source: typeof parsed?.source === "string" && parsed.source.trim() ? parsed.source.trim() : "analysis-llm",
    items,
  };
}

async function loadGeneratedSpec(generatedDir) {
  const specPath = path.join(generatedDir, "spec.js");
  const module = await import(`${pathToFileURL(specPath).href}?t=${Date.now()}`);
  const spec = module.generatedR4Spec || module.default;
  if (!spec) {
    throw new Error(`${specPath} does not export generatedR4Spec`);
  }
  return spec;
}

function readTextApiConfig(apiModeArg, provider) {
  if (provider === "deepseek") {
    const baseUrl = process.env.DEEPSEEK_BASE_URL?.trim() || "https://api.deepseek.com";
    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      throw new Error("Missing DEEPSEEK_API_KEY in environment.");
    }
    const requested = String(apiModeArg || process.env.DEEPSEEK_API_MODE || "chat").trim().toLowerCase();
    if (!["auto", "chat"].includes(requested)) {
      throw new Error("DeepSeek provider supports --api-mode auto or chat here.");
    }
    return {
      apiKey,
      apiMode: "chat",
      baseUrl: baseUrl.replace(/\/+$/u, ""),
      provider: "deepseek",
    };
  }

  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new Error("Missing TEXT_BASE_URL/TEXT_API_KEY or OPENAI_BASE_URL/OPENAI_API_KEY in environment.");
  }
  const normalizedBaseUrl = baseUrl.replace(/\/+$/u, "");
  const requested = String(apiModeArg || process.env.DREAM_INSIGHTS_API_MODE || process.env.TEXT_API_MODE || "auto")
    .trim()
    .toLowerCase();
  if (!["auto", "responses", "chat"].includes(requested)) {
    throw new Error("--api-mode must be auto, responses, or chat");
  }
  const apiMode = requested === "auto" ? (/(^|\/)codex(?:-pro)?\/v1$/i.test(normalizedBaseUrl) ? "responses" : "chat") : requested;
  return { apiKey, apiMode, baseUrl: normalizedBaseUrl, provider: "text" };
}

async function callText({ config, maxTokens, model, prompt, timeoutMs }) {
  return config.apiMode === "responses"
    ? fetchResponsesCompletion({
        body: {
          input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }],
          instructions: "Return only the requested JSON object. Do not include commentary, markdown, code fences, or tool calls.",
          max_output_tokens: maxTokens,
          model,
          stream: true,
        },
        config,
        timeoutMs,
      })
    : fetchChatCompletion({
        body: buildChatRequestBody({ config, maxTokens, model, prompt }),
        config,
        timeoutMs,
      });
}

function buildChatRequestBody({ config, maxTokens, model, prompt }) {
  const body = {
    model,
    messages: [
      { role: "system", content: "Return only the requested JSON object. No commentary or markdown." },
      { role: "user", content: prompt },
    ],
    temperature: 0.12,
    max_tokens: maxTokens,
  };
  if (config.provider === "deepseek") {
    body.response_format = { type: "json_object" };
    body.thinking = { type: process.env.DEEPSEEK_THINKING || "disabled" };
    if (body.thinking.type === "enabled" && process.env.DEEPSEEK_REASONING_EFFORT) {
      body.reasoning_effort = process.env.DEEPSEEK_REASONING_EFFORT;
    }
  }
  return body;
}

async function fetchChatCompletion({ body, config, timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      body: JSON.stringify(body),
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json; charset=utf-8",
      },
      method: "POST",
      signal: controller.signal,
    });
    const rawText = await response.text();
    return {
      diagnostics: buildChatDiagnostics(rawText),
      ok: response.ok,
      rawText,
      status: response.status,
      text: "",
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchResponsesCompletion({ body, config, timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${config.baseUrl}/responses`, {
      body: JSON.stringify(body),
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json; charset=utf-8",
      },
      method: "POST",
      signal: controller.signal,
    });
    if (!response.ok || !response.body) {
      const rawText = await response.text();
      return {
        diagnostics: { hasBody: Boolean(response.body) },
        ok: false,
        rawText,
        status: response.status,
        text: "",
      };
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const state = {
      buffer: "",
      completedEventReceived: false,
      completedText: "",
      errors: [],
      eventTypes: {},
      lastEventTypes: [],
      parseErrorCount: 0,
      rawText: "",
      text: "",
      usage: null,
    };
    let interruptedError = null;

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
      const tail = decoder.decode();
      if (tail) {
        state.rawText += tail;
        state.buffer += tail;
      }
      consumeResponsesSseBuffer(state, true);
    } catch (error) {
      interruptedError = error;
      state.rawText += `\n\n[data:stream_interrupted ${error?.name || "error"} ${error?.message || String(error)}]\n`;
    }

    return {
      diagnostics: {
        completedEventReceived: state.completedEventReceived,
        errors: state.errors,
        eventTypes: state.eventTypes,
        interruptedError: interruptedError ? formatError(interruptedError) : null,
        lastEventTypes: state.lastEventTypes,
        parseErrorCount: state.parseErrorCount,
        usage: state.usage,
      },
      ok: response.ok && !interruptedError && state.errors.length === 0,
      rawText: state.rawText,
      status: response.status,
      text: state.completedText || state.text,
    };
  } finally {
    clearTimeout(timeout);
  }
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
    state.parseErrorCount += 1;
    return;
  }
  if (event.type) {
    state.eventTypes[event.type] = (state.eventTypes[event.type] || 0) + 1;
    state.lastEventTypes.push(event.type);
    if (state.lastEventTypes.length > 20) {
      state.lastEventTypes.shift();
    }
  }
  if (event.response?.usage) {
    state.usage = event.response.usage;
  }
  if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
    state.text += event.delta;
  }
  if (event.type === "response.completed") {
    state.completedEventReceived = true;
    if (typeof event.response?.output_text === "string") {
      state.completedText = event.response.output_text;
    }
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

function parseGeneratedJson(text) {
  const trimmed = String(text || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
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
  let inString = false;
  let escaped = false;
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

async function writeResponseMeta({ config, generatedDir, maxTokens, model, response, startedAt, timeoutMs }) {
  const endpoint = config.apiMode === "responses"
    ? `${config.baseUrl}/responses`
    : `${config.baseUrl}/chat/completions`;
  await fs.writeFile(
    path.join(generatedDir, "dream-insights.response.meta.json"),
    JSON.stringify(
      {
        apiMode: config.apiMode,
        diagnostics: response.diagnostics,
        durationMs: Date.now() - startedAt,
        endpoint,
        maxTokens,
        model,
        provider: config.provider,
        status: response.status,
        timeoutMs,
      },
      null,
      2,
    ),
    "utf8",
  );
}

async function readOptionalJson(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function readOptionalText(filePath) {
  try {
    return (await fs.readFile(filePath, "utf8")).trim();
  } catch {
    return "";
  }
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function buildChatDiagnostics(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    return {
      choices: Array.isArray(parsed.choices)
        ? parsed.choices.map((choice) => ({
            finishReason: choice.finish_reason ?? null,
            index: choice.index ?? null,
          }))
        : [],
      id: parsed.id ?? null,
      model: parsed.model ?? null,
      usage: parsed.usage ?? null,
    };
  } catch (error) {
    return {
      parseError: formatError(error),
    };
  }
}

function normalizeProvider(value) {
  const providerValue = String(value || "auto").trim().toLowerCase();
  if (["auto", "default", "text", "gpt", "openai", "rightcodes", "right.codes", "right-codes"].includes(providerValue)) {
    return "auto";
  }
  if (providerValue === "deepseek") {
    return "deepseek";
  }
  throw new Error("--provider must be auto or deepseek");
}

function getDefaultModel(provider) {
  if (provider === "deepseek") {
    return process.env.DEEPSEEK_MODEL || "deepseek-v4-pro";
  }
  return process.env.DREAM_INSIGHTS_MODEL || process.env.DREAM_BRIEF_MODEL || process.env.TEXT_MODEL || "gpt-5.5";
}

function isSafeSlug(value) {
  return /^[a-z0-9][a-z0-9-_]*$/u.test(value);
}

function parseArgs(rawArgs) {
  const parsed = { _: [] };
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      parsed._.push(item);
      continue;
    }
    const key = item.slice(2);
    if (["dry-run", "help", "overwrite", "stdout"].includes(key)) {
      parsed[key] = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function formatError(error) {
  return error && typeof error === "object" && "message" in error ? error.message : String(error);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/generate-r4-insights.mjs <generated-slug>");
  console.log("");
  console.log("Options:");
  console.log("  --overwrite");
  console.log("  --stdout");
  console.log("  --dry-run");
  console.log("  --brief PATH");
  console.log("  --raw-dream TEXT");
  console.log("  --normalized-dream TEXT");
  console.log("  --provider auto|deepseek");
  console.log("  --api-mode auto|responses|chat");
  console.log("  --model MODEL");
}
