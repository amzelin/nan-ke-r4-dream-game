import { apiDelete, apiGet } from "./api.js";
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
const TOUCH_DEVICE_QUERY = "(pointer: coarse)";
const LANDSCAPE_QUERY = "(orientation: landscape)";
const R4_CONTROL_BINDINGS = {
  moveLeft: { key: "a", code: "KeyA" },
  moveDown: { key: "s", code: "KeyS" },
  moveRight: { key: "d", code: "KeyD" },
  jump: { key: " ", code: "Space" },
  interact: { key: "e", code: "KeyE" },
};

const canvas = document.querySelector("#game");
const playerStageEl = document.querySelector(".player-stage");
const playerEmptyEl = document.querySelector("#player-empty");
const runtimeStatusEl = document.querySelector("#runtime-status");
const titleEl = document.querySelector("#dream-title");
const statusEl = document.querySelector("#dream-status");
const deleteDreamButton = document.querySelector("#delete-dream");
const rawDreamEl = document.querySelector("#raw-dream");
const normalizedDreamEl = document.querySelector("#normalized-dream");
const readingSummaryEl = document.querySelector("#reading-summary");
const readingInterpretationEl = document.querySelector("#reading-interpretation");
const tagListEl = document.querySelector("#tag-list");
const generationProgressEl = document.querySelector("#generation-progress");
const generationPhaseEl = document.querySelector("#generation-phase");
const generationPercentEl = document.querySelector("#generation-percent");
const generationRingPercentEl = document.querySelector("#generation-ring-percent");
const generationProgressFillEl = document.querySelector("#generation-progress-fill");
const generationLlmStatusEl = document.querySelector("#generation-llm-status");
const generationStepEls = new Map(
  [...document.querySelectorAll("[data-generation-step]")]
    .map((element) => [element.dataset.generationStep, element]),
);
const generationRingSegmentEls = new Map(
  [...document.querySelectorAll("[data-generation-ring-segment]")]
    .map((element) => [element.dataset.generationRingSegment, element]),
);
const orientationHintEl = document.querySelector("#orientation-hint");
const fullscreenPlayButton = document.querySelector("#fullscreen-play");
const touchControlsEl = document.querySelector("#touch-controls");

let activeLoop = null;
let activeInput = null;
let dreamRefreshTimer = 0;
let touchControlsReady = false;
const activeTouchActions = new Set();
const touchActionButtons = new Map();
const touchDeviceMedia = window.matchMedia(TOUCH_DEVICE_QUERY);
const landscapeMedia = window.matchMedia(LANDSCAPE_QUERY);

document.querySelector("#sign-out").addEventListener("click", signOut);
deleteDreamButton?.addEventListener("click", deleteCurrentDream);
canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));
initializePlaySelectionGuards();
initializeTouchControls();
initializeOrientationGuide();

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
    await renderDream(response.dream, Array.isArray(response.jobs) ? response.jobs : []);
  } catch (error) {
    renderError(error.message || "读取梦境失败。");
  }
}

async function renderDream(dream, jobs = []) {
  clearDreamRefresh();

  const brief = dream.brief_json && typeof dream.brief_json === "object" ? dream.brief_json : {};
  const reading = brief.reading || {};
  const tags = brief.tags || {};

  titleEl.textContent = dream.title || "未命名梦境";
  renderDreamStatusPills(dream.status, dream.input_type);
  rawDreamEl.textContent = dream.raw_dream || "暂无原始文本。";
  normalizedDreamEl.textContent = dream.normalized_dream || brief.normalizedDream || "暂无整理文本。";
  readingSummaryEl.textContent = reading.summary || "暂无摘要。";
  readingInterpretationEl.textContent = reading.interpretationText || "暂无解读。";
  renderTags(tags);

  renderGenerationProgress(dream, jobs);
  deleteDreamButton.disabled = dream.status === "deleted";

  if (dream.status === "failed" || dream.status === "deleted") {
    const message = dream.status === "deleted"
      ? "这个梦境已经被删除。"
      : getUserFacingFailureMessage(dream.error_message);
    renderPlayerNotice(message);
    runtimeStatusEl.textContent = message;
    return;
  }

  if (!dream.spec_json) {
    const message = "这个梦境还在成形，完成后会自动出现。";
    renderPlayerNotice(message);
    runtimeStatusEl.textContent = "页面会自动刷新。";
    scheduleDreamRefresh();
    return;
  }

  try {
    await startR4Dream(dream, jobs);
  } catch (error) {
    console.error(error);
    const message = "梦境画面暂时没有成功打开，请稍后再试。";
    renderPlayerNotice(message);
    runtimeStatusEl.textContent = message;
  }
}

async function deleteCurrentDream() {
  if (!dreamId || !deleteDreamButton) return;
  const confirmed = window.confirm("删除后，这个梦会从星图里移除。确定删除吗？");
  if (!confirmed) return;

  deleteDreamButton.disabled = true;
  const previousText = deleteDreamButton.textContent;
  deleteDreamButton.textContent = "删除中";
  try {
    stopActiveRuntime();
    await apiDelete(`/api/dreams/${encodeURIComponent(dreamId)}`);
    window.location.href = "./dreams.html";
  } catch (error) {
    deleteDreamButton.disabled = false;
    deleteDreamButton.textContent = previousText;
    renderError(error.message || "删除梦境失败。");
  }
}

async function startR4Dream(dream, jobs = []) {
  stopActiveRuntime();

  const spec = dream.spec_json;
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new Error("Dream spec is not a plain object.");
  }

  const extension = dream.extension_source ? await loadExtensionFromSource(dream.extension_source) : null;
  const validation = getDisplayValidation(spec, extension);

  if (validation.errors.length > 0) {
    console.warn("Dream validation failed", validation.errors);
    renderValidationFailure(validation);
    throw new Error(`Dream validation failed: ${validation.errors[0]}`);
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
  runtimeStatusEl.textContent = "已启动。";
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
      throw new Error("Dream extension did not export an object.");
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

function renderGenerationProgress(dream, jobs = []) {
  if (!generationProgressEl) {
    return;
  }

  const view = buildGenerationProgressView(dream, jobs);
  generationProgressEl.classList.toggle("is-error", view.tone === "error");
  generationProgressEl.classList.toggle("is-done", view.tone === "done");

  generationPhaseEl.textContent = view.phase;
  generationPercentEl.textContent = `${view.percent}%`;
  if (generationRingPercentEl) {
    generationRingPercentEl.textContent = `${view.percent}%`;
  }
  generationProgressFillEl.style.width = `${view.percent}%`;
  generationLlmStatusEl.textContent = view.detail;

  for (const [step, element] of generationStepEls) {
    element.dataset.state = view.steps[step] || "pending";
  }
  for (const [step, element] of generationRingSegmentEls) {
    element.dataset.state = view.steps[step] || "pending";
  }
}

function buildGenerationProgressView(dream, jobs = []) {
  const sortedJobs = [...jobs].sort((left, right) => {
    return Date.parse(right.created_at || "") - Date.parse(left.created_at || "");
  });
  const latestGameJob = sortedJobs.find((job) => job.stage === "game") || null;
  const latestInsightsJob = sortedJobs.find((job) => job.stage === "insights") || null;
  const phase = getJobTelemetry(latestGameJob)?.phase || "";
  const phaseText = describeTelemetryPhase(phase);
  const steps = buildGenerationStepStates(dream, latestGameJob, latestInsightsJob);

  if (dream.status === "failed" || dream.status === "deleted") {
    const failedJob = sortedJobs.find((job) => job.status === "failed") || latestGameJob || latestInsightsJob;
    return {
      detail: getUserFacingFailureMessage(failedJob?.error_message || dream.error_message),
      percent: 100,
      phase: dream.status === "deleted" ? "梦境已删除" : "生成失败",
      steps: markActiveStepError(steps, failedJob?.stage || "game"),
      tone: "error",
    };
  }

  if (dream.spec_json && dream.extension_source) {
    if (dream.insights_json) {
      return {
        detail: buildLlmStatus(latestGameJob, "梦境画面和银色文字都已完成。"),
        percent: 100,
        phase: "生成完成",
        steps: { brief: "done", game: "done", insights: "done", queue: "done", write: "done" },
        tone: "done",
      };
    }

    if (latestInsightsJob && ["queued", "running"].includes(latestInsightsJob.status)) {
      const insightsProgress = normalizeProgress(latestInsightsJob.progress, 30);
      return {
        detail: buildLlmStatus(latestInsightsJob, "梦境已经可以进入，银色文字还在浮现。"),
        percent: Math.min(99, 90 + Math.round(insightsProgress * 0.1)),
        phase: "梦境已可进入，银色飘字正在浮现",
        steps,
        tone: "active",
      };
    }

    if (latestInsightsJob?.status === "failed") {
      return {
        detail: "银色文字暂时没有生成成功，但梦境画面已经可以进入。",
        percent: 96,
        phase: "梦境已可进入，银色飘字未完成",
        steps,
        tone: "error",
      };
    }

    return {
      detail: buildLlmStatus(latestGameJob, "梦境画面已经点亮，银色文字会继续浮现。"),
      percent: 94,
      phase: "梦境已可进入",
      steps,
      tone: "done",
    };
  }

  if (!latestGameJob) {
    return {
      detail: "梦境已经整理完成，正在等待进入场景生成。",
      percent: dream.status === "queued" ? 14 : 8,
      phase: dream.status === "queued" ? "已进入等待序列" : "等待生成",
      steps,
      tone: "active",
    };
  }

  if (latestGameJob.status === "failed") {
    return {
      detail: getUserFacingFailureMessage(latestGameJob.error_message || dream.error_message),
      percent: 100,
      phase: "梦境生成失败",
      steps: markActiveStepError(steps, "game"),
      tone: "error",
    };
  }

  return {
    detail: buildLlmStatus(latestGameJob, phaseText),
    percent: normalizeProgress(latestGameJob.progress, progressFromTelemetryPhase(phase)),
    phase: phaseText,
    steps,
    tone: "active",
  };
}

function buildGenerationStepStates(dream, gameJob, insightsJob) {
  const steps = {
    brief: "done",
    queue: gameJob ? "done" : "active",
    game: "pending",
    write: "pending",
    insights: "pending",
  };

  if (gameJob) {
    steps.game = gameJob.status === "succeeded" ? "done" : "active";
  }
  if (gameJob?.status === "failed") {
    steps.game = "error";
  }
  if (dream.spec_json && dream.extension_source) {
    steps.queue = "done";
    steps.game = "done";
    steps.write = "done";
  } else if (gameJob?.output_json?.telemetry?.phase === "ready_write_started") {
    steps.write = "active";
  }

  if (dream.insights_json) {
    steps.insights = "done";
  } else if (insightsJob?.status === "running" || insightsJob?.status === "queued") {
    steps.insights = "active";
  } else if (insightsJob?.status === "failed") {
    steps.insights = "error";
  }

  return steps;
}

function markActiveStepError(steps, stage) {
  return {
    ...steps,
    [stage === "insights" ? "insights" : "game"]: "error",
  };
}

function describeTelemetryPhase(phase) {
  const descriptions = {
    engine_started: "梦境生成已经开始",
    initial_evaluated: "正在检查梦境结构",
    initial_http_response: "模型服务已响应",
    initial_parse_error: "生成内容还没有整理完整",
    initial_request_started: "正在生成梦境场景",
    initial_response_complete: "梦境草稿已返回，正在整理",
    initial_streaming: "正在接收梦境草稿",
    job_created: "已加入等待序列",
    ready_write_started: "正在点亮可进入的画面",
    repair_evaluated: "正在复查修正后的画面",
    repair_http_response: "修复请求已响应",
    repair_parse_error: "修正内容还没有整理完整",
    repair_request_started: "正在修正梦境画面",
    repair_response_complete: "修正结果已返回，正在整理",
    repair_streaming: "正在接收修复结果",
    syntax_check_started: "正在检查画面是否可以打开",
    validation_failed: "梦境画面暂时没有通过检查",
  };
  return descriptions[phase] || "梦境生成中";
}

function progressFromTelemetryPhase(phase) {
  const progressByPhase = {
    engine_started: 18,
    initial_evaluated: 64,
    initial_http_response: 36,
    initial_parse_error: 100,
    initial_request_started: 28,
    initial_response_complete: 54,
    initial_streaming: 42,
    job_created: 12,
    ready_write_started: 90,
    repair_evaluated: 78,
    repair_http_response: 68,
    repair_parse_error: 100,
    repair_request_started: 66,
    repair_response_complete: 74,
    repair_streaming: 70,
    syntax_check_started: 82,
    validation_failed: 100,
  };
  return progressByPhase[phase] || 20;
}

function buildLlmStatus(job, fallbackStatus) {
  if (!job) {
    return fallbackStatus;
  }

  const telemetry = getJobTelemetry(job);
  const latestEvent = Array.isArray(telemetry?.events) ? telemetry.events.at(-1) : null;
  const parts = [fallbackStatus];
  if (latestEvent?.elapsedMs != null) {
    parts.push(`已用时：${formatDuration(latestEvent.elapsedMs)}`);
  } else if (job.started_at) {
    parts.push(`已用时：${formatDuration(Date.now() - Date.parse(job.started_at))}`);
  }
  return parts.join(" · ");
}

function formatDuration(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  const seconds = Math.round(safeMs / 1000);
  if (seconds < 60) {
    return `${seconds} 秒`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes} 分 ${rest} 秒`;
}

function normalizeProgress(value, fallback) {
  const numeric = Number(value);
  const progress = Number.isFinite(numeric) ? numeric : fallback;
  return Math.max(0, Math.min(100, Math.round(progress)));
}

function getJobTelemetry(job) {
  const telemetry = job?.output_json?.telemetry;
  return telemetry && typeof telemetry === "object" && !Array.isArray(telemetry) ? telemetry : null;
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

function renderDreamStatusPills(status, inputType) {
  statusEl.replaceChildren();
  const entries = [
    { kind: "status", text: formatDreamStatus(status), value: status },
    { kind: "input", text: formatInputType(inputType), value: inputType },
  ].filter((entry) => entry.text);

  for (const entry of entries) {
    const pill = document.createElement("span");
    pill.className = "dream-status-pill";
    pill.dataset.kind = entry.kind;
    pill.dataset.value = entry.value || "";
    pill.textContent = entry.text;
    statusEl.append(pill);
  }
}

function getUserFacingFailureMessage(errorMessage) {
  if (errorMessage) {
    console.warn("Dream generation failed", errorMessage);
  }
  return "这次梦境没有成功生成。原始记录已经保留，可以回到星图重新尝试。";
}

function renderValidationFailure(validation) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "20px sans-serif";
  ctx.fillText("梦境画面暂时无法打开", 24, 44);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px sans-serif";
  ctx.fillText("请稍后回到星图重新尝试。", 24, 76);
  console.warn("Dream validation details", validation.errors);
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
  statusEl.replaceChildren();
  rawDreamEl.textContent = "";
  normalizedDreamEl.textContent = "";
  readingSummaryEl.textContent = "";
  readingInterpretationEl.textContent = "";
  tagListEl.textContent = "";
  runtimeStatusEl.textContent = message;
  renderPlayerNotice(message);
}

function formatDreamStatus(status) {
  const labels = {
    queued: "排队中",
    game_running: "生成中",
    ready: "已成形",
    failed: "生成失败",
    deleted: "已删除",
  };
  return labels[status] || status || "";
}

function formatInputType(inputType) {
  const labels = {
    text: "文本输入",
    drawing: "绘画输入",
  };
  return labels[inputType] || inputType || "";
}

function initializeTouchControls() {
  if (!touchControlsEl || touchControlsReady) {
    return;
  }

  touchControlsReady = true;
  for (const button of touchControlsEl.querySelectorAll("[data-r4-action]")) {
    const action = button.dataset.r4Action;
    if (!R4_CONTROL_BINDINGS[action]) {
      continue;
    }

    touchActionButtons.set(action, button);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture?.(event.pointerId);
      pressTouchAction(action);
    });
    button.addEventListener("pointerup", (event) => {
      event.preventDefault();
      releaseTouchAction(action);
      releaseButtonPointer(button, event.pointerId);
    });
    button.addEventListener("pointercancel", (event) => {
      releaseTouchAction(action);
      releaseButtonPointer(button, event.pointerId);
    });
    button.addEventListener("lostpointercapture", () => releaseTouchAction(action));
  }

  touchControlsEl.addEventListener("contextmenu", (event) => event.preventDefault());
  touchControlsEl.addEventListener("selectstart", (event) => event.preventDefault());
  touchControlsEl.addEventListener("dragstart", (event) => event.preventDefault());
  window.addEventListener("blur", releaseAllTouchActions);
  window.addEventListener("pagehide", releaseAllTouchActions);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      releaseAllTouchActions();
    }
  });
}

function initializePlaySelectionGuards() {
  const guardedElements = [
    playerStageEl,
    canvas,
    playerEmptyEl,
    orientationHintEl,
  ].filter(Boolean);

  for (const element of guardedElements) {
    element.addEventListener("contextmenu", (event) => event.preventDefault());
    element.addEventListener("selectstart", (event) => event.preventDefault());
    element.addEventListener("dragstart", (event) => event.preventDefault());
  }
}

function initializeOrientationGuide() {
  updateMobilePlayLayout();
  addMediaChangeListener(touchDeviceMedia, updateMobilePlayLayout);
  addMediaChangeListener(landscapeMedia, updateMobilePlayLayout);
  window.addEventListener("resize", updateMobilePlayLayout);

  fullscreenPlayButton?.addEventListener("click", async () => {
    await enterFullscreenLandscape();
    updateMobilePlayLayout();
  });
}

function updateMobilePlayLayout() {
  const isTouch = touchDeviceMedia.matches;
  const isLandscape = landscapeMedia.matches;
  const shouldShowOrientationHint = isTouch && !isLandscape;
  const shouldShowTouchControls = isTouch && isLandscape;

  orientationHintEl?.classList.toggle("hidden", !shouldShowOrientationHint);
  if (touchControlsEl) {
    touchControlsEl.hidden = !shouldShowTouchControls;
  }
  if (!shouldShowTouchControls) {
    releaseAllTouchActions();
  }
}

async function enterFullscreenLandscape() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Fullscreen is a best-effort mobile affordance; manual rotation remains the stable path.
  }

  try {
    await screen.orientation?.lock?.("landscape");
  } catch {
    // Some mobile browsers, especially iOS Safari, do not allow orientation lock from web pages.
  }
}

function pressTouchAction(action) {
  if (activeTouchActions.has(action)) {
    return;
  }

  const binding = R4_CONTROL_BINDINGS[action];
  if (!binding) {
    return;
  }

  activeTouchActions.add(action);
  setTouchButtonPressed(action, true);
  canvas.focus({ preventScroll: true });
  dispatchR4KeyboardEvent("keydown", binding);
}

function releaseTouchAction(action) {
  if (!activeTouchActions.has(action)) {
    return;
  }

  const binding = R4_CONTROL_BINDINGS[action];
  activeTouchActions.delete(action);
  setTouchButtonPressed(action, false);
  if (binding) {
    dispatchR4KeyboardEvent("keyup", binding);
  }
}

function releaseAllTouchActions() {
  for (const action of [...activeTouchActions]) {
    releaseTouchAction(action);
  }
}

function setTouchButtonPressed(action, pressed) {
  const button = touchActionButtons.get(action);
  if (!button) {
    return;
  }
  button.classList.toggle("is-pressed", pressed);
  button.setAttribute("aria-pressed", String(pressed));
}

function dispatchR4KeyboardEvent(type, binding) {
  window.dispatchEvent(new KeyboardEvent(type, {
    bubbles: true,
    cancelable: true,
    code: binding.code,
    key: binding.key,
  }));
}

function releaseButtonPointer(button, pointerId) {
  if (button.hasPointerCapture?.(pointerId)) {
    button.releasePointerCapture(pointerId);
  }
}

function addMediaChangeListener(mediaQueryList, listener) {
  if (typeof mediaQueryList.addEventListener === "function") {
    mediaQueryList.addEventListener("change", listener);
    return;
  }
  mediaQueryList.addListener?.(listener);
}
