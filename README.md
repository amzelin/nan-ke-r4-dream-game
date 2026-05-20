# Dream Recorder App

MVP workspace for an AI-assisted dream recording app.

## Current Scope

- Mobile-first dream capture.
- Dream records as the core product object.
- Async AI jobs for transcription, structuring, image generation, keyframes, and video.
- Three user-reviewed keyframes before video generation.

## Workspace

```text
apps/mobile
apps/api
apps/worker
packages/shared
packages/ai-contracts
prisma
storage
docs
```

## Local Setup

This workspace is designed for pnpm. If `pnpm` is not available, first try Corepack:

```powershell
corepack enable
corepack prepare pnpm@10.33.2 --activate
```

If Corepack is not available on your machine, use npm to invoke pnpm without a global install:

```powershell
npm exec --yes pnpm@10.33.2 -- install
npm exec --yes pnpm@10.33.2 -- db:generate
```

Database setup can use either Docker or Supabase. For Supabase, copy `.env.example` to `.env`, then set both:

```powershell
DATABASE_URL="your Supabase runtime/pooler connection string"
DIRECT_URL="your Supabase direct or session-pooler migration connection string"
```

Apply the prepared migration after the connection strings are set:

```powershell
npm exec --yes pnpm@10.33.2 -- db:deploy
npm exec --yes pnpm@10.33.2 -- db:generate
```

For a local Docker database, start local services:

```powershell
docker compose up -d
npm exec --yes pnpm@10.33.2 -- install
npm exec --yes pnpm@10.33.2 -- db:generate
npm exec --yes pnpm@10.33.2 -- db:migrate
npm exec --yes pnpm@10.33.2 -- dev:api
npm exec --yes pnpm@10.33.2 -- dev:worker
npm exec --yes pnpm@10.33.2 -- dev:mobile
```

## Basic Demo

The current file demo scope is:

```text
Home -> Record text dream -> Dream detail -> Dream library -> Mock keyframe review -> Confirm 3 keyframes -> Generate mock video result
```

For classroom or quick local demos, use the fast path in the web app:

```text
Record dream -> Fast full demo -> Auto keyframes -> Auto confirmation -> Local placeholder video
```

The fast path uses:

```text
POST /api/dreams/quick-flow
POST /api/dreams/:dreamId/quick-flow
```

It deliberately forces local placeholder generation for text, keyframes, and video, so it does not call real text, image, or Veo providers even if `.env` has real keys enabled. The original step-by-step flow remains available for real provider testing and manual keyframe review.

The record screen includes three sample dream buttons for quick classroom demos. Running the fast path again on an existing dream reuses the completed local placeholder video instead of creating duplicate video records.

The keyframe review page now shows the full three-beat storyboard for the dream: start, middle, and end. Each generated keyframe exposes a user-facing caption, visual notes, and the image prompt that will be used for real image generation or later regeneration. If the full text LLM call fails, the API tries a smaller storyboard-only LLM call; if that also fails, the local fallback still splits the user's original text into three story beats instead of using generic middle/end templates.

The keyframe review page also supports single-frame regeneration. Click `重生成这一帧` on the start, middle, or end group to create a new version while keeping older versions available. The user can then confirm any version in that group as the selected frame for video generation.

Dream detail and keyframe review pages also show an `AI status` card so you can see whether text generation, keyframe generation, or video generation came from `real`, `mock`, `mixed`, or `partial` fallback, plus the provider, model name, and fallback reason when available.

By default, the demo uses a local JSON file store:

```text
storage/local/demo-db.json
```

This mode does not require Supabase, Docker, or PostgreSQL.

Recommended one-command startup:

```powershell
npm exec --yes pnpm@10.33.2 -- demo:file:web
```

This starts the API first, waits for `http://localhost:3000/api/health`, then starts Expo Web and waits for `http://localhost:8081` to serve the page.

To edit local AI provider settings without manually opening `.env`, double-click:

```text
配置API密钥和地址.cmd
```

The API configuration window has three sections: text API, image API, and video API. It writes only to the local `.env` file, which is ignored by git.

On Windows, you can also double-click this file from the project folder:

```text
启动文件版WebDemo.cmd
```

If PowerShell says `No package.json was found`, first switch to the folder where you cloned this repository:

```powershell
cd /d "C:\path\to\nan-ke"
```

After cloning on a new machine, install dependencies once:

```powershell
npm exec --yes pnpm@10.33.2 -- install
```

Then copy `.env.example` to `.env` if you want to fill real provider keys. The default file-backed demo can still run without real API keys because it falls back to local mock generation.

Start the API:

```powershell
npm exec --yes pnpm@10.33.2 -- dev:api
```

Start Expo Web:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile web
```

Expo Web normally serves the app at:

```text
http://localhost:8081
```

For Expo Web, the default API URL is:

```text
http://localhost:3000/api
```

For a physical phone, set the API URL to your computer's LAN address before starting Expo:

```powershell
$env:EXPO_PUBLIC_API_BASE_URL="http://<your-computer-lan-ip>:3000/api"
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile dev
```

The first web demo should use `DATA_STORE=file`, so `POST /api/dreams` writes to the local JSON file and does not require Supabase, Docker, or PostgreSQL.

If you later switch to `DATA_STORE=prisma`, `POST /api/dreams` will require a reachable PostgreSQL database and valid `DATABASE_URL` / `DIRECT_URL` values.

If the web page says `Failed to fetch` or `Cannot reach API`, the API is not reachable from the browser. Use `demo:file:web`, or make sure `dev:api` is running before submitting a dream.

## Mock Video Demo

After start, middle, and end keyframes are confirmed, use `一键完成演示` for the fast local placeholder path. The standard video generation button remains available for provider testing, but it asks for confirmation because it follows the current `.env` video provider settings and may call real Veo when enabled.

The demo reuses:

```text
POST /api/dreams/:dreamId/videos
GET /api/dreams/:dreamId/videos/latest
POST /api/dreams/:dreamId/keyframes/:frameType/regenerate
```

## Real Veo Video Demo

The video path now has a provider layer. The safe default is still local mock video, so smoke tests and normal demos do not spend video credits:

```powershell
VIDEO_PROVIDER="mock"
VIDEO_BASE_URL=""
VIDEO_API_KEY=""
VIDEO_MODEL="veo-3.1-fast-generate-001"
VIDEO_DURATION_SECONDS=4
VIDEO_ASPECT_RATIO="16:9"
VIDEO_RESOLUTION="720p"
VIDEO_POLL_INTERVAL_MS=15000
VIDEO_MAX_WAIT_MS=900000
ENABLE_REAL_VIDEO_GENERATION=false
SMOKE_USE_REAL_VIDEO=0
VIDEO_API_PROFILE="google-predict-long-running"
RUN_REAL_VIDEO_PROBE=0
VIDEO_PROBE_DURATION_SECONDS=4
VIDEO_PROBE_MAX_WAIT_MS=900000
VIDEO_PROBE_OUTPUT_DIR="./storage/local/video-probes"
```

When `VIDEO_PROVIDER=veo` and `ENABLE_REAL_VIDEO_GENERATION=true`, the web demo's existing `POST /api/dreams/:dreamId/videos` endpoint submits a real Veo request. The strategy is first frame = confirmed start keyframe, last frame = confirmed end keyframe, and the middle keyframe becomes the central transformation beat inside the video prompt.

If the provider returns inline `video/mp4` base64, the API saves it under `storage/local/dreams/<dreamId>/videos/<videoId>.mp4` and stores a browser URL like `/api/assets/dreams/<dreamId>/videos/<videoId>.mp4`. The JSON database stores only metadata and the playable URL, not the video bytes.

The smoke test keeps real video disabled by default. It also checks that a bad `VIDEO_PROVIDER=veo` configuration does not break the demo and records `real_video_generation_skipped_or_failed_fallback_mock` in `AI status -> Video generation`.

To try one real web-demo generation, use local `.env` values like:

```powershell
VIDEO_PROVIDER="veo"
VIDEO_BASE_URL="https://api.openai-proxy.org/google/v1/models/{model}"
VIDEO_API_KEY="your-video-provider-key"
VIDEO_MODEL="veo-3.1-fast-generate-001"
VIDEO_DURATION_SECONDS=4
VIDEO_ASPECT_RATIO="16:9"
VIDEO_RESOLUTION="720p"
ENABLE_REAL_VIDEO_GENERATION=true
```

Then start `demo:file:web`, open an existing dream with real PNG/JPEG selected keyframes, and click the video generation button. The request is synchronous in this stage and can take several minutes.

Use the controlled Veo probe when you need to debug provider configuration without clicking through the web demo:

```powershell
npm exec --yes pnpm@10.33.2 -- video:probe -- --dry-run
```

The probe reads `storage/local/demo-db.json`, picks `VIDEO_PROBE_DREAM_ID` if set, otherwise the latest active dream with confirmed start/end keyframes, and builds a Google/Veo-style `predictLongRunning` request. It refuses mock SVG keyframes; real probing requires selected PNG/JPEG keyframes.

For a dry-run only, you can inspect an existing dream that already has real PNG/JPEG keyframes without changing the web demo selection state:

```powershell
$env:VIDEO_PROBE_DREAM_ID="05cf967a-ac4b-4008-9cf6-95d4bf065b5e"
npm exec --yes pnpm@10.33.2 -- video:probe -- --dry-run --allow-unselected-real-frames
```

`--allow-unselected-real-frames` is intentionally limited to the probe script. It does not mark keyframes as selected in `storage/local/demo-db.json`, and it does not change what `POST /api/dreams/:dreamId/videos` uses in the web demo.

To submit one real probe, set video-specific credentials locally and enable both safety switches:

```powershell
VIDEO_PROVIDER="veo"
VIDEO_BASE_URL="https://api.openai-proxy.org/google/v1/models/{model}"
VIDEO_API_KEY="your-video-provider-key"
VIDEO_MODEL="veo-3.1-fast-generate-001"
RUN_REAL_VIDEO_PROBE=1
ENABLE_REAL_VIDEO_GENERATION=true
npm exec --yes pnpm@10.33.2 -- video:probe
```

For `api.openai-proxy.org`, the Google/Veo route must include `/google/v1/models/{model}`. A shorter base such as `/google` will build the wrong submit path and return 404. During local testing, this provider also required available balance above 60 RMB before accepting a Veo request pre-freeze.

The current probe supports two result shapes: a returned `videoUrl`, or inline `bytesBase64Encoded` with `mimeType=video/mp4`. Inline video bytes are saved under `storage/local/video-probes/*.mp4`, while JSON probe logs keep the bytes redacted.

If a previous submit succeeded but parsing failed, reuse the existing operation without submitting another paid generation:

```powershell
$env:RUN_REAL_VIDEO_PROBE="1"
$env:ENABLE_REAL_VIDEO_GENERATION="true"
npm exec --yes pnpm@10.33.2 -- video:probe -- --poll-operation "projects/.../operations/..."
```

Probe outputs are written to `storage/local/video-probes/*.json` and redact secrets and inline image bytes. The probe remains useful for debugging provider issues without changing the main web demo.

## Real Keyframe Images

Keyframe generation can call an OpenAI-compatible image generation endpoint. By default it stays in safe mock mode:

```powershell
IMAGE_PROVIDER="mock"
IMAGE_BASE_URL=""
IMAGE_API_KEY=""
IMAGE_MODEL=""
IMAGE_SIZE="auto"
IMAGE_QUALITY="low"
```

To try real keyframe images, set these in local `.env`:

```powershell
IMAGE_PROVIDER="openai"
IMAGE_BASE_URL="https://api.openai-proxy.org/v1"
IMAGE_API_KEY="your-image-api-key"
IMAGE_MODEL="your-image-model"
IMAGE_SIZE="auto"
IMAGE_QUALITY="low"
```

The API calls `/images/generations` and falls back to mock SVG keyframes if the image request fails. Image generation reads `IMAGE_BASE_URL` / `IMAGE_API_KEY` first; if they are empty, it falls back to `OPENAI_BASE_URL` / `OPENAI_API_KEY`. The default image size is `auto` and the default demo quality is `low` when configured locally, which avoids the `512x512` minimum-size error on `gpt-image-2` and keeps generation faster. The smoke test still forces mock images by default; to deliberately test image fallback/real image behavior, set `SMOKE_USE_REAL_IMAGE=1`.

If a provider fails, the detail page and keyframe page now show a more specific `AI status` fallback reason, including a safe host/model label and timeout or HTTP status where possible. This makes it easier to tell the difference between network failure, model mismatch, and normal mock fallback.

Recent Gemini note: `https://right.codes/gemini/v1` is reachable and can serve some Gemini chat models, but `gemini-3.1-flash-image-preview` currently returns `端点/gemini未开启模型gemini-3.1-flash-image-preview` for image generation. Keep images in mock mode until a working image-capable model is confirmed.

Recent `gpt-image-2` note: `512x512` is rejected by the provider, while `size=auto` with `quality=low` returned a real image response in about 32 seconds during local testing.

## Real Text Generation

The file demo can call either an Anthropic-compatible Messages API or an OpenAI-compatible chat-completions API for real dream text generation. Put these values in your local `.env`; never commit real keys:

```powershell
TEXT_PROVIDER="anthropic"
ANTHROPIC_BASE_URL="https://your-anthropic-compatible-host"
ANTHROPIC_AUTH_TOKEN="your-auth-token"
TEXT_BASE_URL="https://your-openai-compatible-host/v1"
TEXT_API_KEY="your-openai-compatible-api-key"
TEXT_MODEL="your-text-model"
```

If any value is missing, or if the LLM call fails or returns invalid JSON, the API automatically falls back to the local mock text generator so the demo still works.

To switch providers, set `TEXT_PROVIDER="openai"` and fill `TEXT_BASE_URL` / `TEXT_API_KEY`, or keep `TEXT_PROVIDER="anthropic"` for the current Anthropic route.

Run the file demo smoke test:

```powershell
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

The smoke test verifies local persistence, mock text generation, start/middle/end storyboard fields, single-frame regeneration with retained versions, keyframe confirmation, locked video generation before confirmation, mock video generation after confirmation, bad Veo provider fallback, video AI status, and persistence after an API restart. To avoid accidental API cost, it forces mock text, image, and video generation by default.

To deliberately exercise the real LLM path in the smoke test, set:

```powershell
$env:SMOKE_USE_REAL_LLM="1"
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

When `SMOKE_USE_REAL_LLM=1` is set, the smoke script reads the local `.env` automatically and expects `AI status -> Text LLM` to report `real`. If the provider fails, the app can still fall back to mock generation, but this real-path smoke test will fail so the LLM issue is visible.

The fallback reason is now more specific than plain `fetch failed`, so if the provider is down or the model name is wrong, the UI can show that directly.

After Supabase connection strings are configured, run the full basic demo smoke test:

```powershell
npm exec --yes pnpm@10.33.2 -- demo:smoke
```

## Documentation

Start with:

- `docs/项目工作记录.md`
- `docs/MVP开发推进计划.md`
- `docs/MVP仓库结构与接口设计.md`
