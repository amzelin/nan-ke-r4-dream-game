# R4 Runner

Cloudflare Worker queue consumer for the R4 online generation spike.

This package is intentionally narrow:

- consumes queue messages shaped as `{ "dreamId": "..." }`
- imports the shared R4 engine from `experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs`
- reads and writes Supabase with server-only service role credentials
- calls the configured R4 LLM route for real R4 bundle generation
- writes `dreams.status` to `ready` or `failed`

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
R4_LLM_TIMEOUT_MS=600000
APP_COMMIT=
```

## Parity Gap

The local Node adapter still runs `node --check extension.js`.

Cloudflare Worker cannot run that Node syntax check directly, so the runner performs a Worker-safe Acorn module parse before writing `ready`:

```text
syntaxCheck: { ok: true, engine: "acorn-module-parse-v1" }
```

Do not remove the local syntax check. The Worker-safe parser is the preview runner parity layer; the external runner remains the fallback path.
