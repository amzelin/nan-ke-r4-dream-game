# AI 协作开发全流程计划

更新日期：2026-04-26

## 1. 文档用途

这份文档用于指导我们如何一步一步用 AI / Codex 把梦境记录 App 做出来。它不是单纯的产品策划，而是“产品计划 + AI 协作指令 + 工程验收 + 迭代机制 + 风险处理”的开发手册。

后续如果上下文满了、换会话、换模型或换人接手，建议先读：

1. `docs/项目工作记录.md`
2. `docs/MVP开发推进计划.md`
3. `docs/AI协作开发全流程计划.md`
4. `docs/梦境记录App策划_V1.md`
5. `docs/状态机与任务编排设计.md`
6. `docs/数据库与数据模型设计.md`

本项目所有文件操作必须限制在：

```text
E:\NJU\Course\ai lessons\Nan Ke
```

## 2. 当前产品一句话

做一款移动端优先的 AI 梦境记录 App：用户刚睡醒时用语音或文字描述梦境，系统生成结构化梦境文本、代表图和温和非医疗化分析，形成可回看的梦境档案；用户可选进入“三关键帧确认 -> 视频生成”的增强流程。

## 3. 当前工程状态

当前处于：阶段 2，数据库与基础 API。

已经完成：

- 产品策划、数据模型、状态机、仓库结构、MVP 推进计划。
- Monorepo 骨架：`apps/api`、`apps/worker`、`apps/mobile`、`packages/shared`、`packages/ai-contracts`、`prisma`。
- 依赖安装和 `pnpm-lock.yaml`。
- Prisma 7 Client 生成。
- Shared / AI Contracts / API / Worker / Mobile 类型检查。
- API 健康检查。

当前阻塞或限制：

- 本机没有 Docker，暂时不能启动本地 PostgreSQL / Redis。
- `E:` 盘是 exFAT，不支持 pnpm workspace symlink，已用 `.npmrc` 的 `node-linker=hoisted` 和相对路径导入绕过。
- API 的 `dreams` 模块仍是内存 mock，需要数据库可用后切换到 Prisma。

## 4. AI 协作总纪律

### 4.1 不让 AI 靠记忆工作

每次阶段性工作完成后必须更新：

```text
docs/项目工作记录.md
docs/MVP开发推进计划.md
```

如果新增重要设计，也要在这两个文件中加入口。

### 4.2 每次只推进一个明确切片

不要一次要求 Codex 同时完成“数据库、AI、视频、UI 美化、上线”。每轮只给一个可验证目标，例如：

- “把 mock dreams repository 切换为 Prisma”
- “实现文本梦境创建 API”
- “实现关键帧选择接口”
- “实现移动端详情页轮询状态”

### 4.3 生成者和评估者分离

开发时：

- Codex 负责实现。
- 验收命令、类型检查、接口请求、页面运行结果负责评估。

产品里：

- LLM 负责生成结构化梦境、文案、Prompt。
- Validator 负责检查 JSON、非医疗化表达、图片 Prompt、视频前置条件。

### 4.4 先 Mock，后真实 Provider

AI 产品最容易卡在供应商、额度、网络和成本上。开发顺序应始终是：

```text
接口契约 -> Mock Provider -> 状态机闭环 -> 真实 Provider -> 成本与失败处理
```

### 4.5 高成本能力必须有确认边界

视频生成不能直接由用户一句话触发。必须满足：

- 梦境文字记录已完成。
- 三个关键帧已生成。
- 用户确认首帧、中间帧、尾帧。
- 配额和成本检查通过。

## 5. 推荐的整体开发路线

路线分为 10 个阶段。阶段 0 和阶段 1 已基本完成，当前从阶段 2 继续。

| 阶段 | 名称 | 目标 | 状态 |
|---|---|---|---|
| 0 | 产品与工程设计 | 策划、数据模型、状态机、仓库结构 | 已完成 |
| 1 | 项目骨架搭建 | API、Worker、Mobile、Shared、Prisma 骨架 | 已完成 |
| 2 | 数据库与基础 API | 建表、Prisma Repository、梦境 CRUD | 进行中 |
| 3 | 移动端基础闭环 | App 调 API 创建、列表、详情、状态轮询 | 未开始 |
| 4 | 文本 AI 闭环 | 转写/结构化/描述/分析，先 Mock 后真实模型 | 未开始 |
| 5 | 封面图闭环 | 图片 Prompt、图片生成、展示、重生成 | 未开始 |
| 6 | 三关键帧闭环 | 生成、展示、重生成、确认三帧 | 未开始 |
| 7 | 视频生成闭环 | 视频 Prompt、提交、轮询、回写、播放 | 未开始 |
| 8 | 稳定性与观测 | Job 日志、成本、重试、开发调试页 | 未开始 |
| 9 | 产品自我迭代 | 指标、反馈、Prompt 版本、质量评估 | 未开始 |
| 10 | 发布准备 | 隐私、安全、错误文案、演示数据、打包 | 未开始 |

## 6. 每次开启新会话的固定提示词

后续每次新开 Codex 会话，可以先复制这段：

```text
我们在开发一个 AI 梦境记录 App。所有文件操作必须限制在 E:\NJU\Course\ai lessons\Nan Ke 内。

请先阅读：
1. docs/项目工作记录.md
2. docs/MVP开发推进计划.md
3. docs/AI协作开发全流程计划.md

然后只继续当前阶段的下一个最小开发切片。开始前请说明你读到的当前状态、阻塞点和本轮准备完成的目标。完成后必须更新项目工作记录和 MVP 推进计划，并运行可用的验证命令。
```

如果是让 Codex 做代码实现，再补一句：

```text
请直接修改代码，不要只给方案。不要改动本任务无关文件。不要越出项目根目录。遇到数据库、Docker、模型 API Key 这类外部依赖不可用时，优先用 Mock 或明确记录阻塞，不要伪造已完成。
```

## 7. 分阶段开发计划与 Codex 指令

## 阶段 2：数据库与基础 API

### 目标

把当前内存 mock 的梦境 API 切换为真实数据库版本，形成不接 AI 也能用的梦境记录基础服务。

### 前置条件

需要至少满足一种：

- 本机安装 Docker，可以运行 `docker-compose.yml` 中的 PostgreSQL。
- 本机已有 PostgreSQL，并提供 `DATABASE_URL`。
- 使用云端 PostgreSQL / Supabase，并把连接串写入 `.env`。

### Codex 指令

```text
请继续阶段 2：数据库与基础 API。

工作范围限制在 E:\NJU\Course\ai lessons\Nan Ke。

请先阅读 docs/项目工作记录.md、docs/MVP开发推进计划.md、docs/数据库与数据模型设计.md、prisma/schema.prisma、apps/api/src/modules/dreams。

目标：
1. 确认当前数据库环境是否可用。
2. 如果 PostgreSQL 可用，运行 Prisma migration。
3. 把 apps/api/src/modules/dreams 的内存 mock repository 切换为 Prisma repository。
4. 实现并验证 POST /api/dreams、GET /api/dreams、GET /api/dreams/:id、GET /api/dreams/:id/status。
5. 写入基础 dream_events。
6. 更新 docs/项目工作记录.md 和 docs/MVP开发推进计划.md。

要求：
- 如果数据库不可用，不要伪造成功；请记录阻塞，并提供可选方案。
- 保持现有类型检查通过。
- 使用 npm exec --yes pnpm@10.33.2 -- <命令> 调用 pnpm。
```

### 验收命令

```text
npm exec --yes pnpm@10.33.2 -- db:migrate
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/api dev
```

然后用接口请求验证：

```text
GET /api/health
POST /api/dreams
GET /api/dreams
GET /api/dreams/{id}
GET /api/dreams/{id}/status
```

### 完成标准

- 数据库里能真实保存梦境记录。
- API 重启后数据不丢。
- 梦境记录有状态。
- 至少写入 `record_created` 事件。
- 文档记录当前环境和下一步。

### 可能问题与解决

| 问题 | 解决办法 |
|---|---|
| 没有 Docker | 安装 Docker Desktop，或使用本地 PostgreSQL，或临时用 Supabase |
| Prisma 7 配置报错 | 保持 `prisma.config.ts`，不要把 datasource URL 重新写回 schema |
| pnpm workspace 报 symlink 错 | 保持 `.npmrc` 的 `node-linker=hoisted` |
| npm 提示 `node-linker` 未知 | 这是 npm 读取 pnpm 配置的噪音，通常可忽略 |

## 阶段 3：移动端基础闭环

### 目标

让移动端 App 能通过真实 API 创建梦境、查看列表、查看详情、轮询状态。

### Codex 指令

```text
请进入阶段 3：移动端基础闭环。

请先阅读 docs/项目工作记录.md、docs/MVP开发推进计划.md、apps/mobile、apps/api/src/modules/dreams。

目标：
1. 在 apps/mobile 增加 API client 配置，支持从环境变量读取 API 地址。
2. 让记录页可以提交一段文本梦境到 POST /api/dreams。
3. 让梦境库页面调用 GET /api/dreams 展示真实列表。
4. 让梦境详情页调用 GET /api/dreams/:id 展示真实详情。
5. 让详情页轮询 GET /api/dreams/:id/status，展示当前状态。
6. 保留无后端时的友好错误提示。
7. 更新项目工作记录和推进计划。

要求：
- 先做文本输入闭环，不急着接录音。
- UI 保持简洁，重点是路径跑通。
- 不要引入复杂状态管理库，除非已有必要。
```

### 验收命令

```text
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
```

### 完成标准

- 用户可以在移动端输入文本并创建梦境。
- 梦境库出现新记录。
- 详情页能展示同一条记录。
- 后端不可用时不白屏。

## 阶段 4：文本 AI 闭环

### 目标

跑通“用户输入 -> 结构化梦境 -> 标题/摘要/长描述/分析 -> 入库”的闭环。先用 Mock Provider，随后接真实 LLM。

### 子阶段 4A：Mock 文本生成

```text
请实现阶段 4A：Mock 文本 AI 闭环。

请阅读 docs/状态机与任务编排设计.md、packages/ai-contracts、apps/worker、apps/api/src/modules/dreams。

目标：
1. 使用 packages/ai-contracts 中的 schema 和 prompt builder。
2. 在 worker 中实现 mock dream_structuring 和 dream_text_generation processor。
3. API 创建纯文本梦境后，能创建 dream_jobs，并推进状态到 text_ready 或 record_ready。
4. Mock 输出必须符合 Zod schema。
5. 失败路径要能写入 dream_jobs.error_message 和 dream_records.last_error_message。
6. 更新文档。

要求：
- 不接真实模型。
- 不跳过 job 记录。
- 不让前端直接假装生成完成。
```

验收：

```text
npm exec --yes pnpm@10.33.2 -- --filter @dream/ai-contracts typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/worker typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
```

完成标准：

- 纯文本梦境能从 `draft/audio_uploaded` 推进到 `text_ready`。
- 数据库保存标题、摘要、长描述、分析和结构化 JSON。
- dream_jobs 能看到每一步的输入输出。

### 子阶段 4B：真实 LLM Provider

```text
请实现阶段 4B：真实文本 LLM Provider。

目标：
1. 新增 TextModelProvider 接口和 OpenAI Provider 实现。
2. 使用环境变量配置 API Key、模型名、超时和是否启用真实调用。
3. 保留 Mock Provider，支持开发环境切换。
4. 对 LLM 输出做 JSON parse + Zod 校验。
5. JSON 失败时进行一次修复重试。
6. 梦境分析必须遵守非医疗化约束。
7. 记录 provider、model_name、输入输出摘要和错误。

要求：
- 不要把 API Key 写入代码。
- 如果环境变量缺失，自动回退 Mock 或给出明确错误。
- 不把用户梦境分析写成诊断或治疗建议。
```

完成标准：

- 可以用真实 LLM 生成文字版梦境记录。
- LLM 输出不合格时不会污染主记录。
- Mock / Real 可以切换。

当前实现状态（2026-04-26）：

- 已完成 Anthropic 原生 Messages API 真实文字生成接入。
- 使用 `ANTHROPIC_BASE_URL`、`ANTHROPIC_AUTH_TOKEN`、`TEXT_MODEL` 配置真实 LLM；不配置时自动 Mock。
- LLM 输出使用 `dreamStructureSchema` 校验，失败时回退 Mock，不污染主记录。
- 事件记录包括 `real_text_generated` 和 `real_text_generation_failed_fallback_mock`。
- `demo:file:smoke` 默认强制 Mock，避免误产生真实 API 成本；如需验证真实路径，显式设置 `SMOKE_USE_REAL_LLM=1`。

## 阶段 5：封面图闭环

### 目标

给每条梦境生成一张代表图，失败时不影响文字记录。

### Codex 指令

```text
请实现阶段 5：封面图生成闭环。

请阅读 docs/状态机与任务编排设计.md、docs/数据库与数据模型设计.md、packages/ai-contracts、apps/worker。

目标：
1. 设计 cover image prompt schema。
2. 新增 ImageProvider 接口，先实现 Mock ImageProvider。
3. 实现 cover_prompt_generation / cover_image_generation job。
4. 成功后写入 dream_records.cover_image_url 和 cover_image_prompt。
5. 失败时状态回退到 text_ready，不破坏文字记录。
6. 移动端详情页和梦境库展示封面图。
7. 支持重生成封面图。

要求：
- 图片供应商必须可替换。
- 图片生成失败不能让整条梦境 failed。
- Mock 图片可以使用本地占位资源或稳定占位 URL，但要明确标记为 mock。
```

完成标准：

- 文字记录完成后可以自动或手动生成封面图。
- 列表和详情页能展示封面图。
- 封面图失败时用户仍能看文字梦境。

## 阶段 6：三关键帧闭环

### 目标

视频生成前先生成首帧、中间帧、尾帧，让用户确认或重生成。

### Codex 指令

```text
请实现阶段 6：三关键帧闭环。

请阅读 docs/状态机与任务编排设计.md 中的关键帧流程，以及 prisma/schema.prisma 中的 dream_keyframes。

目标：
1. 新增请求生成关键帧的 API。
2. 实现 keyframe_prompt_generation job，产出 start/middle/end 三帧 prompt。
3. 实现 keyframe_image_generation job，生成三帧图片。
4. 每次重生成关键帧都新增版本，不覆盖旧版本。
5. 实现关键帧列表接口。
6. 实现选择关键帧接口，同一 frame_type 只能有一个 is_selected=true。
7. 移动端实现关键帧确认页。
8. 三帧都选中后，状态进入 awaiting_keyframe_review，并暴露 canGenerateVideo=true。

要求：
- 首帧、中间帧、尾帧必须语义不同。
- 用户确认是视频生成前置条件。
- 不要在用户未确认时提交视频任务。
```

完成标准：

- 详情页点击生成视频后先进入关键帧页。
- 三张关键帧可展示、可重生成、可选择。
- 系统能判断是否具备视频生成条件。

## 阶段 7：视频生成闭环

### 目标

用户确认三关键帧后，提交视频生成任务，完成后回写视频并在详情页播放。

### Codex 指令

```text
请实现阶段 7：视频生成闭环。

请阅读 docs/状态机与任务编排设计.md 的视频流程、dream_videos 数据模型和当前关键帧代码。

目标：
1. 新增 VideoProvider 接口，先实现 Mock VideoProvider。
2. 新增视频生成前置校验：三类选中关键帧齐全、图片 URL 齐全、无运行中视频任务、配额允许。
3. 实现 video_prompt_generation、video_generation、video_polling job。
4. 成功后写入 dream_videos，并把 dream_records.status 更新为 completed。
5. 失败后回到 awaiting_keyframe_review，保留关键帧。
6. 移动端详情页展示视频状态，完成后可播放。
7. 更新工作记录和推进计划。

要求：
- 视频生成默认 Mock，不要直接接高成本真实供应商。
- 幂等处理按钮连点。
- 视频失败不能破坏原梦境记录。
```

完成标准：

- 用户从一条梦境进入关键帧确认，再生成一条可播放 mock 视频。
- 视频状态可轮询。
- 失败路径可恢复。

## 阶段 8：稳定性与观测

### 目标

让项目从“能演示”变成“能排查、能恢复、能控成本”。

### Codex 指令

```text
请实现阶段 8：稳定性与观测。

目标：
1. 为 dream_jobs 增加统一的 job runner 日志。
2. 在 API 增加开发调试接口或页面，用于查看某条梦境的 jobs 和 events。
3. 增加成本字段展示：estimated_cost_cents、actual_cost_cents。
4. 增加失败重试接口，支持重试某个失败 job。
5. 增加常见错误码和用户友好错误文案。
6. 增加基础测试，覆盖状态流和关键 API。
7. 更新文档中的故障排查表。

要求：
- 不要为了调试接口暴露敏感 API Key。
- 开发调试能力可以只在开发环境开启。
```

完成标准：

- 能查到一条梦境从创建到生成完成的事件链。
- 失败时知道失败在哪个 job。
- 可以局部重试，而不是删除整条记录。

## 阶段 9：产品自我迭代机制

### 目标

让产品具备持续变好的机制，而不是只靠我们凭感觉改 Prompt 或 UI。

### 9.1 需要记录的产品指标

基础漏斗：

| 指标 | 含义 |
|---|---|
| `record_started` | 用户开始记录 |
| `record_submitted` | 用户提交梦境 |
| `text_ready` | 文字生成完成 |
| `cover_ready` | 封面图生成完成 |
| `keyframes_requested` | 用户请求视频 |
| `keyframes_confirmed` | 用户确认三帧 |
| `video_completed` | 视频完成 |
| `dream_revisited` | 用户回看梦境 |

质量指标：

| 指标 | 含义 |
|---|---|
| `user_rating_text` | 用户对文字整理评分 |
| `user_rating_image` | 用户对封面图评分 |
| `user_rating_keyframes` | 用户对关键帧评分 |
| `regenerate_cover_count` | 封面图重生成次数 |
| `regenerate_keyframe_count` | 关键帧重生成次数 |
| `analysis_reported_count` | 分析越界或不适反馈 |

成本指标：

| 指标 | 含义 |
|---|---|
| `cost_per_record` | 单条梦境平均成本 |
| `cost_per_video` | 单条视频平均成本 |
| `failed_cost_ratio` | 失败任务浪费成本占比 |
| `provider_timeout_rate` | 供应商超时率 |

### 9.2 Prompt 与模型版本管理

后续建议新增 `model_prompts` 或以文件方式先管理：

```text
packages/ai-contracts/prompts/
  dream-structuring.v1.md
  dream-text-generation.v1.md
  cover-image.v1.md
  keyframes.v1.md
  video.v1.md
```

每次 Prompt 修改必须记录：

- 版本号
- 修改原因
- 影响的任务类型
- 回归样例
- 是否需要重新生成旧记录

### 9.3 样例梦境回归集

至少维护 10 条样例：

- 日常但碎片化的梦
- 强烈情绪梦
- 怪诞空间梦
- 追逐或逃跑梦
- 亲人朋友出现的梦
- 含隐私但不违法的梦
- 内容很短的梦
- 逻辑跳跃严重的梦
- 适合生成视频的梦
- 不适合生成视频的梦

每次改 Prompt 或模型后，用样例集评估：

- JSON 是否稳定。
- 标题是否准确。
- 分析是否温和。
- 图片 Prompt 是否保留梦境核心。
- 关键帧是否有连续性。

### 9.4 用户反馈闭环

在产品里给用户简单反馈入口：

- “这段整理像我的梦吗？”
- “这张图像不像？”
- “这个分析是否让你不舒服？”
- “哪一帧最接近你的梦？”

反馈不需要一开始做复杂评论，MVP 可以先做：

```text
thumbs_up / thumbs_down + optional short text
```

### 9.5 自我迭代节奏

建议每周做一次产品复盘：

1. 看漏斗：用户是否能完成记录。
2. 看失败：哪个 job 最容易失败。
3. 看成本：视频是否烧钱但低转化。
4. 看反馈：用户最不满意的是文字、图还是视频。
5. 看样例回归：新 Prompt 是否让旧样例变差。
6. 只选一个最高优先级问题进入下周开发。

### Codex 指令

```text
请实现阶段 9 的产品自我迭代基础设施。

目标：
1. 设计并实现 dream_feedback 或 product_events 的最小数据模型。
2. 在关键用户动作写入事件：提交梦境、生成完成、重生成、确认关键帧、视频完成。
3. 增加用户对文本、图片、关键帧的简单反馈接口。
4. 建立 packages/ai-contracts 下的 prompt 版本目录。
5. 新增 10 条样例梦境和一个本地回归脚本，能用 Mock Provider 验证 schema。
6. 更新文档，说明如何用这些数据驱动下一轮迭代。

要求：
- 先做可用的最小闭环，不做复杂 BI。
- 反馈数据不要包含不必要的隐私字段。
```

## 阶段 10：发布准备

### 目标

让 MVP 能稳定演示或小范围试用。

### Codex 指令

```text
请进入阶段 10：MVP 发布准备。

目标：
1. 检查 README，补充本地启动步骤、环境变量和常见问题。
2. 增加 .env.example 中缺失的配置说明。
3. 准备演示数据和 Mock 模式，保证无 API Key 也能演示核心流程。
4. 检查隐私文案：梦境、录音、图片和视频如何存储。
5. 检查梦境分析免责声明，确保非医疗化。
6. 检查移动端关键路径：记录、列表、详情、关键帧、视频。
7. 给出 MVP 演示脚本。

要求：
- 不承诺医疗、心理诊断或治疗效果。
- 不把真实 API Key、真实用户数据写入仓库。
```

## 8. 产品自我迭代机制设计

产品的迭代机制建议拆成五层。

### 8.1 数据层：知道发生了什么

必须记录：

- 用户是否完成记录。
- 每个生成任务是否成功。
- 用户是否回看梦境。
- 用户是否点击生成视频。
- 用户在哪一步放弃。
- 哪个供应商、模型、Prompt 版本产生了结果。

### 8.2 质量层：知道结果好不好

质量不能只靠模型自评，需要用户行为和显式反馈：

- 用户是否重生成图片。
- 用户是否替换关键帧。
- 用户是否给低分。
- 用户是否删除记录。
- 用户是否再次回看。

### 8.3 成本层：知道值不值得

尤其要盯住视频：

- 视频生成成本高。
- 失败率可能高。
- 用户不一定真的需要每条梦都有视频。

所以应设置：

- 每日视频生成额度。
- 视频生成前确认。
- 高成本任务二次弹窗。
- 失败不自动无限重试。

### 8.4 Prompt 层：知道改动带来了什么

每次 Prompt 更新都要回答：

- 为什么改？
- 改了哪个任务？
- 哪些样例变好了？
- 哪些样例变差了？
- 是否影响历史记录？

### 8.5 决策层：每轮只改一个关键问题

避免一次迭代同时改模型、Prompt、UI、状态机和供应商。推荐每轮只选择一个主问题：

- 如果记录转化低，先改录入体验。
- 如果文字不像梦，先改结构化和文本 Prompt。
- 如果图片不像，先改图像 Prompt 和关键视觉字段。
- 如果视频成本高，先改触发条件和配额。
- 如果失败多，先改 job 重试和供应商适配。

## 9. 开发期可能遇到的问题与解决办法

| 问题 | 影响 | 解决办法 |
|---|---|---|
| 本机没有 Docker | 阶段 2 数据库 migration 卡住 | 安装 Docker Desktop，或提供本地/云端 PostgreSQL `DATABASE_URL` |
| exFAT 不支持 symlink | pnpm workspace 依赖异常 | 保持 `.npmrc` 的 `node-linker=hoisted`，继续用相对路径导入 |
| pnpm 不可直接用 | 命令失败 | 使用 `npm exec --yes pnpm@10.33.2 -- <命令>` |
| Prisma 7 配置变化 | migration/client 报错 | 保持 `prisma.config.ts`，使用 adapter，不把 URL 写回 schema |
| LLM 输出 JSON 不合法 | 结构化任务失败 | Zod 校验，失败后用“修复 JSON”重试一次，再失败则标记 job failed |
| 梦境分析越界 | 产品安全风险 | Prompt 明确禁止诊断，Validator 检查诊断式表达，提供用户举报 |
| 语音转写为空 | 用户刚醒来可能说得短或含糊 | 提示补充描述，不继续高成本生成 |
| 图片不像梦 | 用户信任下降 | 保留结构化视觉字段，支持重生成，收集反馈 |
| 关键帧连续性差 | 视频效果割裂 | 用同一视觉风格、主体、场景线索约束三帧 |
| 视频生成失败或成本高 | 体验和成本风险 | 三关键帧确认、配额限制、默认人工重试、不自动无限重试 |
| 队列任务重复执行 | 重复扣费或重复生成 | 使用 `idempotency_key` 和运行中任务检查 |
| 移动端录音权限问题 | 核心入口不可用 | 首版保留文本输入兜底，录音权限失败时提示用户 |
| 后端任务成功但前端不知道 | 用户以为卡住 | MVP 用轮询，后续再升级 SSE/WebSocket |
| API Key 泄露 | 严重安全问题 | 只放 `.env`，不提交；前端不直接调用高权限模型 |

## 10. 当前产品不好落地的问题

### 10.1 视频生成是最大不确定性

原因：

- 视频供应商能力差异大。
- 成本高。
- 生成时间长。
- 失败率和不可控内容比图片更高。
- 三关键帧到视频的一致性不一定稳定。

应对：

- MVP 先 Mock 视频闭环。
- 真实视频作为后接 Provider。
- 保持“用户确认三帧后再生成”。
- 视频失败不影响梦境记录主价值。

### 10.2 梦境“像不像”很难客观评估

梦是主观记忆，AI 很容易补写过度。

应对：

- 保留原始转写。
- 结构化结果和生成文案分开。
- 文案用“整理”而不是“改写成小说”。
- 给用户编辑入口和反馈入口。

### 10.3 梦境内容隐私敏感

梦境可能包含亲密关系、焦虑、创伤、私人经历。

应对：

- 尽早写隐私说明。
- 不做公开分享默认开关。
- 不把敏感内容用于无说明训练。
- 日志中避免保存过多原文副本。

### 10.4 梦境分析有心理暗示风险

用户可能把分析当成诊断。

应对：

- 所有分析都加非医疗化边界。
- 使用“可能”“可以作为线索”而非确定判断。
- 对极端内容提供温和建议，例如“如持续困扰可寻求专业支持”，但不做诊断。

### 10.5 刚醒来的输入场景非常脆弱

用户此时耐心低、注意力弱、容易忘。

应对：

- 首页只保留一个主按钮。
- 支持先录后补。
- 支持草稿自动保存。
- 生成过程异步，用户不必等待。

### 10.6 多 Provider 会带来工程复杂度

文本、图片、视频可能来自不同服务。

应对：

- 从第一版就抽象 Provider Adapter。
- 数据库记录 provider、model、version。
- 不把供应商返回结构直接泄露到业务层。

### 10.7 当前本地环境还缺数据库运行条件

这是现在最实际的落地阻塞。

应对选项：

1. 安装 Docker Desktop，然后使用现有 `docker-compose.yml`。
2. 安装本地 PostgreSQL，并更新 `.env` 的 `DATABASE_URL`。
3. 使用 Supabase 或其他云端 PostgreSQL，先跑 migration。

推荐：如果只是课程项目或 MVP 演示，使用 Supabase 会最快；如果希望完全本地可控，安装 Docker 更稳。

## 11. 每轮开发完成后的固定收尾

每次 Codex 完成一个切片后，都要求它做：

```text
1. 运行相关 typecheck / test / smoke test。
2. 说明哪些验证通过、哪些没跑、为什么没跑。
3. 更新 docs/项目工作记录.md。
4. 更新 docs/MVP开发推进计划.md。
5. 如果新增重要机制，更新对应专项文档。
6. 明确下一步最小任务。
```

可复制提示词：

```text
请完成本轮收尾：
1. 运行与本轮改动相关的验证命令。
2. 更新 docs/项目工作记录.md 和 docs/MVP开发推进计划.md。
3. 在最终回复里说明改了什么、验证结果、当前阻塞和下一步。
```

## 12. 下一步最建议做什么

当前文件版 Web Demo 已跑通：

```text
文本记录 -> 真实/Mock 文字生成 -> 梦境库/详情 -> Mock 首中尾关键帧 -> 逐帧确认
```

推荐下一步：

```text
阶段 6A：Mock 视频生成入口
```

目标是在三张关键帧都确认、`canGenerateVideo=true` 后，允许用户点击生成 Mock 视频结果。该结果先用本地占位状态卡片或占位资源，不直接接真实高成本视频模型。

完成阶段 6A 后，再选择：

```text
真实图片/关键帧 Provider -> PostgreSQL 正式落库 -> 真实视频 Provider
```

数据库仍然重要，但当前 demo 交付优先级高于恢复 Supabase / Docker 路线；后续恢复数据库时必须保证文件版 demo 不被破坏。

## 2026-04-27 阶段更新：6A Mock 视频生成入口已完成

- 当前 demo 已支持：文本梦境 -> 真实/Mock 文字生成 -> Mock 三关键帧 -> 三帧确认 -> Mock 视频结果占位。
- 阶段 6A 已完成，`POST /api/dreams/:dreamId/videos` 在三帧确认后会同步生成本地 Mock 视频记录。
- 后续给 Codex 的优先指令建议改为二选一：阶段 4 真实/Mock 图片生成 Provider，或阶段 5C 单帧重生成。
- 真实视频 Provider 仍建议暂缓，等图片/关键帧质量和 fallback 机制更稳定后再接。

## 2026-04-27 阶段更新：4A 真实关键帧图片 Provider 已接入

- 当前关键帧生成已从纯 Mock 升级为 Provider 模式。
- `IMAGE_PROVIDER=mock` 时继续走本地 SVG；`IMAGE_PROVIDER=openai` 或 `openai-compatible` 时调用 OpenAI-compatible `/images/generations`。
- 真实图片失败会写入 `real_keyframes_generation_failed_fallback_mock` 并回退 Mock，保证 demo 不断。
- 自动 smoke 默认强制 Mock 图片，只有 `SMOKE_USE_REAL_IMAGE=1` 才测试真实图片路径，避免误花费。
- 后续建议优先做阶段 4B：封面图生成闭环，或阶段 5C：单帧重生成。

## 2026-04-27 阶段更新：三关键帧故事拆分展示已补全

- 当前 demo 已不只是生成三张关键帧图片占位，而是能展示 start / middle / end 三段完整分镜信息：caption、visualNotes、prompt。
- 后续给 Codex 的阶段指令应先检查“三幕分镜是否可见且可测试”，再继续推进真实图片或视频 Provider，避免外部模型不可用时掩盖产品主链路问题。
- 下一步优先级建议调整为：阶段 5C 单帧重生成 > 阶段 4B 封面图生成 > 真实视频 Provider。
- 真实图片 Provider 保持可选实验能力，不作为当前课堂/早期 demo 的默认阻塞项。
