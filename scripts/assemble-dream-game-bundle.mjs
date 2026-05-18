#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const draftsRoot = path.join(repoRoot, "docs", "generated", "dream-game-drafts");
const generatedRoot = path.join(repoRoot, "apps", "mobile", "src", "game", "generated");

const forbiddenSourcePatterns = [
  { pattern: /pixel-dream-renderer-v2/i, message: "bundle source must not modify or import PixelDreamRendererV2" },
  { pattern: /apps\/api|apps\\api/i, message: "bundle source must not touch API/video pipeline files" },
  { pattern: /app\/pixel-dream|app\\pixel-dream/i, message: "bundle source must not edit the pixel-dream page shell" },
  { pattern: /child_process|execSync|spawnSync/i, message: "bundle source must not execute local commands" },
  { pattern: /\bfs\b|node:fs/i, message: "bundle source must not access the filesystem" },
];

function main() {
  const inputArg = process.argv[2];
  if (!inputArg || inputArg === "-h" || inputArg === "--help") {
    printUsage();
    process.exit(inputArg ? 0 : 1);
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  ensureInside(inputPath, repoRoot, "input bundle");
  const bundle = readJson(inputPath);
  const bundleDir = path.dirname(inputPath);
  const result = assembleDreamGameBundle(bundle, bundleDir);

  console.log(`assembled ${result.slug}`);
  console.log(`draft: ${path.relative(repoRoot, result.draftDir)}`);
  console.log(`module: ${path.relative(repoRoot, result.moduleDir)}`);
  console.log(`preview: /pixel-dream?dream=${result.previewDreamParam}`);
}

function printUsage() {
  console.log("Usage: node scripts/assemble-dream-game-bundle.mjs <bundle.json>");
  console.log("");
  console.log("The bundle may contain inline gameSpecSource/extensionSource strings,");
  console.log("or sourceFiles.gameSpec/sourceFiles.extension paths relative to the bundle file.");
}

function assembleDreamGameBundle(bundle, bundleDir) {
  const fatal = [];
  const warnings = [];
  const slug = String(bundle.slug ?? "").trim();
  const id = String(bundle.id ?? "").trim();
  const label = String(bundle.label ?? "").trim();
  const status = bundle.status ?? "candidate";
  const aliases = Array.isArray(bundle.aliases) ? bundle.aliases.map((item) => String(item).trim()).filter(Boolean) : [];
  const plan = bundle.dreamGamePlan ?? bundle.plan ?? {};
  const extensionSpec = bundle.dreamExtensionSpec ?? bundle.extensionSpec ?? {};
  const reviewCard = bundle.reviewCardDraft ?? bundle.reviewCard ?? {};

  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    fatal.push("slug must use lowercase kebab-case and start with a letter");
  }
  if (!id) {
    fatal.push("id is required");
  }
  if (!label) {
    fatal.push("label is required");
  }
  if (status !== "candidate" && status !== "accepted") {
    fatal.push("status must be candidate or accepted");
  }

  const gameSpecSource = readSource(bundle, bundleDir, "gameSpecSource", "gameSpec", fatal);
  const extensionSource = readSource(bundle, bundleDir, "extensionSource", "extension", fatal);
  if (gameSpecSource && !/\bexport\s+const\s+gameSpec\b/.test(gameSpecSource)) {
    fatal.push("gameSpecSource must export const gameSpec");
  }
  if (extensionSource && !/\bexport\s+const\s+dreamRendererExtension\b/.test(extensionSource)) {
    fatal.push("extensionSource must export const dreamRendererExtension");
  }
  if (gameSpecSource && !new RegExp(`\\bid\\s*:\\s*["']${escapeRegExp(id)}["']`).test(gameSpecSource)) {
    warnings.push("gameSpecSource does not visibly declare the bundle id; TypeScript validation will be the final check");
  }
  if (extensionSource && !new RegExp(`\\bgameId\\s*:\\s*["']${escapeRegExp(id)}["']`).test(extensionSource)) {
    warnings.push("extensionSource does not visibly declare the bundle id as gameId");
  }
  validateSourceScope(gameSpecSource, "gameSpecSource", fatal);
  validateSourceScope(extensionSource, "extensionSource", fatal);

  if (fatal.length > 0) {
    writeValidationReport(slug || "invalid-bundle", fatal, warnings, false);
    throw new Error(`DreamGameBundle failed validation:\n- ${fatal.join("\n- ")}`);
  }

  const draftDir = path.join(draftsRoot, slug);
  const moduleDir = path.join(generatedRoot, slug);
  ensureInside(draftDir, draftsRoot, "draft directory");
  ensureInside(moduleDir, generatedRoot, "generated module directory");
  fs.mkdirSync(draftDir, { recursive: true });
  fs.mkdirSync(moduleDir, { recursive: true });

  const manifestExportName = `${toLowerCamel(slug)}Manifest`;
  fs.writeFileSync(path.join(moduleDir, "game-spec.ts"), ensureTrailingNewline(gameSpecSource), "utf8");
  fs.writeFileSync(path.join(moduleDir, "dream-renderer-extension.tsx"), ensureTrailingNewline(extensionSource), "utf8");
  fs.writeFileSync(
    path.join(moduleDir, "manifest.ts"),
    createManifestSource({
      aliases,
      exportName: manifestExportName,
      label,
      slug,
      status,
    }),
    "utf8",
  );

  const normalizedBundle = {
    slug,
    id,
    label,
    status,
    aliases,
    dreamGamePlan: plan,
    dreamExtensionSpec: extensionSpec,
    implementationNotes: bundle.implementationNotes ?? {},
    artDirectorSelfCheck: bundle.artDirectorSelfCheck ?? {},
    reviewCardDraft: reviewCard,
    sourceFiles: {
      generatedGameSpec: "apps/mobile/src/game/generated/" + slug + "/game-spec.ts",
      generatedExtension: "apps/mobile/src/game/generated/" + slug + "/dream-renderer-extension.tsx",
      generatedManifest: "apps/mobile/src/game/generated/" + slug + "/manifest.ts",
    },
  };
  writeJson(path.join(draftDir, "dream-game-bundle.json"), normalizedBundle);
  writeJson(path.join(draftDir, "dream-game-plan.json"), plan);
  writeJson(path.join(draftDir, "dream-extension-spec.json"), extensionSpec);
  writeJson(path.join(draftDir, "review-card.json"), reviewCard);
  writeJson(path.join(draftDir, "final-package.json"), {
    slug,
    id,
    label,
    status,
    aliases,
    appModule: "apps/mobile/src/game/generated/" + slug,
    preview: "/pixel-dream?dream=" + (aliases[0] ?? slug),
  });
  writeJson(path.join(draftDir, "validate-report.json"), {
    ok: true,
    fatal,
    warnings,
    checks: [
      "slug/path scope",
      "required exports",
      "forbidden core/API/video imports",
      "generated module scaffold",
      "generated manifest registry refresh",
    ],
  });
  fs.writeFileSync(path.join(draftDir, "README.md"), createDraftReadme({ aliases, id, label, slug, status, warnings }), "utf8");

  refreshGeneratedManifestFiles();

  return {
    draftDir,
    moduleDir,
    previewDreamParam: aliases[0] ?? slug,
    slug,
  };
}

function readSource(bundle, bundleDir, inlineKey, sourceFileKey, fatal) {
  const inlineSource = bundle[inlineKey];
  if (typeof inlineSource === "string" && inlineSource.trim()) {
    return inlineSource;
  }

  const sourceFile = bundle.sourceFiles?.[sourceFileKey];
  if (typeof sourceFile === "string" && sourceFile.trim()) {
    const sourcePath = path.resolve(bundleDir, sourceFile);
    ensureInside(sourcePath, bundleDir, sourceFileKey + " source file");
    if (!fs.existsSync(sourcePath)) {
      fatal.push(`${sourceFileKey} source file does not exist: ${sourceFile}`);
      return "";
    }
    return fs.readFileSync(sourcePath, "utf8");
  }

  fatal.push(`${inlineKey} or sourceFiles.${sourceFileKey} is required`);
  return "";
}

function validateSourceScope(source, label, fatal) {
  if (!source) {
    return;
  }
  for (const rule of forbiddenSourcePatterns) {
    if (rule.pattern.test(source)) {
      fatal.push(`${label}: ${rule.message}`);
    }
  }
}

function createManifestSource({ aliases, exportName, label, slug, status }) {
  const aliasLine = aliases.length > 0 ? `\n  aliases: ${JSON.stringify(aliases)},` : "";
  return `import type { DreamGameManifest } from "../../dream-game-manifest";
import { dreamRendererExtension } from "./dream-renderer-extension";
import { gameSpec } from "./game-spec";

export const ${exportName}: DreamGameManifest = {
  id: gameSpec.id,
  slug: ${JSON.stringify(slug)},
  label: ${JSON.stringify(label)},
  renderer: "v2",
  status: ${JSON.stringify(status)},
  spec: gameSpec,
  extension: dreamRendererExtension,${aliasLine}
};
`;
}

function createDraftReadme({ aliases, id, label, slug, status, warnings }) {
  const warningBlock = warnings.length ? `\n## Warnings\n\n${warnings.map((item) => `- ${item}`).join("\n")}\n` : "";
  return `# ${label}

Status: ${status}
Dream id: \`${id}\`
Slug: \`${slug}\`
Preview: \`/pixel-dream?dream=${aliases[0] ?? slug}\`

This draft was assembled by \`scripts/assemble-dream-game-bundle.mjs\`.
It is a playable v2 module scaffold, not an accepted visual-quality lesson by itself.

Generated app module:

\`\`\`text
apps/mobile/src/game/generated/${slug}/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
\`\`\`
${warningBlock}`;
}

function refreshGeneratedManifestFiles() {
  const entries = fs
    .readdirSync(generatedRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const slug = entry.name;
      const manifestPath = path.join(generatedRoot, slug, "manifest.ts");
      if (!fs.existsSync(manifestPath)) {
        return undefined;
      }
      const manifestSource = fs.readFileSync(manifestPath, "utf8");
      const match = manifestSource.match(/\bexport\s+const\s+([A-Za-z][A-Za-z0-9_]*)\s*:/);
      if (!match) {
        throw new Error(`Could not find manifest export in ${path.relative(repoRoot, manifestPath)}`);
      }
      return { exportName: match[1], slug };
    })
    .filter(Boolean);

  const entryByName = new Map(entries.map((entry) => [entry.exportName, entry]));
  const existingOrder = readExistingGeneratedManifestOrder();
  const ordered = [];
  for (const exportName of existingOrder) {
    const entry = entryByName.get(exportName);
    if (entry) {
      ordered.push(entry);
      entryByName.delete(exportName);
    }
  }
  ordered.push(...Array.from(entryByName.values()).sort((first, second) => first.slug.localeCompare(second.slug)));

  const indexSource =
    ordered.map((entry) => `export { ${entry.exportName} } from "./${entry.slug}/manifest";`).join("\n") +
    "\nexport { generatedManifests } from \"./validate-generated-manifests\";\n";
  fs.writeFileSync(path.join(generatedRoot, "index.ts"), indexSource, "utf8");

  const validateSource = `import { validateDreamGameManifest } from "../dream-game-manifest";
${ordered.map((entry) => `import { ${entry.exportName} } from "./${entry.slug}/manifest";`).join("\n")}

const generatedManifests = [${ordered.map((entry) => entry.exportName).join(", ")}];

for (const manifest of generatedManifests) {
  const report = validateDreamGameManifest(manifest);
  if (!report.ok) {
    throw new Error(\`\${manifest.id} failed validation: \${report.fatal.join("; ")}\`);
  }
}

export { generatedManifests };
`;
  fs.writeFileSync(path.join(generatedRoot, "validate-generated-manifests.ts"), validateSource, "utf8");
}

function readExistingGeneratedManifestOrder() {
  const validatePath = path.join(generatedRoot, "validate-generated-manifests.ts");
  if (!fs.existsSync(validatePath)) {
    return [];
  }
  const source = fs.readFileSync(validatePath, "utf8");
  const arrayMatch = source.match(/const\s+generatedManifests\s*=\s*\[([^\]]*)\]/m);
  if (!arrayMatch) {
    return [];
  }
  return arrayMatch[1]
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function writeValidationReport(slug, fatal, warnings, ok) {
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    return;
  }
  const draftDir = path.join(draftsRoot, slug);
  ensureInside(draftDir, draftsRoot, "validation report directory");
  fs.mkdirSync(draftDir, { recursive: true });
  writeJson(path.join(draftDir, "validate-report.json"), { ok, fatal, warnings });
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(`Failed to read JSON ${filePath}: ${error.message}`);
  }
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function ensureInside(targetPath, parentPath, label) {
  const target = path.resolve(targetPath).toLowerCase();
  const parent = path.resolve(parentPath).toLowerCase();
  if (target !== parent && !target.startsWith(parent + path.sep.toLowerCase())) {
    throw new Error(`${label} must stay inside ${parentPath}`);
  }
}

function toLowerCamel(slug) {
  return slug.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function ensureTrailingNewline(value) {
  return value.endsWith("\n") ? value : value + "\n";
}

main();
