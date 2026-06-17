import { requireSession, signOut } from "./supabase.js";

await requireSession();

document.querySelector("#sign-out").addEventListener("click", signOut);
document.querySelector("#submit-placeholder").addEventListener("click", () => {
  document.querySelector("#status").textContent =
    "POST /api/dreams 尚未实现。本轮只验证登录后才能进入输入页。";
});
