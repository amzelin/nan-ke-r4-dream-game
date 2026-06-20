import { apiUrl, getConfig } from "./config.js";
import { getAccessToken } from "./supabase.js";

export async function apiGet(path) {
  const [config, token] = await Promise.all([getConfig(), getAccessToken()]);
  if (!token) {
    throw new Error("未登录。");
  }

  const response = await fetch(apiUrl(path, config), {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    window.location.href = "./login.html";
    throw new Error("登录已失效。");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error || `接口请求失败：${response.status}`);
  }

  return body;
}

export async function apiPost(path, payload) {
  const [config, token] = await Promise.all([getConfig(), getAccessToken()]);
  if (!token) {
    throw new Error("未登录。");
  }

  const response = await fetch(apiUrl(path, config), {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    window.location.href = "./login.html";
    throw new Error("登录已失效。");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error || `接口请求失败：${response.status}`);
  }

  return body;
}

export async function apiDelete(path) {
  const [config, token] = await Promise.all([getConfig(), getAccessToken()]);
  if (!token) {
    throw new Error("未登录。");
  }

  const response = await fetch(apiUrl(path, config), {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    window.location.href = "./login.html";
    throw new Error("登录已失效。");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error || `接口请求失败：${response.status}`);
  }

  return body;
}
