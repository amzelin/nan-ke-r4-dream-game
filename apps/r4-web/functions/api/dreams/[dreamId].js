import { errorJson, json } from "../../_shared/http.js";
import { requireUser, supabaseRestGet } from "../../_shared/supabase.js";

const DREAM_DETAIL_SELECT = [
  "id",
  "user_id",
  "title",
  "raw_dream",
  "normalized_dream",
  "input_type",
  "input_json",
  "brief_json",
  "status",
  "visibility",
  "spec_json",
  "extension_source",
  "insights_json",
  "error_message",
  "created_at",
  "updated_at",
].join(",");

export async function onRequestGet({ request, env, params }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  const dreamId = String(params.dreamId || "").trim();
  if (!dreamId) {
    return errorJson(400, "Missing dream id.");
  }

  const query = new URLSearchParams({
    select: DREAM_DETAIL_SELECT,
    id: `eq.${dreamId}`,
    user_id: `eq.${result.user.id}`,
    limit: "1",
  });

  try {
    const rows = await supabaseRestGet(result.config, result.token, `dreams?${query.toString()}`);
    const dream = rows[0];
    if (!dream) {
      return errorJson(404, "Dream not found.");
    }

    return json({ dream });
  } catch (error) {
    return errorJson(502, error.message || "Failed to query dream.");
  }
}
