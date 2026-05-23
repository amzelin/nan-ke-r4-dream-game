import { CanvasBackend } from "./backends/canvas/canvas-backend.js";
import { createInput } from "./runtime/input.js";
import { createGameLoop } from "./runtime/loop.js";
import { createWorld } from "./runtime/world.js";
import { validateR4Spec } from "./schema/validate-r4.js";
import { getSampleByName } from "./samples/index.js";

const canvas = document.getElementById("game");
const sampleName = new URLSearchParams(window.location.search).get("sample") || "music";
const activeSpec = getSampleByName(sampleName);
const validation = validateR4Spec(activeSpec);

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
