# Nan Ke R4 Dream Game

> Dream input -> structured DreamBrief -> queued R4 generation -> playable Canvas game.

Nan Ke R4 is a local-first AI dream-game prototype. A user records a dream as text or a drawing; the application turns that input into a structured DreamBrief, queues a generation task, produces an R4 game bundle, and plays the result in a browser canvas.

## What It Demonstrates

- A complete user flow: account login, dream capture, generation status, dream library, and browser play page.
- A layered AI generation flow: DreamBrief normalization, R4 game bundle generation, and optional dream-insight text.
- An asynchronous product architecture: Cloudflare Pages UI and API, Supabase data/auth, and a local runner for long-running generation.
- A pixel-style game runtime: Canvas rendering, player input, collision, timelines, camera following, scene switching, and dream-specific visual extensions.

## Product Flow

```mermaid
flowchart LR
  A[Text or drawing input] --> B[DreamBrief LLM]
  B --> C[Supabase dreams: queued]
  C --> D[Local R4 Runner]
  D --> E[R4 generator]
  E --> F[spec_json + extension_source]
  F --> G[Supabase dreams: ready]
  G --> H[Canvas play page]
  H --> I[Optional insight layer]
```

## Architecture

```text
apps/r4-web
  Cloudflare Pages static UI and Pages Functions
  login, dream capture, dream library, health check, Canvas play page

Supabase
  Auth, profiles, dreams, dream_jobs, dream_scores
  Row Level Security for per-user reads

apps/r4-runner + local runner scripts
  Poll queued dreams, run generation, write results and errors back

experiments/pixel-dream-runtime-r4
  R4 generator, schema validation, physics, camera, timelines, Canvas renderer
```

## Core Concepts

### DreamBrief

The first model call turns raw user input into JSON for later stages. The output includes a display title, normalized dream text, tags, interpretation text, visual anchors, interaction seeds, and generation constraints. The prompt deliberately keeps game implementation terms out of the user-facing dream narrative.

### R4 Game Bundle

The R4 generator consumes `normalizedDream` and writes a generated bundle. The important outputs are:

- `spec.json`: scenes, entities, transforms, bodies, triggers, timelines, flags, and player configuration.
- `extension.js`: dream-specific Canvas drawing and visual motion.
- validation artifacts: Dream Script validation, R4 spec validation, extension validation, and JavaScript syntax check.

The browser runtime remains fixed. Each dream changes data and visual extension code rather than changing the game engine.

### Local Runner

Cloudflare Pages Functions handle short API work; they do not execute the long R4 generation job. The local runner finds dreams with `status=queued`, generates the bundle, writes `spec_json` and `extension_source`, then optionally produces insight text. It records task status, progress, model metadata, output metadata, and error messages in `dream_jobs`.

## Repository Layout

```text
apps/r4-web                         Web UI, Pages Functions, runner dashboard
apps/r4-runner                      Insight generation and queue-runner support
experiments/pixel-dream-runtime-r4  R4 generator, runtime, renderer, schema, samples
supabase/migrations                 Supabase schema and RLS migrations
docs                                Architecture, deployment, and product notes
```

`_legacy-monorepo` is retained for historical reference and is not the current deployment authority.

## Prerequisites

- Node.js 20 or newer
- npm (the workspace pins `pnpm@10.33.2` through `npm exec`)
- A Supabase project with Email/Password Auth enabled
- An LLM-compatible endpoint for DreamBrief, R4 generation, and insights

## Local Setup

Install workspace dependencies:

```powershell
cd nan-ke-latest
npm exec --yes pnpm@10.33.2 -- install
```

Create `apps/r4-web/.dev.vars` from `apps/r4-web/.env.example` and set local values:

```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
API_BASE_URL=
R4_LLM_BASE_URL=...
R4_LLM_API_KEY=...
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
R4_LLM_MAX_TOKENS=3200
R4_LLM_TIMEOUT_MS=180000
R4_RUNNER_MODE=external
```

`SUPABASE_URL` must be the project root URL. Do not append `/rest/v1`.

## Supabase Setup

Run the migrations in this order from the Supabase SQL Editor:

1. `supabase/migrations/20260617000000_r4_cloudflare_supabase_auth.sql`
2. `supabase/migrations/20260617001000_r4_dream_brief_input.sql`

The migrations create `profiles`, `dreams`, `dream_jobs`, and `dream_scores`, plus indexes and Row Level Security policies. For local internal testing, enable Email/Password Auth and disable email confirmation because the prototype maps a username to `username@accounts.nanke.local`.

## Run Locally

Start the web application:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web dev
```

Open `http://127.0.0.1:8788/login.html`.

Start the runner dashboard in another terminal:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web runner:local:ui
```

Open `http://127.0.0.1:8899/` to inspect Supabase connectivity, queue state, runner state, generator metadata, and recent logs.

## User Journey

1. Register or sign in with a username and password.
2. Submit a text dream or draw a dream image with an optional note.
3. The API validates the input and generates a DreamBrief.
4. A `dreams` record is saved with `status=queued`.
5. The local runner generates the R4 bundle and updates the dream to `ready` or `failed`.
6. Open the play page to run the result in the browser canvas.

## Pixel Runtime

The pixel game is rendered by a custom Canvas runtime, not by a video or a third-party scene engine.

- `CanvasBackend` disables image smoothing and draws the world through a stable render graph.
- The runtime owns the game loop, keyboard/touch input, physics, collision, camera, scene switching, triggers, and timelines.
- The player is drawn from pixel-oriented skin and form renderers.
- `spec_json` supplies world structure; `extension_source` supplies dream-specific drawing.

This keeps generated content within a fixed gameplay contract while allowing each dream to have distinct scenes and visual behavior.

## Model Integration

The project supports OpenAI-compatible `responses` and `chat/completions` transports.

| Stage | Input | Result | Default constraints |
| --- | --- | --- | --- |
| DreamBrief | Text or drawing input | Structured DreamBrief JSON | `gpt-5.5`, 3200 output tokens, 180s timeout |
| R4 bundle | Normalized dream | Game spec and extension | Up to 22000 output tokens, 600s timeout, one critical repair pass |
| Insights | DreamBrief plus game summary | 2-5 floating interpretation texts | 1800 output tokens, 180s timeout |

Model responses are parsed as JSON and validated before they can become playable data. The runner persists prompt hashes and execution metadata for diagnosis.

## Verification

Run the web build and static checks:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build
```

Run all workspace builds:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-runner build
```

When generator, prompt, runtime, renderer, or player-form behavior changes, also run the golden check:

```powershell
node experiments/pixel-dream-runtime-r4/tests/r4-bundle-golden.mjs --compare .tmp/r4-bundle-golden/baseline.json
```

## Security Notes

- Never commit `.dev.vars`, `.env`, `.env.local`, Supabase secret keys, or LLM API keys.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be exposed in browser code.
- Browser clients use the publishable key and RLS-protected reads.
- Generated game output is validated before it is persisted and loaded by the player.

## Current Boundaries

- This repository is a prototype and requires Supabase plus an LLM provider for the full generation flow.
- Heavy generation runs through a local or external runner, not inside Cloudflare Pages Functions.
- The current local checkout is pinned to commit `0f0e33b11bf1d48e3d5c3ee9fb26932fe743f8f0`.
