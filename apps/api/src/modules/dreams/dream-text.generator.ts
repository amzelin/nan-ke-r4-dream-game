import Anthropic from "@anthropic-ai/sdk";
import {
  buildDreamStructurePrompt,
  dreamStructureSchema,
  type DreamStructureOutput,
} from "../../../../../packages/ai-contracts/src/index";
import { generateMockDreamText, type MockDreamText } from "./mock-dream-text.generator";
import type { KeyframeStoryboardFrame } from "./dreams.types";

type TextProvider = "anthropic" | "openai";

interface TextProviderConfig {
  provider: TextProvider;
  baseUrl: string;
  apiKey: string;
  modelName: string;
}

interface OpenAIChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: unknown;
    };
  }>;
}

export interface DreamTextGenerationResult {
  text: MockDreamText | null;
  source: "real" | "partial" | "mock" | "none";
  provider: TextProvider | null;
  modelName: string | null;
  fallbackReason: string | null;
}

export async function generateDreamText(
  inputText: string | null,
  options: { forceMock?: boolean } = {},
): Promise<DreamTextGenerationResult> {
  const text = inputText?.trim();
  if (!text) {
    return {
      text: null,
      source: "none",
      provider: null,
      modelName: null,
      fallbackReason: null,
    };
  }

  const mockText = generateMockDreamText(text);
  if (options.forceMock) {
    return {
      text: mockText,
      source: "mock",
      provider: null,
      modelName: "local-fast-demo",
      fallbackReason: "Fast demo mode used local text generation.",
    };
  }

  const config = resolveTextProviderConfig();

  if (!config) {
    return {
      text: mockText,
      source: "mock",
      provider: null,
      modelName: null,
      fallbackReason: "Real text generation is not configured.",
    };
  }

  try {
    const realOutput = await callStructuredTextGenerator(config, text);
      return {
        text: mapStructureToDreamText(realOutput),
        source: "real",
        provider: config.provider,
        modelName: config.modelName,
        fallbackReason: null,
      };
  } catch (error) {
    const fullGenerationFailure = error instanceof Error ? error.message : String(error);
    try {
      const realStoryboard = await callStoryboardGenerator(config, text);
        return {
          text: mockText
            ? {
                ...mockText,
                keyframeStoryboard: realStoryboard,
              }
            : null,
          source: "partial",
          provider: config.provider,
          modelName: config.modelName,
          fallbackReason: `完整文本生成失败：${fullGenerationFailure}`,
        };
    } catch (storyboardError) {
      const storyboardFailure = storyboardError instanceof Error ? storyboardError.message : String(storyboardError);
      return {
        text: mockText,
        source: "mock",
        provider: config.provider,
        modelName: config.modelName,
        fallbackReason: `完整文本生成失败：${fullGenerationFailure}；三关键帧分镜生成失败：${storyboardFailure}`,
      };
    }
  }
}

function resolveTextProviderConfig(): TextProviderConfig | null {
  const modelName = process.env.TEXT_MODEL?.trim();
  if (!modelName) {
    return null;
  }

  const provider = normalizeProvider(process.env.TEXT_PROVIDER);
  if (provider === "anthropic") {
    return readAnthropicConfig(modelName);
  }
  if (provider === "openai") {
    return readOpenAIConfig(modelName);
  }

  return readAnthropicConfig(modelName) ?? readOpenAIConfig(modelName);
}

function normalizeProvider(rawProvider: string | undefined): TextProvider | null {
  const provider = rawProvider?.trim().toLowerCase();
  if (!provider) {
    return null;
  }

  if (provider === "anthropic" || provider === "claude") {
    return "anthropic";
  }
  if (provider === "openai" || provider === "openai-compatible" || provider === "gpt") {
    return "openai";
  }

  return null;
}

function readAnthropicConfig(modelName: string): TextProviderConfig | null {
  const baseUrl = process.env.ANTHROPIC_BASE_URL?.trim();
  const apiKey = process.env.ANTHROPIC_AUTH_TOKEN?.trim();
  if (!baseUrl || !apiKey) {
    return null;
  }

  return {
    provider: "anthropic",
    baseUrl,
    apiKey,
    modelName,
  };
}

function readOpenAIConfig(modelName: string): TextProviderConfig | null {
  const baseUrl = process.env.TEXT_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.TEXT_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    return null;
  }

  return {
    provider: "openai",
    baseUrl,
    apiKey,
    modelName,
  };
}

async function callStructuredTextGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<DreamStructureOutput> {
  if (config.provider === "anthropic") {
    return callAnthropicTextGenerator(config, inputText);
  }

  return callOpenAITextGenerator(config, inputText);
}

async function callStoryboardGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<KeyframeStoryboardFrame[]> {
  if (config.provider === "anthropic") {
    return callAnthropicStoryboardGenerator(config, inputText);
  }

  return callOpenAIStoryboardGenerator(config, inputText);
}

async function callAnthropicStoryboardGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<KeyframeStoryboardFrame[]> {
  const client = new Anthropic({
    authToken: config.apiKey,
    baseURL: config.baseUrl.replace(/\/+$/u, ""),
    timeout: resolvePositiveInteger("TEXT_STORYBOARD_TIMEOUT_MS", 45_000),
    maxRetries: 0,
  });

  const response = await client.messages.create({
    model: config.modelName,
    max_tokens: resolvePositiveInteger("TEXT_STORYBOARD_MAX_TOKENS", 1_600),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: buildStoryboardPrompt(inputText),
          },
        ],
      },
    ],
  });

  const textContent = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  if (!textContent) {
    throw new Error("文本模型的分镜返回没有文本内容。");
  }

  return normalizeStoryboard(readStoryboardOnly(parseJsonContent(textContent)));
}

async function callOpenAIStoryboardGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<KeyframeStoryboardFrame[]> {
  const textContent = await callOpenAIChatCompletion({
    config,
    maxTokens: resolvePositiveInteger("TEXT_STORYBOARD_MAX_TOKENS", 1_600),
    prompt: buildStoryboardPrompt(inputText),
    timeoutMs: resolvePositiveInteger("TEXT_STORYBOARD_TIMEOUT_MS", 45_000),
  });

  return normalizeStoryboard(readStoryboardOnly(parseJsonContent(textContent)));
}

function readStoryboardOnly(parsedJson: unknown): KeyframeStoryboardFrame[] {
  if (!parsedJson || typeof parsedJson !== "object") {
    throw new Error("文本模型的分镜返回不是对象。");
  }

  const storyboard = (parsedJson as { keyframeStoryboard?: unknown }).keyframeStoryboard;
  if (!Array.isArray(storyboard)) {
    throw new Error("文本模型的分镜返回缺少 keyframeStoryboard。");
  }

  return storyboard.map((item) => {
    if (!item || typeof item !== "object") {
      throw new Error("文本模型的分镜条目不是对象。");
    }

    const frame = item as Record<string, unknown>;
    if (frame.frameType !== "start" && frame.frameType !== "middle" && frame.frameType !== "end") {
      throw new Error("文本模型的分镜条目包含无效 frameType。");
    }
    if (typeof frame.caption !== "string" || typeof frame.visualNotes !== "string" || typeof frame.prompt !== "string") {
      throw new Error("文本模型的分镜条目缺少 caption、visualNotes 或 prompt。");
    }

    return {
      frameType: frame.frameType,
      caption: frame.caption,
      visualNotes: frame.visualNotes,
      prompt: frame.prompt,
    };
  });
}

function resolvePositiveInteger(envName: string, fallback: number): number {
  const raw = process.env[envName]?.trim();
  const parsed = raw ? Number(raw) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.floor(parsed);
}

async function callAnthropicTextGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<DreamStructureOutput> {
  const client = new Anthropic({
    authToken: config.apiKey,
    baseURL: config.baseUrl.replace(/\/+$/u, ""),
    timeout: resolvePositiveInteger("TEXT_TIMEOUT_MS", 90_000),
    maxRetries: 0,
  });

  const response = await client.messages.create({
    model: config.modelName,
    max_tokens: resolvePositiveInteger("TEXT_MAX_TOKENS", 3_072),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: buildStructuredTextPrompt(inputText),
          },
        ],
      },
    ],
  });

  const textContent = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  if (!textContent) {
    throw new Error("文本模型返回没有文本内容。");
  }

  const parsedJson = parseJsonContent(textContent);
  const parsedStructure = dreamStructureSchema.safeParse(parsedJson);
  if (!parsedStructure.success) {
    throw new Error("文本模型返回不符合梦境结构 schema。");
  }

  return parsedStructure.data;
}

async function callOpenAITextGenerator(
  config: TextProviderConfig,
  inputText: string,
): Promise<DreamStructureOutput> {
  const textContent = await callOpenAIChatCompletion({
    config,
    maxTokens: resolvePositiveInteger("TEXT_MAX_TOKENS", 3_072),
    prompt: buildStructuredTextPrompt(inputText),
    timeoutMs: resolvePositiveInteger("TEXT_TIMEOUT_MS", 90_000),
  });

  const parsedJson = parseJsonContent(textContent);
  const parsedStructure = dreamStructureSchema.safeParse(parsedJson);
  if (!parsedStructure.success) {
    throw new Error("文本模型返回不符合梦境结构 schema。");
  }

  return parsedStructure.data;
}

async function callOpenAIChatCompletion(input: {
  config: TextProviderConfig;
  maxTokens: number;
  prompt: string;
  timeoutMs: number;
}): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${input.config.baseUrl.replace(/\/+$/u, "")}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${input.config.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: input.config.modelName,
        messages: [
          {
            role: "user",
            content: input.prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: input.maxTokens,
      }),
      signal: AbortSignal.timeout(input.timeoutMs),
    });
  } catch (error) {
    throw new Error(
      `文本模型请求无法连接 ${safeProviderHost(input.config.baseUrl)}，模型 ${input.config.modelName}，超时 ${input.timeoutMs}ms：${describeProviderError(error)}`,
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(body ? `文本模型请求失败，HTTP ${response.status}：${body.slice(0, 240)}` : `文本模型请求失败，HTTP ${response.status}`);
  }

  const body = (await response.json()) as OpenAIChatCompletionResponse;
  const content = body.choices?.[0]?.message?.content;
  if (typeof content === "string" && content.trim()) {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const textContent = content
      .map((block) => {
        if (typeof block === "string") {
          return block;
        }
        if (block && typeof block === "object" && "text" in block) {
          return String((block as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .join("\n")
      .trim();
    if (textContent) {
      return textContent;
    }
  }

  throw new Error("文本模型返回没有文本内容。");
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

function buildStructuredTextPrompt(inputText: string): string {
  return [
    "你是一个中文梦境记录 App 的整理助手。",
    "请把用户梦境整理成严格 JSON，只返回 JSON，不要 markdown，不要代码块。",
    "所有面向用户的字段值必须使用简体中文，包括标题、摘要、叙事、分析、标签、分镜说明和图片提示词。",
    "梦境分析必须温和、反思式、非医疗化。",
    "不要诊断，不要做确定性心理判断，不要给医疗建议。",
    "JSON 必须包含 title、summary、fullNarrative、analysis、plot、tags 以及 schema 中的其他字段。",
    buildDreamStructurePrompt(inputText),
  ].join("\n\n");
}

function buildStoryboardPrompt(inputText: string): string {
  return [
    "只返回严格 JSON。不要 markdown，不要代码块。",
    "用户描述了一个梦。请理解它，然后拆成正好三张图片关键帧。",
    "所有面向用户的字段值必须使用简体中文。",
    "关键帧必须是用户梦境中的具体时刻，不要写泛化模板。",
    "使用这个 JSON 结构：",
    JSON.stringify(
      {
        keyframeStoryboard: [
          {
            frameType: "start",
            caption: "梦境开场画面",
            visualNotes: "具体构图、主体、氛围、动作和象征",
            prompt: "用于生成开场关键帧的中文图片提示词",
          },
          {
            frameType: "middle",
            caption: "梦境转折画面",
            visualNotes: "具体变化、张力、运动和情绪升级",
            prompt: "用于生成转折关键帧的中文图片提示词",
          },
          {
            frameType: "end",
            caption: "梦境结尾画面",
            visualNotes: "具体最终构图、情绪落点和视觉连续性",
            prompt: "用于生成结尾关键帧的中文图片提示词",
          },
        ],
      },
      null,
      2,
    ),
    "规则：",
    "start = 第一个具体场景/动作。",
    "middle = 转化、冲突，或最奇异、最有张力的画面。",
    "end = 最终画面或情绪落点。",
    "每条 prompt 必须保留三帧之间的连续性锚点，并加入本帧独有的动作/状态。",
    "不要编造无关场景。如果梦境细节较少，保留用户原始细节，通过镜头、动作和情绪变化区分三帧。",
    "",
    "梦境原文：",
    inputText,
  ].join("\n");
}

function parseJsonContent(content: string): unknown {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/iu);
    if (fencedMatch?.[1]) {
      return JSON.parse(fencedMatch[1].trim());
    }

    const objectStart = trimmed.indexOf("{");
    const objectEnd = trimmed.lastIndexOf("}");
    if (objectStart >= 0 && objectEnd > objectStart) {
      return JSON.parse(trimmed.slice(objectStart, objectEnd + 1));
    }

    throw new Error("文本模型返回内容不是可解析的 JSON。");
  }
}

function mapStructureToDreamText(output: DreamStructureOutput): MockDreamText {
  return {
    title: output.title,
    summary: output.summary,
    fullNarrative: output.fullNarrative,
    analysisText: [output.analysis.text, output.analysis.disclaimer].filter(Boolean).join("\n\n"),
    emotionTags: output.tags.emotion.length ? output.tags.emotion : output.emotions.map((emotion) => emotion.label),
    sceneTags: output.tags.scene.length ? output.tags.scene : output.locations.map((location) => location.name),
    symbolTags: output.tags.symbol.length ? output.tags.symbol : output.symbols.map((symbol) => symbol.label),
    keyframeStoryboard: normalizeStoryboard(output.keyframeStoryboard),
  };
}

function normalizeStoryboard(frames: DreamStructureOutput["keyframeStoryboard"]): KeyframeStoryboardFrame[] {
  const order: Array<KeyframeStoryboardFrame["frameType"]> = ["start", "middle", "end"];
  const byType = new Map(frames.map((frame) => [frame.frameType, frame]));
  return order.map((frameType) => {
    const frame = byType.get(frameType);
    if (!frame) {
      return {
        frameType,
        caption: `${toChineseFrameType(frameType)}关键帧`,
        visualNotes: `同一个梦境故事中的${toChineseFrameType(frameType)}画面`,
        prompt: `同一个梦境故事中的${toChineseFrameType(frameType)}画面，电影感，画面连贯，不要文字`,
      };
    }
    return {
      frameType,
      caption: frame.caption,
      visualNotes: frame.visualNotes,
      prompt: frame.prompt,
    };
  });
}

function toChineseFrameType(frameType: KeyframeStoryboardFrame["frameType"]): string {
  const labels: Record<KeyframeStoryboardFrame["frameType"], string> = {
    start: "开场",
    middle: "转折",
    end: "结尾",
  };
  return labels[frameType];
}
