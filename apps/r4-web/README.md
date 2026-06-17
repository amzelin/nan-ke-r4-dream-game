# R4 Web

R4 Web is the first Cloudflare Pages / Pages Functions front end for the logged-in R4 dream product.

This package is intentionally light: static HTML/CSS/JS plus Pages Functions. It does not modify R4 runtime, V2/V3, player-form systems, prompts, or the generation scripts.

## Current Scope

- Username + password login wiring through Supabase Auth email/password. The UI never asks for a real email; usernames are mapped internally to `username@accounts.nanke.local`.
- `GET /api/me`
- `GET /api/dreams`
- `GET /api/dreams/:dreamId`
- `POST /api/dreams` for the first DreamBrief text input path.
- `GET /api/health`
- Text input page that creates a GPT-5.5 DreamBrief and saves it to Supabase.
- Dream detail/player page that displays DreamBrief content and runs the R4 canvas when `spec_json` / `extension_source` are ready.

Cloudflare Pages Functions still do not run real R4 generation. Generation remains an explicit backend/local worker bridge so the old generator stays isolated from the user-facing front end.

## Public Environment

Only public browser-safe values are documented here:

```text
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
API_BASE_URL=
```

`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are exposed to the browser through `GET /api/config`. They are used for Supabase Auth and RLS-protected reads. `API_BASE_URL` is optional; when omitted the app calls same-origin `/api`.

Backend secrets must be configured only as Cloudflare secrets or ignored local `.dev.vars` entries. `POST /api/dreams` needs a server-only Supabase service role secret so the backend can write owned rows while the browser remains read-only for `dreams`. The secret is never returned by `GET /api/config` and must not be added to browser code.

DreamBrief generation also uses a server-only GPT-5.5 route:

```text
R4_LLM_BASE_URL=https://right.codes/codex/v1
R4_LLM_API_KEY=
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
R4_LLM_MAX_TOKENS=3200
R4_LLM_TIMEOUT_MS=180000
```

If `R4_LLM_BASE_URL` or `R4_LLM_API_KEY` is missing, `POST /api/dreams` fails clearly instead of silently falling back to mock output.

## Local Run

From this package:

```powershell
pnpm dev
```

For local Pages Functions, provide public Supabase values through Wrangler-compatible local variables. Do not commit real values. See:

```text
../../docs/R4_Cloudflare_Supabase联调部署步骤.md
```

You can check public environment wiring at:

```text
/health.html
```

Supabase Auth must enable Email password login for the current prototype. Email confirmation should be disabled for internal testing because the app maps product usernames to internal addresses like `username@accounts.nanke.local` and does not collect real user email.

## Verification

```powershell
pnpm --filter @dream/r4-web build
```

The build script first mirrors the browser runtime into `public/vendor/r4-runtime`, then runs static boundary checks for required files, routes, and accidental secret-like strings.

To refresh the static runtime mirror directly:

```powershell
pnpm --filter @dream/r4-web sync:r4-runtime
```

`public/vendor/r4-runtime` is generated from `experiments/pixel-dream-runtime-r4`. Do not edit the mirrored files directly.

## Online R4 Flow

The web app does not run the R4 generator inside Cloudflare Pages Functions. To preserve the existing R4 generation path, use the online flow script as the main operator entry:

```powershell
pnpm --filter @dream/r4-web flow:online -- --once
```

The default mode is a dry-run: it finds the oldest queued dream, previews the underlying R4 generation command, and does not generate files or write bundle fields.

To execute the next queued dream:

```powershell
pnpm --filter @dream/r4-web flow:online -- --once --execute
```

To process a specific dream:

```powershell
pnpm --filter @dream/r4-web flow:online -- --dream-id <dream-id> --execute
```

To process several queued dreams sequentially:

```powershell
pnpm --filter @dream/r4-web flow:online -- --limit 3 --execute
```

Execution calls the existing `experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs` unchanged through `run-r4-generation-from-dream.mjs`, then writes `spec_json` and `extension_source` back to the same dream. It refuses to overwrite a dream that already has R4 bundle fields.

`run-r4-generation-from-dream.mjs` remains the lower-level bridge for exact diagnostics. Product/operator use should prefer `run-r4-online-flow.mjs` so queue selection, slug naming, and output shape stay consistent.
