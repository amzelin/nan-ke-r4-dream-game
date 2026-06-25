# R4 Cloudflare + Supabase 账号部署计划

更新日期：2026-06-17

> 2026-06-17 主窗口产品方向修正：第一版账号系统停止 SMTP / 邮箱验证码 / Magic Link 路线，改为产品层“账号名 + 密码”。Supabase Auth 内部仍使用 email/password，但 email 由 `username@accounts.nanke.local` 映射生成，不要求用户提供真实邮箱。本文早期段落中的“邮箱无密码登录”属于历史路线，当前执行以 `docs/R4_Cloudflare_Supabase联调部署步骤.md` 和工作日志中的账号名密码路线为准。

## 1. 目标

把当前 R4 梦境互动游戏从本地实验前台，推进到可部署、可登录、可保存个人梦境的线上版本。

第一版只解决四件事：

- 用户用邮箱登录。
- 用户提交梦境后生成 R4 梦境游戏。
- 生成结果保存到该用户的“我的梦境”。
- 梦境默认私密，只有本人可见。

第一版不做游客试玩、不做公开分享、不做社区、不做复杂个人主页。

## 2. 已确定决策

### 2.1 账号

第一版账号就是邮箱。

用户体验：

```text
输入邮箱 -> 收到验证码或登录链接 -> 登录成功 -> 进入我的梦境
```

产品展示层可以直接显示邮箱；系统内部必须使用 Supabase Auth 生成的 `user_id` 绑定数据，不用邮箱直接做外键。

```text
用户看到：email
数据库归属：user_id
梦境绑定：dreams.user_id = auth.users.id
```

### 2.2 梦境可见性

第一版所有梦境默认私密：

```text
visibility = private
```

不做公开梦境广场，不做分享链接。以后若要加分享，必须作为单独版本设计。

### 2.3 试玩

第一版先不做游客试玩系统。

原因：

- 不需要处理匿名用户。
- 不需要处理游客生成物保存多久。
- 不需要处理游客登录后如何绑定旧梦境。
- 不需要处理未登录用户消耗 LLM quota。

第一版产品路径固定为：

```text
必须登录 -> 输入梦境 -> 等待生成 -> 保存到我的梦境 -> 进入梦境试玩
```

## 3. 推荐架构

```text
Cloudflare Pages
  - 登录页
  - 梦境输入页
  - 我的梦境列表
  - 梦境播放页

Cloudflare Worker / Pages Functions
  - 校验 Supabase 登录态
  - 保护 RightCode / LLM key
  - 调用三段 LLM 生成链路
  - 写入 Supabase
  - 返回 job 进度和 dream bundle

Supabase
  - Auth：邮箱登录
  - Postgres：梦境、任务、评分、日志
  - RLS：用户只能访问自己的梦境

R4 Runtime
  - 只负责播放 dream bundle
  - 不负责账号、权限、数据库
```

关键原则：

R4 引擎不要知道账号系统。它只接收一个已经授权的 `dream bundle`，并把它播放出来。用户身份、权限、私密性都由 API 和 Supabase 控制。

## 4. 为什么不能原样部署本地服务

当前本地实验形态依赖这些能力：

- 本地文件夹写入 `.tmp`
- 本地文件夹写入 `generated`
- Node `spawn` 启动生成脚本
- `active-drafts.json` 挂载页面目录

Cloudflare 线上环境不适合原样承载这套模式：

- 不能把本地文件系统当持久存储。
- 不应依赖长时间本地进程。
- LLM key 不能暴露给浏览器。
- 用户梦境不能靠一个公开 JSON 目录管理。

所以线上版要把“文件系统生成物”改成“数据库记录 + API 授权读取”。

## 5. Key 与环境变量边界

### 5.1 前端可以知道

```text
SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
```

这些只用于 Supabase 客户端登录和读取受 RLS 保护的数据。

### 5.2 只能放后端

```text
RIGHTCODE_API_KEY
RIGHTCODE_BASE_URL
SUPABASE_SERVICE_ROLE_KEY
R4_TEXT_MODEL
R4_GENERATION_TIMEOUT_MS
```

这些必须放在 Cloudflare secrets / encrypted variables 中，不能进入前端 bundle。

### 5.3 本地开发

本地 `.env.local` 可以保存：

```text
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RIGHTCODE_API_KEY=
RIGHTCODE_BASE_URL=https://www.right.codes/codex/v1
R4_TEXT_MODEL=gpt-5.5
```

`.env.local` 不提交。

## 6. 数据库第一版设计

第一版只建最小表，不照搬旧视频/图片生成时代的完整结构。

### 6.1 `profiles`

用于保存用户展示信息。第一版可以很薄。

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### 6.2 `dreams`

保存用户的 R4 梦境游戏结果。

```sql
create table dreams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '未命名梦境',
  raw_dream text not null,
  normalized_dream text,
  status text not null default 'draft',
  visibility text not null default 'private',
  spec_json jsonb,
  extension_source text,
  insights_json jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

建议状态：

```text
draft
queued
brief_running
game_running
insights_running
ready
failed
deleted
```

### 6.3 `dream_jobs`

记录生成过程，方便恢复、排查、显示进度。

```sql
create table dream_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dream_id uuid references dreams(id) on delete cascade,
  status text not null default 'queued',
  stage text not null,
  progress integer not null default 0,
  provider_path text,
  model text,
  input_json jsonb,
  output_json jsonb,
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

建议 `stage`：

```text
brief
game
insights
```

### 6.4 `dream_scores`

保留我们现有评分机制，先做可选。

```sql
create table dream_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dream_id uuid not null references dreams(id) on delete cascade,
  readability numeric,
  dream_expression numeric,
  interaction_response numeric,
  motion_process numeric,
  scene_composition numeric,
  visual_detail numeric,
  note text,
  created_at timestamptz not null default now()
);
```

## 7. RLS 策略

所有用户数据表必须开启 RLS。

```sql
alter table profiles enable row level security;
alter table dreams enable row level security;
alter table dream_jobs enable row level security;
alter table dream_scores enable row level security;
```

第一版策略：

```sql
create policy "profiles are visible to owner"
on profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "dreams are visible to owner"
on dreams for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "dreams are insertable by owner"
on dreams for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "dreams are updatable by owner"
on dreams for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "jobs are visible to owner"
on dream_jobs for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "scores are visible to owner"
on dream_scores for select
to authenticated
using ((select auth.uid()) = user_id);
```

注意：服务端使用 `service_role` 写入时可以绕过 RLS，但前端永远不能拿到 `service_role`。

## 8. API 第一版设计

所有生成接口都要求登录。

### 8.1 登录相关

登录尽量直接使用 Supabase 客户端：

```text
POST Supabase Auth：发送邮箱验证码或登录链接
POST Supabase Auth：验证 OTP / 完成登录
```

我们自己的 API 不保存密码。

### 8.2 梦境接口

```text
GET  /api/me
GET  /api/dreams
POST /api/dreams
GET  /api/dreams/:dreamId
GET  /api/dreams/:dreamId/job
POST /api/dreams/:dreamId/score
```

`POST /api/dreams` 流程：

```text
1. Worker 校验 Supabase JWT
2. 创建 dreams 行，status = queued
3. 创建 dream_jobs 行
4. 调用文本整理 LLM
5. 调用 R4 游戏生成 LLM
6. 调用梦境解析 LLM
7. 写入 spec_json / extension_source / insights_json
8. dreams.status = ready
9. 返回 dream_id
```

前端不直接请求 LLM。

## 9. 生成物存储策略

第一版优先把 R4 文本生成物存在 Postgres：

```text
spec_json -> dreams.spec_json
extension.js 原文 -> dreams.extension_source
dream-insights.json -> dreams.insights_json
```

原因：

- 生成物本质是文本。
- 权限跟随数据库行，最简单。
- 不需要一开始引入 R2 / Supabase Storage。
- 更容易实现“我的梦境”。

以后如果生成缩略图、录屏、大体积素材，再加对象存储：

```text
users/{user_id}/dreams/{dream_id}/...
```

## 10. R4 Runtime 线上播放方式

本地版现在更像：

```text
读取 generated/[slug]/spec.js
读取 generated/[slug]/extension.js
播放
```

线上第一版建议改成：

```text
GET /api/dreams/:dreamId
  -> 返回 spec_json、extension_source、insights_json
  -> R4 player 装载 bundle
  -> 播放
```

为了安全，建议把 R4 播放器放进 sandbox iframe：

```text
主应用：登录、列表、权限、API token
iframe：只运行 R4 游戏
postMessage：主应用把 dream bundle 传给 iframe
```

这样 LLM 生成的 `extension_source` 不会直接接触主应用登录态。

## 11. 开发阶段

### 阶段 1：计划与表结构

产出：

- 本计划文档
- Supabase SQL migration 草案
- RLS 策略草案

验收：

- 表结构能表达“用户拥有自己的私密梦境”。
- 不包含游客试玩和公开分享。
- 不要求改动 R4 runtime。

### 阶段 2：账号最小闭环

产出：

- 登录页
- Supabase 邮箱登录
- `GET /api/me`
- 登录后进入“我的梦境”

验收：

- 未登录访问生成页会跳转登录。
- 登录后能看到自己的邮箱。
- 不需要密码。

### 阶段 3：我的梦境数据库闭环

产出：

- `dreams` 表真实读写
- 我的梦境列表
- 梦境详情页

验收：

- 用户 A 看不到用户 B 的梦境。
- 删除或失败状态不会破坏列表。
- 默认 `visibility = private`。

### 阶段 4：生成链路接入

产出：

- 登录后才能调用生成接口
- 生成过程写入 `dream_jobs`
- 完成后写入 `dreams`

验收：

- 前端能看到三段进度：文本整理、游戏生成、梦境解析。
- 生成失败能写入错误状态。
- LLM key 只存在 Worker secrets。

### 阶段 5：R4 在线播放

产出：

- 播放页从 API 读取 dream bundle
- R4 runtime 支持数据库 bundle 装载
- sandbox iframe 方案验证

验收：

- 用户只能播放自己的梦。
- R4 不直接依赖 `generated/active-drafts.json`。
- 现有本地 R4 实验路径仍可保留，不被破坏。

### 阶段 6：部署验证

产出：

- Cloudflare Pages 部署
- Worker / Pages Functions 部署
- Supabase project 配置
- secrets 配置

验收：

- 线上能登录。
- 线上能生成一个梦境。
- 刷新页面后梦境仍在“我的梦境”。
- 数据库确认梦境绑定正确 `user_id`。

## 12. 测试清单

### 账号测试

- 输入邮箱后能收到验证码或登录链接。
- 登录后能获取当前用户。
- 退出登录后不能访问“我的梦境”。

### 权限测试

- 用户 A 创建梦境后，用户 B 不能读取。
- 未登录请求 `/api/dreams` 返回 401。
- 前端没有暴露 `RIGHTCODE_API_KEY` 或 `SUPABASE_SERVICE_ROLE_KEY`。

### 生成测试

- 成功生成时 `dreams.status = ready`。
- 失败时 `dreams.status = failed`，并保留 `error_message`。
- `dream_jobs` 能记录三个阶段。

### 播放测试

- 播放页能从数据库 bundle 启动。
- 刷新播放页仍可加载。
- R4 runtime 不需要知道用户邮箱。

### 回归测试

- 本地旧 R4 generated 样本仍可跑。
- V2/V3 不被本次账号部署计划影响。
- 不引入游客试玩相关代码。

## 13. 风险

### 13.1 长时间生成

R4 生成可能超过普通 HTTP 请求的舒适时间。第一版可以先保留轮询 job 的设计；如果 Cloudflare 执行时间不够，再把生成任务拆到更适合长任务的队列或外部 worker。

### 13.2 生成代码安全

`extension_source` 是 LLM 生成代码，不能让它随意接触主应用登录态。播放层建议使用 sandbox iframe。

### 13.3 数据库体积

第一版把文本 bundle 放 Postgres 是合理的；如果后续出现大量截图、视频、音频，再迁移到对象存储。

### 13.4 供应商路径变化

RightCode 路径最近已发生变化。配置必须集中管理，不要把 provider URL 散落在多个文件里。

## 14. 暂不做

第一版不做：

- 游客试玩
- 游客生成后登录绑定
- 公开分享链接
- 梦境广场
- 评论、点赞、关注
- 复杂用户名和头像
- 密码登录
- 付费系统
- 多租户团队空间

## 15. 官方依据

- Cloudflare Workers secrets 可通过 Wrangler 写入，敏感值不进入前端代码。
  https://developers.cloudflare.com/workers/configuration/secrets/
- Cloudflare Pages Functions 可以通过环境变量和 secrets 读取运行时配置。
  https://developers.cloudflare.com/pages/functions/bindings/
- Supabase Auth 支持 Magic Link 和 OTP 两种邮箱无密码登录方式。
  https://supabase.com/docs/guides/auth/auth-email-passwordless
- Supabase 建议公开 schema 表启用 RLS；使用 publishable key 时，开启 RLS 后必须创建 policy 才能访问数据。
  https://supabase.com/docs/guides/database/postgres/row-level-security

## 16. 当前结论

第一版最稳路线是：

```text
邮箱无密码登录
+ Supabase Auth/Postgres/RLS
+ Cloudflare Pages/Worker
+ Worker 持有 LLM key
+ dreams 表保存 R4 bundle
+ 用户只能看自己的私密梦境
```

这条路线能把账号、部署、key、数据库和 R4 runtime 分开，不会把账号逻辑塞进游戏引擎里。
