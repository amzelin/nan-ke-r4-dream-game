import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compileDreamScriptToR4Spec } from "../compiler/compile-dream-script-to-r4.js";
import { validateR4DreamScript } from "../schema/dream-script-schema.js";
import { validateR4ExtensionSource } from "../schema/validate-r4-extension-source.js";
import { buildPlayerFormPromptBlock } from "../schema/player-form-contract.js";
import { R4_RENDERER_ONLY_VISUAL_TYPES } from "../schema/r4-game-schema.js";
import { validateR4Spec } from "../schema/validate-r4.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "..", "..");

const args = parseArgs(process.argv.slice(2));
const provider = normalizeProvider(args.provider || process.env.DREAM_GAME_R4_PROVIDER || process.env.TEXT_PROVIDER || "auto");

if (args.help) {
  printUsage();
  process.exit(0);
}

const slug = args.slug || "r4-generated-bundle-smoke";
const dream = args.dream;
const model = args.model || getDefaultModel(provider);
const maxTokens = Number(args["max-tokens"] || process.env.DREAM_GAME_R4_BUNDLE_MAX_TOKENS || 9000);
const timeoutMs = Number(args["timeout-ms"] || process.env.DREAM_GAME_R4_TIMEOUT_MS || 300000);
const repairMode = String(args.repair || process.env.DREAM_GAME_R4_BUNDLE_REPAIR || "critical").trim().toLowerCase();
const outputDir = path.join(labRoot, "generated", slug);
const rawDir = path.join(repoRoot, ".tmp", "r4-bundle-generation", slug);
const rendererOnlyVisualTypesText = R4_RENDERER_ONLY_VISUAL_TYPES.join(", ");

await main();

async function main() {
  if (!dream) {
    throw new Error("Missing required --dream text. R4 bundle generation must start from an explicit user dream.");
  }

  const config = readTextApiConfig(args["api-mode"], provider);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(rawDir, { recursive: true });

  const prompt = buildPrompt({ dream, slug });
  fs.writeFileSync(path.join(outputDir, "prompt.txt"), prompt, "utf8");
  fs.writeFileSync(path.join(outputDir, "dream.txt"), dream, "utf8");

  const started = Date.now();
  const initialRequestStarted = Date.now();
  const response = await callText({ config, maxTokens, model, prompt, timeoutMs });
  fs.writeFileSync(path.join(rawDir, "response.raw.txt"), response.rawText, "utf8");
  if (!response.ok) {
    writeResponseMeta("initial", {
      config,
      maxTokens,
      model,
      outputText: response.text || "",
      prompt,
      response,
      startedAt: initialRequestStarted,
      timeoutMs,
    });
    throw new Error(`R4 bundle generation failed: HTTP ${response.status}; raw=${path.relative(repoRoot, path.join(rawDir, "response.raw.txt"))}`);
  }

  let initialText = "";
  try {
    initialText = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText);
  } catch (error) {
    writeResponseMeta("initial", {
      config,
      extractionError: formatError(error),
      maxTokens,
      model,
      outputText: response.text || "",
      prompt,
      response,
      startedAt: initialRequestStarted,
      timeoutMs,
    });
    writeParseError("initial", error, response.rawText);
    throw error;
  }
  fs.writeFileSync(path.join(outputDir, "response.initial.txt"), initialText, "utf8");
  writeResponseMeta("initial", {
    config,
    maxTokens,
    model,
    outputText: initialText,
    prompt,
    response,
    startedAt: initialRequestStarted,
    timeoutMs,
  });

  let evaluation = evaluateBundleTextOrRecord("initial", initialText);
  writeAttemptArtifacts("initial", evaluation);
  let authoringBlockers = getBundleAuthoringBlockers(evaluation);
  let repaired = false;

  if (repairMode !== "off" && authoringBlockers.length > 0) {
    const repairPrompt = buildRepairPrompt({
      authoringBlockers,
      dream,
      evaluation,
      slug,
    });
    fs.writeFileSync(path.join(outputDir, "repair-prompt.txt"), repairPrompt, "utf8");

    const repairRequestStarted = Date.now();
    const repairResponse = await callText({ config, maxTokens, model, prompt: repairPrompt, timeoutMs });
    fs.writeFileSync(path.join(rawDir, "response.repair.raw.txt"), repairResponse.rawText, "utf8");
    if (!repairResponse.ok) {
      writeResponseMeta("repair", {
        config,
        maxTokens,
        model,
        outputText: repairResponse.text || "",
        prompt: repairPrompt,
        response: repairResponse,
        startedAt: repairRequestStarted,
        timeoutMs,
      });
      throw new Error(`R4 bundle repair failed: HTTP ${repairResponse.status}`);
    }
    let repairText = "";
    try {
      repairText = config.apiMode === "responses"
        ? repairResponse.text
        : extractChatCompletionText(repairResponse.rawText);
    } catch (error) {
      writeResponseMeta("repair", {
        config,
        extractionError: formatError(error),
        maxTokens,
        model,
        outputText: repairResponse.text || "",
        prompt: repairPrompt,
        response: repairResponse,
        startedAt: repairRequestStarted,
        timeoutMs,
      });
      writeParseError("repair", error, repairResponse.rawText);
      throw error;
    }
    fs.writeFileSync(path.join(outputDir, "response.repair.txt"), repairText, "utf8");
    writeResponseMeta("repair", {
      config,
      maxTokens,
      model,
      outputText: repairText,
      prompt: repairPrompt,
      response: repairResponse,
      startedAt: repairRequestStarted,
      timeoutMs,
    });
    evaluation = evaluateBundleTextOrRecord("repair", repairText);
    writeAttemptArtifacts("repair", evaluation);
    authoringBlockers = getBundleAuthoringBlockers(evaluation);
    repaired = true;
  }

  writeArtifacts(evaluation);
  fs.writeFileSync(path.join(outputDir, "authoring-blockers.json"), JSON.stringify(authoringBlockers, null, 2), "utf8");
  writeReadme({
    authoringBlockers,
    config,
    dream,
    evaluation,
    model,
    repaired,
    repairMode,
    slug,
    started,
  });

  console.log(`R4 bundle generated in ${Date.now() - started}ms via ${config.apiMode}`);
  console.log(`output: ${path.relative(repoRoot, outputDir)}`);
  console.log(`repair: ${repaired ? "used" : "not used"} (${repairMode})`);
  reportValidation("Dream Script", evaluation.scriptValidation);
  if (evaluation.specValidation) {
    reportValidation("R4 spec", evaluation.specValidation);
  }
  reportValidation("extension source", evaluation.extensionValidation);
  if (evaluation.syntaxCheck?.status !== 0) {
    console.log("extension syntax check failed:");
      console.log(evaluation.syntaxCheck.stderr || evaluation.syntaxCheck.stdout);
  }
  if (authoringBlockers.length > 0) {
    console.log("authoring blockers:");
    for (const blocker of authoringBlockers) {
      console.log(`- ${blocker}`);
    }
  }

  if (
    evaluation.scriptValidation.errors.length > 0 ||
    evaluation.specValidation?.errors.length > 0 ||
    evaluation.extensionValidation.errors.length > 0 ||
    evaluation.syntaxCheck?.status !== 0 ||
    authoringBlockers.length > 0
  ) {
    process.exitCode = 1;
  }
}

function buildPrompt({ dream, slug }) {
  return `You generate one PixelDream Runtime R4 bundle as strict JSON.

Return only one JSON object. No markdown. No comments outside JSON.

Output shape:
{
  "dreamScript": {
    "id": "${slug}",
    "title": "...",
    "initialMessage": "...",
    "world": { "width": 1280, "height": 540, "gravity": 1800, "viewport": { "width": 960, "height": 540 } },
    "player": { "entityId": "player", "start": { "x": 120, "y": 380 }, "speed": 230, "jumpVelocity": 650 },
    "spaces": [
      {
        "id": "space-id",
        "playerStart": { "x": 120, "y": 380 },
        "backdrop": { "visual": { "sky": "#08111f", "ground": "#1f2937", "horizon": 0.72 } },
        "ground": { "y": 448, "height": 92, "visual": { "color": "#1f2937", "highlight": "#94a3b8" } },
        "entities": [
          {
            "id": "dream-object-id",
            "rect": { "x": 100, "y": 100, "width": 160, "height": 120 },
            "visual": { "type": "customVisualTypeOrBasePrimitive", "alpha": 1 },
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
  },
  "extensionSource": "export const dreamCanvasExtension = { ... };\\nexport default dreamCanvasExtension;\\n"
}

Boundary:
- dreamScript owns spaces, entity transforms, physics bodies, trigger ids, beat timelines, flags, and scene switches.
- extensionSource owns this dream's drawing, material details, local animation, and dream-specific effects. When authoring it, keep a coherent per-space visual plan so related entities share palette, scale, depth, and material behavior instead of reading as isolated icons.
- The runtime already provides one world coordinate system, physics, camera, timeline clock, layer order, debug overlay, and canvas backend.
- Do not write React, DOM, CSS, Phaser code, new loops, timers, imports, network calls, random numbers, or global state.
- The extension can use ctx, rect, entity, visual, time, flags, camera, and helpers from the provided context.
- All dream-local drawing must be anchored to the provided entity rect. Derive sub-rectangles from rect.x, rect.y, rect.width, and rect.height. Do not hard-code full screen/world coordinates for scenery unless the entity is ui or the coordinates are still derived from rect.
- For a bounded view such as a window, door, mirror, frame, screen, vehicle cabin, corridor gap, or picture surface, privately choose one aperture composition before writing JSON:
  1. one dream-specific compositor drawer owns the whole relation and draws shell, outside/inside content, masks, and frame in the correct order inside its rect; or
  2. separate entities are split into aperture content plus shell pieces around the opening plus narrow foreground edges.
  Do not use a single opaque full-rect room/vehicle/shell drawer above the outside view unless that same drawer redraws the outside view through the opening afterward.

${buildPlayerFormPromptBlock()}

Extension API:
export const dreamCanvasExtension = {
  id: "${slug}-extension",
  entityDrawers: {
    "entity-id": ({ ctx, rect, visual, time, flags, helpers }) => {
      helpers.fillRect(ctx, rect, "#111827", 1);
      return true;
    }
  },
  visualDrawers: {
    "customVisualType": (context) => {
      const { ctx, rect, helpers } = context;
      helpers.strokeRect(ctx, rect, "#e5e7eb", 2);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;

Available helpers:
- helpers.fillRect(ctx, rect, color, alpha)
- helpers.strokeRect(ctx, rect, color, width)
- helpers.fillCircle(ctx, cx, cy, radius, color, alpha)
- helpers.line(ctx, x1, y1, x2, y2, color, width, alpha)
- helpers.progress(flags, time, flag, duration, delay)
- helpers.yoyo(value)
- helpers.clamp01(value)

Timeline numeric contract:
- move.to only changes transform fields: x, y, width, height, rotation.
- visual.to may contain finite numeric fields. Common reusable fields include alpha, glowAlpha, openAmount, density, driftX, driftY, speed, size, length, slant, floorRatio, panels, segments.
- Dream-specific numeric fields are allowed when extensionSource actually reads them, for example tideHeight, petalOpen, eyeTurn, or sourceProgress. This is how one-off dream motion stays expressive without changing runtime.
- Do not put transform fields x, y, width, height, or rotation inside visual.to.
- Do not put strings, enum labels, arrays, or objects inside visual.to. For variants such as courier/grandma/destination, use separate visible entities, setFlag events, alpha/openAmount changes, or numeric progress fields that extensionSource reads.
- Omit body on decorative, background, light, particle, window, frame, and effect entities unless the player must collide with them, stand on them, or a beat later enables/disables that exact body.

Layer and camera contract:
- background is fixed or almost fixed sky/backdrop, default parallax 0.
- far is distant scenery outside the playable plane, default parallax 0.28.
- world is the playable/midground plane where floors, walls, source objects, and most interaction anchors live, default parallax 1.
- actor is for player-scale moving subjects, default parallax 1.
- effect is for local light/weather/material motion tied to world objects, default parallax 1 unless the effect belongs to far scenery.
- foreground is only for near masks, frame edges, glass, posts, curtains, branches, and deliberate local occluders. It must not be a blanket shell that hides the player or the midground.
- ui is screen-fixed interface only, default parallax 0. Do not put dream scenery in ui.
- You may set entity.parallax when the dream needs a stronger or weaker camera response. Smaller parallax means farther away; larger means nearer. This is a spatial cue, not a required template.

Design target:
- Source fidelity first. Express the dream's literal anchors, sequence, scale, emotion, and ambiguity.
- Do not add a normal game plot, quest, tutorial, portal, or right-edge exit unless the dream supports it.
- Choose spaces from true place/viewpoint changes. Do not split one continuous space into fake scenes.
- Before writing JSON, privately make a compact visual beat sheet: for each space decide the dominant visible anchor, the source action, the visible world response, and the next readable path or closure. For every bounded view, also decide the aperture rect, the content carrier, the shell/frame pieces, and which drawer owns clipping/occlusion. Do not output this sheet.
- Interactions should come from source objects named or strongly implied by the dream.
- The triggerId for an important beat should usually be the visible source object itself. Use a separate small part only when that part is visibly attached, meaningful in the dream image, and drawn as part of the same object system.
- Do not create invisible triggers, debug-only zones, generic control substitutes, generic signs, or right-edge exits for required progression unless the user dream literally makes that object important.
- Avoid generic control substitutes. If a dream object changes, the visible object, collider, trigger, and animation should stay tied to that same entity.
- If an object becomes walkable or blocking, first move/draw the same visible object into place, then enable its body after visual alignment.
- If the dream says a changed object becomes the way to reach a high door, window, bell, latch, vent, or other target, keep that target actually dependent on the new path. Do not lower the entrance or place an alternate ground-level trigger that makes the changed path decorative.
- R4 collision surfaces are axis-aligned. If the player must stand on a transformed object, break that visible source object into readable axis-aligned surface pieces that still look like the object. Do not invent stairs, steps, or platforms as a generic reachability fix.
- Base visual primitives such as rect, circle, line, sceneBackdrop, roomInterior, framedOpening, walkableSurface, waterSurface, particleField, and lightBeam are material vocabulary, not story templates.
- Do not use renderer-only reference visual types as shortcuts in new drafts: ${rendererOnlyVisualTypesText}. If the dream needs one of these ideas, create a dream-specific custom visual type and draw it in extensionSource.
- You may create custom visual.type strings for dream-specific objects, but extensionSource must draw them through visualDrawers, entityDrawers, or drawEntity.
- Avoid fixed story presets. Compose the dream's object shapes, details, and effects in extensionSource.
- Use time and flags for animation. For a beat-specific animation, use helpers.progress(flags, time, "beat_done_or_started_flag", duration, delay) or test flags created by the beat.
- Main response quality:
  - Every required beat needs a visible/spatial/physical response tied to the source object or its containing space, not only a message or flag.
  - Establish the carrier before it changes: a frame must read as a frame before showing what is beyond it; a surface must read as the original object before becoming walkable; a huge object must have scale references.
  - Dynamic background is allowed, but it must be bounded by a readable spatial system when the dream describes viewing through a boundary.
  - Spatial boundary rule: if there is an outside/inside pair such as window + sea, door + room, mirror + reflection, screen + image, vehicle interior + passing world, the opening must remain visually open after all later layers draw. Either draw the whole aperture relation in one compositor drawer, or split the shell into non-covering pieces around the opening. A world-layer interior shell is still wrong if it fills the entire scene and hides far/background content that should be visible through the aperture.
  - If a boundary has depth, separate its planes: distant outside content should usually be far/parallax < 1 or rect-local inside the boundary; the playable room/interior should be world; frame edges or narrow occluders can be foreground. The player should remain readable unless the dream deliberately hides them.
  - If the main visible change happens through an aperture, animate a field that is actually visible inside that aperture. Do not place the animated outside object behind an opaque later drawer.
  - Extra details are welcome only when anchored to already readable objects, materials, foreground/background layers, or scale references.
  - Give recurring material motion a source-specific signature. Rain, smoke, snow, leaves, suspended objects, clock hands, hair, curtains, and water should differ by source, pivot, weight, rhythm, direction, density, and meaning. Do not reuse the same vertical rain curtain or same sine-wave sway unless that is exactly what this dream implies.
- Final self-check before returning JSON:
  1. Can the player discover each required interaction from the picture without debug overlay?
  2. Does each beat visibly change the same source object, its containing space, or a clearly attached part?
  3. Do visible object, trigger, body, and debug rectangle share the same entity transform whenever possible?
  4. If a new space appears, does the arrival space have its own readable response or closure?
  5. Does extensionSource draw every custom visual type used by dreamScript?
  6. Can every bounded outside/inside visual still be seen after all foreground/UI drawers run?
  7. Does every custom drawer use the provided rect so camera movement, parallax, trigger boxes, and visible shapes stay aligned?

User dream:
${dream}`;
}

function buildRepairPrompt({ authoringBlockers, dream, evaluation, slug }) {
  return `Repair this PixelDream Runtime R4 bundle.

Return only one JSON object. No markdown. No comments outside JSON.

Keep the same output shape:
{
  "dreamScript": { "id": "${slug}", "...": "..." },
  "extensionSource": "export const dreamCanvasExtension = { ... };\\nexport default dreamCanvasExtension;\\n"
}

Do not redesign the runtime. Do not output React, DOM, CSS, Phaser code, imports, timers, network calls, random sources, or global state.
Preserve the user's dream anchors, sequence, scale, and emotion. Repair the authoring, not the dream.

${buildPlayerFormPromptBlock()}

Fix these authoring blockers:
${authoringBlockers.map((blocker) => `- ${blocker}`).join("\n")}

Repair priorities:
- Required progression must be triggered by visible source objects from the dream, or by visibly attached meaningful parts. Do not use invisible trigger glyphs, debug-only zones, generic controls, or right-edge exits.
- For every beat, make the source object or its containing space visibly respond. Messages and flags are not enough.
- If a trigger is high or distant with no prior path, redesign the interaction around a reachable part of the same visible object system; do not add arbitrary platforms. If a prior beat creates a source-grown walkable path, keep the later target dependent on that path instead of moving it to the ground.
- If an object becomes walkable, blocking, open, or enterable, animate that same visible object first and enable its body only after the visible surface aligns.
- If the dream uses a boundary such as a door, frame, window, room, screen, vehicle interior, gap, or mirror, draw the boundary, inside/outside relation, and occlusion in extensionSource.
- Do not repair a boundary scene by drawing one opaque full-scene foreground rectangle. If an interior shell needs a dark fill, draw it on a background/world entity, or draw cutout-free local parts around the opening. The foreground entity should be a frame/occluder, not a blanket.
- If the repair involves custom extension drawing, anchor every custom drawer to the provided rect. Do not use fixed viewport/world coordinates for scenery; derive local windows, frames, bodies, particles, and masks from rect.
- Use foreground only for local masks/edges/occluders. Put room shells, floors, seats, large walls, and player-readable midground forms in world or background so the player is not accidentally hidden.
- Use far/parallax < 1 for distant scenery when the dream needs depth. Do not force parallax into dreams that do not need it.
- If the dream relies on scale, add scale references in the same space through drawing and entity placement.
- Use custom visual types freely, but extensionSource must draw them. Avoid custom visual names that are just invisible triggers or debug markers.
- Keep extension drawings deterministic and local to ctx/rect/visual/time/flags/helpers.

User dream:
${dream}

Blocking validation summary:
${JSON.stringify(buildRepairValidationSummary(evaluation, authoringBlockers), null, 2)}

Current bundle JSON:
${JSON.stringify(evaluation.bundle, null, 2)}`;
}

function buildRepairValidationSummary(evaluation, authoringBlockers) {
  return {
    authoringBlockers,
    dreamScriptErrors: evaluation.scriptValidation.errors,
    r4SpecErrors: evaluation.specValidation?.errors || [],
    extensionErrors: evaluation.extensionValidation.errors,
    extensionSyntaxStatus: evaluation.syntaxCheck?.status ?? "not checked",
  };
}

function evaluateBundleText(text) {
  const bundle = parseGeneratedJson(text);
  const dreamScript = bundle?.dreamScript;
  const extensionSource = String(bundle?.extensionSource || "");
  const scriptValidation = validateR4DreamScript(dreamScript);
  let spec = null;
  let specValidation = null;
  if (scriptValidation.errors.length === 0) {
    spec = compileDreamScriptToR4Spec(dreamScript);
    specValidation = validateR4Spec(spec, { allowCustomVisualTypes: true });
  }
  const extensionValidation = validateR4ExtensionSource(extensionSource, spec);
  return {
    bundle,
    dreamScript,
    extensionSource,
    scriptValidation,
    spec,
    specValidation,
    extensionValidation,
    syntaxCheck: null,
  };
}

function evaluateBundleTextOrRecord(label, text) {
  try {
    return evaluateBundleText(text);
  } catch (error) {
    writeParseError(label, error, text);
    throw error;
  }
}

function writeResponseMeta(label, {
  config,
  extractionError = null,
  maxTokens,
  model,
  outputText,
  prompt,
  response,
  startedAt,
  timeoutMs,
}) {
  const finishedAt = Date.now();
  const endpoint = config.apiMode === "responses"
    ? `${config.baseUrl}/responses`
    : `${config.baseUrl}/chat/completions`;
  const meta = {
    label,
    provider: config.provider,
    apiMode: config.apiMode,
    endpoint,
    model,
    ok: Boolean(response.ok),
    httpStatus: response.status ?? null,
    stream: config.apiMode === "responses",
    interrupted: Boolean(response.interrupted),
    startedAt: new Date(startedAt).toISOString(),
    finishedAt: new Date(finishedAt).toISOString(),
    durationMs: finishedAt - startedAt,
    timeoutMs,
    maxOutputTokens: maxTokens,
    promptBytes: byteLength(prompt),
    rawTextBytes: byteLength(response.rawText),
    outputTextBytes: byteLength(outputText),
    extractionError,
    diagnostics: response.diagnostics || null,
  };
  fs.writeFileSync(path.join(outputDir, `response.${label}.meta.json`), JSON.stringify(meta, null, 2), "utf8");
}

function writeParseError(label, error, text) {
  const source = String(text || "");
  const payload = {
    label,
    name: error?.name || "Error",
    message: error?.message || String(error),
    textBytes: byteLength(source),
    textChars: source.length,
    dreamScriptIndex: source.indexOf('"dreamScript"'),
    extensionSourceIndex: source.indexOf('"extensionSource"'),
    endsWithJsonBrace: /\}\s*$/u.test(source),
    tail: source.slice(Math.max(0, source.length - 1200)),
  };
  fs.writeFileSync(path.join(outputDir, `parse-error.${label}.json`), JSON.stringify(payload, null, 2), "utf8");
}

function formatError(error) {
  return {
    name: error?.name || "Error",
    message: error?.message || String(error),
  };
}

function byteLength(value) {
  return Buffer.byteLength(String(value || ""), "utf8");
}

function writeAttemptArtifacts(label, evaluation) {
  fs.writeFileSync(path.join(outputDir, `bundle.${label}.json`), JSON.stringify(evaluation.bundle, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, `dream-script-validation.${label}.json`),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, `extension-validation.${label}.json`),
    JSON.stringify(evaluation.extensionValidation, null, 2),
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

function getBundleAuthoringBlockers(evaluation) {
  const blockers = [];
  for (const error of evaluation.scriptValidation.errors) {
    blockers.push(`Dream Script error: ${error}`);
  }
  if (evaluation.specValidation) {
    for (const error of evaluation.specValidation.errors) {
      blockers.push(`R4 spec error: ${error}`);
    }
  }
  for (const error of evaluation.extensionValidation.errors) {
    blockers.push(`Extension error: ${error}`);
  }
  for (const warning of evaluation.extensionValidation.warnings) {
    if (isCriticalAuthoringWarning(warning, evaluation)) {
      blockers.push(`Extension warning: ${warning}`);
    }
  }

  for (const warning of evaluation.scriptValidation.warnings) {
    if (isCriticalAuthoringWarning(warning, evaluation)) {
      blockers.push(`Dream Script warning: ${warning}`);
    }
  }
  if (evaluation.specValidation) {
    for (const warning of evaluation.specValidation.warnings) {
      if (isCriticalAuthoringWarning(warning, evaluation)) {
        blockers.push(`R4 spec warning: ${warning}`);
      }
    }
  }

  for (const blocker of diagnoseHiddenTriggerBlockers(evaluation.dreamScript)) {
    blockers.push(blocker);
  }
  for (const blocker of diagnoseBeatResponseBlockers(evaluation.dreamScript, evaluation.extensionSource)) {
    blockers.push(blocker);
  }
  for (const blocker of diagnoseBodyAlignmentBlockers(evaluation.dreamScript)) {
    blockers.push(blocker);
  }
  for (const blocker of diagnoseSpatialOcclusionBlockers(evaluation.dreamScript, evaluation.extensionSource)) {
    blockers.push(blocker);
  }
  for (const blocker of diagnoseRendererOnlyVisualBlockers(evaluation.dreamScript)) {
    blockers.push(blocker);
  }
  return [...new Set(blockers)];
}

function isCriticalAuthoringWarning(warning, evaluation) {
  if (isTerminalSceneClosureWarning(warning, evaluation)) {
    return false;
  }
  return /switched-to scene with no trigger\/timeline closure|has no changes|small or weakly drawn trigger|small low-level object|no visible trigger object|large foreground object|does not appear rect-anchored/i.test(
    warning,
  );
}

function isTerminalSceneClosureWarning(warning, evaluation) {
  const match = String(warning || "").match(/^scene (.+?) is a switched-to scene with no trigger\/timeline closure/);
  if (!match) {
    return false;
  }
  const scenes = evaluation?.spec?.scenes;
  if (!Array.isArray(scenes) || scenes.length === 0) {
    return false;
  }
  const lastScene = scenes[scenes.length - 1];
  return lastScene?.id === match[1];
}

function diagnoseHiddenTriggerBlockers(script) {
  const blockers = [];
  const entitiesBySpace = buildEntityLookup(script);
  const beatsById = new Map((script?.beats || []).map((beat) => [beat.id, beat]));
  for (const beat of script?.beats || []) {
    const trigger = entitiesBySpace.get(beat.spaceId)?.get(beat.triggerId);
    if (!trigger) {
      continue;
    }
    const visualType = String(trigger.visual?.type || "");
    const id = String(trigger.id || "");
    const alpha = trigger.visual?.alpha;
    const hiddenVisual = alpha === 0 || visualType === "none";
    const debugLikeName = /(?:^|[-_])(?:trigger|zone|hotspot|glyph)(?:$|[-_])/i.test(id);
    const debugLikeVisual = /(?:invisible|trigger|hotspot|glyph|debug)/i.test(visualType);
    const revealedByRequiredBeat = hiddenVisual && isTriggerRevealedByRequiredBeat(beat, trigger, beatsById);
    if ((hiddenVisual && !revealedByRequiredBeat) || debugLikeName || debugLikeVisual) {
      blockers.push(
        `Authoring blocker: beat ${beat.id} uses ${beat.spaceId}.${beat.triggerId} as a hidden/debug-like trigger; bind the beat to the visible source object or a visibly attached meaningful part`,
      );
    }
  }
  return blockers;
}

function isTriggerRevealedByRequiredBeat(beat, trigger, beatsById) {
  if (!beat?.requiresBeatId || !trigger?.id) {
    return false;
  }
  if (!trigger.visual?.type || trigger.visual.type === "none") {
    return false;
  }
  const requiredBeat = beatsById.get(beat.requiresBeatId);
  if (!requiredBeat || requiredBeat.spaceId !== beat.spaceId || !Array.isArray(requiredBeat.changes)) {
    return false;
  }

  const changesForTrigger = requiredBeat.changes.filter((change) => change?.entityId === trigger.id);
  const hasVisibleVisualChange = changesForTrigger.some((change) => {
    if (change.type !== "visual" || !change.to || typeof change.to !== "object") {
      return false;
    }
    return ["alpha", "openAmount", "glowAlpha"].some((key) => Number(change.to[key]) > 0);
  });
  if (hasVisibleVisualChange) {
    return true;
  }

  const startsAsMeaningfulDrawable = trigger.visual?.type && trigger.visual.type !== "none";
  const becomesPhysicalOrPlaced = changesForTrigger.some((change) => change.type === "move" || change.type === "enableBody");
  return Boolean(startsAsMeaningfulDrawable && becomesPhysicalOrPlaced && trigger.visual?.alpha !== 0);
}

function diagnoseBeatResponseBlockers(script, extensionSource) {
  const blockers = [];
  const visibleChangeTypes = new Set(["move", "visual", "enableBody", "disableBody", "switchSpace"]);
  for (const beat of script?.beats || []) {
    if (!Array.isArray(beat.changes)) {
      continue;
    }
    const hasVisibleOrSpatialChange = beat.changes.some((change) => {
      if (visibleChangeTypes.has(change?.type)) {
        return true;
      }
      return change?.type === "setFlag" && sourceMentionsFlag(extensionSource, change.flag);
    });
    if (!hasVisibleOrSpatialChange) {
      blockers.push(`Authoring blocker: beat ${beat.id} has no visible, spatial, or physical response`);
    }
  }
  return blockers;
}

function sourceMentionsFlag(source, flag) {
  if (!flag) {
    return false;
  }
  const text = String(source || "");
  return text.includes(`.${flag}`) || text.includes(`["${flag}"]`) || text.includes(`['${flag}']`) || text.includes(`"${flag}"`) || text.includes(`'${flag}'`);
}

function diagnoseBodyAlignmentBlockers(script) {
  const blockers = [];
  for (const beat of script?.beats || []) {
    if (!Array.isArray(beat.changes)) {
      continue;
    }
    for (const change of beat.changes) {
      if (change?.type !== "enableBody" || !change.entityId) {
        continue;
      }
      const enableAt = Number(change.at ?? change.delay ?? 0);
      const hasPriorVisibleAlignment = beat.changes.some((candidate) => {
        if (!candidate || candidate.entityId !== change.entityId) {
          return false;
        }
        if (candidate.type !== "move" && candidate.type !== "visual") {
          return false;
        }
        const startsAt = Number(candidate.at ?? candidate.delay ?? 0);
        return startsAt <= enableAt;
      });
      if (!hasPriorVisibleAlignment) {
        blockers.push(
          `Authoring blocker: beat ${beat.id} enables ${change.entityId} body without a prior visible move/visual alignment on the same object`,
        );
      }
    }
  }
  return blockers;
}

function diagnoseSpatialOcclusionBlockers(script, extensionSource) {
  const blockers = [];
  for (const space of script?.spaces || []) {
    const entities = Array.isArray(space.entities) ? space.entities : [];
    const boundedContent = entities.filter((entity) => isBoundedOutsideContent(entity));
    if (boundedContent.length === 0) {
      continue;
    }
    for (const entity of entities) {
      if (!isLargeForegroundCover(entity)) {
        continue;
      }
      if (!drawerHasOpaqueFullRect(entity, extensionSource)) {
        continue;
      }
      blockers.push(
        `Authoring blocker: ${space.id}.${entity.id} is a large foreground/UI drawer that appears to fill its entire rect opaquely while ${boundedContent.map((item) => item.id).join(", ")} should remain visible through a boundary; split shell/frame/outside layers or draw the outside content inside the same boundary drawer`,
      );
    }
  }
  return blockers;
}

function diagnoseRendererOnlyVisualBlockers(script) {
  const rendererOnlyVisualTypes = new Set(R4_RENDERER_ONLY_VISUAL_TYPES);
  const blockers = [];
  for (const space of script?.spaces || []) {
    for (const entity of space?.entities || []) {
      const visualType = entity?.visual?.type;
      if (!rendererOnlyVisualTypes.has(visualType)) {
        continue;
      }
      blockers.push(
        `Authoring blocker: ${space.id}.${entity.id} uses renderer-only reference visual ${visualType}; create a dream-specific custom visual and draw it in extensionSource`,
      );
    }
  }
  return blockers;
}

function isBoundedOutsideContent(entity) {
  const token = `${entity?.id || ""} ${entity?.visual?.type || ""}`.toLowerCase();
  return /window|outside|sea|ocean|mirror|reflection|screen|frame|doorway|gap|view|sky|road|platform/.test(token);
}

function isLargeForegroundCover(entity) {
  if (!["foreground", "ui"].includes(entity?.layer)) {
    return false;
  }
  const rect = entity.rect || {};
  const area = Number(rect.width || 0) * Number(rect.height || 0);
  if (area < 1280 * 540 * 0.5) {
    return false;
  }
  if (entity.visual?.alpha === 0) {
    return false;
  }
  return true;
}

function drawerHasOpaqueFullRect(entity, source) {
  const visualType = entity?.visual?.type;
  if (!visualType) {
    return false;
  }
  const drawer = extractDrawerSource(source, visualType);
  if (!drawer) {
    return false;
  }
  return /helpers\.fillRect\s*\(\s*ctx\s*,\s*rect\s*,[^)]*(?:visual\.alpha\s*\?\?\s*1|\b1\s*\))/u.test(drawer);
}

function extractDrawerSource(source, visualType) {
  const text = String(source || "");
  const escaped = escapeRegExp(visualType);
  const pattern = new RegExp(`(?:["']${escaped}["']|${escaped})\\s*:\\s*\\([^)]*\\)\\s*=>\\s*\\{`, "u");
  const match = pattern.exec(text);
  if (!match) {
    return "";
  }
  let index = match.index + match[0].length;
  let depth = 1;
  while (index < text.length && depth > 0) {
    const char = text[index];
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
    }
    index += 1;
  }
  return text.slice(match.index, index);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildEntityLookup(script) {
  const lookup = new Map();
  for (const space of script?.spaces || []) {
    const entities = new Map();
    for (const entity of space?.entities || []) {
      if (entity?.id) {
        entities.set(entity.id, entity);
      }
    }
    if (space?.id) {
      lookup.set(space.id, entities);
    }
  }
  return lookup;
}

function writeArtifacts(evaluation) {
  fs.writeFileSync(path.join(outputDir, "bundle.json"), JSON.stringify(evaluation.bundle, null, 2), "utf8");
  fs.writeFileSync(path.join(outputDir, "dream-script.json"), JSON.stringify(evaluation.dreamScript, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, "dream-script-validation.json"),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, "extension-validation.json"),
    JSON.stringify(evaluation.extensionValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(path.join(outputDir, "extension.js"), evaluation.extensionSource.trimEnd() + "\n", "utf8");

  if (evaluation.spec && evaluation.specValidation) {
    fs.writeFileSync(path.join(outputDir, "spec.json"), JSON.stringify(evaluation.spec, null, 2), "utf8");
    fs.writeFileSync(path.join(outputDir, "validation.json"), JSON.stringify(evaluation.specValidation, null, 2), "utf8");
    fs.writeFileSync(
      path.join(outputDir, "spec.js"),
      `export const generatedR4Spec = ${JSON.stringify(evaluation.spec, null, 2)};\nexport default generatedR4Spec;\n`,
      "utf8",
    );
  }

  evaluation.syntaxCheck = spawnSync(process.execPath, ["--check", path.join(outputDir, "extension.js")], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  fs.writeFileSync(
    path.join(outputDir, "extension-syntax-check.json"),
    JSON.stringify(
      {
        status: evaluation.syntaxCheck.status,
        stdout: evaluation.syntaxCheck.stdout,
        stderr: evaluation.syntaxCheck.stderr,
      },
      null,
      2,
    ),
    "utf8",
  );
}

function writeReadme({ authoringBlockers, config, dream, evaluation, model, repaired, repairMode, slug, started }) {
  fs.writeFileSync(
    path.join(outputDir, "README.md"),
    [
      `# ${slug}`,
      "",
      `Generated: ${new Date().toISOString()}`,
      `Model: ${model}`,
      `Provider: ${config.provider}`,
      `Transport: ${config.apiMode}`,
      `DurationMs: ${Date.now() - started}`,
      `RepairMode: ${repairMode}`,
      `RepairUsed: ${repaired}`,
      `Dream Script errors: ${evaluation.scriptValidation.errors.length}`,
      `Dream Script warnings: ${evaluation.scriptValidation.warnings.length}`,
      evaluation.specValidation ? `R4 spec errors: ${evaluation.specValidation.errors.length}` : "R4 spec errors: not compiled",
      evaluation.specValidation ? `R4 spec warnings: ${evaluation.specValidation.warnings.length}` : "R4 spec warnings: not compiled",
      `Extension errors: ${evaluation.extensionValidation.errors.length}`,
      `Extension warnings: ${evaluation.extensionValidation.warnings.length}`,
      `Extension syntax status: ${evaluation.syntaxCheck?.status ?? "not checked"}`,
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
  if (!validation) {
    return;
  }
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
  return process.env.DREAM_GAME_R4_MODEL || process.env.TEXT_MODEL || "gpt-5.4-medium";
}

function readTextApiConfig(apiModeArg, provider) {
  if (provider === "deepseek") {
    const baseUrl = process.env.DEEPSEEK_BASE_URL?.trim() || "https://api.deepseek.com";
    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      throw new Error("Missing DEEPSEEK_API_KEY in environment.");
    }
    const requested = String(apiModeArg || process.env.DEEPSEEK_API_MODE || "chat").trim().toLowerCase();
    if (!["auto", "chat", "responses"].includes(requested)) {
      throw new Error("--api-mode must be auto, responses, or chat");
    }
    if (requested === "responses") {
      throw new Error("DeepSeek provider only supports chat mode in this generator; use --api-mode chat or auto.");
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
  const requested = String(apiModeArg || process.env.DREAM_GAME_R4_API_MODE || process.env.TEXT_API_MODE || "auto")
    .trim()
    .toLowerCase();
  if (!["auto", "responses", "chat"].includes(requested)) {
    throw new Error("--api-mode must be auto, responses, or chat");
  }
  const apiMode = requested === "auto" ? (/(^|\/)codex\/v1$/i.test(normalizedBaseUrl) ? "responses" : "chat") : requested;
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
    const thinkingType = process.env.DEEPSEEK_THINKING || "disabled";
    body.response_format = { type: "json_object" };
    body.thinking = { type: thinkingType };
    if (thinkingType === "enabled" && process.env.DEEPSEEK_REASONING_EFFORT) {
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
        diagnostics: {
          eventTypes: {},
          hasBody: Boolean(response.body),
          lastEventTypes: [],
          streamCompleted: false,
        },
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
      incompleteDetails: null,
      lastEventTypes: [],
      parseErrorCount: 0,
      rawText: "",
      responseId: null,
      responseStatus: null,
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
    } catch (error) {
      interruptedError = error;
    }
    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);
    if (interruptedError) {
      state.rawText += `\n\n[data:stream_interrupted ${interruptedError?.code || interruptedError?.name || "error"} ${interruptedError?.message || String(interruptedError)}]\n`;
      if (state.text.trim() || state.completedText.trim()) {
        return {
          diagnostics: buildResponsesDiagnostics(state, interruptedError),
          interrupted: true,
          ok: true,
          rawText: state.rawText,
          status: response.status,
          text: state.text || state.completedText,
        };
      }
      return {
        diagnostics: buildResponsesDiagnostics(state, interruptedError),
        interrupted: true,
        ok: false,
        rawText: state.rawText,
        status: response.status,
        text: "",
      };
    }
    if (state.errors.length > 0) {
      return {
        diagnostics: buildResponsesDiagnostics(state, interruptedError),
        ok: false,
        rawText: state.rawText,
        status: response.status,
        text: state.text,
      };
    }
    return {
      diagnostics: buildResponsesDiagnostics(state, interruptedError),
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
    if (data === "[DONE]") {
      state.eventTypes.done = (state.eventTypes.done || 0) + 1;
      state.lastEventTypes.push("done");
      if (state.lastEventTypes.length > 20) {
        state.lastEventTypes.shift();
      }
    }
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
  if (event.response) {
    state.responseId = event.response.id ?? state.responseId;
    state.responseStatus = event.response.status ?? state.responseStatus;
    state.incompleteDetails = event.response.incomplete_details ?? state.incompleteDetails;
    state.usage = event.response.usage ?? state.usage;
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

function buildResponsesDiagnostics(state, interruptedError) {
  return {
    completedEventReceived: state.completedEventReceived,
    completedTextBytes: byteLength(state.completedText),
    deltaTextBytes: byteLength(state.text),
    errors: state.errors,
    eventTypes: state.eventTypes,
    incompleteDetails: state.incompleteDetails,
    interruptedError: interruptedError ? formatError(interruptedError) : null,
    lastEventTypes: state.lastEventTypes,
    parseErrorCount: state.parseErrorCount,
    responseId: state.responseId,
    responseStatus: state.responseStatus,
    usage: state.usage,
  };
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
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs --slug r4-test --dream \"...\"");
  console.log("");
  console.log("Options:");
  console.log("  --dream TEXT  Required explicit user dream text");
  console.log("  --provider auto|deepseek");
  console.log("  --api-mode auto|responses|chat");
  console.log("  --model MODEL");
  console.log("  --max-tokens N");
  console.log("  --timeout-ms N");
  console.log("  --repair critical|off  Default: critical; runs at most one repair pass for blocking authoring issues");
}
