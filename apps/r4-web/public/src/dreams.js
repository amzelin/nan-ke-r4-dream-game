import { apiGet } from "./api.js";
import { signOut } from "./supabase.js";

const listEl = document.querySelector("#dream-list");
const usernameEl = document.querySelector("#user-username");
document.querySelector("#sign-out").addEventListener("click", signOut);

try {
  const [me, dreams] = await Promise.all([apiGet("/api/me"), apiGet("/api/dreams")]);
  usernameEl.textContent = me.username ? `@${me.username}` : "";
  renderDreams(dreams.items || []);
} catch (error) {
  listEl.innerHTML = `<p class="status error">${escapeHtml(error.message || "加载失败。")}</p>`;
}

function renderDreams(items) {
  if (!items.length) {
    listEl.innerHTML = `
      <section class="panel">
        <h2>还没有梦境</h2>
        <p class="muted">登录闭环已经接好。真实生成接口会在下一阶段接入。</p>
        <a class="dream-row" href="./new.html">去记录一个梦</a>
      </section>
    `;
    return;
  }

  listEl.innerHTML = items.map(renderDreamRow).join("");
}

function renderDreamRow(item) {
  const title = escapeHtml(item.title || "未命名梦境");
  const status = escapeHtml(item.status || "unknown");
  const inputType = escapeHtml(item.input_type || "text");
  const createdAt = item.created_at ? new Date(item.created_at).toLocaleString("zh-CN") : "";
  const href = `./play.html?dreamId=${encodeURIComponent(item.id)}`;
  return `
    <a class="dream-row" href="${href}">
      <strong>${title}</strong>
      <span class="row-meta">
        <span class="tag">${status}</span>
        <span class="tag">${inputType}</span>
        <span>${escapeHtml(createdAt)}</span>
      </span>
    </a>
  `;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/gu, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}
