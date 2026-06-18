import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  "package.json",
  "README.md",
  "wrangler.jsonc",
  ".env.example",
  "src/index.js",
  "src/syntax-check.js",
  "scripts/syntax-check-parity.mjs",
];

for (const file of requiredFiles) {
  statSync(join(root, file));
}

const source = readFileSync(join(root, "src/index.js"), "utf8");
const requiredSnippets = [
  "r4-bundle-engine.mjs",
  "runR4BundleEngine",
  "checkExtensionSyntax",
  "syntaxCheck",
  "dream_jobs",
  "status: \"ready\"",
  "status: \"failed\"",
];

for (const snippet of requiredSnippets) {
  if (!source.includes(snippet)) {
    throw new Error(`Missing runner source snippet: ${snippet}`);
  }
}

if (source.includes("skipped-cloudflare-runner-v1")) {
  throw new Error("Cloudflare runner must write a real syntaxCheck result, not the old skipped marker.");
}

for (const forbidden of ["node:fs", "node:path", "node:child_process", "spawnSync", "eval(", "new Function"]) {
  if (source.includes(forbidden)) {
    throw new Error(`Cloudflare runner must not use Node-only dependency: ${forbidden}`);
  }
}

const syntaxSource = readFileSync(join(root, "src/syntax-check.js"), "utf8");
for (const snippet of ["from \"acorn\"", "sourceType: \"module\"", "ecmaVersion: \"latest\"", "acorn-module-parse-v1"]) {
  if (!syntaxSource.includes(snippet)) {
    throw new Error(`Syntax checker missing snippet: ${snippet}`);
  }
}

for (const forbidden of ["eval(", "new Function"]) {
  if (syntaxSource.includes(forbidden)) {
    throw new Error(`Syntax checker must not use dynamic execution: ${forbidden}`);
  }
}

console.log("r4-runner static checks passed");
