import { json } from "../_shared/http.js";

export function onRequestGet({ env }) {
  const supabaseUrl = String(env.SUPABASE_URL || "").trim();
  const supabasePublishableKey = String(env.SUPABASE_PUBLISHABLE_KEY || "").trim();
  const apiBaseUrl = String(env.API_BASE_URL || "").trim();

  const checks = {
    supabaseUrl: Boolean(supabaseUrl),
    supabasePublishableKey: Boolean(supabasePublishableKey),
    apiBaseUrl: Boolean(apiBaseUrl),
  };

  return json({
    ok: checks.supabaseUrl && checks.supabasePublishableKey,
    checks,
  });
}
