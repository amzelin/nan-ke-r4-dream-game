let cachedConfig;

export async function getConfig() {
  if (cachedConfig) {
    return cachedConfig;
  }

  const response = await fetch("/api/config", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("无法读取公开配置。");
  }

  const config = await response.json();
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    throw new Error("缺少 SUPABASE_URL 或 SUPABASE_PUBLISHABLE_KEY。");
  }

  cachedConfig = config;
  return cachedConfig;
}

export function apiUrl(path, config) {
  const baseUrl = (config?.apiBaseUrl || "").replace(/\/+$/u, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}
