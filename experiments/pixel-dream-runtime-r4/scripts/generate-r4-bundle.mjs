import dotenv from "dotenv";
import {
  getDefaultModel,
  normalizeProvider,
  readTextApiConfig,
  runR4BundleGeneration,
} from "./r4-bundle-core.mjs";

dotenv.config();

const args = parseArgs(process.argv.slice(2));
const provider = normalizeProvider(args.provider || process.env.DREAM_GAME_R4_PROVIDER || process.env.TEXT_PROVIDER || "auto");

if (args.help) {
  printUsage();
  process.exit(0);
}

const slug = args.slug || "r4-generated-bundle-smoke";
const dream = args.dream;
const model = args.model || getDefaultModel(provider);
const maxTokens = Number(args["max-tokens"] || process.env.DREAM_GAME_R4_BUNDLE_MAX_TOKENS || 9000);
const timeoutMs = Number(args["timeout-ms"] || process.env.DREAM_GAME_R4_TIMEOUT_MS || 300000);
const repairMode = String(args.repair || process.env.DREAM_GAME_R4_BUNDLE_REPAIR || "critical").trim().toLowerCase();

await main();

async function main() {
  if (!dream) {
    throw new Error("Missing required --dream text. R4 bundle generation must start from an explicit user dream.");
  }

  const config = readTextApiConfig(args["api-mode"], provider);
  const result = await runR4BundleGeneration({
    config,
    dream,
    maxTokens,
    model,
    repairMode,
    slug,
    timeoutMs,
  });
  if (result.shouldExitWithError) {
    process.exitCode = 1;
  }
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }
    const key = item.slice(2);
    if (key === "help") {
      parsed.help = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs --slug r4-test --dream \"...\"");
  console.log("");
  console.log("Options:");
  console.log("  --dream TEXT  Required explicit user dream text");
  console.log("  --provider auto|deepseek");
  console.log("  --api-mode auto|responses|chat");
  console.log("  --model MODEL");
  console.log("  --max-tokens N");
  console.log("  --timeout-ms N");
  console.log("  --repair critical|off  Default: critical; runs at most one repair pass for blocking authoring issues");
}
