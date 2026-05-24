import { CanvasBackend } from "./backends/canvas/canvas-backend.js";
import { updateVisualReactions } from "./capabilities/visual-reactions.js";
import { createInput } from "./runtime/input.js";
import { createGameLoop } from "./runtime/loop.js";
import { createWorld } from "./runtime/world.js";
import { validateR4Spec } from "./schema/validate-r4.js";
import { findSampleRecordByName, listSamples } from "./samples/index.js";

const canvas = document.getElementById("game");
const params = new URLSearchParams(window.location.search);
const sampleName = params.get("sample") || "music";
let activeRecord;
try {
  activeRecord = await loadSampleRecord(sampleName);
} catch (error) {
  renderLoadError(sampleName, error);
  throw error;
}
const activeSpec = activeRecord.spec;
const validation = validateR4Spec(activeSpec);
const generatedDraftLinks = await loadGeneratedDraftLinks();

renderSampleMeta(activeRecord, validation, generatedDraftLinks);

if (validation.errors.length > 0) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 spec validation failed", 24, 36);
  validation.errors.forEach((error, index) => ctx.fillText(error, 24, 68 + index * 22));
  throw new Error(validation.errors.join("\n"));
}

const world = createWorld(activeSpec);
const input = createInput(window);
const backend = new CanvasBackend(canvas);
const loop = createGameLoop({ world, input, backend, systems: [updateVisualReactions] });

loop.start();

async function loadSampleRecord(name) {
  const registered = findSampleRecordByName(name);
  if (registered) {
    return registered;
  }
  return loadGeneratedRecord(name);
}

async function loadGeneratedRecord(slug) {
  if (!/^[a-z0-9][a-z0-9-_]*$/u.test(slug)) {
    throw new Error(`Unknown R4 sample or invalid generated slug: ${slug}`);
  }

  const cacheBust = params.get("t") || String(Date.now());
  const module = await import(`./generated/${slug}/spec.js?t=${encodeURIComponent(cacheBust)}`);
  const spec = module.generatedR4Spec || module.default;
  if (!spec) {
    throw new Error(`Generated R4 sample ${slug} does not export generatedR4Spec`);
  }

  return {
    key: slug,
    label: `Generated draft: ${spec.title || slug}`,
    source: "generated Dream Script",
    stage: "Generated",
    role: "dynamic draft from experiments/pixel-dream-runtime-r4/generated",
    spec,
  };
}

async function loadGeneratedDraftLinks() {
  try {
    const cacheBust = params.get("t") || String(Date.now());
    const response = await fetch(`./generated/active-drafts.json?t=${encodeURIComponent(cacheBust)}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return [];
    }
    const drafts = await response.json();
    if (!Array.isArray(drafts)) {
      return [];
    }
    return drafts
      .filter((draft) => typeof draft?.key === "string" && /^[a-z0-9][a-z0-9-_]*$/u.test(draft.key))
      .map((draft) => ({
        key: draft.key,
        label: draft.label || draft.key,
      }));
  } catch {
    return [];
  }
}

function renderSampleMeta(activeRecord, validation, generatedDraftLinks) {
  const title = document.getElementById("sample-title");
  const meta = document.getElementById("sample-meta");
  const links = document.getElementById("sample-links");
  const validationEl = document.getElementById("sample-validation");

  title.textContent = activeRecord.label;
  meta.textContent = `${activeRecord.stage} / ${activeRecord.source} / ${activeRecord.role}`;
  const linkRecords = [...listSamples(), ...generatedDraftLinks];
  if (!linkRecords.some((record) => record.key === activeRecord.key)) {
    linkRecords.push(activeRecord);
  }
  links.replaceChildren(
    ...linkRecords.map((record) => {
      const link = document.createElement("a");
      link.href = `?sample=${encodeURIComponent(record.key)}`;
      link.textContent = record.key;
      link.className = record.key === activeRecord.key ? "sample-link active" : "sample-link";
      return link;
    }),
  );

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

  for (const warning of validation.warnings.slice(0, 3)) {
    const item = document.createElement("span");
    item.className = "warning-item";
    item.textContent = warning;
    validationEl.append(item);
  }
}

function renderLoadError(sampleName, error) {
  const title = document.getElementById("sample-title");
  const meta = document.getElementById("sample-meta");
  const links = document.getElementById("sample-links");
  const validationEl = document.getElementById("sample-validation");
  const ctx = canvas.getContext("2d");
  title.textContent = "R4 sample load failed";
  meta.textContent = sampleName;
  links.replaceChildren(
    ...listSamples().map((record) => {
      const link = document.createElement("a");
      link.href = `?sample=${encodeURIComponent(record.key)}`;
      link.textContent = record.key;
      link.className = "sample-link";
      return link;
    }),
  );
  validationEl.textContent = error?.message || String(error);
  validationEl.className = "validation bad";
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 sample load failed", 24, 40);
  ctx.fillText(sampleName, 24, 70);
  ctx.fillText(String(error?.message || error).slice(0, 92), 24, 100);
}
