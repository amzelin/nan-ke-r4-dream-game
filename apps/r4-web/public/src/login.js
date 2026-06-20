import { getSupabaseClient } from "./supabase.js";

const ACCOUNT_DOMAIN = "accounts.nanke.local";
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/u;

const authForm = document.querySelector("#auth-form");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const statusEl = document.querySelector("#status");
const submitButtons = [...authForm.querySelectorAll("button[type='submit']")];

const supabase = await getSupabaseClient();
const existing = await supabase.auth.getSession();
if (existing.data?.session) {
  window.location.href = "./dreams.html";
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const action = event.submitter?.dataset?.action || "sign-in";
  const username = normalizeUsername(usernameInput.value);
  const password = passwordInput.value;

  usernameInput.value = username;

  if (!isValidUsername(username)) {
    setStatus("账号名只能使用小写字母、数字、下划线，长度 3-24。", true);
    return;
  }

  if (!password || password.length < 6) {
    setStatus("密码至少需要 6 位。", true);
    return;
  }

  const authEmail = toAuthEmail(username);
  setBusy(true);

  try {
    if (action === "sign-up") {
      await signUp(authEmail, password);
      return;
    }

    await signIn(authEmail, password);
  } finally {
    setBusy(false);
  }
});

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function isValidUsername(username) {
  return USERNAME_PATTERN.test(username);
}

function toAuthEmail(username) {
  return `${username}@${ACCOUNT_DOMAIN}`;
}

async function signIn(authEmail, password) {
  setStatus("正在进入星图。");
  const { error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error) {
    setStatus(formatAuthError(error, "登录失败。", "sign-in"), true);
    return;
  }

  window.location.href = "./dreams.html";
}

async function signUp(authEmail, password) {
  setStatus("正在创建账号。");
  const { data, error } = await supabase.auth.signUp({
    email: authEmail,
    password,
  });

  if (error) {
    setStatus(formatAuthError(error, "注册失败。", "sign-up"), true);
    return;
  }

  if (!data.session) {
    await signInAfterSignUp(authEmail, password);
    return;
  }

  window.location.href = "./dreams.html";
}

async function signInAfterSignUp(authEmail, password) {
  setStatus("账号已创建，正在进入星图。");
  const { error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error) {
    console.warn("Auto sign-in after sign-up failed", error);
    setStatus("账号已创建，但这次没有自动进入。请用刚才的账号名和密码再登录一次。", true);
    return;
  }

  window.location.href = "./dreams.html";
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
  statusEl.classList.toggle("is-empty", !message);
}

function setBusy(isBusy) {
  for (const button of submitButtons) {
    button.disabled = isBusy;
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
