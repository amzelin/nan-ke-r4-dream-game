import type { DreamStructureOutput } from "../schemas/dream-structure.schema.js";

export function buildKeyframePrompt(structure: DreamStructureOutput): string {
  return [
    "为梦境视频生成三段图片提示词：开场、转折、结尾。",
    "每一帧都必须保留用户的原始梦境，而不是重新编造一个新故事。",
    "只返回与关键帧 schema 匹配的严格 JSON。",
    "",
    `标题：${structure.title}`,
    `摘要：${structure.summary}`,
    `情节：${structure.plot.map((node) => node.event).join(" -> ")}`,
  ].join("\n");
}
