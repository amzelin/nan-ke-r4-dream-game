import { apiPost } from "./api.js";
import { initializePrismTitles } from "./prism-title.js";
import { requireSession, signOut } from "./supabase.js";
import { initializeVoiceInput } from "./voice-input.js";

const form = document.querySelector("#dream-form");
const textInput = document.querySelector("#dream-text");
const drawingNoteInput = document.querySelector("#drawing-note");
const statusEl = document.querySelector("#status");
const submitProgressEl = document.querySelector("#submit-progress");
const submitProgressPhaseEl = document.querySelector("#submit-progress-phase");
const submitProgressPercentEl = document.querySelector("#submit-progress-percent");
const submitProgressFillEl = document.querySelector("#submit-progress-fill");
const submitProgressDetailEl = document.querySelector("#submit-progress-detail");
const signOutButton = document.querySelector("#sign-out");
const submitButton = form.querySelector("button[type='submit']");
const tabButtons = [...document.querySelectorAll("[data-input-type]")];
const textPanel = document.querySelector("#text-panel");
const drawingPanel = document.querySelector("#drawing-panel");
const canvas = document.querySelector("#dream-canvas");
const brushColorInput = document.querySelector("#brush-color");
const brushSizeInput = document.querySelector("#brush-size");
const clearCanvasButton = document.querySelector("#clear-canvas");
const toolButtons = [...document.querySelectorAll("[data-tool]")];

const canvasContext = canvas.getContext("2d");
let inputType = "text";
let activeTool = "pen";
let isDrawing = false;
let hasDrawing = false;
let lastPoint = null;
let submitProgressTimer = 0;
let submitProgressStartedAt = 0;
const voiceInput = initializeVoiceInput({ root: form });

await requireSession();

initializePrismTitles();
signOutButton.addEventListener("click", signOut);
initializeCanvas();

for (const button of tabButtons) {
  button.addEventListener("click", () => setInputType(button.dataset.inputType));
}

for (const button of toolButtons) {
  button.addEventListener("click", () => setActiveTool(button.dataset.tool));
}

clearCanvasButton.addEventListener("click", () => {
  initializeCanvas();
  setStatus("");
});

canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", continueDrawing);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  voiceInput.stop();

  const payload = buildPayload();
  if (payload.error) {
    setStatus(payload.error, true);
    return;
  }

  submitButton.disabled = true;
  startSubmitProgress(inputType);
  setStatus(inputType === "drawing" ? "正在理解绘画里的梦境。" : "正在整理梦境文本。");

  let redirecting = false;
  try {
    const response = await apiPost("/api/dreams", payload.body);
    const dreamId = response?.dream?.id;
    if (!dreamId) {
      throw new Error("接口没有返回 dreamId。");
    }

    setSubmitProgress(100, "DreamBrief 已完成", "已写入生成队列，正在进入播放页。");
    redirecting = true;
    window.location.href = `./play.html?dreamId=${encodeURIComponent(dreamId)}`;
  } catch (error) {
    clearSubmitProgressTimer();
    setSubmitProgress(100, "提交失败", error.message || "梦境提交失败。", true);
    setStatus(error.message || "梦境提交失败。", true);
  } finally {
    if (!redirecting) {
      submitButton.disabled = false;
    }
  }
});

function setInputType(nextType) {
  inputType = nextType === "drawing" ? "drawing" : "text";
  if (inputType !== "text") {
    voiceInput.stop();
  }
  textPanel.classList.toggle("hidden", inputType !== "text");
  drawingPanel.classList.toggle("hidden", inputType !== "drawing");

  for (const button of tabButtons) {
    const isActive = button.dataset.inputType === inputType;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }

  setStatus("");
}

function setActiveTool(nextTool) {
  activeTool = nextTool === "eraser" ? "eraser" : "pen";
  for (const button of toolButtons) {
    button.classList.toggle("active", button.dataset.tool === activeTool);
  }
}

function buildPayload() {
  if (inputType === "text") {
    const text = textInput.value.trim();
    if (text.length < 4) {
      return { error: "梦境内容至少需要 4 个字。" };
    }

    return {
      body: {
        inputType: "text",
        mode: "expanded",
        text,
      },
    };
  }

  if (!hasDrawing) {
    return { error: "请先画出一个梦境画面。" };
  }

  const note = drawingNoteInput.value.trim();
  return {
    body: {
      inputType: "drawing",
      mode: "expanded",
      text: note,
      drawing: {
        imageDataUrl: canvas.toDataURL("image/png"),
        mimeType: "image/png",
        width: canvas.width,
        height: canvas.height,
      },
    },
  };
}

function initializeCanvas() {
  canvasContext.save();
  canvasContext.fillStyle = "#ffffff";
  canvasContext.fillRect(0, 0, canvas.width, canvas.height);
  canvasContext.restore();
  isDrawing = false;
  hasDrawing = false;
  lastPoint = null;
}

function startDrawing(event) {
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  isDrawing = true;
  hasDrawing = true;
  lastPoint = getCanvasPoint(event);
  drawStroke(lastPoint, lastPoint);
}

function continueDrawing(event) {
  if (!isDrawing || !lastPoint) {
    return;
  }

  event.preventDefault();
  const point = getCanvasPoint(event);
  drawStroke(lastPoint, point);
  lastPoint = point;
}

function stopDrawing(event) {
  if (event.pointerId && canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
  isDrawing = false;
  lastPoint = null;
}

function drawStroke(from, to) {
  canvasContext.save();
  canvasContext.lineCap = "round";
  canvasContext.lineJoin = "round";
  canvasContext.lineWidth = Number(brushSizeInput.value) || 10;
  canvasContext.strokeStyle = activeTool === "eraser" ? "#ffffff" : brushColorInput.value;
  canvasContext.beginPath();
  canvasContext.moveTo(from.x, from.y);
  canvasContext.lineTo(to.x, to.y);
  canvasContext.stroke();
  canvasContext.restore();
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function startSubmitProgress(type) {
  clearSubmitProgressTimer();
  submitProgressStartedAt = Date.now();
  submitProgressEl?.classList.remove("hidden", "is-error");
  setSubmitProgress(
    8,
    type === "drawing" ? "整理绘画输入" : "整理文本输入",
    type === "drawing" ? "正在把画面和补充说明交给 DreamBrief。" : "正在把梦境文本交给 DreamBrief。",
  );
  submitProgressTimer = window.setInterval(updateEstimatedSubmitProgress, 900);
}

function updateEstimatedSubmitProgress() {
  const elapsedMs = Date.now() - submitProgressStartedAt;
  if (elapsedMs < 7000) {
    const percent = 8 + Math.round((elapsedMs / 7000) * 18);
    setSubmitProgress(percent, "整理输入", "正在准备 DreamBrief 请求。");
    return;
  }

  if (elapsedMs < 52000) {
    const percent = 26 + Math.round(((elapsedMs - 7000) / 45000) * 56);
    setSubmitProgress(percent, "DreamBrief 模型正在生成", "正在生成整理后的梦境、解读和标签。");
    return;
  }

  const percent = Math.min(92, 82 + Math.round(((elapsedMs - 52000) / 60000) * 10));
  setSubmitProgress(percent, "等待 DreamBrief 返回", "如果模型响应较慢，请保持页面打开。");
}

function setSubmitProgress(percent, phase, detail, isError = false) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
  if (submitProgressPhaseEl) {
    submitProgressPhaseEl.textContent = phase;
  }
  if (submitProgressPercentEl) {
    submitProgressPercentEl.textContent = `${safePercent}%`;
  }
  if (submitProgressFillEl) {
    submitProgressFillEl.style.width = `${safePercent}%`;
  }
  if (submitProgressDetailEl) {
    submitProgressDetailEl.textContent = detail;
  }
  submitProgressEl?.classList.toggle("is-error", isError);
}

function clearSubmitProgressTimer() {
  if (submitProgressTimer) {
    window.clearInterval(submitProgressTimer);
    submitProgressTimer = 0;
  }
}
