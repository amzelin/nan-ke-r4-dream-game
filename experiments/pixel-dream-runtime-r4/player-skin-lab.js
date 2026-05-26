import { drawPlayerSkin } from "./backends/canvas/player-skin-renderer.js";
import {
  listPlayerSkinOptions,
  listPlayerSkinPartSlots,
  loadPlayerSkinDefinition,
  persistPlayerSkinId,
  persistPlayerSkinParts,
  resolvePlayerSkinId,
  resolvePlayerSkinParts,
  normalizePlayerSkinParts,
  writePlayerSkinPartsToParams,
} from "./runtime/player-skin-host.js";

const canvas = document.getElementById("skin-lab");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const cacheBust = params.get("t") || String(Date.now());
const skinOptions = listPlayerSkinOptions();
const partSlots = listPlayerSkinPartSlots();
const stateOptions = [
  { id: "idle", label: "Idle" },
  { id: "walk", label: "Walk" },
  { id: "jump", label: "Jump" },
  { id: "fall", label: "Fall" },
  { id: "land", label: "Land" },
  { id: "interact", label: "Interact" },
];
const facingOptions = [
  { id: "right", label: "Right", value: 1 },
  { id: "left", label: "Left", value: -1 },
];

let activeSkinId = resolvePlayerSkinId(params);
let activeParts = resolvePlayerSkinParts(params);
let activeState = normalizeState(params.get("state")) || "walk";
let activeFacing = params.get("facing") === "left" ? -1 : 1;
let showCollider = params.get("debug") === "1";

const skinDefinitions = new Map();
await Promise.all(
  skinOptions.map(async (skin) => {
    skinDefinitions.set(skin.id, await loadPlayerSkinDefinition(skin.id, cacheBust, null));
  }),
);
if (!skinDefinitions.has(activeSkinId)) {
  activeSkinId = "default-dreamer";
  persistPlayerSkinId(activeSkinId);
}
let activeSkinDefinition = await loadPlayerSkinDefinition(activeSkinId, cacheBust, activeParts);

renderControls();
requestAnimationFrame(drawFrame);

function drawFrame(timestamp) {
  const time = timestamp / 1000;
  drawScene(time);
  requestAnimationFrame(drawFrame);
}

function drawScene(time) {
  const activeSkin = activeSkinDefinition;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackdrop();
  drawLargePreview(activeSkin, time);
  drawSkinComparison(time);
  drawStateStrip(activeSkin, time);
}

function drawBackdrop() {
  ctx.fillStyle = "#07111c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0e1b2a";
  ctx.fillRect(0, 368, canvas.width, 4);
  ctx.fillRect(0, 516, canvas.width, 3);
  ctx.fillStyle = "rgba(20, 184, 166, 0.12)";
  for (let x = 0; x < canvas.width; x += 48) {
    ctx.fillRect(x, 368, 1, 148);
  }
  ctx.fillStyle = "rgba(244, 196, 88, 0.09)";
  ctx.fillRect(64, 86, 220, 2);
  ctx.fillRect(676, 112, 210, 2);
}

function drawLargePreview(skin, time) {
  const rect = { x: 412, y: 96, width: 136, height: 272 };
  drawGroundMark(rect, "#9ee7e1", 0.35);
  drawPlayerSkin(ctx, rect, createPreviewContext(skin, activeState, activeFacing, time));
  if (showCollider) {
    drawDebugFrame(rect);
  }
  drawLabel(skin.name, 34, 44, "#e0f2fe", 18);
  drawLabel(`${activeState} / ${activeFacing < 0 ? "left" : "right"}`, 34, 70, "#94a3b8", 13);
}

function drawSkinComparison(time) {
  const startX = 86;
  const gap = 124;
  skinOptions.forEach((option, index) => {
    const skin = option.id === activeSkinId ? activeSkinDefinition : skinDefinitions.get(option.id);
    const rect = { x: startX + index * gap, y: 380, width: 68, height: 136 };
    drawGroundMark(rect, option.id === activeSkinId ? "#f4c458" : "#64748b", option.id === activeSkinId ? 0.42 : 0.22);
    drawPlayerSkin(ctx, rect, createPreviewContext(skin, activeState, activeFacing, time));
    if (showCollider && option.id === activeSkinId) {
      drawDebugFrame(rect);
    }
    drawLabel(option.label, rect.x - 14, 532, option.id === activeSkinId ? "#fde68a" : "#94a3b8", 11);
  });
}

function drawStateStrip(skin, time) {
  const startX = 518;
  const gap = 78;
  stateOptions.forEach((state, index) => {
    const rect = { x: startX + index * gap, y: 414, width: 44, height: 88 };
    drawGroundMark(rect, state.id === activeState ? "#9ee7e1" : "#64748b", state.id === activeState ? 0.38 : 0.18);
    drawPlayerSkin(ctx, rect, createPreviewContext(skin, state.id, activeFacing, time + index * 0.15));
    if (showCollider && state.id === activeState) {
      drawDebugFrame(rect);
    }
    drawLabel(state.label, rect.x - 5, 532, state.id === activeState ? "#e0f2fe" : "#94a3b8", 10);
  });
}

function drawGroundMark(rect, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(rect.x - rect.width * 0.12), Math.round(rect.y + rect.height), Math.round(rect.width * 1.24), 3);
  ctx.restore();
}

function drawDebugFrame(rect) {
  const scaleX = rect.width / 34;
  const scaleY = rect.height / 68;
  const frame = {
    x: rect.x - 7 * scaleX,
    y: rect.y - 4 * scaleY,
    width: 48 * scaleX,
    height: 72 * scaleY,
  };
  ctx.save();
  ctx.strokeStyle = "#f4c458";
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height));
  ctx.strokeStyle = "rgba(125, 211, 252, 0.8)";
  ctx.strokeRect(Math.round(frame.x), Math.round(frame.y), Math.round(frame.width), Math.round(frame.height));
  ctx.fillStyle = "#f97366";
  ctx.fillRect(Math.round(frame.x + 24 * scaleX - 3), Math.round(frame.y + 72 * scaleY - 3), 6, 6);
  ctx.restore();
}

function drawLabel(text, x, y, color, size) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${size}px Inter, ui-sans-serif, system-ui`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function createPreviewContext(skin, state, facing, time) {
  const moving = state === "walk";
  const jumping = state === "jump";
  const falling = state === "fall";
  const landing = state === "land";
  const interacting = state === "interact";
  return {
    skin,
    facing,
    visualState: {
      interactAge: interacting ? 0.05 : Infinity,
      landAge: landing ? 0.05 : Infinity,
    },
    entity: {
      body: {
        vx: moving ? 84 * facing : 0,
        vy: jumping ? -220 : falling ? 220 : 0,
        grounded: !jumping && !falling,
      },
    },
    world: {
      time,
      input: {
        interact: interacting,
        justInteract: interacting,
      },
    },
  };
}

function renderControls() {
  renderSkinLinks();
  renderPartControls();
  renderStateControls();
  renderFacingControls();
  renderDebugToggle();
  renderMeta();
  syncPageLinks();
}

function renderSkinLinks() {
  const container = document.getElementById("skin-links");
  container.replaceChildren(
    ...skinOptions.map((skin) => {
      const link = document.createElement("a");
      const url = nextUrl();
      url.searchParams.set("playerSkinId", skin.id);
      link.href = url.pathname + "?" + url.searchParams.toString();
      link.textContent = skin.label;
      link.className = skin.id === activeSkinId ? "skin-link active" : "skin-link";
      link.addEventListener("click", async (event) => {
        event.preventDefault();
        activeSkinId = skin.id;
        activeParts = null;
        persistPlayerSkinId(activeSkinId);
        persistPlayerSkinParts(null);
        await reloadActiveSkinDefinition();
        updateUrl();
        renderControls();
      });
      return link;
    }),
  );
}

function renderPartControls() {
  const container = document.getElementById("part-controls");
  const selectedParts = getCurrentParts();
  container.replaceChildren(
    ...partSlots.map((slot) => {
      const group = document.createElement("div");
      group.className = "part-group";

      const title = document.createElement("div");
      title.className = "part-title";
      title.textContent = slot.label;
      group.append(title);

      const options = document.createElement("div");
      options.className = "part-options";
      for (const option of slot.options) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = selectedParts?.[slot.id] === option.id ? "part-button active" : "part-button";
        button.textContent = option.label;
        button.addEventListener("click", async () => {
          activeParts = normalizePlayerSkinParts({
            ...selectedParts,
            [slot.id]: option.id,
          });
          persistPlayerSkinParts(activeParts);
          await reloadActiveSkinDefinition();
          updateUrl();
          renderControls();
        });
        options.append(button);
      }
      group.append(options);
      return group;
    }),
  );
}

function renderStateControls() {
  const container = document.getElementById("state-controls");
  container.replaceChildren(
    ...stateOptions.map((state) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = state.id === activeState ? "control-button active" : "control-button";
      button.textContent = state.label;
      button.addEventListener("click", () => {
        activeState = state.id;
        updateUrl();
        renderControls();
      });
      return button;
    }),
  );
}

function renderFacingControls() {
  const container = document.getElementById("facing-controls");
  container.replaceChildren(
    ...facingOptions.map((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = option.value === activeFacing ? "control-button active" : "control-button";
      button.textContent = option.label;
      button.addEventListener("click", () => {
        activeFacing = option.value;
        updateUrl();
        renderControls();
      });
      return button;
    }),
  );
}

function renderDebugToggle() {
  const button = document.getElementById("debug-toggle");
  button.className = showCollider ? "debug-toggle active" : "debug-toggle";
  button.onclick = () => {
    showCollider = !showCollider;
    updateUrl();
    renderControls();
  };
}

function renderMeta() {
  const activeSkin = activeSkinDefinition;
  document.getElementById("skin-meta").textContent =
    `${activeSkin.id} / ${activeSkin.skeleton} / body ${activeSkin.bodyClass} / parts ${Object.values(activeSkin.parts || {}).join("+")}`;
  document.getElementById("skin-caption").textContent =
    `Selected skin is saved as playerSkinId=${activeSkin.id}; Draft Lab and Runtime Lab reuse it through the host layer.`;
}

function syncPageLinks() {
  const draftLabLink = document.getElementById("draft-lab-link");
  const runtimeLabLink = document.getElementById("runtime-lab-link");
  const draftUrl = new URL("./draft-lab.html", window.location.href);
  const runtimeUrl = new URL("./index.html", window.location.href);
  draftUrl.searchParams.set("playerSkinId", activeSkinId);
  runtimeUrl.searchParams.set("playerSkinId", activeSkinId);
  writePlayerSkinPartsToParams(draftUrl.searchParams, getCurrentParts());
  writePlayerSkinPartsToParams(runtimeUrl.searchParams, getCurrentParts());
  draftLabLink.href = draftUrl.pathname + "?" + draftUrl.searchParams.toString();
  runtimeLabLink.href = runtimeUrl.pathname + "?" + runtimeUrl.searchParams.toString();
}

function updateUrl() {
  const url = nextUrl();
  window.history.replaceState(null, "", url.pathname + "?" + url.searchParams.toString());
}

function nextUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("playerSkinId", activeSkinId);
  url.searchParams.set("state", activeState);
  url.searchParams.set("facing", activeFacing < 0 ? "left" : "right");
  writePlayerSkinPartsToParams(url.searchParams, getCurrentParts());
  if (showCollider) {
    url.searchParams.set("debug", "1");
  } else {
    url.searchParams.delete("debug");
  }
  if (cacheBust) {
    url.searchParams.set("t", cacheBust);
  }
  return url;
}

function normalizeState(value) {
  return stateOptions.some((state) => state.id === value) ? value : "";
}

async function reloadActiveSkinDefinition() {
  activeSkinDefinition = await loadPlayerSkinDefinition(activeSkinId, cacheBust, activeParts);
}

function getCurrentParts() {
  return activeSkinDefinition?.parts || activeParts;
}
