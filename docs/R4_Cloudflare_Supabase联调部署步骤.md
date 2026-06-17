# R4 Cloudflare + Supabase 联调部署步骤

更新日期：2026-06-17

本文件只覆盖登录 UI + 只读 API 联调准备，不接 R4 生成链路。

## 1. 当前联调目标

本阶段只证明：

- 页面能打开。
- 账号名 + 密码登录/注册能成功。
- 登录后能访问 `GET /api/me`。
- 登录后能访问空的 `GET /api/dreams` 列表。
- 未登录访问 `dreams.html`、`new.html`、`play.html` 会回到 `login.html`。

本阶段不做：

- 不实现 `POST /api/dreams`。
- 不接 RightCode / LLM。
- 不使用 Supabase service role。
- 不运行 R4 runtime。
- 不做游客试玩和公开分享。

## 2. Supabase 项目准备

1. 在 Supabase 控制台创建新项目。
2. 进入 SQL Editor。
3. 复制并执行：

```text
supabase/migrations/20260617000000_r4_cloudflare_supabase_auth.sql
```

4. 执行后确认存在四张表：

```text
profiles
dreams
dream_jobs
dream_scores
```

5. 确认四张表均启用 RLS。

注意：

- `dreams` 对浏览器端只开放 owner select。
- `dream_jobs` 对浏览器端只开放 owner select。
- `dream_scores` 暂时允许 owner select/insert，不开放 update/delete。
- `profiles.email` 只是展示字段，权限依据永远是 `auth.uid()`。

## 3. Supabase Auth 账号名 + 密码登录

在 Supabase 控制台检查 Auth 配置：

1. 打开 Authentication。
2. 打开 Sign In / Providers。
3. 确认 Email provider 已启用，并开启 Email password 登录。
4. 当前内测阶段关闭强制邮箱确认，避免内部伪邮箱需要收信确认。
5. 不再把 Email OTP / Magic Link 作为主登录路径，也不需要自定义 SMTP。
6. 配置 Site URL：

本地联调：

```text
http://localhost:8788
```

Cloudflare Pages 预览或生产地址：

```text
https://<your-pages-domain>
```

7. 把本地和线上回跳地址加入 Redirect URLs，例如：

```text
http://localhost:8788/**
https://<your-pages-domain>/**
```

产品层账号规则：

```text
username: 3-24 位，只允许小写字母、数字、下划线
示例：nanke_001
内部 Supabase Auth email：<username>@accounts.nanke.local
```

内部伪邮箱只是 Supabase Auth email/password 的实现细节，不向用户展示，也不作为数据库权限依据；权限仍然以 Supabase Auth `user_id` / `auth.uid()` 为准。

## 4. Cloudflare Pages 配置

创建 Cloudflare Pages 项目时，建议：

```text
Root directory: apps/r4-web
Build command: npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build
Build output directory: public
Functions directory: functions
```

Pages 公开环境变量：

```text
SUPABASE_URL=<your Supabase project URL>
SUPABASE_PUBLISHABLE_KEY=<your Supabase publishable key>
API_BASE_URL=
```

`API_BASE_URL` 可留空，表示前端请求同源 `/api`。

Pages / Functions 后端 secret：

```text
SUPABASE_SERVICE_ROLE_KEY
R4_LLM_BASE_URL=https://right.codes/codex/v1
R4_LLM_API_KEY
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
```

这些只能作为 Cloudflare encrypted variables / secrets 或本地 `.dev.vars` 使用，不能进入浏览器代码，不能由 `/api/config` 返回。

## 5. 本地 Wrangler 联调

本地不要提交真实 key。可以在临时 shell 里设置公开变量：

```powershell
cd "E:\ai programs\Nan Ke-r4-cloudflare-supabase\apps\r4-web"
$env:SUPABASE_URL="https://<project-ref>.supabase.co"
$env:SUPABASE_PUBLISHABLE_KEY="<publishable-key>"
$env:API_BASE_URL=""
npm exec --yes wrangler@latest -- pages dev public --compatibility-date=2026-06-17 --binding SUPABASE_URL=$env:SUPABASE_URL --binding SUPABASE_PUBLISHABLE_KEY=$env:SUPABASE_PUBLISHABLE_KEY --binding API_BASE_URL=$env:API_BASE_URL
```

也可以使用未提交的本地变量文件。请确保 `.dev.vars`、`.env`、`.env.local` 不进入 git。

当前本地联调更推荐 `.dev.vars`，因为 `POST /api/dreams` 还需要 server-only：

```text
SUPABASE_SERVICE_ROLE_KEY=
R4_LLM_BASE_URL=https://right.codes/codex/v1
R4_LLM_API_KEY=
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
```

## 6. 联调检查顺序

1. 打开：

```text
http://localhost:8788/health.html
```

期望：

```json
{
  "ok": true,
  "checks": {
    "supabaseUrl": true,
    "supabasePublishableKey": true,
    "apiBaseUrl": false
  }
}
```

2. 打开：

```text
http://localhost:8788/login.html
```

输入账号名和密码，完成注册或登录。

3. 登录后打开：

```text
http://localhost:8788/dreams.html
```

期望空列表正常显示，且页面显示当前账号名，不显示内部伪邮箱。

4. 浏览器直接访问：

```text
http://localhost:8788/api/me
```

如果没有 bearer token，应返回 401。页面内请求会自动带 Supabase session token。

5. 退出登录后访问：

```text
http://localhost:8788/dreams.html
http://localhost:8788/new.html
http://localhost:8788/play.html
```

期望回到 `login.html`。

## 7. 当前状态与已知限制

当前基线提交：

```text
2786bc8 feat: wire r4 web dream brief online flow
```

已具备：

- `new.html` 可提交文本梦境，后端调用真实 GPT-5.5 DreamBrief，并写入 `dreams.raw_dream`、`normalized_dream`、`input_json`、`brief_json`。
- `play.html` 可读取 `spec_json` / `extension_source`，并在前台启动 R4 canvas 播放。
- `apps/r4-web/scripts/run-r4-online-flow.mjs` 是线上流程主入口，可把 `queued` dream 交给旧 R4 生成器并写回 bundle 字段。
- `apps/r4-web/public/vendor/r4-runtime/` 是 build 时从 `experiments/pixel-dream-runtime-r4` 同步出的运行时镜像，不入库。

仍未完成：

- Cloudflare Pages Functions 内不直接运行 R4 生成器；真实 R4 生成仍由本地/后端 worker 命令执行。
- 绘画输入尚未并入当前主链路。
- 漂浮文字 / `insights_json` 生成尚未接入线上主链路。
- 还没有 Cloudflare Queue / 外部常驻 worker；当前用命令行 worker 作为第一版生成执行器。

## 8. 官方依据

- Cloudflare Pages Functions 本地开发使用 `wrangler pages dev`，默认本地地址为 `localhost:8788`。
  https://developers.cloudflare.com/pages/functions/local-development/
- Cloudflare Pages Functions 环境变量可在 Dashboard 的 Variables and Secrets 中配置，并通过 `context.env` 读取；本地可用 `--binding` 传入。
  https://developers.cloudflare.com/pages/functions/bindings/
- Supabase Auth 支持 Email + password 登录。本项目第一版把产品层账号名内部映射为 `username@accounts.nanke.local`。
  https://supabase.com/docs/guides/auth/passwords
- Supabase RLS 用于限制公开 schema 表的用户访问范围。
  https://supabase.com/docs/guides/database/postgres/row-level-security
