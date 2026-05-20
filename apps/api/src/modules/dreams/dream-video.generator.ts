import { generateMockVideo, orderKeyframes } from "./mock-video.generator";
import type { StoredDream, StoredKeyframeSummary, StoredVideoDraft } from "./dreams.types";
import {
  buildVeoPredictLongRunningRequest,
  pollVeoPredictOperation,
  submitVeoPredictLongRunning,
  type VeoImagePayload,
  VeoProviderError,
} from "./veo-video.provider";

type VideoProvider = "mock" | "veo";
type VideoGenerationSource = "real" | "mock";

export interface DreamVideoGenerationResult {
  draft: StoredVideoDraft;
  source: VideoGenerationSource;
  provider: VideoProvider;
  modelName: string | null;
  fallbackReason: string | null;
}

interface VideoProviderConfig {
  provider: VideoProvider;
  apiProfile: "google-predict-long-running";
  baseUrl: string | null;
  apiKey: string | null;
  modelName: string;
  durationSeconds: number;
  aspectRatio: string;
  resolution: string;
  realGenerationEnabled: boolean;
  pollIntervalMs: number;
  maxWaitMs: number;
}

const defaultVeoModel = "veo-3.1-fast-generate-001";

export async function generateDreamVideo(
  dream: StoredDream,
  selectedKeyframes: StoredKeyframeSummary[],
  options: { forceMock?: boolean } = {},
): Promise<DreamVideoGenerationResult> {
  const config = resolveVideoProviderConfig();
  const prompt = buildVeoVideoPrompt(dream, selectedKeyframes);

  if (options.forceMock || config.provider === "mock") {
    return {
      draft: generateMockVideo(dream, selectedKeyframes, {
        prompt,
        durationSeconds: config.durationSeconds,
        aspectRatio: config.aspectRatio,
        resolution: config.resolution,
        fallbackReason: options.forceMock ? "Fast demo mode used local video placeholder." : null,
      }),
      source: "mock",
      provider: "mock",
      modelName: "local-video-placeholder",
      fallbackReason: options.forceMock ? "Fast demo mode used local video placeholder." : null,
    };
  }

  const fallbackReason = resolveVeoFallbackReason(config);
  if (!fallbackReason) {
    try {
      const result = await generateRealVeoVideo(dream, selectedKeyframes, prompt, config);
      return {
        draft: result,
        source: "real",
        provider: "veo",
        modelName: config.modelName,
        fallbackReason: null,
      };
    } catch (error) {
      return createVeoFallbackResult(dream, selectedKeyframes, prompt, config, describeVeoError(error));
    }
  }

  return createVeoFallbackResult(dream, selectedKeyframes, prompt, config, fallbackReason);
}

async function generateRealVeoVideo(
  dream: StoredDream,
  selectedKeyframes: StoredKeyframeSummary[],
  prompt: string,
  config: VideoProviderConfig,
): Promise<StoredVideoDraft> {
  if (!config.baseUrl || !config.apiKey) {
    throw new Error("Veo provider configuration is incomplete.");
  }

  const orderedFrames = orderKeyframes(selectedKeyframes);
  const startFrame = orderedFrames.find((frame) => frame.frameType === "start");
  const endFrame = orderedFrames.find((frame) => frame.frameType === "end");
  if (!startFrame || !endFrame) {
    throw new Error("Veo video generation requires confirmed start and end keyframes.");
  }

  const requestBody = buildVeoPredictLongRunningRequest({
    prompt,
    startImage: await toVeoImagePayload(startFrame),
    endImage: await toVeoImagePayload(endFrame),
    durationSeconds: config.durationSeconds,
    aspectRatio: config.aspectRatio,
    resolution: config.resolution,
  });
  const providerConfig = {
    apiProfile: config.apiProfile,
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    modelName: config.modelName,
    durationSeconds: config.durationSeconds,
    aspectRatio: config.aspectRatio,
    resolution: config.resolution,
    pollIntervalMs: config.pollIntervalMs,
    maxWaitMs: config.maxWaitMs,
  };

  const submitResult = await submitVeoPredictLongRunning(providerConfig, requestBody);
  const pollResult = await pollVeoPredictOperation(providerConfig, submitResult.operationName);
  if (pollResult.errorMessage) {
    throw new Error(pollResult.errorMessage);
  }

  if (!pollResult.videoUrl && !pollResult.videoBytesBase64Encoded) {
    throw new Error("Veo generation completed without a video URL or inline video bytes.");
  }

  return {
    status: "succeeded",
    videoUrl: pollResult.videoUrl,
    thumbnailUrl: null,
    durationSeconds: config.durationSeconds,
    provider: "veo",
    modelName: config.modelName,
    prompt,
    selectedKeyframeIds: orderKeyframes(selectedKeyframes).map((frame) => frame.id),
    providerGenerationId: pollResult.operationName,
    aspectRatio: config.aspectRatio,
    resolution: config.resolution,
    errorMessage: null,
    videoBytesBase64Encoded: pollResult.videoBytesBase64Encoded,
    videoMimeType: pollResult.videoMimeType ?? "video/mp4",
  };
}

function createVeoFallbackResult(
  dream: StoredDream,
  selectedKeyframes: StoredKeyframeSummary[],
  prompt: string,
  config: VideoProviderConfig,
  fallbackReason: string,
): DreamVideoGenerationResult {
  return {
    draft: generateMockVideo(dream, selectedKeyframes, {
      prompt,
      durationSeconds: config.durationSeconds,
      aspectRatio: config.aspectRatio,
      resolution: config.resolution,
      fallbackReason,
    }),
    source: "mock",
    provider: "veo",
    modelName: config.modelName,
    fallbackReason,
  };
}

export function buildVeoVideoPrompt(dream: StoredDream, selectedKeyframes: StoredKeyframeSummary[]): string {
  const orderedFrames = orderKeyframes(selectedKeyframes);
  const startFrame = orderedFrames.find((frame) => frame.frameType === "start");
  const middleFrame = orderedFrames.find((frame) => frame.frameType === "middle");
  const endFrame = orderedFrames.find((frame) => frame.frameType === "end");

  return [
    "Create a short cinematic dream video using the confirmed storyboard.",
    "Use the start keyframe image as the first frame and the end keyframe image as the final frame.",
    "The middle keyframe is the central transformation beat that should guide the motion between them.",
    "Keep the movement gentle, surreal, coherent, and suitable for a general audience.",
    "Avoid text, subtitles, UI elements, logos, watermarks, horror, gore, or medical interpretation.",
    "",
    `Dream title: ${dream.title ?? "Untitled dream"}`,
    `Dream summary: ${dream.summary ?? dream.editedTranscript ?? "A recorded dream"}`,
    "",
    `Opening frame: ${formatFrameForPrompt(startFrame)}`,
    `Middle transformation: ${formatFrameForPrompt(middleFrame)}`,
    `Ending frame: ${formatFrameForPrompt(endFrame)}`,
    "",
    "Camera and motion: slow floating camera, soft transition, subtle parallax, quiet emotional pacing.",
  ].join("\n");
}

function resolveVideoProviderConfig(): VideoProviderConfig {
  const provider = normalizeVideoProvider(process.env.VIDEO_PROVIDER);
  return {
    provider,
    apiProfile: "google-predict-long-running",
    baseUrl: process.env.VIDEO_BASE_URL?.trim() || process.env.IMAGE_BASE_URL?.trim() || null,
    apiKey: process.env.VIDEO_API_KEY?.trim() || process.env.IMAGE_API_KEY?.trim() || null,
    modelName: process.env.VIDEO_MODEL?.trim() || defaultVeoModel,
    durationSeconds: resolveDurationSeconds(),
    aspectRatio: resolveAspectRatio(),
    resolution: process.env.VIDEO_RESOLUTION?.trim() || "720p",
    realGenerationEnabled:
      process.env.ENABLE_REAL_VIDEO_GENERATION === "true" || process.env.SMOKE_USE_REAL_VIDEO === "1",
    pollIntervalMs: resolvePositiveInteger(process.env.VIDEO_POLL_INTERVAL_MS, 15_000),
    maxWaitMs: resolvePositiveInteger(process.env.VIDEO_MAX_WAIT_MS, 900_000),
  };
}

function normalizeVideoProvider(rawProvider: string | undefined): VideoProvider {
  const provider = rawProvider?.trim().toLowerCase();
  if (provider === "veo") {
    return "veo";
  }
  return "mock";
}

function resolveVeoFallbackReason(config: VideoProviderConfig): string {
  if (!config.baseUrl || !config.apiKey || !config.modelName) {
    return "Veo video provider is selected, but VIDEO_BASE_URL, VIDEO_API_KEY, or VIDEO_MODEL is missing. Fallback mock video was created.";
  }

  if (!config.realGenerationEnabled) {
    return "Veo video provider is configured, but real video generation is disabled for this demo to avoid accidental cost. Fallback mock video was created.";
  }

  return "";
}

function resolveDurationSeconds(): number {
  const raw = process.env.VIDEO_DURATION_SECONDS?.trim();
  const parsed = raw ? Number(raw) : Number.NaN;
  if (parsed === 4 || parsed === 6 || parsed === 8) {
    return parsed;
  }
  return 6;
}

function resolveAspectRatio(): string {
  const raw = process.env.VIDEO_ASPECT_RATIO?.trim();
  return raw === "9:16" ? "9:16" : "16:9";
}

function formatFrameForPrompt(frame: StoredKeyframeSummary | undefined): string {
  if (!frame) {
    return "No confirmed frame was provided.";
  }

  return [
    frame.caption,
    frame.visualNotes,
    frame.prompt ? `Image prompt reference: ${frame.prompt}` : null,
  ]
    .filter(Boolean)
    .join(" ");
}

async function toVeoImagePayload(frame: StoredKeyframeSummary): Promise<VeoImagePayload> {
  const imageUrl = frame.imageUrl;
  if (!imageUrl) {
    throw new Error(`${frame.frameType} keyframe ${frame.id} has no imageUrl.`);
  }

  if (imageUrl.startsWith("data:")) {
    const parsed = parseImageDataUrl(imageUrl, frame);
    return {
      mimeType: parsed.mimeType,
      bytesBase64Encoded: parsed.base64,
    };
  }

  if (imageUrl.startsWith("gs://")) {
    return {
      mimeType: inferSupportedMimeType(imageUrl, frame),
      gcsUri: imageUrl,
    };
  }

  if (/^https?:\/\//u.test(imageUrl)) {
    const mimeType = inferSupportedMimeType(imageUrl, frame);
    if (process.env.VIDEO_DOWNLOAD_HTTP_IMAGES === "1" || process.env.VIDEO_DOWNLOAD_HTTP_IMAGES === "true") {
      return downloadHttpImage(imageUrl, mimeType);
    }
    return {
      mimeType,
      imageUrl,
    };
  }

  throw new Error(`${frame.frameType} keyframe ${frame.id} imageUrl is not a supported PNG/JPEG source.`);
}

function parseImageDataUrl(
  dataUrl: string,
  frame: StoredKeyframeSummary,
): { mimeType: "image/png" | "image/jpeg"; base64: string } {
  if (dataUrl.startsWith("data:image/svg+xml")) {
    throw new Error(`${frame.frameType} keyframe ${frame.id} is a mock SVG. Generate a real PNG/JPEG keyframe first.`);
  }

  const match = dataUrl.match(/^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/=\r\n]+)$/u);
  if (!match) {
    throw new Error(`${frame.frameType} keyframe ${frame.id} must be a PNG/JPEG base64 data URL.`);
  }

  return {
    mimeType: match[1] as "image/png" | "image/jpeg",
    base64: match[2].replace(/\s+/gu, ""),
  };
}

async function downloadHttpImage(imageUrl: string, expectedMimeType: "image/png" | "image/jpeg"): Promise<VeoImagePayload> {
  const response = await fetch(imageUrl, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) {
    throw new Error(`Could not download HTTP keyframe image. HTTP ${response.status}.`);
  }

  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const mimeType = contentType === "image/png" || contentType === "image/jpeg" ? contentType : expectedMimeType;
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType,
    bytesBase64Encoded: buffer.toString("base64"),
  };
}

function inferSupportedMimeType(value: string, frame: StoredKeyframeSummary): "image/png" | "image/jpeg" {
  const lowered = value.split("?")[0].toLowerCase();
  if (lowered.endsWith(".png")) {
    return "image/png";
  }
  if (lowered.endsWith(".jpg") || lowered.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  throw new Error(`${frame.frameType} keyframe ${frame.id} URL must end with .png, .jpg, or .jpeg.`);
}

function resolvePositiveInteger(raw: string | undefined, fallback: number): number {
  const parsed = raw ? Number(raw) : Number.NaN;
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

function describeVeoError(error: unknown): string {
  if (error instanceof VeoProviderError) {
    const summary = error.responseSummary ? ` ${error.responseSummary}` : "";
    return `Veo generation failed: ${error.message}${summary}`;
  }

  if (error instanceof Error) {
    return `Veo generation failed: ${error.message}`;
  }

  return `Veo generation failed: ${String(error)}`;
}
