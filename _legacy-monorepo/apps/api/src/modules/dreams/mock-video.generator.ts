import { createHash } from "node:crypto";
import type { StoredDream, StoredKeyframeSummary, StoredVideoDraft } from "./dreams.types";

export interface MockVideoOptions {
  prompt?: string;
  durationSeconds?: number;
  aspectRatio?: string;
  resolution?: string;
  fallbackReason?: string | null;
}

const frameOrder = ["start", "middle", "end"];

export function generateMockVideo(
  dream: StoredDream,
  selectedKeyframes: StoredKeyframeSummary[],
  options: MockVideoOptions = {},
): StoredVideoDraft {
  const orderedFrames = orderKeyframes(selectedKeyframes);
  const title = dream.title ?? "未命名梦境";
  const summary = dream.summary ?? dream.editedTranscript ?? "一段被记录下来的梦境";
  const prompt = options.prompt ?? buildMockVideoPrompt(dream, orderedFrames);

  return {
    status: "succeeded",
    videoUrl: null,
    thumbnailUrl: createVideoThumbnail(title, summary, orderedFrames),
    durationSeconds: options.durationSeconds ?? 6,
    provider: "mock",
    modelName: "local-video-placeholder",
    prompt,
    selectedKeyframeIds: orderedFrames.map((frame) => frame.id),
    aspectRatio: options.aspectRatio ?? "16:9",
    resolution: options.resolution ?? "960x540",
    errorMessage: options.fallbackReason ?? null,
  };
}

export function orderKeyframes(selectedKeyframes: StoredKeyframeSummary[]): StoredKeyframeSummary[] {
  return [...selectedKeyframes].sort(
    (left, right) => frameOrder.indexOf(left.frameType) - frameOrder.indexOf(right.frameType),
  );
}

function buildMockVideoPrompt(dream: StoredDream, orderedFrames: StoredKeyframeSummary[]): string {
  const title = dream.title ?? "未命名梦境";
  const summary = dream.summary ?? dream.editedTranscript ?? "一段被记录下来的梦境";
  return [
    `梦境占位视频：${title}`,
    `摘要：${summary}`,
    "已确认的关键帧：",
    ...orderedFrames.map((frame) => `${toChineseFrameType(frame.frameType)}：${frame.caption ?? "暂无说明"}`),
    "风格：柔和的梦境转场，轻微镜头漂移，安静的电影节奏。",
  ].join("\n");
}

function toChineseFrameType(frameType: string): string {
  const labels: Record<string, string> = {
    start: "开场",
    middle: "转折",
    end: "结尾",
  };
  return labels[frameType] ?? frameType;
}

function createVideoThumbnail(title: string, summary: string, keyframes: StoredKeyframeSummary[]): string {
  const seed = createHash("sha1")
    .update([title, summary, ...keyframes.map((frame) => frame.id)].join("|"))
    .digest("hex");
  const hue = Number.parseInt(seed.slice(0, 2), 16) % 360;
  const safeTitle = escapeSvg(title.length > 42 ? `${title.slice(0, 42)}...` : title);
  const safeSummary = escapeSvg(summary.length > 86 ? `${summary.slice(0, 86)}...` : summary);
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue}, 74%, 88%)"/>
      <stop offset="54%" stop-color="hsl(${(hue + 38) % 360}, 72%, 80%)"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" rx="44" fill="url(#bg)"/>
  <circle cx="190" cy="150" r="118" fill="#ffffff" opacity="0.18"/>
  <circle cx="760" cy="350" r="156" fill="#ffffff" opacity="0.12"/>
  <path d="M130 345 C 250 245, 360 440, 500 315 S 710 250, 830 345" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round" opacity="0.6"/>
  <polygon points="440,228 440,324 526,276" fill="#ffffff" opacity="0.92"/>
  <text x="74" y="110" font-family="Georgia, serif" font-size="48" font-weight="700" fill="#ffffff">占位视频已就绪</text>
  <text x="76" y="172" font-family="Arial, sans-serif" font-size="25" font-weight="700" fill="#ecfeff">${safeTitle}</text>
  <foreignObject x="76" y="378" width="810" height="92">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family: Arial, sans-serif; color: #f8fafc; font-size: 26px; line-height: 1.28; font-weight: 700;">${safeSummary}</div>
  </foreignObject>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeSvg(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
