import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import process from "node:process";
import { buildVeoVideoPrompt } from "../apps/api/src/modules/dreams/dream-video.generator";
import type { StoredDream, StoredKeyframeSummary } from "../apps/api/src/modules/dreams/dreams.types";
import {
  buildVeoFetchUrl,
  buildVeoPredictLongRunningRequest,
  buildVeoSubmitUrl,
  pollVeoPredictOperation,
  sanitizeVeoRequestBody,
  submitVeoPredictLongRunning,
  VeoProviderError,
  type VeoApiProfile,
  type VeoImagePayload,
  type VeoProviderConfig,
} from "../apps/api/src/modules/dreams/veo-video.provider";

interface FileStore {
  dreams: StoredDream[];
  keyframes: StoredProbeKeyframe[];
}

type StoredProbeKeyframe = StoredKeyframeSummary & { dreamRecordId: string; createdAt?: string; updatedAt?: string };

interface ImageInspection {
  frameType: string;
  keyframeId: string;
  kind: "data-url" | "http-url" | "gcs-uri";
  mimeType: "image/png" | "image/jpeg";
  sourceSummary: string;
  byteLength?: number;
  base64?: string;
  url?: string;
}

interface ProbeOutput {
  createdAt: string;
  status: "dry_run_ready" | "submitted" | "succeeded" | "failed" | "blocked";
  dryRun: boolean;
  realRequestEnabled: boolean;
  config: Record<string, unknown>;
  dream?: Record<string, unknown>;
  keyframes?: Array<Record<string, unknown>>;
  promptPreview?: string;
  requestBody?: Record<string, unknown>;
  submit?: Record<string, unknown>;
  poll?: Record<string, unknown>;
  localVideo?: Record<string, unknown>;
  error?: Record<string, unknown>;
}

interface ProbeDreamSelection {
  dream: StoredDream;
  frames: StoredProbeKeyframe[];
  selectionMode: "selected" | "unselected-real-frames";
}

const defaultModel = "veo-3.1-fast-generate-001";
const placeholderBaseUrl = "https://example.invalid/v1/projects/demo-project/locations/us-central1";
const frameOrder = ["start", "middle", "end"];

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const allowUnselectedRealFrames = args.has("--allow-unselected-real-frames");
  const realRequestEnabled =
    process.env.RUN_REAL_VIDEO_PROBE === "1" &&
    (process.env.ENABLE_REAL_VIDEO_GENERATION === "true" || process.env.ENABLE_REAL_VIDEO_GENERATION === "1");
  const dryRun = args.has("--dry-run") || !realRequestEnabled;
  const output: ProbeOutput = {
    createdAt: new Date().toISOString(),
    status: "blocked",
    dryRun,
    realRequestEnabled,
    config: {},
  };

  try {
    if (allowUnselectedRealFrames && !dryRun) {
      throw new Error("--allow-unselected-real-frames is dry-run only. Confirm keyframes in the UI before a real video probe.");
    }

    const config = resolveProbeConfig(dryRun);
    output.config = describeConfig(config, dryRun);

    const pollOnlyOperationName = getArgValue(process.argv.slice(2), "--poll-operation") ?? process.env.VIDEO_PROBE_OPERATION_NAME?.trim();
    if (pollOnlyOperationName) {
      if (dryRun) {
        throw new Error("--poll-operation requires real probe switches because it calls fetchPredictOperation.");
      }
      const pollResult = await pollVeoPredictOperation(config, pollOnlyOperationName);
      output.poll = toPollOutput(pollResult);
      output.status = pollResult.videoUrl || pollResult.videoBytesBase64Encoded ? "succeeded" : "failed";
      if (pollResult.videoBytesBase64Encoded) {
        output.localVideo = await writeGeneratedVideoFile(output.createdAt, pollResult.videoBytesBase64Encoded, pollResult.videoMimeType);
      }
      if (pollResult.errorMessage && output.status !== "succeeded") {
        output.error = { message: pollResult.errorMessage };
      }
      await writeProbeOutput(output);
      if (output.status !== "succeeded") {
        process.exitCode = 1;
      }
      return;
    }

    const store = await readFileStore();
    const selection = selectProbeDream(store, allowUnselectedRealFrames);
    const selectedFrames = orderFrames(selection.frames);
    const startFrame = selectedFrames.find((frame) => frame.frameType === "start");
    const middleFrame = selectedFrames.find((frame) => frame.frameType === "middle");
    const endFrame = selectedFrames.find((frame) => frame.frameType === "end");

    if (!startFrame || !endFrame) {
      throw new Error("Veo probe requires confirmed start and end keyframes.");
    }

    const startImage = inspectImageUrl(startFrame.imageUrl, "start", startFrame.id);
    const middleImage =
      middleFrame && isSupportedVeoImageSource(middleFrame.imageUrl)
        ? inspectImageUrl(middleFrame.imageUrl, "middle", middleFrame.id)
        : null;
    const endImage = inspectImageUrl(endFrame.imageUrl, "end", endFrame.id);
    output.dream = {
      id: selection.dream.id,
      title: selection.dream.title,
      summary: selection.dream.summary,
      createdAt: selection.dream.createdAt,
      selectionMode: selection.selectionMode,
    };
    output.keyframes = selectedFrames.map((frame) => {
      const image =
        frame.id === startFrame.id ? startImage : frame.id === middleFrame?.id ? middleImage : frame.id === endFrame.id ? endImage : null;
      return {
        id: frame.id,
        frameType: frame.frameType,
        version: frame.version,
        provider: frame.provider ?? null,
        modelName: frame.modelName ?? null,
        selected: frame.isSelected,
        image: image
          ? {
              kind: image.kind,
              mimeType: image.mimeType,
              sourceSummary: image.sourceSummary,
              byteLength: image.byteLength ?? null,
            }
          : summarizeImageOnly(frame.imageUrl),
      };
    });

    const prompt = buildVeoVideoPrompt(selection.dream, selectedFrames);
    output.promptPreview = prompt.length > 1_200 ? `${prompt.slice(0, 1_200)}...` : prompt;

    const startPayload = await toVeoImagePayload(startImage, !dryRun);
    const endPayload = await toVeoImagePayload(endImage, !dryRun);
    const requestBody = buildVeoPredictLongRunningRequest({
      prompt,
      startImage: startPayload,
      endImage: endPayload,
      durationSeconds: config.durationSeconds,
      aspectRatio: config.aspectRatio,
      resolution: config.resolution,
    });
    output.requestBody = sanitizeVeoRequestBody(requestBody);

    if (dryRun) {
      output.status = "dry_run_ready";
      await writeProbeOutput(output);
      console.log("Veo probe dry-run ready. No provider request was sent.");
      console.log(`Dream: ${selection.dream.id}`);
      console.log(`Frame selection mode: ${selection.selectionMode}`);
      console.log(`Submit endpoint preview: ${buildVeoSubmitUrl(config.baseUrl, config.modelName)}`);
      return;
    }

    const submitResult = await submitVeoPredictLongRunning(config, requestBody);
    output.status = "submitted";
    output.submit = {
      operationName: submitResult.operationName,
      responseSummary: submitResult.responseSummary,
    };
    await writeProbeOutput(output);

    const pollResult = await pollVeoPredictOperation(config, submitResult.operationName);
    output.poll = toPollOutput(pollResult);
    output.status = pollResult.videoUrl || pollResult.videoBytesBase64Encoded ? "succeeded" : "failed";
    if (pollResult.videoBytesBase64Encoded) {
      output.localVideo = await writeGeneratedVideoFile(output.createdAt, pollResult.videoBytesBase64Encoded, pollResult.videoMimeType);
    }
    if (pollResult.errorMessage && output.status !== "succeeded") {
      output.error = { message: pollResult.errorMessage };
    }
    await writeProbeOutput(output);

    if (!pollResult.videoUrl && !pollResult.videoBytesBase64Encoded) {
      process.exitCode = 1;
      console.error("Veo probe submitted but did not return a video URL.");
      return;
    }

    console.log("Veo probe succeeded.");
    if (pollResult.videoUrl) {
      console.log(`Video URL: ${pollResult.videoUrl}`);
    }
    if (output.localVideo?.path) {
      console.log(`Local video file: ${output.localVideo.path}`);
    }
  } catch (error) {
    output.status = "failed";
    output.error = describeProbeError(error);
    await writeProbeOutput(output).catch(() => undefined);
    console.error(`Veo probe failed: ${output.error.message}`);
    process.exitCode = 1;
  }
}

function toPollOutput(pollResult: Awaited<ReturnType<typeof pollVeoPredictOperation>>): Record<string, unknown> {
  return {
    done: pollResult.done,
    operationName: pollResult.operationName,
    videoUrl: pollResult.videoUrl,
    hasVideoBytes: Boolean(pollResult.videoBytesBase64Encoded),
    videoMimeType: pollResult.videoMimeType,
    errorMessage: pollResult.errorMessage,
    responseSummary: pollResult.responseSummary,
  };
}

function resolveProbeConfig(dryRun: boolean): VeoProviderConfig {
  const apiProfile = (process.env.VIDEO_API_PROFILE?.trim() || "google-predict-long-running") as VeoApiProfile;
  if (apiProfile !== "google-predict-long-running") {
    throw new Error(`Unsupported VIDEO_API_PROFILE: ${apiProfile}`);
  }

  const explicitVeoProvider = process.env.VIDEO_PROVIDER?.trim().toLowerCase() === "veo";
  const videoBaseUrl = process.env.VIDEO_BASE_URL?.trim() || "";
  const videoApiKey = process.env.VIDEO_API_KEY?.trim() || "";
  const baseUrl = explicitVeoProvider || !dryRun ? videoBaseUrl : videoBaseUrl || placeholderBaseUrl;
  const apiKey = explicitVeoProvider || !dryRun ? videoApiKey : videoApiKey || "dry-run-placeholder-key";
  const modelName = process.env.VIDEO_MODEL?.trim() || defaultModel;

  if ((explicitVeoProvider || !dryRun) && (!baseUrl || !apiKey || !modelName)) {
    throw new Error("VIDEO_PROVIDER=veo requires VIDEO_BASE_URL, VIDEO_API_KEY, and VIDEO_MODEL before probing.");
  }

  return {
    apiProfile,
    baseUrl,
    apiKey,
    modelName,
    durationSeconds: resolveDurationSeconds(process.env.VIDEO_PROBE_DURATION_SECONDS ?? process.env.VIDEO_DURATION_SECONDS),
    aspectRatio: resolveAspectRatio(process.env.VIDEO_ASPECT_RATIO),
    resolution: process.env.VIDEO_RESOLUTION?.trim() || "720p",
    maxWaitMs: resolvePositiveInteger(process.env.VIDEO_PROBE_MAX_WAIT_MS, 900_000),
    pollIntervalMs: resolvePositiveInteger(process.env.VIDEO_PROBE_POLL_INTERVAL_MS, 15_000),
  };
}

function describeConfig(config: VeoProviderConfig, dryRun: boolean): Record<string, unknown> {
  return {
    apiProfile: config.apiProfile,
    baseUrlHost: safeUrlHost(config.baseUrl),
    submitUrl: buildVeoSubmitUrl(config.baseUrl, config.modelName),
    fetchUrl: buildVeoFetchUrl(config.baseUrl, config.modelName),
    hasApiKey: Boolean(config.apiKey && config.apiKey !== "dry-run-placeholder-key"),
    modelName: config.modelName,
    durationSeconds: config.durationSeconds,
    aspectRatio: config.aspectRatio,
    resolution: config.resolution,
    dryRun,
  };
}

async function readFileStore(): Promise<FileStore> {
  const filePath = resolveStorePath(process.env.FILE_DATA_STORE_PATH ?? "./storage/local/demo-db.json");
  const raw = await readFile(filePath, "utf8");
  const parsed = JSON.parse(raw) as Partial<FileStore>;
  return {
    dreams: parsed.dreams ?? [],
    keyframes: parsed.keyframes ?? [],
  };
}

function selectProbeDream(store: FileStore, allowUnselectedRealFrames: boolean): ProbeDreamSelection {
  const requestedDreamId = process.env.VIDEO_PROBE_DREAM_ID?.trim();
  if (allowUnselectedRealFrames && !requestedDreamId) {
    throw new Error("--allow-unselected-real-frames requires VIDEO_PROBE_DREAM_ID to avoid probing an arbitrary dream.");
  }

  const dreams = requestedDreamId
    ? store.dreams.filter((dream) => dream.id === requestedDreamId)
    : store.dreams.filter((dream) => !dream.deletedAt).sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  for (const dream of dreams) {
    const dreamFrames = store.keyframes.filter((frame) => frame.dreamRecordId === dream.id);
    const selectedFrames = dreamFrames.filter((frame) => frame.isSelected);
    const selectedCandidate = pickLatestFramesByType(selectedFrames, { realOnly: false, requireMiddle: false });
    const selectedRealCandidate = pickLatestFramesByType(selectedFrames, { realOnly: true, requireMiddle: false });

    if (selectedCandidate && (!allowUnselectedRealFrames || selectedRealCandidate)) {
      return {
        dream,
        frames: selectedCandidate,
        selectionMode: "selected",
      };
    }

    if (requestedDreamId && allowUnselectedRealFrames) {
      const unselectedRealCandidate = pickLatestFramesByType(dreamFrames, { realOnly: true, requireMiddle: true });
      if (unselectedRealCandidate) {
        return {
          dream,
          frames: unselectedRealCandidate,
          selectionMode: "unselected-real-frames",
        };
      }
    }
  }

  if (requestedDreamId) {
    const dreamFrames = store.keyframes.filter((frame) => frame.dreamRecordId === requestedDreamId);
    const hasRealFrameSet = Boolean(pickLatestFramesByType(dreamFrames, { realOnly: true, requireMiddle: true }));
    if (hasRealFrameSet && !allowUnselectedRealFrames) {
      throw new Error(
        `Dream ${requestedDreamId} has PNG/JPEG keyframes, but they are not selected. Confirm them in the UI or rerun dry-run with --allow-unselected-real-frames.`,
      );
    }

    throw new Error(`Dream ${requestedDreamId} does not have confirmed start and end keyframes.`);
  }

  throw new Error("No active dream has confirmed start and end keyframes. Confirm keyframes in the web demo first.");
}

function pickLatestFramesByType(
  frames: StoredProbeKeyframe[],
  options: { realOnly: boolean; requireMiddle: boolean },
): StoredProbeKeyframe[] | null {
  const sortedFrames = [...frames].sort((left, right) => {
    const versionCompare = right.version - left.version;
    if (versionCompare !== 0) {
      return versionCompare;
    }
    return String(right.updatedAt ?? right.createdAt ?? "").localeCompare(String(left.updatedAt ?? left.createdAt ?? ""));
  });
  const picked = ["start", "middle", "end"]
    .map((frameType) =>
      sortedFrames.find(
        (frame) =>
          frame.frameType === frameType && (!options.realOnly || isSupportedVeoImageSource(frame.imageUrl)),
      ),
    )
    .filter((frame): frame is StoredProbeKeyframe => Boolean(frame));

  const requiredFrameTypes = options.requireMiddle ? ["start", "middle", "end"] : ["start", "end"];
  const pickedTypes = new Set(picked.map((frame) => frame.frameType));
  return requiredFrameTypes.every((frameType) => pickedTypes.has(frameType)) ? picked : null;
}

function isSupportedVeoImageSource(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) {
    return false;
  }

  if (imageUrl.startsWith("data:image/png;base64,") || imageUrl.startsWith("data:image/jpeg;base64,")) {
    return true;
  }

  return (
    imageUrl.startsWith("gs://") ||
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) && Boolean(inferSupportedMimeType(imageUrl));
}

function inspectImageUrl(
  imageUrl: string | null | undefined,
  frameType: string,
  keyframeId: string,
): ImageInspection {
  if (!imageUrl) {
    throw new Error(`${frameType} keyframe ${keyframeId} has no imageUrl.`);
  }

  if (imageUrl.startsWith("data:")) {
    const parsed = parseDataUrl(imageUrl, frameType, keyframeId);
    return {
      frameType,
      keyframeId,
      kind: "data-url",
      mimeType: parsed.mimeType,
      sourceSummary: `data:${parsed.mimeType};base64,<${parsed.byteLength} bytes>`,
      byteLength: parsed.byteLength,
      base64: parsed.base64,
    };
  }

  if (/^https?:\/\//u.test(imageUrl)) {
    const mimeType = inferSupportedMimeType(imageUrl);
    if (!mimeType) {
      throw new Error(`${frameType} keyframe ${keyframeId} http image must end with .png, .jpg, or .jpeg.`);
    }
    return {
      frameType,
      keyframeId,
      kind: "http-url",
      mimeType,
      sourceSummary: safeUrlSummary(imageUrl),
      url: imageUrl,
    };
  }

  if (imageUrl.startsWith("gs://")) {
    const mimeType = inferSupportedMimeType(imageUrl);
    if (!mimeType) {
      throw new Error(`${frameType} keyframe ${keyframeId} GCS image must end with .png, .jpg, or .jpeg.`);
    }
    return {
      frameType,
      keyframeId,
      kind: "gcs-uri",
      mimeType,
      sourceSummary: imageUrl,
      url: imageUrl,
    };
  }

  throw new Error(`${frameType} keyframe ${keyframeId} imageUrl is not a supported PNG/JPEG data URL or URL.`);
}

async function toVeoImagePayload(image: ImageInspection, fetchHttpImage: boolean): Promise<VeoImagePayload> {
  if (image.kind === "data-url") {
    return {
      mimeType: image.mimeType,
      bytesBase64Encoded: image.base64,
    };
  }

  if (image.kind === "gcs-uri") {
    return {
      mimeType: image.mimeType,
      gcsUri: image.url,
    };
  }

  if (!fetchHttpImage) {
    return {
      mimeType: image.mimeType,
      imageUrl: image.url,
    };
  }

  const downloaded = await downloadHttpImage(image.url ?? "", image.mimeType);
  return {
    mimeType: downloaded.mimeType,
    bytesBase64Encoded: downloaded.base64,
  };
}

function parseDataUrl(
  dataUrl: string,
  frameType: string,
  keyframeId: string,
): { mimeType: "image/png" | "image/jpeg"; base64: string; byteLength: number } {
  if (dataUrl.startsWith("data:image/svg+xml")) {
    throw new Error(
      `${frameType} keyframe ${keyframeId} is a mock SVG. Generate real PNG/JPEG keyframes before a real Veo probe.`,
    );
  }

  const match = dataUrl.match(/^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/=\r\n]+)$/u);
  if (!match) {
    throw new Error(`${frameType} keyframe ${keyframeId} data URL must be PNG/JPEG base64.`);
  }

  const base64 = match[2].replace(/\s+/gu, "");
  return {
    mimeType: match[1] as "image/png" | "image/jpeg",
    base64,
    byteLength: Buffer.byteLength(base64, "base64"),
  };
}

async function downloadHttpImage(
  imageUrl: string,
  expectedMimeType: "image/png" | "image/jpeg",
): Promise<{ mimeType: "image/png" | "image/jpeg"; base64: string }> {
  const response = await fetch(imageUrl, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) {
    throw new Error(`Could not download http keyframe image. HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const mimeType =
    contentType === "image/png" || contentType === "image/jpeg" ? contentType : expectedMimeType;
  if (mimeType !== expectedMimeType) {
    throw new Error(`Downloaded image MIME mismatch. Expected ${expectedMimeType}, got ${mimeType}.`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  return {
    mimeType,
    base64: bytes.toString("base64"),
  };
}

function summarizeImageOnly(imageUrl: string | null | undefined): Record<string, unknown> {
  if (!imageUrl) {
    return { supportedForVeo: false, reason: "missing" };
  }
  if (imageUrl.startsWith("data:image/svg+xml")) {
    return { supportedForVeo: false, reason: "mock SVG" };
  }
  const mimeType = imageUrl.startsWith("data:image/png")
    ? "image/png"
    : imageUrl.startsWith("data:image/jpeg")
      ? "image/jpeg"
      : inferSupportedMimeType(imageUrl);
  return {
    supportedForVeo: Boolean(mimeType),
    mimeType,
    sourceSummary: imageUrl.startsWith("data:") ? `data:${mimeType};...` : safeUrlSummary(imageUrl),
  };
}

function orderFrames(frames: StoredKeyframeSummary[]): StoredKeyframeSummary[] {
  return [...frames].sort((left, right) => frameOrder.indexOf(left.frameType) - frameOrder.indexOf(right.frameType));
}

function inferSupportedMimeType(value: string): "image/png" | "image/jpeg" | null {
  const lowered = value.split("?")[0].toLowerCase();
  if (lowered.endsWith(".png")) {
    return "image/png";
  }
  if (lowered.endsWith(".jpg") || lowered.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  return null;
}

function resolveDurationSeconds(raw: string | undefined): number {
  const parsed = raw ? Number(raw) : Number.NaN;
  return parsed === 4 || parsed === 6 || parsed === 8 ? parsed : 4;
}

function resolveAspectRatio(raw: string | undefined): string {
  return raw?.trim() === "9:16" ? "9:16" : "16:9";
}

function resolvePositiveInteger(raw: string | undefined, fallback: number): number {
  const parsed = raw ? Number(raw) : Number.NaN;
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

function resolveStorePath(filePath: string): string {
  return isAbsolute(filePath) ? filePath : resolve(process.cwd(), filePath);
}

async function writeProbeOutput(output: ProbeOutput): Promise<void> {
  const outputDir = resolveStorePath(process.env.VIDEO_PROBE_OUTPUT_DIR ?? "./storage/local/video-probes");
  await mkdir(outputDir, { recursive: true });
  const fileName = `${output.createdAt.replace(/[:.]/gu, "-")}.json`;
  await writeFile(resolve(outputDir, fileName), `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Probe result written: ${resolve(outputDir, fileName)}`);
}

async function writeGeneratedVideoFile(
  createdAt: string,
  bytesBase64Encoded: string,
  mimeType: string | null,
): Promise<Record<string, unknown>> {
  const outputDir = resolveStorePath(process.env.VIDEO_PROBE_OUTPUT_DIR ?? "./storage/local/video-probes");
  await mkdir(outputDir, { recursive: true });
  const extension = mimeType === "video/webm" ? "webm" : "mp4";
  const filePath = resolve(outputDir, `${createdAt.replace(/[:.]/gu, "-")}.${extension}`);
  await writeFile(filePath, Buffer.from(bytesBase64Encoded, "base64"));
  return {
    path: filePath,
    mimeType: mimeType ?? "video/mp4",
    byteLength: Buffer.byteLength(bytesBase64Encoded, "base64"),
  };
}

function getArgValue(args: string[], name: string): string | null {
  const equalsPrefix = `${name}=`;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === name) {
      return args[index + 1] ?? null;
    }
    if (arg.startsWith(equalsPrefix)) {
      return arg.slice(equalsPrefix.length);
    }
  }
  return null;
}

function describeProbeError(error: unknown): Record<string, unknown> {
  if (error instanceof VeoProviderError) {
    return {
      message: error.message,
      status: error.status,
      responseSummary: error.responseSummary,
    };
  }
  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }
  return {
    message: String(error),
  };
}

function safeUrlHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "configured video host";
  }
}

function safeUrlSummary(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return "configured image URL";
  }
}

main().catch((error: unknown) => {
  console.error(`Veo probe crashed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
