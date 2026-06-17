import { getConfig } from "./config.js";

let clientPromise;

export async function getSupabaseClient() {
  if (!clientPromise) {
    clientPromise = createClient();
  }

  return clientPromise;
}

async function createClient() {
  const [{ createClient }, config] = await Promise.all([
    import("https://esm.sh/@supabase/supabase-js@2"),
    getConfig(),
  ]);

  return createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
}

export async function requireSession() {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  const session = data?.session ?? null;

  if (error || !session) {
    window.location.href = "./login.html";
    return null;
  }

  return session;
}

export async function getAccessToken() {
  const session = await requireSession();
  return session?.access_token ?? null;
}

export async function signOut() {
  const supabase = await getSupabaseClient();
  await supabase.auth.signOut();
  window.location.href = "./login.html";
}
