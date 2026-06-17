import { errorJson } from "./http.js";

export function getSupabaseConfig(env) {
  const supabaseUrl = String(env.SUPABASE_URL || "").replace(/\/+$/u, "");
  const supabasePublishableKey = String(env.SUPABASE_PUBLISHABLE_KEY || "");

  if (!supabaseUrl || !supabasePublishableKey) {
    return null;
  }

  return {
    supabaseUrl,
    supabasePublishableKey,
  };
}

export function extractBearerToken(request) {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/iu.exec(header);
  return match?.[1] || null;
}

export async function requireUser(request, env) {
  const config = getSupabaseConfig(env);
  if (!config) {
    return {
      response: errorJson(500, "Supabase public environment is not configured."),
    };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return {
      response: errorJson(401, "Missing bearer token."),
    };
  }

  const response = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: config.supabasePublishableKey,
      authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return {
      response: errorJson(401, "Invalid or expired bearer token."),
    };
  }

  return {
    config,
    token,
    user: await response.json(),
  };
}

export async function supabaseRestGet(config, token, path) {
  const response = await fetch(`${config.supabaseUrl}/rest/v1/${path}`, {
    headers: {
      apikey: config.supabasePublishableKey,
      authorization: `Bearer ${token}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(details || `Supabase REST request failed with ${response.status}`);
  }

  return response.json();
}
