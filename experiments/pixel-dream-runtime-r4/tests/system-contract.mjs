import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getSampleRecordByName, listAllSamples, listSamples } from "../samples/index.js";
import { validateR4ExtensionSource } from "../schema/validate-r4-extension-source.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const layerRules = [
  {
    label: "runtime core",
    dir: "runtime",
    forbiddenImports: [
      "../backends",
      "../capabilities",
      "../compiler",
      "../effect-packs",
      "../generated",
      "../samples",
      "../schema",
    ],
  },
  {
    label: "schema",
    dir: "schema",
    forbiddenImports: [
      "../backends",
      "../capabilities",
      "../compiler",
      "../effect-packs",
      "../generated",
      "../runtime",
      "../samples",
    ],
  },
  {
    label: "compiler",
    dir: "compiler",
    forbiddenImports: [
      "../backends",
      "../capabilities",
      "../effect-packs",
      "../generated",
      "../runtime",
      "../samples",
    ],
  },
  {
    label: "capabilities",
    dir: "capabilities",
    forbiddenImports: [
      "../backends",
      "../compiler",
      "../effect-packs",
      "../generated",
      "../samples",
      "../schema",
    ],
  },
  {
    label: "effect-packs",
    dir: "effect-packs",
    forbiddenImports: [
      "../backends",
      "../capabilities",
      "../compiler",
      "../generated",
      "../runtime",
      "../samples",
      "../schema",
    ],
  },
];

for (const rule of layerRules) {
  const files = await listJsFiles(path.join(root, rule.dir));
  for (const file of files) {
    const source = await readFile(file, "utf8");
    for (const specifier of extractImportSpecifiers(source)) {
      assert.equal(
        rule.forbiddenImports.some((prefix) => specifier === prefix || specifier.startsWith(`${prefix}/`)),
        false,
        `${rule.label} file ${relativePath(file)} must not import ${specifier}`,
      );
    }
  }
}

const customEffectFiles = (await listJsFiles(path.join(root, "samples"))).filter((file) =>
  file.endsWith(`${path.sep}custom-effects.js`),
);

for (const file of customEffectFiles) {
  const source = await readFile(file, "utf8");
  for (const specifier of extractImportSpecifiers(source)) {
    assert.equal(
      [
        "../../backends",
        "../../capabilities",
        "../../compiler",
        "../../generated",
        "../../runtime",
        "../../schema",
        "../backends",
        "../capabilities",
        "../compiler",
        "../generated",
        "../runtime",
        "../schema",
      ].some((prefix) => specifier === prefix || specifier.startsWith(`${prefix}/`)),
      false,
      `dream-local ${relativePath(file)} must not import runtime/capability/compiler/backend/schema internals`,
    );
  }
  assertDeclarativeHelperSource(source, file, "dream-local custom effect");
}

const effectPackFiles = await listJsFiles(path.join(root, "effect-packs"));
for (const file of effectPackFiles) {
  const source = await readFile(file, "utf8");
  assertDeclarativeHelperSource(source, file, "effect pack");
}

const visibleSampleKeys = listSamples().map((record) => record.key);
assert.deepEqual(
  visibleSampleKeys,
  ["music", "protocol", "dream-script-compiler-smoke"],
  "R4 Lab visible list should stay system-focused until the runtime/compiler system is complete",
);

assert.ok(
  listAllSamples().some((record) => record.key === "midnight-photo-studio-reference"),
  "quality references may stay accessible for regression even when hidden from the active system list",
);
assert.equal(
  getSampleRecordByName("night-bus-sea-window-hybrid-reference").key,
  "night-bus-sea-window-hybrid-reference",
  "hidden references remain directly addressable for diagnosis",
);

const dreamScriptGeneratorSource = await readFile(
  path.join(root, "scripts", "generate-r4-dream-script.mjs"),
  "utf8",
);
const bundleGeneratorSource = await readFile(
  path.join(root, "scripts", "generate-r4-bundle.mjs"),
  "utf8",
);
const draftLabSource = await readFile(path.join(root, "draft-lab.js"), "utf8");
const canvasBackendSource = await readFile(path.join(root, "backends", "canvas", "canvas-backend.js"), "utf8");
const sampleRegistrySource = await readFile(path.join(root, "samples", "index.js"), "utf8");
assert.equal(
  sampleRegistrySource.includes("../generated"),
  false,
  "R4 sample registry must not statically import generated drafts; lab should load generated/[slug]/spec.js dynamically",
);
assert.equal(
  draftLabSource.includes("./samples/index.js"),
  false,
  "R4 Draft Lab must not import the system sample registry or fallback to music",
);
assert.match(
  draftLabSource,
  /generated\/\$\{slug\}\/extension\.js/,
  "R4 Draft Lab must attempt to load generated dream-local extension.js",
);
assert.match(
  canvasBackendSource,
  /entityDrawers|visualDrawers|drawEntity/,
  "R4 canvas backend must expose a dream-local extension drawing hook",
);
for (const forbiddenPromptFragment of [
  "quiet music classroom",
  "For photo-studio/darkroom dreams",
  "oldCamera should be reachable",
  "developingRope should be",
  "R4_SUPPORTED_VISUAL_TYPES",
  "busShelter",
  "busBody",
  "signPost",
  "streetLamp",
  "rainField",
  "rainWindow",
  "photoWall",
  "oldCamera",
  "piano",
  "whiteKey",
]) {
  assert.equal(
    dreamScriptGeneratorSource.includes(forbiddenPromptFragment),
    false,
    `R4 Dream Script generator must not carry sample-specific prompt fragment: ${forbiddenPromptFragment}`,
  );
}
assert.match(
  dreamScriptGeneratorSource,
  /R4_AUTHORING_VISUAL_TYPES/,
  "R4 Dream Script generator must expose authoring visual primitives, not every renderer-supported story visual",
);
assert.match(
  dreamScriptGeneratorSource,
  /entity\.parallax|parallax/,
  "R4 Dream Script generator must describe optional parallax as a depth cue",
);
assert.match(
  dreamScriptGeneratorSource,
  /Missing required --dream text/,
  "R4 Dream Script generator should require explicit user dream text instead of a built-in sample",
);
assert.match(
  bundleGeneratorSource,
  /extensionSource/,
  "R4 bundle generator must ask for dream-local extensionSource",
);
assert.match(
  bundleGeneratorSource,
  /validateR4ExtensionSource/,
  "R4 bundle generator must validate dream-local extension source before Draft Lab use",
);
assert.match(
  bundleGeneratorSource,
  /generated\/\[slug\]\/extension\.js|extension\.js/,
  "R4 bundle generator must write generated/[slug]/extension.js",
);
assert.match(
  bundleGeneratorSource,
  /provided entity rect|rect-anchored/,
  "R4 bundle generator must require dream-local extension drawings to stay anchored to entity rects",
);
assert.match(
  bundleGeneratorSource,
  /buildPlayerFormPromptBlock/,
  "R4 bundle generator should import the isolated playerForm contract instead of inlining form rules",
);
for (const forbiddenPromptFragment of [
  "busShelter",
  "busBody",
  "signPost",
  "streetLamp",
  "rainWindow",
  "photoWall",
  "oldCamera",
  "piano",
  "whiteKey",
  "cat-small",
  "fish-small",
  "swim-zone",
]) {
  assert.equal(
    bundleGeneratorSource.includes(forbiddenPromptFragment),
    false,
    `R4 bundle generator must not leak renderer story visual presets into the product prompt: ${forbiddenPromptFragment}`,
  );
}

const safeExtensionValidation = validateR4ExtensionSource(
  [
    "export const dreamCanvasExtension = {",
    "  visualDrawers: {",
    "    customDreamGlyph({ ctx, rect, helpers }) { helpers.fillRect(ctx, rect, '#000', 1); return true; }",
    "  },",
    "  drawEntity() { return false; }",
    "};",
    "export default dreamCanvasExtension;",
  ].join("\n"),
  {
    scenes: [
      {
        entities: [
          { id: "custom-entity", visual: { type: "customDreamGlyph" } },
        ],
      },
    ],
  },
);
assert.deepEqual(safeExtensionValidation.errors, [], "safe generated extension source should validate");

const unanchoredExtensionValidation = validateR4ExtensionSource(
  [
    "export const dreamCanvasExtension = {",
    "  visualDrawers: {",
    "    customDreamGlyph({ ctx, helpers }) { helpers.fillRect(ctx, { x: 0, y: 0, width: 960, height: 540 }, '#000', 1); return true; }",
    "  }",
    "};",
    "export default dreamCanvasExtension;",
  ].join("\n"),
  {
    scenes: [
      {
        entities: [
          { id: "custom-entity", layer: "world", visual: { type: "customDreamGlyph" } },
        ],
      },
    ],
  },
);
assert.ok(
  unanchoredExtensionValidation.warnings.some((warning) => warning.includes("rect-anchored")),
  "extension validator should warn when custom world drawing ignores the provided entity rect",
);

const unsafeExtensionValidation = validateR4ExtensionSource(
  [
    "import { x } from './x.js';",
    "export const dreamCanvasExtension = { drawEntity() { fetch('/x'); return false; } };",
    "export default dreamCanvasExtension;",
  ].join("\n"),
  { scenes: [] },
);
assert.ok(
  unsafeExtensionValidation.errors.some((error) => error.includes("static import")),
  "extension validator must reject imports",
);
assert.ok(
  unsafeExtensionValidation.errors.some((error) => error.includes("network")),
  "extension validator must reject network access",
);

const directSpecGeneratorSource = await readFile(
  path.join(root, "scripts", "generate-r4-spec.mjs"),
  "utf8",
);
assert.match(
  directSpecGeneratorSource,
  /diagnostic-only/,
  "Direct R4GameSpec generator must identify itself as diagnostic-only",
);
assert.match(
  directSpecGeneratorSource,
  /--diagnostic/,
  "Direct R4GameSpec generator must require an explicit diagnostic flag",
);
assert.equal(
  directSpecGeneratorSource.includes("I ride an elevator at night"),
  false,
  "Direct R4GameSpec generator must not carry a built-in sample dream",
);
assert.match(
  directSpecGeneratorSource,
  /R4_AUTHORING_VISUAL_TYPES/,
  "Direct diagnostic generator should also expose authoring visual primitives, not story visual presets",
);

console.log("R4 system contract test passed.");

async function listJsFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listJsFiles(fullPath));
    }
    if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractImportSpecifiers(source) {
  const specifiers = [];
  const staticImportPattern = /import\s+(?:[^'"]+\s+from\s+)?["']([^"']+)["']/g;
  const dynamicImportPattern = /import\(\s*["']([^"']+)["']\s*\)/g;
  for (const pattern of [staticImportPattern, dynamicImportPattern]) {
    for (const match of source.matchAll(pattern)) {
      specifiers.push(match[1]);
    }
  }
  return specifiers;
}

function assertDeclarativeHelperSource(source, file, label) {
  const relative = relativePath(file);
  assert.equal(
    /\bexport\s+(?!function\b)/.test(source),
    false,
    `${label} ${relative} should export pure helper functions only`,
  );

  const forbiddenRuntimePatterns = [
    ["document", /\bdocument\b/],
    ["window", /\bwindow\b/],
    ["globalThis", /\bglobalThis\b/],
    ["setInterval", /\bsetInterval\b/],
    ["setTimeout", /\bsetTimeout\b/],
    ["requestAnimationFrame", /\brequestAnimationFrame\b/],
    ["cancelAnimationFrame", /\bcancelAnimationFrame\b/],
    ["Date", /\bDate\b/],
    ["performance", /\bperformance\b/],
    ["Math.random", /\bMath\.random\b/],
    ["fetch", /\bfetch\b/],
    ["localStorage", /\blocalStorage\b/],
    ["sessionStorage", /\bsessionStorage\b/],
    ["XMLHttpRequest", /\bXMLHttpRequest\b/],
    ["Worker", /\bWorker\b/],
    ["Image", /\bImage\b/],
    ["Audio", /\bAudio\b/],
    ["canvas", /\bcanvas\b/],
    ["ctx", /\bctx\b/],
  ];

  for (const [name, pattern] of forbiddenRuntimePatterns) {
    assert.equal(
      pattern.test(source),
      false,
      `${label} ${relative} must stay deterministic/declarative and must not touch ${name}`,
    );
  }
}

function relativePath(file) {
  return path.relative(root, file).split(path.sep).join("/");
}
