import { json } from "../_shared/http.js";
import { getSupabaseConfig } from "../_shared/supabase.js";

export function onRequestGet({ env }) {
  const config = getSupabaseConfig(env) || {
    supabaseUrl: "",
    supabasePublishableKey: "",
  };

  return json({
    supabaseUrl: config.supabaseUrl,
    supabasePublishableKey: config.supabasePublishableKey,
    apiBaseUrl: env.API_BASE_URL || "",
  });
}
