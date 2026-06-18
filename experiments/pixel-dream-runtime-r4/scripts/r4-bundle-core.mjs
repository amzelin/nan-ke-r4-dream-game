import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runR4BundleEngine } from "./r4-bundle-engine.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(labRoot, "..", "..");

let outputDir;
let rawDir;

export async function runR4BundleGeneration({
  config,
  dream,
  maxTokens,
  model,
  repairMode,
  slug,
  timeoutMs,
}) {
  outputDir = path.join(labRoot, "generated", slug);
  rawDir = path.join(repoRoot, ".tmp", "r4-bundle-generation", slug);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(rawDir, { recursive: true });

  const result = await runR4BundleEngine({
    config,
    dream,
    hooks: {
      formatGenerationFailure: (response) => "R4 bundle generation failed: HTTP " + response.status + "; raw=" + path.relative(repoRoot, path.join(rawDir, "response.raw.txt")),
      formatRepairFailure: (response) => "R4 bundle repair failed: HTTP " + response.status,
      onAttemptEvaluation: writeAttemptArtifacts,
      onParseError: writeParseError,
      onPrompt: ({ prompt, dream: promptDream }) => {
        fs.writeFileSync(path.join(outputDir, "prompt.txt"), prompt, "utf8");
        fs.writeFileSync(path.join(outputDir, "dream.txt"), promptDream, "utf8");
      },
      onRawResponse: writeRawResponse,
      onRepairPrompt: (repairPrompt) => {
        fs.writeFileSync(path.join(outputDir, "repair-prompt.txt"), repairPrompt, "utf8");
      },
      onResponseMeta: writeResponseMeta,
      onResponseText: writeResponseText,
    },
    maxTokens,
    model,
    repairMode,
    slug,
    timeoutMs,
  });

  const { authoringBlockers, evaluation, repaired, started } = result;
  writeArtifacts(evaluation);
  fs.writeFileSync(path.join(outputDir, "authoring-blockers.json"), JSON.stringify(authoringBlockers, null, 2), "utf8");
  writeReadme({
    authoringBlockers,
    config,
    dream,
    evaluation,
    model,
    repaired,
    repairMode,
    slug,
    started,
  });

  console.log("R4 bundle generated in " + (Date.now() - started) + "ms via " + config.apiMode);
  console.log("output: " + path.relative(repoRoot, outputDir));
  console.log("repair: " + (repaired ? "used" : "not used") + " (" + repairMode + ")");
  reportValidation("Dream Script", evaluation.scriptValidation);
  if (evaluation.specValidation) {
    reportValidation("R4 spec", evaluation.specValidation);
  }
  reportValidation("extension source", evaluation.extensionValidation);
  if (evaluation.syntaxCheck?.status !== 0) {
    console.log("extension syntax check failed:");
      console.log(evaluation.syntaxCheck.stderr || evaluation.syntaxCheck.stdout);
  }
  if (authoringBlockers.length > 0) {
    console.log("authoring blockers:");
    for (const blocker of authoringBlockers) {
      console.log("- " + blocker);
    }
  }

  return {
    authoringBlockers,
    evaluation,
    outputDir,
    rawDir,
    repaired,
    shouldExitWithError: evaluation.scriptValidation.errors.length > 0 ||
      evaluation.specValidation?.errors.length > 0 ||
      evaluation.extensionValidation.errors.length > 0 ||
      evaluation.syntaxCheck?.status !== 0 ||
      authoringBlockers.length > 0,
  };
}

function writeRawResponse(label, rawText) {
  const fileName = label === "initial" ? "response.raw.txt" : "response." + label + ".raw.txt";
  fs.writeFileSync(path.join(rawDir, fileName), rawText, "utf8");
}

function writeResponseText(label, text) {
  fs.writeFileSync(path.join(outputDir, "response." + label + ".txt"), text, "utf8");
}

function byteLength(value) {
  return Buffer.byteLength(String(value || ""), "utf8");
}

function writeResponseMeta(label, {
  config,
  extractionError = null,
  maxTokens,
  model,
  outputText,
  prompt,
  response,
  startedAt,
  timeoutMs,
}) {
  const finishedAt = Date.now();
  const endpoint = config.apiMode === "responses"
    ? `${config.baseUrl}/responses`
    : `${config.baseUrl}/chat/completions`;
  const meta = {
    label,
    provider: config.provider,
    apiMode: config.apiMode,
    endpoint,
    model,
    ok: Boolean(response.ok),
    httpStatus: response.status ?? null,
    stream: config.apiMode === "responses",
    interrupted: Boolean(response.interrupted),
    startedAt: new Date(startedAt).toISOString(),
    finishedAt: new Date(finishedAt).toISOString(),
    durationMs: finishedAt - startedAt,
    timeoutMs,
    maxOutputTokens: maxTokens,
    promptBytes: byteLength(prompt),
    rawTextBytes: byteLength(response.rawText),
    outputTextBytes: byteLength(outputText),
    extractionError,
    diagnostics: response.diagnostics || null,
  };
  fs.writeFileSync(path.join(outputDir, `response.${label}.meta.json`), JSON.stringify(meta, null, 2), "utf8");
}


function writeParseError(label, error, text) {
  const source = String(text || "");
  const payload = {
    label,
    name: error?.name || "Error",
    message: error?.message || String(error),
    textBytes: byteLength(source),
    textChars: source.length,
    dreamScriptIndex: source.indexOf('"dreamScript"'),
    extensionSourceIndex: source.indexOf('"extensionSource"'),
    endsWithJsonBrace: /\}\s*$/u.test(source),
    tail: source.slice(Math.max(0, source.length - 1200)),
  };
  fs.writeFileSync(path.join(outputDir, `parse-error.${label}.json`), JSON.stringify(payload, null, 2), "utf8");
}


function writeAttemptArtifacts(label, evaluation) {
  fs.writeFileSync(path.join(outputDir, `bundle.${label}.json`), JSON.stringify(evaluation.bundle, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, `dream-script-validation.${label}.json`),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, `extension-validation.${label}.json`),
    JSON.stringify(evaluation.extensionValidation, null, 2),
    "utf8",
  );
  if (evaluation.specValidation) {
    fs.writeFileSync(
      path.join(outputDir, `validation.${label}.json`),
      JSON.stringify(evaluation.specValidation, null, 2),
      "utf8",
    );
  }
}


function writeArtifacts(evaluation) {
  fs.writeFileSync(path.join(outputDir, "bundle.json"), JSON.stringify(evaluation.bundle, null, 2), "utf8");
  fs.writeFileSync(path.join(outputDir, "dream-script.json"), JSON.stringify(evaluation.dreamScript, null, 2), "utf8");
  fs.writeFileSync(
    path.join(outputDir, "dream-script-validation.json"),
    JSON.stringify(evaluation.scriptValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(
    path.join(outputDir, "extension-validation.json"),
    JSON.stringify(evaluation.extensionValidation, null, 2),
    "utf8",
  );
  fs.writeFileSync(path.join(outputDir, "extension.js"), evaluation.extensionSource.trimEnd() + "\n", "utf8");

  if (evaluation.spec && evaluation.specValidation) {
    fs.writeFileSync(path.join(outputDir, "spec.json"), JSON.stringify(evaluation.spec, null, 2), "utf8");
    fs.writeFileSync(path.join(outputDir, "validation.json"), JSON.stringify(evaluation.specValidation, null, 2), "utf8");
    fs.writeFileSync(
      path.join(outputDir, "spec.js"),
      `export const generatedR4Spec = ${JSON.stringify(evaluation.spec, null, 2)};\nexport default generatedR4Spec;\n`,
      "utf8",
    );
  }

  evaluation.syntaxCheck = spawnSync(process.execPath, ["--check", path.join(outputDir, "extension.js")], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  fs.writeFileSync(
    path.join(outputDir, "extension-syntax-check.json"),
    JSON.stringify(
      {
        status: evaluation.syntaxCheck.status,
        stdout: evaluation.syntaxCheck.stdout,
        stderr: evaluation.syntaxCheck.stderr,
      },
      null,
      2,
    ),
    "utf8",
  );
}


function writeReadme({ authoringBlockers, config, dream, evaluation, model, repaired, repairMode, slug, started }) {
  fs.writeFileSync(
    path.join(outputDir, "README.md"),
    [
      `# ${slug}`,
      "",
      `Generated: ${new Date().toISOString()}`,
      `Model: ${model}`,
      `Provider: ${config.provider}`,
      `Transport: ${config.apiMode}`,
      `DurationMs: ${Date.now() - started}`,
      `RepairMode: ${repairMode}`,
      `RepairUsed: ${repaired}`,
      `Dream Script errors: ${evaluation.scriptValidation.errors.length}`,
      `Dream Script warnings: ${evaluation.scriptValidation.warnings.length}`,
      evaluation.specValidation ? `R4 spec errors: ${evaluation.specValidation.errors.length}` : "R4 spec errors: not compiled",
      evaluation.specValidation ? `R4 spec warnings: ${evaluation.specValidation.warnings.length}` : "R4 spec warnings: not compiled",
      `Extension errors: ${evaluation.extensionValidation.errors.length}`,
      `Extension warnings: ${evaluation.extensionValidation.warnings.length}`,
      `Extension syntax status: ${evaluation.syntaxCheck?.status ?? "not checked"}`,
      `Authoring blockers: ${authoringBlockers.length}`,
      "",
      "## Authoring Blockers",
      "",
      ...(authoringBlockers.length > 0 ? authoringBlockers.map((blocker) => `- ${blocker}`) : ["None"]),
      "",
      "## Dream",
      "",
      dream,
      "",
    ].join("\n"),
    "utf8",
  );
}


function reportValidation(label, validation) {
  if (!validation) {
    return;
  }
  if (validation.errors.length > 0) {
    console.log(`${label} validation errors:`);
    for (const error of validation.errors) {
      console.log(`- ${error}`);
    }
  }
  if (validation.warnings.length > 0) {
    console.log(`${label} validation warnings:`);
    for (const warning of validation.warnings) {
      console.log(`- ${warning}`);
    }
  }
}


export function normalizeProvider(value) {
  const providerValue = String(value || "auto").trim().toLowerCase();
  if (["auto", "default", "text", "gpt", "openai", "rightcodes", "right.codes", "right-codes"].includes(providerValue)) {
    return "auto";
  }
  if (providerValue === "deepseek") {
    return "deepseek";
  }
  throw new Error("--provider must be auto or deepseek");
}


export function getDefaultModel(provider) {
  if (provider === "deepseek") {
    return process.env.DEEPSEEK_MODEL || "deepseek-v4-pro";
  }
  return process.env.DREAM_GAME_R4_MODEL || process.env.TEXT_MODEL || "gpt-5.4-medium";
}


export function readTextApiConfig(apiModeArg, provider) {
  if (provider === "deepseek") {
    const baseUrl = process.env.DEEPSEEK_BASE_URL?.trim() || "https://api.deepseek.com";
    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      throw new Error("Missing DEEPSEEK_API_KEY in environment.");
    }
    const requested = String(apiModeArg || process.env.DEEPSEEK_API_MODE || "chat").trim().toLowerCase();
    if (!["auto", "chat", "responses"].includes(requested)) {
      throw new Error("--api-mode must be auto, responses, or chat");
    }
    if (requested === "responses") {
      throw new Error("DeepSeek provider only supports chat mode in this generator; use --api-mode chat or auto.");
    }
    return {
      apiKey,
      apiMode: "chat",
      baseUrl: baseUrl.replace(/\/+$/u, ""),
      deepseekReasoningEffort: process.env.DEEPSEEK_REASONING_EFFORT || "",
      deepseekThinking: process.env.DEEPSEEK_THINKING || "disabled",
      provider: "deepseek",
    };
  }

  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new Error("Missing TEXT_BASE_URL/TEXT_API_KEY or OPENAI_BASE_URL/OPENAI_API_KEY in environment.");
  }
  const normalizedBaseUrl = baseUrl.replace(/\/+$/u, "");
  const requested = String(apiModeArg || process.env.DREAM_GAME_R4_API_MODE || process.env.TEXT_API_MODE || "auto")
    .trim()
    .toLowerCase();
  if (!["auto", "responses", "chat"].includes(requested)) {
    throw new Error("--api-mode must be auto, responses, or chat");
  }
  const apiMode = requested === "auto" ? (/(^|\/)codex\/v1$/i.test(normalizedBaseUrl) ? "responses" : "chat") : requested;
  return { apiKey, apiMode, baseUrl: normalizedBaseUrl, provider: "text" };
}

