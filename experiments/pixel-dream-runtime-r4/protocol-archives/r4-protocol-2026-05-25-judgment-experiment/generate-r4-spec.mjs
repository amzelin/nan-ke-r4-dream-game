import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { R4_AUTHORING_VISUAL_TYPES } from "../schema/r4-game-schema.js";
import { validateR4Spec } from "../schema/validate-r4.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "..", "..");

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printUsage();
  process.exit(0);
}

const slug = args.slug || "r4-llm-protocol-smoke";
const dream = args.dream;
const model = args.model || process.env.DREAM_GAME_R4_MODEL || process.env.TEXT_MODEL || "gpt-5.4-medium";
const maxTokens = Number(args["max-tokens"] || process.env.DREAM_GAME_R4_MAX_TOKENS || 7000);
const timeoutMs = Number(args["timeout-ms"] || process.env.DREAM_GAME_R4_TIMEOUT_MS || 300000);
const outputDir = path.join(labRoot, "generated", slug);
const rawDir = path.join(repoRoot, ".tmp", "r4-generation", slug);

await main();

async function main() {
  if (!args.diagnostic) {
    throw new Error("generate-r4-spec.mjs is diagnostic-only. Pass --diagnostic, or use generate-r4-dream-script.mjs for the product path.");
  }
  if (!dream) {
    throw new Error("Missing required --dream text. R4 diagnostic generation must start from an explicit user dream.");
  }

  const config = readTextApiConfig(args["api-mode"]);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(rawDir, { recursive: true });

  const prompt = buildPrompt({ dream, slug });
  fs.writeFileSync(path.join(outputDir, "prompt.txt"), prompt, "utf8");
  fs.writeFileSync(path.join(outputDir, "dream.txt"), dream, "utf8");

  const started = Date.now();
  const response = await callWithTransientRetry(
    () => callText({ config, maxTokens, model, prompt, timeoutMs }),
    { stage: slug },
  );
  const rawPath = path.join(rawDir, "response.raw.txt");
  fs.writeFileSync(rawPath, response.rawText, "utf8");
  if (!response.ok) {
    throw new Error(`R4 generation failed: HTTP ${response.status}; raw=${path.relative(repoRoot, rawPath)}`);
  }

  const text = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText);
  fs.writeFileSync(path.join(outputDir, "response.txt"), text, "utf8");

  const spec = parseGeneratedJson(text);
  const validation = validateR4Spec(spec);
  fs.writeFileSync(path.join(outputDir, "spec.json"), JSON.stringify(spec, null, 2), "utf8");
  fs.writeFileSync(path.join(outputDir, "validation.json"), JSON.stringify(validation, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, "spec.js"),
    `export const generatedR4Spec = ${JSON.stringify(spec, null, 2)};\n`,
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, "README.md"),
    [
      `# ${slug}`,
      "",
      `Generated: ${new Date().toISOString()}`,
      `Model: ${model}`,
      `Transport: ${config.apiMode}`,
      `Validation errors: ${validation.errors.length}`,
      `Validation warnings: ${validation.warnings.length}`,
      "",
      "## Dream",
      "",
      dream,
      "",
    ].join("\n"),
    "utf8",
  );

  console.log(`R4 spec generated in ${Date.now() - started}ms via ${config.apiMode}`);
  console.log(`output: ${path.relative(repoRoot, outputDir)}`);
  if (validation.errors.length > 0) {
    console.log("validation errors:");
    for (const error of validation.errors) {
      console.log(`- ${error}`);
    }
    process.exitCode = 1;
    return;
  }
  if (validation.warnings.length > 0) {
    console.log("validation warnings:");
    for (const warning of validation.warnings) {
      console.log(`- ${warning}`);
    }
  }
}

function buildPrompt({ dream, slug }) {
  return `You generate a declarative PixelDream Runtime R4 game spec as JSON.

Return only one JSON object. No markdown. No comments. No JavaScript.

Runtime goal:
- This is a side-scrolling dream game world, not UI layout.
- Use one coordinate system: every visible object, collider, trigger, and debug rectangle comes from entity.transform.
- Every entity transform must have positive width and height. For a hidden or growing object, use a tiny positive size such as 1 or visual alpha 0, then grow/fade it through a timeline.
- Do not put x/y/width/height/left/top/right/bottom/offsetX/offsetY inside body or trigger.
- Body and trigger are attached to the entity that owns the transform.
- Timelines move entity transforms or visual numeric fields through the runtime clock.
- If a visible object becomes walkable, use the same entity for visual and body.
- Non-ground walkable bodies must read as visible surfaces or source objects. Use walkableSurface or a visible composed source object instead of an invisible or plain rectangle collider.
- Every scene must include exactly one player entity with id "player", kind "player", visual type "player", and dynamic body. This includes scenes reached by switchScene.

Allowed entity kinds:
player, solid, platform, trigger, prop, effect, frame

Allowed layers:
background, far, world, actor, effect, foreground, ui

Layer/camera meaning:
- background is fixed or almost fixed backdrop.
- far is distant scenery with slower camera movement.
- world is the playable midground.
- actor is player-scale moving subjects.
- effect is local material motion.
- foreground is only local masks, frame edges, glass, posts, branches, or deliberate small occluders. Do not use it as a full opaque blanket over the player path.
- ui is screen-fixed interface only.
- Optional entity.parallax can tune depth when needed; smaller means farther away. Do not use parallax as a stock effect.
- For any bounded view such as a window, door, mirror, frame, screen, vehicle cabin, corridor gap, or picture surface, keep the aperture open. Either split the shell into non-covering pieces around the opening, or draw the shell, outside/inside content, and frame inside one compositor entity in the correct order. Do not put an opaque full-scene interior/shell above content that should be visible through the opening.

Authoring visual types:
${formatVisualTypeList(R4_AUTHORING_VISUAL_TYPES)}
Use these as raw drawing, space, and material primitives. Compose source objects yourself instead of choosing story-object presets.
Use rect/circle/line only for simple parts or details. Do not invent custom visual types for this test because the canvas backend cannot draw them yet.

Supported body:
{ "type": "solid", "enabled": true }
{ "type": "one_way_platform", "enabled": false }
{ "type": "dynamic", "vx": 0, "vy": 0, "grounded": false }

Supported trigger:
{ "action": "startTimeline", "timelineId": "...", "requiresTimelineDone": "...", "requiresFlag": "...", "repeatMessage": "..." }
Important:
- timelineId must be an existing timeline id.
- requiresTimelineDone must also be an existing timeline id, not a doneFlag name.
- If you want to unlock a trigger with a flag, use requiresFlag instead of requiresTimelineDone.

Supported timeline:
{
  "id": "...",
  "duration": 1.2,
  "startFlag": "...",
  "doneFlag": "...",
  "startMessage": "...",
  "doneMessage": "...",
  "tracks": [
    { "entityId": "...", "delay": 0, "duration": 1, "ease": "linear|outCubic|inOutSine", "to": { "x": 100, "y": 200, "width": 80, "height": 20, "rotation": 0 } }
  ],
  "events": [
    { "type": "enableBody", "entityId": "...", "at": 0.8 },
    { "type": "disableBody", "entityId": "...", "at": 0.2 },
    { "type": "setFlag", "flag": "...", "at": 0.5 },
    { "type": "message", "message": "...", "at": 0.9 },
    { "type": "switchScene", "sceneId": "...", "message": "...", "at": 1.2 }
  ]
}

Track field rules:
- Use "to" only for transform fields: x, y, width, height, rotation.
- Use "visualTo" only for finite numeric visual fields. Common fields include alpha, innerAlpha, glowAlpha, openAmount, count, density, driftX, driftY, speed, size, length, slant, strokeWidth, horizon, floorRatio, panels, segments.
- Dream-specific numeric visual fields are allowed if the active drawer/extension reads them.
- Do not put alpha, glowAlpha, openAmount, density, or other visual fields inside "to"; the runtime will not apply them.
- Do not put x, y, width, height, or rotation inside "visualTo"; use "to" for transform motion.
- Do not put strings, enum labels, arrays, or objects inside "visualTo"; use flags or separate visible entities for variants.
- Correct fade example: { "entityId": "chalk-dust", "duration": 1, "visualTo": { "alpha": 0.8 } }
- Correct move-and-fade example: { "entityId": "paper-moon", "duration": 1.2, "to": { "x": 900, "y": 120, "width": 64, "height": 48 }, "visualTo": { "alpha": 1 } }

Spec shape:
{
  "id": "${slug}",
  "title": "...",
  "width": 1280,
  "height": 540,
  "gravity": 1800,
  "viewport": { "width": 960, "height": 540 },
  "activeSceneId": "...",
  "initialMessage": "...",
  "player": { "entityId": "player", "start": { "x": 160, "y": 390 }, "speed": 230, "jumpVelocity": 650 },
  "scenes": [{ "id": "...", "entities": [], "timelines": [] }]
}

Required player entity in every scene:
{
  "id": "player",
  "kind": "player",
  "transform": { "x": 160, "y": 390, "width": 34, "height": 68 },
  "visual": { "type": "player" },
  "body": { "type": "dynamic", "vx": 0, "vy": 0, "grounded": false },
  "layer": "actor"
}

Design target:
- Keep the game compact but complete. Do not shrink the dream into a thin engineering demo.
- Start from the dream's main image, then compose each playable scene around one dominant readable object, 2-4 supporting reference objects, clear ground/space, and atmosphere/material motion when the dream supports it.
- Make scale serve the dream: a giant, moon, building, elevator, room, field, machine, or animal should have readable proportions and reference objects around it.
- Give each scene an intentional spatial reading: coherent place, separated layers, or deliberate dream-space break. Horizon/contact line, scale falloff, and perspective direction should support that reading rather than become a formula.
- Use scenes only for real place or viewpoint changes. Use timelines/flags for state changes inside the same place.
- If the dream has genuinely different places, viewpoints, or traversable spaces, use 2-3 scenes and switchScene near the end of a transition timeline. Each switched-to scene still needs its own visible interaction or closure response.
- If the dream text contains phase cues such as "then", "after", "behind", "inside", "through", "climb", "reach", "return", or "suddenly", split the playable progression into at least 2 scenes unless the dream is explicitly about being trapped in one fixed room.
- Do not output a single scene with 3+ sequential interaction timelines for a phase-rich dream. That feels like one screen with state toggles, not a playable dream progression.
- Include usually 2-3 meaningful interactions/timelines unless the dream is intentionally minimal. The interaction chain should come from dream objects, not generic portals.
- Avoid generic right-edge exits. Interact with meaningful scene objects.
- Every trigger must be readable in the scene: either the trigger entity is a visible dream object, or its transform clearly overlaps a visible source object. Do not create debug-only interaction zones or generic control surrogates.
- Later interaction anchors must become obvious after the previous change. Do not use tiny lines, small circles, invisible objects, or narrow decorative strokes as the only next trigger.
- Treat reveal timing as a director choice. If a later interaction is meant to reveal, open, develop, enter, or discover something, keep the initial image latent enough that the action still has force.
- If a surface becomes walkable, climbable, blocked, opened, or entered, the visible object and its body/trigger must be the same entity or clearly attached sibling entities. Do not make invisible platforms.
- If a beat creates a route-like change, decide whether the dream wants traversal/approach or abrupt jump cut. Preserve player participation only when movement through the change is part of the feeling.
- If the main dream change is seen through a boundary, the animated object or material must be visible inside that aperture after later layers draw.
- When a mutation depends on a source object, add enough source cues for the before/after relationship to read. The cue may be literal, symbolic, partial, or functional.
- Use particleField/lightBeam/waterSurface only when their direction, color, and motion express the dream object. Do not use the same generic effect for every dream.
- If a non-ground surface is needed, it must come from a visible dream source object or material transformation. Do not add arbitrary stairs, steps, or platforms to solve reachability.
- Repeated motion needs a source-specific signature. Rain, smoke, snow, leaves, hanging objects, clock hands, curtains, and water should differ by pivot, weight, rhythm, direction, density, and meaning instead of reusing one generic effect.
- The last interaction should produce a visible dream response, spatial change, transformed object, loop signal, or readable stasis. A message-only ending is acceptable only when the dream itself is about silence/stasis, and the trigger still needs a visible object.
- No fixed template: do not default to any story object, scene genre, transition device, or stock atmosphere. Choose entities and motion from the dream.

Dream:
${dream}`;
}

function formatVisualTypeList(types) {
  const lines = [];
  for (let index = 0; index < types.length; index += 8) {
    lines.push(types.slice(index, index + 8).join(", "));
  }
  return lines.join(",\n");
}

function readTextApiConfig(apiModeArg) {
  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new Error("Missing TEXT_BASE_URL/TEXT_API_KEY or OPENAI_BASE_URL/OPENAI_API_KEY in environment.");
  }
  const normalizedBaseUrl = baseUrl.replace(/\/+$/u, "");
  const requested = String(apiModeArg || process.env.DREAM_GAME_R4_API_MODE || process.env.TEXT_API_MODE || "auto").trim().toLowerCase();
  if (!["auto", "responses", "chat"].includes(requested)) {
    throw new Error("--api-mode must be auto, responses, or chat");
  }
  const apiMode = requested === "auto" ? (/(^|\/)codex\/v1$/i.test(normalizedBaseUrl) ? "responses" : "chat") : requested;
  return { apiKey, apiMode, baseUrl: normalizedBaseUrl };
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
        body: {
          model,
          messages: [
            { role: "system", content: "Return only the requested JSON object. No commentary or markdown." },
            { role: "user", content: prompt },
          ],
          temperature: 0.12,
          max_tokens: maxTokens,
        },
        config,
        timeoutMs,
      });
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
    const state = { buffer: "", completedText: "", rawText: "", text: "", errors: [] };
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
      return { ok: false, rawText: state.rawText, status: response.status, text: state.text };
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
  }
  if (event.type === "response.completed" && typeof event.response?.output_text === "string") {
    state.completedText = event.response.output_text;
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

async function callWithTransientRetry(operation, { stage }) {
  const delaysMs = [15000, 30000];
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= delaysMs.length || !isTransientRequestError(error)) {
        throw error;
      }
      const delayMs = delaysMs[attempt];
      console.warn(`r4-generation: ${stage} transient request error (${error.message}); retrying in ${delayMs}ms`);
      await sleep(delayMs);
    }
  }
}

function isTransientRequestError(error) {
  const message = String(error?.message ?? error);
  const causeMessage = String(error?.cause?.message ?? error?.cause?.code ?? "");
  return /fetch failed|network|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|UND_ERR|aborted|connect timeout/i.test(
    `${message} ${causeMessage}`,
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }
    const key = item.slice(2);
    if (key === "help") {
      parsed.help = true;
      continue;
    }
    if (key === "diagnostic") {
      parsed.diagnostic = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/generate-r4-spec.mjs --diagnostic --slug r4-test --dream \"...\"");
  console.log("");
  console.log("Diagnostic-only: prefer generate-r4-dream-script.mjs for the product path.");
  console.log("");
  console.log("Options:");
  console.log("  --diagnostic  Required acknowledgement for direct low-level R4GameSpec generation");
  console.log("  --dream TEXT  Required explicit user dream text");
  console.log("  --api-mode auto|responses|chat");
  console.log("  --model MODEL");
  console.log("  --max-tokens N");
  console.log("  --timeout-ms N");
}
