# Nan Ke R4 Cloudflare + Supabase

This is the current deployable R4 dream-game workspace.

Current stable path:

```text
Cloudflare Pages user UI
-> Supabase Auth / dreams / dream_jobs
-> local external runner
-> R4 game bundle generation
-> dream insights silver text
-> Supabase writeback
-> Cloudflare play page
```

## Active Roots

```text
apps/r4-web                         Cloudflare Pages UI, Functions, local runner dashboard
apps/r4-runner                      Cloudflare Queue runner spike / fallback tooling
experiments/pixel-dream-runtime-r4  R4 generator, schema, runtime, renderer, player skin/form system
supabase                            Supabase migrations
docs                                Current deployment, source baseline, operation docs
```

Legacy pre-deployment app shell is kept under:

```text
_legacy-monorepo
```

Do not use `_legacy-monorepo` as current deployment authority.

## Daily Startup

Start local runner dashboard:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web runner:local:ui
```

Dashboard:

```text
http://127.0.0.1:8899/
```

Preview user entry:

```text
https://preview-r4-cloudflare-supaba.nanke-r4-web.pages.dev
```

## Verification

Run the main checks before saving deployment-sensitive changes:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-runner build
node experiments\pixel-dream-runtime-r4\tests\r4-bundle-golden.mjs --compare .tmp\r4-bundle-golden\baseline.json
```

Use the golden check whenever R4 generation, prompts, repair, validation, runtime, renderer, or player form/skin code may have changed.

## Core Docs

```text
docs/R4_当前运行文档地图_20260620.md
docs/R4_稳定来源基线_20260619.md
docs/R4_GitHub_Cloudflare_Supabase同步发布流程.md
docs/R4_线上部署_UI工作日志.md
```

## Boundaries

Do not casually change:

```text
R4 prompt / repair prompt
R4 validation
R4 runtime / physics / renderer
player form movement contract
Supabase schema
generated samples / briefs / golden baseline
```

When these must change, document the reason, run golden compare, run both builds, and do a real dream regression.
