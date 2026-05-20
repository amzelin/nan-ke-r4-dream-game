import { generateMockKeyframe, generateMockKeyframes, type MockKeyframeDraft } from "./mock-keyframes.generator";
import type { StoredDream } from "./dreams.types";

export interface GeneratedKeyframeDraft extends MockKeyframeDraft {
  provider: string;
  modelName: string | null;
}

export interface DreamKeyframeGenerationResult {
  frames: GeneratedKeyframeDraft[];
  source: "real" | "mixed" | "mock";
  provider: string | null;
  modelName: string | null;
  fallbackReason: string | null;
}

interface ImageGenerationResponse {
  data?: Array<{
    url?: string | null;
    b64_json?: string | null;
  }>;
}

export async function generateDreamKeyframes(
  dream: StoredDream,
  options: { forceMock?: boolean } = {},
): Promise<DreamKeyframeGenerationResult> {
  const mockFrames = generateMockKeyframes(dream).map((frame) => ({
    ...frame,
    provider: "mock",
    modelName: "local-svg-demo",
  }));
  if (options.forceMock) {
    return {
      frames: mockFrames,
      source: "mock",
      provider: "mock",
      modelName: "local-svg-demo",
      fallbackReason: "Fast demo mode used local keyframe images.",
    };
  }

  const provider = process.env.IMAGE_PROVIDER?.trim().toLowerCase();
  const baseUrl = process.env.IMAGE_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.IMAGE_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const modelName = process.env.IMAGE_MODEL?.trim();

  if (provider !== "openai" && provider !== "openai-compatible") {
    return {
      frames: mockFrames,
      source: "mock",
      provider: "mock",
      modelName: null,
      fallbackReason: "Real image generation is not enabled.",
    };
  }

  if (!baseUrl || !apiKey || !modelName) {
    return {
      frames: mockFrames,
      source: "mock",
      provider: provider,
      modelName: modelName || null,
      fallbackReason: "Real image generation is not configured.",
    };
  }

  const frames: GeneratedKeyframeDraft[] = [];
  const fallbackReasons: string[] = [];
  let realCount = 0;

  for (const frame of mockFrames) {
    try {
      const imageUrl = await callOpenAICompatibleImageGenerator({
        apiKey,
        baseUrl,
        modelName,
        prompt: buildImagePrompt(frame.prompt),
      });
      frames.push({
        ...frame,
        imageUrl,
        provider,
        modelName,
      });
      realCount += 1;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      fallbackReasons.push(`${frame.frameType}: ${reason}`);
      frames.push(frame);
    }
  }

  if (realCount === 0) {
    return {
      frames,
      source: "mock",
      provider,
      modelName,
      fallbackReason: fallbackReasons.join("；") || "真实图片生成全部失败，已回退本地占位。",
    };
  }

  if (realCount === frames.length) {
    return {
      frames,
      source: "real",
      provider,
      modelName,
      fallbackReason: null,
    };
  }

  return {
    frames,
    source: "mixed",
    provider,
    modelName,
    fallbackReason: fallbackReasons.join("; "),
  };
}

export async function generateDreamKeyframe(
  dream: StoredDream,
  frameType: string,
  version: number,
  options: { forceMock?: boolean } = {},
): Promise<DreamKeyframeGenerationResult> {
  const mockFrame: GeneratedKeyframeDraft = {
    ...generateMockKeyframe(dream, frameType, version),
    provider: "mock",
    modelName: "local-svg-demo",
  };
  if (options.forceMock) {
    return {
      frames: [mockFrame],
      source: "mock",
      provider: "mock",
      modelName: "local-svg-demo",
      fallbackReason: "Fast demo mode used local keyframe images.",
    };
  }

  const provider = process.env.IMAGE_PROVIDER?.trim().toLowerCase();
  const baseUrl = process.env.IMAGE_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.IMAGE_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  const modelName = process.env.IMAGE_MODEL?.trim();

  if (provider !== "openai" && provider !== "openai-compatible") {
    return {
      frames: [mockFrame],
      source: "mock",
      provider: "mock",
      modelName: null,
      fallbackReason: "Real image generation is not enabled.",
    };
  }

  if (!baseUrl || !apiKey || !modelName) {
    return {
      frames: [mockFrame],
      source: "mock",
      provider,
      modelName: modelName || null,
      fallbackReason: "Real image generation is not configured.",
    };
  }

  try {
    const imageUrl = await callOpenAICompatibleImageGenerator({
      apiKey,
      baseUrl,
      modelName,
      prompt: buildImagePrompt(mockFrame.prompt),
    });
    return {
      frames: [
        {
          ...mockFrame,
          imageUrl,
          provider,
          modelName,
        },
      ],
      source: "real",
      provider,
      modelName,
      fallbackReason: null,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      frames: [mockFrame],
      source: "mock",
      provider,
      modelName,
      fallbackReason: reason,
    };
  }
}

async function callOpenAICompatibleImageGenerator(input: {
  apiKey: string;
  baseUrl: string;
  modelName: string;
  prompt: string;
}): Promise<string> {
  const timeoutMs = resolveImageTimeoutMs();
  let response: Response;
  try {
    response = await fetch(`${input.baseUrl.replace(/\/+$/u, "")}/images/generations`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${input.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(buildImageGenerationRequestBody(input.modelName, input.prompt)),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new Error(
      `图片模型请求无法连接 ${safeProviderHost(input.baseUrl)}，模型 ${input.modelName}，超时 ${timeoutMs}ms：${describeProviderError(error)}`,
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(body ? `图片模型请求失败，HTTP ${response.status}：${body.slice(0, 240)}` : `图片模型请求失败，HTTP ${response.status}`);
  }

  const body = (await response.json()) as ImageGenerationResponse;
  const firstImage = body.data?.[0];
  if (firstImage?.b64_json) {
    return `data:image/png;base64,${firstImage.b64_json}`;
  }
  if (firstImage?.url) {
    return firstImage.url;
  }

  throw new Error("Image response did not include url or b64_json.");
}

function buildImageGenerationRequestBody(modelName: string, prompt: string): {
  model: string;
  prompt: string;
  n: number;
  size: string;
  quality?: string;
} {
  const quality = process.env.IMAGE_QUALITY?.trim();
  return {
    model: modelName,
    prompt,
    n: 1,
    size: process.env.IMAGE_SIZE?.trim() || "auto",
    ...(quality ? { quality } : {}),
  };
}

function safeProviderHost(baseUrl: string): string {
  try {
    return new URL(baseUrl).host;
  } catch {
    return "configured provider host";
  }
}

function describeProviderError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }

  const parts = [`${error.name}: ${error.message}`];
  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === "object") {
    const causeRecord = cause as Record<string, unknown>;
    const code = typeof causeRecord.code === "string" ? causeRecord.code : null;
    const message = typeof causeRecord.message === "string" ? causeRecord.message : null;
    const causeParts = [code, message].filter(Boolean);
    if (causeParts.length > 0) {
      parts.push(`cause=${causeParts.join(" ")}`);
    }
  }

  return parts.join("; ");
}

function buildImagePrompt(prompt: string): string {
  return [
    prompt,
    "生成一张电影感的梦境关键帧。",
    "画面中不要出现文字、字幕、界面元素或水印。",
    "保持氛围感、连贯性，并适合一般受众观看。",
  ].join("\n");
}

function resolveImageTimeoutMs(): number {
  const raw = process.env.IMAGE_TIMEOUT_MS?.trim();
  const parsed = raw ? Number(raw) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 180000;
  }
  return Math.floor(parsed);
}
