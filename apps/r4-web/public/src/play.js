import { apiDelete, apiGet } from "./api.js";
import { getPrismTitleText, initializePrismTitles, setPrismTitle } from "./prism-title.js";
import { requireSession, signOut } from "./supabase.js";
import { CanvasBackend } from "../vendor/r4-runtime/backends/canvas/canvas-backend.js";
import { updateInteractionHints } from "../vendor/r4-runtime/capabilities/interaction-hints.js";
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
const DREAM_SWITCHER_DOCK_QUERY = "(min-width: 1680px) and (pointer: fine)";
const PLAY_STAGE_ASPECT = 16 / 9;
const MOBILE_STAGE_HORIZONTAL_MARGIN = 16;
const MOBILE_STAGE_VERTICAL_RESERVE = 38;
const MOBILE_FOCUS_MARGIN = 10;
const R4_CONTROL_BINDINGS = {
  moveLeft: { key: "a", code: "KeyA" },
  moveDown: { key: "s", code: "KeyS" },
  moveRight: { key: "d", code: "KeyD" },
  jump: { key: " ", code: "Space" },
  interact: { key: "e", code: "KeyE" },
};

const canvas = document.querySelector("#game");
const bodyEl = document.body;
const pageEl = document.querySelector(".page");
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
const dreamPosterEl = document.querySelector("#dream-poster");
const dreamPosterBackdropEl = document.querySelector("#dream-poster-backdrop");
const saveDreamPosterButton = document.querySelector("#save-dream-poster");
const dreamPosterStatusEl = document.querySelector("#dream-poster-status");
const generationProgressEl = document.querySelector("#generation-progress");
const generationPhaseEl = document.querySelector("#generation-phase");
const generationPercentEl = document.querySelector("#generation-percent");
const generationRingPercentEl = document.querySelector("#generation-ring-percent");
const generationProgressFillEl = document.querySelector("#generation-progress-fill");
const generationLlmStatusEl = document.querySelector("#generation-llm-status");
const generationProgressToggle = document.querySelector("#generation-progress-toggle");
const generationProgressDetails = document.querySelector("#generation-progress-details");
const generationStepEls = new Map(
  [...document.querySelectorAll("[data-generation-step]")]
    .map((element) => [element.dataset.generationStep, element]),
);
const generationRingSegmentEls = new Map(
  [...document.querySelectorAll("[data-generation-ring-segment]")]
    .map((element) => [element.dataset.generationRingSegment, element]),
);
const dreamSwitcherEl = document.querySelector("#dream-switcher");
const dreamSwitcherToggle = document.querySelector("#dream-switcher-toggle");
const dreamSwitcherPanel = document.querySelector("#dream-switcher-panel");
const dreamSwitcherList = document.querySelector("#dream-switcher-list");
const dreamSwitcherCount = document.querySelector("#dream-switcher-count");
const orientationHintEl = document.querySelector("#orientation-hint");
const mobileFocusButton = document.querySelector("#fullscreen-play");
const touchControlsEl = document.querySelector("#touch-controls");
const mobileFocusExitButton = document.querySelector("#mobile-focus-exit");

let activeLoop = null;
let activeInput = null;
let dreamRefreshTimer = 0;
let touchControlsReady = false;
let generationProgressExpanded = false;
let mobileGameFocusRequested = false;
let mobileGameFocusDismissed = false;
const activeTouchActions = new Set();
const touchActionButtons = new Map();
const touchDeviceMedia = window.matchMedia(TOUCH_DEVICE_QUERY);
const landscapeMedia = window.matchMedia(LANDSCAPE_QUERY);
const dreamSwitcherDockMedia = window.matchMedia(DREAM_SWITCHER_DOCK_QUERY);
let dreamSwitcherLoaded = false;

document.querySelector("#sign-out").addEventListener("click", signOut);
deleteDreamButton?.addEventListener("click", deleteCurrentDream);
saveDreamPosterButton?.addEventListener("click", saveDreamPoster);
canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));
initializeDreamSwitcher();
initializeGenerationProgressDock();
initializePlaySelectionGuards();
initializeTouchControls();
initializeOrientationGuide();
initializePrismTitles();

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

  setPrismTitle(titleEl, dream.title || "未命名梦境");
  renderDreamStatusPills(dream.status, dream.input_type);
  rawDreamEl.textContent = dream.raw_dream || "暂无原始文本。";
  normalizedDreamEl.textContent = dream.normalized_dream || brief.normalizedDream || "暂无整理文本。";
  readingSummaryEl.textContent = reading.summary || "暂无摘要。";
  readingInterpretationEl.textContent = reading.interpretationText || "暂无解读。";
  renderTags(tags);

  renderGenerationProgress(dream, jobs);
  void loadDreamSwitcher(dream);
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

function initializeDreamSwitcher() {
  if (!dreamSwitcherEl || !dreamSwitcherToggle || !dreamSwitcherList) {
    return;
  }

  dreamSwitcherToggle.addEventListener("click", () => {
    if (isDreamSwitcherDocked()) {
      syncDreamSwitcherDock();
      return;
    }
    const isOpen = dreamSwitcherEl.classList.toggle("is-open");
    dreamSwitcherToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      requestAnimationFrame(() => {
        centerActiveDreamSwitcherItem();
        dreamSwitcherList.focus({ preventScroll: true });
      });
    }
  });

  dreamSwitcherList.addEventListener("scroll", () => {
    updateDreamSwitcherWheel();
  }, { passive: true });

  dreamSwitcherList.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const row = dreamSwitcherList.querySelector(".dream-switcher-item");
    dreamSwitcherList.scrollBy({ top: direction * ((row?.offsetHeight || 54) + 8), behavior: "smooth" });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !isDreamSwitcherDocked()) {
      closeDreamSwitcher();
    }
  });

  addMediaChangeListener(dreamSwitcherDockMedia, syncDreamSwitcherDock);
  window.addEventListener("resize", () => {
    window.requestAnimationFrame(syncDreamSwitcherDock);
  }, { passive: true });
  syncDreamSwitcherDock();
}

async function loadDreamSwitcher(currentDream) {
  if (!dreamSwitcherEl || !dreamSwitcherList || dreamSwitcherLoaded) {
    return;
  }

  dreamSwitcherLoaded = true;
  renderDreamSwitcherLoading();

  try {
    const response = await apiGet("/api/dreams");
    const items = Array.isArray(response.items) ? response.items : [];
    renderDreamSwitcherItems(mergeCurrentDreamIntoSwitcher(items, currentDream));
  } catch (error) {
    console.warn("Failed to load dream switcher", error);
    renderDreamSwitcherMessage("暂时无法读取梦序。");
  }
}

function mergeCurrentDreamIntoSwitcher(items, currentDream) {
  const normalized = items
    .filter((item) => item && item.id)
    .map((item) => ({ ...item }));

  if (currentDream?.id && !normalized.some((item) => item.id === currentDream.id)) {
    normalized.unshift({
      id: currentDream.id,
      title: currentDream.title,
      input_type: currentDream.input_type,
      status: currentDream.status,
      created_at: currentDream.created_at,
      updated_at: currentDream.updated_at,
    });
  }

  return normalized.slice(0, 50);
}

function renderDreamSwitcherLoading() {
  if (!dreamSwitcherList) return;
  renderDreamSwitcherMessage("正在读取梦序…");
}

function renderDreamSwitcherMessage(message) {
  if (!dreamSwitcherList) return;
  dreamSwitcherList.replaceChildren();
  const empty = document.createElement("p");
  empty.className = "dream-switcher-empty";
  empty.textContent = message;
  dreamSwitcherList.append(empty);
  if (dreamSwitcherCount) {
    dreamSwitcherCount.textContent = "0";
  }
}

function renderDreamSwitcherItems(items) {
  if (!dreamSwitcherList) {
    return;
  }

  dreamSwitcherList.replaceChildren();
  if (dreamSwitcherCount) {
    dreamSwitcherCount.textContent = String(items.length);
  }

  if (!items.length) {
    renderDreamSwitcherMessage("还没有可以切换的梦。");
    return;
  }

  for (const item of items) {
    const button = document.createElement("button");
    const isActive = item.id === dreamId;
    button.className = "dream-switcher-item";
    button.type = "button";
    button.dataset.dreamId = item.id;
    button.dataset.status = item.status || "";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(isActive));
    if (isActive) {
      button.classList.add("is-active");
    }

    const point = document.createElement("span");
    point.className = "dream-switcher-point";
    point.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.className = "dream-switcher-text";

    const title = document.createElement("span");
    title.className = "dream-switcher-title";
    title.textContent = item.title || "未命名梦境";

    const meta = document.createElement("span");
    meta.className = "dream-switcher-meta";
    meta.textContent = [
      formatDreamStatus(item.status),
      formatInputType(item.input_type),
      formatSwitcherDate(item.created_at || item.updated_at),
    ].filter(Boolean).join(" / ");

    text.append(title, meta);
    button.append(point, text);
    button.addEventListener("click", () => {
      if (item.id === dreamId) {
        closeDreamSwitcher();
        return;
      }
      navigateToDream(item.id);
    });
    dreamSwitcherList.append(button);
  }

  requestAnimationFrame(() => {
    syncDreamSwitcherDock();
    centerActiveDreamSwitcherItem();
    updateDreamSwitcherWheel();
  });
}

function centerActiveDreamSwitcherItem() {
  if (!dreamSwitcherList) {
    return;
  }
  const active = dreamSwitcherList.querySelector(".dream-switcher-item.is-active");
  if (!active) {
    return;
  }
  const top = active.offsetTop - (dreamSwitcherList.clientHeight - active.offsetHeight) / 2;
  dreamSwitcherList.scrollTop = Math.max(0, top);
}

function updateDreamSwitcherWheel() {
  if (!dreamSwitcherList) {
    return;
  }
  const listRect = dreamSwitcherList.getBoundingClientRect();
  const centerY = listRect.top + listRect.height / 2;
  const maxDistance = Math.max(1, listRect.height * 0.55);
  for (const item of dreamSwitcherList.querySelectorAll(".dream-switcher-item")) {
    const itemRect = item.getBoundingClientRect();
    const itemCenterY = itemRect.top + itemRect.height / 2;
    const distance = Math.min(1, Math.abs(itemCenterY - centerY) / maxDistance);
    item.style.setProperty("--switcher-opacity", String(Math.max(0.38, 1 - distance * 0.58)));
    item.style.setProperty("--switcher-scale", String(Math.max(0.9, 1 - distance * 0.08)));
  }
}

function closeDreamSwitcher() {
  if (!dreamSwitcherEl || !dreamSwitcherToggle) {
    return;
  }
  if (isDreamSwitcherDocked()) {
    syncDreamSwitcherDock();
    return;
  }
  dreamSwitcherEl.classList.remove("is-open");
  dreamSwitcherToggle.setAttribute("aria-expanded", "false");
}

function isDreamSwitcherDocked() {
  return Boolean(dreamSwitcherDockMedia?.matches);
}

function syncDreamSwitcherDock() {
  if (!dreamSwitcherEl || !dreamSwitcherToggle) {
    return;
  }
  dreamSwitcherEl.classList.toggle("is-docked", isDreamSwitcherDocked());
  if (isDreamSwitcherDocked()) {
    dreamSwitcherEl.classList.add("is-open");
    dreamSwitcherToggle.setAttribute("aria-expanded", "true");
    updateDreamSwitcherDockPosition();
    requestAnimationFrame(() => {
      updateDreamSwitcherDockPosition();
      centerActiveDreamSwitcherItem();
      updateDreamSwitcherWheel();
    });
  } else {
    dreamSwitcherEl.style.removeProperty("--dream-switcher-left");
    dreamSwitcherEl.style.removeProperty("--dream-switcher-top");
    dreamSwitcherEl.style.removeProperty("--dream-switcher-height");
  }
}

function updateDreamSwitcherDockPosition() {
  if (!dreamSwitcherEl || !pageEl || !playerStageEl || !isDreamSwitcherDocked()) {
    return;
  }
  const pageRect = pageEl.getBoundingClientRect();
  const stageRect = playerStageEl.getBoundingClientRect();
  dreamSwitcherEl.style.setProperty("--dream-switcher-left", `${Math.round(stageRect.right - pageRect.left + 18)}px`);
  dreamSwitcherEl.style.setProperty("--dream-switcher-top", `${Math.round(stageRect.top - pageRect.top)}px`);
  dreamSwitcherEl.style.setProperty("--dream-switcher-height", `${Math.round(stageRect.height)}px`);
}

function navigateToDream(nextDreamId) {
  if (!nextDreamId) {
    return;
  }
  stopActiveRuntime();
  const url = new URL("./play.html", window.location.href);
  url.searchParams.set("dreamId", nextDreamId);
  window.location.href = url.pathname + url.search;
}

function formatSwitcherDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return `${date.getMonth() + 1}.${date.getDate()}`;
}

async function deleteCurrentDream() {
  if (!dreamId || !deleteDreamButton) return;
  const confirmed = window.confirm("删除后，这个梦会从入梦中移除。确定删除吗？");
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
    chromeMode: "text",
    extension,
    playerSkinDefinition,
    playerSkinId: playerSkinDefinition.id,
  });
  const loop = createGameLoop({ world, input, backend, systems: [updateVisualReactions, updateInteractionHints] });

  activeInput = input;
  activeLoop = loop;
  loop.start();
  queueDreamPosterCapture();

  playerEmptyEl.classList.add("hidden");
  runtimeStatusEl.textContent = "已启动。";
  canvas.focus({ preventScroll: true });
}

function queueDreamPosterCapture() {
  if (!dreamPosterBackdropEl || !canvas) {
    return;
  }

  let frames = 0;
  const capture = () => {
    frames += 1;
    if (frames < 6) {
      requestAnimationFrame(capture);
      return;
    }
    try {
      const imageUrl = canvas.toDataURL("image/jpeg", 0.82);
      dreamPosterBackdropEl.style.backgroundImage = `url("${imageUrl}")`;
      dreamPosterEl?.classList.add("has-poster-backdrop");
    } catch (error) {
      console.warn("Failed to capture dream poster backdrop", error);
    }
  };
  requestAnimationFrame(capture);
}

async function saveDreamPoster() {
  if (!saveDreamPosterButton) {
    return;
  }

  const previousText = saveDreamPosterButton.textContent;
  saveDreamPosterButton.disabled = true;
  saveDreamPosterButton.textContent = "生成中";
  setPosterStatus("正在生成海报。");
  try {
    const posterCanvas = buildDreamPosterCanvas();
    const blob = await canvasToBlob(posterCanvas);
    const title = getPrismTitleText(titleEl) || "南柯一梦";
    const filename = `${sanitizeFilename(title)}-dream-poster.png`;
    const file = new File([blob], filename, { type: "image/png" });

    const preferSystemShare = window.matchMedia("(pointer: coarse)").matches;
    if (preferSystemShare && navigator.canShare?.({ files: [file] })) {
      setPosterStatus("正在打开系统分享。");
      await navigator.share({
        files: [file],
        title,
        text: "南柯一梦",
      });
      setPosterStatus("海报已交给系统分享。");
    } else {
      downloadPosterBlob(blob, filename);
      if (preferSystemShare) {
        showPosterPreview(blob, filename);
        setPosterStatus("已打开海报预览，可长按保存。");
      } else {
        setPosterStatus("海报已开始下载。");
      }
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      setPosterStatus("已取消分享。");
    } else {
      console.error(error);
      setPosterStatus("海报生成失败。");
      window.alert("海报暂时没有生成成功，请稍后再试。");
    }
  } finally {
    saveDreamPosterButton.disabled = false;
    saveDreamPosterButton.textContent = previousText;
  }
}

function downloadPosterBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function showPosterPreview(blob, filename) {
  const previous = document.querySelector("#dream-poster-preview");
  previous?.remove();

  const url = URL.createObjectURL(blob);
  const overlay = document.createElement("div");
  overlay.id = "dream-poster-preview";
  overlay.className = "poster-preview";

  const panel = document.createElement("div");
  panel.className = "poster-preview-panel";

  const image = document.createElement("img");
  image.className = "poster-preview-image";
  image.alt = "梦境海报预览";
  image.src = url;

  const actions = document.createElement("div");
  actions.className = "poster-preview-actions";

  const hint = document.createElement("p");
  hint.className = "poster-preview-hint";
  hint.textContent = "如果浏览器没有自动保存，可以长按图片保存到手机。";

  const download = document.createElement("a");
  download.className = "poster-preview-download";
  download.href = url;
  download.download = filename;
  download.textContent = "下载图片";

  const close = document.createElement("button");
  close.className = "poster-preview-close";
  close.type = "button";
  close.textContent = "关闭";

  const cleanup = () => {
    overlay.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  close.addEventListener("click", cleanup);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      cleanup();
    }
  });

  actions.append(hint, download, close);
  panel.append(image, actions);
  overlay.append(panel);
  document.body.append(overlay);
}

function setPosterStatus(message) {
  if (dreamPosterStatusEl) {
    dreamPosterStatusEl.textContent = message;
  }
}

function buildDreamPosterCanvas() {
  const poster = document.createElement("canvas");
  poster.width = 1200;
  poster.height = 1680;
  const ctx = poster.getContext("2d");
  const title = getPrismTitleText(titleEl) || "未命名梦境";
  const summary = readingSummaryEl.textContent || "";
  const interpretation = readingInterpretationEl.textContent || "";
  const tags = [...tagListEl.querySelectorAll(".tag")]
    .map((tag) => tag.textContent.trim())
    .filter(Boolean)
    .slice(0, 14);

  drawPosterBackdrop(ctx, poster.width, poster.height);
  drawPosterCopy(ctx, { title, summary, interpretation, tags }, poster.width, poster.height);
  return poster;
}

function drawPosterBackdrop(ctx, width, height) {
  ctx.fillStyle = "#030304";
  ctx.fillRect(0, 0, width, height);

  try {
    ctx.save();
    ctx.filter = "blur(28px) saturate(1.22) contrast(1.05)";
    drawImageCover(ctx, canvas, -70, -70, width + 140, height + 140);
    ctx.restore();
  } catch {
    ctx.restore?.();
  }

  const vignette = ctx.createRadialGradient(width * 0.5, height * 0.28, 80, width * 0.5, height * 0.48, height * 0.82);
  vignette.addColorStop(0, "rgba(12, 16, 24, 0.22)");
  vignette.addColorStop(0.55, "rgba(0, 0, 0, 0.58)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.92)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const wash = ctx.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, "rgba(244, 244, 239, 0.13)");
  wash.addColorStop(0.34, "rgba(56, 189, 248, 0.08)");
  wash.addColorStop(1, "rgba(0, 0, 0, 0.3)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(244, 244, 239, 0.24)";
  ctx.lineWidth = 1;
  ctx.strokeRect(58, 58, width - 116, height - 116);
}

function drawPosterCopy(ctx, content, width, height) {
  ctx.fillStyle = "rgba(244, 244, 239, 0.62)";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText("南柯一梦", 92, 118);

  ctx.fillStyle = "rgba(244, 244, 239, 0.46)";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText("DREAM REPORT", 92, 170);

  ctx.fillStyle = "#f4f4ef";
  ctx.font = "900 70px system-ui, sans-serif";
  let y = drawWrappedText(ctx, content.title, 92, 300, width - 184, 84, 3);

  ctx.fillStyle = "rgba(244, 244, 239, 0.9)";
  ctx.font = "760 42px system-ui, sans-serif";
  y = drawWrappedText(ctx, content.summary, 92, y + 74, width - 184, 62, 5);

  ctx.strokeStyle = "rgba(244, 244, 239, 0.24)";
  ctx.beginPath();
  ctx.moveTo(92, y + 58);
  ctx.lineTo(width - 92, y + 58);
  ctx.stroke();

  ctx.fillStyle = "rgba(244, 244, 239, 0.58)";
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText("画面意象", 92, y + 124);
  drawPosterTags(ctx, content.tags, 92, y + 154, width - 184);

  ctx.fillStyle = "rgba(244, 244, 239, 0.58)";
  ctx.font = "800 24px system-ui, sans-serif";
  const interpretationTop = Math.min(height - 430, y + 370);
  ctx.fillText("情绪暗流", 92, interpretationTop);
  ctx.fillStyle = "rgba(244, 244, 239, 0.78)";
  ctx.font = "520 28px system-ui, sans-serif";
  drawWrappedText(ctx, content.interpretation, 92, interpretationTop + 54, width - 184, 44, 8);

  ctx.fillStyle = "rgba(244, 244, 239, 0.5)";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText("保存自梦境回放", 92, height - 98);
}

function drawImageCover(ctx, image, x, y, width, height) {
  const sourceWidth = image.width || image.videoWidth || 1;
  const sourceHeight = image.height || image.videoHeight || 1;
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const drawnWidth = sourceWidth * scale;
  const drawnHeight = sourceHeight * scale;
  ctx.drawImage(image, x + (width - drawnWidth) / 2, y + (height - drawnHeight) / 2, drawnWidth, drawnHeight);
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const source = String(text || "").replace(/\s+/gu, " ").trim();
  if (!source) {
    return y;
  }

  const chars = [...source];
  let line = "";
  let lines = 0;
  for (const char of chars) {
    const next = line + char;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(lines === maxLines - 1 ? `${line.slice(0, Math.max(1, line.length - 1))}…` : line, x, y);
      y += lineHeight;
      lines += 1;
      if (lines >= maxLines) return y;
      line = char;
    } else {
      line = next;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawPosterTags(ctx, tags, x, y, maxWidth) {
  ctx.font = "760 23px system-ui, sans-serif";
  let cursorX = x;
  let cursorY = y;
  const rowHeight = 48;
  for (const value of tags) {
    const label = String(value || "").slice(0, 16);
    const width = Math.ceil(ctx.measureText(label).width) + 34;
    if (cursorX + width > x + maxWidth) {
      cursorX = x;
      cursorY += rowHeight;
    }
    ctx.fillStyle = "rgba(244, 244, 239, 0.12)";
    ctx.strokeStyle = "rgba(244, 244, 239, 0.34)";
    roundRect(ctx, cursorX, cursorY - 30, width, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(244, 244, 239, 0.82)";
    ctx.fillText(label, cursorX + 17, cursorY - 5);
    cursorX += width + 10;
  }
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function canvasToBlob(sourceCanvas) {
  return new Promise((resolve, reject) => {
    sourceCanvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Poster canvas did not produce a blob."));
      }
    }, "image/png");
  });
}

function sanitizeFilename(value) {
  return String(value || "dream")
    .replace(/[\\/:*?"<>|]+/gu, "")
    .replace(/\s+/gu, "-")
    .slice(0, 48) || "dream";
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
  generationProgressEl.dataset.tone = view.tone;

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

  syncGenerationProgressDetails();
}

function initializeGenerationProgressDock() {
  if (!generationProgressToggle || !generationProgressDetails) {
    return;
  }

  generationProgressToggle.addEventListener("click", () => {
    generationProgressExpanded = !generationProgressExpanded;
    syncGenerationProgressDetails();
  });

  syncGenerationProgressDetails();
}

function syncGenerationProgressDetails() {
  if (!generationProgressEl || !generationProgressToggle || !generationProgressDetails) {
    return;
  }

  generationProgressEl.classList.toggle("is-expanded", generationProgressExpanded);
  generationProgressDetails.hidden = !generationProgressExpanded;
  generationProgressToggle.textContent = generationProgressExpanded ? "收起" : "细节";
  generationProgressToggle.setAttribute("aria-expanded", String(generationProgressExpanded));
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
        detail: "已点亮 · 银色飘字完成 · 可进入游玩",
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
        detail: "画面已点亮 · 银色飘字暂未完成",
        percent: 96,
        phase: "梦境已可进入，银色飘字未完成",
        steps,
        tone: "error",
      };
    }

    return {
      detail: "画面已点亮 · 银色飘字会继续浮现",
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
  return "这次梦境没有成功生成。原始记录已经保留，可以回到入梦重新尝试。";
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
  ctx.fillText("请稍后回到入梦重新尝试。", 24, 76);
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
  setPrismTitle(titleEl, "读取失败");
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
  window.addEventListener("orientationchange", updateMobilePlayLayout);
  window.visualViewport?.addEventListener?.("resize", updateMobilePlayLayout);

  mobileFocusButton?.addEventListener("click", () => {
    mobileGameFocusDismissed = false;
    enterMobileGameFocus();
    updateMobilePlayLayout();
  });
  orientationHintEl?.addEventListener("click", (event) => {
    if (event.target?.closest?.("button, a")) {
      return;
    }
    mobileGameFocusDismissed = false;
    enterMobileGameFocus();
    updateMobilePlayLayout();
  });
  mobileFocusExitButton?.addEventListener("click", () => {
    exitMobileGameFocus();
  });
}

function updateMobilePlayLayout() {
  const isTouch = touchDeviceMedia.matches;
  const isLandscape = landscapeMedia.matches;
  if (!isLandscape) {
    mobileGameFocusDismissed = false;
  }

  const shouldUseMobileFocus = isTouch && !mobileGameFocusDismissed && (isLandscape || mobileGameFocusRequested);
  const shouldShowOrientationHint = isTouch && !isLandscape && !shouldUseMobileFocus;
  const shouldShowTouchControls = isTouch && shouldUseMobileFocus;

  bodyEl?.classList.toggle("mobile-game-focus", shouldUseMobileFocus);
  bodyEl?.classList.toggle("mobile-game-focus-rotated", shouldUseMobileFocus && !isLandscape);
  updateMobileStageMetrics({ isTouch, isLandscape, isFocused: shouldUseMobileFocus });
  orientationHintEl?.classList.toggle("hidden", !shouldShowOrientationHint);
  if (touchControlsEl) {
    touchControlsEl.hidden = !shouldShowTouchControls;
  }
  if (!shouldShowTouchControls) {
    releaseAllTouchActions();
  }
  if (shouldUseMobileFocus) {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }
}

function updateMobileStageMetrics({ isTouch, isLandscape, isFocused }) {
  if (!playerStageEl) {
    return;
  }

  if (!isTouch || !isFocused) {
    playerStageEl.style.removeProperty("--play-stage-width");
    playerStageEl.style.removeProperty("--touch-button-size");
    playerStageEl.style.removeProperty("--touch-action-width");
    playerStageEl.style.removeProperty("--touch-font-size");
    playerStageEl.style.removeProperty("--touch-cluster-gap");
    playerStageEl.style.removeProperty("--touch-bottom-gap");
    return;
  }

  const viewport = window.visualViewport || window;
  const viewportWidth = Math.max(0, Number(viewport.width || window.innerWidth) || 0);
  const viewportHeight = Math.max(0, Number(viewport.height || window.innerHeight) || 0);
  const layoutWidth = isLandscape ? viewportWidth : viewportHeight;
  const layoutHeight = isLandscape ? viewportHeight : viewportWidth;
  const horizontalReserve = isLandscape ? MOBILE_STAGE_HORIZONTAL_MARGIN : MOBILE_FOCUS_MARGIN * 2;
  const verticalReserve = isLandscape ? MOBILE_STAGE_VERTICAL_RESERVE : MOBILE_FOCUS_MARGIN * 2;
  const maxStageWidth = Math.max(320, layoutWidth - horizontalReserve);
  const maxStageHeight = Math.max(180, layoutHeight - verticalReserve);
  let stageWidth = Math.min(maxStageWidth, maxStageHeight * PLAY_STAGE_ASPECT);
  let stageHeight = stageWidth / PLAY_STAGE_ASPECT;

  if (stageHeight > maxStageHeight) {
    stageHeight = maxStageHeight;
    stageWidth = stageHeight * PLAY_STAGE_ASPECT;
  }

  const buttonSize = clampNumber(stageWidth * 0.064, 38, 50);
  const actionWidth = clampNumber(buttonSize * 1.54, 58, 78);
  const gap = clampNumber(stageWidth * 0.012, 5, 10);
  const bottomGap = clampNumber(stageHeight * 0.035, 8, 15);
  const fontSize = clampNumber(buttonSize * 0.36, 14, 17);

  playerStageEl.style.setProperty("--play-stage-width", `${Math.round(stageWidth)}px`);
  playerStageEl.style.setProperty("--touch-button-size", `${Math.round(buttonSize)}px`);
  playerStageEl.style.setProperty("--touch-action-width", `${Math.round(actionWidth)}px`);
  playerStageEl.style.setProperty("--touch-font-size", `${fontSize.toFixed(1)}px`);
  playerStageEl.style.setProperty("--touch-cluster-gap", `${Math.round(gap)}px`);
  playerStageEl.style.setProperty("--touch-bottom-gap", `${Math.round(bottomGap)}px`);
}

function enterMobileGameFocus() {
  mobileGameFocusRequested = true;
  mobileGameFocusDismissed = false;
  bodyEl?.classList.add("mobile-game-focus");
}

function exitMobileGameFocus() {
  mobileGameFocusRequested = false;
  mobileGameFocusDismissed = true;
  releaseAllTouchActions();
  bodyEl?.classList.remove("mobile-game-focus");
  bodyEl?.classList.remove("mobile-game-focus-rotated");
  updateMobileStageMetrics({ isTouch: touchDeviceMedia.matches, isLandscape: landscapeMedia.matches, isFocused: false });

  updateMobilePlayLayout();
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

function clampNumber(value, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return min;
  }
  return Math.max(min, Math.min(max, numeric));
}
