# R4 Web

R4 Web is the first Cloudflare Pages / Pages Functions front end for the logged-in R4 dream product.

This package is intentionally light: static HTML/CSS/JS plus Pages Functions. It does not modify R4 runtime, V2/V3, player-form systems, prompts, or the generation scripts.

## Current Scope

- Username + password login wiring through Supabase Auth email/password. The UI never asks for a real email; usernames are mapped internally to `username@accounts.nanke.local`.
- `GET /api/me`
- `GET /api/dreams`
- `GET /api/dreams/:dreamId`
- `GET /api/health`
- Placeholder pages for dream input and R4 playback.

No real R4 generation is implemented in this package yet.

## Public Environment

Only public browser-safe values are documented here:

```text
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
API_BASE_URL=
```

`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are exposed to the browser through `GET /api/config`. They are used for Supabase Auth and RLS-protected reads. `API_BASE_URL` is optional; when omitted the app calls same-origin `/api`.

Backend secrets for future generation writes must be configured only as Cloudflare secrets. They are not used by this package in the current round and must not be added to browser code.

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

The build script is a static boundary check for required files, routes, and accidental secret-like strings.
