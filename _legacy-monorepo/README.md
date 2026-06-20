# Legacy Monorepo Archive

This folder keeps the older pre-R4-deployment app shell inside the repository for traceability.

It is not part of the current Cloudflare + Supabase + local R4 runner deployment path.

Moved here during the workspace cleanup:

- `apps/api`
- `apps/mobile`
- `apps/worker`
- `packages`
- `prisma`
- `storage`
- `scripts`
- old Prisma/Docker/demo root files
- old TypeScript monorepo root config
- old hoisted pnpm node-linker config

Current active workspace roots are:

- `apps/r4-web`
- `apps/r4-runner`
- `experiments/pixel-dream-runtime-r4`
- `supabase`
- `docs`

Do not use files in this folder as current deployment instructions. Current instructions live in:

- `docs/R4_当前运行文档地图_20260620.md`
- `docs/R4_稳定来源基线_20260619.md`
- `docs/R4_GitHub_Cloudflare_Supabase同步发布流程.md`
