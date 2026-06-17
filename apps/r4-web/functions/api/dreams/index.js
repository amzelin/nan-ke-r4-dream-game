import { errorJson, json } from "../../_shared/http.js";
import { requireUser, supabaseRestGet } from "../../_shared/supabase.js";

const DREAM_LIST_SELECT = [
  "id",
  "title",
  "status",
  "visibility",
  "error_message",
  "created_at",
  "updated_at",
].join(",");

export async function onRequestGet({ request, env }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  const userId = encodeURIComponent(result.user.id);
  const query = new URLSearchParams({
    select: DREAM_LIST_SELECT,
    user_id: `eq.${userId}`,
    order: "created_at.desc",
    limit: "50",
  });

  try {
    const items = await supabaseRestGet(result.config, result.token, `dreams?${query.toString()}`);
    return json({ items });
  } catch (error) {
    return errorJson(502, error.message || "Failed to query dreams.");
  }
}
