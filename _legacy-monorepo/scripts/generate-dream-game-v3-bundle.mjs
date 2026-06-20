#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const draftsRoot = path.join(repoRoot, "docs", "generated", "dream-game-v3-drafts");
const tmpRoot = path.join(repoRoot, ".tmp", "dream-game-v3-generation");
const defaultPromptRoot = path.join(repoRoot, ".tmp", "dream-game-v3-prompt-smoke");

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const promptDir = path.resolve(process.cwd(), required(args.promptDir, "--prompt-dir"));
  ensureInside(promptDir, defaultPromptRoot, "prompt directory");
  const bundleSkeletonPath = path.join(promptDir, "bundle-skeleton.json");
  const gameSpecPromptPath = path.join(promptDir, "game-spec.prompt.md");
  const extensionPromptPath = path.join(promptDir, "extension.prompt.md");
  for (const filePath of [bundleSkeletonPath, gameSpecPromptPath, extensionPromptPath]) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`missing prompt smoke file: ${path.relative(repoRoot, filePath)}`);
    }
  }

  const bundle = readJson(bundleSkeletonPath);
  const slug = normalizeSlug(args.slug ?? bundle.slug);
  const id = String(args.id ?? bundle.id ?? slug).trim();
  const label = String(args.label ?? bundle.label ?? slug).trim();
  const aliases = args.slug
    ? [slug]
    : Array.isArray(bundle.aliases) && bundle.aliases.length
      ? Array.from(new Set([slug, ...bundle.aliases.map((alias) => String(alias).trim()).filter(Boolean)]))
      : [slug];
  const model = String(args.model ?? process.env.DREAM_GAME_V3_CODE_MODEL ?? process.env.DREAM_GAME_CODE_MODEL ?? process.env.TEXT_MODEL ?? "gpt-5.5").trim();
  const maxTokens = readPositiveInt(args.maxTokens, 16000);
  const timeoutMs = readPositiveInt(args.timeoutMs, 300000);
  const config = readTextApiConfig(args.apiMode);
  const draftDir = path.join(draftsRoot, slug);
  const sourceDir = path.join(draftDir, "source");
  const workDir = path.join(tmpRoot, slug);
  ensureInside(draftDir, draftsRoot, "draft directory");
  ensureInside(workDir, tmpRoot, "tmp directory");
  fs.mkdirSync(sourceDir, { recursive: true });
  fs.mkdirSync(workDir, { recursive: true });

  const promptPatch = [
    "",
    "## Current Output Identity Override",
    "",
    `- slug: \`${slug}\``,
    `- id: \`${id}\``,
    `- label: \`${label}\``,
    "",
    "Use these exact values if any earlier prompt text or director JSON says otherwise.",
    "",
  ].join("\n");

  const gameSpecPrompt = fs.readFileSync(gameSpecPromptPath, "utf8") + promptPatch;
  let extensionPrompt = fs.readFileSync(extensionPromptPath, "utf8") + promptPatch;
  const resume = Boolean(args.resume);
  const gameSpecOutputPath = path.join(sourceDir, "game-spec.ts");
  const extensionOutputPath = path.join(sourceDir, "dream-renderer-extension.tsx");

  let gameSpecSourceForExtension = "";
  if (resume && fs.existsSync(gameSpecOutputPath)) {
    gameSpecSourceForExtension = fs.readFileSync(gameSpecOutputPath, "utf8");
    validateGeneratedSource(gameSpecSourceForExtension, "game-spec");
    console.log("v3-generation: game-spec resumed from existing source");
  } else {
    const gameSpecSource = enforceGeneratedGameSpecIdentity(extractSource(await callTextStage({
      config,
      maxTokens,
      model,
      prompt: gameSpecPrompt,
      stage: "game-spec",
      timeoutMs,
      workDir,
    })), id);
    validateGeneratedSource(gameSpecSource, "game-spec");
    fs.writeFileSync(gameSpecOutputPath, ensureTrailingNewline(gameSpecSource), "utf8");
    gameSpecSourceForExtension = gameSpecSource;
  }

  extensionPrompt += [
    "",
    "## Generated GameSpec Source",
    "",
    "Use this exact GameSpec as the contract for the extension. Do not invent new sprite names, object ids, flag names, frame ids, or effect types. Renderers in objectSprites must match existing `objects[].sprite` values. Motion helpers must use exact `interaction.triggerFlag`, `visibleWhenFlag`, or `effects[].triggerFlag` names from this source.",
    "",
    "```ts",
    gameSpecSourceForExtension,
    "```",
    "",
    "## Final Identity Enforcement",
    "",
    `Set \`dreamRendererExtension.id\` and \`dreamRendererExtension.gameId\` to exactly \`${id}\`.`,
    "",
  ].join("\n");

  if (resume && fs.existsSync(extensionOutputPath)) {
    const extensionSource = enforceGeneratedExtensionIdentity(fs.readFileSync(extensionOutputPath, "utf8"), id);
    validateGeneratedSource(extensionSource, "extension");
    const contractReport = analyzeGeneratedV3Contract(gameSpecSourceForExtension, extensionSource);
    writeJson(path.join(workDir, "v3-contract-report.json"), contractReport);
    if (!contractReport.ok) {
      throw new Error(`extension source failed V3 contract checks:\n- ${contractReport.fatal.join("\n- ")}`);
    }
    console.log("v3-generation: extension resumed from existing source");
  } else {
    const extensionSource = enforceGeneratedExtensionIdentity(extractSource(await callTextStage({
      config,
      maxTokens,
      model,
      prompt: extensionPrompt,
      stage: "extension",
      timeoutMs,
      workDir,
    })), id);
    validateGeneratedSource(extensionSource, "extension");
    const contractReport = analyzeGeneratedV3Contract(gameSpecSourceForExtension, extensionSource);
    writeJson(path.join(workDir, "v3-contract-report.json"), contractReport);
    if (!contractReport.ok) {
      throw new Error(`extension source failed V3 contract checks:\n- ${contractReport.fatal.join("\n- ")}`);
    }
    fs.writeFileSync(extensionOutputPath, ensureTrailingNewline(extensionSource), "utf8");
  }

  const inputBundle = {
    ...bundle,
    slug,
    id,
    label,
    renderer: "v3",
    status: bundle.status ?? "candidate",
    aliases,
    sourceFiles: {
      gameSpec: "source/game-spec.ts",
      extension: "source/dream-renderer-extension.tsx",
    },
    notes: {
      ...(bundle.notes ?? {}),
      generatedBy: "scripts/generate-dream-game-v3-bundle.mjs",
      apiMode: config.apiMode,
      model,
      promptDir: path.relative(repoRoot, promptDir).replaceAll("\\", "/"),
      sourceDiscipline: "V3 draft source only; assemble separately with scripts/assemble-dream-game-v3-bundle.mjs.",
    },
  };
  writeJson(path.join(draftDir, "input-bundle.json"), inputBundle);
  writeJson(path.join(draftDir, "generation-report.json"), {
    ok: true,
    slug,
    id,
    label,
    model,
    apiMode: config.apiMode,
    promptDir: path.relative(repoRoot, promptDir).replaceAll("\\", "/"),
    sourceFiles: inputBundle.sourceFiles,
    v3ContractReport: readJson(path.join(workDir, "v3-contract-report.json")),
    tmp: path.relative(repoRoot, workDir).replaceAll("\\", "/"),
  });

  console.log(`generated v3 draft: ${slug}`);
  console.log(`draft: ${path.relative(repoRoot, draftDir)}`);
  console.log(`next: node scripts/assemble-dream-game-v3-bundle.mjs ${path.relative(repoRoot, path.join(draftDir, "input-bundle.json"))}`);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node scripts/generate-dream-game-v3-bundle.mjs --prompt-dir .tmp/dream-game-v3-prompt-smoke/[slug]");
  console.log("");
  console.log("Options:");
  console.log("  --slug SLUG          override draft slug");
  console.log("  --id ID              override game id");
  console.log("  --label LABEL        override label");
  console.log("  --model MODEL        default: DREAM_GAME_V3_CODE_MODEL, DREAM_GAME_CODE_MODEL, TEXT_MODEL, or gpt-5.5");
  console.log("  --api-mode MODE      auto, responses, or chat; default auto");
  console.log("  --max-tokens N       default: 16000");
  console.log("  --timeout-ms N       default: 300000");
  console.log("  --resume             reuse existing source files and generate only missing stages");
  console.log("");
  console.log("This script only calls the text model and writes docs/generated/dream-game-v3-drafts/[slug]. It does not assemble or register the game.");
}

function readTextApiConfig(apiModeArg) {
  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new Error("Missing TEXT_BASE_URL/TEXT_API_KEY or OPENAI_BASE_URL/OPENAI_API_KEY in environment.");
  }
  const normalizedBaseUrl = baseUrl.replace(/\/+$/u, "");
  const requestedApiMode = String(apiModeArg ?? process.env.DREAM_GAME_V3_API_MODE ?? process.env.TEXT_API_MODE ?? "auto").trim().toLowerCase();
  if (!["auto", "responses", "chat"].includes(requestedApiMode)) {
    throw new Error("--api-mode must be auto, responses, or chat");
  }
  const apiMode = requestedApiMode === "auto" ? (/(^|\/)codex\/v1$/i.test(normalizedBaseUrl) ? "responses" : "chat") : requestedApiMode;
  return { apiKey, apiMode, baseUrl: normalizedBaseUrl };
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
    return { ok: response.ok, rawText, status: response.status };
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
      return { ok: false, rawText: await response.text(), status: response.status, text: "" };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const state = {
      buffer: "",
      completedText: "",
      errors: [],
      rawText: "",
      text: "",
    };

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

    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);

    if (state.errors.length > 0) {
      return { ok: false, rawText: state.rawText, status: response.status, text: state.text, error: state.errors.join("; ") };
    }

    return {
      ok: true,
      rawText: state.rawText,
      status: response.status,
      text: state.text || state.completedText,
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
    return;
  }

  if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
    state.text += event.delta;
    return;
  }
  if (event.type === "response.completed" && typeof event.response?.output_text === "string") {
    state.completedText = event.response.output_text;
    return;
  }
  if (event.type === "response.failed" || event.type === "response.error") {
    state.errors.push(event.response?.error?.message ?? event.error?.message ?? JSON.stringify(event));
  }
}

async function callTextStage({ config, maxTokens, model, prompt, stage, timeoutMs, workDir }) {
  const started = Date.now();
  const response = await callWithTransientRetry(
    () =>
      config.apiMode === "responses"
        ? fetchResponsesCompletion({
            body: {
              input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }],
              instructions:
                "You are a strict source-file generation engine for an automated build pipeline. Follow the user prompt exactly. Return only the requested file content, without commentary, plans, tool calls, or extra wrapping.",
              max_output_tokens: maxTokens,
              model,
              stream: true,
            },
            config,
            timeoutMs,
          })
        : fetchChatCompletion({
            body: {
              model,
              messages: [{ role: "user", content: prompt }],
              temperature: 0.12,
              max_tokens: maxTokens,
            },
            config,
            timeoutMs,
          }),
    { logPrefix: "v3-generation", stage },
  );
  const rawPath = path.join(workDir, `${stage}.raw.txt`);
  fs.writeFileSync(rawPath, response.rawText, "utf8");

  if (!response.ok) {
    const detail = response.error ? `, error=${response.error}` : "";
    throw new Error(`${stage} request failed: HTTP ${response.status}${detail}, ${Date.now() - started}ms, raw=${path.relative(repoRoot, rawPath)}`);
  }

  const text = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText, stage, rawPath);
  fs.writeFileSync(path.join(workDir, `${stage}.txt`), text, "utf8");
  console.log(`v3-generation: ${stage} done in ${Date.now() - started}ms via ${config.apiMode}`);
  return text;
}

async function callWithTransientRetry(operation, { logPrefix, stage }) {
  const delaysMs = [15000, 30000];
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= delaysMs.length || !isTransientRequestError(error)) {
        throw error;
      }
      const delayMs = delaysMs[attempt];
      console.warn(`${logPrefix}: ${stage} transient request error (${error.message}); retrying in ${delayMs}ms`);
      await sleep(delayMs);
    }
  }
}

function isTransientRequestError(error) {
  const message = String(error?.message ?? error);
  return /fetch failed|network|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|UND_ERR|aborted/i.test(message);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractChatCompletionText(rawText, stage, rawPath) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new Error(`${stage} response was not JSON: ${error.message}; raw=${path.relative(repoRoot, rawPath)}`);
  }
  const content = parsed.choices?.[0]?.message?.content;
  return Array.isArray(content)
    ? content.map((block) => (typeof block === "string" ? block : block?.text ?? "")).join("\n")
    : String(content ?? "");
}

function extractSource(text) {
  const trimmed = String(text ?? "").trim();
  const fenceMatch = trimmed.match(/```(?:tsx?|typescript)?\s*([\s\S]*?)```/i);
  return (fenceMatch ? fenceMatch[1] : trimmed).trim();
}

function enforceGeneratedGameSpecIdentity(source, id) {
  return source.replace(
    /(export\s+const\s+gameSpec\s*:\s*PixelDreamV3GameSpec\s*=\s*\{\s*id\s*:\s*)["'][^"']+["']/,
    `$1${JSON.stringify(id)}`,
  );
}

function enforceGeneratedExtensionIdentity(source, id) {
  return source
    .replace(
      /(export\s+const\s+dreamRendererExtension\s*:\s*DreamRendererExtension\s*=\s*\{\s*id\s*:\s*)["'][^"']+["']/,
      `$1${JSON.stringify(id)}`,
    )
    .replace(/(\bgameId\s*:\s*)["'][^"']+["']/, `$1${JSON.stringify(id)}`);
}

function validateGeneratedSource(source, stage) {
  const fatal = [];
  const forbidden = [
    /to=(shell|update_plan|functions|multi_tool_use)/i,
    /\bapply_patch\b/i,
    /\brg --files\b/i,
    /\bAGENTS\.md\b/i,
    /\bI['’]ll\b/i,
    /\bI\s+found\b/i,
    /\bImplemented\b/i,
  ];
  for (const pattern of forbidden) {
    if (pattern.test(source)) {
      fatal.push(`${stage} source contains agent/tool transcript text`);
      break;
    }
  }
  if (stage === "game-spec" && !/\bexport\s+const\s+gameSpec\s*:\s*PixelDreamV3GameSpec\b/.test(source)) {
    fatal.push("game-spec source must export const gameSpec: PixelDreamV3GameSpec");
  }
  if (stage === "extension" && !/\bexport\s+const\s+dreamRendererExtension\s*:\s*DreamRendererExtension\b/.test(source)) {
    fatal.push("extension source must export const dreamRendererExtension: DreamRendererExtension");
  }
  if (stage === "extension" && /\bcontext\.frame\b/.test(source)) {
    fatal.push("extension source must not use context.frame; define a numeric local frame object");
  }
  if (stage === "extension" && /<V3OccludingFrame\b[\s\S]*?\b(?:left|top|width|height)=\{/.test(source)) {
    fatal.push("extension source must pass V3OccludingFrame geometry as frame={{ x, y, width, height }}, not direct left/top/width/height props");
  }
  if (
    stage === "extension" &&
    /import\s*{[^}]*\bV3(?:AttachedGlow|DriftingMotes|LightBeam|OccludingFrame|RisingMotes)\b[^}]*}\s*from\s+["']\.\.\/\.\.\/pixel-dream-v3-motion["']/.test(source)
  ) {
    fatal.push("extension source must import V3 primitives from ../../pixel-dream-v3-primitives, not ../../pixel-dream-v3-motion");
  }
  if (stage === "extension" && /\bV3(?:Phase|Progress|EaseInOut|Loop|Yoyo)\b/.test(source)) {
    fatal.push("extension source must use lowercase v3Phase/v3Progress/v3EaseInOut/v3Loop/v3Yoyo helper names");
  }
  if (
    stage === "extension" &&
    /<V3(?:AttachedGlow|LightBeam|RisingMotes|DriftingMotes|ParticleField)\b[\s\S]*?\b(?:left|top|width|height)=["']/.test(source)
  ) {
    fatal.push("extension source must pass numeric left/top/width/height props to V3 primitives, not strings");
  }
  if (stage === "extension" && hasHelperRectWithoutAbsolutePosition(source)) {
    fatal.push("extension source uses context.helpers.rect(...) on a wrapper without nearby position: \"absolute\"; helper rect does not set positioning");
  }
  if (fatal.length > 0) {
    throw new Error(`${stage} generated source failed local sanity checks:\n- ${fatal.join("\n- ")}`);
  }
}

function hasHelperRectWithoutAbsolutePosition(source) {
  const text = String(source);
  for (const match of text.matchAll(/\b(?:(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*)?(?:context\.)?helpers\.rect\s*\(/g)) {
    const variableName = match[1];
    if (!helperRectCallHasNearbyAbsolutePosition(text, match.index, variableName)) {
      return true;
    }
  }
  return false;
}

function helperRectCallHasNearbyAbsolutePosition(text, matchIndex, variableName) {
  if (!variableName) {
    const nearby = text.slice(Math.max(0, matchIndex - 180), matchIndex + 520);
    return /position\s*:\s*["']absolute["']/.test(nearby);
  }

  const statementEnd = text.indexOf(";", matchIndex);
  const tailStart = statementEnd >= 0 ? statementEnd + 1 : matchIndex;
  const tail = text.slice(tailStart, tailStart + 9000);
  const variableUse = tail.search(new RegExp(`\\b${escapeRegExp(variableName)}\\b`));
  const absoluteUse = tail.search(/position\s*:\s*["']absolute["']/);
  return variableUse >= 0 && absoluteUse >= 0 && Math.abs(absoluteUse - variableUse) < 8000;
}

function analyzeGeneratedV3Contract(gameSpecSource, extensionSource) {
  const specSprites = extractQuotedValues(gameSpecSource, /\bsprite\s*:\s*"([^"]+)"/g);
  const specEffects = extractQuotedValues(gameSpecSource, /\btype\s*:\s*"([^"]+)"/g);
  const extensionSprites = extractObjectLiteralKeys(extensionSource, "objectSprites");
  const extensionEffects = extractObjectLiteralKeys(extensionSource, "effectTypes");
  const baseSprites = extractBaseRendererSpriteIds();
  const baseEffects = extractBaseRendererEffectTypes();
  const allowedInvisibleSprites = new Set(["v3_empty_hotspot"]);
  const fatal = [];
  const warnings = [];

  const unusedObjectHandlers = extensionSprites.filter((sprite) => !specSprites.includes(sprite));
  const missingSpriteHandlers = specSprites.filter((sprite) => !extensionSprites.includes(sprite) && !baseSprites.has(sprite) && !allowedInvisibleSprites.has(sprite));
  const missingEffectHandlers = specEffects.filter((effect) => !extensionEffects.includes(effect) && !baseEffects.has(effect));

  if (unusedObjectHandlers.length > 0) {
    fatal.push(`objectSprites contains keys not used by GameSpec objects[].sprite: ${unusedObjectHandlers.join(", ")}`);
  }
  if (missingSpriteHandlers.length > 0) {
    fatal.push(`GameSpec uses dream-specific sprites that neither V3 base renderer nor extension renders: ${missingSpriteHandlers.join(", ")}`);
  }
  if (missingEffectHandlers.length > 0) {
    fatal.push(`GameSpec effects[].type lacks extension/base effect handler: ${missingEffectHandlers.join(", ")}`);
  }

  const smallLevels = extractLevelWidths(gameSpecSource).filter((level) => level.width < 800);
  if (smallLevels.length > 0) {
    warnings.push(`level.width below 800 on a 960x540 renderer canvas: ${smallLevels.map((level) => `${level.id}:${level.width}`).join(", ")}`);
  }

  const geometryReport = analyzeGeometryAnchors(gameSpecSource);
  fatal.push(...geometryReport.fatal);
  warnings.push(...geometryReport.warnings);
  const readabilityReport = analyzeReadabilityColors(gameSpecSource, extensionSource);
  warnings.push(...readabilityReport.warnings);
  const qualityGateReport = analyzeV3QualityGate(gameSpecSource, extensionSource);
  warnings.push(...qualityGateReport.warnings);

  return {
    ok: fatal.length === 0,
    fatal,
    warnings,
    stats: {
      specSprites,
      extensionSprites,
      specEffects,
      extensionEffects,
      smallLevels,
      geometryAnchors: geometryReport.stats,
      readability: readabilityReport.stats,
      qualityGate: qualityGateReport.stats,
    },
  };
}

function extractQuotedValues(source, pattern) {
  return Array.from(new Set([...String(source).matchAll(pattern)].map((match) => match[1]))).sort();
}

function extractObjectLiteralKeys(source, propertyName) {
  const block = extractObjectLiteralBlock(source, propertyName);
  if (!block) {
    return [];
  }
  const keys = [];
  let index = 0;
  while (index < block.length) {
    index = skipWhitespaceAndCommas(block, index);
    if (index >= block.length) {
      break;
    }

    const parsed = readObjectKey(block, index);
    if (!parsed) {
      index += 1;
      continue;
    }
    let cursor = skipWhitespaceAndCommas(block, parsed.nextIndex);
    if (block[cursor] !== ":") {
      index = parsed.nextIndex;
      continue;
    }
    keys.push(parsed.key);
    index = skipObjectValue(block, cursor + 1);
  }
  return Array.from(new Set(keys)).sort();
}

function skipWhitespaceAndCommas(value, startIndex) {
  let index = startIndex;
  while (index < value.length && /[\s,]/.test(value[index])) {
    index += 1;
  }
  return index;
}

function readObjectKey(value, startIndex) {
  const quote = value[startIndex];
  if (quote === "\"" || quote === "'") {
    let index = startIndex + 1;
    while (index < value.length) {
      if (value[index] === "\\" && index + 1 < value.length) {
        index += 2;
        continue;
      }
      if (value[index] === quote) {
        return { key: value.slice(startIndex + 1, index), nextIndex: index + 1 };
      }
      index += 1;
    }
    return undefined;
  }

  const match = value.slice(startIndex).match(/^([A-Za-z_$][A-Za-z0-9_$]*)/);
  if (!match) {
    return undefined;
  }
  return { key: match[1], nextIndex: startIndex + match[1].length };
}

function skipObjectValue(value, startIndex) {
  let depth = 0;
  let quote = "";
  for (let index = startIndex; index < value.length; index += 1) {
    const char = value[index];
    if (quote) {
      if (char === "\\" && index + 1 < value.length) {
        index += 1;
        continue;
      }
      if (char === quote) {
        quote = "";
      }
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{" || char === "(" || char === "[") {
      depth += 1;
      continue;
    }
    if (char === "}" || char === ")" || char === "]") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (char === "," && depth === 0) {
      return index + 1;
    }
  }
  return value.length;
}

function extractObjectLiteralBlock(source, propertyName) {
  const propertyIndex = String(source).indexOf(`${propertyName}:`);
  if (propertyIndex < 0) {
    return "";
  }
  const openIndex = source.indexOf("{", propertyIndex);
  if (openIndex < 0) {
    return "";
  }
  let depth = 0;
  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];
    if (char === "{") {
      depth += 1;
    }
    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openIndex + 1, index);
      }
    }
  }
  return "";
}

function extractBaseRendererSpriteIds() {
  const rendererPath = path.join(repoRoot, "apps", "mobile", "src", "components", "pixel-dream-renderer-v3.tsx");
  if (!fs.existsSync(rendererPath)) {
    return new Set();
  }
  const source = fs.readFileSync(rendererPath, "utf8");
  return new Set(extractQuotedValues(source, /\bobject\.sprite\s*===\s*"([^"]+)"/g));
}

function extractBaseRendererEffectTypes() {
  const rendererPath = path.join(repoRoot, "apps", "mobile", "src", "components", "pixel-dream-renderer-v3.tsx");
  if (!fs.existsSync(rendererPath)) {
    return new Set();
  }
  const source = fs.readFileSync(rendererPath, "utf8");
  return new Set(extractQuotedValues(source, /\beffect\.type\s*===\s*"([^"]+)"/g));
}

function extractLevelWidths(source) {
  const levels = [];
  for (const match of String(source).matchAll(/\{\s*id\s*:\s*"([^"]+)"\s*,\s*name\s*:\s*"[^"]+"\s*,\s*objective\s*:\s*"[^"]+"\s*,\s*width\s*:\s*(\d+)/g)) {
    levels.push({ id: match[1], width: Number(match[2]) });
  }
  return levels;
}

function analyzeGeometryAnchors(source) {
  const anchors = extractArrayRecords(source, "geometryAnchors");
  const walkableZones = extractArrayRecords(source, "walkableZones");
  const frames = extractArrayRecords(source, "occludingFrames");
  const objects = extractArrayRecords(source, "objects");
  const effects = extractArrayRecords(source, "effects");
  const exits = extractPropertyObjectRecords(source, "exit");
  const fatal = [];
  const warnings = [];
  const anchorCounts = new Map();
  const anchorMap = new Map();

  for (const anchor of anchors) {
    if (!anchor.id) {
      warnings.push("geometryAnchors contains an anchor without id");
      continue;
    }
    anchorCounts.set(anchor.id, (anchorCounts.get(anchor.id) ?? 0) + 1);
    if (!anchorMap.has(anchor.id)) {
      anchorMap.set(anchor.id, anchor);
    }
  }

  const duplicateAnchors = [...anchorCounts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
  if (duplicateAnchors.length > 0) {
    warnings.push(`geometryAnchors id should be unique across the generated spec to avoid cross-level ambiguity: ${duplicateAnchors.join(", ")}`);
  }
  if (anchors.length === 0 && (walkableZones.length > 0 || frames.length > 0 || objects.some((object) => object.sprite === "v3_empty_hotspot"))) {
    warnings.push("V3 spatial records exist without geometryAnchors; debug can show collisions, but cannot prove visible/interactive/physical alignment");
  }

  for (const item of [
    ...walkableZones.map((record) => ({ kind: "walkableZone", record })),
    ...frames.map((record) => ({ kind: "occludingFrame", record })),
    ...objects.map((record) => ({ kind: record.sprite === "v3_empty_hotspot" ? "emptyHotspot" : "object", record })),
    ...effects.map((record) => ({ kind: "effect", record })),
    ...exits.map((record) => ({ kind: "exit", record })),
  ]) {
    if (!item.record.anchorId) {
      continue;
    }
    if (!anchorMap.has(item.record.anchorId)) {
      fatal.push(`${item.kind} ${item.record.id ?? item.record.label ?? item.record.triggerFlag ?? "unknown"} references missing geometryAnchor ${item.record.anchorId}`);
    }
  }

  for (const zone of walkableZones) {
    if (!zone.anchorId) {
      warnings.push(`walkableZone ${zone.id ?? "unknown"} has no anchorId; visible surface and collision may drift apart`);
    }
    if (zone.endY !== undefined && !zone.anchorId) {
      warnings.push(`sloped walkableZone ${zone.id ?? "unknown"} has endY but no anchorId; slope direction cannot be checked`);
    }
    const anchor = zone.anchorId ? anchorMap.get(zone.anchorId) : undefined;
    if (zone.endY !== undefined && anchor && anchor.endY === undefined) {
      warnings.push(`sloped walkableZone ${zone.id ?? "unknown"} references anchor ${zone.anchorId}, but the anchor has no endY direction`);
    }
    if (zone.endY !== undefined && anchor?.endY !== undefined && Math.sign(zone.endY - zone.y) !== Math.sign(anchor.endY - anchor.y)) {
      warnings.push(`sloped walkableZone ${zone.id ?? "unknown"} direction disagrees with anchor ${zone.anchorId}`);
    }
  }

  for (const frame of frames) {
    if (!frame.anchorId) {
      warnings.push(`occludingFrame ${frame.id ?? "unknown"} has no anchorId; clipped motion may not align with its visible frame`);
    }
  }

  for (const object of objects) {
    if (object.sprite === "v3_empty_hotspot" && !object.anchorId) {
      warnings.push(`v3_empty_hotspot ${object.id ?? "unknown"} has no anchorId; trigger area may not match the visible subject`);
    }
  }

  for (const exit of exits) {
    if (!exit.disabled && (exit.requiresFlag || exit.nextLevelId) && !exit.anchorId) {
      warnings.push(`exit ${exit.label ?? exit.nextLevelId ?? "unknown"} has no anchorId; transition trigger may drift away from the visible route/frame`);
    }
  }

  for (const item of [
    ...walkableZones.map((record) => ({ kind: "walkableZone", record })),
    ...frames.map((record) => ({ kind: "occludingFrame", record })),
    ...objects.map((record) => ({ kind: record.sprite === "v3_empty_hotspot" ? "emptyHotspot" : "object", record })),
    ...effects.map((record) => ({ kind: "effect", record })),
  ]) {
    if (!item.record.anchorId || duplicateAnchors.includes(item.record.anchorId)) {
      continue;
    }
    const anchor = anchorMap.get(item.record.anchorId);
    const anchorBounds = anchor ? boundsFromRecord(anchor) : undefined;
    const recordBounds = boundsFromRecord(item.record);
    if (anchorBounds && recordBounds && !boundsAreNear(anchorBounds, recordBounds)) {
      warnings.push(`${item.kind} ${item.record.id ?? "unknown"} is far from geometryAnchor ${item.record.anchorId}; visible, interaction, effect, or collision geometry may be detached`);
    }
  }

  for (const exit of exits) {
    if (!exit.anchorId || duplicateAnchors.includes(exit.anchorId)) {
      continue;
    }
    const anchor = anchorMap.get(exit.anchorId);
    if (anchor && exit.x !== undefined && !numberInRange(exit.x, anchor.x - (exit.range ?? 48), anchor.x + anchor.width + (exit.range ?? 48))) {
      warnings.push(`exit ${exit.label ?? exit.anchorId} x is outside geometryAnchor ${exit.anchorId}; transition trigger may be offset from the visible frame/path`);
    }
  }

  return {
    fatal,
    warnings,
    stats: {
      anchors: anchors.length,
      walkableZones: walkableZones.length,
      occludingFrames: frames.length,
      emptyHotspots: objects.filter((object) => object.sprite === "v3_empty_hotspot").length,
      anchoredRecords: [...walkableZones, ...frames, ...objects, ...effects, ...exits].filter((record) => Boolean(record.anchorId)).length,
      duplicateAnchors,
    },
  };
}

function analyzeReadabilityColors(gameSpecSource, extensionSource) {
  const colors = extractHexColors(`${gameSpecSource}\n${extensionSource}`);
  const luminances = colors.map((color) => ({ color, luminance: relativeLuminance(color) })).filter((item) => Number.isFinite(item.luminance));
  const high = luminances.filter((item) => item.luminance >= 0.86);
  const low = luminances.filter((item) => item.luminance <= 0.24);
  const warnings = [];
  if (luminances.length >= 12 && high.length / luminances.length > 0.55 && low.length / luminances.length < 0.2) {
    warnings.push("many generated colors are very high-luminance with few dark anchors; verify the scene is not pale-on-pale or whiteout unreadable");
  }
  return {
    warnings,
    stats: {
      colorCount: luminances.length,
      highLuminanceCount: high.length,
      lowLuminanceCount: low.length,
    },
  };
}

function analyzeV3QualityGate(gameSpecSource, extensionSource) {
  const anchors = extractArrayRecords(gameSpecSource, "geometryAnchors");
  const walkableZones = extractArrayRecords(gameSpecSource, "walkableZones");
  const frames = extractArrayRecords(gameSpecSource, "occludingFrames");
  const objects = extractArrayRecords(gameSpecSource, "objects");
  const effects = extractArrayRecords(gameSpecSource, "effects");
  const levels = extractArrayRecords(gameSpecSource, "levels");
  const exits = extractPropertyObjectRecords(gameSpecSource, "exit");
  const triggerFlags = extractQuotedValues(gameSpecSource, /\btriggerFlag\s*:\s*"([^"]+)"/g);
  const nextLevelIds = extractQuotedValues(gameSpecSource, /\bnextLevelId\s*:\s*"([^"]+)"/g);
  const colors = extractHexColors(`${gameSpecSource}\n${extensionSource}`);
  const warnings = [];

  const compositorAnchors = anchors.filter((anchor) => anchor.role === "compositor");
  const nonGroundWalkableZones = walkableZones.filter((zone) => !isGroundLikeWalkableZone(zone));
  const extensionMentionsWalkables = /\bwalkableZones\b/.test(extensionSource);
  const extensionUsesMotionClock = /\bactiveFlags\b/.test(extensionSource) && /\bv3(?:Progress|Phase|Loop|Yoyo|EaseInOut)\b/.test(extensionSource);
  const extensionNeedsClock = /\bneedsContinuousClock\s*:\s*true\b/.test(extensionSource);
  const extensionViewCount = countPattern(extensionSource, /<View\b/g);
  const helperRectCount = countPattern(extensionSource, /\bhelpers\.rect\s*\(/g);
  const lineCount = String(extensionSource).split(/\r?\n/u).length;
  const hasMotionBeats = triggerFlags.length > 0 || effects.some((effect) => effect.triggerFlag || /durationMs\s*:/.test(effect.raw ?? ""));
  const scaleReport = analyzeScaleAnchors(anchors, objects, extensionSource);
  warnings.push(...scaleReport.warnings);
  const motionLawReport = analyzeMotionLawNarrativeRoutes({
    anchors,
    extensionSource,
    gameSpecSource,
    walkableZones: nonGroundWalkableZones,
  });
  warnings.push(...motionLawReport.warnings);
  const particleReport = analyzeParticleSemantics({ effects, extensionSource, gameSpecSource });
  warnings.push(...particleReport.warnings);

  if (levels.length > 0 && compositorAnchors.length === 0 && objects.length + effects.length >= 6) {
    warnings.push("review: no geometryAnchor role \"compositor\" found; if this is a spatial-system dream, verify the scene still reads as one coherent drawing");
  }

  if (nonGroundWalkableZones.length > 0 && !extensionMentionsWalkables) {
    warnings.push("quality gate: non-ground walkableZones exist but extension never reads walkableZones; visible surfaces may not match collision surfaces");
  }

  const broadFloatingZones = nonGroundWalkableZones.filter((zone) => (zone.width ?? 0) > 260 || (zone.height ?? 0) > 72);
  if (broadFloatingZones.length > 0) {
    warnings.push(`quality gate: broad non-ground walkableZones need explicit visible top edges, otherwise players may stand in air: ${broadFloatingZones.map((zone) => zone.id ?? "unknown").join(", ")}`);
  }
  const stepReachWarnings = findPotentialStepReachWarnings(nonGroundWalkableZones);
  warnings.push(...stepReachWarnings);

  const unsignaledZones = nonGroundWalkableZones.filter((zone) => zone.id && !sourceMentionsId(extensionSource, zone.id) && !extensionMentionsWalkables);
  if (unsignaledZones.length > 0) {
    warnings.push(`quality gate: non-ground walkableZones are not referenced by id or by walkableZones in extension; verify they are visibly drawn: ${unsignaledZones.map((zone) => zone.id).join(", ")}`);
  }

  const unsyncedFlaggedZones = nonGroundWalkableZones.filter((zone) => zone.visibleWhenFlag && !sourceMentionsToken(extensionSource, zone.visibleWhenFlag));
  if (unsyncedFlaggedZones.length > 0) {
    warnings.push(`quality gate: flagged walkableZones use visibleWhenFlag values that extension does not mention; animation and collision timing may drift: ${unsyncedFlaggedZones.map((zone) => `${zone.id ?? "unknown"}:${zone.visibleWhenFlag}`).join(", ")}`);
  }

  const extensionHasFrameClipping = /overflow\s*:\s*["']hidden["']/.test(extensionSource);
  if (frames.length > 0 && !extensionHasFrameClipping && !/\boccludingFrames\b/.test(extensionSource) && frames.filter((frame) => frame.id && sourceMentionsId(extensionSource, frame.id)).length === 0) {
    warnings.push("quality gate: occludingFrames exist but extension does not read occludingFrames or mention frame ids; verify frame-bounded motion is actually clipped");
  }

  if (hasMotionBeats && !extensionUsesMotionClock) {
    warnings.push("quality gate: triggers/effects exist but extension does not use activeFlags with V3 motion helpers; interaction may collapse into static visibility changes");
  }

  if (hasMotionBeats && !extensionNeedsClock) {
    warnings.push("quality gate: triggers/effects exist but extension does not set needsContinuousClock: true; sustained animation may not advance smoothly");
  }

  if (levels.length <= 1 && triggerFlags.length <= 1 && nextLevelIds.length === 0 && objects.length < 6 && effects.length < 3) {
    warnings.push("review: compact single-space candidate; judge source fidelity and scene completion before adding any extra mechanic or object");
  }
  if (levels.length === 1 && triggerFlags.length <= 2 && nextLevelIds.length === 0 && objects.length <= 5 && effects.length <= 3) {
    warnings.push("review: single-space candidate is compact; this is acceptable when the dream image is complete, otherwise rerun expression rather than add filler");
  }

  if (helperRectCount > 0 && compositorAnchors.length === 0) {
    warnings.push("review: extension uses positioned helper rects without a compositor anchor; verify the scene is still visually unified");
  }

  const rightEdgeTransitionExits = exits.filter((exit) => !exit.disabled && exit.nextLevelId && Number(exit.x) >= 850);
  if (rightEdgeTransitionExits.length > 0) {
    warnings.push(`review: transition exits near the far right edge should be verified as visible dream thresholds rather than default side exits: ${rightEdgeTransitionExits.map((exit) => exit.label ?? exit.nextLevelId ?? "unknown").join(", ")}`);
  }

  return {
    warnings,
    stats: {
      broadFloatingWalkableZones: broadFloatingZones.length,
      colorCount: colors.length,
      compositorAnchors: compositorAnchors.length,
      extensionLineCount: lineCount,
      extensionViewCount,
      frameCount: frames.length,
      levelCount: levels.length,
      motionBeatCount: triggerFlags.length + effects.filter((effect) => effect.triggerFlag).length,
      nonGroundWalkableZones: nonGroundWalkableZones.length,
      objectCount: objects.length,
      rightEdgeTransitionExitCount: rightEdgeTransitionExits.length,
      scaleAnchorWarnings: scaleReport.warnings.length,
      scaleKeywordRecords: scaleReport.stats.scaleKeywordRecords,
      largeSubjectAnchors: scaleReport.stats.largeSubjectAnchors,
      stepReachWarningCount: stepReachWarnings.length,
      motionLawRouteReviewWarnings: motionLawReport.warnings.length,
      particleSemanticWarnings: particleReport.warnings.length,
      particleLikeEffects: particleReport.stats.particleLikeEffects,
      particlePrimitiveUsages: particleReport.stats.particlePrimitiveUsages,
      effectCount: effects.length,
    },
  };
}

function analyzeParticleSemantics({ effects, extensionSource, gameSpecSource }) {
  const warnings = [];
  const particleEffects = effects.filter(isParticleLikeRecord);
  const primitiveUsages = countPattern(extensionSource, /\bV3(?:RisingMotes|DriftingMotes|ParticleField)\b/g);
  const combinedSource = `${gameSpecSource}\n${extensionSource}`;
  if (particleEffects.length === 0 && primitiveUsages === 0) {
    return {
      warnings,
      stats: {
        particleLikeEffects: 0,
        particlePrimitiveUsages: primitiveUsages,
      },
    };
  }

  const unanchored = particleEffects.filter((effect) => !effect.anchorId);
  if (unanchored.length > 0) {
    warnings.push(
      `quality gate: particle-like effects should use anchorId so motes/dust/snow/ashes stay attached to their source: ${unanchored.map((effect) => effect.id ?? effect.type ?? "unknown").join(", ")}`,
    );
  }

  const broad = particleEffects.filter((effect) => (effect.width ?? 0) > 540 || (effect.height ?? 0) > 340);
  if (broad.length > 0) {
    warnings.push(
      `quality gate: broad particle-like effects can become generic full-screen texture; verify source, frame, and direction are readable: ${broad.map((effect) => effect.id ?? effect.type ?? "unknown").join(", ")}`,
    );
  }

  const weakSourceNames = particleEffects.filter((effect) => !hasParticleSourceSignal(recordText(effect)));
  if (weakSourceNames.length > 0) {
    warnings.push(
      `quality gate: particle-like effect names should identify their source material or subject, not only "motes/glow/effect": ${weakSourceNames.map((effect) => effect.id ?? effect.type ?? "unknown").join(", ")}`,
    );
  }

  if (primitiveUsages > 0 && !hasParticleDirectionSignal(combinedSource)) {
    warnings.push("quality gate: V3 particle primitives are used without clear rise/fall/drift/rain/snow/smoke direction language; verify particles are dream-specific traces, not generic decoration");
  }

  return {
    warnings,
    stats: {
      particleLikeEffects: particleEffects.length,
      particlePrimitiveUsages: primitiveUsages,
    },
  };
}

function analyzeMotionLawNarrativeRoutes({ anchors, extensionSource, gameSpecSource, walkableZones }) {
  const warnings = [];
  if (walkableZones.length === 0) {
    return { warnings };
  }

  const combinedSource = `${gameSpecSource}\n${extensionSource}`;
  const hasMotionLawSignal =
    /\bv3(?:PendulumAngle|RotationAngle|PointOnRotatedSegment|OrbitPoint)\b/.test(extensionSource) ||
    /pendulum|pivot|rotate|rotation|swing|hanging|rope|clock|dial|hand|lantern|wheel|orbit|hinge|brush|paint|钟|表|指针|旋转|摆|绳|灯笼|悬挂|钟摆|门轴|画笔/.test(combinedSource.toLowerCase());

  if (!hasMotionLawSignal) {
    return { warnings };
  }

  warnings.push(
    "quality gate: motion-law candidate creates non-ground walkableZones; keep them only when they are narrative-causal routes that help the player reach, enter, observe, escape, or trigger a dream subject, not default stair/platform filler",
  );

  const anchorById = new Map(anchors.filter((anchor) => anchor.id).map((anchor) => [anchor.id, anchor]));
  const routeText = walkableZones.map((zone) => `${recordText(zone)} ${recordText(anchorById.get(zone.anchorId) ?? {})}`).join(" ");
  if (!hasNarrativeRouteSignal(routeText)) {
    warnings.push(
      `quality gate: non-ground walkableZones in a motion-law scene do not clearly name their source or narrative job: ${walkableZones.map((zone) => zone.id ?? "unknown").join(", ")}`,
    );
  }

  return { warnings };
}

function analyzeScaleAnchors(anchors, objects, extensionSource) {
  const warnings = [];
  const records = [...anchors, ...objects];
  const subjectAnchors = anchors.filter((anchor) => anchor.role === "subject");
  const largeSubjectAnchors = subjectAnchors.filter(isLargeScaleRecord);
  const scaleKeywordRecords = records.filter(hasScaleKeyword);
  const referenceRecords = records.filter(isScaleReferenceRecord);

  for (const subject of largeSubjectAnchors) {
    const otherReferences = referenceRecords.filter((record) => record.id !== subject.id && record.anchorId !== subject.id);
    if (otherReferences.length === 0) {
      warnings.push(`quality gate: large subject ${subject.id ?? subject.label ?? "unknown"} has no obvious scale-reference record; add readable nearby buildings, doors, people, windows, ground contact, or foreground objects`);
    }
    if (subject.id && !sourceMentionsId(extensionSource, subject.id) && !/\bgeometryAnchors\b/.test(extensionSource)) {
      warnings.push(`quality gate: large subject anchor ${subject.id} is not referenced by extension; scale-critical silhouettes may be absent from the drawn scene`);
    }
  }

  const undersizedScaleSubjects = scaleKeywordRecords.filter((record) => isScaleCriticalRecord(record) && !isDistantScaleRecord(record) && !isLargeScaleRecord(record));
  if (undersizedScaleSubjects.length > 0) {
    warnings.push(`quality gate: scale-critical records look small or average-sized; verify the dream's size relationship is readable: ${undersizedScaleSubjects.map((record) => record.id ?? record.label ?? "unknown").join(", ")}`);
  }

  return {
    warnings,
    stats: {
      largeSubjectAnchors: largeSubjectAnchors.length,
      scaleKeywordRecords: scaleKeywordRecords.length,
      scaleReferenceRecords: referenceRecords.length,
    },
  };
}

function findPotentialStepReachWarnings(zones) {
  const warnings = [];
  const groups = new Map();
  for (const zone of zones) {
    if (zone.x === undefined || zone.y === undefined || zone.width === undefined) {
      continue;
    }
    const key = zone.anchorId ?? "unanchored";
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(zone);
  }

  for (const [anchorId, group] of groups.entries()) {
    const stepLike = group
      .filter((zone) => (zone.width ?? 0) <= 180 && (zone.height ?? 10) <= 32)
      .sort((first, second) => second.y - first.y);
    if (stepLike.length < 2) {
      continue;
    }
    for (let index = 1; index < stepLike.length; index += 1) {
      const lower = stepLike[index - 1];
      const upper = stepLike[index];
      const verticalRise = lower.y - upper.y;
      const horizontalGap = intervalGap(lower.x, lower.x + lower.width, upper.x, upper.x + upper.width);
      if (verticalRise > 38 || horizontalGap > 64) {
        warnings.push(`quality gate: possible unreachable or floaty step gap on anchor ${anchorId}: ${lower.id ?? "lower"} -> ${upper.id ?? "upper"} has rise ${verticalRise}px and horizontal gap ${horizontalGap}px`);
        break;
      }
    }
  }
  return warnings;
}

function intervalGap(firstStart, firstEnd, secondStart, secondEnd) {
  if (firstEnd >= secondStart && secondEnd >= firstStart) {
    return 0;
  }
  return Math.min(Math.abs(secondStart - firstEnd), Math.abs(firstStart - secondEnd));
}

function isGroundLikeWalkableZone(zone) {
  const text = [zone.id, zone.label, zone.role, zone.debugLabel].filter(Boolean).join(" ").toLowerCase();
  return /(^|[-_\s])(floor|ground|road|street|aisle|base|floorzone|groundzone)([-_\s]|$)/.test(text);
}

function hasNarrativeRouteSignal(text) {
  return /reach|enter|observe|escape|trigger|toward|under|beneath|door|exit|threshold|approach|cross|bridge|path|route|shadow|light|beam|key|fold|branch|ring|crack|lip|lantern|clock|paper|paint|brush|piano|moon|rope|够|到达|进入|观察|逃离|触发|靠近|门|出口|门槛|跨|桥|路|路径|影|光|琴键|纸|裂缝|边缘|灯笼|钟|表|画笔|月/.test(
    String(text).toLowerCase(),
  );
}

function hasScaleKeyword(record) {
  return /巨|巨大|巨型|巨人|巨眼|大眼|土星|星球|行星|月亮|地平线|giant|huge|massive|enormous|tall|planet|saturn|moon|horizon|eye/.test(recordText(record));
}

function isScaleCriticalRecord(record) {
  return /巨大|巨型|巨人|巨眼|大眼|土星|星球|行星|giant|huge|massive|enormous|planet|saturn/.test(recordText(record));
}

function isDistantScaleRecord(record) {
  return /远|远处|distant|far|background|horizon/.test(recordText(record));
}

function isLargeScaleRecord(record) {
  return (record.width ?? 0) >= 280 || (record.height ?? 0) >= 220 || ((record.width ?? 0) >= 210 && (record.height ?? 0) >= 170);
}

function isScaleReferenceRecord(record) {
  return /player|person|human|child|crowd|building|classroom|floor|ground|door|window|bus|car|elevator|chair|tree|sign|stair|road|rail|hand|umbrella|我|人|小人|孩子|人群|楼|教学楼|地面|门|窗|公交|车|电梯|椅|树|站牌|道路|楼梯|手|伞/.test(recordText(record));
}

function isParticleLikeRecord(record) {
  return /particle|mote|dust|snow|rain|ash|spark|sparkle|petal|leaf|leaves|paper|chalk|smoke|mist|fog|droplet|splash|flake|ember|粒子|光点|尘|灰|雪|雨|烟|雾|花瓣|树叶|叶|纸屑|粉笔|水滴|飞溅|火星/.test(recordText(record));
}

function hasParticleSourceSignal(text) {
  return /tree|leaf|petal|flower|paper|chalk|tile|crack|brush|paint|water|sea|rain|snow|smoke|ash|ember|fire|lamp|lantern|ticket|clock|projector|beam|door|window|tube|sheet|moon|bell|rope|key|piano|hair|floor|wall|shadow|light|树|叶|花|纸|粉笔|瓷砖|裂缝|画笔|颜料|水|海|雨|雪|烟|灰|火|灯|灯笼|车票|钟|表|放映|光束|门|窗|管|床单|月|铃|绳|钥匙|琴|头发|地板|墙|影|光/.test(
    String(text).toLowerCase(),
  );
}

function hasParticleDirectionSignal(text) {
  return /rise|rising|upward|lift|fall|falling|downward|drop|drift|drifting|float|scatter|burst|rain|snow|smoke|splash|beam|travelX|travelY|上升|向上|升起|下落|落下|滴落|飘|漂|散开|卷入|雨|雪|烟|飞溅|光束/.test(
    String(text).toLowerCase(),
  );
}

function recordText(record) {
  return [record.id, record.label, record.role, record.sprite, record.debugLabel, record.anchorId].filter(Boolean).join(" ").toLowerCase();
}

function sourceMentionsId(source, id) {
  return new RegExp(`["'\`]${escapeRegExp(id)}["'\`]`).test(String(source));
}

function sourceMentionsToken(source, token) {
  const escaped = escapeRegExp(token);
  return new RegExp(`["'\`]${escaped}["'\`]|\\b${escaped}\\b`).test(String(source));
}

function countPattern(source, pattern) {
  return [...String(source).matchAll(pattern)].length;
}

function extractArrayRecords(source, propertyName) {
  return extractArrayBlocks(source, propertyName).flatMap((block) => extractTopLevelObjectBlocks(block).map(parseRecordBlock));
}

function extractPropertyObjectRecords(source, propertyName) {
  const records = [];
  const text = String(source);
  const pattern = new RegExp(`\\b${escapeRegExp(propertyName)}\\s*:\\s*\\{`, "g");
  let match;
  while ((match = pattern.exec(text))) {
    const openIndex = text.indexOf("{", match.index);
    const closeIndex = findMatchingDelimiter(text, openIndex, "{", "}");
    if (closeIndex > openIndex) {
      records.push(parseRecordBlock(text.slice(openIndex, closeIndex + 1)));
      pattern.lastIndex = closeIndex + 1;
    }
  }
  return records;
}

function extractArrayBlocks(source, propertyName) {
  const blocks = [];
  const text = String(source);
  const pattern = new RegExp(`\\b${escapeRegExp(propertyName)}\\s*:\\s*\\[`, "g");
  let match;
  while ((match = pattern.exec(text))) {
    const openIndex = text.indexOf("[", match.index);
    const closeIndex = findMatchingDelimiter(text, openIndex, "[", "]");
    if (closeIndex > openIndex) {
      blocks.push(text.slice(openIndex + 1, closeIndex));
      pattern.lastIndex = closeIndex + 1;
    }
  }
  return blocks;
}

function extractTopLevelObjectBlocks(source) {
  const blocks = [];
  let startIndex = -1;
  let depth = 0;
  let quote = "";
  const text = String(source);
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quote) {
      if (char === "\\" && index + 1 < text.length) {
        index += 1;
        continue;
      }
      if (char === quote) {
        quote = "";
      }
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") {
      if (depth === 0) {
        startIndex = index;
      }
      depth += 1;
      continue;
    }
    if (char === "}") {
      depth -= 1;
      if (depth === 0 && startIndex >= 0) {
        blocks.push(text.slice(startIndex, index + 1));
        startIndex = -1;
      }
    }
  }
  return blocks;
}

function parseRecordBlock(block) {
  return {
    raw: block,
    anchorId: readStringProperty(block, "anchorId"),
    disabled: /\bdisabled\s*:\s*true\b/.test(block),
    endY: readNumberProperty(block, "endY"),
    debugLabel: readStringProperty(block, "debugLabel"),
    enableDelayMs: readNumberProperty(block, "enableDelayMs"),
    height: readNumberProperty(block, "height"),
    hiddenWhenFlag: readStringProperty(block, "hiddenWhenFlag"),
    id: readStringProperty(block, "id"),
    label: readStringProperty(block, "label"),
    nextLevelId: readStringProperty(block, "nextLevelId"),
    range: readNumberProperty(block, "range"),
    requiresFlag: readStringProperty(block, "requiresFlag"),
    role: readStringProperty(block, "role"),
    sprite: readStringProperty(block, "sprite"),
    triggerFlag: readStringProperty(block, "triggerFlag"),
    type: readStringProperty(block, "type"),
    visibleWhenFlag: readStringProperty(block, "visibleWhenFlag"),
    width: readNumberProperty(block, "width"),
    x: readNumberProperty(block, "x"),
    y: readNumberProperty(block, "y"),
  };
}

function readStringProperty(block, propertyName) {
  const match = String(block).match(new RegExp(`\\b${escapeRegExp(propertyName)}\\s*:\\s*["']([^"']+)["']`));
  return match ? match[1] : undefined;
}

function readNumberProperty(block, propertyName) {
  const match = String(block).match(new RegExp(`\\b${escapeRegExp(propertyName)}\\s*:\\s*(-?\\d+(?:\\.\\d+)?)`));
  return match ? Number(match[1]) : undefined;
}

function findMatchingDelimiter(source, openIndex, openChar, closeChar) {
  let depth = 0;
  let quote = "";
  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (char === "\\" && index + 1 < source.length) {
        index += 1;
        continue;
      }
      if (char === quote) {
        quote = "";
      }
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === openChar) {
      depth += 1;
    }
    if (char === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }
  return -1;
}

function boundsFromRecord(record) {
  if (record.x === undefined || record.y === undefined || record.width === undefined) {
    return undefined;
  }
  const endY = record.endY ?? record.y;
  const top = Math.min(record.y, endY);
  const height = Math.max(Math.abs(endY - record.y), record.height ?? 10, 10);
  return {
    centerX: record.x + record.width / 2,
    centerY: top + height / 2,
    height,
    width: record.width,
    x: record.x,
    y: top,
  };
}

function boundsAreNear(first, second) {
  if (rectsOverlap(first, second)) {
    return true;
  }
  const dx = first.centerX - second.centerX;
  const dy = first.centerY - second.centerY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const tolerance = Math.max(120, first.width * 0.65, first.height * 0.65, second.width * 0.65, second.height * 0.65);
  return distance <= tolerance;
}

function rectsOverlap(first, second) {
  return first.x < second.x + second.width && first.x + first.width > second.x && first.y < second.y + second.height && first.y + first.height > second.y;
}

function numberInRange(value, min, max) {
  return value >= min && value <= max;
}

function extractHexColors(source) {
  return Array.from(new Set([...String(source).matchAll(/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b/g)].map((match) => match[0].toLowerCase())));
}

function relativeLuminance(hexColor) {
  const rgb = hexToRgb(hexColor);
  if (!rgb) {
    return Number.NaN;
  }
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToRgb(hexColor) {
  const raw = hexColor.slice(1);
  if (raw.length === 3) {
    return raw.split("").map((char) => Number.parseInt(char + char, 16));
  }
  if (raw.length === 6) {
    return [raw.slice(0, 2), raw.slice(2, 4), raw.slice(4, 6)].map((part) => Number.parseInt(part, 16));
  }
  return undefined;
}

function parseArgs(rawArgs) {
  const result = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "-h" || arg === "--help") {
      result.help = true;
      continue;
    }
    if (arg === "--resume") {
      result.resume = true;
      continue;
    }
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected argument: ${arg}`);
    }
    const key = toLowerCamel(arg.slice(2));
    const value = rawArgs[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for ${arg}`);
    }
    result[key] = value;
    index += 1;
  }
  return result;
}

function required(value, label) {
  const text = String(value ?? "").trim();
  if (!text) {
    throw new Error(`${label} is required`);
  }
  return text;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.floor(parsed);
}

function normalizeSlug(value) {
  const slug = String(value ?? "").trim();
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("slug must use lowercase kebab-case and start with a letter");
  }
  return slug;
}

function ensureInside(targetPath, parentPath, label) {
  const target = path.resolve(targetPath).toLowerCase();
  const parent = path.resolve(parentPath).toLowerCase();
  if (target !== parent && !target.startsWith(parent + path.sep.toLowerCase())) {
    throw new Error(`${label} must stay inside ${parentPath}`);
  }
}

function toLowerCamel(value) {
  return value.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function ensureTrailingNewline(value) {
  return value.endsWith("\n") ? value : value + "\n";
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
