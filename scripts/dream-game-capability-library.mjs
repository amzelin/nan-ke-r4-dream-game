import fs from "node:fs";
import path from "node:path";

export const DREAM_GAME_CAPABILITY_LIBRARY_VERSION = "v3-capability-min-2026-05-21";

const capabilityFiles = {
  attached_effects: "attached_effects.md",
  continuous_motion_timeline: "continuous_motion_timeline.md",
  occluding_frame: "occluding_frame.md",
  walkable_surface_v3: "walkable_surface_v3.md",
};

const capabilityRules = [
  {
    id: "walkable_surface_v3",
    reason: "director suggests transformed or special playable space",
    matches: (director, text) =>
      truthy(director?.playableSpacePlan?.needed) ||
      /(walkable|walk|cross|climb|step|stair|bridge|path|route|ledge|platform|surface|travers|踩|走|跨|爬|台阶|楼梯|桥|路|路径|可走|站上|窗台|门槛|表面)/iu.test(text),
  },
  {
    id: "occluding_frame",
    reason: "director suggests a framed boundary or inside/outside spatial system",
    matches: (director, text) =>
      hasSpatialSystemRecipe(director?.spatialSystemRecipe) ||
      /(frame|door|window|elevator|bus|cabin|mirror|screen|photo|gap|threshold|inside|outside|occlud|mask|门|窗|电梯|公交|车厢|轿厢|镜|屏幕|照片|缝|阈限|遮挡|框|内外)/iu.test(text),
  },
  {
    id: "continuous_motion_timeline",
    reason: "director includes motionPlan or visible process language",
    matches: (director, text) =>
      Array.isArray(director?.motionPlan) && director.motionPlan.length > 0 ||
      /(motion|timeline|progress|open|close|unfold|fold|stretch|grow|shrink|move|approach|turn|fall|rise|drip|smoke|rewind|loop|transform|animate|过程|移动|靠近|转头|打开|合上|展开|折起|伸出|长出|下落|上升|滴落|吐烟|撤回|循环|变化|变成)/iu.test(text),
  },
  {
    id: "attached_effects",
    reason: "director includes effects or subject-bound environmental motion",
    matches: (director, text) =>
      Array.isArray(director?.effectList) && director.effectList.length > 0 ||
      /(effect|glow|light|beam|particle|mote|rain|snow|smoke|fog|dust|leaf|petal|ash|spark|shadow|reflection|特效|发光|光|雨|雪|烟|雾|灰|尘|叶|花瓣|粒子|阴影|反光)/iu.test(text),
  },
];

export function selectDreamGameCapabilities(director, { maxCards = 4 } = {}) {
  const text = collectDirectorText(director);
  const selected = [];

  for (const rule of capabilityRules) {
    if (rule.matches(director, text)) {
      selected.push({
        id: rule.id,
        reason: rule.reason,
      });
    }
  }

  return {
    maxCards,
    selected: selected.slice(0, maxCards),
    target: "isolated-v3-implementation-guidance",
    version: DREAM_GAME_CAPABILITY_LIBRARY_VERSION,
  };
}

export function buildCapabilityPromptBlock(selection, { repoRoot, mode = "full" }) {
  if (!selection || !Array.isArray(selection.selected) || selection.selected.length === 0) {
    return "";
  }

  const root = path.join(repoRoot, "docs", "generated", "dream-game-capabilities");
  const cards = selection.selected.map((item) => {
    const fileName = capabilityFiles[item.id];
    if (!fileName) {
      throw new Error(`Unknown capability id: ${item.id}`);
    }
    const filePath = path.join(root, fileName);
    const body = fs.readFileSync(filePath, "utf8").trim();
    const injectedBody = mode === "contract" ? createCapabilityContract(body) : body;
    return [
      `### ${item.id}`,
      `Selection reason: ${item.reason}`,
      injectedBody,
    ].join("\n\n");
  });

  return [
    "",
    mode === "contract" ? "Selected renderer capability contracts:" : "Selected renderer capability cards:",
    `Capability library version: ${selection.version}`,
    mode === "contract"
      ? "These contracts were selected after the director plan. They are implementation constraints only, not creative direction."
      : "These cards were selected after the director plan. They are implementation manuals only, not creative direction.",
    "Use these cards only inside an isolated V3 generation path or an explicitly opted experimental path. Do not inject them into the existing v2 generator.",
    "If a selected card does not fit the director plan, ignore that card instead of changing the dream to fit it.",
    mode === "contract"
      ? "Positive sample names and concrete past-dream examples are intentionally omitted to reduce template copying."
      : "",
    "",
    cards.join("\n\n---\n\n"),
    "",
  ].join("\n");
}

function createCapabilityContract(markdown) {
  const titleMatch = markdown.match(/^#\s+(.+)$/m);
  const title = titleMatch ? `# ${titleMatch[1]}` : "";
  const wantedSections = new Set([
    "解决的工程问题",
    "适用的表达需求",
    "不适用场景",
    "需要的 spec / extension 字段",
    "需要的 helpers / 字段",
    "可用 primitives",
    "语义建议",
    "Renderer 支持边界",
    "Debug / validation 检查点",
    "反例 / 注意事项",
  ]);
  const forbiddenSections = new Set([
    "正例样本",
  ]);

  const lines = markdown.split(/\r?\n/);
  const output = [];
  if (title) {
    output.push(title);
    output.push("");
  }

  let include = false;
  let forbidden = false;
  for (const line of lines) {
    const sectionMatch = line.match(/^##\s+(.+?)\s*$/);
    if (sectionMatch) {
      const section = sectionMatch[1].trim();
      include = wantedSections.has(section);
      forbidden = forbiddenSections.has(section);
      if (include && !forbidden) {
        output.push(line);
      }
      continue;
    }

    if (include && !forbidden && !line.includes("v3-") && !line.includes("death-elevator") && !line.includes("Phaser")) {
      output.push(line);
    }
  }

  return output.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function collectDirectorText(value) {
  const chunks = [];
  const seen = new Set();

  function visit(item) {
    if (item === null || item === undefined) {
      return;
    }
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      chunks.push(String(item));
      return;
    }
    if (typeof item !== "object") {
      return;
    }
    if (seen.has(item)) {
      return;
    }
    seen.add(item);
    if (Array.isArray(item)) {
      for (const child of item) {
        visit(child);
      }
      return;
    }
    for (const child of Object.values(item)) {
      visit(child);
    }
  }

  visit(value);
  return chunks.join("\n");
}

function hasSpatialSystemRecipe(value) {
  if (!value || typeof value !== "object") {
    return false;
  }
  const text = JSON.stringify(value);
  return /(frame|door|window|inside|outside|occlusion|moving|门|窗|内|外|遮挡|框|缝|车厢|轿厢)/iu.test(text);
}

function truthy(value) {
  if (typeof value === "boolean") {
    return value;
  }
  return /^(1|true|yes|needed|on)$/iu.test(String(value ?? "").trim());
}
