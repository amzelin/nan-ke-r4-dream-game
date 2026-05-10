import type { DreamStructureOutput } from "../schemas/dream-structure.schema.js";

export function buildCoverImagePrompt(structure: DreamStructureOutput): string {
  return [
    structure.summary,
    `情绪：${structure.tags.emotion.join("，") || "梦境感"}.`,
    `场景：${structure.tags.scene.join("，") || "未知空间"}.`,
    `视觉风格：${structure.visualStyleHints.join("，") || "电影感、超现实、写实"}.`,
  ].join(" ");
}
