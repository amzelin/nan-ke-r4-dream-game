export type VeoApiProfile = "google-predict-long-running";

export interface VeoProviderConfig {
  apiProfile: VeoApiProfile;
  baseUrl: string;
  apiKey: string;
  modelName: string;
  durationSeconds: number;
  aspectRatio: string;
  resolution: string;
  pollIntervalMs?: number;
  maxWaitMs?: number;
}

export interface VeoImagePayload {
  mimeType: "image/png" | "image/jpeg";
  bytesBase64Encoded?: string;
  gcsUri?: string;
  imageUrl?: string;
}

export interface VeoPredictRequestInput {
  prompt: string;
  startImage: VeoImagePayload;
  endImage: VeoImagePayload;
  durationSeconds: number;
  aspectRatio: string;
  resolution: string;
}

export interface VeoSubmitResult {
  operationName: string;
  rawResponse: unknown;
  responseSummary: string;
}

export interface VeoPollResult {
  done: boolean;
  operationName: string;
  videoUrl: string | null;
  videoBytesBase64Encoded: string | null;
  videoMimeType: string | null;
  rawResponse: unknown;
  responseSummary: string;
  errorMessage: string | null;
}

export class VeoProviderError extends Error {
  constructor(
    message: string,
    readonly status: number | null = null,
    readonly responseSummary: string | null = null,
  ) {
    super(message);
    this.name = "VeoProviderError";
  }
}

export function buildVeoPredictLongRunningRequest(input: VeoPredictRequestInput): Record<string, unknown> {
  return {
    instances: [
      {
        prompt: input.prompt,
        image: toVeoRequestImage(input.startImage),
        lastFrame: toVeoRequestImage(input.endImage),
      },
    ],
    parameters: {
      sampleCount: 1,
      durationSeconds: input.durationSeconds,
      aspectRatio: input.aspectRatio,
      resolution: input.resolution,
      enhancePrompt: true,
      generateAudio: false,
    },
  };
}

export function buildVeoSubmitUrl(baseUrl: string, modelName: string): string {
  return buildVeoEndpoint(baseUrl, modelName, "predictLongRunning");
}

export function buildVeoFetchUrl(baseUrl: string, modelName: string): string {
  return buildVeoEndpoint(baseUrl, modelName, "fetchPredictOperation");
}

export async function submitVeoPredictLongRunning(
  config: VeoProviderConfig,
  requestBody: Record<string, unknown>,
): Promise<VeoSubmitResult> {
  const body = await postJson(buildVeoSubmitUrl(config.baseUrl, config.modelName), config.apiKey, requestBody);
  const operationName = extractOperationName(body);
  if (!operationName) {
    throw new VeoProviderError("Veo submit response did not include an operation name.", null, summarizeUnknown(body));
  }

  return {
    operationName,
    rawResponse: body,
    responseSummary: summarizeUnknown(body),
  };
}

export async function fetchVeoPredictOperation(
  config: VeoProviderConfig,
  operationName: string,
): Promise<VeoPollResult> {
  const body = await postJson(buildVeoFetchUrl(config.baseUrl, config.modelName), config.apiKey, { operationName });
  const errorMessage = extractOperationError(body);
  const video = extractGeneratedVideo(body);
  return {
    done: isOperationDone(body),
    operationName: extractOperationName(body) ?? operationName,
    videoUrl: video.videoUrl,
    videoBytesBase64Encoded: video.bytesBase64Encoded,
    videoMimeType: video.mimeType,
    rawResponse: body,
    responseSummary: summarizeUnknown(body),
    errorMessage,
  };
}

export async function pollVeoPredictOperation(
  config: VeoProviderConfig,
  operationName: string,
): Promise<VeoPollResult> {
  const startedAt = Date.now();
  const maxWaitMs = config.maxWaitMs ?? 900_000;
  const pollIntervalMs = Math.max(config.pollIntervalMs ?? 15_000, 1_000);
  let latest: VeoPollResult | null = null;

  while (Date.now() - startedAt <= maxWaitMs) {
    latest = await fetchVeoPredictOperation(config, operationName);
    if (latest.done || latest.errorMessage || latest.videoUrl) {
      return latest;
    }
    await sleep(pollIntervalMs);
  }

  return {
    done: false,
    operationName,
    videoUrl: latest?.videoUrl ?? null,
    videoBytesBase64Encoded: latest?.videoBytesBase64Encoded ?? null,
    videoMimeType: latest?.videoMimeType ?? null,
    rawResponse: latest?.rawResponse ?? null,
    responseSummary: latest?.responseSummary ?? "Polling timed out before a final Veo response was available.",
    errorMessage: `Polling timed out after ${maxWaitMs}ms.`,
  };
}

export function sanitizeVeoRequestBody(requestBody: Record<string, unknown>): Record<string, unknown> {
  return sanitizeValue(requestBody) as Record<string, unknown>;
}

export function extractOperationName(value: unknown): string | null {
  return findStringByKey(value, ["name", "operationName"], (candidate) => candidate.includes("operations/") || candidate.length > 8);
}

export function extractVideoUrl(value: unknown): string | null {
  return findStringByKey(value, ["videoUrl", "videoUri", "gcsUri", "uri", "url"], (candidate) =>
    /^(https?:\/\/|gs:\/\/)/u.test(candidate),
  );
}

export function extractGeneratedVideo(value: unknown): {
  videoUrl: string | null;
  bytesBase64Encoded: string | null;
  mimeType: string | null;
} {
  const videoUrl = extractVideoUrl(value);
  const videoObject = findVideoBytesObject(value);
  return {
    videoUrl,
    bytesBase64Encoded: readString(videoObject?.bytesBase64Encoded) ?? null,
    mimeType: readString(videoObject?.mimeType) ?? null,
  };
}

export function extractOperationError(value: unknown): string | null {
  const error = findObjectByKey(value, "error");
  if (!error) {
    return null;
  }
  const message = readString(error.message) ?? readString(error.error) ?? summarizeUnknown(error);
  return message.length > 500 ? `${message.slice(0, 500)}...` : message;
}

function toVeoRequestImage(image: VeoImagePayload): Record<string, unknown> {
  if (image.gcsUri) {
    return {
      gcsUri: image.gcsUri,
      mimeType: image.mimeType,
    };
  }

  if (image.imageUrl) {
    return {
      imageUrl: image.imageUrl,
      mimeType: image.mimeType,
    };
  }

  return {
    bytesBase64Encoded: image.bytesBase64Encoded,
    mimeType: image.mimeType,
  };
}

function buildVeoEndpoint(baseUrl: string, modelName: string, action: "predictLongRunning" | "fetchPredictOperation"): string {
  const configuredBaseUrl = baseUrl.trim().replace(/\/+$/u, "");
  if (!configuredBaseUrl) {
    throw new VeoProviderError("VIDEO_BASE_URL is required for the Veo provider.");
  }

  const substitutedBaseUrl = configuredBaseUrl.replaceAll("{model}", encodeURIComponent(modelName));
  const trimmedBaseUrl = substitutedBaseUrl.replace(/:(predictLongRunning|fetchPredictOperation)$/u, "");

  if (substitutedBaseUrl.endsWith(`:${action}`)) {
    return substitutedBaseUrl;
  }

  if (configuredBaseUrl.includes("{model}")) {
    return `${trimmedBaseUrl}:${action}`;
  }

  if (trimmedBaseUrl.includes("/models/")) {
    return `${trimmedBaseUrl}:${action}`;
  }

  return `${trimmedBaseUrl}/publishers/google/models/${encodeURIComponent(modelName)}:${action}`;
}

async function postJson(url: string, apiKey: string, requestBody: Record<string, unknown>): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });
  } catch (error) {
    throw new VeoProviderError(`Veo request could not connect to ${safeUrlHost(url)}: ${describeError(error)}`);
  }

  const responseText = await response.text().catch(() => "");
  const responseBody = parseJsonText(responseText);
  if (!response.ok) {
    throw new VeoProviderError(
      `Veo request failed with HTTP ${response.status}.`,
      response.status,
      summarizeUnknown(responseBody ?? responseText),
    );
  }

  return responseBody ?? responseText;
}

function parseJsonText(raw: string): unknown {
  if (!raw.trim()) {
    return null;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

function isOperationDone(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  return (value as Record<string, unknown>).done === true;
}

function findStringByKey(
  value: unknown,
  keys: string[],
  predicate: (candidate: string) => boolean = () => true,
): string | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findStringByKey(item, keys, predicate);
      if (found) {
        return found;
      }
    }
    return null;
  }

  const record = value as Record<string, unknown>;
  for (const key of keys) {
    const candidate = readString(record[key]);
    if (candidate && predicate(candidate)) {
      return candidate;
    }
  }

  for (const nested of Object.values(record)) {
    const found = findStringByKey(nested, keys, predicate);
    if (found) {
      return found;
    }
  }

  return null;
}

function findObjectByKey(value: unknown, key: string): Record<string, unknown> | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findObjectByKey(item, key);
      if (found) {
        return found;
      }
    }
    return null;
  }

  const record = value as Record<string, unknown>;
  const direct = record[key];
  if (direct && typeof direct === "object" && !Array.isArray(direct)) {
    return direct as Record<string, unknown>;
  }

  for (const nested of Object.values(record)) {
    const found = findObjectByKey(nested, key);
    if (found) {
      return found;
    }
  }

  return null;
}

function findVideoBytesObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findVideoBytesObject(item);
      if (found) {
        return found;
      }
    }
    return null;
  }

  const record = value as Record<string, unknown>;
  if (readString(record.bytesBase64Encoded)) {
    const mimeType = readString(record.mimeType);
    if (!mimeType || mimeType.startsWith("video/")) {
      return record;
    }
  }

  for (const nested of Object.values(record)) {
    const found = findVideoBytesObject(nested);
    if (found) {
      return found;
    }
  }

  return null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function summarizeUnknown(value: unknown): string {
  if (typeof value === "string") {
    return value.length > 2_000 ? `${value.slice(0, 2_000)}...` : value;
  }

  try {
    const summary = JSON.stringify(sanitizeValue(value), null, 2);
    return summary.length > 2_000 ? `${summary.slice(0, 2_000)}...` : summary;
  } catch {
    return String(value);
  }
}

function sanitizeValue(value: unknown): unknown {
  if (!value || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, nestedValue] of Object.entries(value)) {
    if (/api[-_]?key|authorization|token|secret|bytesBase64Encoded/iu.test(key)) {
      sanitized[key] = typeof nestedValue === "string" ? `<redacted:${(nestedValue as string).length} chars>` : "<redacted>";
      continue;
    }
    sanitized[key] = sanitizeValue(nestedValue);
  }
  return sanitized;
}

function safeUrlHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "configured Veo host";
  }
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }
  return String(error);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
