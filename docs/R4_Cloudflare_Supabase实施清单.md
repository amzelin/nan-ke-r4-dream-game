# R4 Cloudflare + Supabase 实施清单

本清单基于 `docs/R4_Cloudflare_Supabase账号部署计划.md` 和 2026-06-17 主窗口产品方向修正。第一版目标是：账号名 + 密码登录、用户提交梦境、生成结果保存到“我的梦境”、梦境默认私密且只本人可见。产品层不要求用户提供真实邮箱；Supabase Auth 内部使用 `username@accounts.nanke.local` 映射。

## 0. 接手审查

状态：已完成初步审查。

- 确认最新 `main` 已 fetch 并快进本地 `main` 引用。
- 计划文档已从 `main` 引用读取。
- 当前协作分支存在大量未提交改动，暂不合并 `main`。
- R4 本地入口为 `experiments/pixel-dream-runtime-r4/dream-entry.html` / `dream-entry.js`。
- 本地用户生成服务为 `experiments/pixel-dream-runtime-r4/scripts/serve-dream-entry.mjs`。
- 本地生成编排为 `experiments/pixel-dream-runtime-r4/scripts/run-r4-flow.mjs`。
- R4 播放现依赖 `generated/active-drafts.json`、`generated/[slug]/spec.js`、`generated/[slug]/extension.js`、`generated/[slug]/dream-insights.json`。

## 1. Supabase migration 草案

状态：已新增 SQL 草案，等待主窗口验收。

目标：先建立数据边界，不接真实生成链路。

建议产出：

- `profiles`：已纳入 `supabase/migrations/20260617000000_r4_cloudflare_supabase_auth.sql`
- `dreams`：已纳入，包含 `user_id`、`visibility`、`spec_json`、`extension_source`、`insights_json`
- `dream_jobs`：已纳入，包含 brief/game/insights stage 与进度字段
- `dream_scores`：已纳入，保留六项评分字段
- RLS enable 语句：已纳入
- `dreams` owner-only select policy：已纳入；insert/update 收口到 Cloudflare Worker / Pages Functions 后端 `service_role`
- `dream_jobs` owner-only select policy：已纳入；写入收口到后端 `service_role`
- `dream_scores` owner-only select/insert policy：已纳入；不开放 update/delete
- 可重复执行的本地说明文档：待真实 Supabase 项目创建前补充

验收点：

- `dreams.user_id` 必须 references `auth.users(id)`。
- 不用 email 当外键。
- `visibility` 默认 `private`。
- 前端 publishable key 在 RLS 下只能读取自己的 `dreams` / `dream_jobs`，并只能给自己的梦境新增评分。
- `profiles.email` 只是展示字段，不作为权限依据；权限永远以 `auth.uid()` 为准。
- `service_role` 只在后端使用。

暂不做：

- 不创建游客梦境。
- 不做公开分享。
- 不迁移旧 Prisma `dream_records` 大表。

## 2. Cloudflare Pages 前台骨架

状态：已新增 `apps/r4-web` 静态前台 + Pages Functions 骨架，等待主窗口验收。

目标：创建 R4 专用用户前台，不污染旧 `apps/mobile` 和 R4 runtime。

建议方向：

- 新增独立前台包：已使用 `apps/r4-web`。
- 使用 Cloudflare Pages 可部署的轻量前端结构：已使用静态 HTML/CSS/JS + Pages Functions，不引入 React/Vite。
- 前台页面先包括：
  - 登录页：已新增 `public/login.html`
  - 梦境输入页：已新增 `public/new.html`，仍为占位
  - 我的梦境列表：已新增 `public/dreams.html`
  - 梦境播放页占位：已新增 `public/play.html`

验收点：

- 未登录不能进入生成页和我的梦境：已通过前端 session guard + API 401 设计。
- 登录态由 Supabase Auth 客户端维护：已改为账号名 + 密码登录/注册，内部映射到 Supabase email/password。
- 前端只出现 `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` / `API_BASE_URL` 公开配置。
- 不出现 RightCode key、LLM key、Supabase service role key：静态检查覆盖浏览器文件。

暂不做：

- 不做复杂个人主页。
- 不做梦境广场。
- 不做社交功能。

## 3. Pages Functions / Worker API 最小闭环

状态：已新增 GET API 草案，等待真实 Supabase 环境联调。

目标：先完成账号授权与列表读取，不接完整 LLM。

建议 API：

- `GET /api/me`：已新增，真实校验 Supabase JWT。
- `GET /api/dreams`：已新增，真实 Supabase REST 查询，带 `user_id` 过滤。
- `GET /api/dreams/:dreamId`：已新增，真实 Supabase REST 查询，预留 `spec_json` / `extension_source` / `insights_json`。

验收点：

- API 校验 Supabase JWT：通过 `/auth/v1/user` 校验 bearer token。
- 未登录返回 401：缺 bearer token 或 token 失效时返回 401。
- 用户 A 不能读取用户 B 的梦境：REST 查询带 `user_id = auth user id`，并依赖 Supabase RLS。
- API 查询以 Supabase `user_id` 为准：已在 list/detail 查询中显式过滤。

暂不做：

- 不在浏览器直接读 service role。
- 不在 R4 runtime 内处理账号。
- 不实现 `POST /api/dreams` 真实生成。

### 联调准备

- 已新增 `GET /api/health`，只检查公开环境变量是否配置完整。
- 已新增 `public/health.html`，用于浏览器查看公开 env wiring。
- 已新增 `docs/R4_Cloudflare_Supabase联调部署步骤.md`，记录 Supabase project、migration、账号名密码 Auth、Cloudflare Pages env、本地 Wrangler 启动和验收顺序。
- 已将 `.dev.vars` 加入 `.gitignore`，避免本地公开 env 文件误提交。

## 4. 我的梦境数据库闭环

目标：先支持数据库里的梦境列表和详情。

建议步骤：

- 手动插入或后端创建少量 ready/failed/queued 测试数据。
- 前台列表显示标题、状态、创建时间。
- 详情接口返回 `spec_json`、`extension_source`、`insights_json` 时仍需鉴权。

验收点：

- 列表只显示当前用户数据。
- `failed` 状态有错误展示空间。
- `deleted` 或未来软删除状态不破坏列表。

## 5. R4 生成物入库适配

目标：把本地文件产物映射为数据库字段。

当前本地产物：

- `spec.json` / `spec.js`
- `extension.js`
- `dream-insights.json`
- `dream.txt`
- `briefs/[slug]/normalized-dream.txt`
- `generated/[slug]/bundle.json`

第一版建议映射：

- `spec_json` 读取 `spec.json`，或从 `spec.js` 的导出结果转成 JSON。
- `extension_source` 读取 `extension.js` 原文。
- `insights_json` 读取 `dream-insights.json`。
- `raw_dream` 保存用户原文。
- `normalized_dream` 保存 brief 的 `normalized-dream.txt`。

验收点：

- 入库字段足够播放 R4。
- 不把文件系统路径当线上持久 ID。
- 不要求一开始接 R2/Supabase Storage。

暂不做：

- 不迁移截图、录屏、音频等对象存储。
- 不改变 R4 生成质量 prompt。

## 6. R4 在线播放安全方案

目标：播放已授权的 dream bundle，同时隔离 LLM 生成代码风险。

建议方向：

- 主应用鉴权并请求 `/api/dreams/:dreamId`。
- 主应用把 `dream bundle` 传给 sandbox iframe。
- iframe 内运行 R4 player。
- iframe 不持有 Supabase session，不直接访问 service role，不直接访问 LLM key。

验收点：

- 用户只能播放自己的梦境。
- `extension_source` 不能接触主应用登录态。
- R4 runtime 仍只负责播放 bundle。

暂不做：

- 不让 R4 runtime 直接访问数据库。
- 不把账号系统塞进 runtime。

## 7. 完整生成链路接入

目标：登录后提交梦境，后端生成并入库。

建议流程：

- `POST /api/dreams` 校验 JWT。
- 创建 `dreams.status = queued`。
- 创建 `dream_jobs`。
- 调用梦境整理。
- 调用 R4 bundle 生成。
- 调用梦境解析。
- 写入 `spec_json`、`extension_source`、`insights_json`。
- 更新 `dreams.status = ready`。

风险待确认：

- R4 生成可能长于 Cloudflare 普通请求舒适时间。
- 如果 Pages Functions/Worker 执行时间不足，需要拆成队列或外部 worker。
- 当前本地 `run-r4-flow.mjs` 依赖 Node spawn 和文件系统，不适合原样搬到 Cloudflare runtime。

验收点：

- 前端能看到 brief/game/insights 三段进度。
- 失败写入 `dreams.status = failed` 和 `error_message`。
- 所有 provider key 只在后端 secrets。

## 8. 本轮边界提醒

- 不修改 V2/V3。
- 不修改角色形态系统内部逻辑。
- 不修改 R4 生成 prompt，除非主窗口确认。
- 不把 RightCode / LLM key 放进前端。
- 不把 Supabase service role key 放进前端。
- 不做游客试玩、公开分享、梦境广场、评论、点赞、付费。

## 9. 当前并入基线

当前基线提交：

```text
2786bc8 feat: wire r4 web dream brief online flow
```

已完成：

- `POST /api/dreams` 支持文本输入 -> 真实 GPT-5.5 DreamBrief -> `dreams` 入库。
- 默认处理模式为 `expanded`。
- 写入字段包括 `raw_dream`、`normalized_dream`、`input_type`、`input_json`、`brief_json`。
- 新建 dream 的 `status` 为 `queued`。
- `run-r4-online-flow.mjs` 可扫描 `queued` dream，复用旧 R4 生成器，写回 `spec_json` / `extension_source`，并创建 `dream_jobs` 的 `game` 记录。
- `play.html` 可读取当前用户自己的 `spec_json` / `extension_source` 并启动 R4 canvas。

仍未完成：

- 绘画输入尚未并入当前主链路。
- 漂浮文字 / `insights_json` 生成尚未接入线上主链路。
- Cloudflare Pages Functions 不直接运行 R4 生成器；第一版执行器是命令行 worker。
- 还没有 Cloudflare Queue / 定时 worker / 常驻 worker。

真实联调前置：

- 当前 Supabase 项目需要执行 `20260617000000_r4_cloudflare_supabase_auth.sql` 和 `20260617001000_r4_dream_brief_input.sql`。
- Cloudflare / Wrangler 后端环境需要 server-only `SUPABASE_SERVICE_ROLE_KEY`、`R4_LLM_BASE_URL`、`R4_LLM_API_KEY`、`R4_LLM_MODEL`、`R4_LLM_API_MODE`。
- 浏览器仍只使用 publishable key 进行 Auth 和 owner-only read。
