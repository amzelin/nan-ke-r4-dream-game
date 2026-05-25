import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileDreamScriptToR4Spec } from "../compiler/compile-dream-script-to-r4.js";
import { R4_AUTHORING_VISUAL_TYPES } from "../schema/r4-game-schema.js";
import { validateR4DreamScript } from "../schema/dream-script-schema.js";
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

const slug = args.slug || "r4-dream-script-llm-smoke";
const dream = args.dream;
const model = args.model || process.env.DREAM_GAME_R4_MODEL || process.env.TEXT_MODEL || "gpt-5.4-medium";
const maxTokens = Number(args["max-tokens"] || process.env.DREAM_GAME_R4_MAX_TOKENS || 7000);
const timeoutMs = Number(args["timeout-ms"] || process.env.DREAM_GAME_R4_TIMEOUT_MS || 300000);
const repairMode = String(args.repair || process.env.DREAM_GAME_R4_REPAIR || "critical").trim().toLowerCase();
const outputDir = path.join(labRoot, "generated", slug);
const rawDir = path.join(repoRoot, ".tmp", "r4-dream-script-generation", slug);
const AUTHORING_VISUAL_TYPE_SET = new Set(R4_AUTHORING_VISUAL_TYPES);

await main();

async function main() {
  if (!dream) {
    throw new Error("Missing required --dream text. R4 generation must start from an explicit user dream, not a built-in sample.");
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
    throw new Error(`R4 Dream Script generation failed: HTTP ${response.status}; raw=${path.relative(repoRoot, rawPath)}`);
  }

  const initialText = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText);
  fs.writeFileSync(path.join(outputDir, "response.initial.txt"), initialText, "utf8");

  let evaluation = evaluateDreamScriptText(initialText);
  writeAttemptArtifacts("initial", evaluation);
  let authoringBlockers = getAuthoringBlockers(evaluation);
  let repaired = false;

  if (repairMode !== "off" && authoringBlockers.length > 0) {
    const repairPrompt = buildRepairPrompt({
      authoringBlockers,
      dream,
      script: evaluation.script,
      scriptValidation: evaluation.scriptValidation,
      slug,
      specValidation: evaluation.specValidation,
    });
    fs.writeFileSync(path.join(outputDir, "repair-prompt.txt"), repairPrompt, "utf8");

    const repairResponse = await callWithTransientRetry(
      () => callText({ config, maxTokens, model, prompt: repairPrompt, timeoutMs }),
      { stage: `${slug}:repair` },
    );
    fs.writeFileSync(path.join(rawDir, "response.repair.raw.txt"), repairResponse.rawText, "utf8");
    if (!repairResponse.ok) {
      throw new Error(`R4 Dream Script repair failed: HTTP ${repairResponse.status}`);
    }

    const repairText = config.apiMode === "responses"
      ? repairResponse.text
      : extractChatCompletionText(repairResponse.rawText);
    fs.writeFileSync(path.join(outputDir, "response.repair.txt"), repairText, "utf8");
    evaluation = evaluateDreamScriptText(repairText);
    writeAttemptArtifacts("repair", evaluation);
    authoringBlockers = getAuthoringBlockers(evaluation);
    repaired = true;
  }

  writeFinalArtifacts(evaluation);
  writeReadme({
    authoringBlockers,
    config,
    dream,
    model,
    repaired,
    repairMode,
    scriptValidation: evaluation.scriptValidation,
    slug,
    specValidation: evaluation.specValidation,
    started,
  });

  console.log(`R4 Dream Script generated and compiled in ${Date.now() - started}ms via ${config.apiMode}`);
  console.log(`output: ${path.relative(repoRoot, outputDir)}`);
  console.log(`repair: ${repaired ? "used" : "not used"} (${repairMode})`);
  reportValidation("dream script", evaluation.scriptValidation);
  if (evaluation.specValidation) {
    reportValidation("compiled R4 spec", evaluation.specValidation);
  }
  if (authoringBlockers.length > 0) {
    console.log("authoring blockers:");
    for (const blocker of authoringBlockers) {
      console.log(`- ${blocker}`);
    }
  }
  if (evaluation.scriptValidation.errors.length > 0 || evaluation.specValidation?.errors.length > 0 || authoringBlockers.length > 0) {
    process.exitCode = 1;
  }
}

function buildPrompt({ dream, slug }) {
  return `You generate a high-level PixelDream R4 Dream Script as JSON.

Return only one JSON object. No markdown. No comments. No JavaScript.

Important boundary:
- You are not writing R4GameSpec directly.
- Do not write body-local geometry, trigger geometry, timeline tracks, React Views, CSS, DOM, Phaser code, or custom loops.
- Write dream spaces, dream objects, interaction beats, and visible changes.
- The compiler will translate this script into R4 entities, triggers, bodies, timelines, and scene switches.
- Do not include the player inside spaces[].entities. The compiler adds the runtime player to every space.

Dream Script shape:
{
  "id": "${slug}",
  "title": "...",
  "initialMessage": "...",
  "player": { "entityId": "player", "start": { "x": 120, "y": 380 }, "speed": 230, "jumpVelocity": 650 },
  "spaces": [
    {
      "id": "space-id",
      "playerStart": { "x": 120, "y": 380 },
      "backdrop": { "visual": { "sky": "#...", "ground": "#...", "horizon": 0.72 } },
      "ground": { "y": 448, "height": 92, "visual": { "color": "#...", "highlight": "#..." } },
      "entities": [
        {
          "id": "dream-object-id",
          "rect": { "x": 100, "y": 100, "width": 160, "height": 120 },
          "visual": { "type": "supportedVisualType" },
          "body": { "type": "solid|one_way_platform", "enabled": true },
          "layer": "background|far|world|actor|effect|foreground|ui",
          "parallax": 0.28
        }
      ]
    }
  ],
  "beats": [
    {
      "id": "beat-id",
      "spaceId": "space-id",
      "triggerId": "dream-object-id",
      "requiresBeatId": "previous-beat-id",
      "duration": 1.4,
      "startMessage": "...",
      "doneMessage": "...",
      "changes": [
        { "type": "move", "entityId": "dream-object-id", "to": { "x": 100, "y": 200, "width": 80, "height": 20, "rotation": 0 }, "delay": 0, "duration": 1, "ease": "linear|outCubic|inOutSine" },
        { "type": "visual", "entityId": "dream-object-id", "to": { "alpha": 1, "glowAlpha": 0.4, "openAmount": 1 }, "delay": 0, "duration": 1 },
        { "type": "enableBody", "entityId": "dream-object-id", "at": 0.8 },
        { "type": "disableBody", "entityId": "dream-object-id", "at": 0.2 },
        { "type": "setFlag", "flag": "flag_name", "at": 0.4 },
        { "type": "message", "message": "...", "at": 0.9 },
        { "type": "switchSpace", "spaceId": "another-space-id", "message": "...", "at": 1.2 }
      ]
    }
  ]
}

Authoring visual types:
${formatVisualTypeList(R4_AUTHORING_VISUAL_TYPES)}

Design target:
- Source fidelity first. Express the dream's literal anchors, sequence, scale, emotion, and ambiguity.
- Do not add a normal game plot, quest, named destination, tutorial, portal, or right-edge exit unless the dream supports it.
- Choose 1-3 spaces from the dream. A space is a true place/viewpoint, not just a state change.
- Keep state changes inside the same space; use switchSpace only when the dream truly moves place or viewpoint.
- Each space should have one dominant readable dream object, supporting references, ground/space, and atmosphere/material motion when the dream supports it.
- Each space should have an intentional spatial reading: one coherent place, separated layers/planes, or deliberate dream-space break. Horizon/contact line, scale falloff, and parallax should serve that reading rather than become a formula.
- Layer/camera meaning: background is fixed or almost fixed backdrop; far is distant scenery with slower camera movement; world is the playable midground; actor is player-scale moving subjects; effect is local material motion; foreground is only near masks, frame edges, glass, posts, branches, or deliberate small occluders; ui is screen-fixed interface only.
- Use optional entity.parallax only when depth matters. Smaller parallax means farther away; world/actor/foreground normally use full camera movement. Do not put dream scenery in ui, and do not use foreground as a blanket layer that hides the player or midground.
- For a bounded view such as a window, door, mirror, frame, screen, vehicle cabin, corridor gap, or picture surface, privately decide the aperture composition before writing JSON: the aperture rect, visible content carrier, shell pieces around the opening, and narrow frame/occluder pieces. Do not describe one opaque full-scene shell placed above content that should be seen through the opening.
- Interactions should come from source objects named or strongly implied by the dream, not from generic right-edge exits, portals, debug-only zones, or invented control devices.
- For an important beat, prefer the triggerId to be the dominant dream object itself or a broad readable area of it. Do not hide progression inside a tiny invented part.
- Interaction triggers must be naturally reachable from ordinary side-scroller movement. If an important object is high or distant, make the interaction come from a readable reachable area that already belongs to that object in the picture, or redesign the beat around a reachable source object from the dream. Do not solve reachability by adding arbitrary platforms or generic controls.
- Do not invent generic control devices unless the user's dream explicitly mentions that object as meaningful. The interaction surface should be part of the source object already present in the dream image.
- Treat reveal timing as a director choice. If a later beat is about opening, revealing, developing, entering, or discovering, keep the initial image latent enough that the action still matters. Hints such as seam, warmth, glow, pressure, or breathing are useful when they support the dream.
- If an object becomes walkable, climbable, blocked, opened, or entered, describe it as the same dream object changing. Use body.enabled false at first, then enableBody after the visible object has moved into place.
- Use body only when the player must stand on, collide with, or later gain access to that object. Do not put disabled bodies on decorative lights, motes, windows, background props, or effects.
- A non-ground body must have a readable visible surface or source object. Use the authoring visual types as drawing primitives and compose the dream object yourself; do not rely on a story-object preset.
- move.to only changes transform fields: x, y, width, height, rotation.
- visual.to may contain finite numeric fields. Common fields include alpha, glowAlpha, openAmount, density, driftX, driftY, speed, size, length, slant, floorRatio, panels, segments. Dream-specific numeric fields are allowed if this draft's drawing code will read them later.
- Do not put strings, enum labels, arrays, objects, or transform fields inside visual.to. For state variants, use flags, separate visible entities, alpha/openAmount, or numeric progress fields.
- Do not rely on rotation for playable/collidable surfaces. R4 can draw rotated objects, but collision remains axis-aligned. If the player must climb or cross a transformed object, use readable axis-aligned surface pieces that still belong to that same source object. Do not invent generic stairs, steps, or platforms as a reachability fix.
- If there is a boundary such as a window, door, mirror, screen, vehicle interior, gap, or frame, keep the planes clear: distant outside content belongs to far/parallax < 1 or to a bounded drawing inside the opening; playable interior/shell belongs to world but must be split around the opening if it would otherwise hide the outside content; foreground should only draw local edges/masks/occluders.
- If a beat creates a route-like change, decide whether the dream wants traversal, entry, approach, or abrupt jump cut. Preserve player participation when movement through the change is part of the feeling; immediate switching is fine when the dream itself jumps.
- When a mutation depends on a source object, provide enough source cues for the player to connect before/after states. The cue may be literal, symbolic, partial, or functional.
- Richness is sourced, not filled: add details that clarify the dream's place/action/material, not generic clutter.
- Particle, water, and light primitives are raw material tools. Their direction, color, speed, density, and role must be authored from this dream, not reused as a stock effect.
- Repeated material motion needs a dream-specific signature. Rain, smoke, snow, leaves, hanging objects, clock hands, hair, curtains, and water should differ by source, pivot, weight, rhythm, direction, density, and meaning. Do not reuse one generic rain curtain or one generic sine sway.
- No fixed template: do not default to any story object, scene genre, transition device, or stock atmosphere. Compose what the user described from the generic authoring visual types.
- The authoring visual type list is drawing vocabulary, not a story menu. For source objects such as signs, vehicles, lamps, instruments, doors, machines, or unusual dream objects, compose them from generic primitives instead of choosing a preset story object.

Dream:
${dream}`;
}

function buildRepairPrompt({ authoringBlockers, dream, script, scriptValidation, slug, specValidation }) {
  return `Repair this PixelDream R4 Dream Script.

Return only one corrected JSON object. No markdown. No comments. No JavaScript.

Do not redesign the runtime and do not output R4GameSpec. Keep the same Dream Script boundary.
Preserve the user's dream, major spaces, and main dream objects unless changing a small object is required to fix playability.

Fix these authoring blockers:
${authoringBlockers.map((blocker) => `- ${blocker}`).join("\n")}

Authoring visual types:
${formatVisualTypeList(R4_AUTHORING_VISUAL_TYPES)}

Layer repair priorities:
- Keep dream scenery in background/far/world/actor/effect/foreground according to depth, not according to convenience.
- Foreground may occlude locally, but it should not be a full opaque panel over the player path.
- Use entity.parallax only for genuine depth cues; do not make it a formulaic effect.

Repair priorities:
- Every required interaction must be naturally reachable through ordinary side-scroller movement, or through a source-connected part that belongs to the dream object.
- Do not add arbitrary platforms, portals, or right-edge exits.
- Every interaction beat must produce visible/spatial/physical change, not only messages or flags.
- If a beat switches to a new space, the arrival space must have either a visible closure response, a readable loop/stasis signal, or a next visible interaction. It must not feel empty after arrival.
- Keep trigger objects attached to visible source objects from the dream. Do not repair playability by adding a generic control surrogate.
- Prefer broad readable interaction anchors over tiny low-level parts. If a small part remains the trigger, it must be explicitly meaningful in the user's dream, visibly attached to the main object, and discoverable without debug overlay.
- Use only the authoring visual types above. Compose source objects from generic primitives; do not introduce story-object presets.
- Keep move.to for transform fields only and visual.to for finite numeric visual fields only. Dream-specific numeric visual fields are allowed, but strings and transform keys are not.

Blocking validation summary:
${JSON.stringify(buildRepairValidationSummary({ authoringBlockers, scriptValidation, specValidation }), null, 2)}

User dream:
${dream}

Current Dream Script JSON:
${JSON.stringify({ ...script, id: slug }, null, 2)}`;
}

function buildRepairValidationSummary({ authoringBlockers, scriptValidation, specValidation }) {
  return {
    authoringBlockers,
    dreamScriptErrors: scriptValidation.errors,
    compiledR4Errors: specValidation?.errors || [],
  };
}

function evaluateDreamScriptText(text) {
  const script = parseGeneratedJson(text);
  const scriptValidation = validateR4DreamScript(script);
  if (scriptValidation.errors.length > 0) {
    return { script, scriptValidation, spec: null, specValidation: null, text };
  }
  const spec = compileDreamScriptToR4Spec(script);
  const specValidation = validateR4Spec(spec);
  return { script, scriptValidation, spec, specValidation, text };
}

function writeAttemptArtifacts(label, evaluation) {
  fs.writeFileSync(
    path.join(outputDir, `dream-script.${label}.json`),
    JSON.stringify(evaluation.script, null, 2),
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, `dream-script-validation.${label}.json`),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  if (evaluation.specValidation) {
    fs.writeFileSync(
      path.join(outputDir, `validation.${label}.json`),
      JSON.stringify(evaluation.specValidation, null, 2),
      "utf8",
    );
  }
}

function writeFinalArtifacts(evaluation) {
  fs.writeFileSync(path.join(outputDir, "response.txt"), evaluation.text, "utf8");
  fs.writeFileSync(path.join(outputDir, "dream-script.json"), JSON.stringify(evaluation.script, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, "dream-script-validation.json"),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  if (!evaluation.spec || !evaluation.specValidation) {
    return;
  }
  fs.writeFileSync(path.join(outputDir, "spec.json"), JSON.stringify(evaluation.spec, null, 2), "utf8");
  fs.writeFileSync(path.join(outputDir, "validation.json"), JSON.stringify(evaluation.specValidation, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, "spec.js"),
    `export const generatedR4Spec = ${JSON.stringify(evaluation.spec, null, 2)};\n`,
    "utf8",
  );
}

function getAuthoringBlockers(evaluation) {
  const blockers = [];
  for (const error of evaluation.scriptValidation.errors) {
    blockers.push(`Dream Script error: ${error}`);
  }
  for (const warning of evaluation.scriptValidation.warnings) {
    if (isCriticalAuthoringWarning(warning)) {
      blockers.push(`Dream Script warning: ${warning}`);
    }
  }
  if (evaluation.specValidation) {
    for (const error of evaluation.specValidation.errors) {
      blockers.push(`Compiled R4 error: ${error}`);
    }
    for (const warning of evaluation.specValidation.warnings) {
      if (isCriticalAuthoringWarning(warning)) {
        blockers.push(`Compiled R4 warning: ${warning}`);
      }
    }
  }
  for (const blocker of diagnoseVisibleBeatBlockers(evaluation.script)) {
    blockers.push(blocker);
  }
  for (const blocker of diagnoseAuthoringVisualTypeBlockers(evaluation.script)) {
    blockers.push(blocker);
  }
  return [...new Set(blockers)];
}

function isCriticalAuthoringWarning(warning) {
  return /sits above ordinary standing reach|switched-to scene with no trigger\/timeline closure|has trigger timelines but no visible\/physical motion tracks|has events but no visible or physical track|has no changes|unsupported visual type|small low-level object|small or weakly drawn trigger/i.test(
    warning,
  );
}

function diagnoseVisibleBeatBlockers(script) {
  const blockers = [];
  const visibleChangeTypes = new Set(["move", "visual", "enableBody", "disableBody", "switchSpace"]);
  for (const beat of script?.beats || []) {
    if (!Array.isArray(beat.changes)) {
      continue;
    }
    const hasVisibleOrSpatialChange = beat.changes.some((change) => visibleChangeTypes.has(change?.type));
    if (!hasVisibleOrSpatialChange) {
      blockers.push(`Authoring blocker: beat ${beat.id} has no visible, spatial, or physical change`);
    }
  }
  return blockers;
}

function diagnoseAuthoringVisualTypeBlockers(script) {
  const blockers = [];
  for (const space of script?.spaces || []) {
    for (const entity of space?.entities || []) {
      const visualType = entity?.visual?.type;
      if (!visualType || AUTHORING_VISUAL_TYPE_SET.has(visualType)) {
        continue;
      }
      blockers.push(
        `Authoring blocker: ${space.id}.${entity.id} uses renderer-only visual type ${visualType}; compose this dream object from authoring primitives instead`,
      );
    }
  }
  return blockers;
}

function formatVisualTypeList(types) {
  const lines = [];
  for (let index = 0; index < types.length; index += 8) {
    lines.push(types.slice(index, index + 8).join(", "));
  }
  return lines.join(",\n");
}

function writeReadme({
  authoringBlockers = [],
  config,
  dream,
  model,
  repaired = false,
  repairMode = "critical",
  scriptValidation,
  slug,
  specValidation,
  started,
}) {
  fs.writeFileSync(
    path.join(outputDir, "README.md"),
    [
      `# ${slug}`,
      "",
      `Generated: ${new Date().toISOString()}`,
      `Model: ${model}`,
      `Transport: ${config.apiMode}`,
      `RepairMode: ${repairMode}`,
      `RepairUsed: ${repaired}`,
      `DurationMs: ${Date.now() - started}`,
      `Dream Script errors: ${scriptValidation.errors.length}`,
      `Dream Script warnings: ${scriptValidation.warnings.length}`,
      specValidation ? `Compiled R4 errors: ${specValidation.errors.length}` : "Compiled R4 errors: not compiled",
      specValidation ? `Compiled R4 warnings: ${specValidation.warnings.length}` : "Compiled R4 warnings: not compiled",
      `Authoring blockers: ${authoringBlockers.length}`,
      "",
      "## Authoring Blockers",
      "",
      ...(authoringBlockers.length > 0 ? authoringBlockers.map((blocker) => `- ${blocker}`) : ["None"]),
      "",
      "## Dream",
      "",
      dream,
      "",
    ].join("\n"),
    "utf8",
  );
}

function reportValidation(label, validation) {
  if (validation.errors.length > 0) {
    console.log(`${label} validation errors:`);
    for (const error of validation.errors) {
      console.log(`- ${error}`);
    }
  }
  if (validation.warnings.length > 0) {
    console.log(`${label} validation warnings:`);
    for (const warning of validation.warnings) {
      console.log(`- ${warning}`);
    }
  }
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
      console.warn(`r4-dream-script-generation: ${stage} transient request error (${error.message}); retrying in ${delayMs}ms`);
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
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/generate-r4-dream-script.mjs --slug r4-test --dream \"...\"");
  console.log("");
  console.log("Options:");
  console.log("  --dream TEXT  Required explicit user dream text");
  console.log("  --api-mode auto|responses|chat");
  console.log("  --model MODEL");
  console.log("  --max-tokens N");
  console.log("  --timeout-ms N");
  console.log("  --repair critical|off  Default: critical; runs at most one repair pass for blocking authoring issues");
}
