import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const repoRoot = path.resolve(root, "..", "..");
const generatorPath = path.join(root, "scripts", "generate-r4-bundle.mjs");
const defaultBaselinePath = path.join(repoRoot, ".tmp", "r4-bundle-golden", "baseline.json");

const args = parseArgs(process.argv.slice(2));
const baselinePath = args["write-baseline"] || args.compare || defaultBaselinePath;
const keepArtifacts = Boolean(args["keep-artifacts"]);

if (args.help) {
  printUsage();
  process.exit(0);
}

if (!args["write-baseline"] && !args.compare) {
  printUsage();
  throw new Error("Pass --write-baseline <file> or --compare <file>.");
}

const snapshot = await buildSnapshot();

if (args["write-baseline"]) {
  await fs.mkdir(path.dirname(baselinePath), { recursive: true });
  await fs.writeFile(baselinePath, JSON.stringify(snapshot, null, 2), "utf8");
  console.log(`Wrote R4 bundle golden baseline: ${path.relative(repoRoot, baselinePath)}`);
} else {
  const expected = JSON.parse(await fs.readFile(baselinePath, "utf8"));
  assert.deepEqual(snapshot, expected, "R4 bundle generator golden snapshot changed");
  console.log(`R4 bundle golden snapshot matched: ${path.relative(repoRoot, baselinePath)}`);
}

async function buildSnapshot() {
  const cases = [
    {
      name: "direct",
      slug: "golden-r4-core-direct",
      responses: [buildBundleText(validExtensionSource())],
    },
    {
      name: "repair",
      slug: "golden-r4-core-repair",
      responses: [buildBundleText(invalidExtensionSource()), buildBundleText(validExtensionSource())],
    },
  ];

  const result = {};
  for (const item of cases) {
    result[item.name] = await runCase(item);
  }
  return result;
}

async function runCase({ name, responses, slug }) {
  const generatedDir = path.join(root, "generated", slug);
  const rawDir = path.join(repoRoot, ".tmp", "r4-bundle-generation", slug);
  await cleanPath(generatedDir);
  await cleanPath(rawDir);

  const server = await startMockResponsesServer(responses);
  try {
    const child = await runGenerator(
      process.execPath,
      [
        generatorPath,
        "--slug",
        slug,
        "--dream",
        "我梦见一间音乐教室里的钢琴把白色琴键升成台阶，窗外变成月亮院子。",
        "--api-mode",
        "responses",
        "--model",
        "golden-r4-model",
        "--max-tokens",
        "4000",
        "--timeout-ms",
        "30000",
        "--repair",
        "critical",
      ],
      server.baseUrl,
    );

    if (child.status !== 0) {
      throw new Error([
        `Golden case ${name} failed with exit code ${child.status}.`,
        child.stdout,
        child.stderr,
      ].join("\n"));
    }

    const hashes = await hashGeneratedArtifacts(generatedDir, name === "repair");
    return {
      hashes,
      requests: server.requests,
      stdout: normalizeStdout(child.stdout),
    };
  } finally {
    await server.close();
    if (!keepArtifacts) {
      await cleanPath(generatedDir);
      await cleanPath(rawDir);
    }
  }
}

function runGenerator(command, commandArgs, baseUrl) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, {
      cwd: repoRoot,
      env: {
        ...process.env,
        TEXT_API_KEY: "golden-test-key",
        TEXT_BASE_URL: baseUrl,
        TEXT_MODEL: "golden-r4-model",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

async function hashGeneratedArtifacts(generatedDir, expectRepair) {
  const files = [
    "authoring-blockers.json",
    "bundle.initial.json",
    "bundle.json",
    "dream-script-validation.initial.json",
    "dream-script-validation.json",
    "dream-script.json",
    "extension-syntax-check.json",
    "extension-validation.initial.json",
    "extension-validation.json",
    "extension.js",
    "prompt.txt",
    "spec.js",
    "spec.json",
    "validation.initial.json",
    "validation.json",
  ];

  if (expectRepair) {
    files.push(
      "bundle.repair.json",
      "dream-script-validation.repair.json",
      "extension-validation.repair.json",
      "repair-prompt.txt",
      "validation.repair.json",
    );
  }

  const hashes = {};
  for (const file of files.sort()) {
    const fullPath = path.join(generatedDir, file);
    if (!existsSync(fullPath)) {
      throw new Error(`Missing golden artifact: ${file}`);
    }
    hashes[file] = hashText(await fs.readFile(fullPath, "utf8"));
  }
  return hashes;
}

function buildBundleText(extensionSource) {
  return JSON.stringify(
    {
      dreamScript: buildGoldenDreamScript(),
      extensionSource,
    },
    null,
    2,
  );
}

function buildGoldenDreamScript() {
  return {
    id: "golden-r4-core",
    title: "Golden R4 Core Equivalence",
    initialMessage: "A small archive room waits for the brass door to answer.",
    player: {
      entityId: "player",
      start: { x: 120, y: 380 },
      speed: 230,
      jumpVelocity: 650,
    },
    spaces: [
      {
        id: "archive-room",
        playerStart: { x: 120, y: 380 },
        backdrop: {
          visual: {
            sky: "#101827",
            ground: "#2d2438",
            horizon: 0.72,
            horizonColor: "#8b6f47",
          },
        },
        ground: {
          y: 448,
          height: 92,
          visual: {
            color: "#2d2438",
            highlight: "#9a7359",
            reflection: "#f8d78a",
          },
        },
        entities: [
          {
            id: "archive-wall",
            rect: { x: 0, y: 96, width: 1280, height: 352 },
            visual: {
              type: "roomInterior",
              wall: "#1f2937",
              floor: "#35241e",
              panel: "#42536b",
              floorRatio: 0.18,
              panels: 6,
            },
            layer: "far",
          },
          {
            id: "memory-dust",
            rect: { x: 260, y: 150, width: 460, height: 210 },
            visual: {
              type: "particleField",
              alpha: 0.12,
              count: 18,
              driftY: -0.4,
              driftX: 0.1,
              speed: 18,
              size: 3,
              colors: ["#fef3c7", "#d8b4fe"],
            },
            layer: "effect",
          },
          {
            id: "brass-door",
            rect: { x: 420, y: 318, width: 150, height: 112 },
            visual: {
              type: "framedOpening",
              frame: "#695a46",
              trim: "#d6b56f",
              inner: "#111827",
              glow: "#f8d78a",
              glowAlpha: 0.08,
              openAmount: 0,
              panel: "#172033",
              crossbars: 1,
            },
            layer: "world",
          },
        ],
      },
    ],
    beats: [
      {
        id: "openBrassDoor",
        spaceId: "archive-room",
        triggerId: "brass-door",
        duration: 1.4,
        startMessage: "The brass frame warms under your hand.",
        doneMessage: "The door opens just enough for amber light to spill out.",
        changes: [
          { type: "visual", entityId: "brass-door", to: { openAmount: 0.82, glowAlpha: 0.42 }, duration: 1.0 },
          { type: "visual", entityId: "memory-dust", to: { alpha: 0.28, count: 34, speed: 32 }, delay: 0.15, duration: 1.1 },
        ],
      },
    ],
  };
}

function validExtensionSource() {
  return `export const dreamCanvasExtension = {
  id: "golden-r4-core-extension",
  drawEntity({ ctx, rect, visual, helpers }) {
    const visualType = visual && visual.type;
    if (
      visualType === "roomInterior" ||
      visualType === "staffLines" ||
      visualType === "piano" ||
      visualType === "particleField" ||
      visualType === "whiteKey" ||
      visualType === "framedOpening" ||
      visualType === "lightBeam" ||
      visualType === "buildingRow" ||
      visualType === "circle" ||
      visualType === "hangingBell"
    ) {
      helpers.fillRect(ctx, rect, "#1f2937", visual && visual.alpha !== undefined ? visual.alpha : 1);
      helpers.strokeRect(ctx, rect, "#f8d78a", 1);
      return true;
    }
    return false;
  }
};
export default dreamCanvasExtension;
`;
}

function invalidExtensionSource() {
  return `export const dreamCanvasExtension = {};
export default dreamCanvasExtension;
`;
}

async function startMockResponsesServer(responses) {
  const queue = [...responses];
  const requests = [];
  const server = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) {
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString("utf8");
    requests.push({
      bodyHash: hashText(body),
      method: request.method,
      url: request.url,
    });

    if (request.method !== "POST" || request.url !== "/responses") {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("not found");
      return;
    }

    const text = queue.shift();
    if (!text) {
      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end("no queued golden response");
      return;
    }

    response.writeHead(200, { "content-type": "text/event-stream; charset=utf-8" });
    response.write(`data: ${JSON.stringify({ type: "response.output_text.delta", delta: text.slice(0, Math.ceil(text.length / 2)) })}\n\n`);
    response.write(`data: ${JSON.stringify({ type: "response.output_text.delta", delta: text.slice(Math.ceil(text.length / 2)) })}\n\n`);
    response.write(`data: ${JSON.stringify({ type: "response.completed", response: { status: "completed", output_text: text } })}\n\n`);
    response.write("data: [DONE]\n\n");
    response.end();
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    requests,
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
  };
}

function normalizeStdout(stdout) {
  return String(stdout || "")
    .replace(/^◇ injected env \(\d+\) from .env \/\/ tip: .+\r?\n/gu, "◇ injected env (<count>) from .env // tip: <dotenv-tip>\n")
    .replace(/generated in \d+ms/gu, "generated in <duration>ms")
    .replace(/output: experiments[\\/]+pixel-dream-runtime-r4[\\/]+generated[\\/]+golden-r4-core-(?:direct|repair)/gu, "output: <generated-dir>")
    .trim();
}

async function cleanPath(targetPath) {
  await fs.rm(targetPath, { force: true, recursive: true });
}

function hashText(value) {
  return `sha256:${createHash("sha256").update(String(value || ""), "utf8").digest("hex")}`;
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const item = rawArgs[index];
    if (!item.startsWith("--")) {
      continue;
    }
    const key = item.slice(2);
    if (key === "help" || key === "keep-artifacts") {
      parsed[key] = true;
      continue;
    }
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}

function printUsage() {
  console.log("Usage:");
  console.log("  node experiments/pixel-dream-runtime-r4/tests/r4-bundle-golden.mjs --write-baseline .tmp/r4-bundle-golden/baseline.json");
  console.log("  node experiments/pixel-dream-runtime-r4/tests/r4-bundle-golden.mjs --compare .tmp/r4-bundle-golden/baseline.json");
  console.log("");
  console.log("Uses a local fake Responses API server. No real LLM, Supabase, or Cloudflare calls.");
}
