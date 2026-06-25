import { normalizeDreamBriefResult } from "./dream-brief.js";

const DEFAULT_MODEL = "gpt-5.5";
const DEFAULT_MAX_TOKENS = 3200;
const DEFAULT_TIMEOUT_MS = 180000;

export function getDreamBriefLlmConfig(env) {
  const baseUrl = String(env.R4_LLM_BASE_URL || "").trim().replace(/\/+$/u, "");
  const apiKey = String(env.R4_LLM_API_KEY || "").trim();
  const model = String(env.R4_LLM_MODEL || DEFAULT_MODEL).trim();
  const requestedMode = String(env.R4_LLM_API_MODE || "auto").trim().toLowerCase();
  const maxTokens = parsePositiveInteger(env.R4_LLM_MAX_TOKENS, DEFAULT_MAX_TOKENS);
  const timeoutMs = parsePositiveInteger(env.R4_LLM_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);

  if (!baseUrl || !apiKey) {
    return null;
  }

  if (!["auto", "responses", "chat"].includes(requestedMode)) {
    throw new Error("R4_LLM_API_MODE must be auto, responses, or chat.");
  }

  const apiMode = requestedMode === "auto"
    ? (/(^|\/)codex\/v1$/iu.test(baseUrl) ? "responses" : "chat")
    : requestedMode;

  return {
    apiKey,
    apiMode,
    baseUrl,
    maxTokens,
    model,
    timeoutMs,
  };
}

export async function generateDreamBriefWithLlm({ config, inputType = "text", mode = "expanded", text, drawing = null }) {
  const startedAt = Date.now();
  const prompt = buildDreamBriefPrompt({ inputType, mode, text, drawing });
  const completion = config.apiMode === "responses"
    ? await callResponses({ config, drawing, inputType, prompt })
    : await callChat({ config, drawing, inputType, prompt });

  if (!completion.ok) {
    throw new Error(`DreamBrief LLM failed with ${completion.status || "unknown"}: ${summarizeFailure(completion.rawText)}`);
  }

  const parsed = parseGeneratedJson(completion.text);
  return normalizeDreamBriefResult(parsed, {
    inputType,
    mode,
    provenance: {
      durationMs: Date.now() - startedAt,
      mode: "llm",
      model: config.model,
      provider: "r4-llm",
      transport: config.apiMode,
    },
    drawing,
    text,
  });
}

function buildDreamBriefPrompt({ inputType, mode, text, drawing }) {
  const drawingInstruction = inputType === "drawing"
    ? `
绘画输入补充要求：
- 附图是梦境种子，不是最终游戏美术。请优先读取可见的形状、颜色、空间关系、光源、路径、边界和异常物。
- 可结合用户备注，但不要让备注覆盖图像中更明确的视觉事实。
- normalizedDream 不要提像素、画布、笔触质量、上传图片或“我画了”；要写成“我梦见……”式的自然中文梦境。
- 如果画面简单或暧昧，也要把可见锚点整理成可生成的梦境：至少保留 3 个视觉锚点、1 条空间方向、1 个可能发生变化的物件或边界。
- 如果无法确认具体物件，用“像……一样”的梦感描述，不要直接退化成“看不清/无法读取/一串问号”。
绘画元数据：${JSON.stringify(drawing?.metadata || drawing || null)}
用户备注：${text || "(none)"}`
    : "";

  return `你是 R4 DreamBrief 输入层。你的任务是把用户原始梦境整理并续写成一段可直接喂给 R4 的高质量梦境稿。

目标文本气质：
- normalizedDream 要像早期高分 R4 梦稿：第一人称、自然中文、连续镜头、梦里逻辑清楚但不解释过度。
- 它不是摘要，也不是关卡设计说明；它应该像用户醒来后认真复述的一段梦。
- 好的文本通常有一个明确起点、一个可被靠近的异常物、几次梦中事件推进、一次空间或物质变化、一个留下余味的后果。
- 续写不是给原梦加装饰细节；续写要让原梦中已经出现的物、空间或情绪继续发生事情。
- 画面要有可见质感：颜色、潮湿/干燥、冷光/暖光、反光、雾、纸张、玻璃、金属、布、木头、水面、影子等具体材料。
- 不使用固定模板。不要每次都写钥匙、门、台阶、出口、怪物、传送门、终点站、身体变形；只有原梦自然支持时才出现。

边界：
- 只做文本整理、梦境解读、标签和轻量生成提示。
- 不写游戏代码，不写 spec，不写 extension，不写 renderer 指令，不写谜题清单。
- 不把梦境解读文字混入 normalizedDream；normalizedDream 只给后续游戏生成使用。
- 不强行添加变形、水池、台阶、钥匙、门、怪物、任务、传送门或右边出口。
- 用户没有说主角身体变化时，不要为了展示能力而发明变形。
- 如果续写，只从原梦的物件、空间、情绪和因果自然生长；不要凭空换题材。
- 不要把清楚的文字输入误判成“无法读取”。只有当原始输入本身几乎全是问号、乱码或空白时，才允许写“无法辨认”。

模式：
- 当前 mode = ${mode}
- faithful：澄清和补足空间关系，不添加主要新剧情。
- expanded：在保留原梦核心的前提下，续写出更适合互动梦境的下一段发展：空间阶段、可接近物件、变化过程、选择后的后果和余波。短梦通常续写到 620-900 个中文字，已有多场景梦可整理到 680-960 个中文字。

续写原则：
- 把用户原梦当作第一幕或第一组镜头，不要抹掉它，也不要只复述它。
- 每个新增内容都要能回答“它是从原梦哪个物件、空间、动作或情绪长出来的”。
- 续写要产生 2-4 个连续梦中事件：靠近、误认、触碰、等待、穿过、回头、拿起、放下、看见远处变化等。
- 不要只增加颜色、材料、氛围和形容词；这些只能服务事件推进，不能代替事件推进。
- 不要写成完整现实剧情，也不要写成任务清单。梦可以跳跃，但跳跃要有可见媒介，例如水渍变成路、窗雾露出下一处空间、票根漂到远处、影子走在前面。
- 如果原梦很短，优先续写“这个画面之后会发生什么”；如果原梦已经有多段，优先补足段落之间的梦中转场和后果。

R4 生成适配目标：
- normalizedDream 要让后续游戏生成器自然得到 2-3 个可区分的空间或阶段；如果原梦只有一个空间，也要写出靠近前、接触异常物、变化展开、变化留下后果的过程。
- 写清近景、中景、远景和主角起点：脚边有什么，前方有什么，远处有什么，边界在哪里，哪些地方只是背景深处。
- 写清 5-8 个画面锚点的颜色、材质、光线或运动，例如潮湿玻璃、银白灯、黑色公路、发热雨伞、透明车票、紫色短线。
- 写清 2-4 个适合互动的可见物件或边界，以及它们被靠近、触碰、拿起、穿过后发生的梦中后果。
- 互动对象要嵌在续写事件里出现，而不是事后列举。让后续 R4 能看出“我做了什么、它怎么变、空间因此多了什么可玩的下一步”。
- 把“变化”写成从物件自然发生：照片显影、票根漂浮、灯箱变暗、水退回纸页、窗雾被擦开、书页翻动、座椅下沉、影子排队等。不要把变化写成游戏任务。
- 避免物理误导：栏杆、鱼线、光带、倒影、雾、远处装饰、悬浮碎片默认只是视觉或边界，不要把它们写成可站立地面；如果梦里有薄板、床板、桥面、甲板，要说明它是薄的、可从边缘下去或可穿过。
- 优先保留用户原梦里的奇怪逻辑，不把它解释得太现实，也不要为了“像游戏”而添加普通任务目标。
- 如果原梦有顺序，保留顺序；如果原梦只有意象，用因果很轻的梦中变化串起来。

normalizedDream 要求：
- 写成一段自然中文梦境描述，不要列表化，不要分点。
- 保留第一人称或贴近第一人称的梦感。
- 第一两句先把主角放进具体位置和光线里，不要直接进入抽象情绪。
- 说明角色所处位置、近处/远处关系、主要可见物、变化过程、变化后的后果。
- 使用 8-12 个有动作的句子推进，句子之间要有自然梦中顺序，但不要机械重复“我靠近/我碰到/我看见/接着/等到/最后”。
- 如果有场景转换，要通过梦里已有物件或边界自然过渡。
- 信息密度稳定，画面能被后续生成器理解，但不要像关卡设计文档。
- 不出现“关卡、玩家、触发器、碰撞体、任务、机制、renderer、canvas、spec、extension”等游戏制作词。
- 不把 reading.interpretationText 的心理解释写进 normalizedDream。
- 不把 normalizedDream 写成“一个空间里摆了很多物件”的静态陈列；至少要有两次物件或边界状态改变，并让这些改变推进空间、路径、视野或主角处境。

reading 和 tags 要求：
- reading.summary 用一句话概括梦的表层画面和情绪。
- reading.interpretationText 是给用户看的温和解梦，不做医学化、诊断化判断。
- tags.scene / tags.symbols 必须来自输入或 normalizedDream 中真实存在的锚点。
- generationHints.visualAnchors 写 5-8 个具体可见锚点，尽量带上材料/光线/状态，避免“迷茫、恐惧、未知”这类抽象词。
- generationHints.interactionSeeds 写 2-5 个“可被靠近或改变的可见物件/边界”，每个短语最好含有变化潜力，例如“起雾的车窗线路图”“会显影的黑照片”。
- generationHints.capabilityHints 只给自然适合的能力；没有依据时用 none，不要硬塞 bodyTransformation。
- generationHints.doNotInvent 写清后续生成器不该擅自添加的东西，特别是原梦没有的怪物、钥匙、出口、身体变形。

返回前自检：
- normalizedDream 是否至少包含 3 个可见物、1 个空间方向、1 个变化过程、1 个后果？
- expanded 模式下 normalizedDream 是否像一段“原梦之后继续发生的梦”，而不是一句主题扩写或细节堆叠？
- 是否有明确主角起点、可接近异常物、变化展开、变化后余波？
- 新增内容是否都能追溯到原梦里的物、空间、动作或情绪？
- 是否至少发生了 2-4 个连续梦中事件，而不只是增加形容词？
- visualAnchors 和 interactionSeeds 是否是具体名词短语，而不是抽象情绪？
- 是否保留了用户输入里最奇怪、最有梦感的事实？
- 是否避免了无依据的钥匙、门、台阶、出口、怪物、身体变形？

返回且只返回一个 JSON 对象，形状如下：
{
  "schemaVersion": "r4-dream-brief-v2",
  "normalizedDream": "一段自然中文梦境描述",
  "reading": {
    "summary": "一句话概括梦的核心",
    "interpretationText": "给用户看的简短梦境解析，不要夸大心理诊断",
    "emotionalTone": ["情绪标签"],
    "symbols": [
      { "name": "符号名", "possibleMeaning": "可能含义", "sourceAnchor": "来自原梦的依据" }
    ]
  },
  "tags": {
    "mood": ["情绪"],
    "scene": ["场景"],
    "symbols": ["符号"],
    "themes": ["主题"]
  },
  "generationHints": {
    "visualAnchors": ["后续画面必须保留的可见物或空间"],
    "interactionSeeds": ["适合成为互动来源的可见物"],
    "capabilityHints": [
      { "capability": "bodyTransformation|objectTransformation|environmentLevelChange|boundedViewReveal|objectBecomesPath|materialMotion|lightReveal|none", "sourceAnchor": "依据", "reason": "为什么适合" }
    ],
    "doNotInvent": ["后续生成器不应擅自添加的内容"]
  },
  "confidence": {
    "overall": 0.0,
    "inputClarity": 0.0,
    "generationReadiness": 0.0
  }
}

原始梦境：
${text || ""}
${drawingInstruction}`;
}

async function callChat({ config, inputType, prompt, drawing }) {
  const content = buildChatContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    body: JSON.stringify({
      max_tokens: config.maxTokens,
      messages: [
        { role: "system", content: "Return only the requested JSON object. No markdown, no commentary." },
        { role: "user", content },
      ],
      model: config.model,
      temperature: 0.12,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  const rawText = await response.text();
  if (!response.ok) {
    return { ok: false, rawText, status: response.status, text: "" };
  }

  return {
    ok: true,
    rawText,
    status: response.status,
    text: extractChatCompletionText(rawText),
  };
}

async function callResponses({ config, inputType, prompt, drawing }) {
  const content = buildResponsesContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/responses`, {
    body: JSON.stringify({
      input: [{ role: "user", content }],
      instructions: "Return only the requested JSON object. Do not include markdown, commentary, code fences, or tool calls.",
      max_output_tokens: config.maxTokens,
      model: config.model,
      stream: true,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  if (!response.ok || !response.body) {
    return { ok: false, rawText: await response.text(), status: response.status, text: "" };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const state = { buffer: "", completedText: "", errors: [], rawText: "", text: "" };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      state.rawText += chunk;
      state.buffer += chunk;
      consumeResponsesSseBuffer(state, false);
    }
  } finally {
    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);
  }

  if (state.errors.length > 0) {
    return { ok: false, rawText: state.rawText, status: response.status, text: state.text };
  }

  const text = state.text || state.completedText || extractResponsesTextFromJson(state.rawText);
  return { ok: Boolean(text.trim()), rawText: state.rawText, status: response.status, text };
}

function buildResponsesContent({ inputType, prompt, drawing }) {
  const content = [{ type: "input_text", text: prompt }];
  if (inputType === "drawing" && drawing?.imageDataUrl) {
    content.push({ type: "input_image", image_url: drawing.imageDataUrl });
  }
  return content;
}

function buildChatContent({ inputType, prompt, drawing }) {
  if (inputType !== "drawing" || !drawing?.imageDataUrl) {
    return prompt;
  }

  return [
    { type: "text", text: prompt },
    { type: "image_url", image_url: { url: drawing.imageDataUrl } },
  ];
}

async function fetchWithTimeout(url, { timeoutMs, ...init }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function buildHeaders(apiKey) {
  return {
    authorization: `Bearer ${apiKey}`,
    "content-type": "application/json; charset=utf-8",
  };
}

function consumeResponsesSseBuffer(state, flush) {
  while (true) {
    const newlineIndex = state.buffer.search(/\r?\n/u);
    if (newlineIndex < 0) {
      if (flush && state.buffer.trim()) {
        processResponsesSseLine(state.buffer, state);
        state.buffer = "";
      }
      return;
    }

    const line = state.buffer.slice(0, newlineIndex);
    state.buffer = state.buffer.slice(state.buffer[newlineIndex] === "\r" && state.buffer[newlineIndex + 1] === "\n" ? newlineIndex + 2 : newlineIndex + 1);
    processResponsesSseLine(line, state);
  }
}

function processResponsesSseLine(line, state) {
  if (!line.startsWith("data:")) {
    return;
  }

  const data = line.slice(5).trim();
  if (!data || data === "[DONE]") {
    return;
  }

  let event;
  try {
    event = JSON.parse(data);
  } catch {
    return;
  }

  if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
    state.text += event.delta;
  }
  if (event.type === "response.output_text.done" && typeof event.text === "string") {
    state.completedText = event.text;
  }
  if (event.type === "response.completed") {
    state.completedText = extractResponsesTextFromObject(event.response) || state.completedText;
  }
  if (event.type === "response.failed" || event.type === "response.error") {
    state.errors.push(event.response?.error?.message ?? event.error?.message ?? JSON.stringify(event));
  }
}

function extractChatCompletionText(rawText) {
  const parsed = JSON.parse(rawText);
  const content = parsed.choices?.[0]?.message?.content;
  return Array.isArray(content)
    ? content.map((block) => (typeof block === "string" ? block : block?.text ?? "")).join("\n")
    : String(content ?? "");
}

function extractResponsesTextFromJson(rawText) {
  try {
    return extractResponsesTextFromObject(JSON.parse(rawText));
  } catch {
    return "";
  }
}

function extractResponsesTextFromObject(value) {
  if (!value || typeof value !== "object") {
    return "";
  }

  if (typeof value.output_text === "string") {
    return value.output_text;
  }

  const blocks = Array.isArray(value.output) ? value.output : [];
  return blocks
    .flatMap((item) => Array.isArray(item.content) ? item.content : [])
    .map((content) => content?.text || "")
    .join("\n")
    .trim();
}

function parseGeneratedJson(text) {
  const trimmed = String(text || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/iu);
  const source = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(extractFirstJsonObject(source));
}

function extractFirstJsonObject(source) {
  const text = String(source || "").trim();
  const start = text.indexOf("{");
  if (start < 0) {
    return text;
  }

  let depth = 0;
  let escaped = false;
  let inString = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }

    if (char === "\"") {
      inString = true;
      continue;
    }
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }
  return text.slice(start);
}

function parsePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function summarizeFailure(rawText) {
  return String(rawText || "")
    .replace(/\s+/gu, " ")
    .slice(0, 240);
}
