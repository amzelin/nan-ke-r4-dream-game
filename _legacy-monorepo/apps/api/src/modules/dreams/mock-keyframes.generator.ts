import { createHash } from "node:crypto";
import { KeyframeType } from "../../../../../packages/shared/src/index";
import type { KeyframeStoryboardFrame, StoredDream, StoredKeyframeSummary } from "./dreams.types";

export interface MockKeyframeDraft extends StoredKeyframeSummary {
  prompt: string;
  visualNotes: string;
}

const frameLabels: Record<KeyframeType, string> = {
  [KeyframeType.Start]: "开场",
  [KeyframeType.Middle]: "转折",
  [KeyframeType.End]: "结尾",
};

export function generateMockKeyframes(dream: StoredDream): MockKeyframeDraft[] {
  return [KeyframeType.Start, KeyframeType.Middle, KeyframeType.End].map((frameType) =>
    generateMockKeyframe(dream, frameType, 1),
  );
}

export function generateMockKeyframe(dream: StoredDream, frameType: string, version: number): MockKeyframeDraft {
  const palette = pickPalette(dream);
  const baseText = dream.summary ?? dream.editedTranscript ?? dream.title ?? "A half-remembered dream";
  const storyboard = parseStoryboard(dream.keyframeStoryboardJson);
  const storyboardMap = new Map(storyboard.map((item) => [item.frameType, item]));
  const normalizedFrameType = normalizeFrameType(frameType);
  const index = [KeyframeType.Start, KeyframeType.Middle, KeyframeType.End].indexOf(normalizedFrameType);
  const storyboardFrame = storyboardMap.get(normalizedFrameType);
  const caption = storyboardFrame?.caption ?? createCaption(normalizedFrameType, baseText);
  const visualNotes = storyboardFrame?.visualNotes ?? createVisualNotes(normalizedFrameType, dream);
  const prompt = storyboardFrame?.prompt ?? `${frameLabels[normalizedFrameType]}关键帧。${visualNotes}。源梦境：${baseText}`;

  return {
    id: "",
    frameType: normalizedFrameType,
    version,
    imageUrl: createSvgDataUrl(`${frameLabels[normalizedFrameType]} V${version}`, caption, palette[index], index + version - 1),
    caption,
    isSelected: false,
    status: "ready",
    prompt,
    visualNotes,
  };
}

function normalizeFrameType(frameType: string): KeyframeType.Start | KeyframeType.Middle | KeyframeType.End {
  if (frameType === KeyframeType.Middle) {
    return KeyframeType.Middle;
  }
  if (frameType === KeyframeType.End) {
    return KeyframeType.End;
  }
  return KeyframeType.Start;
}

function parseStoryboard(raw: string | null): KeyframeStoryboardFrame[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item): item is KeyframeStoryboardFrame => {
        if (!item || typeof item !== "object") {
          return false;
        }
        const frame = item as Record<string, unknown>;
        return (
          (frame.frameType === "start" || frame.frameType === "middle" || frame.frameType === "end") &&
          typeof frame.caption === "string" &&
          typeof frame.visualNotes === "string" &&
          typeof frame.prompt === "string"
        );
      })
      .slice(0, 3);
  } catch {
    return [];
  }
}

function createCaption(frameType: KeyframeType, text: string): string {
  const summary = text.length > 54 ? `${text.slice(0, 54)}...` : text;
  switch (frameType) {
    case KeyframeType.Start:
      return `开场：${summary}`;
    case KeyframeType.Middle:
      return `转折：梦境画面开始变化并变得更有张力。`;
    case KeyframeType.End:
      return `结尾：梦境收束成一个难忘的最终画面。`;
  }
}

function createVisualNotes(frameType: KeyframeType, dream: StoredDream): string {
  const scene = dream.sceneTags[0] ?? "梦境场景";
  const symbol = dream.symbolTags[0] ?? "象征";
  const emotion = dream.emotionTags[0] ?? "反思";
  const labels: Record<KeyframeType, string> = {
    [KeyframeType.Start]: "开场",
    [KeyframeType.Middle]: "转折",
    [KeyframeType.End]: "结尾",
  };
  return `${labels[frameType]}画面，保留${scene}氛围、${symbol}意象和${emotion}情绪`;
}

function pickPalette(dream: StoredDream): string[] {
  const seed = createHash("sha1")
    .update([dream.title, dream.summary, ...dream.sceneTags, ...dream.emotionTags].join("|"))
    .digest("hex");
  const palettes = [
    ["#dbeafe", "#bfdbfe", "#1e3a8a"],
    ["#ecfccb", "#bbf7d0", "#166534"],
    ["#fef3c7", "#fed7aa", "#9a3412"],
    ["#fce7f3", "#ddd6fe", "#6d28d9"],
    ["#cffafe", "#a7f3d0", "#115e59"],
  ];
  return palettes[Number.parseInt(seed.slice(0, 2), 16) % palettes.length];
}

function createSvgDataUrl(label: string, caption: string, color: string, index: number): string {
  const accent = index === 0 ? "#0f766e" : index === 1 ? "#1d4ed8" : "#7c2d12";
  const safeCaption = escapeSvg(caption.length > 70 ? `${caption.slice(0, 70)}...` : caption);
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color}"/>
      <stop offset="100%" stop-color="#fff7ed"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" rx="42" fill="url(#bg)"/>
  <circle cx="${220 + index * 160}" cy="${150 + index * 40}" r="${86 + index * 22}" fill="${accent}" opacity="0.16"/>
  <circle cx="${680 - index * 120}" cy="${330 - index * 36}" r="${112 - index * 18}" fill="#0f172a" opacity="0.08"/>
  <path d="M120 390 C 260 300, 360 430, 500 340 S 730 285, 840 370" fill="none" stroke="${accent}" stroke-width="16" stroke-linecap="round" opacity="0.55"/>
  <text x="80" y="116" font-family="Georgia, serif" font-size="56" font-weight="700" fill="#0f172a">${label}</text>
  <text x="82" y="178" font-family="Arial, sans-serif" font-size="26" fill="#334155">梦境关键帧占位图</text>
  <foreignObject x="80" y="370" width="800" height="110">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family: Arial, sans-serif; color: #0f172a; font-size: 28px; line-height: 1.25; font-weight: 700;">${safeCaption}</div>
  </foreignObject>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeSvg(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
