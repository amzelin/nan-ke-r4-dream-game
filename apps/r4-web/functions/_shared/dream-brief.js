const MAX_TEXT_CHARS = 2400;
const MIN_TEXT_CHARS = 4;
const MAX_DRAWING_NOTE_CHARS = 800;
const MAX_DRAWING_IMAGE_BYTES = 1_500_000;
const MAX_DRAWING_DIMENSION = 2048;
const DRAWING_DATA_URL_PATTERN = /^data:(image\/png|image\/webp);base64,([a-z0-9+/=]+)$/iu;

const SCENE_KEYWORDS = [
  ["学校", /学校|教室|操场|图书馆|宿舍/u],
  ["水域", /水池|海|河|湖|雨|鱼|游泳|下水/u],
  ["交通", /车站|公交|火车|机场|飞机|公路|地铁/u],
  ["商业空间", /便利店|商场|饭店|食堂|照相馆|理发店/u],
  ["荒野", /森林|荒野|峡谷|山|墓园|沙漠/u],
  ["房间", /房间|卧室|走廊|门|窗|镜子/u],
];

const MOOD_KEYWORDS = [
  ["紧张", /追|逃|丧尸|怪物|坠落|来不及|危险|害怕/u],
  ["惊奇", /巨大|宇宙|星球|发光|变成|突然|不可能/u],
  ["迷失", /找不到|迷路|不知道|回不去|远处|荒野/u],
  ["温柔", /朋友|家|月亮|雨声|灯光|安静/u],
  ["滑稽", /奇怪|荒唐|笑|离谱/u],
];

const SYMBOL_KEYWORDS = [
  ["门", /门|入口|出口/u],
  ["窗", /窗|玻璃/u],
  ["水", /水|海|河|湖|雨|水池/u],
  ["镜子", /镜子|倒影/u],
  ["照片", /照片|相片|照相馆|相机/u],
  ["星球", /星球|土星|月亮|太阳|宇宙/u],
  ["动物", /鱼|猫|狗|鸟/u],
  ["武器", /锤|剑|刀|枪/u],
];

export function normalizeBriefMode(value) {
  return value === "faithful" ? "faithful" : "expanded";
}

export function normalizeDreamText(value) {
  return String(value || "")
    .replace(/\r\n?/gu, "\n")
    .replace(/[ \t]+/gu, " ")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

export function validateTextDream(text) {
  const length = countChars(text);
  if (length < MIN_TEXT_CHARS) {
    return `梦境内容至少需要 ${MIN_TEXT_CHARS} 个字。`;
  }

  if (length > MAX_TEXT_CHARS) {
    return `梦境内容不能超过 ${MAX_TEXT_CHARS} 个字。`;
  }

  return "";
}

export function normalizeDrawingInput(value) {
  const drawing = value && typeof value === "object" ? value : {};
  const rawDataUrl = String(drawing.imageDataUrl || "").trim();
  const compactDataUrl = rawDataUrl.replace(/\s+/gu, "");
  const match = compactDataUrl.match(DRAWING_DATA_URL_PATTERN);

  if (!match) {
    return {
      error: "Drawing input must include a PNG or WebP data URL.",
      imageDataUrl: "",
      metadata: null,
    };
  }

  const mimeType = match[1].toLowerCase();
  const base64 = match[2];
  const byteLength = getBase64ByteLength(base64);
  if (byteLength <= 0 || byteLength > MAX_DRAWING_IMAGE_BYTES) {
    return {
      error: `Drawing image must be smaller than ${Math.floor(MAX_DRAWING_IMAGE_BYTES / 1024)}KB.`,
      imageDataUrl: "",
      metadata: null,
    };
  }

  const width = parsePositiveInteger(drawing.width, 0);
  const height = parsePositiveInteger(drawing.height, 0);
  if (!width || !height || width > MAX_DRAWING_DIMENSION || height > MAX_DRAWING_DIMENSION) {
    return {
      error: `Drawing dimensions must be between 1 and ${MAX_DRAWING_DIMENSION}px.`,
      imageDataUrl: "",
      metadata: null,
    };
  }

  return {
    error: "",
    imageDataUrl: compactDataUrl,
    metadata: {
      mimeType,
      width,
      height,
      byteLength,
      hasImage: true,
    },
  };
}

export function validateDrawingDream({ drawing, text }) {
  if (!drawing || !drawing.hasImage) {
    return "Drawing input is missing an image.";
  }

  if (countChars(text) > MAX_DRAWING_NOTE_CHARS) {
    return `Drawing note cannot exceed ${MAX_DRAWING_NOTE_CHARS} characters.`;
  }

  return "";
}

export function buildMockDreamBrief({ text, inputType = "text", mode = "expanded", drawing = null }) {
  const rawText = normalizeDreamText(text);
  const normalizedMode = normalizeBriefMode(mode);
  const visualAnchors = extractAnchors(rawText);
  const moods = extractKeywordTags(rawText, MOOD_KEYWORDS);
  const scenes = extractKeywordTags(rawText, SCENE_KEYWORDS);
  const symbols = extractKeywordTags(rawText, SYMBOL_KEYWORDS);
  const generatedAt = new Date().toISOString();
  const normalizedDream = buildNormalizedDream(rawText, normalizedMode, visualAnchors);

  return {
    schemaVersion: "r4-dream-brief-v2",
    title: buildFallbackDreamTitle({
      normalizedDream,
      rawText,
      visualAnchors,
      sceneTags: scenes,
      symbolTags: symbols,
      summary: buildSummary(visualAnchors, moods),
    }),
    inputType,
    rawInput: {
      text: rawText,
      drawing: sanitizeDrawingMetadata(drawing),
      mode: normalizedMode,
    },
    normalizedDream,
    reading: {
      summary: buildSummary(visualAnchors, moods),
      interpretationText: buildInterpretation(rawText, visualAnchors, moods, symbols),
      emotionalTone: moods,
      symbols: symbols.slice(0, 5).map((name) => ({
        name,
        possibleMeaning: "这是梦里被反复看见或推动变化的核心意象，后续解析模型会给出更细的个人化解释。",
        sourceAnchor: findSourceAnchor(rawText, name),
      })),
    },
    tags: {
      mood: moods,
      scene: scenes,
      symbols,
      themes: buildThemeTags(rawText),
    },
    generationHints: {
      visualAnchors,
      interactionSeeds: visualAnchors.slice(0, 4),
      capabilityHints: buildCapabilityHints(rawText),
      doNotInvent: [
        "不要添加与原梦无关的任务目标。",
        "不要把梦境解析文字直接写进游戏生成文本。",
      ],
    },
    confidence: {
      overall: 0.55,
      inputClarity: rawText.length > 80 ? 0.65 : 0.48,
      generationReadiness: normalizedMode === "expanded" ? 0.58 : 0.52,
    },
    provenance: {
      mode: "mock",
      model: "mock-dream-brief-v2",
      generatedAt,
    },
  };
}

export function normalizeDreamBriefResult(candidate, { text, inputType = "text", mode = "expanded", drawing = null, provenance = {} }) {
  const rawText = normalizeDreamText(text);
  const normalizedMode = normalizeBriefMode(mode);
  const source = candidate && typeof candidate === "object" ? candidate : {};
  const normalizedDream = normalizeDreamText(source.normalizedDream) || buildNormalizedDream(rawText, normalizedMode, extractAnchors(rawText));
  const reading = source.reading && typeof source.reading === "object" ? source.reading : {};
  const tags = source.tags && typeof source.tags === "object" ? source.tags : {};
  const hints = source.generationHints && typeof source.generationHints === "object" ? source.generationHints : {};
  const confidence = source.confidence && typeof source.confidence === "object" ? source.confidence : {};
  const generatedAt = provenance.generatedAt || new Date().toISOString();
  const visualAnchors = stringArray(hints.visualAnchors).slice(0, 8);
  const interactionSeeds = stringArray(hints.interactionSeeds).slice(0, 5);
  const capabilityHints = capabilityHintArray(hints.capabilityHints).slice(0, 5);
  const doNotInvent = stringArray(hints.doNotInvent).slice(0, 6);
  const moodTags = stringArray(tags.mood).slice(0, 8);
  const sceneTags = stringArray(tags.scene).slice(0, 8);
  const symbolTags = stringArray(tags.symbols).slice(0, 8);
  const themeTags = stringArray(tags.themes).slice(0, 8);
  const summary = normalizeDreamText(reading.summary) || buildSummary(extractAnchors(rawText), []);

  return {
    schemaVersion: "r4-dream-brief-v2",
    title: normalizeDreamTitle(source.title) || buildFallbackDreamTitle({
      normalizedDream,
      rawText,
      visualAnchors,
      sceneTags,
      symbolTags,
      summary,
    }),
    inputType,
    rawInput: {
      text: rawText,
      drawing: sanitizeDrawingMetadata(drawing),
      mode: normalizedMode,
    },
    normalizedDream,
    reading: {
      summary,
      interpretationText: normalizeDreamText(reading.interpretationText) || "这段解析由 DreamBrief 输入层生成，后续游戏内漂浮文字会基于游戏锚点另行生成。",
      emotionalTone: stringArray(reading.emotionalTone).slice(0, 8),
      symbols: symbolArray(reading.symbols).slice(0, 8),
    },
    tags: {
      mood: moodTags,
      scene: sceneTags,
      symbols: symbolTags,
      themes: themeTags,
    },
    generationHints: {
      visualAnchors,
      interactionSeeds,
      capabilityHints,
      doNotInvent,
    },
    confidence: {
      overall: clampNumber(confidence.overall, 0, 1, 0.6),
      inputClarity: clampNumber(confidence.inputClarity, 0, 1, 0.6),
      generationReadiness: clampNumber(confidence.generationReadiness, 0, 1, 0.6),
    },
    provenance: {
      mode: provenance.mode || "llm",
      model: provenance.model || "gpt-5.5",
      provider: provenance.provider || "r4-llm",
      transport: provenance.transport || "responses",
      generatedAt,
      durationMs: Number.isFinite(provenance.durationMs) ? provenance.durationMs : undefined,
    },
  };
}

export function buildDreamTitle(brief) {
  const explicitTitle = normalizeDreamTitle(brief?.title);
  if (explicitTitle) {
    return explicitTitle;
  }

  return buildFallbackDreamTitle({
    normalizedDream: brief?.normalizedDream || "",
    rawText: brief?.rawInput?.text || "",
    visualAnchors: brief?.generationHints?.visualAnchors || [],
    sceneTags: brief?.tags?.scene || [],
    symbolTags: brief?.tags?.symbols || [],
    summary: brief?.reading?.summary || "",
  });
}

function buildFallbackDreamTitle({ normalizedDream = "", rawText = "", visualAnchors = [], sceneTags = [], symbolTags = [], summary = "" }) {
  const generatedAnchors = [
    ...stringArray(visualAnchors),
    ...stringArray(sceneTags),
    ...stringArray(symbolTags),
    extractAnchors(normalizedDream)[0],
    extractAnchors(rawText)[0],
    summary,
  ];

  for (const candidate of generatedAnchors) {
    const title = normalizeDreamTitle(candidate);
    if (title) {
      return title;
    }
  }

  return "未命名梦境";
}

function normalizeDreamTitle(value) {
  const cleaned = normalizeDreamText(value)
    .replace(/^["'“”‘’「」『』《》]+|["'“”‘’「」『』《》]+$/gu, "")
    .replace(/^我(梦到|梦见|看到|发现|回到|走进|站在|拿着)?/u, "")
    .replace(/^(梦到|梦见|看到|发现|一个|一片|一间|一座|一条|一辆|一只|一张|一扇)/u, "")
    .replace(/[。！？.!?，,、：:；;]+$/u, "")
    .replace(/\s+/gu, "")
    .trim();

  if (!cleaned || isWeakDreamTitle(cleaned)) {
    return "";
  }

  return truncate(cleaned, 18);
}

function isWeakDreamTitle(value) {
  const title = String(value || "").trim();
  if (!title) {
    return true;
  }
  if (/^(未命名梦境|无标题|新的梦境|我的梦|梦境|一个梦|梦)$/u.test(title)) {
    return true;
  }
  if (/^(无法辨认|无法读取|看不清|原始输入无法)/u.test(title)) {
    return true;
  }
  if (/^这个梦围绕/u.test(title)) {
    return true;
  }
  if (/^\?+$/u.test(title) || /^？+$/u.test(title)) {
    return true;
  }
  return false;
}

function buildNormalizedDream(rawText, mode, anchors) {
  const source = ensureSentence(rawText);
  if (mode !== "expanded") {
    return source;
  }

  if (countChars(source) >= 260) {
    return source;
  }

  const anchorText = anchors.length ? `我能分辨出最醒目的东西是${anchors.slice(0, 3).join("、")}。` : "";
  const consequence =
    "这个画面没有马上结束，周围的空间因为这些东西变得更清楚，我开始顺着最异常的方向靠近，想知道它接下来会把我带到哪里。";

  return `${source}${anchorText}${consequence}`;
}

function buildSummary(anchors, moods) {
  const focus = anchors.slice(0, 2).join("、") || "一个强烈的梦中画面";
  const tone = moods.length ? `，情绪接近${moods.slice(0, 2).join("、")}` : "";
  return `这个梦围绕${focus}展开${tone}。`;
}

function buildInterpretation(rawText, anchors, moods, symbols) {
  const focus = anchors.slice(0, 3).join("、") || "梦中的核心物件和空间";
  const tone = moods.length ? moods.join("、") : "不稳定";
  const symbolText = symbols.length ? `其中 ${symbols.slice(0, 3).join("、")} 可以作为后续解析的主要符号。` : "";
  return `这版是输入层的临时解析：梦里最需要保留的是${focus}，它们共同形成一种${tone}的行动压力。${symbolText}`;
}

function buildCapabilityHints(rawText) {
  const hints = [];

  if (/变成|变为|成为|我是一|我变/u.test(rawText)) {
    hints.push({
      capability: "bodyTransformation",
      sourceAnchor: findSourceAnchor(rawText, "变"),
      reason: "原梦出现自我形态变化，需要后续生成器优先保留。",
    });
  }

  if (/水池|海|河|湖|下水|鱼|游泳/u.test(rawText)) {
    hints.push({
      capability: "materialMotion",
      sourceAnchor: findSourceAnchor(rawText, "水"),
      reason: "原梦含水域或游动材料，适合产生水面、浮沉或流动反馈。",
    });
  }

  if (/门|窗|镜子|照片|屏幕|车窗/u.test(rawText)) {
    hints.push({
      capability: "boundedViewReveal",
      sourceAnchor: findSourceAnchor(rawText, "窗"),
      reason: "原梦含边界媒介，适合通过门窗、镜面或图像展示远近空间变化。",
    });
  }

  return hints;
}

function buildThemeTags(rawText) {
  const tags = [];
  if (/找不到|回不去|远|离我越来越远/u.test(rawText)) {
    tags.push("距离变化");
  }
  if (/追|丧尸|怪物|逼近/u.test(rawText)) {
    tags.push("逼近压力");
  }
  if (/变成|突然|不可能|巨大/u.test(rawText)) {
    tags.push("不可能变化");
  }
  if (/钥匙|票|锤|伞|照片|书|门/u.test(rawText)) {
    tags.push("物件驱动");
  }
  return tags.length ? tags : ["梦境片段"];
}

function extractAnchors(rawText) {
  const chunks = rawText
    .split(/[。！？!?；;\n，,]/u)
    .map((item) => item.trim())
    .filter((item) => item && countChars(item) >= 2 && !isWeakAnchor(item))
    .map((item) => truncate(item, 24));

  return unique(chunks).slice(0, 6);
}

function isWeakAnchor(value) {
  return /^(我)?(睁开眼睛|醒来|刚醒来)$/u.test(String(value || "").trim());
}

function extractKeywordTags(text, entries) {
  return entries.filter(([, pattern]) => pattern.test(text)).map(([tag]) => tag);
}

function findSourceAnchor(rawText, keyword) {
  const match = rawText.match(new RegExp(`[^。！？!?；;，,\\n]{0,12}${escapeRegExp(keyword)}[^。！？!?；;，,\\n]{0,12}`, "u"));
  return match ? match[0].trim() : truncate(rawText, 24);
}

function ensureSentence(text) {
  if (/[。！？.!?]$/u.test(text)) {
    return text;
  }
  return `${text}。`;
}

function truncate(text, maxChars) {
  const chars = Array.from(String(text || "").trim());
  if (chars.length <= maxChars) {
    return chars.join("");
  }
  return `${chars.slice(0, maxChars - 1).join("")}…`;
}

function countChars(text) {
  return Array.from(String(text || "")).length;
}

function sanitizeDrawingMetadata(value) {
  const source = value?.metadata && typeof value.metadata === "object" ? value.metadata : value;
  if (!source || typeof source !== "object") {
    return null;
  }

  const mimeType = String(source.mimeType || "").toLowerCase();
  const width = parsePositiveInteger(source.width, 0);
  const height = parsePositiveInteger(source.height, 0);
  const byteLength = parsePositiveInteger(source.byteLength, 0);

  if (!["image/png", "image/webp"].includes(mimeType) || !width || !height || !byteLength) {
    return null;
  }

  return {
    mimeType,
    width,
    height,
    byteLength,
    hasImage: true,
  };
}

function getBase64ByteLength(base64) {
  const text = String(base64 || "");
  const padding = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((text.length * 3) / 4) - padding);
}

function parsePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function stringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return unique(value.map((item) => normalizeDreamText(item)).filter(Boolean));
}

function symbolArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      name: normalizeDreamText(item.name),
      possibleMeaning: normalizeDreamText(item.possibleMeaning),
      sourceAnchor: normalizeDreamText(item.sourceAnchor),
    }))
    .filter((item) => item.name);
}

function capabilityHintArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      capability: normalizeDreamText(item.capability),
      sourceAnchor: normalizeDreamText(item.sourceAnchor),
      reason: normalizeDreamText(item.reason),
    }))
    .filter((item) => item.capability);
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, number));
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
