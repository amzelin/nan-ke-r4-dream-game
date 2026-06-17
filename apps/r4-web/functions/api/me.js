import { json } from "../_shared/http.js";
import { requireUser } from "../_shared/supabase.js";

const ACCOUNT_EMAIL_DOMAIN = "@accounts.nanke.local";

export async function onRequestGet({ request, env }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  return json({
    id: result.user.id,
    username: usernameFromAuthEmail(result.user.email),
  });
}

function usernameFromAuthEmail(email) {
  const value = String(email || "").toLowerCase();
  if (!value.endsWith(ACCOUNT_EMAIL_DOMAIN)) {
    return null;
  }

  return value.slice(0, -ACCOUNT_EMAIL_DOMAIN.length);
}
