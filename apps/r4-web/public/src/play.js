import { apiGet } from "./api.js";
import { requireSession, signOut } from "./supabase.js";
import { CanvasBackend } from "../vendor/r4-runtime/backends/canvas/canvas-backend.js";
import { updateVisualReactions } from "../vendor/r4-runtime/capabilities/visual-reactions.js";
import { createInput } from "../vendor/r4-runtime/runtime/input.js";
import { initializeDreamInsights } from "../vendor/r4-runtime/runtime/insights.js";
import { createGameLoop } from "../vendor/r4-runtime/runtime/loop.js";
import {
  loadPlayerSkinDefinition,
  resolvePlayerSkinId,
  resolvePlayerSkinParts,
} from "../vendor/r4-runtime/runtime/player-skin-host.js";
import { createWorld } from "../vendor/r4-runtime/runtime/world.js";
import { validateR4Spec } from "../vendor/r4-runtime/schema/validate-r4.js";

const params = new URLSearchParams(window.location.search);
const dreamId = params.get("dreamId");
const cacheBust = params.get("t") || String(Date.now());
const DREAM_REFRESH_INTERVAL_MS = 10000;

const canvas = document.querySelector("#game");
const playerEmptyEl = document.querySelector("#player-empty");
const runtimeStatusEl = document.querySelector("#runtime-status");
const titleEl = document.querySelector("#dream-title");
const statusEl = document.querySelector("#dream-status");
const rawDreamEl = document.querySelector("#raw-dream");
const normalizedDreamEl = document.querySelector("#normalized-dream");
const readingSummaryEl = document.querySelector("#reading-summary");
const readingInterpretationEl = document.querySelector("#reading-interpretation");
const tagListEl = document.querySelector("#tag-list");
const briefJsonEl = document.querySelector("#brief-json");
const bundleEl = document.querySelector("#bundle-status");

let activeLoop = null;
let activeInput = null;
let dreamRefreshTimer = 0;

document.querySelector("#sign-out").addEventListener("click", signOut);
canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));

const session = await requireSession();
if (session) {
  if (!dreamId) {
    renderError("缺少 dreamId。");
  } else {
    await loadAndRenderDream();
  }
}

async function loadAndRenderDream() {
  try {
    const response = await apiGet(`/api/dreams/${encodeURIComponent(dreamId)}`);
    await renderDream(response.dream);
  } catch (error) {
    renderError(error.message || "读取梦境失败。");
  }
}

async function renderDream(dream) {
  clearDreamRefresh();

  const brief = dream.brief_json && typeof dream.brief_json === "object" ? dream.brief_json : {};
  const reading = brief.reading || {};
  const tags = brief.tags || {};

  titleEl.textContent = dream.title || "未命名梦境";
  statusEl.textContent = [dream.status, dream.input_type].filter(Boolean).join(" / ");
  rawDreamEl.textContent = dream.raw_dream || "暂无原始文本。";
  normalizedDreamEl.textContent = dream.normalized_dream || brief.normalizedDream || "暂无整理文本。";
  readingSummaryEl.textContent = reading.summary || "暂无摘要。";
  readingInterpretationEl.textContent = reading.interpretationText || "暂无解读。";
  renderTags(tags);

  briefJsonEl.textContent = JSON.stringify(brief, null, 2);
  renderBundleStatus(dream);

  if (!dream.spec_json) {
    const failed = dream.status === "failed" || dream.status === "deleted";
    const message = failed
      ? (dream.error_message || "R4 游戏生成失败。")
      : "这个梦境还在生成 R4 游戏。";
    renderPlayerNotice(message);
    runtimeStatusEl.textContent = failed ? message : "等待 R4 bundle，将自动刷新。";
    if (!failed) {
      scheduleDreamRefresh();
    }
    return;
  }

  try {
    await startR4Dream(dream);
  } catch (error) {
    renderPlayerNotice(error.message || "R4 游戏启动失败。");
    runtimeStatusEl.textContent = error.message || "R4 游戏启动失败。";
  }
}

async function startR4Dream(dream) {
  stopActiveRuntime();

  const spec = dream.spec_json;
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new Error("R4 spec_json 格式不正确。");
  }

  const extension = dream.extension_source ? await loadExtensionFromSource(dream.extension_source) : null;
  const validation = getDisplayValidation(spec, extension);
  renderBundleStatus(dream, validation, extension);

  if (validation.errors.length > 0) {
    renderValidationFailure(validation);
    throw new Error(`R4 spec validation failed: ${validation.errors[0]}`);
  }

  const playerSkinId = resolvePlayerSkinId(params);
  const playerSkinParts = resolvePlayerSkinParts(params);
  const playerSkinDefinition = await loadPlayerSkinDefinition(playerSkinId, cacheBust, playerSkinParts);
  const world = createWorld(spec);
  initializeDreamInsights(world, dream.insights_json || null);
  const input = createInput(window);
  const backend = new CanvasBackend(canvas, {
    extension,
    playerSkinDefinition,
    playerSkinId: playerSkinDefinition.id,
  });
  const loop = createGameLoop({ world, input, backend, systems: [updateVisualReactions] });

  activeInput = input;
  activeLoop = loop;
  loop.start();

  playerEmptyEl.classList.add("hidden");
  runtimeStatusEl.textContent = `已启动 / ${validation.warnings.length} 条提示 / skin ${playerSkinDefinition.id}`;
  canvas.focus({ preventScroll: true });
}

async function loadExtensionFromSource(source) {
  const extensionSource = String(source || "").trim();
  if (!extensionSource) {
    return null;
  }

  const blobUrl = URL.createObjectURL(new Blob([extensionSource], { type: "text/javascript" }));
  try {
    const module = await import(blobUrl);
    const extension = module.dreamCanvasExtension || module.default || null;
    if (!extension || typeof extension !== "object" || Array.isArray(extension)) {
      throw new Error("extension_source 没有导出 dreamCanvasExtension。");
    }
    return extension;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

function stopActiveRuntime() {
  if (activeLoop) {
    activeLoop.stop();
    activeLoop = null;
  }
  if (activeInput) {
    activeInput.destroy();
    activeInput = null;
  }
}

function scheduleDreamRefresh() {
  clearDreamRefresh();
  dreamRefreshTimer = window.setTimeout(async () => {
    dreamRefreshTimer = 0;
    await loadAndRenderDream();
  }, DREAM_REFRESH_INTERVAL_MS);
}

function clearDreamRefresh() {
  if (dreamRefreshTimer) {
    window.clearTimeout(dreamRefreshTimer);
    dreamRefreshTimer = 0;
  }
}

function getDisplayValidation(spec, extension) {
  const validation = validateR4Spec(spec);
  if (!extension) {
    return validation;
  }

  return {
    errors: validation.errors,
    warnings: validation.warnings.filter((warning) => !isUnsupportedVisualHandledByExtension(warning, extension)),
  };
}

function isUnsupportedVisualHandledByExtension(warning, extension) {
  const match = warning.match(/^(.+?) uses unsupported visual type ([^;]+);/u);
  if (!match) {
    return false;
  }
  const entityId = match[1];
  const visualType = match[2];
  return Boolean(extension.entityDrawers?.[entityId] || extension.visualDrawers?.[visualType]);
}

function renderBundleStatus(dream, validation = null, extension = null) {
  bundleEl.textContent = JSON.stringify(
    {
      dreamId: dream.id,
      status: dream.status,
      hasSpecJson: Boolean(dream.spec_json),
      hasExtensionSource: Boolean(dream.extension_source),
      hasLoadedExtension: Boolean(extension),
      hasInsightsJson: Boolean(dream.insights_json),
      validationErrors: validation?.errors || [],
      validationWarnings: validation?.warnings || [],
    },
    null,
    2,
  );
}

function renderTags(tags) {
  const values = [
    ...(Array.isArray(tags.mood) ? tags.mood : []),
    ...(Array.isArray(tags.scene) ? tags.scene : []),
    ...(Array.isArray(tags.symbols) ? tags.symbols : []),
    ...(Array.isArray(tags.themes) ? tags.themes : []),
  ];

  tagListEl.replaceChildren();

  if (!values.length) {
    const empty = document.createElement("span");
    empty.className = "muted";
    empty.textContent = "暂无标签。";
    tagListEl.append(empty);
    return;
  }

  for (const value of [...new Set(values)]) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = value;
    tagListEl.append(tag);
  }
}

function renderValidationFailure(validation) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 spec validation failed", 24, 40);
  validation.errors.slice(0, 8).forEach((error, index) => ctx.fillText(error.slice(0, 100), 24, 76 + index * 22));
}

function renderPlayerNotice(message) {
  playerEmptyEl.textContent = message;
  playerEmptyEl.classList.remove("hidden");
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function renderError(message) {
  clearDreamRefresh();
  stopActiveRuntime();
  titleEl.textContent = "读取失败";
  statusEl.textContent = "";
  rawDreamEl.textContent = "";
  normalizedDreamEl.textContent = "";
  readingSummaryEl.textContent = "";
  readingInterpretationEl.textContent = "";
  tagListEl.textContent = "";
  briefJsonEl.textContent = message;
  bundleEl.textContent = message;
  runtimeStatusEl.textContent = message;
  renderPlayerNotice(message);
}
