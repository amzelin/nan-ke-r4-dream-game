import { spawn, spawnSync } from "node:child_process";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const generatedRoot = join(repoRoot, "experiments", "pixel-dream-runtime-r4", "generated");
const defaultOutRoot = join(repoRoot, ".tmp", "nanke-lab-captures");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const args = parseArgs(process.argv.slice(2));
const port = Number(args.port || 4191);
const outDir = resolve(args.out || join(defaultOutRoot, timestamp()));
const maxCount = Number(args.recent || args.limit || 12);
const mode = args.active ? "active" : args.slugs ? "slugs" : "recent";
const delayMs = Number(args.delay || 4500);
const hintDelay = args.hintDelay ?? "0";

const slugs = await resolveSlugs(mode, maxCount);
if (slugs.length === 0) {
  throw new Error("No generated dream slugs found to capture.");
}

await mkdir(outDir, { recursive: true });

const server = await ensureServer(port);
try {
  const records = [];
  for (let index = 0; index < slugs.length; index += 1) {
    const slug = slugs[index];
    const fileName = `${String(index + 1).padStart(2, "0")}-${slug}.png`;
    const screenshotPath = join(outDir, fileName);
    const url = buildLabUrl(port, slug, hintDelay);
    const result = captureWithChrome(url, screenshotPath, delayMs);
    records.push({
      index: index + 1,
      slug,
      url,
      screenshot: screenshotPath,
      ok: result.status === 0,
      stderr: result.stderr,
    });
  }
  await writeFile(join(outDir, "results.json"), JSON.stringify(records, null, 2), "utf8");
  await writeFile(join(outDir, "index.html"), renderReport(records), "utf8");
  console.log(`Captured ${records.length} Lab dream screenshots.`);
  console.log(`Report: ${join(outDir, "index.html")}`);
} finally {
  if (server.started) {
    server.process.kill();
  }
}

function parseArgs(argv) {
  const parsed = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      continue;
    }
    const key = arg.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      parsed[key] = true;
      continue;
    }
    parsed[key] = next;
    index += 1;
  }
  return parsed;
}

async function resolveSlugs(modeName, count) {
  if (modeName === "slugs") {
    return String(args.slugs)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (modeName === "active") {
    const raw = await readFile(join(generatedRoot, "active-drafts.json"), "utf8");
    const groups = JSON.parse(raw);
    return groups.flatMap((group) => (group.items || []).map((item) => item.key)).filter(Boolean);
  }
  const entries = await readdir(generatedRoot, { withFileTypes: true });
  const dirs = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const dir = join(generatedRoot, entry.name);
    if (!(await hasGeneratedSpec(dir))) {
      continue;
    }
    const info = await stat(dir);
    dirs.push({ slug: entry.name, mtimeMs: info.mtimeMs });
  }
  return dirs
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, Math.max(1, count))
    .map((item) => item.slug);
}

async function hasGeneratedSpec(dir) {
  try {
    await stat(join(dir, "spec.js"));
    return true;
  } catch {
    try {
      await stat(join(dir, "spec.json"));
      return true;
    } catch {
      return false;
    }
  }
}

async function ensureServer(targetPort) {
  if (await isHttpOk(targetPort)) {
    return { started: false, process: null };
  }
  if (!(await isPortFree(targetPort))) {
    throw new Error(`Port ${targetPort} is in use but does not serve the Lab page.`);
  }
  const child = spawn("python", ["-m", "http.server", String(targetPort), "--bind", "127.0.0.1"], {
    cwd: repoRoot,
    stdio: "ignore",
    windowsHide: true,
  });
  for (let attempt = 0; attempt < 25; attempt += 1) {
    await sleep(200);
    if (await isHttpOk(targetPort)) {
      return { started: true, process: child };
    }
  }
  child.kill();
  throw new Error(`Failed to start local static server on ${targetPort}.`);
}

async function isHttpOk(targetPort) {
  try {
    const response = await fetch(`http://127.0.0.1:${targetPort}/experiments/nanke-lab/play-lab.html`);
    return response.ok;
  } catch {
    return false;
  }
}

function isPortFree(targetPort) {
  return new Promise((resolvePort) => {
    const server = createServer();
    server.once("error", () => resolvePort(false));
    server.once("listening", () => {
      server.close(() => resolvePort(true));
    });
    server.listen(targetPort, "127.0.0.1");
  });
}

function buildLabUrl(targetPort, slug, hintDelayValue) {
  const params = new URLSearchParams({
    sample: slug,
    hintDelay: String(hintDelayValue),
  });
  return `http://127.0.0.1:${targetPort}/experiments/nanke-lab/play-lab.html?${params.toString()}`;
}

function captureWithChrome(url, screenshotPath, virtualTimeBudgetMs) {
  const result = spawnSync(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=1440,980",
      `--virtual-time-budget=${Math.max(1200, virtualTimeBudgetMs)}`,
      `--screenshot=${screenshotPath}`,
      url,
    ],
    { encoding: "utf8" },
  );
  return {
    status: result.status,
    stderr: result.stderr || "",
  };
}

function renderReport(records) {
  const cards = records
    .map((record) => {
      const image = basename(record.screenshot);
      const status = record.ok ? "ok" : "failed";
      return `<article class="card ${status}">
        <h2>${record.index}. ${escapeHtml(record.slug)}</h2>
        <a href="${escapeHtml(record.url)}">Open Lab</a>
        <img src="./${escapeHtml(image)}" alt="${escapeHtml(record.slug)} screenshot" />
        ${record.ok ? "" : `<pre>${escapeHtml(record.stderr)}</pre>`}
      </article>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Nan Ke Lab Capture Report</title>
    <style>
      body { margin: 0; background: #070a12; color: #edf7ff; font: 14px/1.5 system-ui, sans-serif; }
      header { padding: 24px; border-bottom: 1px solid #263141; }
      h1 { margin: 0 0 8px; font-size: 28px; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 18px; padding: 24px; }
      .card { background: #101620; border: 1px solid #263141; padding: 12px; }
      .card h2 { margin: 0 0 6px; font-size: 16px; }
      .card a { color: #8ee8ff; }
      .card img { display: block; width: 100%; margin-top: 10px; border: 1px solid #263141; }
      .failed { border-color: #f87171; }
      pre { white-space: pre-wrap; color: #fecaca; }
    </style>
  </head>
  <body>
    <header>
      <h1>Nan Ke Lab Capture Report</h1>
      <p>Lab-only screenshots through <code>experiments/nanke-lab/play-lab.html</code>.</p>
    </header>
    <main class="grid">${cards}</main>
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function timestamp() {
  const now = new Date();
  return now.toISOString().replace(/[:.]/g, "-");
}
