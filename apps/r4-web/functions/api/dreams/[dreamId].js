import { errorJson, json } from "../../_shared/http.js";
import { requireUser, supabaseRestGet } from "../../_shared/supabase.js";
import { getSupabaseServiceConfig, supabaseRestPatch } from "../../_shared/supabase-service.js";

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

const DREAM_JOB_SELECT = [
  "id",
  "dream_id",
  "stage",
  "status",
  "progress",
  "provider_path",
  "model",
  "input_json",
  "output_json",
  "error_message",
  "started_at",
  "finished_at",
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

    const jobs = await fetchDreamJobs(result.config, result.token, dreamId, result.user.id);

    return json({ dream, jobs });
  } catch (error) {
    return errorJson(502, error.message || "Failed to query dream.");
  }
}

export async function onRequestDelete({ request, env, params }) {
  const result = await requireUser(request, env);
  if (result.response) {
    return result.response;
  }

  const dreamId = String(params.dreamId || "").trim();
  if (!dreamId) {
    return errorJson(400, "Missing dream id.");
  }

  const serviceConfig = getSupabaseServiceConfig(env);
  if (!serviceConfig) {
    return errorJson(500, "Supabase service environment is not configured.");
  }

  const query = new URLSearchParams({
    id: `eq.${dreamId}`,
    user_id: `eq.${result.user.id}`,
    select: DREAM_DETAIL_SELECT,
    limit: "1",
  });

  try {
    const rows = await supabaseRestPatch(serviceConfig, `dreams?${query.toString()}`, {
      error_message: "用户已删除梦境。",
      status: "deleted",
      updated_at: new Date().toISOString(),
    });
    const dream = Array.isArray(rows) ? rows[0] : rows;
    if (!dream) {
      return errorJson(404, "Dream not found.");
    }
    return json({ dream });
  } catch (error) {
    return errorJson(502, error.message || "Failed to delete dream.");
  }
}

async function fetchDreamJobs(config, token, dreamId, userId) {
  const query = new URLSearchParams({
    select: DREAM_JOB_SELECT,
    dream_id: `eq.${dreamId}`,
    user_id: `eq.${userId}`,
    order: "created_at.desc",
    limit: "8",
  });

  try {
    return await supabaseRestGet(config, token, `dream_jobs?${query.toString()}`);
  } catch {
    return [];
  }
}
