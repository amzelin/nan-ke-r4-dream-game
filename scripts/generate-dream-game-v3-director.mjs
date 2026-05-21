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
const tmpRoot = path.join(repoRoot, ".tmp", "dream-game-v3-director");
const directorPromptVersion = "2026-05-21-v3-director-v2-discipline";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const slug = normalizeSlug(required(args.slug, "--slug"));
  const label = String(required(args.label, "--label")).trim();
  const id = String(args.id ?? `${slug}-lab`).trim();
  const dreamText = readDreamText(args).trim();
  if (!dreamText) {
    throw new Error("Missing dream text. Use --dream or --dream-file.");
  }

  const draftDir = path.join(draftsRoot, slug);
  const workDir = path.join(tmpRoot, slug);
  ensureInside(draftDir, draftsRoot, "draft directory");
  ensureInside(workDir, tmpRoot, "tmp directory");
  fs.mkdirSync(draftDir, { recursive: true });
  fs.mkdirSync(workDir, { recursive: true });

  const directorPath = path.join(draftDir, "director.json");
  if (fs.existsSync(directorPath) && !args.force) {
    throw new Error(`director already exists: ${path.relative(repoRoot, directorPath)}. Use --force to overwrite.`);
  }

  const model = String(args.model ?? process.env.DREAM_GAME_V3_DIRECTOR_MODEL ?? process.env.DREAM_GAME_DIRECTOR_MODEL ?? process.env.TEXT_MODEL ?? "gpt-5.5").trim();
  const maxTokens = readPositiveInt(args.maxTokens, 7000);
  const timeoutMs = readPositiveInt(args.timeoutMs, 240000);
  const config = readTextApiConfig(args.apiMode);
  const prompt = buildDirectorPrompt({ dreamText, id, label, slug });
  fs.writeFileSync(path.join(workDir, "director.prompt.md"), prompt, "utf8");

  const raw = await callTextStage({
    config,
    maxTokens,
    model,
    prompt,
    stage: "director",
    timeoutMs,
    workDir,
  });
  const director = normalizeDirector(extractJsonObject(raw), { dreamText, id, label, slug });
  const validation = validateDirector(director);
  writeJson(path.join(draftDir, "director-validation.json"), validation);
  if (!validation.ok) {
    throw new Error(`V3 director failed validation:\n- ${validation.fatal.join("\n- ")}`);
  }

  writeJson(directorPath, director);
  writeJson(path.join(draftDir, "director-generation-report.json"), {
    ok: true,
    slug,
    id,
    label,
    model,
    apiMode: config.apiMode,
    promptVersion: directorPromptVersion,
    directorPath: path.relative(repoRoot, directorPath).replaceAll("\\", "/"),
    warnings: validation.warnings,
    tmp: path.relative(repoRoot, workDir).replaceAll("\\", "/"),
  });

  console.log(`generated v3 director: ${slug}`);
  console.log(`director: ${path.relative(repoRoot, directorPath)}`);
  console.log(`next: node scripts/build-dream-game-v3-prompts.mjs --director ${path.relative(repoRoot, directorPath)} --slug ${slug} --id ${id} --label "${label}"`);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node scripts/generate-dream-game-v3-director.mjs --slug mirror-waiting-room-v3 --label \"镜中夜车候车室\" --dream \"梦境文本\"");
  console.log("");
  console.log("Options:");
  console.log("  --dream TEXT          dream text");
  console.log("  --dream-file PATH     read dream text from a UTF-8 file");
  console.log("  --slug SLUG           lowercase kebab-case output slug");
  console.log("  --id ID               default: [slug]-lab");
  console.log("  --label LABEL         human label");
  console.log("  --model MODEL         default: DREAM_GAME_V3_DIRECTOR_MODEL, DREAM_GAME_DIRECTOR_MODEL, TEXT_MODEL, or gpt-5.5");
  console.log("  --api-mode MODE       auto, responses, or chat; default auto");
  console.log("  --max-tokens N        default: 7000");
  console.log("  --timeout-ms N        default: 240000");
  console.log("  --force               overwrite existing director.json");
  console.log("");
  console.log("This script writes only docs/generated/dream-game-v3-drafts/[slug]/director.json and .tmp diagnostics.");
}

function readDreamText(args) {
  if (args.dreamFile) {
    const dreamPath = path.resolve(process.cwd(), args.dreamFile);
    ensureInside(dreamPath, repoRoot, "dream file");
    return fs.readFileSync(dreamPath, "utf8");
  }
  return String(args.dream ?? "");
}

function buildDirectorPrompt({ dreamText, id, label, slug }) {
  return `You are the director stage for PixelDream Renderer V3.

Return one strict JSON object only. No Markdown, no comments, no prose outside JSON.

PixelDream V3 means:
- inherit the successful V2 generation discipline: director lock, one coherent dream expression, heroCompositor when a spatial system should carry the picture, and flag-age motion planning;
- add Phaser-inspired engine abilities rebuilt inside PixelDream: aligned transformed walkable surfaces, one-way/drop-through surfaces when needed, occluding frames, continuous timeline motion, attached effects, and debug-friendly geometry anchors;
- do not use Phaser as the runtime and do not design a generic platformer template.

Your job is not to implement code. Your job is to decide the compact expression plan that later stages must follow.

Dream title: ${label}
slug: ${slug}
id: ${id}

Dream text:
${dreamText}

Output this shape. Keep strings concise. Use arrays only when the dream truly needs them. Scene count is not fixed.

Hard compactness limits:
- Total JSON should stay under 5200 English words or roughly 26000 characters.
- Every string field should be one short sentence.
- Most arrays should contain 1-3 items. literalAnchors may contain up to 8.
- scenePlan should usually contain 1-3 scenes. Use 4 only when the source explicitly has four real places.
- spriteList should contain 3-6 items. effectList should contain 2-4 items.
- Do not explain the same idea in multiple fields. If a decision is already clear in scenePlan, summarize it in implementationIntent.
- Do not write aesthetic prose. Only include decisions that affect layout, scale, motion, interactions, clipping, or V3 implementation.

{
  "slug": "${slug}",
  "id": "${id}",
  "label": "${label}",
  "directorVersion": "${directorPromptVersion}",
  "sourceDreamText": "copy the source dream text exactly",
  "dreamCore": "one sentence naming the playable dream image, not a plot summary",
  "sourceAnchorAudit": {
    "literalAnchors": ["source details that must remain visible"],
    "allowedReadabilityExpansion": ["only spatial/material/action details needed to make the source readable"],
    "rejectedExpansions": ["new plot, new named places, new characters, or symbolic explanations to avoid"]
  },
  "readabilityStrategy": {
    "playerWhere": "what the first screen must make clear about the player's location",
    "mainSpatialRead": "the main spatial relationship the player should understand",
    "mustRecognize": ["objects/subjects that must be identifiable without dialogue"],
    "scaleStrategy": "normal|intimate|hero_giant|player_small|deliberately_unstable",
    "scaleReference": ["visible references supporting the scale"],
    "visualReadingOrder": ["first read", "second read", "final read"]
  },
  "continuityStrategy": {
    "mode": "same_core_space_stateful|threshold_viewpoint_shift|true_location_change|fixed_viewpoint_with_external_motion|multi_space_sequence|looping_core_space",
    "coreSpace": "if one core space carries the dream, name it",
    "phaseVsSceneReason": "explain which changes are phases and which are real places",
    "levelCountGuidance": "one_level_preferred|few_levels|multi_levels_required",
    "transitionRule": "transitions must come from dream objects or changed states"
  },
  "scenePlan": [
    {
      "id": "lowercase-kebab",
      "role": "core|transition|threshold|closure|loop",
      "place": "real place or viewpoint",
      "coreSpaceRead": "how the space is read at a glance",
      "largestShape": "dominant visible shape if any",
      "scaleIntent": "how large/small the key subject should feel",
      "scaleReference": ["references"],
      "layers": {"background": "", "midground": "", "ground": "", "world": "", "foreground": ""},
      "mainInteraction": {
        "focus": "reachable focus object or contact",
        "playerGesture": "what the player does",
        "preRead": "what is visible before interaction",
        "worldResponse": "what visibly changes",
        "responseFrames": ["start frame", "middle frame", "result frame"],
        "playableConsequence": "new route, new viewpoint, loop, or changed state"
      },
      "visualRisk": "what may become unreadable if implemented poorly",
      "mustShow": ["source anchors this scene must show"]
    }
  ],
  "heroCompositor": {
    "needed": true,
    "spriteId": "lowercase_snake_main_space_system",
    "dominantFrame": "what complete spatial system this compositor owns",
    "ownsInternalSubjects": ["subjects drawn inside the compositor instead of scattered as separate sprites"],
    "stateFlags": ["reachable flags it should animate from"],
    "hotspotsOnlyObjects": ["objects that should be small/subtle hotspots"],
    "forbiddenExternalVisibleObjects": ["internal subjects that should not be duplicated outside"],
    "whyOneCompositor": "why one coherent painting is clearer than scattered sprites"
  },
  "spatialSystemRecipe": {
    "appliesTo": ["door|window|elevator|bus|room|corridor|gap|mirror|photo|vehicle|body|none"],
    "frame": "how boundary/frame/room shell is readable",
    "inside": "how the player's side is readable",
    "outside": "how the other side or background is readable",
    "occlusion": "what must clip or hide moving subjects",
    "movingParts": ["parts that move over time"],
    "scaleReferences": ["visible scale cues"]
  },
  "playableSpacePlan": {
    "needed": false,
    "why": "only true if a dream object/boundary should become traversable, standable, enterable, or physically route-changing",
    "beforeCarrier": "original object/boundary before it changes",
    "originSurface": "exact visible edge/row/border/body part the route grows from",
    "continuousGrowthFrames": ["before", "middle", "result"],
    "afterAffordance": "path|stair|bridge|raised_floor|doorway|window_ledge|none",
    "unlockFlag": "reachable flag that unlocks it",
    "playerRoute": "where the player can go afterward",
    "visualCollisionMapping": "how visible pieces and walkableZones share coordinates",
    "nextInteractionPosition": "where the next meaningful interaction becomes available"
  },
  "motionPlan": [
    {
      "id": "lowercase-kebab",
      "trigger": "reachable interaction flag or scene event",
      "movingSubject": "subject that visibly acts",
      "pathOrChange": "what changes and where it moves from/to",
      "timing": "slow_walk|door_open|light_push|smoke_flow|background_scroll|collapse_rewind|surface_growth|gesture|stillness_loop|other",
      "readableFrames": ["start", "middle", "result"],
      "resultingState": "what remains readable after motion",
      "mustUseTimeProgress": true
    }
  ],
  "playableProgression": [
    {
      "action": "player action",
      "visibleChange": "world response",
      "responseMode": "motion|transformation|space_rewrite|background_dynamic|group_behavior|light_weather|control_state|loop|stillness",
      "stateFlag": "lowercase_snake_reachable_flag",
      "persistent": false
    }
  ],
  "spriteList": [{"id": "lowercase_snake", "purpose": "what it draws", "state": "before|after|always"}],
  "effectList": [{"id": "lowercase_snake", "trigger": "reachable flag", "visualJob": "why this effect exists and what it attaches to"}],
  "implementationIntent": {
    "primaryMechanism": "how gameSpec and extension should make the dream playable",
    "avoid": ["failure patterns to avoid"],
    "v3AbilitiesNeeded": ["heroCompositor|geometryAnchors|occludingFrames|walkableZones|oneWayPlatform|dropThrough|timelineMotion|attachedEffects|debugOverlay"]
  },
  "reviewCard": {
    "bestWorldResponse": "the strongest interaction-to-world-response",
    "weakPoint": "the main risk for later implementation",
    "doNotOvergeneralize": "what should not become a reusable template"
  }
}

Rules:
- Preserve the source dream. You may add readable spatial/material/action details, but not a new story that competes with the source.
- First decide scene vs phase. A scene is a real place/viewpoint. A phase is a state inside the same place. Do not split a room, elevator, bus window, mirror, photo, or doorway into multiple levels just because several things happen inside it.
- Do not force exactly three scenes, one scene, a loop, platforms, particles, windows, or a happy ending. Let the dream decide.
- Do not compress a source with several concrete anchors into a one-click vignette. If the dream text contains multiple objects, spaces, or actions, preserve enough playable density for an establishing read, a main world response, and a consequence/afterimage. This can stay inside one level, use phase areas, or use a real transition when the dream supports it.
- Extra density must stay attached to source carriers such as a window, rail, table, mirror, door, wall, vehicle, body, or floor. Do not add generic filler props or a new subplot just to make the game longer.
- If a boundary object becomes a place or route, it may be a threshold viewpoint shift. Keep evidence of the source object/frame; do not turn it into a generic portal.
- If a spatial system carries the picture, set heroCompositor.needed true and make it own internal subjects, motion, frames, occlusion, and state changes.
- If the dream needs a transformed walkable surface, playableSpacePlan must say what original visible surface grows into the route. The route must not be a separate generic platform.
- If playableSpacePlan is needed, it must protect against air-standing: the player should stand on visible source-shaped pieces, not invisible collision. Name the source edge and how each reachable tread/ledge/bridge piece remains visible.
- Every important acting subject needs a motionPlan beat unless the dream itself is explicitly static or sudden.
- Effects are not decoration. Each effect must attach to a subject, boundary, surface, or weather/space condition from the dream.
- Scale is narrative. Giant, tiny, distant, near, cramped, and empty states need reference objects.
- Output compact JSON only.`;
}

function normalizeDirector(director, { dreamText, id, label, slug }) {
  const normalized = {
    ...director,
    slug,
    id,
    label,
    directorVersion: director.directorVersion ?? directorPromptVersion,
    sourceDreamText: director.sourceDreamText ?? dreamText,
  };
  if (!Array.isArray(normalized.scenePlan) && Array.isArray(normalized.scenes)) {
    normalized.scenePlan = normalized.scenes;
  }
  if (!Array.isArray(normalized.motionPlan)) {
    normalized.motionPlan = [];
  }
  if (!Array.isArray(normalized.playableProgression)) {
    normalized.playableProgression = [];
  }
  if (!Array.isArray(normalized.spriteList)) {
    normalized.spriteList = [];
  }
  if (!Array.isArray(normalized.effectList)) {
    normalized.effectList = [];
  }
  return normalized;
}

function validateDirector(director) {
  const fatal = [];
  const warnings = [];
  if (!director || typeof director !== "object") {
    fatal.push("director must be an object");
  }
  if (!director.dreamCore && !director.qualityThesis) {
    fatal.push("director missing dreamCore");
  }
  if (!Array.isArray(director.scenePlan) || director.scenePlan.length === 0) {
    fatal.push("director.scenePlan must contain at least one scene");
  }
  if (!director.continuityStrategy || typeof director.continuityStrategy !== "object") {
    fatal.push("director missing continuityStrategy");
  }
  if (!Array.isArray(director.motionPlan)) {
    fatal.push("director.motionPlan must be an array");
  }
  if (Array.isArray(director.scenePlan) && director.scenePlan.length > 4) {
    warnings.push("director.scenePlan has more than 4 scenes; verify this is not over-expanded");
  }

  const text = JSON.stringify(director).toLowerCase();
  const needsSpatial = /(door|window|elevator|bus|room|corridor|mirror|photo|frame|gap|vehicle|门|窗|电梯|车|房间|走廊|镜|照片|缝|框)/i.test(text);
  const hasSpatial = director.spatialSystemRecipe && JSON.stringify(director.spatialSystemRecipe) !== "{}";
  const hasHero = director.heroCompositor?.needed === true || String(director.heroCompositor?.spriteId ?? "").trim() !== "";
  if (needsSpatial && !hasSpatial) {
    warnings.push("spatial imagery detected but spatialSystemRecipe is missing");
  }
  if (hasSpatial && !hasHero) {
    warnings.push("spatialSystemRecipe present but heroCompositor is missing or disabled");
  }
  if (/(walk|move|open|turn|smoke|light|grow|fall|collapse|rewind|rise|drip|走|移动|打开|转头|吐烟|光|长出|倒下|撤回|上升|滴落)/i.test(text) && director.motionPlan.length === 0) {
    warnings.push("action language detected but motionPlan is empty");
  }

  return {
    ok: fatal.length === 0,
    fatal,
    warnings,
    promptVersion: directorPromptVersion,
    checks: [
      "required director identity",
      "scenePlan present",
      "continuityStrategy present",
      "motionPlan present",
      "spatial-system warning",
      "heroCompositor warning",
    ],
  };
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

async function callTextStage({ config, maxTokens, model, prompt, stage, timeoutMs, workDir }) {
  const started = Date.now();
  const response =
    config.apiMode === "responses"
      ? await fetchResponsesCompletion({
          body: {
            input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }],
            instructions: "You are a strict JSON planning stage for an automated game-generation pipeline. Return only the requested JSON object.",
            max_output_tokens: maxTokens,
            model,
            stream: true,
          },
          config,
          timeoutMs,
        })
      : await fetchChatCompletion({
          body: {
            model,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.15,
            max_tokens: maxTokens,
          },
          config,
          timeoutMs,
        });

  const rawPath = path.join(workDir, `${stage}.raw.txt`);
  fs.writeFileSync(rawPath, response.rawText, "utf8");
  if (!response.ok) {
    const detail = response.error ? `, error=${response.error}` : "";
    throw new Error(`${stage} request failed: HTTP ${response.status}${detail}, ${Date.now() - started}ms, raw=${path.relative(repoRoot, rawPath)}`);
  }

  const text = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText, stage, rawPath);
  fs.writeFileSync(path.join(workDir, `${stage}.txt`), text, "utf8");
  console.log(`v3-director: ${stage} done in ${Date.now() - started}ms via ${config.apiMode}`);
  return text;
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
    return { ok: response.ok, rawText: await response.text(), status: response.status };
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
    const state = { buffer: "", completedText: "", errors: [], rawText: "", text: "" };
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
    return { ok: true, rawText: state.rawText, status: response.status, text: state.text || state.completedText };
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

function extractJsonObject(text) {
  const trimmed = String(text ?? "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1].trim() : trimmed;
  const objectText = extractBalancedObjectText(body);
  try {
    return JSON.parse(objectText);
  } catch (error) {
    throw new Error(`director response was not valid JSON: ${error.message}`);
  }
}

function extractBalancedObjectText(text) {
  const start = text.indexOf("{");
  if (start < 0) {
    throw new Error("director response did not contain a JSON object");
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
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }
  throw new Error("director response JSON object was not balanced");
}

function parseArgs(rawArgs) {
  const result = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "-h" || arg === "--help") {
      result.help = true;
      continue;
    }
    if (arg === "--force") {
      result.force = true;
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

function readPositiveInt(value, fallback) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Expected positive integer, got ${value}`);
  }
  return parsed;
}

function normalizeSlug(value) {
  const slug = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid slug: ${value}`);
  }
  return slug;
}

function required(value, name) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error(`Missing required option ${name}`);
  }
  return value;
}

function ensureInside(childPath, parentPath, label) {
  const relative = path.relative(path.resolve(parentPath), path.resolve(childPath));
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`${label} must stay inside ${path.relative(repoRoot, parentPath)}`);
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function toLowerCamel(value) {
  return String(value).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
