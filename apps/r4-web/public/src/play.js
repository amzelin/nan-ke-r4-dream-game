import { apiGet } from "./api.js";
import { requireSession, signOut } from "./supabase.js";

document.querySelector("#sign-out").addEventListener("click", signOut);

await requireSession();

const params = new URLSearchParams(window.location.search);
const dreamId = params.get("dreamId");
const titleEl = document.querySelector("#dream-title");
const statusEl = document.querySelector("#dream-status");
const bundleEl = document.querySelector("#bundle-status");

if (!dreamId) {
  bundleEl.textContent = "缺少 dreamId。";
} else {
  try {
    const response = await apiGet(`/api/dreams/${encodeURIComponent(dreamId)}`);
    const dream = response.dream;
    titleEl.textContent = dream.title || "未命名梦境";
    statusEl.textContent = dream.status || "";
    bundleEl.textContent = JSON.stringify(
      {
        dreamId: dream.id,
        status: dream.status,
        hasSpecJson: Boolean(dream.spec_json),
        hasExtensionSource: Boolean(dream.extension_source),
        hasInsightsJson: Boolean(dream.insights_json),
      },
      null,
      2,
    );
  } catch (error) {
    bundleEl.textContent = error.message || "读取梦境失败。";
  }
}
