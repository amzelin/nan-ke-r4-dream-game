import { R4_SUPPORTED_VISUAL_TYPES } from "./r4-game-schema.js";

const SUPPORTED_VISUAL_TYPES = new Set(R4_SUPPORTED_VISUAL_TYPES);

const FORBIDDEN_PATTERNS = [
  ["static import", /^\s*import\s/m],
  ["dynamic import", /\bimport\s*\(/],
  ["document", /\bdocument\b/],
  ["window/global access", /\b(?:window|globalThis|self|parent|top)\s*(?:\.|\[)/],
  ["network", /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\b/],
  ["storage", /\b(?:localStorage|sessionStorage|indexedDB|caches)\b/],
  ["timer", /\b(?:setTimeout|setInterval|requestAnimationFrame|cancelAnimationFrame)\b/],
  ["random source", /\bMath\.random\s*\(/],
  ["wall clock", /\b(?:Date|performance)\b/],
  ["eval", /\beval\s*\(/],
  ["Function constructor", /\b(?:new\s+Function|Function\s*\()/],
  ["worker/media constructor", /\b(?:Worker|SharedWorker|Image|Audio|Video)\b/],
];

export function validateR4ExtensionSource(source, spec) {
  const errors = [];
  const warnings = [];
  const text = String(source || "");

  if (!text.trim()) {
    errors.push("extensionSource must be a non-empty JavaScript module string");
    return { errors, warnings };
  }

  if (!/\bexport\s+const\s+dreamCanvasExtension\s*=/.test(text)) {
    errors.push("extensionSource must export const dreamCanvasExtension");
  }

  if (!/\bexport\s+default\s+dreamCanvasExtension\b/.test(text)) {
    warnings.push("extensionSource should also export default dreamCanvasExtension for Draft Lab loading");
  }

  const unsupportedExport = text.match(/\bexport\s+(?!const\s+dreamCanvasExtension\b|default\s+dreamCanvasExtension\b)/);
  if (unsupportedExport) {
    errors.push("extensionSource may only export dreamCanvasExtension and default dreamCanvasExtension");
  }

  if (!/\b(?:entityDrawers|visualDrawers)\s*[:=]/.test(text) && !/\bdrawEntity\s*(?:[:=(])/.test(text)) {
    errors.push("dreamCanvasExtension must define entityDrawers, visualDrawers, or drawEntity");
  }

  const executableText = stripCommentsAndStrings(text);
  for (const [label, pattern] of FORBIDDEN_PATTERNS) {
    if (pattern.test(executableText)) {
      errors.push(`extensionSource must not use ${label}`);
    }
  }

  const specTokens = collectSpecTokens(spec);
  if (specTokens.entityIds.length > 0 || specTokens.visualTypes.length > 0) {
    const mentionsSpecToken = [...specTokens.entityIds, ...specTokens.visualTypes].some((token) => sourceMentionsToken(text, token));
    if (!mentionsSpecToken && !/\bdrawEntity\s*\(/.test(text) && !/\bdrawEntity\s*:/.test(text)) {
      warnings.push("extensionSource does not mention spec entity ids or visual types; it may be too generic");
    }
  }

  for (const visualType of specTokens.unsupportedVisualTypes) {
    const entities = specTokens.entitiesByVisualType.get(visualType) || [];
    if (!hasVisibleCoverageForCustomVisual(text, visualType, entities)) {
      warnings.push(`custom visual type ${visualType} is not visibly handled by extensionSource; affected entities may fall back to rectangles`);
    }
  }

  for (const visualType of specTokens.unsupportedVisualTypes) {
    const drawerSource = extractDrawerSource(text, visualType);
    if (!drawerSource) {
      continue;
    }
    const entities = specTokens.entitiesByVisualType.get(visualType) || [];
    const needsWorldAnchor = entities.some((entity) => entity.layer !== "ui");
    if (needsWorldAnchor && !/\brect\b/.test(stripCommentsAndStrings(drawerSource))) {
      warnings.push(
        `custom visual drawer ${visualType} does not appear rect-anchored; draw from the provided entity rect so camera, parallax, trigger, and debug boxes stay aligned`,
      );
    }
  }

  return { errors, warnings };
}

function hasVisibleCoverageForCustomVisual(source, visualType, entities) {
  if (extractDrawerSource(source, visualType)) {
    return true;
  }
  if (
    entities.length > 0 &&
    entities.every((entity) => entity.id && extractDrawerSource(source, entity.id))
  ) {
    return true;
  }
  const drawEntitySource = extractDrawerSource(source, "drawEntity");
  if (!drawEntitySource) {
    return false;
  }
  return sourceMentionsToken(drawEntitySource, visualType) ||
    entities.some((entity) => entity.id && sourceMentionsToken(drawEntitySource, entity.id));
}

function collectSpecTokens(spec) {
  const entityIds = [];
  const visualTypes = [];
  const unsupportedVisualTypes = [];
  const entitiesByVisualType = new Map();

  for (const scene of spec?.scenes || []) {
    for (const entity of scene?.entities || []) {
      if (typeof entity?.id === "string") {
        entityIds.push(entity.id);
      }
      const visualType = entity?.visual?.type;
      if (typeof visualType !== "string" || !visualType) {
        continue;
      }
      visualTypes.push(visualType);
      if (!entitiesByVisualType.has(visualType)) {
        entitiesByVisualType.set(visualType, []);
      }
      if (typeof entity?.id === "string") {
        entitiesByVisualType.get(visualType).push({
          id: entity.id,
          layer: entity.layer || "world",
        });
      }
      if (!SUPPORTED_VISUAL_TYPES.has(visualType) && !unsupportedVisualTypes.includes(visualType)) {
        unsupportedVisualTypes.push(visualType);
      }
    }
  }

  return {
    entityIds: [...new Set(entityIds)],
    visualTypes: [...new Set(visualTypes)],
    unsupportedVisualTypes,
    entitiesByVisualType,
  };
}

function extractDrawerSource(source, propertyName) {
  const escaped = escapeRegExp(propertyName);
  const patterns = [
    new RegExp(`["']${escaped}["']\\s*:\\s*\\([^)]*\\)\\s*=>\\s*\\{`, "u"),
    new RegExp(`\\b${escaped}\\s*:\\s*\\([^)]*\\)\\s*=>\\s*\\{`, "u"),
    new RegExp(`\\b${escaped}\\s*\\([^)]*\\)\\s*\\{`, "u"),
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(source);
    if (!match) {
      continue;
    }
    let index = match.index + match[0].length;
    let depth = 1;
    while (index < source.length && depth > 0) {
      const char = source[index];
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
      }
      index += 1;
    }
    return source.slice(match.index, index);
  }
  return "";
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sourceMentionsToken(source, token) {
  return source.includes(`"${token}"`) || source.includes(`'${token}'`) || source.includes(token);
}

function stripCommentsAndStrings(source) {
  let output = "";
  let index = 0;
  let state = "code";
  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (state === "code") {
      if (char === "/" && next === "/") {
        state = "lineComment";
        output += "  ";
        index += 2;
        continue;
      }
      if (char === "/" && next === "*") {
        state = "blockComment";
        output += "  ";
        index += 2;
        continue;
      }
      if (char === '"' || char === "'" || char === "`") {
        state = char;
        output += " ";
        index += 1;
        continue;
      }
      output += char;
      index += 1;
      continue;
    }

    if (state === "lineComment") {
      if (char === "\n") {
        state = "code";
        output += "\n";
      } else {
        output += " ";
      }
      index += 1;
      continue;
    }

    if (state === "blockComment") {
      if (char === "*" && next === "/") {
        state = "code";
        output += "  ";
        index += 2;
      } else {
        output += char === "\n" ? "\n" : " ";
        index += 1;
      }
      continue;
    }

    if (char === "\\") {
      output += "  ";
      index += 2;
      continue;
    }
    if (char === state) {
      state = "code";
      output += " ";
      index += 1;
      continue;
    }
    output += char === "\n" ? "\n" : " ";
    index += 1;
  }
  return output;
}
