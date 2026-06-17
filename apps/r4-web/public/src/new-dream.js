import { apiPost } from "./api.js";
import { requireSession, signOut } from "./supabase.js";

const form = document.querySelector("#dream-form");
const textInput = document.querySelector("#dream-text");
const statusEl = document.querySelector("#status");
const signOutButton = document.querySelector("#sign-out");
const submitButton = form.querySelector("button[type='submit']");

await requireSession();

signOutButton.addEventListener("click", signOut);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = textInput.value.trim();
  if (text.length < 4) {
    setStatus("梦境内容至少需要 4 个字。", true);
    return;
  }

  submitButton.disabled = true;
  setStatus("正在整理梦境文本。");

  try {
    const response = await apiPost("/api/dreams", {
      inputType: "text",
      mode: "expanded",
      text,
    });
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

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}
