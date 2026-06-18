import { errorJson, json } from "../../_shared/http.js";
import { runR4BundleEngine } from "../../../../../experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs";

const DEFAULT_DREAM = "A quiet archive room waits under amber light. A brass door warms when touched, and memory dust lifts from the floor.";

export async function onRequestPost({ request, env }) {
  const configuredToken = String(env.R4_RUNNER_DRY_RUN_TOKEN || "").trim();
  if (!configuredToken) {
    return json({ ok: false, disabled: true, reason: "R4_RUNNER_DRY_RUN_TOKEN is not configured." }, { status: 503 });
  }

  const providedToken = String(request.headers.get("x-r4-runner-token") || "").trim();
  if (!providedToken || providedToken !== configuredToken) {
    return errorJson(401, "Unauthorized.");
  }

  const started = Date.now();
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const dream = String(body?.dream || DEFAULT_DREAM).trim() || DEFAULT_DREAM;
  const mode = String(body?.mode || "direct").trim().toLowerCase();
  const responses = mode === "repair"
    ? [buildBundleText(invalidExtensionSource()), buildBundleText(validExtensionSource())]
    : [buildBundleText(validExtensionSource())];
  const fakeFetch = createFakeResponsesFetch(responses);
  let prompt = "";

  let result;
  try {
    result = await runR4BundleEngine({
      config: {
        apiKey: "dry-run-fake-key",
        apiMode: "responses",
        baseUrl: "https://r4-engine-dry-run.local",
        provider: "dry-run",
      },
      dream,
      fetchImpl: fakeFetch,
      hooks: {
        onPrompt: (payload) => {
          prompt = payload.prompt;
        },
      },
      maxTokens: 4000,
      model: "dry-run-r4-engine",
      repairMode: "critical",
      slug: "r4-engine-dry-run",
      timeoutMs: 30000,
    });
  } catch (error) {
    return errorJson(500, error?.message || "R4 engine dry-run failed.");
  }

  const { authoringBlockers, evaluation, repaired } = result;
  return json({
    ok: true,
    mode,
    promptHash: await hashText(prompt),
    repairUsed: repaired,
    requestCount: fakeFetch.requests.length,
    validation: {
      dreamScriptErrors: evaluation.scriptValidation.errors.length,
      dreamScriptWarnings: evaluation.scriptValidation.warnings.length,
      r4SpecErrors: evaluation.specValidation?.errors.length ?? null,
      r4SpecWarnings: evaluation.specValidation?.warnings.length ?? null,
      extensionErrors: evaluation.extensionValidation.errors.length,
      extensionWarnings: evaluation.extensionValidation.warnings.length,
    },
    authoringBlockers,
    hasSpec: Boolean(evaluation.spec),
    hasExtensionSource: Boolean(evaluation.extensionSource),
    elapsedMs: Date.now() - started,
  });
}

export function onRequestGet() {
  return errorJson(405, "Use POST for R4 engine dry-run.");
}

function createFakeResponsesFetch(responses) {
  const queue = [...responses];
  const requests = [];
  async function fakeFetch(url, init = {}) {
    requests.push({
      bodyHash: await hashText(init.body || ""),
      method: init.method || "GET",
      url: String(url),
    });
    if (String(url) !== "https://r4-engine-dry-run.local/responses") {
      return new Response("not found", { status: 404 });
    }
    const text = queue.shift();
    if (!text) {
      return new Response("no queued dry-run response", { status: 500 });
    }
    return new Response(buildResponsesSseStream(text), {
      headers: { "content-type": "text/event-stream; charset=utf-8" },
      status: 200,
    });
  }
  fakeFetch.requests = requests;
  return fakeFetch;
}

function buildResponsesSseStream(text) {
  const split = Math.ceil(text.length / 2);
  const payload = [
    `data: ${JSON.stringify({ type: "response.output_text.delta", delta: text.slice(0, split) })}`,
    "",
    `data: ${JSON.stringify({ type: "response.output_text.delta", delta: text.slice(split) })}`,
    "",
    `data: ${JSON.stringify({ type: "response.completed", response: { status: "completed", output_text: text } })}`,
    "",
    "data: [DONE]",
    "",
  ].join("\n");
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(payload));
      controller.close();
    },
  });
}

function buildBundleText(extensionSource) {
  return JSON.stringify(
    {
      dreamScript: buildDryRunDreamScript(),
      extensionSource,
    },
    null,
    2,
  );
}

function buildDryRunDreamScript() {
  return {
    id: "r4-engine-dry-run",
    title: "R4 Engine Dry Run",
    initialMessage: "The archive room waits for the brass door to answer.",
    player: {
      entityId: "player",
      start: { x: 120, y: 380 },
      speed: 230,
      jumpVelocity: 650,
    },
    spaces: [
      {
        id: "archive-room",
        playerStart: { x: 120, y: 380 },
        backdrop: {
          visual: {
            sky: "#101827",
            ground: "#2d2438",
            horizon: 0.72,
            horizonColor: "#8b6f47",
          },
        },
        ground: {
          y: 448,
          height: 92,
          visual: {
            color: "#2d2438",
            highlight: "#9a7359",
            reflection: "#f8d78a",
          },
        },
        entities: [
          {
            id: "archive-wall",
            rect: { x: 0, y: 96, width: 1280, height: 352 },
            visual: {
              type: "roomInterior",
              wall: "#1f2937",
              floor: "#35241e",
              panel: "#42536b",
              floorRatio: 0.18,
              panels: 6,
            },
            layer: "far",
          },
          {
            id: "memory-dust",
            rect: { x: 260, y: 150, width: 460, height: 210 },
            visual: {
              type: "particleField",
              alpha: 0.12,
              count: 18,
              driftY: -0.4,
              driftX: 0.1,
              speed: 18,
              size: 3,
              colors: ["#fef3c7", "#d8b4fe"],
            },
            layer: "effect",
          },
          {
            id: "brass-door",
            rect: { x: 420, y: 318, width: 150, height: 112 },
            visual: {
              type: "framedOpening",
              frame: "#695a46",
              trim: "#d6b56f",
              inner: "#111827",
              glow: "#f8d78a",
              glowAlpha: 0.08,
              openAmount: 0,
              panel: "#172033",
              crossbars: 1,
            },
            layer: "world",
          },
        ],
      },
    ],
    beats: [
      {
        id: "openBrassDoor",
        spaceId: "archive-room",
        triggerId: "brass-door",
        duration: 1.4,
        startMessage: "The brass frame warms under your hand.",
        doneMessage: "The door opens just enough for amber light to spill out.",
        changes: [
          { type: "visual", entityId: "brass-door", to: { openAmount: 0.82, glowAlpha: 0.42 }, duration: 1.0 },
          { type: "visual", entityId: "memory-dust", to: { alpha: 0.28, count: 34, speed: 32 }, delay: 0.15, duration: 1.1 },
        ],
      },
    ],
  };
}

function validExtensionSource() {
  return `export const dreamCanvasExtension = {
  id: "r4-engine-dry-run-extension",
  drawEntity({ ctx, rect, visual, helpers }) {
    const visualType = visual && visual.type;
    if (
      visualType === "roomInterior" ||
      visualType === "particleField" ||
      visualType === "framedOpening"
    ) {
      helpers.fillRect(ctx, rect, "#1f2937", visual && visual.alpha !== undefined ? visual.alpha : 1);
      helpers.strokeRect(ctx, rect, "#f8d78a", 1);
      return true;
    }
    return false;
  }
};
export default dreamCanvasExtension;
`;
}

function invalidExtensionSource() {
  return `export const dreamCanvasExtension = {};
export default dreamCanvasExtension;
`;
}

async function hashText(value) {
  const data = new TextEncoder().encode(String(value || ""));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return `sha256:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
