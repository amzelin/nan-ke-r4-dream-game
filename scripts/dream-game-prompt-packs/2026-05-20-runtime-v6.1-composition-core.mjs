export const DREAM_GAME_PROMPT_PACK_VERSION = "2026-05-20-runtime-v6.1-composition-core";

// Built on the saved v6.0 baseline.
// Targeted fix only: the 2026-05-20 v6 flow-smoke run showed stable generation,
// but weak scene composition and dream-core readability. This pack keeps the
// same engine, renderer boundary, non-stream route, and one-pass generation
// shape. It adds a small amount of pressure around readable beat progression,
// transformation purpose, and final-state clarity.

const coreRules = [
  "Source fidelity first: primarily express the source dream's literal anchors, sequence, scale, emotion, and ambiguity. Add detail only to make those anchors readable; do not add a new plot, symbolic explanation, named destination, or major location unless the source supports it.",
  "Special-first dream game: the goal is a dream-specific playable short, not a normal game template. Do not default to portals, item buttons, generic particles, background swaps, tutorial text, or corner icons.",
  "Core space before nouns: decide where the player is and how the space reads before placing objects. A readable room, vehicle, elevator, road, doorway, window, or gap is more important than scattering literal nouns.",
  "Spatial systems before icons: doors, windows, elevators, buses, rooms, corridors, counters, and gaps must read as systems with frame, inside, outside, occlusion, moving parts, and scale references.",
  "Hero compositor for spatial dreams: if the dream depends on one readable room, vehicle, elevator, doorway, window, photo wall, counter, or gap, use one dominant dream-specific compositor sprite. Put frame, internal subjects, masks, occlusion, and state changes inside that compositor instead of scattering them as separate visible objects.",
  "Main responses need process: the primary dream response should be a visible time-based motion, transformation, reveal, spatial rewrite, or continuous state. Do not rely on pure visibleWhenFlag swaps for the main beat.",
  "Scene is not phase: if the action stays inside one room, vehicle, cabin, fixed viewpoint, or same core space, keep phases state-driven inside the same level unless the source clearly changes location.",
  "Scene count is not a quality target. Do not default to one scene, three scenes, or any fixed act count. A single rich scene, a short threshold shift, or multiple real locations can all be correct when the source dream supports them.",
  "Proportion follows dream narration: giants, planets, buildings, buses, photos, trees, doors, and intimate rooms can use very different scales. Abnormal scale must have references such as doors, ground, windows, counters, people, rails, vehicles, or horizon.",
  "Every core interaction needs a dream response unit: after the player operates, approaches, waits, or observes, the world must answer through object motion, deformation, spatial rewrite, group behavior, background motion, light, control-state change, loop, stall, or explicit impossibility.",
  "Dream-core continuity: every major visual change must preserve a visible relationship to the source anchor that caused it. If an object becomes a path, stair, doorway, window, house, light, or ending state, show what it now affords or what changed in the world; do not leave it as an isolated strange shape.",
  "Readable beat chain: a short playable dream usually needs an establish beat, a transformation or pressure beat, and a consequence/threshold/closure beat. Loops, endless states, and sandboxes may bend this shape, but the final playable state must still be readable.",
  "Closure clarity is not the same as traditional ending. The dream may remain unresolved, loop, or trap the player, but the player should see what state they have reached or what impossibility repeats.",
  "Do not spend the detail budget on tiny clues before the core motif is readable. Small handprints, shadows, glints, labels, or distant windows only work after the carrier object and the main dream relation are clear.",
  "Do not invent separate completion flags for animation phases. The engine only sets flags from real interactions; if an animation result unlocks the next beat, gate it on the interaction flag unless another reachable interaction produces a new flag.",
  "Stable Engine boundary: do not change the App shell, API, video/Veo flow, input, movement, camera, interaction detection, state machine, or Base Renderer. Generate only DreamGameBundle, GameSpec, and dream-specific extension.",
  "Limited repair is not the creative workflow. If direction is weak, rerun director or improve the prompt pack. Only repair fatal/schema/import/mainline-deadlock/severe-occlusion/high-priority readability issues once.",
];

const qualityHeuristics = [
  "Within one second, the player should know where they are, what the largest or most important shape is, and where exploration can continue.",
  "Recognizable objects need object-specific silhouettes and parts: elevator doors need frames/panels/shaft; buses need body/windows/door/wheels; crowds need head-body rows; giants need scale references before close-up features.",
  "Hotspots are not visual design. They should usually render transparent; interaction discoverability comes from position, scene semantics, and action label.",
  "Use layered pixel rectangles, repeated material, occlusion, and local motion rather than a few flat color blocks.",
  "Characters and moving objects should be grounded or clipped by the scene: feet on floors, bodies behind frames, vehicles behind windows, smoke entering gaps, light spilling across panels.",
  "Background can be the main spectacle, but it must serve the dream core through scale, motion, occlusion, and references rather than decorative motion.",
  "State must be reachable: visibleWhenFlag, hiddenWhenFlag, requiresFlag, and effect triggerFlag must come from a player-triggered interaction or an initial state that actually exists.",
  "Loop/endless/sandbox is valid when the dream theme is repetition, impossibility, or unresolved state; do not force a traditional ending.",
  "When a carrier transforms, the player should read both the before-carrier and the after-affordance. A stair should visibly lead somewhere; a window should reveal a legible outside; a shadow should belong to a body or frame; a distant light should be anchored by its container.",
  "Scene composition means fit, not count. A one-level dream can score high if it has rich internal state progression; a multi-level dream can score low if each level is thin or disconnected.",
  "The final screen or final loop state needs a readable composition, not just a message. It should show the changed spatial relation, repeated impossibility, or transformed anchor that completes the playable reading.",
];

const stageNotes = {
  director: [
    "Director is the single creative source. Lock dreamMechanism, structureIntent, closureIntent, readabilityStrategy, continuityStrategy, spatialSystemRecipe, heroCompositor, motionPlan, scenes, scaleIntent, primaryResponseUnit, playableProgression, spriteList, and effectList.",
    "Extract the dream's literal entities, visible verbs, strong scale, strong emotion, and strong transformation first; then organize them into playable response units.",
    "Write playerWhere, mainSpatialRead, mustRecognize, scaleReference, and allowedReadabilityExpansion before planning sprites.",
    "Choose scene count from the dream. One strong scene, several true locations, a passage/vehicle/corridor, loop, endless, or sandbox are all allowed; do not force three acts.",
    "When choosing scene count, explicitly separate same-space phases from true place changes. Preserve real location changes from the source; do not compress them into one level just because same-space dreams often work better statefully.",
    "Use existing fields to encode the beat chain. playableProgression should show how the source anchor is established, how it changes, and what consequence or final state the player can read.",
    "For each scene.mainInteraction, make playableConsequence concrete and visible. Avoid consequences like 'the mood changes' unless the scene also shows what physically changed.",
    "closureIntent.finalRead must name the visible final or loop state. It can be unresolved, but it cannot be visually vague.",
    "If a transformed object becomes navigation, a threshold, or an ending affordance, the destination or changed relation must be readable before the player uses it.",
    "If doors, windows, cabins, elevators, rooms, corridors, or gaps appear, write spatialSystemRecipe with frame, inside, outside, occlusion, movingParts, and scaleReferences.",
    "If spatialSystemRecipe is not none, decide whether a heroCompositor is needed. Spatial-system dreams usually need one dominant compositor sprite and transparent hotspots.",
    "If the dream depends on action process, write motionPlan with trigger, movingSubject, pathOrChange, timing, readableFrames, and resultingState.",
    "Control implementation scale: prefer 5-8 custom sprites and 3-5 custom effects; reuse sprite/effect renderers and express small changes as state differences.",
  ],
  gameSpec: [
    "Director Lock: implement the director plan only. Do not reinterpret the dream, change scene count, replace key imagery, or reduce world response to text.",
    "Translate director scenes, scale, interactions, states, and transitions into v2 GameSpec coordinates.",
    "If continuityStrategy is same core space, fixed viewpoint, or looping core space, keep phases inside one level unless the source clearly changes location.",
    "If continuityStrategy is true_location_change or multi_space_sequence, create the needed levels and give each level enough visual density; do not collapse real places into a single thin room.",
    "If heroCompositor.needed is true, create exactly one dominant visible object using heroCompositor.spriteId. Do not duplicate its internal subjects as separate visible sprites; use small hotspot/inspect objects for interactions.",
    "Use current v2 world coordinates: viewport 960x540, level width usually 960-1800, groundY 400-450, object dimensions in pixels.",
    "Object sizes and positions must support first-glance readability and scale references. Do not shrink the main scene read into corner icons.",
    "Make the playable beat chain visible in space: the object that changes, the changed form, and the next readable affordance should be close enough or framed clearly enough that the player sees the relation.",
    "If a level or terminal exit follows a transformation, include transitionDelayMs long enough for the visible response and make the exit message/condition match the transformed anchor.",
    "Every nextLevelId must point to a real level. Terminal exits should have no nextLevelId.",
    "If an interaction has nextLevelId, include transitionDelayMs long enough for the visible response to play.",
    "Do not create self-locking interactions: an object with visibleWhenFlag must not use the same flag as its own interaction.triggerFlag.",
  ],
  extension: [
    "Director Lock: render only the director/GameSpec dream. Do not add a second story, generic substitute, or unrelated structure.",
    "Focus on first-glance main visual and primaryResponseUnit. Use object/effect width and height so proportions follow the dream scale.",
    "If heroCompositor exists, put most visual code into that compositor. It must use overflow hidden or equivalent clipping for inside/outside/moving subjects/occlusion.",
    "Use activeFlags and flagAge for motion progress. activeFlags stores timestamps; flagAge is context.now - startedAt.",
    "Set needsContinuousClock: true when compositor or effects depend on flagAge or ongoing motion.",
    "Hotspot sprites should normally return transparent View; do not draw borders, labels, icons, or glow boxes for exploration hotspots.",
    "Render mustRecognize items as named objects using silhouette plus iconic parts: frames, handles, rails, wheels, windows, heads, bodies, props, signage, or material bands.",
    "Show the actual dream transformation; effects must not be generic sparkles.",
    "Draw the carrier before the clue. The player should recognize the piano/freezer/window/corridor/body/frame before reading small moving keys, handprints, shadows, glints, or distant lights.",
    "Render transformed affordances as usable spatial facts. If something becomes a stair, path, door, window, or final threshold, draw what it leads toward or what boundary it changes.",
    "The final state should be visible in the art, not only in ending text or action labels.",
  ],
};

export function buildDreamGamePromptPackBlock(stage) {
  return [
    `PixelDream runtime prompt pack ${DREAM_GAME_PROMPT_PACK_VERSION}`,
    "",
    "Core rules:",
    coreRules.map((rule) => `- ${rule}`).join("\n"),
    "",
    "Quality heuristics:",
    qualityHeuristics.map((rule) => `- ${rule}`).join("\n"),
    "",
    "Stage contract:",
    (stageNotes[stage] ?? []).map((rule) => `- ${rule}`).join("\n"),
  ].join("\n");
}
