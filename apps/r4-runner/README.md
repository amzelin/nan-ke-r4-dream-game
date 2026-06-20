# R4 Runner

Cloudflare Worker queue consumer for the R4 online generation spike.

This package is intentionally narrow:

- consumes queue messages shaped as `{ "dreamId": "..." }`
- imports the shared R4 engine from `experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs`
- reads and writes Supabase with server-only service role credentials
- calls the configured R4 LLM route for real R4 bundle generation
- writes `dreams.status` to `ready` or `failed`
- after a game bundle is ready, tries the optional `insights` stage and writes `dreams.insights_json`

It does not replace the local/external runner yet. The existing `apps/r4-web/scripts/run-r4-online-flow.mjs` remains the fallback path.

## Cloudflare Queue

Preview queue name:

```text
nanke-r4-dreams-preview
```

Worker consumer:

```text
nanke-r4-runner-preview
```

Pages producer binding:

```text
R4_DREAM_QUEUE -> nanke-r4-dreams-preview
```

If the Pages binding is missing, `POST /api/dreams` still creates the dream and leaves it in `queued` for the external runner.

## Server Environment

Configure as Worker secrets or dashboard variables. Do not commit real values.

```text
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
R4_LLM_BASE_URL=https://right.codes/codex/v1
R4_LLM_API_KEY=
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
R4_LLM_MAX_TOKENS=22000
R4_LLM_TIMEOUT_MS=420000
R4_INSIGHTS_MODEL=gpt-5.5
R4_INSIGHTS_MAX_TOKENS=1800
R4_INSIGHTS_TIMEOUT_MS=180000
APP_COMMIT=
```

`wrangler.jsonc` keeps `APP_COMMIT=local-dev` as a local placeholder. For preview deployment, pass the actual Git commit explicitly so `/health` and `dream_jobs.output_json` stay traceable:

```powershell
npm exec --yes wrangler@latest -- deploy --var APP_COMMIT:<commit-hash> --var APP_BRANCH:codex/r4-cloudflare-supabase
```

`R4_LLM_TIMEOUT_MS` is shorter than the Cloudflare Queue consumer wall-time limit so the runner can catch a timeout and write `failed` before the platform terminates the invocation. The Worker also wraps the engine call with a runner watchdog.

## Queue Concurrency And Stale Recovery

The preview consumer uses both `max_batch_size: 1` and `max_concurrency: 1`. Batch size only limits how many messages one invocation receives; max concurrency prevents Cloudflare Queues from scaling multiple long R4 generations at once.

If a Worker is terminated after locking a dream to `game_running`, a retry can see the non-queued dream and leave it stuck. The runner now treats stale `game_running` dreams without `spec_json` / `extension_source` as recoverable failures instead of rerunning them automatically.

Manual dry-run scanner:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-runner recover:stale
```

Execute only after review:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-runner recover:stale -- --execute
```

The default stale threshold is 12 minutes. Override with `--stale-minutes N`.

## Parity Gap

The local Node adapter still runs `node --check extension.js`.

Cloudflare Worker cannot run that Node syntax check directly, so the runner performs a Worker-safe Acorn module parse before writing `ready`:

```text
syntaxCheck: { ok: true, engine: "acorn-module-parse-v1" }
```

Do not remove the local syntax check. The Worker-safe parser is the preview runner parity layer; the external runner remains the fallback path.

## Dream Insights

The runner treats silver floating text as an optional stage after game generation succeeds:

```text
ready game bundle -> insights job -> dreams.insights_json
```

If insights generation fails, the `insights` job is marked failed but the dream remains `ready`. The player page initializes `insights_json` when it exists; older dreams without insights continue to play normally.
