#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const defaultOutRoot = path.join(repoRoot, ".tmp", "dream-game-v3-prompt-smoke");
const promptVersion = "P3-r3-lite-scene-object-transition-2026-05-23b";
const v3ContractVersion = "C3-r3-lite-scene-object-transition-2026-05-23b";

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
    purpose: "Keep V3 generation scene-first, object-driven, compact, readable, and non-template. V3 means V2 director discipline plus Phaser-inspired engine support inside PixelDream; capabilities serve the dream scene.",
    rules: [
      "Priority order: readable scene first, unmistakable core object second, finished whole-picture composition third, then interaction from that core object. Capability coverage is never a quality target.",
      "Follow the source dream's literal anchors, scale, action, mood, and ambiguity. Add only details that make those anchors readable; do not add a second story, generic platformer plot, or symbolic explanation.",
      "Inherit V2 discipline: director lock, one coherent dream expression, heroCompositor for spatial-system scenes, and flag-age animation for main changes.",
      "Use V3 capabilities only when the dream needs them: geometryAnchors for alignment, walkableZones for transformed playable surfaces, occludingFrames for bounded motion, motion helpers for attached/timed movement, and attached effects for local traces.",
      "A scene is a real place or viewpoint; a phase is a state inside that place. Use level transitions only for real place changes and flags for same-space changes.",
      "Level changes should grow from a visible dream object, boundary, or transformed route. Prefer object interaction with nextLevelId on the source object or threshold; use level.exit only for a visible walk-through doorway, frame, route, or gap.",
      "Do not use an unmotivated fixed right-edge exit. If the next scene is reached from a screen, locker, curtain, photo, door, window, mirror, parcel, key, body, or other dream carrier, the transition must be located on that carrier.",
      "For rooms, vehicles, windows, elevators, mirrors, photos, corridors, and similar spatial systems, prefer one dominant compositor that owns frame, interior, exterior, occlusion, motion, and state changes. Use small or invisible hotspots for interaction.",
      "Each level should read as a finished pixel scene: clear boundary or horizon, foreground/midground/background or equivalent depth, grounded player path, main subject silhouette, contact shadows, and any dream-implied living details.",
      "If the source describes an active object, unstable material, repeated sound, small motion, or environmental response, implement it as source-bound visual detail. Do not invent idle animation just to fill a quota.",
      "Scale is narrative. Giant, tiny, distant, intimate, cramped, or empty states need visible references such as buildings, doors, windows, people, horizon, floor, vehicles, or foreground objects.",
      "Main interactions need a visible process unless the dream is explicitly a sudden cut. Show start, middle, result, and the changed route/view/state that remains.",
      "Transformed playable surfaces are allowed only as dream consequences. The visible source object and the walkable collision must share position, timing, and shape; air-standing is invalid.",
      "Frame-contained motion must stay clipped inside its door, window, cabin, elevator, mirror, screen, or photo boundary.",
      "Effects are subject traces, not decoration. Their source, local region, direction, and rhythm must come from the dream material or space.",
      "Every invented visible sprite and effect type must be implemented by the extension with the exact same key, or replaced by one compositor plus intentional invisible hotspots.",
      "Use the 960x540 viewport as the normal drawing canvas. Avoid pale-on-pale scenes, blank rectangles, and tiny icon-like core subjects unless the dream itself requires them and gives references.",
    ],
    nonGoals: [
      "Do not choose a plot, mechanic, or visual solution from previous samples.",
      "Do not force platforms, windows, particles, glow, loops, or three scenes into every dream.",
      "Do not turn scene progression into a default right-edge door or invisible teleporter.",
      "Do not make every scene use the same idle effect or require every scene to animate. Detail must come from the scene's own material and subject.",
      "Do not ban meaningful stairs, bridges, or platforms when the dream's narrative needs a reachable route.",
      "Do not treat quality gates as a checklist of things to include.",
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

## Scene-First V3 Requirements

- Follow the director plan. Make a finished, readable dream scene before choosing any V3 capability.
- Use \`PixelDreamV3GameSpec\` and a normal 960x540 coordinate frame. Level width should usually be 960 or wider.
- A scene is a real place/viewpoint. A phase is a state inside that place. Use \`nextLevelId\` only for real place changes; same-space change uses flags.
- If the dream is a room, vehicle, window, elevator, mirror, photo, corridor, or similar spatial system, use one dominant compositor object and let the extension draw the complete place inside it. Do not duplicate its internal subjects as scattered visible sprites.
- Use \`geometryAnchors\` to align the main compositor, meaningful frames, transformed surfaces, important subjects, hotspots, exits, and effects. Anchors are for alignment, not for forcing mechanics.
- Use \`walkableZones\` only when a dream object or boundary becomes a reachable/standable/enterable route. Visible pieces and collision must share coordinates, timing, and direction.
- Use \`occludingFrames\` only when motion must be bounded by a door/window/cabin/elevator/mirror/screen/photo frame.
- Use \`v3_empty_hotspot\` only for subtle/invisible interaction geometry carried by a visible object or compositor. Keep interaction ranges reachable and not over-wide.
- Prefer \`object.interaction.nextLevelId\` when a visible dream object or boundary opens the next real place. Keep \`level.exit.disabled: true\` when there is no natural walk-through threshold.
- If using \`level.exit.nextLevelId\`, give it an \`anchorId\`, a small range, and a visible route/frame/gap that the player intentionally walks into. Avoid fixed right-side exits.
- Object ids, flag names, objectives, exits, and visible changes should describe the same playable chain: source object -> action -> world response -> consequence.
- When the source implies living detail, carry it into the compositor or sprites: object motion, repeated material behavior, contact shadow changes, blinking/reflection/tapping/dripping/swinging, or an afterimage. If the source does not imply it, do not add it as a quota.
- Invented visible sprites and effect types must be implemented by the extension with exact matching keys.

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
- If using \`V3OccludingFrame\`, define a numeric frame object and pass it as \`frame={frame}\`, for example \`const frame = { x: 760, y: 120, width: 180, height: 160 }\`; then render \`<V3OccludingFrame frame={frame} scale={scale}>...</V3OccludingFrame>\`. Do not pass \`left\`, \`top\`, \`width\`, or \`height\` directly to \`V3OccludingFrame\`.
- Any helper that returns an array of React nodes must give every returned child a stable \`key\`. This includes line/segment helpers that push \`<View>\` nodes into an array; pass an explicit key into the helper or wrap keyed fragments so React warning overlays do not cover the game.
- V3 primitives such as \`V3LightBeam\`, \`V3AttachedGlow\`, \`V3DriftingMotes\`, and \`V3RisingMotes\` require numeric \`left\`, \`top\`, \`width\`, \`height\`, and \`scale\` props. Do not pass percentage strings to these primitives.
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

- Make the director plan visually readable as a finished pixel scene, not as a collection of generic effects.
- A full-scene compositor should establish the place: boundary or horizon, depth, main silhouette, contact shadows, and dream-specific details.
- Use V2 flag animation discipline: interaction flags are start timestamps; use \`v3Progress\` / \`v3Phase\` / \`v3Loop\` and set \`needsContinuousClock: true\` for sustained motion.
- Use Phaser-inspired helpers for connected motion when they fit: pendulum, rotation, orbit, slide, material flow, attached glow, local particles, and frame clipping. If the dream breaks physics, make the break readable as intentional.
- Frame-contained things must be clipped inside \`V3OccludingFrame\` or an equivalent overflow-hidden structure. Declared \`occludingFrames\` must be used or removed.
- Effects and particles must bind to their source subject, boundary, route, or weather/space condition, with direction chosen by meaning.
- Add small source-bound living details only where the dream text or director plan implies them: idle object motion, repeated material behavior, contact shadow changes, blinking/reflection/tapping/dripping/swinging, or an afterimage that remains after interaction. Do not reuse one generic particle loop for every dream.
- If a dream object becomes walkable or enterable, draw the transformed source itself at the same coordinates as the \`walkableZones\`; do not create a separate invisible platform.
- If a level transition comes from an object interaction, implement the visible source and the trigger area on the same carrier. Do not make the player walk to a disconnected right-edge marker unless the dream has a visible right-side threshold.
- If a spec item has \`anchorId\`, use that anchor as the shared source for visible drawing, hotspot, exit, frame, effect, or collision.
- Keep the picture readable first. Fine detail, motion, and mechanics should clarify the dream core, not compete with it.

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
