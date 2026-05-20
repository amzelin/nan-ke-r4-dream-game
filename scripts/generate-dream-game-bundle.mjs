#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { buildDreamGamePromptPackBlock } from "./dream-game-prompt-pack.mjs";

dotenv.config();

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const draftsRoot = path.join(repoRoot, "docs", "generated", "dream-game-drafts");
const tmpRoot = path.join(repoRoot, ".tmp", "dream-game-generation");

const exactGameSpecImport = 'import type { PixelDreamV2GameSpec, PixelDreamV2Palette } from "../../pixel-dream-v2-spec";';
const exactExtensionImports = [
  'import type { ReactNode } from "react";',
  'import { Text, View } from "react-native";',
  'import type { DreamEffectRenderContext, DreamObjectRenderContext, DreamRendererExtension } from "../../dream-renderer-extension";',
];

const forbiddenSourcePatterns = [
  { pattern: /pixel-dream-renderer-v2/i, message: "must not import or edit PixelDreamRendererV2" },
  { pattern: /apps\/api|apps\\api/i, message: "must not touch API/video pipeline files" },
  { pattern: /app\/pixel-dream|app\\pixel-dream/i, message: "must not edit the pixel-dream page shell" },
  { pattern: /child_process|execSync|spawnSync/i, message: "dream-specific source must not execute commands" },
  { pattern: /\bfs\b|node:fs/i, message: "dream-specific source must not access the filesystem" },
];

const forbiddenGameSpecFields = [
  "slug",
  "intro",
  "winText",
  "loseText",
  "initialStateFlags",
  "visibleWhenFlags",
  "requiresStateFlags",
  "setStateFlags",
  "givesCollectibleId",
  "consumesCollectibleId",
  "props",
  "actors",
  "targetLevelId",
  "artSprite",
  "spans",
  "silhouettes",
  "skyGradient",
];

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printUsage();
    return;
  }

  const slug = requireSlug(args.slug);
  const label = requireValue(args.label, "--label");
  const dreamText = readDreamText(args);
  const status = args.status ?? "candidate";
  if (status !== "candidate" && status !== "accepted") {
    throw new Error("--status must be candidate or accepted");
  }

  const draftDir = path.join(draftsRoot, slug);
  if (fs.existsSync(draftDir) && !args.force) {
    throw new Error(`Draft already exists: ${path.relative(repoRoot, draftDir)}. Use --force to overwrite.`);
  }

  const config = readTextApiConfig();
  const generationDir = path.join(tmpRoot, slug);
  fs.mkdirSync(generationDir, { recursive: true });

  const directorModel = args.directorModel ?? process.env.DREAM_GAME_DIRECTOR_MODEL ?? "gpt-5.5";
  const codeModel = args.codeModel ?? process.env.DREAM_GAME_CODE_MODEL ?? "gpt-5.3-codex";
  const timeoutMs = readPositiveInt(args.timeoutMs ?? process.env.DREAM_GAME_TIMEOUT_MS, 180000);
  const stream = args.stream === true || readBoolean(process.env.DREAM_GAME_STREAM);
  const qualityMode = normalizeQualityMode(args.quality ?? process.env.DREAM_GAME_RENDER_QUALITY);
  if (stream) {
    console.log("dream-game: streaming enabled for LLM stages");
  }
  if (qualityMode === "full") {
    console.log("dream-game: experimental full-quality render budget enabled");
  }

  const directorPath = path.join(generationDir, "director.json");
  let director;
  if (args.resume && fs.existsSync(directorPath)) {
    console.log("dream-game: reusing director.json");
    director = readJson(directorPath);
  } else {
    console.log(`dream-game: director ${directorModel}`);
    director = callJsonStage({
      config,
      maxTokens: readPositiveInt(process.env.DREAM_GAME_DIRECTOR_MAX_TOKENS, 2100),
      model: directorModel,
      prompt: buildDirectorPrompt({ dreamText, label, qualityMode, slug }),
      stage: "director",
      stream,
      timeoutMs,
      workDir: generationDir,
    });
    writeJson(directorPath, director);
  }
  const directorReport = validateDirectorPlan(director);
  writeJson(path.join(generationDir, "director-validation.json"), directorReport);
  if (!directorReport.ok) {
    throw new Error(`Director plan failed validation:\n- ${directorReport.fatal.join("\n- ")}`);
  }
  if (directorReport.warnings.length > 0) {
    console.log(`dream-game: director warnings ${directorReport.warnings.length}`);
  }

  const gameSpecPath = path.join(generationDir, "game-spec.ts");
  let gameSpecSource;
  if (args.resume && fs.existsSync(gameSpecPath)) {
    console.log("dream-game: reusing game-spec.ts");
    gameSpecSource = fs.readFileSync(gameSpecPath, "utf8");
  } else {
    console.log(`dream-game: game spec ${codeModel}`);
    gameSpecSource = callJsonStage({
      config,
      maxTokens: readPositiveInt(process.env.DREAM_GAME_GAMESPEC_MAX_TOKENS, 7600),
      model: codeModel,
      prompt: buildGameSpecPrompt({ director, label, qualityMode, slug }),
      stage: "game-spec",
      stream,
      timeoutMs,
      workDir: generationDir,
    }).gameSpecSource;
  }
  assertSourceString(gameSpecSource, "gameSpecSource");
  gameSpecSource = applyMechanicalGameSpecFixes(gameSpecSource);

  const gameSpecReport = validateGameSpecSource(gameSpecSource, { director });
  if (!gameSpecReport.ok || gameSpecReport.warnings.length > 0) {
    writeJson(path.join(generationDir, "game-spec-validation.json"), gameSpecReport);
  }
  if (!gameSpecReport.ok) {
    throw new Error(`Generated gameSpecSource failed validation:\n- ${gameSpecReport.fatal.join("\n- ")}`);
  }
  if (gameSpecReport.warnings.length > 0) {
    console.log(`dream-game: game spec warnings ${gameSpecReport.warnings.length}`);
  }

  const spriteIds = extractQuotedValues(gameSpecSource, /\bsprite\s*:\s*"([^"]+)"/g);
  const effectTypes = extractQuotedValues(gameSpecSource, /\btype\s*:\s*"([^"]+)"/g);
  const producedStateFlags = extractQuotedValues(gameSpecSource, /\binteraction\s*:\s*\{[\s\S]{0,520}?\btriggerFlag\s*:\s*"([^"]+)"/g);
  fs.writeFileSync(gameSpecPath, gameSpecSource, "utf8");

  const extensionPath = path.join(generationDir, "dream-renderer-extension.tsx");
  let extensionSource;
  if (args.resume && fs.existsSync(extensionPath)) {
    console.log("dream-game: reusing dream-renderer-extension.tsx");
    extensionSource = fs.readFileSync(extensionPath, "utf8");
  } else {
    console.log(`dream-game: extension ${codeModel}`);
    extensionSource = callJsonStage({
      config,
      maxTokens: readPositiveInt(process.env.DREAM_GAME_EXTENSION_MAX_TOKENS, 9200),
      model: codeModel,
      prompt: buildExtensionPrompt({ director, effectTypes, label, producedStateFlags, qualityMode, slug, spriteIds }),
      stage: "extension",
      stream,
      timeoutMs,
      workDir: generationDir,
    }).extensionSource;
  }
  assertSourceString(extensionSource, "extensionSource");
  extensionSource = applyMechanicalExtensionFixes(extensionSource);

  const extensionReport = validateExtensionSource(extensionSource, {
    director,
    effectTypes,
    gameId: `${slug}-v2`,
    producedStateFlags,
    spriteIds,
    usesWalkableZones: /\bwalkableZones\s*:/.test(gameSpecSource),
  });
  if (!extensionReport.ok || extensionReport.warnings.length > 0) {
    writeJson(path.join(generationDir, "extension-validation.json"), extensionReport);
  }
  if (!extensionReport.ok) {
    throw new Error(`Generated extensionSource failed validation:\n- ${extensionReport.fatal.join("\n- ")}`);
  }
  if (extensionReport.warnings.length > 0) {
    console.log(`dream-game: extension warnings ${extensionReport.warnings.length}`);
  }
  fs.writeFileSync(extensionPath, extensionSource, "utf8");

  const bundle = createBundle({
    director,
    dreamText,
    label,
    slug,
    status,
  });

  const sourceDir = path.join(draftDir, "source");
  fs.mkdirSync(sourceDir, { recursive: true });
  fs.copyFileSync(path.join(generationDir, "game-spec.ts"), path.join(sourceDir, "game-spec.ts"));
  fs.copyFileSync(path.join(generationDir, "dream-renderer-extension.tsx"), path.join(sourceDir, "dream-renderer-extension.tsx"));
  writeJson(path.join(draftDir, "input-bundle.json"), bundle);

  if (!args.noAssemble) {
    runCommand("node", ["scripts/assemble-dream-game-bundle.mjs", path.relative(repoRoot, path.join(draftDir, "input-bundle.json"))]);
  }

  if (!args.noBuild) {
    runCommand("npm", ["exec", "--yes", "pnpm@10.33.2", "--", "--filter", "@dream/mobile", "build"]);
  }

  console.log("");
  console.log(`dream-game: ok ${slug}`);
  console.log(`draft: ${path.relative(repoRoot, draftDir)}`);
  console.log(`preview: /pixel-dream?dream=${slug}`);
}

function printUsage() {
  console.log("Usage:");
  console.log("  node scripts/generate-dream-game-bundle.mjs --slug my-dream --label \"中文名\" --dream \"梦境文本\"");
  console.log("  node scripts/generate-dream-game-bundle.mjs --slug my-dream --label \"中文名\" --dream-file path/to/dream.txt");
  console.log("");
  console.log("Options:");
  console.log("  --force              overwrite an existing draft");
  console.log("  --resume             reuse .tmp generated director/gameSpec/extension files when present");
  console.log("  --no-build           skip mobile TypeScript build");
  console.log("  --no-assemble        only write draft input/source files");
  console.log("  --stream             use streamed chat completions for LLM stages");
  console.log("  --quality MODE       stable or full; default: stable");
  console.log("  --director-model M   default: DREAM_GAME_DIRECTOR_MODEL or gpt-5.5");
  console.log("  --code-model M       default: DREAM_GAME_CODE_MODEL or gpt-5.3-codex");
  console.log("  --timeout-ms N       default: DREAM_GAME_TIMEOUT_MS or 180000");
}

function parseArgs(rawArgs) {
  const result = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "-h" || arg === "--help") {
      result.help = true;
      continue;
    }
    if (arg === "--force") {
      result.force = true;
      continue;
    }
    if (arg === "--resume") {
      result.resume = true;
      continue;
    }
    if (arg === "--no-build") {
      result.noBuild = true;
      continue;
    }
    if (arg === "--no-assemble") {
      result.noAssemble = true;
      continue;
    }
    if (arg === "--stream") {
      result.stream = true;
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

function readTextApiConfig() {
  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const fallbackModel = process.env.TEXT_MODEL?.trim() || "gpt-5.4-medium";
  if (!baseUrl || !apiKey) {
    throw new Error("Missing TEXT_BASE_URL/TEXT_API_KEY or OPENAI_BASE_URL/OPENAI_API_KEY in environment.");
  }
  return { apiKey, baseUrl: baseUrl.replace(/\/+$/u, ""), fallbackModel };
}

function callJsonStage({ config, maxTokens, model, prompt, stage, stream, timeoutMs, workDir }) {
  const started = Date.now();
  const body = {
    model: model || config.fallbackModel,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.12,
    max_tokens: maxTokens,
  };

  const response = (stream ? runFetchStreamSync : runFetchSync)({
    body,
    headers: {
      authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
    },
    timeoutMs,
    url: `${config.baseUrl}/chat/completions`,
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const rawPath = path.join(workDir, `${stage}-${stamp}.raw.txt`);
  fs.writeFileSync(rawPath, response.rawText, "utf8");

  if (!response.ok) {
    throw new Error(`${stage} request failed: HTTP ${response.status}, ${Date.now() - started}ms, raw=${path.relative(repoRoot, rawPath)}`);
  }

  let text = response.content;
  if (typeof text !== "string") {
    let parsed;
    try {
      parsed = JSON.parse(response.rawText);
    } catch (error) {
      throw new Error(`${stage} response was not JSON: ${error.message}`);
    }

    const content = parsed.choices?.[0]?.message?.content;
    text = Array.isArray(content)
      ? content.map((block) => (typeof block === "string" ? block : block?.text ?? "")).join("\n")
      : String(content ?? "");
  }
  const jsonText = extractJsonObjectText(text);
  const jsonPath = path.join(workDir, `${stage}.json`);
  fs.writeFileSync(jsonPath, jsonText + "\n", "utf8");

  try {
    const result = JSON.parse(jsonText);
    console.log(`dream-game: ${stage} done in ${Date.now() - started}ms`);
    return result;
  } catch (error) {
    throw new Error(`${stage} content was not parseable JSON: ${error.message}; saved ${path.relative(repoRoot, jsonPath)}`);
  }
}

function runFetchSync({ body, headers, timeoutMs, url }) {
  const runner = `
const fs = require("node:fs");
const request = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const url = request.url;
const timeoutMs = Number(request.timeoutMs);
const headers = request.headers;
const body = request.body;
const started = Date.now();
fetch(url, {
  method: "POST",
  headers,
  body: JSON.stringify(body),
  signal: AbortSignal.timeout(timeoutMs)
}).then(async (response) => {
  const rawText = await response.text();
  process.stdout.write(JSON.stringify({ ok: response.ok, status: response.status, rawText, ms: Date.now() - started }));
}).catch((error) => {
  process.stdout.write(JSON.stringify({ ok: false, status: 0, rawText: String(error && error.stack ? error.stack : error), ms: Date.now() - started }));
});
`;
  return runFetchHelperFromFile({ body, headers, maxBuffer: 20 * 1024 * 1024, runner, timeoutMs, url, label: "fetch" });
}

function runFetchStreamSync({ body, headers, timeoutMs, url }) {
  const runner = `
const fs = require("node:fs");
const request = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const url = request.url;
const timeoutMs = Number(request.timeoutMs);
const headers = request.headers;
const body = request.body;
const started = Date.now();
const decoder = new TextDecoder();
let rawText = "";
let content = "";
let buffer = "";

function appendContent(value) {
  if (typeof value === "string") {
    content += value;
    return;
  }
  if (Array.isArray(value)) {
    for (const block of value) {
      if (typeof block === "string") {
        content += block;
      } else if (block && typeof block.text === "string") {
        content += block.text;
      }
    }
  }
}

function processEventBlock(block) {
  const lines = String(block).split(/\\r?\\n/u);
  const data = [];
  for (const line of lines) {
    if (line.startsWith("data:")) {
      data.push(line.slice(5).trimStart());
    }
  }
  if (data.length === 0) {
    return;
  }
  const payload = data.join("\\n").trim();
  if (!payload || payload === "[DONE]") {
    return;
  }
  try {
    const parsed = JSON.parse(payload);
    const choice = parsed.choices && parsed.choices[0] ? parsed.choices[0] : {};
    appendContent(choice.delta && choice.delta.content);
    appendContent(choice.message && choice.message.content);
    appendContent(choice.text);
  } catch (_error) {
    // Some compatible gateways include keepalive data that is not JSON.
  }
}

fetch(url, {
  method: "POST",
  headers,
  body: JSON.stringify({ ...body, stream: true }),
  signal: AbortSignal.timeout(timeoutMs)
}).then(async (response) => {
  if (!response.ok || !response.body) {
    const failedText = await response.text();
    process.stdout.write(JSON.stringify({ ok: response.ok, status: response.status, rawText: failedText, ms: Date.now() - started }));
    return;
  }

  for await (const chunk of response.body) {
    const text = decoder.decode(chunk, { stream: true });
    rawText += text;
    buffer += text;
    const blocks = buffer.split(/\\r?\\n\\r?\\n/u);
    buffer = blocks.pop() || "";
    for (const block of blocks) {
      processEventBlock(block);
    }
  }

  const tail = decoder.decode();
  if (tail) {
    rawText += tail;
    buffer += tail;
  }
  if (buffer.trim()) {
    processEventBlock(buffer);
  }

  process.stdout.write(JSON.stringify({ ok: true, status: response.status, rawText, content, ms: Date.now() - started }));
}).catch((error) => {
  process.stdout.write(JSON.stringify({ ok: false, status: 0, rawText: String(error && error.stack ? error.stack : error), ms: Date.now() - started }));
});
`;
  return runFetchHelperFromFile({ body, headers, maxBuffer: 30 * 1024 * 1024, runner, timeoutMs, url, label: "stream fetch" });
}

function runFetchHelperFromFile({ body, headers, label, maxBuffer, runner, timeoutMs, url }) {
  const requestDir = path.join(tmpRoot, "_requests");
  fs.mkdirSync(requestDir, { recursive: true });
  const requestPath = path.join(requestDir, `request-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  fs.writeFileSync(requestPath, JSON.stringify({ body, headers, timeoutMs, url }), "utf8");
  const child = spawnSync(process.execPath, ["-e", runner, requestPath], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer,
  });
  try {
    fs.unlinkSync(requestPath);
  } catch (_error) {
    // Best-effort cleanup only.
  }
  if (child.error) {
    throw child.error;
  }
  if (child.status !== 0) {
    throw new Error(`${label} helper failed: ${child.stderr || child.stdout}`);
  }
  return JSON.parse(child.stdout);
}

function buildDirectorPrompt({ dreamText, label, qualityMode, slug }) {
  const promptPack = buildDreamGamePromptPackBlock("director");
  return `你是像素横板梦境互动短篇的导演。只返回严格 JSON，不要 markdown。

${promptPack}
${buildQualityOverrideBlock(qualityMode, "director")}

梦境标题: ${label}
slug: ${slug}
梦境原文:
${dreamText}

目标: 接近“午夜照相馆 v2”的质量，不要普通模板小游戏。
请输出紧凑导演方案:
Director compactness:
- Keep field values concise. One sentence per string field unless the field explicitly asks for frames or lists.
- Arrays should usually contain 1-3 items; literalAnchors may contain up to 8.
- Do not write long aesthetic essays. Preserve only decisions that change GameSpec layout, renderer composition, motion, interaction, or validation.
- If a detail does not affect layout, motion, scale, interaction, or readability, omit it.
{
  "slug": "${slug}",
  "id": "${slug}-v2",
  "label": "${label}",
  "qualityThesis": "一句话说明为什么这个梦值得做成交互游戏",
  "sourceAnchorAudit": {"literalAnchors":[""],"inventedDetails":[""],"rejectedExpansions":[""]},
  "dreamMechanism": {"name":"","playerOperates":"","worldResponse":""},
  "readabilityStrategy": {
    "playerWhere": "玩家第一眼应理解自己在哪里",
    "mainSpatialRead": "核心空间关系，例如在电梯内/车窗内/楼后缝隙/房间柜台前",
    "mustRecognize": ["必须一眼看懂的物体或人物"],
    "scaleStrategy": "normal|intimate|hero_giant|player_small|deliberately_unstable",
    "scaleReference": ["支撑比例的参照物，例如门框/地面/窗户/栏杆/人群/车轮"],
    "visualReadingOrder": ["玩家应先看懂什么","再看懂什么","最后看懂什么"],
    "allowedReadabilityExpansion": ["只为可读性补充的空间、物件细节或动作过程"],
    "forbiddenExpansion": ["不能新增或替换的剧情/地点/人物/解释"]
  },
  "changeOrganization": {
    "mode": "single_main_chain|per_scene_main_changes|parallel_state_changes|deliberate_disorientation",
    "whyThisMode": "为什么这个梦适合这种变化组织，而不是平均铺开所有意象",
    "mainChangeChain": ["如果是一条主链，写出关键变化顺序；否则写主阅读顺序"],
    "secondaryChanges": ["辅助变化，只能加强主读法，不能抢主线"],
    "readabilityRisk": "如果主次处理不好，玩家会误读成什么"
  },
  "experienceDensity": {
    "mode": "compact|medium|rich",
    "whyThisDensity": "为什么这个梦应该是这个体验长度，而不是被压缩或硬扩写",
    "playableBeats": ["建立段","深化段","阈限/闭合段，可按梦境调整"],
    "spaceProgression": "same_level_zones|phase_areas|few_levels|multi_levels",
    "sideObservations": ["0-2 个不抢主线的支线观察或停留点"],
    "avoidCompression": "哪些内容不能为了清楚而被压掉"
  },
  "continuityStrategy": {
    "mode": "same_core_space_stateful|threshold_viewpoint_shift|true_location_change|fixed_viewpoint_with_external_motion|multi_space_sequence|looping_core_space",
    "coreSpace": "如果是同一核心空间，写清这个空间是什么",
    "phaseVsSceneReason": "说明哪些是同一空间里的阶段，哪些是边界扩张视角，哪些才是真正场景",
    "levelCountGuidance": "one_level_preferred|few_levels|multi_levels_required",
    "transitionRule": "转场必须来自梦内物件/状态；同一空间阶段不要拆成 level；阈限视角必须保留来源空间证据"
  },
  "spatialSystemRecipe": {
    "appliesTo": ["door|window|elevator|bus|room|corridor|gap|counter|none"],
    "frame": "边界/门框/窗框/车厢壳/房间壳如何读",
    "inside": "玩家所在侧如何读",
    "outside": "边界外/窗外/门外/缝隙后如何读",
    "occlusion": "哪些前景/框架会遮挡人物或变化",
    "movingParts": ["门板/窗外背景/人物/烟雾/光线等会动的部件"],
    "scaleReferences": ["支撑比例的门框/地面/窗户/栏杆/人群等"]
  },
  "heroCompositor": {
    "needed": true,
    "spriteId": "lowercase_snake_main_space_system",
    "dominantFrame": "这个主视觉组件覆盖的空间，例如完整电梯轿厢/车窗/照片墙",
    "ownsInternalSubjects": ["应该在 compositor 内部绘制的主体，例如门板/外卖员/老奶奶/门外暖光"],
    "stateFlags": ["compositor 会读取的可达 stateFlag"],
    "hotspotsOnlyObjects": ["GameSpec 里仍可独立存在的交互热点，例如按钮/门缝观察点"],
    "forbiddenExternalVisibleObjects": ["不要作为独立可见 object 摆放的内部主体"],
    "whyOneCompositor": "为什么用一个主视觉组件比多个散落对象更可读"
  },
  "playableSpacePlan": {
    "needed": false,
    "why": "Only true when a dream object or boundary should become a place the player can physically traverse, stand on, or reach from.",
    "beforeCarrier": "",
    "originSurface": "the exact old object edge/row/border that visibly grows into the route",
    "continuousGrowthFrames": ["before frame showing original surface", "middle frame showing it stretching/unfolding", "result frame with the route still connected"],
    "afterAffordance": "path|stair|bridge|raised_floor|doorway|window_ledge|none",
    "unlockFlag": "",
    "playerRoute": "where the player can move after the change, if any",
    "visualCollisionMapping": "how rendered top surfaces and walkableZones use the same coordinates",
    "nextInteractionPosition": "where the next meaningful interaction becomes available after moving"
  },
  "structureIntent": {"type":"single|multi|transform|loop|endless_loop|sandbox","why":"","sceneCountReason":""},
  "closureIntent": {"type":"terminal|loop|endless|sandbox","intent":"","finalRead":""},
  "scenes": [
    {
      "id": "lowercase-kebab",
      "role": "core|transition|closure|loop|sandbox",
      "space": "",
      "coreSpaceRead": "",
      "firstRead": "",
      "largestShape": "",
      "scaleIntent": "hero巨大压屏|near近景主体|human人物尺度|small可拾取小物",
      "scaleReference": ["",""],
      "layers": {"background":"","midground":"","ground":"","world":"","foreground":""},
      "mainInteraction": {"focus":"","playerGesture":"","preRead":"","worldResponse":"","responseFrames":["","",""],"stateAfterOrLoop":"","playableConsequence":""},
      "visualRisk": "",
      "mustShow": ["",""]
    }
  ],
  "primaryResponseUnit": {
    "trigger": "",
    "preRead": "",
    "responseFrames": ["","",""],
    "stateAfterOrLoop": "",
    "playableConsequence": "",
    "readabilityAnchors": ["","",""],
    "mustNotFallbackTo": ["通用粒子","只显示文字","只闪一下"]
  },
  "motionPlan": [
    {
      "trigger": "",
      "movingSubject": "",
      "pathOrChange": "",
      "timing": "slow_walk|door_open|light_push|smoke_flow|background_scroll|collapse_rewind|stillness_loop|other",
      "readableFrames": ["开始帧","中间帧","结果帧"],
      "resultingState": "",
      "mustUseTimeProgress": true
    }
  ],
  "playableProgression": [{"action":"","visibleChange":"","responseMode":"motion|transformation|space_rewrite|background_dynamic|group_behavior|light_weather|control_state|loop|stillness","stateFlag":"","persistent":false}],
  "spriteList": [{"id":"lowercase_snake","purpose":"","state":"before|after|always"}],
  "effectList": [{"id":"lowercase_snake","trigger":"","visualJob":""}],
  "reviewCard": {"bestWorldResponse":"","weakPoint":"","doNotOvergeneralize":""}
}

规则:
- 先判断核心空间，再判断物件。不要只把梦里的名词摆到画面上；必须让玩家第一眼知道自己是在什么空间里，以及主物体和玩家的关系。
- 先判断“场景还是阶段”。同一电梯、车厢、房间、门缝、窗内视角里的连续变化是 phase，通常应保持在一个核心空间里用状态/动画推进；只有玩家真的抵达另一个地点或梦明确切换视角，才拆成新 scene/level。但不要因此默认所有梦都是单场景；真实地点变化、多空间序列和来源明确的闪回必须保留。
- 额外判断“阈限视角”：门、窗、缝隙、镜面、水面、照片、框架等边界如果从物件变成主视觉环境，可以生成一个短 threshold level 或 viewpoint shift。它不是普通新地点，必须保留原空间证据，不能扩写成新剧情。
- 允许为了可读性补空间、参照物、物件细节和动作过程；不允许新增主剧情、新人物、新命名地点或新的象征解释。把被拒绝的扩展写入 sourceAnchorAudit.rejectedExpansions。
- 场景数量由梦决定；多数短篇可用 1-4 个场景，但不为了凑数增加场景，也不强制三幕、单场景或传统结尾。transition 必须有梦内功能，不是加载。
- 转场来自场内物件状态变化，不放通用传送门。
- 每个核心场景至少一个可读梦境响应单元。它可以是持久改写、持续运动、背景动态、空间压迫、循环、停滞或无法改变的清楚表达，不强制 before/after/persistent 三段式。
- 变化组织由梦境决定，不强制“每个梦只有一个主变化链”。短单空间梦通常需要一条清楚主链；多地点梦可以每个核心场景各有主变化；并列状态梦可以多点变化，但必须用 visualReadingOrder、尺度、光线、遮挡、触发顺序或运动节奏建立主次，避免所有意象同等权重同时发生。
- 视觉阅读秩序不是内容压缩。若原梦有足够锚点，必须保留体验密度：建立段、深化段、阈限/闭合段，或用横向区段/phase areas/few levels 形成可体验的空间推进。不要把清楚做成一个房间里三次点击就结束。
- 非回归底线：体验密度不能破坏 v6.0 baseline 已经稳定的空间锚定、第一眼读法、比例参照、承载物先行和可达状态。若“更丰富”和“不漂移/能看懂”冲突，优先删减丰富度。
- 画面密度也是非回归底线：结构更正确但画面更少、更空、更粗糙，仍然是失败。阈限视角不能把视觉预算拆薄；如果拆 level 会降低像素精细度，优先做一个厚实主场景，或只做一个足够密的最终阈限场景。
- 体验密度必须有父级锚点。每个新增 beat、支线观察或运动细节都要依附到已读懂的承载物或空间框架上，例如钟面、抽屉、书架、门框、窗框、车厢、地面、人物身体或巨物轮廓；不要用漂浮物、全局乱动的小部件、无父级的装饰来凑丰富。
- 先建立承载物，再让承载物异变。比如车窗外海面上升、地板头发变鱼、照片显影、门缝开光都成立，是因为玩家先看懂了车窗/地板/照片/门缝。
- 画面可理解度优先于纹理复杂度。每个 mustRecognize 必须有“可命名轮廓 + 2-4 个识别零件 + 接地/遮挡/比例关系”。例如书架要有层板和书脊，抽屉要有把手和缝，钟要有钟面和指针，巨人要先有完整身体和参照物，再给眼睛特写。
- 每个主要动作要进入 motionPlan。外卖员经过、老人出现、巨人走来/转头/吐烟、门缝打开、光线推进、树倒下/撤回等，都要有开始/中间/结果帧，而不是瞬间显隐。
- motionPlan.trigger 必须是后续 GameSpec interaction 会真实产生的 stateFlag；如果它对应 playableProgression，优先直接使用同一个 stateFlag，避免 extension 读取不存在的动画 flag。
- 门、窗、车厢、电梯、房间、走廊、楼缝这类梦必须进入 spatialSystemRecipe。它们不是单个 sprite，而是 frame + inside + outside + occlusion + movingParts。
- 只要 spatialSystemRecipe 不是 none，就必须判断 heroCompositor。空间系统梦通常需要一个 dominant compositor sprite 承担主视觉；门板、窗外人物、车外背景、光线、烟雾、归处等内部主体优先在 compositor 内部画，不要作为独立可见 object 散放。
- heroCompositor.spriteId 必须加入 spriteList；forbiddenExternalVisibleObjects 中的主体不能再作为独立 visible sprite 加进 spriteList，除非它只是空热点或极简 inspect object。
- 控制实现规模：spriteList 以 5-8 个为宜，effectList 以 3-5 个为宜；把同类小变化合并到共享 sprite/effect。
- 所有 stateFlag 必须可达。不要设计“等待后自动出现”的中间 flag，除非有可见 object interaction 能触发它。
- 如果梦的核心变化是物体变成可走的路、阶梯、桥、窗台、门槛或新可达区域，把它写进 playableSpacePlan。它不是强制字段；只有当“玩家移动到新位置”本身能加强梦核时才使用。
- playableSpacePlan 不是“生成一条新路”。它必须说明新可走面从原物体的哪个具体表面连续长出来，例如钢琴白键排、收银机收据口、照片边框、抽屉边缘、窗台或头发堆。不能在旁边另画一个楼梯/桥/坡。
- 不要把动画完成态设计成新的 required flag。当前 Stable Engine 不会在 flagAge 动画播完后自动设置新 flag；如果“书架漂开后才能看门缝”，GameSpec 应该用触发动画的真实 flag（例如 drawer_opened）作为 requiresFlag，除非另有一个真实交互触发 shelves_adrift。
- 每个场景先确定 largestShape、scaleIntent 和 scaleReference。比例服从梦的叙事：可以是压满天幕的巨物、近景主体、人物尺度、玩家偏小或可拾取小物，但比例异常必须有参照物支撑，不能把核心场景物件画成角落里的小图标。
- 画面要有 background/midground/ground/world/foreground/effects 的分层意识。`;
}

function buildGameSpecPrompt({ director, label, qualityMode, slug }) {
  const promptPack = buildDreamGamePromptPackBlock("gameSpec");
  return `Return strict JSON only: {"gameSpecSource":"<complete TS source>"}.

${promptPack}
${buildQualityOverrideBlock(qualityMode, "gameSpec")}

Create apps/mobile/src/game/generated/${slug}/game-spec.ts.
Import exactly:
${exactGameSpecImport}
Export exactly:
export const gameSpec: PixelDreamV2GameSpec = ...

Director plan:
${JSON.stringify(compactDirectorForGameSpec(director))}

Exact API:
PixelDreamV2GameSpec = { id,title,subtitle,player:{label,startLevelId},levels,endings }.
Level = { id,name,objective,width,groundY,startX,palette,background,tileLayers,walkableZones?,objects,effects,collectibles,exit }.
Palette keys exactly: skyTop, skyBottom, far, mid, tileDark, tileMid, tileLight, accent, glow, shadow, text.
background = { stars:number, parallax:[{id,kind,x,y,width,height,color,opacity?}] }, kind cloud|ridge|nebula|lights.
tileLayers = [{id,tileSize,tiles:[{id,tile,x,y,columns,rows}]}], tile road|platform|cabin_floor|wilderness|wood_floor|wet_tile|photo_floor.
walkableZones = [{id,x,y,width,height?,endY?,visibleWhenFlag?,hiddenWhenFlag?}]. These are invisible collision top surfaces only; height is an optional visual thickness hint for extension art and does not affect collision.
object = {id,sprite,layer,label,x,y,width,height,message,hiddenWhenFlag?,visibleWhenFlag?,softObstacle?,interaction?}; layer backdrop|world|foreground.
interaction = {triggerFlag,message,repeatMessage,nextLevelId?,transitionDelayMs?,requiresFlag?,requiresMessage?}.
effect = {id,triggerFlag,type,layer,x,y,width,height,color?,secondaryColor?,count?,durationMs?}; layer backdrop|foreground.
collectible = {id,label,x,y,message}.
exit = {x,range?,disabled?,label,message,nextLevelId?,requiresFlag?,requiresMessage?}.
ending = {id,title,text}.

Forbidden fields: ${forbiddenGameSpecFields.join(", ")}.

Rules:
- Source fidelity is a hard requirement. Use director.sourceAnchorAudit.literalAnchors as the anchor list. Every scene and progression step must map to those anchors. Do not implement anything listed in sourceAnchorAudit.rejectedExpansions.
- If the dream text is short or fragmentary, do not inflate it into a large new story. Prefer one compact container, one sequence of views, or two tightly connected spaces unless the source explicitly gives more places.
- InventedDetails may include lighting, material, posture, scale, layout, and readable interaction affordances only. They must not become new named plot events, new destinations, or new symbolic explanations that compete with the source.
- gameSpec.id must be "${slug}-v2"; title must be "${label}".
- Use director.scenes in order. startLevelId is first scene id.
- Treat director.continuityStrategy as binding. If levelCountGuidance is one_level_preferred or mode is same_core_space_stateful/fixed_viewpoint_with_external_motion/looping_core_space, keep phases inside the same level unless the source explicitly changes location or director selected threshold_viewpoint_shift. Do not split an elevator ride, bus-window view, minor doorway reveal, or fixed hiding viewpoint into several levels just because multiple things happen.
- If director.continuityStrategy.mode is threshold_viewpoint_shift, you may create one short threshold level after the source boundary interaction. This level must amplify the boundary environment while preserving source evidence from the previous space: doorframe/window frame/mirror edge/photo border/water edge, original room silhouettes, original windows, floor edge, or other literal anchors. Do not turn it into a generic new map, port, corridor, portal room, or invented quest.
- Do not split a short dream into sparse levels. If threshold_viewpoint_shift is selected, usually use one rich main level plus at most one dense threshold level. If the threshold cannot be visually dense, keep it as a late state inside the main compositor instead of creating a weak separate level.
- Use current v2 world coordinates: viewport is 960x540, level width should be 960-1800, groundY should be 400-450, and objects use pixel coordinates. Do not use tiny tile-map coordinates like width 120 or groundY 84.
- Object x/y/width/height must express the director's scaleIntent. Hero background shapes may be enormous and partially offscreen/occluded; interactive foreground objects may be smaller. Do not make every object the same size, and do not undersize the main scene read.
- The first screen must support director.readabilityStrategy: playerWhere, mainSpatialRead, mustRecognize, and scaleReference must be visible in layout. For example, an elevator interior needs cabin walls/doors/panel/black shaft; a bus interior needs windows/seats/door; a giant or planet needs horizon/buildings/people as scale references.
- The layout must support director.spatialSystemRecipe. For frame/inside/outside/occlusion/movingParts, create object/effect rectangles large enough for the extension to draw the spatial system: door frames, window masks, cabin shell, black outside, moving panels, ground contact, foreground occluders, and scale references.
- If director.heroCompositor.needed is true, create exactly one dominant visible object using director.heroCompositor.spriteId. It should cover the primary readable space and carry the main visual. Keep GameSpec object count tight: use only small hotspot/inspect objects for interactions. Do not create separate visible objects for subjects listed in heroCompositor.ownsInternalSubjects or forbiddenExternalVisibleObjects.
- Use walkableZones only when the dream change visibly creates a new traversable surface or route. Gate the zone with visibleWhenFlag using the same reachable flag that animates the transformation. Do not add invisible floors without a matching visible path/stair/bridge/window ledge drawn by the extension.
- For discrete treads, planks, keys, shelves, or ledges, set height to the visual block thickness the extension should draw. This is not the collision depth; collision still uses x/y/width/endY only.
- WalkableZones for transformed routes must start from or overlap the source carrier's originSurface. A route that appears near the object but does not visibly grow from it is invalid for playableSpacePlan.
- For source-carrier transformations, provide enough coordinate continuity for the extension to draw the origin seam. The transformed traversable surface should touch, overlap, or visibly emerge from the carrier's originSurface; do not create a decorative carrier in one place and a playable route somewhere else.
- Never encode the base floor, normal ground, or default room floor as a walkableZone. level.groundY already handles ordinary ground; walkableZones are only for extra transformed or special surfaces.
- WalkableZones must be physically reachable. If a new route starts above the floor, provide a visible ramp/foot segment or a clear reason to jump; do not strand the route in midair.
- For stairs, keys, shelves, bridge planks, or other blocky traversable shapes, prefer several short flat walkableZones whose x/y/width match the visible top surfaces. Avoid a long invisible diagonal ramp unless the artwork is also a continuous visible ramp.
- For discrete treads such as piano keys, omit endY and use flat zones. Use endY only for a continuous visible ramp surface.
- If the dream says piano keys stretch forward like a staircase, the extension should draw the original keyboard row first, then stretch/clone the same white-key pieces outward from that row; do not draw a separate stair object.
- If a transformed route should lead to a later interaction, place that later hotspot at the new reachable height/position and gate it with requiresFlag or visibleWhenFlag. This should make the player move through the changed space, not just click the same place again.
- Non-regression floor: do not add objects or effects for experienceDensity if they weaken the main spatial read. Richness must be arranged as anchored zones, phase areas, or hotspots attached to physical carriers, not as scattered visible sprites.
- Visual density floor: each playable level must have a substantial readable composition, not only a background, a frame, and a small effect. If adding a level would produce a thin composition, do not add that level.
- Parent-frame layout: when the dream includes a clock, drawer, bookshelf, door, window, vehicle, elevator, room, body, or giant feature, the GameSpec must give the extension a large parent rectangle for that carrier. Child details should be drawn inside that parent by the extension, not placed as independent visible objects unless the source explicitly says they detach.
- For heroCompositor dreams, hotspot objects may use a neutral *_hotspot sprite and may be visually empty in the extension. They exist to trigger flags, not to draw the main scene.
- If several sequential hotspots occupy the same physical control, use hiddenWhenFlag so earlier hotspot objects disappear when the next state starts. Avoid stacking multiple active hotspot objects at the same x/y.
- If the director uses player_small or hero_giant scale, add visible references such as door frames, floor lines, windows, stairs, railings, wheels, people, counters, or horizon masks. Without references, unusual scale is invalid.
- Use tileSize 16 or 32. Tile rect x/y should be pixel coordinates, not tile indices.
- Use object-bound interactions and nextLevelId. Do not use generic portals.
- nextLevelId must point only to another level id in levels. Never point nextLevelId to an ending id. To finish the dream, make a terminal exit with no nextLevelId and an appropriate requiresFlag.
- If an object interaction has nextLevelId, include transitionDelayMs. Use 1800-5200ms when the interaction contains a visible response such as approach, turn, smoke, vehicle arrival, transformation, collapse, rewind, door forming, or scene rewrite. This lets the player see the response before the scene changes.
- For director.motionPlan beats, create reachable triggerFlag values and effects/objects that stay visible long enough for extension animation. Prefer one main flag per beat plus flagAge-driven renderer progress; do not invent hidden wait flags that the engine never sets.
- Do not create a self-locking interaction: an object with visibleWhenFlag must not use the same flag as its own interaction.triggerFlag.
- If an exit has nextLevelId, do not set disabled: true. Use requiresFlag/requiresMessage/range to lock it until ready.
- If a scene transition depends on a flag, ensure some visible and reachable object in the same level can produce that flag.
- Do not create a separate intermediate flag for "wait until reveal" unless a visible reachable interaction triggers it. Prefer using the main trigger flag for visibleWhenFlag/requiresFlag when the reveal is animated by an effect.
- Use stateFlag values from playableProgression.
- Custom sprite/effect ids must be valid string literals and later renderable by extension.
- Chinese user-facing copy. Keep under about 520 lines.`;
}

function buildExtensionPrompt({ director, effectTypes, label, producedStateFlags, qualityMode, slug, spriteIds }) {
  const promptPack = buildDreamGamePromptPackBlock("extension");
  return `Return strict JSON only: {"extensionSource":"<complete TSX source>"}.

${promptPack}
${buildQualityOverrideBlock(qualityMode, "extension")}

Create apps/mobile/src/game/generated/${slug}/dream-renderer-extension.tsx.

Imports exactly:
${exactExtensionImports.join("\n")}

Contract:
- export const dreamRendererExtension: DreamRendererExtension = ...
- id: "${slug}-extension-v1"
- gameId: "${slug}-v2"
- objectSprites must implement every sprite listed below.
- effectTypes must implement every effect listed below.
- getActionLabel signature is (object) => string | undefined. Do not destructure { object }. Return short Simplified Chinese labels from object.id/object.sprite.
- No imports besides the three lines above. No fs/node:fs/child_process/canvas/SVG/app imports/renderer imports.

IMPORTANT v2 renderer rule:
Object renderer signature is (context) => JSX. Every object renderer must wrap content in:
function SpriteBox({ children, context }: { children: ReactNode; context: DreamObjectRenderContext }) {
  const { object, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(object.y, object.x, object.width, object.height, scale)]}>{children}</View>;
}
Effect renderer signature is (context) => JSX. Every effect renderer must wrap content in:
function EffectBox({ children, context }: { children: ReactNode; context: DreamEffectRenderContext }) {
  const { effect, scale, helpers } = context;
  return <View style={[{ position: "absolute" }, helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)]}>{children}</View>;
}
Inside boxes, multiply all pixel measurements by scale.
Inside object/effect renderers, read object.width/object.height or effect.width/effect.height and draw relative to that narrative frame. Do not put fixed 64x64 artwork inside a 500x200 object unless the dream explicitly calls for empty space. Large dream motifs may intentionally exceed or be clipped by their object frame only when that supports the scene read.

State/time helpers:
- If Director art.motionPlan is not empty, define helpers equivalent to flagsOf(context) and flagAge(context, flag). Read active flags from (context as unknown as { activeFlags?: Record<string, number> }).activeFlags.
- activeFlags values are start timestamps from Date.now(), not elapsed ages. flagAge must return Math.max(0, context.now - startedAt) when the flag exists; never return activeFlags[flag] directly.
- Use flagAge progress for the primary motion/reveal. Door gaps, walkers, smoke, light, vehicle/background travel, collapse/rewind, and spatial rewrites should visibly pass through at least start/middle/result states.
- Do not implement the main response as only visibleWhenFlag/hiddenWhenFlag before-after static sprites. Static swaps are acceptable only for minor secondary details.

Sprites: ${JSON.stringify(spriteIds)}
Effects: ${JSON.stringify(effectTypes)}
Reachable state flags from GameSpec interactions: ${JSON.stringify(producedStateFlags)}
Director art:
${JSON.stringify(compactDirectorForExtension(director))}

Visual target:
- Detailed pixel rectangles and repeated material, not a few flat blocks.
- Proportions must serve the dream: giant motifs should feel giant, near objects should dominate the frame, and small tokens should stay small.
- Render mustRecognize items as recognizable objects, not abstract blobs. Build them from silhouettes plus iconic parts: frames/handles/rails/wheels/windows/heads/bodies/props/signage/material bands when appropriate.
- If scale is intentionally abnormal, render the references too. A tiny player only works if the door, floor, panel, window, vehicle, building, or horizon makes the scale readable.
- Render spatial systems from director.spatialSystemRecipe: frame, inside, outside, occlusion, movingParts, and scaleReferences. Door/window/elevator/bus/room viewpoints should have black or lit outside space behind the frame, masks/rails/panels, and foreground occlusion so moving subjects feel embedded.
- If director.heroCompositor.needed is true, implement director.heroCompositor.spriteId as the dominant visual component. It must draw the complete main space: frame, inside, outside, moving subjects, state changes, and occlusion/masks. Use a wrapper with overflow hidden or equivalent clipping for the inside/outside window/door/frame.
- For threshold_viewpoint_shift, render the threshold as a boundary-led composition, not a full unrelated place. The frame/edge that caused the shift should remain readable in the new level, and the outside/inside environment should feel like it unfolds from that boundary.
- Preserve art density over structural neatness. A threshold scene must be at least as visually rich as the main scene in its focal area: layered background/midground/ground/foreground, repeated material details, scale references, occlusion, and one meaningful motion or spatial rewrite.
- Parent-local anchoring is mandatory for recognizable subparts. Define parent frames first (for example clockRect, drawerRect, shelfRect, doorRect, windowRect, cabinRect, bodyRect, or equivalent local constants) and compute child positions from those frames. Clock hands rotate/swim inside the clock face; drawer handles stay on the drawer; books stay on shelves until the shelf moves; door gaps stay between door panels; figures pass behind frames or stand on ground.
- Richness must be stable before it is animated. If a detail cannot be attached to a parent frame with a clear start/middle/result position, render it as static texture or remove it. Do not animate multiple unrelated decorative parts just to make the scene feel denser.
- For hotspot sprites, return an empty or very subtle component unless the director says the hotspot itself is visually important. Do not redraw internal subjects as separate icons.
- In heroCompositor dreams, hotspot sprites should normally render transparent hit areas only: an empty <View> inside SpriteBox is enough. Avoid visible borders/glow/labels for hotspots; they make the scene feel like a UI overlay.
- If GameSpec uses walkableZones, the extension must visibly draw the corresponding transformed carrier/path/stair/bridge/window ledge in the same coordinates. The player collision is invisible; the art must make the route obvious enough to try.
- When drawing walkableZones, derive the rendered top surfaces from the same world x/y/width values. Do not draw a decorative stair/path in unrelated local coordinates while collision uses a separate route.
- If GameSpec includes walkableZones, the extension must read context.level.walkableZones and derive the visible traversable top surfaces from those zones. This is required, not optional.
- Object sprites are positioned by SpriteBox. When drawing world-space walkableZones inside an object sprite, convert to object-local coordinates: const localX = z.x - object.x; const localY = z.y - object.y. Do not use left: z.x * scale or top: z.y * scale inside SpriteBox.
- For source-carrier transformations, draw an explicit origin seam in the same coordinate system as the walkableZones and the source carrier. Use whatever local constants or helper names fit the dream; the requirement is spatial continuity, not a prescribed variable name.
- When reading a walkable zone's visual thickness, use const zoneHeight = z.height ?? 10 (or another local default). Do not pass z.height directly to a numeric helper unless the GameSpec explicitly sets height on every zone.
- endY is optional. If drawing a ramp, use const zoneEndY = z.endY ?? z.y before arithmetic. If drawing flat treads, do not use endY at all; draw the top at z.y and thickness from z.height ?? 10.
- Render the origin seam. The player must see the route connected to the original carrier surface throughout the animation: old surface -> stretching/unfolding -> walkable route.
- If heroCompositor or motionPlan uses flagAge over time, set needsContinuousClock: true on dreamRendererExtension so object sprites keep animating while the state is active.
- Characters and objects should touch or pass behind scene structure when appropriate: feet on floor, body clipped by doorframe, vehicle behind window edge, smoke entering a gap, light spilling across panels.
- Show the actual dream transformation; effects must not be generic sparkles.
- Use only reachable state flags from GameSpec interactions when calling flagAge or reading activeFlags. If director.motionPlan.trigger differs from the reachable flag, map the animation to the corresponding reachable progression flag instead of inventing a new flag.
- Use foreground occlusion/details where relevant.
- Keep implementation concise: prefer reusable helper functions, shared sprite/effect renderers, and data arrays.
- If there are many listed sprites/effects, group similar ones through shared render functions instead of writing unique long components.
- Keep source under about 520 lines.`;
}

function validateDirectorPlan(director) {
  const fatal = [];
  const warnings = [];
  const scenes = Array.isArray(director?.scenes) ? director.scenes : [];
  const readability = director?.readabilityStrategy ?? {};
  const progression = Array.isArray(director?.playableProgression) ? director.playableProgression : [];
  const continuity = director?.continuityStrategy ?? {};
  const motionPlan = Array.isArray(director?.motionPlan) ? director.motionPlan : [];
  const directorText = collectDirectorText(director ?? {}, scenes);

  if (scenes.length === 0) {
    fatal.push("director.scenes must contain at least one scene");
  }
  if (!director?.dreamMechanism) {
    warnings.push("director missing dreamMechanism");
  }
  if (!director?.primaryResponseUnit && !director?.heroMoment) {
    warnings.push("director missing primaryResponseUnit");
  }
  if (progression.length === 0) {
    warnings.push("director.playableProgression is empty; generated game may lack visible interaction progression");
  }
  if (!continuity.mode) {
    warnings.push("director.continuityStrategy.mode missing");
  }
  if (isSameCoreSpaceContinuity(continuity) && scenes.length > 1) {
    warnings.push("director uses same core space continuity but has multiple scenes; verify these are true scene changes, not phases");
  }
  if (needsThresholdViewpoint(directorText) && !isThresholdViewpointShift(continuity) && !/true_location_change|multi_space_sequence/.test(String(continuity.mode ?? ""))) {
    warnings.push("director references a boundary that may become a dominant environment; consider threshold_viewpoint_shift if a single core space cannot carry the image");
  }
  if (isThresholdViewpointShift(continuity) && scenes.length < 2) {
    warnings.push("director uses threshold_viewpoint_shift with one scene; verify the boundary environment can become readable without a short threshold level");
  }
  if (needsSpatialSystemRecipe(directorText) && !hasSpatialSystemRecipe(director?.spatialSystemRecipe)) {
    warnings.push("director references door/window/elevator/vehicle/room/gap imagery but spatialSystemRecipe is missing or empty");
  }
  if (hasSpatialSystemRecipe(director?.spatialSystemRecipe) && !hasHeroCompositor(director?.heroCompositor)) {
    warnings.push("director has spatialSystemRecipe but heroCompositor is missing or disabled");
  }
  if (needsMotionPlan(progression, directorText) && motionPlan.length === 0) {
    warnings.push("director appears to need visible process/motion but motionPlan is empty");
  }
  if (!readability.playerWhere) {
    warnings.push("readabilityStrategy.playerWhere missing");
  }
  if (!readability.mainSpatialRead) {
    warnings.push("readabilityStrategy.mainSpatialRead missing");
  }
  if (!Array.isArray(readability.mustRecognize) || readability.mustRecognize.length === 0) {
    warnings.push("readabilityStrategy.mustRecognize missing");
  }
  if (!readability.scaleStrategy) {
    warnings.push("readabilityStrategy.scaleStrategy missing");
  }
  if (!Array.isArray(readability.scaleReference) || readability.scaleReference.length === 0) {
    warnings.push("readabilityStrategy.scaleReference missing");
  }
  if (!Array.isArray(readability.visualReadingOrder) || readability.visualReadingOrder.length === 0) {
    warnings.push("readabilityStrategy.visualReadingOrder missing");
  }
  if (!director?.changeOrganization?.mode) {
    warnings.push("director.changeOrganization.mode missing");
  }
  if (!director?.experienceDensity?.mode) {
    warnings.push("director.experienceDensity.mode missing");
  }
  const densityMode = String(director?.experienceDensity?.mode ?? "");
  const densityText = JSON.stringify(director?.experienceDensity ?? {}).toLowerCase();
  if ((densityMode === "medium" || densityMode === "rich") && !/anchor|carrier|frame|parent|zone|phase|承载|锚点|框|区段|父级|附着/.test(densityText)) {
    warnings.push("director.experienceDensity should name stable carriers/anchors for added beats so richness does not become drifting detail");
  }

  for (const scene of scenes) {
    if (!scene.firstRead) {
      warnings.push(`${scene.id ?? "scene"}: missing firstRead`);
    }
    if (!scene.largestShape) {
      warnings.push(`${scene.id ?? "scene"}: missing largestShape`);
    }
    if (!scene.scaleIntent) {
      warnings.push(`${scene.id ?? "scene"}: missing scaleIntent`);
    }
    if (!scene.coreSpaceRead) {
      warnings.push(`${scene.id ?? "scene"}: missing coreSpaceRead`);
    }
    if (!Array.isArray(scene.scaleReference) || scene.scaleReference.length === 0) {
      warnings.push(`${scene.id ?? "scene"}: missing scaleReference`);
    }
  }

  return { fatal, ok: fatal.length === 0, warnings };
}

function compactDirectorForGameSpec(director) {
  return {
    id: director.id,
    label: director.label,
    sourceAnchorAudit: director.sourceAnchorAudit,
    mechanism: director.dreamMechanism,
    readabilityStrategy: director.readabilityStrategy,
    changeOrganization: director.changeOrganization,
    experienceDensity: director.experienceDensity,
    playableSpacePlan: director.playableSpacePlan,
    continuityStrategy: director.continuityStrategy,
    spatialSystemRecipe: director.spatialSystemRecipe,
    heroCompositor: director.heroCompositor,
    structureIntent: director.structureIntent,
    closureIntent: director.closureIntent,
    scenes: Array.isArray(director.scenes)
      ? director.scenes.map((scene) => ({
          id: scene.id,
          role: scene.role,
          space: scene.space,
          coreSpaceRead: scene.coreSpaceRead,
          firstRead: scene.firstRead,
          largestShape: scene.largestShape,
          scaleIntent: scene.scaleIntent,
          scaleReference: scene.scaleReference,
          interaction: scene.mainInteraction,
          mustShow: scene.mustShow,
        }))
      : [],
    progression: director.playableProgression,
    motionPlan: director.motionPlan,
    sprites: Array.isArray(director.spriteList) ? director.spriteList.map((sprite) => sprite.id) : [],
    effects: Array.isArray(director.effectList) ? director.effectList.map((effect) => effect.id) : [],
  };
}

function compactDirectorForExtension(director) {
  return {
    qualityThesis: director.qualityThesis,
    sourceAnchorAudit: director.sourceAnchorAudit,
    mechanism: director.dreamMechanism,
    readabilityStrategy: director.readabilityStrategy,
    changeOrganization: director.changeOrganization,
    experienceDensity: director.experienceDensity,
    playableSpacePlan: director.playableSpacePlan,
    continuityStrategy: director.continuityStrategy,
    spatialSystemRecipe: director.spatialSystemRecipe,
    heroCompositor: director.heroCompositor,
    structureIntent: director.structureIntent,
    closureIntent: director.closureIntent,
    primaryResponseUnit: director.primaryResponseUnit ?? director.heroMoment,
    motionPlan: director.motionPlan,
    scenes: Array.isArray(director.scenes)
      ? director.scenes.map((scene) => ({
          id: scene.id,
          space: scene.space,
          coreSpaceRead: scene.coreSpaceRead,
          firstRead: scene.firstRead,
          largestShape: scene.largestShape,
          scaleIntent: scene.scaleIntent,
          scaleReference: scene.scaleReference,
          layers: scene.layers,
          interaction: scene.mainInteraction,
          mustShow: scene.mustShow,
        }))
      : [],
  };
}

function createBundle({ director, dreamText, label, slug, status }) {
  const scenes = Array.isArray(director.scenes) ? director.scenes : [];
  const progression = Array.isArray(director.playableProgression) ? director.playableProgression : [];
  const effects = Array.isArray(director.effectList) ? director.effectList : [];
  const playableStructure = inferPlayableStructure(director, scenes);
  return {
    slug,
    id: `${slug}-v2`,
    label,
    status,
    aliases: [slug],
    sourceFiles: {
      gameSpec: "source/game-spec.ts",
      extension: "source/dream-renderer-extension.tsx",
    },
    dreamGamePlan: {
      title: label,
      coreEmotion: director.qualityThesis ?? "",
      playerRole: "梦境里的行动者",
      structure: playableStructure,
      playableClosure: inferPlayableClosure(director, scenes),
      sourceDreamText: dreamText,
      sourceAnchorAudit: director.sourceAnchorAudit ?? {},
      readabilityStrategy: director.readabilityStrategy ?? {},
      changeOrganization: director.changeOrganization ?? {},
      experienceDensity: director.experienceDensity ?? {},
      continuityStrategy: director.continuityStrategy ?? {},
      spatialSystemRecipe: director.spatialSystemRecipe ?? {},
      heroCompositor: director.heroCompositor ?? {},
      scenes,
      motionPlan: director.motionPlan ?? [],
      progressionContract: progression,
    },
    dreamExtensionSpec: {
      dreamMechanism: director.dreamMechanism ?? {},
      readabilityStrategy: director.readabilityStrategy ?? {},
      changeOrganization: director.changeOrganization ?? {},
      experienceDensity: director.experienceDensity ?? {},
      continuityStrategy: director.continuityStrategy ?? {},
      spatialSystemRecipe: director.spatialSystemRecipe ?? {},
      heroCompositor: director.heroCompositor ?? {},
      heroMomentSpec: director.primaryResponseUnit ?? director.heroMoment ?? {},
      motionPlan: director.motionPlan ?? [],
      customSprites: director.spriteList ?? [],
      customLayers: [],
      customEffects: effects,
      dreamResponseUnits: progression.map((step, index) => ({
        id: `response-${index + 1}`,
        trigger: step.stateFlag ?? `step_${index + 1}`,
        playerAction: step.action ?? "",
        visibleResponse: step.visibleChange ?? "",
        responseMode: step.responseMode ?? "world_response",
        persistent: step.persistent === true,
      })),
      sceneMutations: progression.filter((step) => step.persistent === true).map((step, index) => ({
        id: `mutation-${index + 1}`,
        trigger: step.stateFlag ?? `step_${index + 1}`,
        affectsLayers: ["background", "midground", "ground", "foreground"],
        before: step.action ?? "",
        after: step.visibleChange ?? "",
        persistent: true,
      })),
      engineNeeds: [],
    },
    implementationNotes: {
      sourceDiscipline: "Generated by scripts/generate-dream-game-bundle.mjs. Stable Engine, page shell, API and video/Veo files stay untouched.",
      modelPath: "director -> strict gameSpec -> strict extension -> assemble -> build",
    },
    artDirectorSelfCheck: {
      dreamMechanism: director.dreamMechanism ? "present" : "missing",
      readabilityStrategy: director.readabilityStrategy ? "present" : "missing",
      worldResponses: progression.length > 0 ? "present" : "missing",
      notGenericParticles: effects.length > 0 ? "custom effects named by dream mechanism" : "needs review",
      stableEngineBoundary: "generated module only",
    },
    reviewCardDraft: {
      dreamId: `${slug}-v2`,
      status,
      title: label,
      dreamCore: director.qualityThesis ?? "",
      dreamMechanism: director.dreamMechanism?.name ?? "",
      chosenStructure: playableStructure,
      whyThisStructure: director.structureIntent?.why || director.structureIntent?.sceneCountReason || "Structure follows the dream's own spatial progression.",
      readabilityStrategy: {
        playerWhere: director.readabilityStrategy?.playerWhere ?? "",
        mainSpatialRead: director.readabilityStrategy?.mainSpatialRead ?? "",
        mustRecognize: director.readabilityStrategy?.mustRecognize ?? [],
        scaleStrategy: director.readabilityStrategy?.scaleStrategy ?? "",
        scaleReference: director.readabilityStrategy?.scaleReference ?? [],
        visualReadingOrder: director.readabilityStrategy?.visualReadingOrder ?? [],
      },
      changeOrganization: director.changeOrganization ?? {},
      experienceDensity: director.experienceDensity ?? {},
      bestWorldResponse: {
        sceneId: scenes[0]?.id ?? "",
        trigger: progression[0]?.stateFlag ?? "",
        playerAction: progression[0]?.action ?? "",
        visibleResponse: progression[0]?.visibleChange ?? "",
        whyItWorked: director.reviewCard?.bestWorldResponse ?? director.reviewCard?.bestSceneMutation ?? "",
      },
      bestSceneMutation: {
        sceneId: scenes[0]?.id ?? "",
        trigger: progression[0]?.stateFlag ?? "",
        before: progression[0]?.action ?? "",
        after: progression[0]?.visibleChange ?? "",
        whyItWorked: director.reviewCard?.bestWorldResponse ?? director.reviewCard?.bestSceneMutation ?? "",
      },
      weakPoint: {
        sceneId: scenes[scenes.length - 1]?.id ?? "",
        problem: director.reviewCard?.weakPoint ?? "",
        fix: "If fatal, repair only the generated dream module once; if the direction is weak, regenerate from the director or improve the prompt pack.",
      },
      extensionCapabilities: effects.map((effect) => effect.id ?? effect.visualJob ?? "").filter(Boolean),
      engineNeeds: [],
      reusableLessons: [],
      doNotOvergeneralize: [director.reviewCard?.doNotOvergeneralize ?? "Do not turn this dream into a fixed template."],
    },
  };
}

function inferPlayableStructure(director, scenes) {
  const lockedStructure = normalizeStructureIntent(director.structureIntent?.type);
  if (lockedStructure) {
    return lockedStructure;
  }
  const text = collectDirectorText(director, scenes);
  if (/\b(endless|infinite)\b|无尽|无限|永远|不停/.test(text)) {
    return "endless_loop";
  }
  if (/\bloop\b|循环|重复|反复|回到|原点|绕回/.test(text) || scenes.some((scene) => scene.role === "loop")) {
    return "loop";
  }
  if (/\bsandbox\b|漫游|探索|无目标|停留/.test(text) || scenes.some((scene) => scene.role === "sandbox")) {
    return "sandbox";
  }
  if (scenes.length > 1) {
    return "multi";
  }
  return "single";
}

function inferPlayableClosure(director, scenes) {
  const lockedClosure = normalizeClosureIntent(director.closureIntent?.type);
  if (lockedClosure) {
    return {
      type: lockedClosure,
      intent: director.closureIntent?.intent || director.closureIntent?.finalRead || "形成可读的梦境状态。",
    };
  }
  const structure = inferPlayableStructure(director, scenes);
  const lastScene = scenes.length > 0 ? scenes[scenes.length - 1] : {};
  const lastInteraction = lastScene.mainInteraction ?? {};
  const primaryResponse = director.primaryResponseUnit ?? director.heroMoment ?? {};
  const intent =
    lastInteraction.stateAfterOrLoop ||
    lastInteraction.playableConsequence ||
    lastInteraction.persistentChange ||
    lastInteraction.after ||
    primaryResponse.stateAfterOrLoop ||
    primaryResponse.afterRead ||
    "形成可读的梦境状态。";

  if (structure === "endless_loop") {
    return { type: "endless", intent };
  }
  if (structure === "loop") {
    return { type: "loop", intent };
  }
  if (structure === "sandbox") {
    return { type: "sandbox", intent };
  }
  // Fallback only. Director closureIntent can still lock loop/endless/sandbox.
  return { type: "terminal", intent };
}

function normalizeStructureIntent(value) {
  if (!value) {
    return null;
  }
  const normalized = String(value).trim();
  if (["single", "multi", "transform", "loop", "endless_loop", "sandbox"].includes(normalized)) {
    return normalized;
  }
  return null;
}

function normalizeClosureIntent(value) {
  if (!value) {
    return null;
  }
  const normalized = String(value).trim();
  if (["terminal", "loop", "endless", "sandbox"].includes(normalized)) {
    return normalized;
  }
  if (normalized === "endless_loop") {
    return "endless";
  }
  return null;
}

function collectDirectorText(director, scenes) {
  const parts = [
    director.qualityThesis,
    director.dreamMechanism?.name,
    director.dreamMechanism?.playerOperates,
    director.dreamMechanism?.worldResponse,
    director.dreamMechanism?.worldRuleChanged,
    director.continuityStrategy?.mode,
    director.continuityStrategy?.coreSpace,
    director.continuityStrategy?.phaseVsSceneReason,
    director.spatialSystemRecipe?.frame,
    director.spatialSystemRecipe?.inside,
    director.spatialSystemRecipe?.outside,
    director.spatialSystemRecipe?.occlusion,
    director.primaryResponseUnit?.trigger,
    director.primaryResponseUnit?.stateAfterOrLoop,
    director.heroMoment?.trigger,
    director.heroMoment?.afterRead,
  ];
  if (Array.isArray(director.spatialSystemRecipe?.appliesTo)) {
    parts.push(...director.spatialSystemRecipe.appliesTo);
  }
  if (Array.isArray(director.spatialSystemRecipe?.movingParts)) {
    parts.push(...director.spatialSystemRecipe.movingParts);
  }
  if (Array.isArray(director.motionPlan)) {
    for (const motion of director.motionPlan) {
      parts.push(motion.trigger, motion.movingSubject, motion.pathOrChange, motion.timing, motion.resultingState);
      if (Array.isArray(motion.readableFrames)) {
        parts.push(...motion.readableFrames);
      }
    }
  }
  if (director.playableSpacePlan) {
    parts.push(
      director.playableSpacePlan.why,
      director.playableSpacePlan.beforeCarrier,
      director.playableSpacePlan.originSurface,
      director.playableSpacePlan.visualCollisionMapping,
      director.playableSpacePlan.afterAffordance,
      director.playableSpacePlan.playerRoute,
      director.playableSpacePlan.nextInteractionPosition,
    );
    if (Array.isArray(director.playableSpacePlan.continuousGrowthFrames)) {
      parts.push(...director.playableSpacePlan.continuousGrowthFrames);
    }
  }
  for (const scene of scenes) {
    parts.push(
      scene.role,
      scene.space,
      scene.firstRead,
      scene.largestShape,
      scene.mainInteraction?.worldResponse,
      scene.mainInteraction?.stateAfterOrLoop,
      scene.mainInteraction?.playableConsequence,
      scene.mainInteraction?.after,
      scene.mainInteraction?.persistentChange,
    );
  }
  return parts.filter(Boolean).join(" ").toLowerCase();
}

function isSameCoreSpaceContinuity(continuity) {
  const mode = String(continuity?.mode ?? "");
  const guidance = String(continuity?.levelCountGuidance ?? "");
  return (
    ["same_core_space_stateful", "fixed_viewpoint_with_external_motion", "looping_core_space"].includes(mode) ||
    guidance === "one_level_preferred"
  );
}

function isThresholdViewpointShift(continuity) {
  return String(continuity?.mode ?? "") === "threshold_viewpoint_shift";
}

function hasSpatialSystemRecipe(recipe) {
  if (!recipe || typeof recipe !== "object") {
    return false;
  }
  const appliesTo = Array.isArray(recipe.appliesTo) ? recipe.appliesTo.map((item) => String(item).toLowerCase()) : [];
  const hasTarget = appliesTo.some((item) => item && item !== "none");
  return hasTarget && Boolean(recipe.frame || recipe.inside || recipe.outside || recipe.occlusion || recipe.movingParts);
}

function hasHeroCompositor(compositor) {
  return Boolean(compositor && typeof compositor === "object" && compositor.needed === true && compositor.spriteId);
}

function needsSpatialSystemRecipe(text) {
  return /elevator|bus|vehicle|door|window|room|corridor|gap|cabin|电梯|公交|巴士|车厢|车辆|门|窗|房间|休息室|走廊|缝|楼间|楼缝|轿厢/.test(text);
}

function needsThresholdViewpoint(text) {
  return /doorframe|door frame|window|mirror|photo|surface|threshold|pier|dock|lighthouse|black sea|behind the door|through the gap|门框|门缝|窗外|镜中|镜子|照片|水面|码头|灯塔|黑色海面|门后|缝里|框/.test(text);
}

function needsMotionPlan(progression, text) {
  const responseModes = progression.map((step) => String(step.responseMode ?? "")).join(" ");
  return /motion|transformation|space_rewrite|background_dynamic|group_behavior|control_state|移动|走|经过|打开|吐烟|烟|推进|倒下|撤回|显影|转头|靠近|远去|飞走|scroll|open|walk|reveal|collapse|rewind/.test(
    `${responseModes} ${text}`,
  );
}

function needsParentLocalAnchoring(text) {
  return /clock|hand|drawer|shelf|book|bookcase|door|window|vehicle|bus|elevator|cabin|body|giant|eye|hair|floor|frame|钟|指针|抽屉|把手|书架|书|门|窗|车|电梯|轿厢|身体|巨人|眼睛|头发|地板/.test(text);
}

function needsWalkableSpacePlan(text, playableSpacePlan) {
  if (playableSpacePlan?.needed === true) {
    return true;
  }
  return /walkable|traversable|climb|stand on|step onto|stair|stairs|path|bridge|ledge|raised floor|route|new reachable|走上|可走|站上|阶梯|楼梯|路|桥|窗台|门槛|可达/.test(text);
}

function hasParentLocalAnchorSignal(source) {
  return /(?:clock|face|drawer|shelf|bookcase|door|window|vehicle|bus|elevator|cabin|body|giant|frame|parent|carrier|anchor)[A-Za-z0-9_]*(?:Rect|Box|Frame|Bounds|Center|Origin|Base|Cx|Cy)|(?:centerX|centerY|originX|originY|anchorX|anchorY)\b/i.test(source);
}

function applyMechanicalGameSpecFixes(source) {
  return addMissingInteractionTransitionDelays(
    removeUndefinedNextLevelIds(
      removeDisabledNextLevelExits(removeSelfLockedVisibleWhenFlags(addMissingInteractionRepeatMessages(ensureTrailingNewline(source)))),
    ),
  )
    .replace(/\bstars\s*:\s*true\b/g, "stars: 0")
    .replace(/\bstars\s*:\s*false\b/g, "stars: 0");
}

function removeSelfLockedVisibleWhenFlags(source) {
  const removals = [];
  const visibleFlagPattern = /\n(\s*)visibleWhenFlag\s*:\s*(["'])([^"']+)\2,\s*/g;
  for (const match of source.matchAll(visibleFlagPattern)) {
    const block = findEnclosingBraceBlock(source, match.index + match[0].length);
    if (!block) {
      continue;
    }
    const blockText = source.slice(block.start, block.end);
    const triggerPattern = new RegExp(`\\binteraction\\s*:\\s*\\{[\\s\\S]*?\\btriggerFlag\\s*:\\s*["']${escapeRegExp(match[3])}["']`, "u");
    if (triggerPattern.test(blockText)) {
      removals.push([match.index, match.index + match[0].length]);
    }
  }
  return removeSourceRanges(source, removals);
}

function removeDisabledNextLevelExits(source) {
  return source.replace(/(exit\s*:\s*\{[\s\S]{0,240}?)\n\s*disabled\s*:\s*true,\s*([\s\S]{0,240}?nextLevelId\s*:)/g, "$1\n$2");
}

function removeUndefinedNextLevelIds(source) {
  return source.replace(/\s*nextLevelId\s*:\s*undefined\s*,?/g, "");
}

function applyMechanicalExtensionFixes(source) {
  return ensureTrailingNewline(source)
    .replace(/:\s*\(\{\s*context\s*\}\)\s*=>/g, ": (context) =>")
    .replace(/getActionLabel:\s*\(\{\s*object\s*\}\)\s*=>\s*\{/g, "getActionLabel: (object) => {")
    .replace(/getActionLabel:\s*\(\{\s*actionId\s*\}\)\s*=>\s*\{/g, "getActionLabel: (object) => {\n    const actionId = object.id;")
    .replace(/getActionLabel:\s*\(\s*action\s*\)\s*=>\s*\{\s*\n\s*const\s+key\s*=\s*action\.object\?\.id\s*\?\?\s*action\.object\?\.sprite\s*\?\?\s*"";/g, 'getActionLabel: (object) => {\n    const key = object.id ?? object.sprite ?? "";')
    .replace(/=>\s*<([a-z][A-Za-z0-9_]*)\s+\{\.\.\.context\}\s*\/>/g, "=> $1(context)");
}

function addMissingInteractionRepeatMessages(source) {
  const withRepeatCommas = source.replace(/(\n\s*message\s*:\s*(["'`][^\n]*?["'`]))\s*\n(\s*repeatMessage\s*:)/g, "$1,\n$3");
  return withRepeatCommas.replace(/(\binteraction\s*:\s*\{)([^{}]*?)(\})/g, (match, start, body, end) => {
    if (/\brepeatMessage\s*:/.test(body)) {
      return match;
    }
    const messageMatch = body.match(/(\s*)message\s*:\s*(["'`][^\n]*?["'`])\s*,?/);
    if (!messageMatch) {
      return match;
    }
    const isMultiline = body.includes("\n");
    const repeatLine = isMultiline ? messageMatch[1] + "repeatMessage: " + messageMatch[2] + "," : " repeatMessage: " + messageMatch[2] + ",";
    const normalizedMessageLine = /,\s*$/u.test(messageMatch[0]) ? messageMatch[0] : messageMatch[0].trimEnd() + ",";
    const separator = isMultiline ? "" : " ";
    return start + body.replace(messageMatch[0], normalizedMessageLine + separator + repeatLine) + end;
  });
}

function addMissingInteractionTransitionDelays(source) {
  return source.replace(/(\binteraction\s*:\s*\{)([^{}]*?)(\})/g, (match, start, body, end) => {
    if (!/\bnextLevelId\s*:/.test(body) || /\btransitionDelayMs\s*:/.test(body)) {
      return match;
    }
    const nextLevelMatch = body.match(/(\s*)nextLevelId\s*:/);
    if (!nextLevelMatch) {
      return match;
    }
    const transitionLine = body.includes("\n") ? nextLevelMatch[1] + "transitionDelayMs: 2400," : " transitionDelayMs: 2400,";
    return start + body.replace(nextLevelMatch[0], transitionLine + nextLevelMatch[0]) + end;
  });
}

function countDeclaredLevels(source) {
  return Array.from(source.matchAll(/\n\s*\{\n\s*id\s*:\s*["'][^"']+["']\s*,\s*\n\s*name\s*:/g)).length;
}

function countSpriteObjects(source, spriteId) {
  return Array.from(source.matchAll(new RegExp(`\\bsprite\\s*:\\s*["']${escapeRegExp(spriteId)}["']`, "g"))).length;
}

function countVisibleObjects(source) {
  const objectBlocks = Array.from(source.matchAll(/\n\s*\{\n\s*id\s*:\s*["'][^"']+["'][\s\S]*?\n\s*\},?/g)).map((match) => match[0]);
  return objectBlocks.filter((block) => /\bsprite\s*:/.test(block) && !/_hotspot["']/.test(block) && !/\bvisibleWhenFlag\s*:\s*["']never_visible["']/.test(block)).length;
}

function findExtraVisibleSpritesForHeroCompositor(source, compositorSpriteId) {
  const objectBlocks = Array.from(source.matchAll(/\n\s*\{\n\s*id\s*:\s*["'][^"']+["'][\s\S]*?\n\s*\},?/g)).map((match) => match[0]);
  const sprites = [];
  for (const block of objectBlocks) {
    const spriteMatch = block.match(/\bsprite\s*:\s*["']([^"']+)["']/);
    if (!spriteMatch) {
      continue;
    }
    const sprite = spriteMatch[1];
    if (sprite === compositorSpriteId || sprite.includes("_hotspot")) {
      continue;
    }
    sprites.push(sprite);
  }
  return Array.from(new Set(sprites));
}

function validateGameSpecSource(source, { director } = {}) {
  const fatal = [];
  const warnings = [];
  const directorContinuity = director?.continuityStrategy ?? {};
  if (!source.includes(exactGameSpecImport)) {
    fatal.push("gameSpecSource must use the exact PixelDreamV2 import path");
  }
  if (!/\bexport\s+const\s+gameSpec\s*:\s*PixelDreamV2GameSpec\b/.test(source)) {
    fatal.push("gameSpecSource must export const gameSpec: PixelDreamV2GameSpec");
  }
  if (!/\bplayer\s*:\s*\{[\s\S]*?\bstartLevelId\s*:/.test(source)) {
    fatal.push("gameSpecSource player must include startLevelId");
  }
  if (/\bstars\s*:\s*(true|false)\b/.test(source)) {
    fatal.push("background.stars must be a number, not boolean");
  }
  const selfLockedInteractions = findSelfLockedObjectFlags(source);
  if (selfLockedInteractions.length > 0) {
    fatal.push("an object cannot be visibleWhenFlag-locked by the same flag its own interaction triggers");
  }
  const objectLevelRequiresFlags = findObjectLevelRequiresFlags(source);
  if (objectLevelRequiresFlags.length > 0) {
    fatal.push(`requiresFlag/requiresMessage belongs inside interaction or exit, not directly on objects: ${objectLevelRequiresFlags.join(", ")}`);
  }
  if (/exit\s*:\s*\{[\s\S]{0,240}?disabled\s*:\s*true[\s\S]{0,240}?nextLevelId\s*:/.test(source)) {
    fatal.push("an exit with nextLevelId must not be disabled:true; use requiresFlag instead");
  }
  const producedFlags = new Set(extractQuotedValues(source, /\binteraction\s*:\s*\{[\s\S]{0,520}?\btriggerFlag\s*:\s*"([^"]+)"/g));
  const consumedFlags = Array.from(
    new Set(extractQuotedValues(source, /\b(?:visibleWhenFlag|hiddenWhenFlag|requiresFlag)\s*:\s*"([^"]+)"/g)),
  );
  const missingFlags = consumedFlags.filter((flag) => !producedFlags.has(flag));
  if (missingFlags.length > 0) {
    fatal.push(`state flags must be produced by reachable interactions: ${missingFlags.join(", ")}`);
  }
  const levelSizeMatches = Array.from(source.matchAll(/\bwidth\s*:\s*(\d+)\s*,\s*\n\s*groundY\s*:\s*(\d+)/g));
  if (levelSizeMatches.length === 0) {
    fatal.push("gameSpecSource must visibly declare each level width followed by groundY");
  }
  const undersizedLevels = levelSizeMatches
    .map((match) => ({ width: Number(match[1]), groundY: Number(match[2]) }))
    .filter((size) => size.width < 900 || size.groundY < 320);
  if (undersizedLevels.length > 0) {
    fatal.push(
      `gameSpecSource uses tiny grid coordinates; expected v2 pixel coordinates around width 960-1800 and groundY 400-450. Bad sizes: ${undersizedLevels
        .map((size) => `width ${size.width}, groundY ${size.groundY}`)
        .join("; ")}`,
    );
  }
  const forbidden = forbiddenGameSpecFields.filter((field) => new RegExp(`\\b${field}\\s*:`, "u").test(source));
  if (forbidden.length > 0) {
    fatal.push(`gameSpecSource contains forbidden old/schema fields: ${forbidden.join(", ")}`);
  }
  validateForbiddenSourceScope(source, "gameSpecSource", fatal);
  const levelCount = countDeclaredLevels(source);
  const directorText = collectDirectorText(director ?? {}, Array.isArray(director?.scenes) ? director.scenes : []);
  if (!/nextLevelId\s*:/.test(source) && levelCount > 1 && !isSameCoreSpaceContinuity(directorContinuity)) {
    warnings.push("gameSpecSource has no object/exit nextLevelId; verify progression is intentional");
  }
  if (isSameCoreSpaceContinuity(directorContinuity) && levelCount > 1) {
    warnings.push("gameSpecSource declares multiple levels while director continuity prefers one core space; verify levels are true location changes, not phases");
  }
  if (isThresholdViewpointShift(directorContinuity) && levelCount === 1) {
    warnings.push("gameSpecSource keeps threshold_viewpoint_shift in one level; verify the boundary environment is visually large enough and not reduced to a small effect");
  }
  if (isThresholdViewpointShift(directorContinuity) && levelCount > 1 && !/(doorframe|window|mirror|photo|frame|edge|room|library|threshold|门框|窗|镜|照片|边缘|房间|图书馆|阅览室|阈限)/i.test(source)) {
    warnings.push("threshold_viewpoint_shift levels may lack source-space evidence; keep the boundary frame or previous-space anchors visible");
  }
  if (hasSpatialSystemRecipe(director?.spatialSystemRecipe) && !/(frame|door|window|cabin|panel|mask|occlusion|门框|门板|窗|车厢|轿厢|遮挡|缝|黑暗)/i.test(source)) {
    warnings.push("gameSpecSource may not allocate recognizable frame/inside/outside/occlusion objects for spatialSystemRecipe");
  }
  if (needsWalkableSpacePlan(directorText, director?.playableSpacePlan) && !/\bwalkableZones\s*:/.test(source)) {
    warnings.push("director suggests transformed playable space, but gameSpecSource has no walkableZones; verify this is intentionally visual-only");
  }
  if (/\bwalkableZones\s*:/.test(source) && !/\bvisibleWhenFlag\s*:/.test(source)) {
    warnings.push("gameSpecSource uses walkableZones without visibleWhenFlag; verify the route should be walkable before any transformation");
  }
  if (/\bwalkableZones\s*:[\s\S]*\bid\s*:\s*["'][^"']*(?:key|step|stair)[^"']*["'][\s\S]{0,180}?\bendY\s*:/.test(source)) {
    warnings.push("key/stair walkableZones use endY; discrete treads usually need flat zones with no endY so the player stands on visible blocks");
  }
  const effectBlocks = Array.from(source.matchAll(/\beffects\s*:\s*\[([\s\S]*?)\]\s*,\s*\bcollectibles\s*:/g)).map((match) => match[1]);
  if (effectBlocks.some((block) => /\blayer\s*:\s*["']world["']/.test(block))) {
    fatal.push("effect.layer must be backdrop or foreground; use object sprites for world-layer geometry");
  }
  if (hasHeroCompositor(director?.heroCompositor)) {
    const spriteId = director.heroCompositor.spriteId;
    const compositorObjectCount = countSpriteObjects(source, spriteId);
    if (compositorObjectCount === 0) {
      warnings.push(`gameSpecSource does not place heroCompositor sprite: ${spriteId}`);
    }
    const visibleObjectCount = countVisibleObjects(source);
    if (visibleObjectCount > 8) {
      warnings.push(`heroCompositor dream has many visible objects (${visibleObjectCount}); verify main visual is not fragmented`);
    }
    const extraVisibleSprites = findExtraVisibleSpritesForHeroCompositor(source, spriteId);
    if (extraVisibleSprites.length > 0) {
      warnings.push(`heroCompositor dream has non-hotspot visible sprites outside compositor: ${extraVisibleSprites.join(", ")}`);
    }
  }
  const interactionsMissingRepeat = Array.from(source.matchAll(/\binteraction\s*:\s*\{([^{}]*?)\}/g)).filter((match) => !/\brepeatMessage\s*:/.test(match[1]));
  if (interactionsMissingRepeat.length > 0) {
    fatal.push(`gameSpecSource has ${interactionsMissingRepeat.length} interaction block(s) missing repeatMessage`);
  }
  return { fatal, ok: fatal.length === 0, warnings };
}

function validateExtensionSource(source, { director, effectTypes, gameId, producedStateFlags, spriteIds, usesWalkableZones }) {
  const fatal = [];
  const warnings = [];
  for (const importLine of exactExtensionImports) {
    if (!source.includes(importLine)) {
      fatal.push(`extensionSource missing import: ${importLine}`);
    }
  }
  if (!/\bexport\s+const\s+dreamRendererExtension\s*:\s*DreamRendererExtension\b/.test(source)) {
    fatal.push("extensionSource must export const dreamRendererExtension: DreamRendererExtension");
  }
  if (!new RegExp(`\\bgameId\\s*:\\s*["']${escapeRegExp(gameId)}["']`).test(source)) {
    fatal.push(`extensionSource gameId must be ${gameId}`);
  }
  if (/\(\{\s*context\s*\}\)\s*=>/.test(source)) {
    fatal.push("extensionSource uses wrong renderer signature ({ context }) =>; use (context) =>");
  }
  if (/getActionLabel\s*:\s*\(\{\s*object\s*\}\)\s*=>/.test(source)) {
    fatal.push("extensionSource getActionLabel must use (object) =>, not ({ object }) =>");
  }
  if (!source.includes("helpers.rect(object.y, object.x, object.width, object.height, scale)")) {
    fatal.push("extensionSource object sprites must use helpers.rect(object.y, object.x, object.width, object.height, scale)");
  }
  if (!source.includes("helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)")) {
    fatal.push("extensionSource effects must use helpers.rect(effect.y, effect.x, effect.width, effect.height, scale)");
  }
  if (!/\bobject\.width\b/.test(source) || !/\bobject\.height\b/.test(source)) {
    fatal.push("extensionSource must use object.width and object.height inside sprite renderers so art follows narrative scaleIntent");
  }
  if (!/\beffect\.width\b/.test(source) || !/\beffect\.height\b/.test(source)) {
    fatal.push("extensionSource must use effect.width and effect.height inside effect renderers so transformations fill their intended frame");
  }
  for (const spriteId of spriteIds) {
    if (!source.includes(spriteId)) {
      fatal.push(`extensionSource does not mention sprite id: ${spriteId}`);
    }
  }
  for (const effectType of effectTypes) {
    if (!source.includes(effectType)) {
      fatal.push(`extensionSource does not mention effect type: ${effectType}`);
    }
  }
  const directorText = collectDirectorText(director ?? {}, Array.isArray(director?.scenes) ? director.scenes : []);
  if (needsParentLocalAnchoring(directorText) && !hasParentLocalAnchorSignal(source)) {
    warnings.push("extensionSource may lack explicit parent-local anchors; child motion can drift if clock hands, drawer handles, books, doors, windows, figures, or giant features are not computed from parent frames");
  }
  const motionPlan = Array.isArray(director?.motionPlan) ? director.motionPlan : [];
  if (motionPlan.length > 0 && !/\bactiveFlags\b|\bflagAge\b/.test(source)) {
    warnings.push("extensionSource has director.motionPlan but does not use activeFlags/flagAge for time-based response");
  }
  if (/\bflagAge\b[\s\S]{0,520}return\s+typeof\s+\w+\s*===\s*["']number["']\s*\?\s*\w+\s*:/.test(source)) {
    warnings.push("extensionSource flagAge may return the stored timestamp directly instead of context.now - startedAt");
  }
  const producedFlagSet = new Set(producedStateFlags ?? []);
  const ageFlags = extractQuotedValues(source, /\bflagAge\s*\([^,]+,\s*"([^"]+)"\s*\)/g);
  const missingAgeFlags = Array.from(new Set(ageFlags)).filter((flag) => producedFlagSet.size > 0 && !producedFlagSet.has(flag));
  if (missingAgeFlags.length > 0) {
    warnings.push(`extensionSource reads flagAge for flags not produced by GameSpec interactions: ${missingAgeFlags.join(", ")}`);
  }
  if (hasSpatialSystemRecipe(director?.spatialSystemRecipe) && !/(overflow\s*:\s*["']hidden|clip|mask|occlusion|frame|door|window|cabin|门框|窗框|遮挡|轿厢|车厢|缝)/i.test(source)) {
    warnings.push("extensionSource may not render spatialSystemRecipe as a framed/occluded spatial system");
  }
  if (usesWalkableZones && !/\bwalkableZones\b/.test(source)) {
    fatal.push("gameSpecSource uses walkableZones; extensionSource must read level.walkableZones so visual surfaces align with collision");
  }
  if (usesWalkableZones && !/\b\w+\.x\s*-\s*object\.x\b/.test(source)) {
    fatal.push("extensionSource draws walkableZones inside object sprites without converting world x to local x; use z.x - object.x");
  }
  if (usesWalkableZones && !/\b\w+\.y\s*-\s*object\.y\b/.test(source)) {
    fatal.push("extensionSource draws walkableZones inside object sprites without converting world y to local y; use z.y - object.y");
  }
  if (usesWalkableZones && !/(?:origin|seam|carrier|source|touch|overlap|from|root|emerge|grow|unfold|stretch|缝|源|承载|连接|贴合|长出|展开|伸出)/i.test(source)) {
    warnings.push("extensionSource draws walkableZones but may not explicitly render the source-carrier origin seam; verify the visible route is not detached from the dream object");
  }
  if (usesWalkableZones && /\.endY\b/.test(source) && !/\.endY\s*\?\?/.test(source)) {
    fatal.push("extensionSource reads optional walkable zone endY without a fallback; use z.endY ?? z.y before arithmetic");
  }
  if (hasHeroCompositor(director?.heroCompositor)) {
    const spriteId = director.heroCompositor.spriteId;
    if (!source.includes(spriteId)) {
      warnings.push(`extensionSource does not explicitly implement heroCompositor sprite: ${spriteId}`);
    }
    if (!/overflow\s*:\s*["']hidden["']/.test(source)) {
      warnings.push("extensionSource has heroCompositor but no overflow:hidden clipping for the main spatial system");
    }
  }
  if (!/getActionLabel\s*:/.test(source)) {
    warnings.push("extensionSource has no custom getActionLabel");
  }
  validateForbiddenSourceScope(source, "extensionSource", fatal);
  return { fatal, ok: fatal.length === 0, warnings };
}

function validateForbiddenSourceScope(source, label, fatal) {
  for (const rule of forbiddenSourcePatterns) {
    if (rule.pattern.test(source)) {
      fatal.push(`${label}: ${rule.message}`);
    }
  }
}

function readDreamText(args) {
  if (args.dreamFile) {
    const dreamPath = path.resolve(process.cwd(), args.dreamFile);
    return fs.readFileSync(dreamPath, "utf8").trim();
  }
  if (args.dream) {
    return String(args.dream).trim();
  }
  throw new Error("Provide --dream or --dream-file");
}

function requireSlug(value) {
  const slug = requireValue(value, "--slug");
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("--slug must use lowercase kebab-case and start with a letter");
  }
  return slug;
}

function requireValue(value, name) {
  const text = String(value ?? "").trim();
  if (!text) {
    throw new Error(`${name} is required`);
  }
  return text;
}

function extractJsonObjectText(text) {
  const trimmed = String(text ?? "").trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/u);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  throw new Error("No JSON object found in model content.");
}

function extractQuotedValues(source, regex) {
  return Array.from(new Set(Array.from(source.matchAll(regex)).map((match) => match[1]).filter(Boolean)));
}

function findSelfLockedObjectFlags(source) {
  const result = [];
  const visibleFlagPattern = /\bvisibleWhenFlag\s*:\s*(["'])([^"']+)\1/g;
  for (const match of source.matchAll(visibleFlagPattern)) {
    const block = findEnclosingBraceBlock(source, match.index);
    if (!block) {
      continue;
    }
    const blockText = source.slice(block.start, block.end);
    const triggerPattern = new RegExp(`\\binteraction\\s*:\\s*\\{[\\s\\S]*?\\btriggerFlag\\s*:\\s*["']${escapeRegExp(match[2])}["']`, "u");
    if (triggerPattern.test(blockText)) {
      result.push(match[2]);
    }
  }
  return result;
}

function findObjectLevelRequiresFlags(source) {
  const result = [];
  for (const match of source.matchAll(/\brequiresFlag\s*:\s*(["'])([^"']+)\1/g)) {
    const block = findEnclosingBraceBlock(source, match.index);
    if (!block) {
      continue;
    }
    const blockText = source.slice(block.start, block.end);
    if (/\bsprite\s*:/.test(blockText)) {
      result.push(match[2]);
    }
  }
  return Array.from(new Set(result));
}

function findEnclosingBraceBlock(source, index) {
  let nestedClosings = 0;
  let start = -1;
  for (let cursor = index; cursor >= 0; cursor -= 1) {
    const char = source[cursor];
    if (char === "}") {
      nestedClosings += 1;
    } else if (char === "{") {
      if (nestedClosings === 0) {
        start = cursor;
        break;
      }
      nestedClosings -= 1;
    }
  }
  if (start < 0) {
    return null;
  }

  let depth = 0;
  for (let cursor = start; cursor < source.length; cursor += 1) {
    const char = source[cursor];
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return { start, end: cursor + 1 };
      }
    }
  }
  return null;
}

function removeSourceRanges(source, ranges) {
  if (ranges.length === 0) {
    return source;
  }
  const sortedRanges = ranges
    .slice()
    .sort((left, right) => left[0] - right[0])
    .filter((range, index, sorted) => index === 0 || range[0] >= sorted[index - 1][1]);
  let output = "";
  let cursor = 0;
  for (const [start, end] of sortedRanges) {
    output += source.slice(cursor, start);
    cursor = end;
  }
  return output + source.slice(cursor);
}

function assertSourceString(value, name) {
  if (typeof value !== "string" || value.length < 1000) {
    throw new Error(`${name} is missing or too short`);
  }
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function runCommand(command, args) {
  console.log(`dream-game: ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, {
    cwd: repoRoot,
    encoding: "utf8",
    shell: process.platform === "win32",
    stdio: "inherit",
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status}`);
  }
}

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.floor(parsed);
}

function readBoolean(value) {
  return /^(1|true|yes|on)$/iu.test(String(value ?? "").trim());
}

function normalizeQualityMode(value) {
  const normalized = String(value ?? "stable").trim().toLowerCase();
  if (!normalized || normalized === "stable" || normalized === "compact") {
    return "stable";
  }
  if (normalized === "full" || normalized === "rich") {
    return "full";
  }
  throw new Error("--quality must be stable or full");
}

function buildQualityOverrideBlock(qualityMode, stage) {
  if (qualityMode !== "full") {
    return "";
  }
  const common = [
    "",
    "Experimental full-quality streaming mode:",
    "- Use the extra output budget for clearer dream-specific visuals, readable scale, layered scene art, and visible response motion.",
    "- Do not add filler interactions, generic particles, generic portals, or extra scenes just because budget is larger.",
    "- Keep the shared runtime contract unchanged; richness must come from the generated GameSpec and dream-specific extension only.",
  ];
  if (stage === "director") {
    common.push(
      "- You may plan 8-12 custom sprites and 5-8 custom effects when the dream genuinely needs them.",
      "- Prioritize response units with staged motion or spatial transformation over one-step background swaps.",
    );
  }
  if (stage === "gameSpec") {
    common.push(
      "- You may use a denser object layout, more parallax layers, and wider levels up to about 2200 px when it improves readability.",
      "- Preserve reachability: every required state must come from a visible interaction in the same playable path.",
    );
  }
  if (stage === "extension") {
    common.push(
      "- You may write richer shared sprite/effect helpers and source up to about 820 lines if needed.",
      "- Use object/effect width and height to make hero-scale forms legible; animate meaningful parts, not only overlays.",
    );
  }
  common.push("");
  return common.join("\n");
}

function ensureTrailingNewline(value) {
  return value.endsWith("\n") ? value : `${value}\n`;
}

function toLowerCamel(value) {
  return value.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
