import { apiPost } from "./api.js";
import { initializePrismTitles } from "./prism-title.js";
import { getSupabaseClient } from "./supabase.js";
import { initializeVoiceInput } from "./voice-input.js";

const ACCOUNT_DOMAIN = "accounts.nanke.local";
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/u;

const openRecordButton = document.querySelector("#open-record");
const recordModal = document.querySelector("#record-modal");
const recordCloseButton = document.querySelector("#record-close");
const authForm = document.querySelector("#auth-form");
const dreamForm = document.querySelector("#dream-form");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const recordUsernameInput = document.querySelector("#record-username");
const recordPasswordInput = document.querySelector("#record-password");
const pageStatusEl = document.querySelector("#status");
const recordStatusEl = document.querySelector("#record-status");
const textInput = document.querySelector("#dream-text");
const drawingNoteInput = document.querySelector("#drawing-note");
const submitProgressEl = document.querySelector("#submit-progress");
const submitProgressPhaseEl = document.querySelector("#submit-progress-phase");
const submitProgressPercentEl = document.querySelector("#submit-progress-percent");
const submitProgressFillEl = document.querySelector("#submit-progress-fill");
const submitProgressDetailEl = document.querySelector("#submit-progress-detail");
const authSubmitButtons = [...authForm.querySelectorAll("button[type='submit']")];
const submitButtons = [...dreamForm.querySelectorAll("button[type='submit']")];
const tabButtons = [...document.querySelectorAll("[data-input-type]")];
const textPanel = document.querySelector("#text-panel");
const drawingPanel = document.querySelector("#drawing-panel");
const canvas = document.querySelector("#dream-canvas");
const brushColorInput = document.querySelector("#brush-color");
const brushSizeInput = document.querySelector("#brush-size");
const clearCanvasButton = document.querySelector("#clear-canvas");
const toolButtons = [...document.querySelectorAll("[data-tool]")];

const canvasContext = canvas.getContext("2d");
const voiceInput = initializeVoiceInput({ root: dreamForm });
const supabase = await getSupabaseClient();
const existing = await supabase.auth.getSession();

let inputType = "text";
let activeTool = "pen";
let isDrawing = false;
let hasDrawing = false;
let lastPoint = null;
let submitProgressTimer = 0;
let submitProgressStartedAt = 0;

if (existing.data?.session) {
  window.location.href = "./dreams.html";
}

initializePrismTitles();
initializeCanvas();
initializeInputControls();

openRecordButton.addEventListener("click", openRecordModal);
recordCloseButton.addEventListener("click", closeRecordModal);
recordModal.addEventListener("pointerdown", (event) => {
  if (event.target === recordModal) {
    closeRecordModal();
  }
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !recordModal.classList.contains("hidden")) {
    closeRecordModal();
  }
});
authForm.addEventListener("submit", submitAuthForm);
dreamForm.addEventListener("submit", submitDreamAfterAuth);

function initializeInputControls() {
  for (const button of tabButtons) {
    button.addEventListener("click", () => setInputType(button.dataset.inputType));
  }

  for (const button of toolButtons) {
    button.addEventListener("click", () => setActiveTool(button.dataset.tool));
  }

  clearCanvasButton.addEventListener("click", () => {
    initializeCanvas();
    setRecordStatus("");
  });

  canvas.addEventListener("pointerdown", startDrawing);
  canvas.addEventListener("pointermove", continueDrawing);
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);
  canvas.addEventListener("pointerleave", stopDrawing);
}

function openRecordModal() {
  if (!recordUsernameInput.value.trim() && usernameInput.value.trim()) {
    recordUsernameInput.value = usernameInput.value.trim();
  }
  if (!recordPasswordInput.value && passwordInput.value) {
    recordPasswordInput.value = passwordInput.value;
  }
  recordModal.classList.remove("hidden");
  setPageStatus("");
  setRecordStatus("");
  clearSubmitProgressTimer();
  submitProgressEl.classList.add("hidden");
  window.setTimeout(() => {
    const target = inputType === "drawing" ? drawingNoteInput : textInput;
    target?.focus({ preventScroll: true });
  }, 80);
}

function closeRecordModal() {
  voiceInput.stop();
  recordModal.classList.add("hidden");
  clearSubmitProgressTimer();
  submitProgressEl.classList.add("hidden");
  setBusy(false);
  setRecordStatus("");
}

async function submitAuthForm(event) {
  event.preventDefault();

  const action = event.submitter?.dataset?.action || "sign-in";
  const username = normalizeUsername(usernameInput.value);
  const password = passwordInput.value;
  usernameInput.value = username;

  if (!isValidUsername(username)) {
    setPageStatus("账号名只能使用小写字母、数字、下划线，长度 3-24。", true);
    usernameInput.focus({ preventScroll: true });
    return;
  }

  if (!password || password.length < 6) {
    setPageStatus("密码至少需要 6 位。", true);
    passwordInput.focus({ preventScroll: true });
    return;
  }

  setAuthBusy(true);
  try {
    await authenticate({
      action,
      authEmail: toAuthEmail(username),
      password,
      setStatus: setPageStatus,
    });
    window.location.href = "./dreams.html";
  } catch (error) {
    setPageStatus(error.message || "登录失败。", true);
  } finally {
    setAuthBusy(false);
  }
}

async function submitDreamAfterAuth(event) {
  event.preventDefault();
  voiceInput.stop();

  const payload = buildPayload();
  if (payload.error) {
    setRecordStatus(payload.error, true);
    return;
  }

  const action = event.submitter?.dataset?.action || "sign-in";
  const username = normalizeUsername(recordUsernameInput.value);
  const password = recordPasswordInput.value;
  recordUsernameInput.value = username;

  if (!isValidUsername(username)) {
    setRecordStatus("账号名只能使用小写字母、数字、下划线，长度 3-24。", true);
    recordUsernameInput.focus({ preventScroll: true });
    return;
  }

  if (!password || password.length < 6) {
    setRecordStatus("密码至少需要 6 位。", true);
    recordPasswordInput.focus({ preventScroll: true });
    return;
  }

  setBusy(true);
  startSubmitProgress(inputType);
  const authEmail = toAuthEmail(username);

  let redirecting = false;
  try {
    await authenticate({
      action,
      authEmail,
      password,
      setStatus: setRecordStatus,
    });
    setSubmitProgress(18, "账号已确认", "正在把这个梦保存到你的梦境里。");

    const response = await apiPost("/api/dreams", payload.body);
    const dreamId = response?.dream?.id;
    if (!dreamId) {
      throw new Error("接口没有返回 dreamId。");
    }

    clearSubmitProgressTimer();
    setSubmitProgress(100, "梦境已提交", "已经进入生成队列，正在打开播放页。");
    redirecting = true;
    window.location.href = `./play.html?dreamId=${encodeURIComponent(dreamId)}`;
  } catch (error) {
    clearSubmitProgressTimer();
    setSubmitProgress(100, "提交失败", error.message || "梦境提交失败。", true);
    setRecordStatus(error.message || "梦境提交失败。", true);
  } finally {
    if (!redirecting) {
      setBusy(false);
    }
  }
}

async function authenticate({ action, authEmail, password, setStatus }) {
  if (action === "sign-up") {
    await signUp(authEmail, password, setStatus);
    return;
  }

  await signIn(authEmail, password, setStatus);
}

async function signIn(authEmail, password, setStatus) {
  setStatus("正在入梦。");
  const { error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, "登录失败。", "sign-in"));
  }
}

async function signUp(authEmail, password, setStatus) {
  setStatus("正在创建账号。");
  const { data, error } = await supabase.auth.signUp({
    email: authEmail,
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, "注册失败。", "sign-up"));
  }

  if (!data.session) {
    await signInAfterSignUp(authEmail, password, setStatus);
  }
}

async function signInAfterSignUp(authEmail, password, setStatus) {
  setStatus("账号已创建，正在入梦。");
  const { error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error) {
    console.warn("Auto sign-in after sign-up failed", error);
    throw new Error("账号已创建，但这次没有自动进入。请用刚才的账号名和密码再提交一次。");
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

  setRecordStatus("");
}

function setActiveTool(nextTool) {
  activeTool = nextTool === "eraser" ? "eraser" : "pen";
  for (const button of toolButtons) {
    button.classList.toggle("active", button.dataset.tool === activeTool);
  }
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

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function isValidUsername(username) {
  return USERNAME_PATTERN.test(username);
}

function toAuthEmail(username) {
  return `${username}@${ACCOUNT_DOMAIN}`;
}

function setPageStatus(message, isError = false) {
  pageStatusEl.textContent = message;
  pageStatusEl.classList.toggle("error", isError);
  pageStatusEl.classList.toggle("is-empty", !message);
}

function setRecordStatus(message, isError = false) {
  recordStatusEl.textContent = message;
  recordStatusEl.classList.toggle("error", isError);
  recordStatusEl.classList.toggle("is-empty", !message);
}

function setBusy(isBusy) {
  for (const button of submitButtons) {
    button.disabled = isBusy;
  }
  recordCloseButton.disabled = isBusy;
}

function setAuthBusy(isBusy) {
  for (const button of authSubmitButtons) {
    button.disabled = isBusy;
  }
}

function startSubmitProgress(type) {
  clearSubmitProgressTimer();
  submitProgressStartedAt = Date.now();
  submitProgressEl.classList.remove("hidden", "is-error");
  setSubmitProgress(
    8,
    type === "drawing" ? "整理绘画输入" : "整理文本输入",
    type === "drawing" ? "正在准备绘画里的梦境。" : "正在准备梦境文本。",
  );
  submitProgressTimer = window.setInterval(updateEstimatedSubmitProgress, 900);
}

function updateEstimatedSubmitProgress() {
  const elapsedMs = Date.now() - submitProgressStartedAt;
  if (elapsedMs < 7000) {
    const percent = 8 + Math.round((elapsedMs / 7000) * 18);
    setSubmitProgress(percent, "整理输入", "正在准备梦境整理请求。");
    return;
  }

  if (elapsedMs < 52000) {
    const percent = 26 + Math.round(((elapsedMs - 7000) / 45000) * 56);
    setSubmitProgress(percent, "模型正在生成", "正在生成整理后的梦境、解读和标签。");
    return;
  }

  const percent = Math.min(92, 82 + Math.round(((elapsedMs - 52000) / 60000) * 10));
  setSubmitProgress(percent, "等待模型返回", "如果响应较慢，请保持页面打开。");
}

function setSubmitProgress(percent, phase, detail, isError = false) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
  submitProgressPhaseEl.textContent = phase;
  submitProgressPercentEl.textContent = `${safePercent}%`;
  submitProgressFillEl.style.width = `${safePercent}%`;
  submitProgressDetailEl.textContent = detail;
  submitProgressEl.classList.toggle("is-error", isError);
}

function clearSubmitProgressTimer() {
  if (submitProgressTimer) {
    window.clearInterval(submitProgressTimer);
    submitProgressTimer = 0;
  }
}

function formatAuthError(error, fallbackMessage, action) {
  const rawMessage = typeof error?.message === "string" ? error.message : "";
  const rawCode = typeof error?.code === "string" ? error.code : "";
  const message = rawMessage.trim();
  const code = rawCode.trim();

  if (
    action === "sign-up" &&
    (!message || message === "{}" || code === "unexpected_failure")
  ) {
    console.warn("Sign-up failed", error);
    return "暂时无法创建账号，请稍后再试。";
  }

  if (
    code === "unexpected_failure" ||
    /confirmation email|confirm your email|email confirmation/iu.test(message)
  ) {
    console.warn("Auth confirmation blocked", error);
    return "账号还没有准备好，请稍后再试。";
  }

  return message || fallbackMessage;
}
