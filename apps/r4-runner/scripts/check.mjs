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
];

for (const file of requiredFiles) {
  statSync(join(root, file));
}

const source = readFileSync(join(root, "src/index.js"), "utf8");
const requiredSnippets = [
  "r4-bundle-engine.mjs",
  "runR4BundleEngine",
  "syntaxCheck: \"skipped-cloudflare-runner-v1\"",
  "dream_jobs",
  "status: \"ready\"",
  "status: \"failed\"",
];

for (const snippet of requiredSnippets) {
  if (!source.includes(snippet)) {
    throw new Error(`Missing runner source snippet: ${snippet}`);
  }
}

for (const forbidden of ["node:fs", "node:path", "node:child_process", "spawnSync"]) {
  if (source.includes(forbidden)) {
    throw new Error(`Cloudflare runner must not use Node-only dependency: ${forbidden}`);
  }
}

console.log("r4-runner static checks passed");
