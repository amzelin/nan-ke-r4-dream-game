# MVP 仓库结构与接口设计

## 1. 文档目标

这份文档把当前策划、数据模型和状态机设计继续落到工程层面，明确 MVP 代码仓库应该怎么组织、每一层负责什么、第一批 API 怎么设计。

目标是让下一步可以开始搭项目骨架，而不是继续停留在概念讨论。

## 2. MVP 技术栈建议

第一版建议采用：

| 层 | 推荐技术 | 说明 |
|---|---|---|
| 移动端 | `Expo React Native` | 录音、移动端体验、快速迭代 |
| 后端 API | `NestJS` | 模块边界清楚，适合任务编排和后续扩展 |
| 数据库 | `PostgreSQL` | 支持关系数据与 `jsonb` |
| ORM | `Prisma` | Schema 清晰，迁移和类型生成方便 |
| 队列 | `BullMQ + Redis` | AI 生成任务异步执行 |
| 对象存储 | 本地存储起步，后续接 `S3` 或 `Supabase Storage` | MVP 先降低依赖复杂度 |
| AI Provider | Adapter 抽象 | 先接一个供应商，保留替换空间 |

选择 `NestJS` 的原因：

- 后端会有较多模块：梦境记录、任务、AI 编排、文件、视频。
- 队列 worker 与 API 服务可以共享模块和类型。
- 后续做权限、配额、事件日志、供应商 Adapter 比较自然。

## 3. 推荐仓库形态

建议采用 monorepo：

```text
Nan Ke/
  apps/
    mobile/
    api/
    worker/
  packages/
    shared/
    ai-contracts/
  prisma/
  storage/
  scripts/
  docs/
```

说明：

- `apps/mobile`：Expo App。
- `apps/api`：NestJS HTTP API。
- `apps/worker`：BullMQ Worker，执行 AI 和媒体任务。
- `packages/shared`：前后端共享类型、状态枚举、工具函数。
- `packages/ai-contracts`：LLM JSON Schema、Prompt 模板、模型输出类型。
- `prisma`：数据库 Schema 和 migrations。
- `storage`：MVP 本地音频、图片、视频文件存储目录。
- `scripts`：开发脚本、初始化脚本、样例数据脚本。
- `docs`：项目设计文档。

## 4. 目录结构详案

## 4.1 根目录

```text
Nan Ke/
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
  .env.example
  docker-compose.yml
  README.md
```

根目录职责：

- 管理 workspace。
- 统一脚本。
- 提供本地数据库、Redis、对象存储模拟环境。
- 保留环境变量样例。

建议脚本：

```json
{
  "dev": "pnpm -r --parallel dev",
  "dev:api": "pnpm --filter api dev",
  "dev:mobile": "pnpm --filter mobile dev",
  "dev:worker": "pnpm --filter worker dev",
  "db:migrate": "pnpm prisma migrate dev",
  "db:studio": "pnpm prisma studio",
  "test": "pnpm -r test"
}
```

## 4.2 `apps/mobile`

```text
apps/mobile/
  app/
    index.tsx
    dreams/
      index.tsx
      [id].tsx
    record.tsx
    keyframes/
      [dreamId].tsx
  src/
    api/
    components/
    features/
      recorder/
      dream-list/
      dream-detail/
      keyframe-review/
      video-status/
    hooks/
    theme/
    utils/
  app.json
  package.json
```

移动端第一版页面：

| 页面 | 作用 |
|---|---|
| `index` | 快速记录入口 |
| `record` | 录音和文本补充 |
| `dreams/index` | 梦境库 |
| `dreams/[id]` | 梦境详情 |
| `keyframes/[dreamId]` | 三关键帧确认 |

移动端不负责：

- 直接调用 AI。
- 直接编排任务。
- 保存最终业务状态。

移动端负责：

- 采集语音和文本。
- 调 API 创建记录。
- 展示状态。
- 轮询任务进度。
- 触发用户操作。

## 4.3 `apps/api`

```text
apps/api/
  src/
    main.ts
    app.module.ts
    config/
    modules/
      dreams/
        dreams.controller.ts
        dreams.service.ts
        dreams.repository.ts
        dto/
      jobs/
        jobs.service.ts
        jobs.repository.ts
      assets/
        assets.controller.ts
        assets.service.ts
      keyframes/
        keyframes.controller.ts
        keyframes.service.ts
      videos/
        videos.controller.ts
        videos.service.ts
      events/
        events.service.ts
      orchestration/
        orchestration.service.ts
        transition.service.ts
      health/
        health.controller.ts
    prisma/
      prisma.module.ts
      prisma.service.ts
  package.json
```

API 服务职责：

- 接收移动端请求。
- 创建和更新 `dream_records`。
- 创建 `dream_jobs`。
- 写 `dream_events`。
- 查询详情、列表和状态。
- 校验用户操作是否合法。
- 把任务投递到队列。

API 服务不负责：

- 长时间等待模型结果。
- 直接执行高成本生成任务。
- 在请求线程内轮询视频供应商。

## 4.4 `apps/worker`

```text
apps/worker/
  src/
    main.ts
    worker.module.ts
    queues/
      queue-names.ts
      processors/
        audio-transcription.processor.ts
        dream-structuring.processor.ts
        dream-text-generation.processor.ts
        cover-image.processor.ts
        keyframe-prompt.processor.ts
        keyframe-image.processor.ts
        video-prompt.processor.ts
        video-generation.processor.ts
        video-polling.processor.ts
    services/
      ai/
        ai-provider.interface.ts
        openai.provider.ts
        image-provider.interface.ts
        video-provider.interface.ts
      media/
        media-storage.service.ts
        media-postprocess.service.ts
      validation/
        dream-output.validator.ts
        safety.validator.ts
      orchestration/
        job-result-handler.ts
  package.json
```

Worker 职责：

- 消费 `dream_jobs`。
- 调用模型和媒体供应商。
- 校验输出。
- 保存文件。
- 回写任务和梦境状态。
- 触发下一步任务。

## 4.5 `packages/shared`

```text
packages/shared/
  src/
    enums/
      dream-status.ts
      job-status.ts
      job-type.ts
      keyframe-type.ts
    types/
      dream.ts
      job.ts
      keyframe.ts
      video.ts
      api.ts
    schemas/
      api-response.schema.ts
    utils/
      idempotency.ts
      status-actions.ts
  package.json
```

共享内容：

- 状态枚举。
- API 响应类型。
- 前后端共同使用的 DTO 类型。
- 幂等键生成规则。
- 根据状态推导可用操作的函数。

## 4.6 `packages/ai-contracts`

```text
packages/ai-contracts/
  src/
    prompts/
      dream-structure.prompt.ts
      dream-analysis.prompt.ts
      cover-image.prompt.ts
      keyframes.prompt.ts
      video.prompt.ts
    schemas/
      dream-structure.schema.ts
      dream-analysis.schema.ts
      keyframe-prompt.schema.ts
    examples/
      dream-input.examples.ts
      dream-output.examples.ts
  package.json
```

AI 契约职责：

- 保存 Prompt 版本。
- 保存结构化输出 Schema。
- 保存样例输入输出。
- 为 worker 提供校验基准。

## 4.7 `prisma`

```text
prisma/
  schema.prisma
  migrations/
  seed.ts
```

第一版 Prisma model 应覆盖：

- `DreamRecord`
- `DreamStructure`
- `DreamKeyframe`
- `DreamVideo`
- `DreamJob`
- `DreamEvent`

## 4.8 `storage`

```text
storage/
  local/
    dreams/
  samples/
    audio/
    images/
    videos/
```

MVP 本地开发先使用 `storage/local`，后续可替换为对象存储。

## 5. 模块边界

## 5.1 Dreams Module

负责：

- 创建梦境记录。
- 查询梦境列表。
- 查询梦境详情。
- 编辑梦境文本。
- 软删除梦境。

不负责：

- AI 调用。
- 媒体文件后处理。
- 视频供应商轮询。

## 5.2 Jobs Module

负责：

- 创建任务。
- 更新任务状态。
- 查询当前任务。
- 生成幂等键。

不负责：

- 决定业务状态。
- 直接修改用户可见内容。

## 5.3 Orchestration Module

负责：

- 决定下一步任务。
- 执行状态流转。
- 处理失败降级。
- 触发队列任务。

这是后端最重要的控制层。

## 5.4 Assets Module

负责：

- 接收上传文件。
- 生成存储路径。
- 返回资源 URL。
- 后续适配对象存储。

## 5.5 Keyframes Module

负责：

- 请求生成关键帧。
- 查询关键帧版本。
- 选择关键帧。
- 重生成单帧。

## 5.6 Videos Module

负责：

- 校验三关键帧。
- 请求生成视频。
- 查询视频状态。
- 读取最新视频结果。

## 6. 第一版 API 总览

所有接口建议以 `/api` 开头。

```text
POST   /api/dreams
GET    /api/dreams
GET    /api/dreams/:dreamId
PATCH  /api/dreams/:dreamId
DELETE /api/dreams/:dreamId

POST   /api/dreams/:dreamId/audio
GET    /api/dreams/:dreamId/status
GET    /api/dreams/:dreamId/jobs

POST   /api/dreams/:dreamId/cover/regenerate

POST   /api/dreams/:dreamId/keyframes
GET    /api/dreams/:dreamId/keyframes
POST   /api/dreams/:dreamId/keyframes/:keyframeId/select
POST   /api/dreams/:dreamId/keyframes/regenerate

POST   /api/dreams/:dreamId/videos
GET    /api/dreams/:dreamId/videos/latest
```

## 7. API 契约草案

## 7.1 创建梦境记录

```text
POST /api/dreams
```

用途：

- 创建一条梦境记录。
- 支持纯文本先提交。
- 如果有音频，音频可走后续上传接口。

请求：

```json
{
  "clientRecordId": "local-20260426-001",
  "inputType": "text",
  "text": "我梦见自己走在一条很长的走廊里...",
  "timezone": "Asia/Shanghai"
}
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "audio_uploaded",
    "title": null,
    "createdAt": "2026-04-26T10:00:00.000Z"
  },
  "activeJobs": [
    {
      "id": "job_123",
      "jobType": "dream_structuring",
      "status": "queued"
    }
  ]
}
```

规则：

- 如果 `inputType = text`，直接创建结构化任务。
- 如果 `inputType = audio`，先创建 `draft` 或 `audio_uploaded` 记录，等待音频上传。

## 7.2 上传音频

```text
POST /api/dreams/:dreamId/audio
```

请求类型：

```text
multipart/form-data
```

字段：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `audio` | `file` | 是 | 原始录音 |
| `durationMs` | `number` | 否 | 录音时长 |
| `format` | `string` | 否 | 文件格式 |

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "transcribing",
    "rawAudioUrl": "/storage/local/dreams/dream_123/audio/raw.m4a"
  },
  "activeJobs": [
    {
      "id": "job_124",
      "jobType": "audio_transcription",
      "status": "queued"
    }
  ]
}
```

## 7.3 获取梦境列表

```text
GET /api/dreams
```

查询参数：

| 参数 | 说明 |
|---|---|
| `cursor` | 分页游标 |
| `limit` | 每页数量，默认 20 |
| `status` | 可选状态过滤 |
| `q` | 关键词搜索，MVP 可先不实现 |

响应：

```json
{
  "items": [
    {
      "id": "dream_123",
      "title": "无尽走廊",
      "summary": "一场关于迷路和寻找出口的梦。",
      "coverImageUrl": "/storage/local/dreams/dream_123/images/cover_v1.png",
      "emotionTags": ["困惑", "紧张"],
      "sceneTags": ["走廊", "夜晚"],
      "status": "record_ready",
      "createdAt": "2026-04-26T10:00:00.000Z"
    }
  ],
  "nextCursor": null
}
```

## 7.4 获取梦境详情

```text
GET /api/dreams/:dreamId
```

响应应聚合：

- `dream`
- `structure`
- `selectedKeyframes`
- `keyframeVersions`
- `latestVideo`
- `activeJobs`
- `availableActions`

响应示例：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "awaiting_keyframe_review",
    "title": "无尽走廊",
    "summary": "一场关于迷路和寻找出口的梦。",
    "fullNarrative": "梦里我走在一条看不到尽头的走廊里...",
    "analysisText": "这个梦可以作为对近期不确定感的自我观察线索...",
    "coverImageUrl": "/storage/local/dreams/dream_123/images/cover_v1.png"
  },
  "selectedKeyframes": [
    {
      "id": "kf_1",
      "frameType": "start",
      "imageUrl": "/storage/local/dreams/dream_123/keyframes/start_v1.png",
      "caption": "梦开始于一条昏暗的长廊。"
    }
  ],
  "latestVideo": null,
  "activeJobs": [],
  "availableActions": [
    "regenerate_cover",
    "regenerate_keyframe",
    "generate_video"
  ]
}
```

## 7.5 查询梦境状态

```text
GET /api/dreams/:dreamId/status
```

用途：

- MVP 前端轮询。
- 只返回状态页需要的信息。

响应：

```json
{
  "dreamId": "dream_123",
  "dreamStatus": "video_generating",
  "displayStatus": "正在生成视频",
  "activeJobs": [
    {
      "id": "job_200",
      "jobType": "video_generation",
      "status": "running",
      "attempt": 1
    }
  ],
  "latestError": null,
  "availableActions": [],
  "assets": {
    "coverImageUrl": "/storage/local/dreams/dream_123/images/cover_v1.png",
    "videoUrl": null
  }
}
```

## 7.6 编辑梦境文本

```text
PATCH /api/dreams/:dreamId
```

请求：

```json
{
  "editedTranscript": "我补充想起来，走廊尽头有一扇红色的门。"
}
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "structuring",
    "generationVersion": 2
  },
  "activeJobs": [
    {
      "jobType": "dream_structuring",
      "status": "queued"
    }
  ]
}
```

规则：

- 更新 `final_input_text`。
- `generation_version + 1`。
- 创建新的结构化和文字生成任务。
- 已有封面图、关键帧、视频保留，但需要在详情中标记为旧版本资产。

## 7.7 重生成封面图

```text
POST /api/dreams/:dreamId/cover/regenerate
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "cover_generating"
  },
  "job": {
    "id": "job_300",
    "jobType": "cover_image_generation",
    "status": "queued"
  }
}
```

## 7.8 生成三关键帧

```text
POST /api/dreams/:dreamId/keyframes
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "keyframes_generating"
  },
  "jobs": [
    {
      "jobType": "keyframe_prompt_generation",
      "status": "queued"
    }
  ]
}
```

规则：

- 如果已有三关键帧，可以返回现有版本或创建新版本，第一版建议创建新版本。

## 7.9 获取关键帧

```text
GET /api/dreams/:dreamId/keyframes
```

响应：

```json
{
  "groups": [
    {
      "frameType": "start",
      "versions": [
        {
          "id": "kf_1",
          "version": 1,
          "imageUrl": "/storage/local/dreams/dream_123/keyframes/start_v1.png",
          "caption": "梦开始于一条昏暗的长廊。",
          "isSelected": true,
          "status": "selected"
        }
      ]
    }
  ],
  "canGenerateVideo": true
}
```

## 7.10 选择关键帧

```text
POST /api/dreams/:dreamId/keyframes/:keyframeId/select
```

响应：

```json
{
  "selectedKeyframe": {
    "id": "kf_1",
    "frameType": "start",
    "isSelected": true
  },
  "canGenerateVideo": true
}
```

## 7.11 重生成单个关键帧

```text
POST /api/dreams/:dreamId/keyframes/regenerate
```

请求：

```json
{
  "frameType": "middle"
}
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "keyframes_generating"
  },
  "job": {
    "jobType": "keyframe_image_generation",
    "status": "queued"
  }
}
```

## 7.12 生成视频

```text
POST /api/dreams/:dreamId/videos
```

请求：

```json
{
  "durationSeconds": 5,
  "aspectRatio": "9:16"
}
```

响应：

```json
{
  "dream": {
    "id": "dream_123",
    "status": "video_generating"
  },
  "video": {
    "id": "video_1",
    "status": "queued"
  },
  "jobs": [
    {
      "jobType": "video_prompt_generation",
      "status": "queued"
    },
    {
      "jobType": "video_generation",
      "status": "queued"
    }
  ]
}
```

前置条件：

- 三个关键帧都已选中。
- 当前没有运行中的视频任务。
- 用户配额允许。

## 7.13 获取最新视频

```text
GET /api/dreams/:dreamId/videos/latest
```

响应：

```json
{
  "video": {
    "id": "video_1",
    "status": "ready",
    "videoUrl": "/storage/local/dreams/dream_123/videos/video_v1.mp4",
    "thumbnailUrl": "/storage/local/dreams/dream_123/thumbs/video_v1.png",
    "durationSeconds": 5
  }
}
```

## 8. 队列设计

## 8.1 队列名称

建议第一版使用三类队列：

```text
dream-text
dream-image
dream-video
```

映射：

| 队列 | Job 类型 |
|---|---|
| `dream-text` | `audio_transcription`、`dream_structuring`、`dream_text_generation` |
| `dream-image` | `cover_image_generation`、`keyframe_prompt_generation`、`keyframe_image_generation` |
| `dream-video` | `video_prompt_generation`、`video_generation`、`video_polling` |

## 8.2 队列优先级

建议：

| 优先级 | 任务 |
|---|---|
| 高 | 转写、结构化、文字生成 |
| 中 | 封面图、关键帧 |
| 低 | 视频 |

原因：

- 用户最先需要可查看的文字版梦境。
- 视频成本最高，可以慢一些。

## 9. 任务触发关系

```text
audio_transcription succeeded
  -> dream_structuring

dream_structuring succeeded
  -> dream_text_generation

dream_text_generation succeeded
  -> cover_image_generation

cover_image_generation succeeded
  -> record_ready

keyframe_prompt_generation succeeded
  -> keyframe_image_generation start
  -> keyframe_image_generation middle
  -> keyframe_image_generation end

all selected keyframes ready
  -> allow video_generation

video_generation succeeded
  -> video_polling or asset_post_processing
  -> completed
```

## 10. 环境变量草案

```text
DATABASE_URL=
REDIS_URL=
API_BASE_URL=
STORAGE_DRIVER=local
LOCAL_STORAGE_ROOT=./storage/local

ANTHROPIC_AUTH_TOKEN=
ANTHROPIC_BASE_URL=
TEXT_MODEL=
TRANSCRIPTION_MODEL=
IMAGE_PROVIDER=
IMAGE_MODEL=
VIDEO_PROVIDER=
VIDEO_MODEL=

MAX_AUDIO_SECONDS=180
MAX_VIDEO_GENERATIONS_PER_DAY=3
ENABLE_VIDEO_GENERATION=true
```

## 11. 本地开发启动方式

推荐：

```text
pnpm install
docker compose up -d
pnpm db:migrate
pnpm dev:api
pnpm dev:worker
pnpm dev:mobile
```

`docker-compose.yml` 第一版只需要：

- PostgreSQL
- Redis

对象存储第一版先用本地目录。

## 12. 第一阶段代码实现顺序

建议顺序：

1. 初始化 monorepo。
2. 创建 `apps/api`、`apps/worker`、`apps/mobile`、`packages/shared`。
3. 配置 PostgreSQL、Redis、Prisma。
4. 建立 `dream_records`、`dream_jobs`、`dream_events` 三张最小表。
5. 实现 `POST /api/dreams`。
6. 实现 `GET /api/dreams` 和 `GET /api/dreams/:dreamId`。
7. 实现 `GET /api/dreams/:dreamId/status`。
8. 接入 BullMQ，跑通一个模拟 `dream_structuring` Job。
9. 再接真实转写和 LLM。
10. 最后接图片、关键帧、视频。

## 13. 当前结论

MVP 的仓库结构应围绕三个核心能力组织：

- 移动端快速记录和查看
- 后端记录、状态、接口和任务投递
- Worker 异步执行 AI 生成

第一版最重要的不是把所有 AI 供应商一次性接完，而是先把 API、数据库、队列和状态回写跑通。只要这个骨架稳定，后续接图片生成和视频生成就会顺很多。
