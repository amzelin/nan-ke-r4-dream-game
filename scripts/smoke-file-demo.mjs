import { execFileSync, spawn } from "node:child_process";
import process from "node:process";
import "dotenv/config";

const isWindows = process.platform === "win32";
const commandRunner = isWindows ? "cmd.exe" : "npm";
const apiPort = process.env.SMOKE_API_PORT ?? "3105";
const apiBaseUrl = `http://localhost:${apiPort}/api`;
const useRealLlm = process.env.SMOKE_USE_REAL_LLM === "1";
const useRealImage = process.env.SMOKE_USE_REAL_IMAGE === "1";
const useRealVideo = process.env.SMOKE_USE_REAL_VIDEO === "1";

function npmArgs(args) {
  return isWindows ? ["/d", "/s", "/c", "npm", ...args] : args;
}

function runPnpm(args) {
  execFileSync(commandRunner, npmArgs(["exec", "--yes", "pnpm@10.33.2", "--", ...args]), {
    stdio: "inherit",
  });
}

function startApi(envOverrides = {}) {
  return spawn(commandRunner, npmArgs(["exec", "--yes", "pnpm@10.33.2", "--", "--filter", "@dream/api", "dev"]), {
    cwd: process.cwd(),
    env: {
      ...process.env,
      DATA_STORE: "file",
      API_PORT: apiPort,
      TEXT_PROVIDER: useRealLlm ? process.env.TEXT_PROVIDER : "",
      TEXT_BASE_URL: useRealLlm ? process.env.TEXT_BASE_URL : "",
      TEXT_API_KEY: useRealLlm ? process.env.TEXT_API_KEY : "",
      ANTHROPIC_AUTH_TOKEN: useRealLlm ? process.env.ANTHROPIC_AUTH_TOKEN : "",
      ANTHROPIC_BASE_URL: useRealLlm ? process.env.ANTHROPIC_BASE_URL : "",
      TEXT_MODEL: useRealLlm ? process.env.TEXT_MODEL : "",
      OPENAI_API_KEY: useRealImage ? process.env.OPENAI_API_KEY : "",
      OPENAI_BASE_URL: useRealImage ? process.env.OPENAI_BASE_URL : "",
      IMAGE_PROVIDER: useRealImage ? process.env.IMAGE_PROVIDER : "mock",
      IMAGE_BASE_URL: useRealImage ? process.env.IMAGE_BASE_URL : "",
      IMAGE_API_KEY: useRealImage ? process.env.IMAGE_API_KEY : "",
      IMAGE_MODEL: useRealImage ? process.env.IMAGE_MODEL : "",
      VIDEO_PROVIDER: useRealVideo ? process.env.VIDEO_PROVIDER : "mock",
      VIDEO_BASE_URL: useRealVideo ? process.env.VIDEO_BASE_URL : "",
      VIDEO_API_KEY: useRealVideo ? process.env.VIDEO_API_KEY : "",
      VIDEO_MODEL: useRealVideo ? process.env.VIDEO_MODEL : "veo-3.1-fast-generate-001",
      VIDEO_DURATION_SECONDS: useRealVideo ? process.env.VIDEO_DURATION_SECONDS : "6",
      VIDEO_ASPECT_RATIO: useRealVideo ? process.env.VIDEO_ASPECT_RATIO : "16:9",
      VIDEO_RESOLUTION: useRealVideo ? process.env.VIDEO_RESOLUTION : "720p",
      ENABLE_REAL_VIDEO_GENERATION: useRealVideo ? process.env.ENABLE_REAL_VIDEO_GENERATION : "false",
      SMOKE_USE_REAL_VIDEO: useRealVideo ? "1" : "0",
      ...envOverrides,
    },
    stdio: "ignore",
    windowsHide: true,
    detached: isWindows,
  });
}

function stopApi(child) {
  if (!child?.pid) {
    return;
  }

  if (isWindows) {
    try {
      execFileSync("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } catch {
      // Process may already be gone.
    }
    return;
  }

  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    // Process may already be gone.
  }
}

async function waitForHealth() {
  for (let index = 0; index < 30; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const response = await fetch(`${apiBaseUrl}/health`);
      const body = await response.json();
      if (body.ok === true) {
        return;
      }
    } catch {
      // Keep polling until the API is ready or the timeout expires.
    }
  }

  throw new Error("API health check did not become ready in time.");
}

async function requestJson(method, path, body) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}: ${await response.text()}`);
  }

  return response.json();
}

async function requestStatus(method, path, body) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.status;
}

let apiProcess;

try {
  console.log("Running file demo type checks...");
  runPnpm(["--filter", "@dream/api", "typecheck"]);
  runPnpm(["--filter", "@dream/mobile", "build"]);

  console.log("Starting API with file data store...");
  apiProcess = startApi();
  await waitForHealth();

  console.log("Checking quick full-flow demo endpoint...");
  const quickFlow = await requestJson("POST", "/dreams/quick-flow", {
    inputType: "text",
    text: "I walk through a garden at sunrise, glass flowers open, and a blue door appears in the clouds.",
    timezone: "Asia/Shanghai",
  });
  if (!quickFlow?.dream?.id) {
    throw new Error("POST /api/dreams/quick-flow did not return a dream.");
  }
  if (quickFlow.mode !== "fast_demo" || quickFlow.canGenerateVideo !== true) {
    throw new Error("Quick flow should return fast_demo mode with video unlocked.");
  }
  if (quickFlow.groups?.length !== 3 || !quickFlow.groups.every((group) => group.frames.some((frame) => frame.isSelected))) {
    throw new Error("Quick flow should create and select start, middle, and end keyframes.");
  }
  if (quickFlow.latestVideo?.status !== "succeeded" || quickFlow.latestVideo.provider !== "mock") {
    throw new Error("Quick flow should create a succeeded local mock video.");
  }
  if (quickFlow.aiStatus?.text?.source !== "mock" || quickFlow.aiStatus?.keyframes?.source !== "mock") {
    throw new Error("Quick flow should force local mock text and keyframe generation.");
  }
  const repeatedQuickFlow = await requestJson("POST", `/dreams/${quickFlow.dream.id}/quick-flow`);
  if (repeatedQuickFlow?.latestVideo?.id !== quickFlow.latestVideo.id) {
    throw new Error("Repeated quick flow should reuse the existing completed demo video.");
  }
  await requestJson("DELETE", `/dreams/${quickFlow.dream.id}`);

  console.log("Creating text dream...");
  const smokeDreamText =
    "I enter a quiet train station at night, then the platform turns into a river and silver fish swim through the air, finally I find a red lantern on a stone bridge before waking.";
  const created = await requestJson("POST", "/dreams", {
    inputType: "text",
    text: smokeDreamText,
    timezone: "Asia/Shanghai",
  });
  const dreamId = created?.dream?.id;
  if (!dreamId) {
    throw new Error("POST /api/dreams did not return a dream id.");
  }

  console.log("Checking detail and status...");
  const detail = await requestJson("GET", `/dreams/${dreamId}`);
  const status = await requestJson("GET", `/dreams/${dreamId}/status`);
  if (detail?.dream?.id !== dreamId || status?.dreamId !== dreamId) {
    throw new Error("Detail or status response did not match the created dream id.");
  }
  if (!detail.dream.title || !detail.dream.summary || !detail.dream.fullNarrative || !detail.dream.analysisText) {
    throw new Error("Mock text generation did not populate title, summary, narrative, and analysis.");
  }
  if (!detail.aiStatus?.text?.source || detail.aiStatus.text.source === "none") {
    throw new Error("Dream detail did not expose text AI status.");
  }
  if (!useRealLlm && detail.aiStatus.text.source !== "mock") {
    throw new Error(`Expected default smoke to use mock text AI status, got ${detail.aiStatus.text.source}.`);
  }
  if (useRealLlm && detail.aiStatus.text.source !== "real") {
    throw new Error(`Expected real smoke to use real text AI status, got ${detail.aiStatus.text.source}.`);
  }
  if (status.dreamStatus !== "record_ready") {
    throw new Error(`Expected text dream to become record_ready, got ${status.dreamStatus}.`);
  }
  if (![detail.dream.emotionTags, detail.dream.sceneTags, detail.dream.symbolTags].every((tags) => tags.length > 0)) {
    throw new Error("Mock text generation did not populate emotion, scene, and symbol tags.");
  }

  console.log("Generating mock keyframes...");
  await requestJson("POST", `/dreams/${dreamId}/keyframes`);
  let keyframes = await requestJson("GET", `/dreams/${dreamId}/keyframes`);
  if (keyframes?.groups?.length !== 3) {
    throw new Error(`Expected 3 keyframe groups, got ${keyframes?.groups?.length ?? 0}.`);
  }
  if (!keyframes.groups.every((group) => group.frames?.[0]?.imageUrl && group.frames?.[0]?.caption)) {
    throw new Error("Mock keyframes did not populate image URLs and captions.");
  }
  if (keyframes.aiStatus?.keyframes?.source !== "mock") {
    throw new Error(`Expected default keyframe AI status to be mock, got ${keyframes.aiStatus?.keyframes?.source ?? "missing"}.`);
  }
  const firstKeyframes = keyframes.groups.map((group) => group.frames?.[0]).filter(Boolean);
  if (!firstKeyframes.every((frame) => frame.visualNotes && frame.prompt)) {
    throw new Error("Keyframes did not expose visual notes and image prompts.");
  }
  const uniqueCaptions = new Set(firstKeyframes.map((frame) => frame.caption));
  const uniquePrompts = new Set(firstKeyframes.map((frame) => frame.prompt));
  if (uniqueCaptions.size < 2 || uniquePrompts.size < 2) {
    throw new Error("Keyframe storyboard captions and prompts should not all be identical.");
  }
  const storyboardText = firstKeyframes
    .flatMap((frame) => [frame.caption, frame.visualNotes, frame.prompt])
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
  const genericStoryboardMarkers = [
    "turning point: the dream image becomes more intense and symbolic.",
    "closing frame: the dream settles into one memorable final image.",
    "middle frame of the same dream sequence. keep subject consistency. increase motion and tension.",
  ];
  if (genericStoryboardMarkers.some((marker) => storyboardText.includes(marker))) {
    throw new Error("Keyframe storyboard fell back to generic middle/end template text.");
  }
  for (const expectedFragment of ["train station", "river", "red lantern"]) {
    if (!storyboardText.includes(expectedFragment)) {
      throw new Error(`Keyframe storyboard did not preserve dream fragment: ${expectedFragment}.`);
    }
  }

  console.log("Regenerating one keyframe version...");
  const regenerated = await requestJson("POST", `/dreams/${dreamId}/keyframes/start/regenerate`);
  if (regenerated?.keyframe?.frameType !== "start" || regenerated.keyframe.version !== 2) {
    throw new Error("Single keyframe regeneration did not create start version 2.");
  }
  keyframes = await requestJson("GET", `/dreams/${dreamId}/keyframes`);
  const startGroup = keyframes.groups.find((group) => group.frameType === "start");
  if (!startGroup || startGroup.frames.length !== 2) {
    throw new Error("Single keyframe regeneration should keep both old and new start frames.");
  }
  const startVersions = startGroup.frames.map((frame) => frame.version).sort((left, right) => right - left);
  if (startVersions[0] !== 2 || startVersions[1] !== 1) {
    throw new Error(`Unexpected regenerated start keyframe versions: ${startVersions.join(",")}.`);
  }
  if (keyframes.canGenerateVideo !== false) {
    throw new Error("Video should stay locked before all keyframes are confirmed.");
  }
  const lockedVideoStatus = await requestStatus("POST", `/dreams/${dreamId}/videos`);
  if (lockedVideoStatus !== 400) {
    throw new Error(`Expected video generation to be rejected before confirmation, got ${lockedVideoStatus}.`);
  }

  console.log("Confirming mock keyframes...");
  for (const group of keyframes.groups) {
    const keyframeId = group.frames?.[0]?.id;
    if (!keyframeId) {
      throw new Error(`Missing keyframe id for group ${group.frameType}.`);
    }
    await requestJson("POST", `/dreams/${dreamId}/keyframes/${keyframeId}/select`);
  }
  const confirmedKeyframes = await requestJson("GET", `/dreams/${dreamId}/keyframes`);
  if (confirmedKeyframes.canGenerateVideo !== true) {
    throw new Error("Video should unlock after start, middle, and end keyframes are confirmed.");
  }
  if (!confirmedKeyframes.groups.every((group) => group.frames.some((frame) => frame.isSelected))) {
    throw new Error("Not every keyframe group has a selected frame.");
  }

  console.log("Generating mock video...");
  const videoResult = await requestJson("POST", `/dreams/${dreamId}/videos`);
  if (videoResult?.video?.status !== "succeeded") {
    throw new Error(`Expected mock video status succeeded, got ${videoResult?.video?.status ?? "missing"}.`);
  }
  if (!videoResult.video.thumbnailUrl || videoResult.video.videoUrl !== null) {
    throw new Error("Mock video should include a thumbnail and keep videoUrl null for now.");
  }
  if (videoResult.video.provider !== "mock") {
    throw new Error(`Default smoke must not trigger real video provider, got ${videoResult.video.provider ?? "missing"}.`);
  }
  const latestVideo = await requestJson("GET", `/dreams/${dreamId}/videos/latest`);
  if (latestVideo?.video?.id !== videoResult.video.id) {
    throw new Error("Latest video did not match the generated mock video.");
  }

  console.log("Restarting API to verify file persistence...");
  stopApi(apiProcess);
  apiProcess = startApi();
  await waitForHealth();

  const list = await requestJson("GET", "/dreams");
  const found = list?.items?.some((item) => item.id === dreamId);
  if (!found) {
    throw new Error("Created dream was not found after API restart.");
  }
  const keyframesAfterRestart = await requestJson("GET", `/dreams/${dreamId}/keyframes`);
  if (keyframesAfterRestart?.groups?.length !== 3) {
    throw new Error("Mock keyframes were not found after API restart.");
  }
  if (keyframesAfterRestart.canGenerateVideo !== true) {
    throw new Error("Confirmed keyframes did not persist after API restart.");
  }
  const latestVideoAfterRestart = await requestJson("GET", `/dreams/${dreamId}/videos/latest`);
  if (latestVideoAfterRestart?.video?.id !== videoResult.video.id) {
    throw new Error("Generated mock video was not found after API restart.");
  }
  const detailAfterVideo = await requestJson("GET", `/dreams/${dreamId}`);
  if (detailAfterVideo?.latestVideo?.id !== videoResult.video.id) {
    throw new Error("Dream detail did not include the latest mock video.");
  }
  if (detailAfterVideo?.aiStatus?.video?.source !== "mock") {
    throw new Error(`Expected video AI status to be mock, got ${detailAfterVideo?.aiStatus?.video?.source ?? "missing"}.`);
  }

  console.log("Checking bad Veo provider fallback...");
  stopApi(apiProcess);
  apiProcess = startApi({
    VIDEO_PROVIDER: "veo",
    VIDEO_BASE_URL: "",
    VIDEO_API_KEY: "",
    VIDEO_MODEL: "veo-3.1-fast-generate-001",
    ENABLE_REAL_VIDEO_GENERATION: "false",
    SMOKE_USE_REAL_VIDEO: "0",
  });
  await waitForHealth();

  const fallbackVideoResult = await requestJson("POST", `/dreams/${dreamId}/videos`);
  if (fallbackVideoResult?.video?.status !== "succeeded" || fallbackVideoResult.video.provider !== "mock") {
    throw new Error("Bad Veo provider fallback should still create a succeeded mock video.");
  }
  const fallbackDetail = await requestJson("GET", `/dreams/${dreamId}`);
  if (fallbackDetail?.aiStatus?.video?.eventType !== "real_video_generation_skipped_or_failed_fallback_mock") {
    throw new Error(
      `Expected bad Veo provider fallback event, got ${fallbackDetail?.aiStatus?.video?.eventType ?? "missing"}.`,
    );
  }
  if (!fallbackDetail.aiStatus.video.fallbackReason) {
    throw new Error("Bad Veo provider fallback should expose a diagnostic fallback reason.");
  }

  console.log("Checking soft delete...");
  await requestJson("DELETE", `/dreams/${dreamId}`);

  console.log(`File demo smoke test passed. Dream id: ${dreamId}`);
} catch (error) {
  console.error(`File demo smoke test failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  stopApi(apiProcess);
}
