#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  buildCapabilityPromptBlock,
  selectDreamGameCapabilities,
} from "./dream-game-capability-library.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const defaultOutRoot = path.join(repoRoot, ".tmp", "dream-game-capability-selection");

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const directorPath = requirePath(args.director, "--director");
  ensureInside(directorPath, repoRoot, "director file");
  const director = readJson(directorPath);
  const slug = String(args.slug ?? director.slug ?? path.basename(directorPath, path.extname(directorPath))).trim();
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("--slug must use lowercase kebab-case when director.slug is unavailable");
  }

  const maxCards = readPositiveInt(args.maxCards, 4);
  const outDir = path.resolve(process.cwd(), args.outDir ?? path.join(defaultOutRoot, slug));
  ensureInside(outDir, defaultOutRoot, "output directory");
  fs.mkdirSync(outDir, { recursive: true });

  const selection = selectDreamGameCapabilities(director, { maxCards });
  const promptBlock = buildCapabilityPromptBlock(selection, { repoRoot });

  writeJson(path.join(outDir, "capability-selection.json"), selection);
  fs.writeFileSync(path.join(outDir, "capability-prompt-block.md"), promptBlock, "utf8");

  console.log(`capability-selection: ${selection.selected.map((item) => item.id).join(", ") || "none"}`);
  console.log(`output: ${path.relative(repoRoot, outDir)}`);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node scripts/select-dream-game-capabilities.mjs --director .tmp/dream-game-generation/my-dream/director.json");
  console.log("");
  console.log("Options:");
  console.log("  --slug SLUG          override output slug");
  console.log("  --max-cards N        default: 4");
  console.log("  --out-dir DIR        default: .tmp/dream-game-capability-selection/[slug]");
  console.log("");
  console.log("This script is isolated. It reads an existing director JSON and writes only .tmp capability-selection output.");
  console.log("It must not modify scripts/generate-dream-game-bundle.mjs, app/generated, registry, or existing v2 drafts.");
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

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.floor(parsed);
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
