import { apiPost } from "./api.js";
import { requireSession, signOut } from "./supabase.js";

const form = document.querySelector("#dream-form");
const textInput = document.querySelector("#dream-text");
const drawingNoteInput = document.querySelector("#drawing-note");
const statusEl = document.querySelector("#status");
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

await requireSession();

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

  const payload = buildPayload();
  if (payload.error) {
    setStatus(payload.error, true);
    return;
  }

  submitButton.disabled = true;
  setStatus(inputType === "drawing" ? "正在理解绘画里的梦境。" : "正在整理梦境文本。");

  try {
    const response = await apiPost("/api/dreams", payload.body);
    const dreamId = response?.dream?.id;
    if (!dreamId) {
      throw new Error("接口没有返回 dreamId。");
    }

    window.location.href = `./play.html?dreamId=${encodeURIComponent(dreamId)}`;
  } catch (error) {
    setStatus(error.message || "梦境提交失败。", true);
  } finally {
    submitButton.disabled = false;
  }
});

function setInputType(nextType) {
  inputType = nextType === "drawing" ? "drawing" : "text";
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
