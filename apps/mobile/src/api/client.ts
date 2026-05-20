import type {
  CreateDreamRequest,
  DreamDetailResponse,
  DreamKeyframeListResponse,
  DreamKeyframeRegenerateResponse,
  DreamKeyframeSelectResponse,
  DreamLatestVideoResponse,
  DreamListResponse,
  DreamQuickFlowResponse,
  DreamStatusResponse,
  DreamVideoRequestResponse,
} from "../../../../packages/shared/src/index";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `无法连接接口：${API_BASE_URL}。请先启动后端，或使用 demo:file:web 启动完整演示。原始错误：${reason}`,
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(body ? `接口请求失败：${response.status} ${body}` : `接口请求失败：${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function createDream(body: CreateDreamRequest) {
  return requestJson<{ dream: { id: string; status: string } }>("/dreams", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function createQuickDreamFlow(body: CreateDreamRequest) {
  return requestJson<DreamQuickFlowResponse>("/dreams/quick-flow", {
    method: "POST",
    body: JSON.stringify({ ...body, generationMode: "fast_demo" }),
  });
}

export function listDreams() {
  return requestJson<DreamListResponse>("/dreams");
}

export function getDream(dreamId: string) {
  return requestJson<DreamDetailResponse>(`/dreams/${dreamId}`);
}

export function getDreamStatus(dreamId: string) {
  return requestJson<DreamStatusResponse>(`/dreams/${dreamId}/status`);
}

export function requestKeyframes(dreamId: string) {
  return requestJson<{ dream: { id: string; status: string } }>(`/dreams/${dreamId}/keyframes`, {
    method: "POST",
  });
}

export function getKeyframes(dreamId: string) {
  return requestJson<DreamKeyframeListResponse>(`/dreams/${dreamId}/keyframes`);
}

export function selectKeyframe(dreamId: string, keyframeId: string) {
  return requestJson<DreamKeyframeSelectResponse>(`/dreams/${dreamId}/keyframes/${keyframeId}/select`, {
    method: "POST",
  });
}

export function regenerateKeyframe(dreamId: string, frameType: string) {
  return requestJson<DreamKeyframeRegenerateResponse>(`/dreams/${dreamId}/keyframes/${frameType}/regenerate`, {
    method: "POST",
  });
}

export function requestVideo(dreamId: string) {
  return requestJson<DreamVideoRequestResponse>(`/dreams/${dreamId}/videos`, {
    method: "POST",
  });
}

export function getLatestVideo(dreamId: string) {
  return requestJson<DreamLatestVideoResponse>(`/dreams/${dreamId}/videos/latest`);
}

export function completeQuickDreamFlow(dreamId: string) {
  return requestJson<DreamQuickFlowResponse>(`/dreams/${dreamId}/quick-flow`, {
    method: "POST",
  });
}

export function deleteDream(dreamId: string) {
  return requestJson<{ dream: { id: string; status: string } }>(`/dreams/${dreamId}`, {
    method: "DELETE",
  });
}
