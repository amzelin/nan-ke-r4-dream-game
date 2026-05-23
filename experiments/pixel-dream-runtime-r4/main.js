import { CanvasBackend } from "./backends/canvas/canvas-backend.js";
import { createInput } from "./runtime/input.js";
import { createGameLoop } from "./runtime/loop.js";
import { createWorld } from "./runtime/world.js";
import { validateR4Spec } from "./schema/validate-r4.js";
import { getSampleRecordByName, listSamples } from "./samples/index.js";

const canvas = document.getElementById("game");
const sampleName = new URLSearchParams(window.location.search).get("sample") || "music";
const activeRecord = getSampleRecordByName(sampleName);
const activeSpec = activeRecord.spec;
const validation = validateR4Spec(activeSpec);

renderSampleMeta(activeRecord, validation);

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
const loop = createGameLoop({ world, input, backend });

loop.start();

function renderSampleMeta(activeRecord, validation) {
  const title = document.getElementById("sample-title");
  const meta = document.getElementById("sample-meta");
  const links = document.getElementById("sample-links");
  const validationEl = document.getElementById("sample-validation");

  title.textContent = activeRecord.label;
  meta.textContent = `${activeRecord.stage} / ${activeRecord.source} / ${activeRecord.role}`;
  links.replaceChildren(
    ...listSamples().map((record) => {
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
