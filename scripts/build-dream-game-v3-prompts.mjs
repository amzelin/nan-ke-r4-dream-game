#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const defaultOutRoot = path.join(repoRoot, ".tmp", "dream-game-v3-prompt-smoke");
const promptVersion = "P3-r3-convergence-2026-05-22a";
const v3ContractVersion = "C3-r3-convergence-2026-05-22a";

const forbiddenPromptRefs = [
  { pattern: /apps\/mobile\/src\/game\/generated\//i, message: "old v2 generated path" },
  { pattern: /scripts\/generate-dream-game-bundle\.mjs/i, message: "old v2 generator script" },
  { pattern: /scripts\/assemble-dream-game-bundle\.mjs/i, message: "old v2 assembler script" },
  { pattern: /PixelDreamRendererV2|pixel-dream-renderer-v2/i, message: "old v2 renderer import" },
  {
    pattern:
      /v3-key-stair-lab|v3-paper-bridge-lab|v3-elevator-frame-lab|v3-bus-window-frame-lab|v3-leaf-birds-timeline-lab|v3-flower-unfold-effects-lab|death-elevator-return-cabin-readable|Phaser 钢琴/i,
    message: "positive sample names or concrete past-dream examples",
  },
];

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const directorPath = requirePath(args.director, "--director");
  ensureInside(directorPath, repoRoot, "director file");
  const director = readJson(directorPath);
  const slug = normalizeSlug(args.slug ?? director.slug ?? path.basename(directorPath, path.extname(directorPath)));
  const id = String(args.id ?? director.id ?? slug).trim();
  const label = String(args.label ?? director.label ?? director.title ?? slug).trim();
  const outDir = path.resolve(process.cwd(), args.outDir ?? path.join(defaultOutRoot, slug));
  ensureInside(outDir, defaultOutRoot, "output directory");

  fs.mkdirSync(outDir, { recursive: true });

  const v3Contract = createBaseV3Contract();
  const v3ContractPromptBlock = createBaseV3ContractPromptBlock(v3Contract);
  const bundleSkeleton = createBundleSkeleton({
    director,
    directorPath,
    id,
    label,
    slug,
    v3Contract,
  });
  const gameSpecPrompt = createGameSpecPrompt({
    director,
    id,
    label,
    slug,
    v3ContractPromptBlock,
  });
  const extensionPrompt = createExtensionPrompt({
    director,
    id,
    label,
    slug,
    v3ContractPromptBlock,
  });
  const promptReport = validatePromptOutputs({ extensionPrompt, gameSpecPrompt });

  writeJson(path.join(outDir, "bundle-skeleton.json"), bundleSkeleton);
  writeJson(path.join(outDir, "v3-contract.json"), v3Contract);
  writeJson(path.join(outDir, "prompt-smoke-report.json"), promptReport);
  fs.writeFileSync(path.join(outDir, "game-spec.prompt.md"), gameSpecPrompt, "utf8");
  fs.writeFileSync(path.join(outDir, "extension.prompt.md"), extensionPrompt, "utf8");

  if (!promptReport.ok) {
    throw new Error(`V3 prompt smoke failed:\n- ${promptReport.fatal.join("\n- ")}`);
  }

  console.log(`v3-prompt-smoke: ${slug}`);
  console.log(`contract: ${v3Contract.version}`);
  console.log(`output: ${path.relative(repoRoot, outDir)}`);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node scripts/build-dream-game-v3-prompts.mjs --director docs/generated/dream-game-v3-drafts/_smoke/mock-director.json");
  console.log("");
  console.log("Options:");
  console.log("  --slug SLUG       override output slug");
  console.log("  --id ID           override game id");
  console.log("  --label LABEL     override human label");
  console.log("  --out-dir DIR     default: .tmp/dream-game-v3-prompt-smoke/[slug]");
  console.log("");
  console.log("This is an isolated V3 prompt assembly smoke tool. It does not call an LLM, assemble files, or write generated-v3 modules.");
}

function createBundleSkeleton({ director, directorPath, id, label, slug, v3Contract }) {
  return {
    slug,
    id,
    label,
    renderer: "v3",
    status: "candidate",
    aliases: [slug],
    sourceFiles: {
      gameSpec: "source/game-spec.ts",
      extension: "source/dream-renderer-extension.tsx",
    },
    notes: {
      promptVersion,
      directorSource: path.relative(repoRoot, directorPath).replaceAll("\\", "/"),
      directorVersion: director.directorVersion ?? director.version ?? "unknown",
      v3ContractVersion: v3Contract.version,
      v3ContractMode: "base-engineering-contract",
      assembler: "scripts/assemble-dream-game-v3-bundle.mjs",
      boundary: "V3 bundle only. Do not use the v2 stable generator or v2 stable generated output path.",
    },
  };
}

function createBaseV3Contract() {
  return {
    mode: "base-engineering-contract",
    version: v3ContractVersion,
    purpose: "Keep V3 generation simple and non-template. V3 means V2 director discipline plus Phaser-inspired engine capabilities rebuilt inside PixelDream, not a separate weaker workflow or a Phaser runtime replacement.",
    rules: [
      "V3 must inherit the proven V2 workflow: director lock, dream-specific extension, heroCompositor for spatial-system dreams, and flag-age animation. V3 adds Phaser-inspired capabilities on top of that baseline: clearer collision/visible-surface alignment, one-way/drop-through surfaces, debug overlays, frame occlusion, timeline motion helpers, and attached effects.",
      "The renderer viewport is a 960x540 coordinate canvas. Normal playable levels should use width around 960 or wider; if a place is cramped, draw the cramped place inside that canvas instead of making the whole level tiny.",
      "For every important spatial entity, create a geometryAnchor and bind related visible objects, hotspots, exits, frames, walkable surfaces, and effects to the same anchorId. This is an alignment contract, not a plot template.",
      "If a visible object becomes walkable, enterable, blocking, or newly interactive, the new geometry must be visibly transformed from that source object. Do not draw an unrelated bridge, platform, corridor, or generic replacement beside it.",
      "If a visible object becomes walkable, the drawn surface and walkableZones must align in position, slope, timing, and flag gating. The extension should usually draw the final walkable pieces from the walkableZones or geometryAnchors so collision and picture share coordinates.",
      "When walkableZones describe multiple transformed source pieces, render those pieces at the same final rectangles. A single decorative slab behind the collision zones is not enough for readable platforming.",
      "Playable surfaces are narrative consequences, not default rewards for motion. A stair, bridge, ring path, shadow tread, key road, cracked floor lip, or light beam is strong when it lets the player reach, enter, observe, escape, or trigger the next dream subject; it is weak when it appears only because the engine can make platforms.",
      "Air-standing is a failure. Any enabled walkableZone must have a visible top edge at the same coordinates by the time the player can land on it. Avoid broad or hidden collision zones unless they are ordinary floor/ground, and use enableDelayMs only when the visible surface appears on the same timing.",
      "If motion happens inside a door, window, cabin, elevator, mirror, screen, or photo boundary, the extension must keep it clipped inside that boundary.",
      "Main interaction changes should have a visible process unless the dream itself is a sudden jump cut. The process should show what changes, where it comes from, and what new action or route it creates.",
      "Choose a motion law that fits the object instead of moving parts independently. This is an anti-drift contract, not a realism template. If the dream itself says the object violates physics, detaches, floats, desynchronizes, or moves impossibly, show that violation intentionally as the dream core with readable cause and timing.",
      "Mechanical or attached motion should normally be derived from one shared pivot, center, rail, or anchor. Ropes should remain attached to seats, clock hands should stay pinned to the dial center, doors should rotate or slide from their frame, and brushes should leave marks from the moving tip unless the director explicitly makes the broken attachment or impossible motion meaningful.",
      "Every real scene or level needs a clear expressive job. If a middle scene is only a passage, make the passage itself readable as a spatial system with a subject, boundary, and route; otherwise keep it as a flag phase inside the same level.",
      "Important acting subjects named by the dream need an action process, not only presence. A brush should paint or drag color, a giant should move or turn, a machine should push or shake, a door should open through a visible gap, and so on according to the dream.",
      "A later scene should not end with only a static object and disabled exit unless the dream is explicitly about stasis. Give the final core subject a reachable interaction, attached trigger, or timed process that completes the dream image.",
      "Do not make V3 candidates too thin. If the director contains several literal anchors or motion beats, preserve playable density through anchored observations, phase areas, a second reachable interaction, or a true scene transition when the dream supports it. This is not a fixed three-act template; it is a guard against compressing a rich dream into one click and one final still image.",
      "For room, vehicle, elevator, door/window/frame, mirror, photo, corridor, cabin, and other spatial-system dreams, prefer one dominant full-scene heroCompositor object per level or per spatial system, plus a small number of invisible/subtle hotspots. Do not fragment the main visual into many separate visible sprites.",
      "If using a heroCompositor, it owns internal subjects, motion, frame edges, occlusion, and state changes. Objects outside it should normally be hotspots, exits, collectibles, or genuinely separate foreground props.",
      "Effects must attach to the subject or spatial boundary that causes them; direction and rhythm come from the dream meaning.",
      "Particle-like effects are subject traces, not generic decoration. Leaves, petals, dust, snow, ash, sparks, smoke, rain, paper scraps, and light motes need a visible source, a meaningful direction, and a local region. Use rising particles only when the dream meaning rises, burns, glows, smokes, or feels magically lifted; use falling or drifting motion for leaves, petals, snow, dust, ash, paper, rain, and similar material traces.",
      "Scale is narrative. Important bodies, giant objects, tiny objects, and distance must have readable reference objects.",
      "Scale anchors are not a template. When the dream depends on a giant, planet, moon, eye, distant object, tiny figure, or compressed room, the scene must make the size relationship readable through silhouettes, partial cropping, horizon contact, nearby buildings/doors/windows/people, shadows, or foreground objects. Do not leave a scale-critical subject as an isolated medium-sized icon.",
      "Every level needs enough visual structure to be understandable without reading dialogue: background depth, midground architecture or carrier object, main subject silhouette, and foreground contact/shadow cues. These are drawing responsibilities, not fixed scene templates.",
      "Do not leave the dream core as a blank rectangle, empty wall, or flat color block. Doors, windows, paintings, cabins, elevators, corridors, giant bodies, machines, trees, and rooms need inner structure, edge thickness, shadow, contact points, and one or two meaning-specific details.",
      "The first viewport after spawning should show or strongly hint at the main dream subject, its scale, and the likely interaction target. If the dream intentionally hides the subject, use framing, shadows, sound/trace objects, or route geometry to make the concealment legible.",
      "Interactions must be physically reachable in a side-view platformer. If the meaningful object is high on a wall, the visible scene should provide a reachable contact such as a hanging drip, low frame edge, handle, shadow, beam, cord, or floor-level threshold tied to that object.",
      "If the dream needs the player to reach a high or distant subject, a transformed playable route is allowed and often desirable. The route should come from the dream image itself, such as lantern shadow steps to reach a large lantern, piano keys becoming a climbable road, paper folds becoming a bridge, or a crack lip exposing a lower room; do not add unrelated stairs beside the image.",
      "Use level transitions only for real place changes. Use flags for phases inside the same core space.",
      "Do not assume the base renderer can draw dream-specific sprite names you invent. Every visible invented sprite must either be rendered by the extension with the exact same sprite key, or be replaced by a full-scene compositor plus intentional invisible hotspots.",
      "Avoid pale-on-pale or full-white scene compositions. The main subject, route, door/window frame, player path, and interactive object must have readable contrast.",
    ],
    nonGoals: [
      "Do not choose a plot or mechanic from previous samples.",
      "Do not force platforms, windows, particles, glow, loops, or three scenes into every dream.",
      "Do not ban meaningful stairs, bridges, or platforms when the dream's narrative needs a reachable route.",
      "Do not add capability-card examples to the LLM prompt by default.",
    ],
  };
}

function createBaseV3ContractPromptBlock(contract) {
  return [
    "## Base V3 Engineering Contract",
    "",
    `Contract version: \`${contract.version}\``,
    "",
    "This is not a story template. It is only the minimum engineering boundary for a readable PixelDream V3 game.",
    "",
    ...contract.rules.map((rule) => `- ${rule}`),
    "",
    "Non-goals:",
    "",
    ...contract.nonGoals.map((rule) => `- ${rule}`),
    "",
  ].join("\n");
}

function createGameSpecPrompt({ director, id, label, slug, v3ContractPromptBlock }) {
  return `# PixelDream V3 GameSpec Generation Prompt

Prompt version: \`${promptVersion}\`

You are writing only one file:

\`\`\`text
docs/generated/dream-game-v3-drafts/${slug}/source/game-spec.ts
\`\`\`

That file will later be copied by \`scripts/assemble-dream-game-v3-bundle.mjs\` into:

\`\`\`text
apps/mobile/src/game/generated-v3/${slug}/game-spec.ts
\`\`\`

## Hard Boundary

- Produce only TypeScript source for \`game-spec.ts\`.
- Output raw file contents only. No Markdown fences, no explanations, no plans, no tool calls, no shell commands, no repo inspection transcript.
- You are not running as Codex. You cannot inspect files or call tools. Use only the contracts included in this prompt.
- Import only \`PixelDreamV3GameSpec\` from the final generated-v3 module location: \`../../pixel-dream-v3-runtime-types\`.
- Export exactly \`export const gameSpec: PixelDreamV3GameSpec = ...\`.
- Set \`id: ${JSON.stringify(id)}\` and \`rendererVersion: "v3"\`.
- Do not create or edit manifest files. The V3 assembler owns manifest creation.
- Do not edit app shell, registry, video/API code, or any stable generator script.

## Actual V3 Type Contract

Use this structure. Do not invent fields such as \`slug\`, \`label\`, \`initialLevelId\`, \`height\`, \`playerSpawn\`, \`activeFlags\`, \`interactions\`, \`kind\`, or \`color\` on objects.

\`\`\`ts
interface PixelDreamV3GameSpec {
  id: string;
  rendererVersion: "v3";
  title: string;
  subtitle: string;
  player: { label: string; startLevelId: string };
  levels: PixelDreamV3LevelSpec[];
  endings: Array<{ id: string; title: string; text: string }>;
}

interface PixelDreamV3LevelSpec {
  id: string;
  name: string;
  objective: string;
  width: number;
  groundY: number;
  startX: number;
  palette: {
    skyTop: string; skyBottom: string; far: string; mid: string;
    tileDark: string; tileMid: string; tileLight: string;
    accent: string; glow: string; shadow: string; text: string;
  };
  background: { stars: number; parallax: Array<{ id: string; kind: "cloud" | "ridge" | "nebula" | "lights"; x: number; y: number; width: number; height: number; color: string; opacity?: number }> };
  tileLayers: Array<{ id: string; tileSize: number; tiles: Array<{ id: string; tile: "road" | "platform" | "cabin_floor" | "wilderness" | "wood_floor" | "wet_tile" | "photo_floor"; x: number; y: number; columns: number; rows: number }> }>;
  geometryAnchors?: Array<{ id: string; role: "compositor" | "frame" | "surface" | "path" | "door" | "window" | "subject" | "hotspot" | "exit"; x: number; y: number; width: number; height: number; endY?: number; visibleWhenFlag?: string; hiddenWhenFlag?: string; debugLabel?: string }>;
  walkableZones?: Array<{ id: string; anchorId?: string; x: number; y: number; width: number; height?: number; endY?: number; oneWay?: boolean; dropThrough?: boolean; enableDelayMs?: number; visibleWhenFlag?: string; hiddenWhenFlag?: string; debugLabel?: string }>;
  occludingFrames?: Array<{ id: string; anchorId?: string; x: number; y: number; width: number; height: number; debugLabel?: string; visibleWhenFlag?: string; hiddenWhenFlag?: string }>;
  objects: Array<{ id: string; anchorId?: string; sprite: string; layer: "backdrop" | "world" | "foreground"; label: string; x: number; y: number; width: number; height: number; message: string; visibleWhenFlag?: string; hiddenWhenFlag?: string; softObstacle?: boolean; interaction?: { triggerFlag: string; message: string; repeatMessage: string; nextLevelId?: string; transitionDelayMs?: number; requiresFlag?: string; requiresMessage?: string } }>;
  effects: Array<{ id: string; anchorId?: string; triggerFlag: string; type: string; layer: "backdrop" | "foreground"; x: number; y: number; width: number; height: number; color?: string; secondaryColor?: string; count?: number; durationMs?: number }>;
  collectibles: Array<{ id: string; label: string; x: number; y: number; message: string }>;
  exit: { anchorId?: string; x: number; range?: number; disabled?: boolean; label: string; message: string; nextLevelId?: string; transitionDelayMs?: number; requiresFlag?: string; requiresMessage?: string };
}
\`\`\`

## Creative Boundary

- Follow the director plan below; do not replace it with a generic platformer template.
- Treat coordinates as a 960x540 stage. Do not set normal level widths like 360/520 unless the dream explicitly needs a tiny world; small rooms should still sit inside the 960-wide frame.
- A "scene" is a real spatial place. A "phase" is a state inside the same place. Use flags and timeline-ready objects for phases inside one core space.
- If a visible object becomes walkable, enterable, blocked, framed, or animated, the spec must expose stable geometry for that meaning and name it as a transformation of the source object, not as a separate generic platform.
- If a new route appears, state its narrative job through ids/objectives/labels: what source object created it, what it lets the player reach or enter, and why this route belongs in this dream. Do not add a low stair or generic platform just to make the level feel more like a platformer.
- Scale is narrative. Use object size and references to make important bodies readable instead of averaging every object.
- Interactions should produce world response: object motion, spatial change, frame-contained reveal, continuous process, or a changed route. Text alone is not enough, and a background color change alone is usually not enough.
- Readability comes before cleverness. If a scene is pale, snowy, foggy, clinical, or white by meaning, use dark frame edges, silhouettes, shadows, colored focal light, or reference objects so the subject and route remain understandable.
- Avoid large unworked surfaces. A classroom, corridor, playground, elevator, bus, hospital, orchard, or photo studio can be stylized, but it should still have recognizable structure: floor plane, wall/ceiling relation, carrier object edges, contact shadows, and a few dream-specific marks.

## Required V3 Shape

- Use \`PixelDreamV3GameSpec\`.
- Use \`geometryAnchors\` for core spatial entities: the main compositor/world space, meaningful doors/windows/frames, transformed paths/surfaces, important subjects, and exits. Bind related records with \`anchorId\`.
- Use \`walkableZones\` with V3 fields when the director needs transformed or special playable surfaces. A walkable surface should answer a narrative need: reach a high subject, cross a transformed gap, enter a revealed space, stand at an observation point, or make the dream change physically playable.
- Use \`occludingFrames\` when the director needs a door/window/cabin/elevator/mirror/screen boundary.
- If an object uses \`v3_empty_hotspot\`, it should normally have \`anchorId\` and overlap the visible subject or frame it represents. Do not place a hotspot beside the visible object unless the dream explicitly says the trigger is offset.
- Wall-mounted or high objects still need a reachable interaction contact. Use a narrow hotspot whose horizontal position matches the object and whose visible drawing provides a clear contact from player height, such as a low drip, handle, cord, light beam, threshold, or object edge.
- If a route is sloped or stepped, the \`geometryAnchor\`, \`walkableZones\`, and extension drawing must agree on direction. Do not make the visible stair rise while collision descends.
- For transformed walkable surfaces, prefer several small \`walkableZones\` that correspond to visible steps, planks, keys, folds, branches, brush strokes, or other source-shaped pieces. This is not a required mechanic; it is the way to keep transformed surfaces readable when the dream calls for them.
- Do not avoid stairs mechanically. If a stair/path is the dream's causal bridge to the next subject, make it precise and playable. If it has no causal job, remove it.
- Treat air-standing as invalid. Every enabled non-ground \`walkableZone\` needs a drawn top edge with the same x/y/width, visible at the same time; do not rely on a broad invisible rectangle hidden inside decorative art.
- If you use multiple transformed walkable zones, name them clearly and make the extension draw visible pieces in those same rectangles. The player should be able to tell what they are standing on without using debug overlay.
- Use clear object ids and flag names that the extension can animate with \`activeFlags\` / \`flagAge\`.
- For dense scene visuals, prefer one readable heroCompositor object per level or per spatial system, then use smaller objects/hotspots for interaction. Do not scatter many dream-specific sprite names unless they are genuinely separate objects and the extension will render all of them.
- If the director contains \`heroCompositor\`, treat it as binding. Place exactly one dominant visible object using \`heroCompositor.spriteId\`, draw the complete spatial system inside it, and do not duplicate subjects listed in \`ownsInternalSubjects\` as separate visible sprites.
- If the director does not explicitly contain \`heroCompositor\` but describes a single room/cabin/window/door/frame/elevator/photo/mirror spatial system, create a dominant compositor anyway and explain it through object labels and sprite ids. This preserves the V2 excellent-sample discipline.
- Any dream-specific visible \`objects[].sprite\` you invent must be implemented by the extension with the exact same key. Use \`v3_empty_hotspot\` only for intentional invisible interaction geometry carried visually by a compositor.
- Keep interaction ranges reachable and not over-wide. Invisible hotspots are allowed only when the visible compositor carries the real object.
- Keep \`exit.nextLevelId\` only for real place changes. Same-space changes should use flags.
- For each level, make the \`objective\`, interaction flags, exit requirement, and final visible change tell the same action chain. If the level has no clear job, merge it with another phase instead of creating a confusing extra scene.

${v3ContractPromptBlock}

## Director Plan

\`\`\`json
${JSON.stringify(director, null, 2)}
\`\`\`

Return only the complete \`game-spec.ts\` source.`;
}

function createExtensionPrompt({ director, id, label, slug, v3ContractPromptBlock }) {
  return `# PixelDream V3 Dream Extension Generation Prompt

Prompt version: \`${promptVersion}\`

You are writing only one file:

\`\`\`text
docs/generated/dream-game-v3-drafts/${slug}/source/dream-renderer-extension.tsx
\`\`\`

That file will later be copied by \`scripts/assemble-dream-game-v3-bundle.mjs\` into:

\`\`\`text
apps/mobile/src/game/generated-v3/${slug}/dream-renderer-extension.tsx
\`\`\`

## Hard Boundary

- Produce only TSX source for \`dream-renderer-extension.tsx\`.
- Output raw file contents only. No Markdown fences, no explanations, no plans, no tool calls, no shell commands, no repo inspection transcript.
- You are not running as Codex. You cannot inspect files or call tools. Use only the contracts included in this prompt.
- Import \`DreamRendererExtension\` and render contexts from final generated-v3 module location: \`../../dream-renderer-extension\`.
- If needed, import V3 helpers from \`../../pixel-dream-v3-motion\` and \`../../pixel-dream-v3-primitives\`.
- Export exactly \`export const dreamRendererExtension: DreamRendererExtension = ...\`.
- Set \`gameId: ${JSON.stringify(id)}\`.
- Do not create or edit manifest files. The V3 assembler owns manifest creation.
- Do not edit app shell, registry, video/API code, or any stable generator script.

## Actual Extension Contract

\`\`\`ts
interface DreamRendererExtension {
  id: string;
  gameId: string;
  needsContinuousClock?: boolean;
  objectSprites?: Record<string, (context: DreamObjectRenderContext) => ReactNode | undefined>;
  effectTypes?: Record<string, (context: DreamEffectRenderContext) => ReactNode | undefined>;
  getActionLabel?: (object: PixelDreamV2ObjectSpec) => string | undefined;
}

function v3Progress(context: { activeFlags: Record<string, number>; now: number }, flag: string, options: { durationMs: number; delayMs?: number }): number;
function v3Phase(context: { activeFlags: Record<string, number>; now: number }, flag: string, startMs: number, endMs: number): number;
function v3Loop(context: { now: number }, durationMs: number, offsetMs?: number): number;
function v3Yoyo(value: number): number;
function v3EaseInOut(value: number): number;
function v3EaseOut(value: number): number;
function v3Oscillate(context: { now: number }, durationMs: number, amplitude?: number, offsetMs?: number): number;
function v3PendulumAngle(context: { now: number }, durationMs: number, amplitudeDeg: number, offsetMs?: number): number;
function v3RotationAngle(context: { now: number }, durationMs: number, degrees?: number, offsetDeg?: number, offsetMs?: number): number;
function v3PointOnRotatedSegment(pivotX: number, pivotY: number, length: number, angleDeg: number, baseAngleDeg?: number): { x: number; y: number };
function v3OrbitPoint(centerX: number, centerY: number, radiusX: number, radiusY: number, angleDeg: number): { x: number; y: number };
\`\`\`

Important implementation details:

- \`DreamObjectRenderContext\` has \`object\`, \`level\`, \`scale\`, \`palette\`, \`activeFlags\`, \`now\`, \`playerCenterX\`, and \`helpers\`. It does not have \`frame\`.
- \`level.walkableZones\` is optional in the shared extension context. If the extension reads walkable zones or V3-only walkable fields such as \`enableDelayMs\`, first normalize it with a local helper, for example \`const zones = (context.level.walkableZones ?? []) as Array<{ id: string; x: number; y: number; width: number; height?: number; endY?: number; enableDelayMs?: number }>\`. Never call \`level.walkableZones.filter(...)\` directly.
- \`level.geometryAnchors\` is V3-only and not present on the shared V2 extension type. If the extension reads anchors, use a local narrow cast helper, for example \`const anchors = ((context.level as { geometryAnchors?: Array<{ id: string; x: number; y: number; width: number; height: number }> }).geometryAnchors ?? [])\`.
- If using \`V3OccludingFrame\`, define a numeric frame object locally, for example \`const frame = { x: 760, y: 120, width: 180, height: 160 }\`.
- V3 primitives such as \`V3OccludingFrame\`, \`V3LightBeam\`, \`V3AttachedGlow\`, \`V3DriftingMotes\`, and \`V3RisingMotes\` require numeric \`left\`, \`top\`, \`width\`, \`height\`, and \`scale\` props. Do not pass percentage strings to these primitives.
- \`V3DriftingMotes\` and \`V3RisingMotes\` also require \`color\` and \`count\`.
- Call \`v3Loop({ now: context.now }, 2400)\`, not \`v3Loop({ now: context.now, durationMs: 2400 })\`.
- Use motion-law helpers when the dream object has a physical or symbolic constraint. For hanging/swinging objects, use \`v3PendulumAngle\` plus \`v3PointOnRotatedSegment\` from a stable pivot. For clocks, wheels, dials, or rotating moons, use \`v3RotationAngle\` around a stable center. For orbiting fragments or circling lights, use \`v3OrbitPoint\`. These helpers are not realism templates; they keep connected visual parts from drifting unless the dream intentionally breaks the connection.
- \`effectTypes\` receive \`DreamEffectRenderContext\`; effect geometry and color live under \`context.effect.x\`, \`context.effect.y\`, \`context.effect.width\`, \`context.effect.height\`, and \`context.effect.color\`. Do not read \`context.x\`, \`context.y\`, \`context.width\`, \`context.height\`, or \`context.color\`.
- \`context.effect.color\` and \`context.effect.secondaryColor\` are optional. Before passing them into helpers typed as \`string\`, fall back to \`context.palette.accent\`, \`context.palette.glow\`, or another concrete color.
- Do not pass \`DreamEffectRenderContext\` into helper components typed as \`DreamObjectRenderContext\`.
- Regular React Native \`View\` style may use percentages, but V3 primitives may not.
- Do not import \`PixelDreamV2ObjectSpec\` from \`../../dream-renderer-extension\`; if you need that type, import it from \`../../pixel-dream-v2-spec\`, or omit the explicit parameter type for \`getActionLabel\`.
- Use object sprite names from the generated \`gameSpec.objects[].sprite\`. \`objectSprites\` keys must exactly match existing sprite values; do not register keys that are not present in GameSpec.
- Implement every dream-specific visible sprite invented by GameSpec. If you need a full-scene compositor, create one backdrop/world object in GameSpec and render that exact sprite here; interaction-only geometry should use \`v3_empty_hotspot\`.
- Implement every \`effects[].type\` from GameSpec unless it is intentionally a base renderer effect.
- For normal object renderers, position a wrapper with \`context.helpers.rect(object.y, object.x, object.width, object.height, context.scale)\`, then draw local children relative to that wrapper. For full-scene compositor objects, set the compositor object to \`x: 0\`, \`y: 0\`, \`width: level.width\`, \`height: 540\` in GameSpec.
- \`context.helpers.rect(...)\` returns only numeric dimensions and offsets. It does not set positioning. Any wrapper using it must also include \`{ position: "absolute" }\` in the same style array/object.
- Do not mix world coordinates twice. If a child is inside an object-positioned wrapper, child \`left/top\` should usually be local to the object, not the original world \`object.x/object.y\` again.
- Use \`View\` from \`react-native\`; do not use filesystem, timers, or local process APIs.

${v3ContractPromptBlock}

## Expression Boundary

- The extension should make the director plan visually readable, not decorate it with generic effects.
- Treat each full-scene compositor as a real scene painting. It should establish floor/wall/ceiling or horizon, foreground/midground/background, main subject silhouette, and contact shadows. Avoid flat empty panels unless emptiness itself is the dream subject, and even then give emptiness a readable boundary.
- Large doors, windows, paintings, cabins, vehicles, trees, machines, and bodies should have internal readable detail: frame thickness, seams, handles, posts, branches, face/limb cues, scale references, or depth marks according to what the dream needs.
- Main changes need process. Prefer \`v3Progress\`, \`v3Phase\`, \`v3Loop\`, \`v3Yoyo\`, and \`v3EaseInOut\` over instant swaps when motion is part of the dream.
- Main motion also needs a fitting law. A subject can hang, rotate, orbit, slide, open, pulse, fall, rise, ripple, drift, stretch, detach, desynchronize, or draw a trace, but the chosen law should come from the dream object. Do not use the same floating wobble for unrelated objects.
- When parts are connected, calculate them from the same geometric source. A seat follows its ropes, a rope follows its pivot, a clock hand follows its dial center, a drip follows its tube/window edge, and a drawn trail follows the moving brush tip. If the dream breaks that connection, make the break readable as an event or condition, not an accidental layout error.
- Use the V2 flag animation discipline: interaction flags store start timestamps, not elapsed age. \`needsContinuousClock: true\` is required when a compositor or effect keeps changing after the trigger. Do not show only the final state immediately after interaction.
- For heroCompositor/spatial-system dreams, the compositor should read \`activeFlags\` and animate the scene internally through start/middle/result states. Hotspots should not redraw the main subject.
- Frame-contained things must render inside \`V3OccludingFrame\` or an equivalent overflow-hidden structure so they do not drift outside their boundary.
- Effects must bind to the subject or space that causes them. Choose motion direction by meaning: rise, fall, drift, ripple, beam, smoke, snow, rain, or stillness are not interchangeable.
- Particle-like effects should not be full-screen texture unless the dream is about an enveloping storm/fog/whiteout. Bind particles to the source subject, frame, route, or contact point with \`anchorId\` in GameSpec when they are declared as effects. If drawing particles inside a compositor, keep them local to the source object or clipped frame.
- If the spec exposes visible walkable transformation, draw the transformed source object itself so it matches the \`walkableZones\` geometry. Do not create a separate invisible platform that visually disagrees. A strong pattern is to read normalized walkable zones with \`context.level.walkableZones ?? []\` or use shared \`anchorId\`, then animate source-shaped pieces from their original object pose into those exact final rectangles.
- If several walkable zones form the path, draw several visible source-shaped pieces at those same final coordinates. Do not hide the playable route inside one broad color patch unless the dream's transformed object is truly one continuous surface.
- When drawing a transformed route, preserve the causal visual source. A shadow stair should still look like shadow cast by its lantern; a key road should still read as keys; a paper bridge should still read as folded paper. The player should understand both what they stand on and why it exists.
- If a spec item has \`anchorId\`, use that anchor as the shared source of truth. A frame, hotspot, exit, walkable zone, effect, and visible drawing that refer to the same dream object should occupy the same visual area or intentionally connected edges.
- Keep the picture readable first. Fine detail should support the dream core, not hide the core object.
- If the dream says a subject performs an action, render the action as an attached timeline. The acting subject can be directly interactive or triggered through a reachable attached trace, but the viewer should understand that the subject is the source of the action.

## Director Plan

\`\`\`json
${JSON.stringify(director, null, 2)}
\`\`\`

## Expected Game Identity

- id: \`${id}\`
- label: \`${label}\`
- slug: \`${slug}\`

Return only the complete \`dream-renderer-extension.tsx\` source.`;
}

function validatePromptOutputs(prompts) {
  const fatal = [];
  for (const [name, value] of Object.entries(prompts)) {
    for (const rule of forbiddenPromptRefs) {
      if (rule.pattern.test(value)) {
        fatal.push(`${name} contains ${rule.message}`);
      }
    }
  }
  return {
    ok: fatal.length === 0,
    fatal,
    warnings: [],
    promptVersion,
    checks: [
      "no old v2 generated output path",
      "no old v2 generator or assembler script",
      "no old v2 renderer import",
      "no positive sample names in LLM-injected capability contracts",
      "V3 generated-v3 output path only",
    ],
  };
}

function parseArgs(rawArgs) {
  const result = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "-h" || arg === "--help") {
      result.help = true;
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

function requirePath(value, name) {
  const text = String(value ?? "").trim();
  if (!text) {
    throw new Error(`${name} is required`);
  }
  const resolved = path.resolve(process.cwd(), text);
  if (!fs.existsSync(resolved)) {
    throw new Error(`${name} does not exist: ${text}`);
  }
  return resolved;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + "\n", "utf8");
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

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
