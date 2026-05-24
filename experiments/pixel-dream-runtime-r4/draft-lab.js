import { CanvasBackend } from "./backends/canvas/canvas-backend.js";
import { updateVisualReactions } from "./capabilities/visual-reactions.js";
import { createInput } from "./runtime/input.js";
import { createGameLoop } from "./runtime/loop.js";
import { createWorld } from "./runtime/world.js";
import { validateR4Spec } from "./schema/validate-r4.js";

const canvas = document.getElementById("game");
const params = new URLSearchParams(window.location.search);
const cacheBust = params.get("t") || String(Date.now());
const activeDrafts = await loadActiveDrafts();
const requestedSlug = params.get("sample") || params.get("draft") || activeDrafts[0]?.key;

try {
  if (!requestedSlug) {
    throw new Error("No generated draft selected and generated/active-drafts.json is empty.");
  }

  const record = await loadGeneratedDraft(requestedSlug);
  record.extension = await loadGeneratedExtension(requestedSlug);
  record.dreamText = await loadGeneratedDreamText(requestedSlug);
  renderDraftMeta(record, getDisplayValidation(record.spec, record.extension));
  startDraft(record.spec, record.extension);
} catch (error) {
  renderLoadError(requestedSlug || "(none)", error);
  throw error;
}

async function loadActiveDrafts() {
  try {
    const response = await fetch(`./generated/active-drafts.json?t=${encodeURIComponent(cacheBust)}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return [];
    }
    const parsed = await response.json();
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((draft) => isSafeSlug(draft?.key))
      .map((draft) => ({
        key: draft.key,
        label: draft.label || draft.key,
      }));
  } catch {
    return [];
  }
}

async function loadGeneratedDraft(slug) {
  if (!isSafeSlug(slug)) {
    throw new Error(`Invalid generated draft slug: ${slug}`);
  }

  const module = await import(`./generated/${slug}/spec.js?t=${encodeURIComponent(cacheBust)}`);
  const spec = module.generatedR4Spec || module.default;
  if (!spec) {
    throw new Error(`generated/${slug}/spec.js does not export generatedR4Spec`);
  }

  return {
    key: slug,
    label: spec.title || slug,
    spec,
  };
}

async function loadGeneratedExtension(slug) {
  const extensionUrl = `./generated/${slug}/extension.js?t=${encodeURIComponent(cacheBust)}`;
  const response = await fetch(extensionUrl, { cache: "no-store" });
  if (!response.ok) {
    return null;
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("javascript")) {
    return null;
  }
  const module = await import(extensionUrl);
  return module.dreamCanvasExtension || module.default || null;
}

async function loadGeneratedDreamText(slug) {
  const response = await fetch(`./generated/${slug}/dream.txt?t=${encodeURIComponent(cacheBust)}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    return "";
  }
  return (await response.text()).trim();
}

function startDraft(spec, extension) {
  const validation = validateR4Spec(spec);
  if (validation.errors.length > 0) {
    renderValidationFailure(validation);
    throw new Error(validation.errors.join("\n"));
  }

  const world = createWorld(spec);
  const input = createInput(window);
  const backend = new CanvasBackend(canvas, { extension });
  const loop = createGameLoop({ world, input, backend, systems: [updateVisualReactions] });
  loop.start();
}

function getDisplayValidation(spec, extension) {
  const validation = validateR4Spec(spec);
  if (!extension) {
    return validation;
  }

  return {
    errors: validation.errors,
    warnings: validation.warnings.filter((warning) => !isUnsupportedVisualHandledByExtension(warning, extension)),
  };
}

function isUnsupportedVisualHandledByExtension(warning, extension) {
  const match = warning.match(/^(.+?) uses unsupported visual type ([^;]+);/);
  if (!match) {
    return false;
  }
  const entityId = match[1];
  const visualType = match[2];
  return Boolean(extension.entityDrawers?.[entityId] || extension.visualDrawers?.[visualType]);
}

function renderDraftMeta(record, validation) {
  const title = document.getElementById("draft-title");
  const meta = document.getElementById("draft-meta");
  const links = document.getElementById("draft-links");
  const validationEl = document.getElementById("draft-validation");
  const dreamSource = document.getElementById("dream-source");
  const dreamSourceText = document.getElementById("dream-source-text");

  title.textContent = record.label;
  meta.textContent = `generated draft / ${record.key} / extension ${record.extension ? "loaded" : "none"}`;
  const linkRecords = [...activeDrafts];
  if (!linkRecords.some((draft) => draft.key === record.key)) {
    linkRecords.push({ key: record.key, label: record.key });
  }

  links.replaceChildren(
    ...linkRecords.map((draft) => {
      const link = document.createElement("a");
      link.href = `?sample=${encodeURIComponent(draft.key)}&t=${encodeURIComponent(cacheBust)}`;
      link.textContent = draft.key;
      link.title = draft.label;
      link.className = draft.key === record.key ? "draft-link active" : "draft-link";
      return link;
    }),
  );

  if (record.dreamText) {
    dreamSource.hidden = false;
    dreamSourceText.textContent = record.dreamText;
  } else {
    dreamSource.hidden = true;
    dreamSourceText.textContent = "";
  }

  validationEl.replaceChildren();
  const status = document.createElement("span");
  status.className = validation.errors.length > 0 ? "bad" : validation.warnings.length > 0 ? "warn" : "ok";
  status.textContent =
    validation.errors.length > 0
      ? `${validation.errors.length} validation errors`
      : validation.warnings.length > 0
        ? `${validation.warnings.length} validation warnings`
        : "validation clean";
  validationEl.append(status);

  for (const warning of validation.warnings.slice(0, 4)) {
    const item = document.createElement("span");
    item.className = "warning-item";
    item.textContent = warning;
    validationEl.append(item);
  }
}

function renderValidationFailure(validation) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 generated draft validation failed", 24, 40);
  validation.errors.slice(0, 8).forEach((error, index) => ctx.fillText(error.slice(0, 100), 24, 76 + index * 22));
}

function renderLoadError(slug, error) {
  const title = document.getElementById("draft-title");
  const meta = document.getElementById("draft-meta");
  const links = document.getElementById("draft-links");
  const validationEl = document.getElementById("draft-validation");
  const dreamSource = document.getElementById("dream-source");
  const dreamSourceText = document.getElementById("dream-source-text");
  const ctx = canvas.getContext("2d");

  title.textContent = "R4 generated draft load failed";
  meta.textContent = slug;
  dreamSource.hidden = true;
  dreamSourceText.textContent = "";
  links.replaceChildren(
    ...activeDrafts.map((draft) => {
      const link = document.createElement("a");
      link.href = `?sample=${encodeURIComponent(draft.key)}&t=${encodeURIComponent(cacheBust)}`;
      link.textContent = draft.key;
      link.title = draft.label;
      link.className = "draft-link";
      return link;
    }),
  );
  validationEl.textContent = error?.message || String(error);
  validationEl.className = "validation bad";
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 generated draft load failed", 24, 40);
  ctx.fillText(slug, 24, 70);
  ctx.fillText(String(error?.message || error).slice(0, 100), 24, 100);
}

function isSafeSlug(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-_]*$/u.test(value);
}
