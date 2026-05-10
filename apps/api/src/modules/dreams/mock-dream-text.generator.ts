import type { KeyframeStoryboardFrame } from "./dreams.types";

export interface MockDreamText {
  title: string;
  summary: string;
  fullNarrative: string;
  analysisText: string;
  emotionTags: string[];
  sceneTags: string[];
  symbolTags: string[];
  keyframeStoryboard: KeyframeStoryboardFrame[];
}

const sceneRules = [
  { tag: "水域", words: ["水", "海", "河", "雨", "湖", "船", "波", "泉", "江", "ocean", "river", "rain", "water", "lake", "boat"] },
  { tag: "城市", words: ["城市", "街", "楼", "电梯", "车站", "地铁", "路口", "city", "street", "building", "station"] },
  { tag: "天空", words: ["天空", "飞", "云", "月亮", "星", "漂浮", "sky", "fly", "cloud", "moon", "star"] },
  { tag: "森林", words: ["森林", "树", "花", "山", "草地", "forest", "tree", "mountain", "garden"] },
  { tag: "房间", words: ["房间", "屋", "门", "窗", "走廊", "room", "home", "door", "window", "hallway"] },
  { tag: "书房", words: ["图书馆", "书", "纸条", "信", "library", "book", "letter"] },
];

const emotionRules = [
  { tag: "好奇", words: ["寻找", "好奇", "神秘", "discover", "search", "mysterious", "curious"] },
  { tag: "焦虑", words: ["追", "逃", "紧张", "迷路", "chase", "escape", "lost", "afraid", "anxious"] },
  { tag: "平静", words: ["安静", "温暖", "平静", "calm", "warm", "light", "peace", "peaceful"] },
  { tag: "怀旧", words: ["小时候", "旧", "朋友", "记忆", "childhood", "old", "friend", "memory"] },
  { tag: "惊奇", words: ["飞", "漂浮", "奇妙", "月亮", "magic", "star", "wonder"] },
];

const symbolRules = [
  { tag: "门", words: ["门", "入口", "钥匙", "door", "key", "gate"] },
  { tag: "旅程", words: ["路", "车", "火车", "船", "走", "road", "train", "ship", "walk", "journey"] },
  { tag: "记忆", words: ["记忆", "照片", "学校", "朋友", "photo", "school", "memory"] },
  { tag: "门槛", words: ["桥", "楼梯", "电梯", "窗", "bridge", "stairs", "elevator", "threshold"] },
  { tag: "指引", words: ["猫", "狗", "鸟", "声音", "cat", "dog", "bird", "voice", "guide"] },
];

export function generateMockDreamText(inputText: string | null): MockDreamText | null {
  const text = normalizeText(inputText);
  if (!text) {
    return null;
  }

  const summary = createSummary(text);
  const sceneTags = matchTags(text, sceneRules, ["梦境场景"]);
  const emotionTags = matchTags(text, emotionRules, ["反思"]);
  const symbolTags = matchTags(text, symbolRules, ["象征"]);
  const title = createTitle(text, sceneTags, symbolTags);

  return {
    title,
    summary,
    fullNarrative: [
      "这是一个本地 Demo 生成的梦境整理稿。",
      `最清晰的线索是：${summary}`,
      "它先把你的梦压缩成可回看的故事，再为后续分镜和图像生成准备基础描述。",
    ].join("\n\n"),
    analysisText: [
      "非医疗化解读：这是一组可回看的梦境画面，不是诊断。",
      `当前能辨认出的情绪线索：${emotionTags.join("、")}。`,
      `场景线索：${sceneTags.join("、")}。`,
      `符号线索：${symbolTags.join("、")}。`,
    ].join("\n\n"),
    emotionTags,
    sceneTags,
    symbolTags,
    keyframeStoryboard: createMockStoryboard(text, sceneTags, symbolTags, emotionTags),
  };
}

function createMockStoryboard(
  text: string,
  sceneTags: string[],
  symbolTags: string[],
  emotionTags: string[],
): KeyframeStoryboardFrame[] {
  const scene = sceneTags[0] ?? "梦境场景";
  const symbol = symbolTags[0] ?? "象征";
  const emotion = emotionTags[0] ?? "反思";
  const beats = splitDreamBeats(text);

  return [
    buildStoryboardFrame("start", "开场", beats.start, scene, symbol, emotion, "先建立地点、主角和第一眼氛围"),
    buildStoryboardFrame("middle", "转折", beats.middle, scene, symbol, emotion, "让动作、冲突或变化真正发生"),
    buildStoryboardFrame("end", "结尾", beats.end, scene, symbol, emotion, "收束到最后一个画面与情绪落点"),
  ];
}

function buildStoryboardFrame(
  frameType: KeyframeStoryboardFrame["frameType"],
  label: string,
  fragment: string,
  scene: string,
  symbol: string,
  emotion: string,
  focus: string,
): KeyframeStoryboardFrame {
  const core = trimSnippet(fragment, 46);
  return {
    frameType,
    caption: `${label}：${core}`,
    visualNotes: `${focus}。保留 ${scene}、${symbol} 和 ${emotion} 这些连续线索，这一帧的梦境片段是：${core}`,
    prompt: `同一个梦境故事中的${label}画面。基于用户原始梦境细节：${core}。保留${scene}、${symbol}和${emotion}这些连续线索。${focus}。电影感，画面连贯，氛围感强，不要文字，不要水印。`,
  };
}

function splitDreamBeats(text: string): { start: string; middle: string; end: string } {
  const normalized = normalizeText(text);
  const clauses = normalized
    .split(/[。！？!?；;，,、\n]/u)
    .map((part) => part.trim())
    .filter(Boolean);

  if (clauses.length >= 3) {
    const candidate = {
      start: clauses[0],
      middle: pickClause(clauses.slice(1, -1), middleKeywords, Math.floor(clauses.length / 2)) ?? clauses[Math.floor(clauses.length / 2)],
      end: pickClause([...clauses].reverse(), endKeywords, 0) ?? clauses[clauses.length - 1],
    };
    return ensureDistinctBeats(candidate, normalized);
  }

  if (clauses.length === 2) {
    const candidate = {
      start: clauses[0],
      middle: clauses[1],
      end: takeWindow(normalized, Math.max(0, Math.floor(normalized.length * 0.66) - 24), 48) || clauses[1],
    };
    return ensureDistinctBeats(candidate, normalized);
  }

  return splitIntoWindows(normalized);
}

function ensureDistinctBeats(
  beats: { start: string; middle: string; end: string },
  fallbackText: string,
): { start: string; middle: string; end: string } {
  const normalizedBeats = {
    start: trimSnippet(beats.start, 46),
    middle: trimSnippet(beats.middle, 46),
    end: trimSnippet(beats.end, 46),
  };

  if (new Set(Object.values(normalizedBeats)).size >= 3) {
    return normalizedBeats;
  }

  return splitIntoWindows(fallbackText);
}

function splitIntoWindows(text: string): { start: string; middle: string; end: string } {
  const normalized = normalizeText(text);
  if (normalized.length <= 12) {
    const single = trimSnippet(normalized, 46);
    return {
      start: `开场：${single}`,
      middle: `转折：${single}`,
      end: `结尾：${single}`,
    };
  }

  const windowSize = Math.min(48, Math.max(18, Math.ceil(normalized.length / 3)));
  const start = takeWindow(normalized, 0, windowSize);
  const middleStart = Math.max(0, Math.floor(normalized.length / 2) - Math.floor(windowSize / 2));
  const middle = takeWindow(normalized, middleStart, windowSize);
  const end = takeWindow(normalized, Math.max(0, normalized.length - windowSize), windowSize);

  return {
    start: trimSnippet(start, 46),
    middle: trimSnippet(middle, 46),
    end: trimSnippet(end, 46),
  };
}

function pickClause(clauses: string[], keywords: string[], fallbackIndex: number): string | null {
  const keywordMatch = clauses.find((clause) => keywords.some((keyword) => clause.includes(keyword)));
  if (keywordMatch) {
    return keywordMatch;
  }

  if (!clauses.length) {
    return null;
  }

  const index = Math.min(Math.max(fallbackIndex, 0), clauses.length - 1);
  return clauses[index] ?? null;
}

const middleKeywords = [
  "突然",
  "然后",
  "转成",
  "变成",
  "发现",
  "出现",
  "冲突",
  "靠近",
  "离开",
  "打开",
  "进入",
  "破碎",
  "闪烁",
  "坠落",
  "回头",
];

const endKeywords = [
  "最后",
  "醒来",
  "醒",
  "消失",
  "停在",
  "落下",
  "结束",
  "回到",
  "安静",
  "定格",
];

function createSummary(text: string): string {
  const normalized = normalizeText(text);
  return normalized.length > 90 ? `${normalized.slice(0, 90)}...` : normalized;
}

function createTitle(text: string, sceneTags: string[], symbolTags: string[]): string {
  const firstClause = normalizeText(text).split(/[。！？!?；;]/u)[0]?.trim() ?? "";
  const cleaned = firstClause.replace(/^(我梦见|梦见|我在)/u, "").trim();
  if (cleaned.length >= 4) {
    return `梦见${trimSnippet(cleaned, 16)}`;
  }

  const scene = sceneTags[0] ?? "梦境场景";
  const symbol = symbolTags[0] ?? "记忆";
  return `关于${scene}与${symbol}的梦`;
}

function matchTags(text: string, rules: Array<{ tag: string; words: string[] }>, fallback: string[]): string[] {
  const lowerText = text.toLowerCase();
  const matched = rules
    .filter((rule) => rule.words.some((word) => lowerText.includes(word.toLowerCase())))
    .map((rule) => rule.tag);

  return matched.length ? matched.slice(0, 4) : fallback;
}

function normalizeText(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/gu, " ").trim();
}

function trimSnippet(value: string, maxLength: number): string {
  const text = normalizeText(value);
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, Math.max(1, maxLength - 1)).replace(/[，,。！？!?；;、\s]+$/u, "")}…`;
}

function takeWindow(text: string, startIndex: number, length: number): string {
  if (!text.length) {
    return "";
  }

  const safeStart = Math.max(0, Math.min(startIndex, text.length - 1));
  const safeEnd = Math.max(safeStart + 1, Math.min(text.length, safeStart + length));
  return text.slice(safeStart, safeEnd);
}
