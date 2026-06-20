#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { TextDecoder } from "node:util";

const repoRoot = path.resolve(process.cwd());
const decoder = new TextDecoder("utf-8", { fatal: true });
const defaultRoots = [
  "scripts",
  "docs",
  "apps/mobile/app/pixel-dream.tsx",
  "apps/mobile/src/components/pixel-dream-renderer-v2.tsx",
  "apps/mobile/src/components/pixel-dream-side-scroller.tsx",
  "apps/mobile/src/game",
];
const textExtensions = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".json", ".md", ".ps1", ".cmd", ".txt"]);
const skipDirs = new Set([".git", "node_modules", ".expo", ".next", "dist", "build", ".tmp"]);
const suspiciousCodePoints = [
  0xfffd, 0x951b, 0x9225, 0x9477, 0x9428, 0x6d93, 0x6d63, 0x7ecb, 0x95c2,
  0x59ca, 0x9365, 0x9a9e, 0x757e, 0x6fe1, 0x6769, 0x93c2, 0x5f42, 0x6d5c,
  0x5eaf, 0x7ed0, 0x9354,
];
const mojibakePattern = new RegExp(
  suspiciousCodePoints.map((codePoint) => escapeRegExp(String.fromCodePoint(codePoint))).join("|"),
  "u",
);

const args = process.argv.slice(2);
const strictMojibake = args.includes("--strict-mojibake");
const roots = args.filter((arg) => !arg.startsWith("--"));
const scanRoots = roots.length > 0 ? roots : defaultRoots;

const files = [];
for (const root of scanRoots) {
  collectTextFiles(path.resolve(repoRoot, root), files);
}

const invalid = [];
const suspicious = [];
for (const filePath of files) {
  const bytes = fs.readFileSync(filePath);
  let text = "";
  try {
    text = decoder.decode(bytes);
  } catch (error) {
    invalid.push({ filePath, message: error.message });
    continue;
  }
  if (mojibakePattern.test(text)) {
    suspicious.push(filePath);
  }
}

if (invalid.length > 0) {
  console.error("UTF-8 check failed:");
  for (const item of invalid) {
    console.error(`- ${path.relative(repoRoot, item.filePath)}: ${item.message}`);
  }
}

if (suspicious.length > 0) {
  console.warn("Possible mojibake content found:");
  for (const filePath of suspicious.slice(0, 80)) {
    console.warn(`- ${path.relative(repoRoot, filePath)}`);
  }
  if (suspicious.length > 80) {
    console.warn(`... ${suspicious.length - 80} more`);
  }
}

console.log(`Checked ${files.length} text files as UTF-8.`);

if (invalid.length > 0 || (strictMojibake && suspicious.length > 0)) {
  process.exit(1);
}

function collectTextFiles(targetPath, output) {
  if (!fs.existsSync(targetPath)) {
    return;
  }
  const stat = fs.statSync(targetPath);
  if (stat.isDirectory()) {
    const base = path.basename(targetPath);
    if (skipDirs.has(base)) {
      return;
    }
    for (const name of fs.readdirSync(targetPath)) {
      collectTextFiles(path.join(targetPath, name), output);
    }
    return;
  }
  if (!stat.isFile()) {
    return;
  }
  if (textExtensions.has(path.extname(targetPath).toLowerCase())) {
    output.push(targetPath);
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
