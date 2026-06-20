import { compileDreamScriptToR4Spec } from "../compiler/compile-dream-script-to-r4.js";
import { validateR4DreamScript } from "../schema/dream-script-schema.js";
import { validateR4ExtensionSource } from "../schema/validate-r4-extension-source.js";
import { buildPlayerFormPromptBlock } from "../schema/player-form-contract.js";
import { R4_RENDERER_ONLY_VISUAL_TYPES } from "../schema/r4-game-schema.js";
import { validateR4Spec } from "../schema/validate-r4.js";

const rendererOnlyVisualTypesText = R4_RENDERER_ONLY_VISUAL_TYPES.join(", ");

export async function runR4BundleEngine({
  config,
  dream,
  fetchImpl = fetch,
  hooks = {},
  maxTokens,
  model,
  repairMode,
  slug,
  timeoutMs,
}) {
  if (!dream) {
    throw new Error("Missing required --dream text. R4 bundle generation must start from an explicit user dream.");
  }
  if (!config) {
    throw new Error("Missing R4 bundle generation text API config.");
  }

  const prompt = buildPrompt({ dream, slug });
  await callHook(hooks.onPrompt, { dream, prompt });

  const started = Date.now();
  const initialRequestStarted = Date.now();
  await callHook(hooks.onRequestStart, "initial", {
    apiMode: config.apiMode,
    maxTokens,
    model,
    promptBytes: byteLength(prompt),
    startedAt: initialRequestStarted,
    stream: config.apiMode === "responses",
    timeoutMs,
  });
  const response = await callText({ config, fetchImpl, hooks, label: "initial", maxTokens, model, prompt, timeoutMs });
  await callHook(hooks.onRawResponse, "initial", response.rawText);
  if (!response.ok) {
    await callHook(hooks.onResponseMeta, "initial", {
      config,
      maxTokens,
      model,
      outputText: response.text || "",
      prompt,
      response,
      startedAt: initialRequestStarted,
      timeoutMs,
    });
    throw new Error(hooks.formatGenerationFailure?.(response) ||
      "R4 bundle generation failed: HTTP " + response.status);
  }

  let initialText = "";
  try {
    initialText = config.apiMode === "responses" ? response.text : extractChatCompletionText(response.rawText);
  } catch (error) {
    await callHook(hooks.onResponseMeta, "initial", {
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
    await callHook(hooks.onParseError, "initial", error, response.rawText);
    throw error;
  }
  await callHook(hooks.onResponseText, "initial", initialText);
  await callHook(hooks.onResponseMeta, "initial", {
    config,
    maxTokens,
    model,
    outputText: initialText,
    prompt,
    response,
    startedAt: initialRequestStarted,
    timeoutMs,
  });

  let evaluation = await evaluateBundleTextOrRecord("initial", initialText, hooks);
  await callHook(hooks.onAttemptEvaluation, "initial", evaluation);
  let authoringBlockers = getBundleAuthoringBlockers(evaluation);
  let repaired = false;

  if (repairMode !== "off" && authoringBlockers.length > 0) {
    const repairPrompt = buildRepairPrompt({
      authoringBlockers,
      dream,
      evaluation,
      slug,
    });
    await callHook(hooks.onRepairPrompt, repairPrompt);

    const repairRequestStarted = Date.now();
    await callHook(hooks.onRequestStart, "repair", {
      apiMode: config.apiMode,
      maxTokens,
      model,
      promptBytes: byteLength(repairPrompt),
      startedAt: repairRequestStarted,
      stream: config.apiMode === "responses",
      timeoutMs,
    });
    const repairResponse = await callText({ config, fetchImpl, hooks, label: "repair", maxTokens, model, prompt: repairPrompt, timeoutMs });
    await callHook(hooks.onRawResponse, "repair", repairResponse.rawText);
    if (!repairResponse.ok) {
      await callHook(hooks.onResponseMeta, "repair", {
        config,
        maxTokens,
        model,
        outputText: repairResponse.text || "",
        prompt: repairPrompt,
        response: repairResponse,
        startedAt: repairRequestStarted,
        timeoutMs,
      });
      throw new Error(hooks.formatRepairFailure?.(repairResponse) ||
        "R4 bundle repair failed: HTTP " + repairResponse.status);
    }
    let repairText = "";
    try {
      repairText = config.apiMode === "responses"
        ? repairResponse.text
        : extractChatCompletionText(repairResponse.rawText);
    } catch (error) {
      await callHook(hooks.onResponseMeta, "repair", {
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
      await callHook(hooks.onParseError, "repair", error, repairResponse.rawText);
      throw error;
    }
    await callHook(hooks.onResponseText, "repair", repairText);
    await callHook(hooks.onResponseMeta, "repair", {
      config,
      maxTokens,
      model,
      outputText: repairText,
      prompt: repairPrompt,
      response: repairResponse,
      startedAt: repairRequestStarted,
      timeoutMs,
    });
    evaluation = await evaluateBundleTextOrRecord("repair", repairText, hooks);
    await callHook(hooks.onAttemptEvaluation, "repair", evaluation);
    authoringBlockers = getBundleAuthoringBlockers(evaluation);
    repaired = true;
  }

  return {
    authoringBlockers,
    evaluation,
    prompt,
    repaired,
    repairMode,
    started,
  };
}

async function callHook(callback, ...args) {
  if (typeof callback !== "function") {
    return;
  }
  await callback(...args);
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
- Choose body.type by physical meaning, not by the object's visual label. Use solid only for surfaces that should permanently block the player, such as the true bottom ground, walls, or sealed obstacles. Use one_way_platform for upper walkable surfaces where the player should be able to stand on top while the space below remains readable or reachable. If a layered scene shows meaningful space below an upper surface, do not seal that lower space with a solid body.
- Do not give body to narrow rails, strings, wires, trim, frame edges, shadow bands, or other visual separators unless they are the actual support or barrier the player must use. If such a visual cue needs collision, make the collider match the playable surface, not the whole decorative object.

Layer and camera contract:
- background is fixed or almost fixed sky/backdrop, default parallax 0.
- far is distant scenery outside the playable plane, default parallax 0.28.
- world is the playable/midground plane where floors, walls, source objects, and most interaction anchors live, default parallax 1.
- actor is for player-scale moving subjects, default parallax 1.
- effect is for local light/weather/material motion tied to world objects, default parallax 1 unless the effect belongs to far scenery.
- foreground is only for near masks, frame edges, glass, posts, curtains, branches, and deliberate local occluders. It must not be a blanket shell that hides the player or the midground.
- ui is screen-fixed interface only, default parallax 0. Do not put dream scenery in ui.
- You may set entity.parallax when the dream needs a stronger or weaker camera response. Smaller parallax means farther away; larger means nearer. This is a spatial cue, not a required template.

Runtime layer manifestation:
- The canvas draws layers in this exact visual order: background, far, world, actor, effect, foreground, ui. Later layers cover earlier layers on screen.
- The player must remain readable in the playable plane. Large foreground entities will visibly cover the player and midground; use foreground only when that occlusion is local and intentional.
- Layer does not create collision. Body creates collision. Use layer for visual depth and body for physical standing/blocking.
- Parallax changes camera response only. Smaller parallax looks farther away; it does not make an entity non-colliding or automatically move it behind another layer.
- depth is only a small ordering adjustment inside the same layer. Do not use depth to compensate for choosing the wrong layer.
- If lower-space content should remain visible or reachable, do not draw an opaque world/foreground rectangle over it. Split the shell/frame into local pieces, draw the lower content inside the same compositor, or place that content on a visible plane that later layers do not cover.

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
- When an axis-aligned support is an upper layer rather than the true floor, prefer a one_way_platform body so S/Down can intentionally drop through it. Reserve solid for barriers that should remain closed from every direction.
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
- If collision bodies are sealing off meaningful lower space, correct the physical meaning rather than adding a new route: upper walkable surfaces that should allow intentional downward passage must use one_way_platform, while true bottom ground, walls, and sealed barriers remain solid. Decorative separators should usually have no body.
- If the dream uses a boundary such as a door, frame, window, room, screen, vehicle interior, gap, or mirror, draw the boundary, inside/outside relation, and occlusion in extensionSource.
- Do not repair a boundary scene by drawing one opaque full-scene foreground rectangle. If an interior shell needs a dark fill, draw it on a background/world entity, or draw cutout-free local parts around the opening. The foreground entity should be a frame/occluder, not a blanket.
- If the repair involves custom extension drawing, anchor every custom drawer to the provided rect. Do not use fixed viewport/world coordinates for scenery; derive local windows, frames, bodies, particles, and masks from rect.
- Use foreground only for local masks/edges/occluders. Put room shells, floors, seats, large walls, and player-readable midground forms in world or background so the player is not accidentally hidden.
- Remember the runtime draw order is background, far, world, actor, effect, foreground, ui. If lower content, the player, or a boundary view disappears, fix the offending later layer or opaque drawer; do not hide the problem behind an extra foreground cover.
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

async function evaluateBundleTextOrRecord(label, text, hooks) {
  try {
    return evaluateBundleText(text);
  } catch (error) {
    await callHook(hooks?.onParseError, label, error, text);
    throw error;
  }
}

function formatError(error) {
  return {
    name: error?.name || "Error",
    message: error?.message || String(error),
  };
}

function byteLength(value) {
  return new TextEncoder().encode(String(value || "")).length;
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

async function callText({ config, fetchImpl, hooks, label, maxTokens, model, prompt, timeoutMs }) {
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
        fetchImpl,
        hooks,
        label,
        timeoutMs,
      })
    : fetchChatCompletion({
        body: buildChatRequestBody({ config, maxTokens, model, prompt }),
        config,
        fetchImpl,
        hooks,
        label,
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
    const thinkingType = config.deepseekThinking || "disabled";
    body.response_format = { type: "json_object" };
    body.thinking = { type: thinkingType };
    if (thinkingType === "enabled" && config.deepseekReasoningEffort) {
      body.reasoning_effort = config.deepseekReasoningEffort;
    }
  }
  return body;
}

async function fetchChatCompletion({ body, config, fetchImpl, hooks, label, timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${config.baseUrl}/chat/completions`, {
      body: JSON.stringify(body),
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json; charset=utf-8",
      },
      method: "POST",
      signal: controller.signal,
    });
    await callHook(hooks?.onHttpResponse, label, {
      hasBody: Boolean(response.body),
      status: response.status,
      statusText: response.statusText || "",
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

async function fetchResponsesCompletion({ body, config, fetchImpl, hooks, label, timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${config.baseUrl}/responses`, {
      body: JSON.stringify(body),
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json; charset=utf-8",
      },
      method: "POST",
      signal: controller.signal,
    });
    await callHook(hooks?.onHttpResponse, label, {
      hasBody: Boolean(response.body),
      status: response.status,
      statusText: response.statusText || "",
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
    let lastProgressAt = 0;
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
        const now = Date.now();
        if (now - lastProgressAt >= 15000) {
          lastProgressAt = now;
          await callHook(hooks?.onStreamProgress, label, buildResponsesDiagnostics(state, null));
        }
      }
    } catch (error) {
      interruptedError = error;
    }
    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);
    await callHook(hooks?.onStreamProgress, label, buildResponsesDiagnostics(state, interruptedError));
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
