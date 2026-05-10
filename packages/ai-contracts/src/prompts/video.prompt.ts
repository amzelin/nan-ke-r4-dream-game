import type { DreamStructureOutput } from "../schemas/dream-structure.schema.js";

interface VideoPromptKeyframe {
  frameType: string;
  caption?: string | null;
}

export function buildVideoPrompt(
  structure: DreamStructureOutput,
  keyframes: VideoPromptKeyframe[],
): string {
  const frameCaptions = keyframes
    .map((frame) => `${frame.frameType}：${frame.caption ?? "无说明"}`)
    .join("\n");

  return [
    "请根据这些已确认的关键帧生成一个简短的梦境视频提示。",
    "使用柔和转场，并保留梦境原本的情绪基调。",
    "",
    `梦境摘要：${structure.summary}`,
    "已确认关键帧：",
    frameCaptions,
  ].join("\n");
}
