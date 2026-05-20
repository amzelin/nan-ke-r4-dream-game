# MVP 开发推进计划

## 1. 文档用途

这份文档用于追踪梦境记录 App 从策划到可运行 MVP 的推进状态。后续如果上下文变满或换新会话，应先阅读：

- `docs/项目工作记录.md`
- `docs/MVP开发推进计划.md`
- `docs/梦境记录App策划_V1.md`
- `docs/AI协作开发全流程计划.md`

用户已明确要求所有代码、文档、脚本和临时文件都放在：

```text
E:\NJU\Course\ai lessons\Nan Ke
```

## 2. 当前总览

当前里程碑：`文件版 Web Demo`

当前状态：`已完成并可运行`

当前路线已经从“等待 Supabase / Docker / PostgreSQL”调整为：

```text
文本记录梦境 -> Mock 文字整理与分析 -> 本地 JSON 文件持久化 -> 梦境库/详情 -> Mock 首中尾关键帧
```

2026-05-14 起，Web demo 新增一条低摩擦快速路径：

```text
记录梦境 -> 快速生成完整演示 -> 自动生成三幕关键帧 -> 自动确认三帧 -> 生成本地占位视频
```

这条路径通过 `POST /api/dreams/quick-flow` 和 `POST /api/dreams/:dreamId/quick-flow` 实现，强制走本地占位生成，不触发真实文本、图片或视频供应商。重复执行快速流程会复用已完成的本地视频结果，避免无意义的重复写入。原标准流程仍保留，用于真实模型调试和逐帧审阅。

当前 demo 不依赖 Supabase、Docker 或真实 PostgreSQL。临时数据存储在：

```text
storage/local/demo-db.json
```

当前 `.env` / `.env.example` 默认：

```text
DATA_STORE="file"
FILE_DATA_STORE_PATH="./storage/local/demo-db.json"
```

这不是最终生产架构，而是为了先把“网页能跑、流程能演示、数据重启后不丢”做出来。

## 3. 当前已完成

- 已完成参考资料提炼、产品策划、数据模型设计、状态机设计、MVP 仓库结构设计。
- 已创建 monorepo：`apps/api`、`apps/mobile`、`apps/worker`、`packages/shared`、`packages/ai-contracts`、`prisma`、`storage`。
- 已实现 NestJS API 健康检查。
- 已实现梦境记录 API：创建、列表、详情、状态查询、更新、软删除。
- 已保留双存储模式：`DATA_STORE=file` 使用本地 JSON；`DATA_STORE=prisma` 后续再使用 PostgreSQL。
- 已修复 `DreamsController` 运行时注入问题：显式 `@Inject(DreamsService)`。
- 已实现 `FileDreamsRepository`，本地 JSON 可持久化梦境、Job、Event。
- 已修复文件存储相对路径：无论 API 从根目录还是 `apps/api` 启动，都写入根目录 `storage/local/demo-db.json`。
- 已实现 Expo Web 基础页面：Home -> Record -> Detail -> Library。
- 已实现文本提交后跳转详情、列表刷新、详情状态轮询、删除入口和错误提示。
- 已实现 Mock 文字生成：标题、摘要、完整叙事、温和非医疗化分析、情绪标签、场景标签、象征标签。
- 已实现“文本阶段分镜先行”：文本生成时同步产出 start / middle / end 三段分镜（caption / visualNotes / prompt）。
- 已实现真实 LLM 文字生成接入：配置 `ANTHROPIC_BASE_URL`、`ANTHROPIC_AUTH_TOKEN`、`TEXT_MODEL` 后优先调用 Anthropic 原生 Messages API。
- 已实现真实 LLM 输出校验：输出需符合 `dreamStructureSchema`，否则不污染主记录并回退 Mock。
- 已实现真实 LLM fallback：未配置、调用失败或 JSON 校验失败时自动回退 Mock，并写入对应事件。
- 已实现旧文件记录的懒升级：旧梦境读取时会补齐 Mock 文字字段。
- 已实现 Mock 首/中/尾关键帧生成，使用本地 SVG data URL 作为占位图。
- 已实现关键帧优先使用文本阶段分镜：首/中/尾画面语义按分镜递进，减少三帧内容同质化。
- 已实现真实图片逐帧回退：单帧失败只回退该帧，不再整组三帧都回退 mock。
- 已实现关键帧审阅页：`/keyframes/[dreamId]`。
- 已在梦境详情页加入 `Generate keyframes` 入口。
- 已实现 Mock 关键帧确认接口：`POST /api/dreams/:dreamId/keyframes/:keyframeId/select`。
- 已实现关键帧页逐帧确认按钮，三帧确认后 `canGenerateVideo=true`。
- 已新增快速完整流程：新建梦境或已有梦境都可以一键生成占位关键帧、自动确认三帧并生成占位视频。
- 已在录入页、详情页和三幕分镜页接入“一键完成演示”能力，减少演示路径中的重复点击和等待。
- 已在录入页加入中文样例梦境按钮，并在详情页优先展示演示结果，降低课堂演示时的输入和查找成本。
- 已为标准视频生成增加前置确认，避免真实 Veo 开启时从审阅页误触发长耗时外部调用。
- 已增加视频生成前置保护：未确认 start / middle / end 三帧时拒绝进入视频生成。
- 已补齐 Expo Web 依赖：`react-native-web`。
- 已新增一键文件版 smoke 脚本：`scripts/smoke-file-demo.mjs`。
- 已新增根命令：`npm exec --yes pnpm@10.33.2 -- demo:file:smoke`。
- 已新增一键启动文件版 Web Demo 脚本：`npm exec --yes pnpm@10.33.2 -- demo:file:web`。
- 已新增 Windows 启动脚本：`启动文件版WebDemo.cmd`。
- 已增强网页端网络错误提示：如果 API 未启动，会提示 `Cannot reach API at http://localhost:3000/api`。

## 4. 已验证结果

2026-05-14 已通过：

```powershell
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
npm exec --yes pnpm@10.33.2 -- demo:file:web
```

该 smoke 现在同时覆盖快速完整流程、重复快速流程复用已有视频，以及原逐步流程。`demo:file:web` 已验证能复用/等待本地 API 与 Expo Web，并输出 `http://localhost:8081`。

## 2026-05-09 补充：即梦 CLI 作为真实生成候选

当前状态更新：

- 即梦 CLI 已安装并完成登录授权，`user_credit` 可返回账号余额。
- 已确认 CLI 覆盖文生图、文生视频、图生图、图生视频、首尾帧视频、多帧视频、全能参考视频、图像放大和异步结果查询。
- 当前账号存在生成权限限制：登录检查提示 `current account is not maestro vip`，所以暂不能把即梦 CLI 作为默认真实生成后端。
- 架构判断：即梦 CLI 更适合作为本地 worker/provider 适配层，而不是移动端直接调用的稳定 HTTP API。

下一步建议：

1. 若要继续走即梦路线，先解决账号权限或确认可用套餐。
2. 权限可用后，优先用 `text2image` 或 `frames2video` 做最小真实生成测试，记录命令、耗时、submit_id 和输出文件路径。
3. 项目代码层面应把即梦接成可选 provider，保留当前文件版占位 fallback，避免 CLI 登录态、权限或队列失败导致 demo 断掉。

## 2026-05-09 补充：会员开通后仍需 maestro 权限

当前状态更新：

- 用户已开通会员后，CLI 的 `user_credit` 变为 `vip_level=standard`、`total_credit=265`。
- 但真实生成命令 `text2image` 仍返回 `current account is not maestro vip`，说明 `standard` 会员不足以解锁这个 CLI 的生成权限。
- 因此即梦 CLI 目前只能保留为“后续可切换 provider 的候选”，不能作为当前 demo 的默认真实图像/视频后端。

下一步建议：

1. 如果要继续测试即梦真实生成，需要先拿到 `maestro vip` 权限或确认是否存在单独的 CLI 授权开关。
2. 在权限未解决前，继续维持文件版 demo + 真实文本 + 占位图/视频的稳定演示路线。

## 2026-05-08 补充：Web 演示中文化收口

当前状态更新：

- Web demo 主流程已经完成中文化收口：文本录入、梦境库、详情页、三幕分镜、关键帧确认、占位视频、导航标题和模型状态展示都使用中文表达。
- 界面里不再直接展示 `Mock`、`demo`、`LLM` 这类内部实现词；对应改为“占位”、“演示”、“文本模型”。
- 前端会把内部 provider 字段转换为用户可理解的名称，例如 `mock` 显示为“本地占位”。
- 生成失败和回退原因已改为中文诊断信息，后续用户在页面上看到模型问题时更容易判断是接口、模型名、超时还是正常回退。

当前可演示链路：

```text
首页 -> 记录梦境 -> 梦境详情 -> 生成三幕关键帧 -> 确认开场/转折/结尾 -> 生成占位视频 -> 回到梦境库
```

下一步建议：

1. 阶段 5C：做单帧重生成，让用户能替换不满意的某一帧。
2. 增加 2-3 条中文样例梦境，方便课堂演示时不用每次手输。
3. 真实图片继续保持可选开关，默认仍以文件版稳定演示为主，避免外部模型成本和耗时影响课堂展示。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-11 更新：真实视频链路已打通

- 当前阶段 6B2 不再只是“框架可用”，而是已经在本地跑通真实 Veo 生成。
- 关键前提是：API 进程必须重新启动，才能读取 `.env` 中最新的 `ENABLE_REAL_VIDEO_GENERATION=true`；否则页面仍会看到旧的 mock fallback 提示。
- 已验证的真实输入是带有真实 PNG 三关键帧的梦境数据，最终返回 `provider=veo`、`status=succeeded` 的 mp4 资产。
- 现在的风险点从“接口不可用”变成“是否选中了可直接用于视频的真实 PNG/JPEG 关键帧”，也就是数据质量问题，而不是基础链路问题。
- 下一步更合理的是把视频生成改成异步任务和进度轮询，避免同步等待时长继续影响交互体验。

## 2026-05-09 阶段 6B1：真实 Veo 视频受控探针

- 当前定位：不改主 demo 的视频行为，先单独做一次受控真实视频探针，确认供应商是否真的支持 Veo 异步提交、轮询和最终视频 URL 返回。
- 新增能力：`video:probe` 会读取 `storage/local/demo-db.json`，优先使用 `VIDEO_PROBE_DREAM_ID`，否则选最新已确认 start/end 关键帧的梦境，构建 Google/Veo 风格 `predictLongRunning` 请求并写入安全探针结果。
- 安全约束：默认 dry-run，不会触发真实扣费；只有同时设置 `RUN_REAL_VIDEO_PROBE=1` 和 `ENABLE_REAL_VIDEO_GENERATION=true` 才会提交真实请求。
- 真实探针前置条件：必须有视频专用 `VIDEO_BASE_URL`、`VIDEO_API_KEY`、`VIDEO_MODEL`，并且 start/end 关键帧必须是真实 PNG/JPEG。mock SVG 会直接阻止探针，避免浪费成本。
- 当前结论：主 demo 仍然稳定在文件版 JSON 存储 + mock 视频；真实视频是否能接入，先看这次受控探针结果，不把产品主链路绑定到未确认协议上。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
npm exec --yes pnpm@10.33.2 -- video:probe -- --dry-run
```

当前状态：

- `demo:file:smoke` 仍然通过。
- `video:probe -- --dry-run` 在当前数据上会被 mock SVG 关键帧拦住，这是预期的安全结果，不是主 demo 故障。
- 下一步只有两条路：先把三帧切成真实 PNG/JPEG 再试一次探针，或者继续把主 demo 做成更完整的 mock 闭环，不让真实视频成为阻塞项。

## 2026-05-09 阶段 6B1.1：现有 PNG 关键帧 dry-run 已打通

- 当前状态：不重新出图、不发真实视频请求，已用现有 `Leaves Taking Flight` 三张 PNG 关键帧构建出 Veo dry-run 请求体。
- `video:probe` 已支持 `--allow-unselected-real-frames`，但必须同时指定 `VIDEO_PROBE_DREAM_ID`；该参数只用于探针，不改变网页 demo 的关键帧确认状态。
- 已验证 dry-run 输出为 `dry_run_ready`，并包含三张 PNG 元数据、Veo endpoint preview、prompt preview 和脱敏后的 request body。
- 已验证默认安全边界：不加 `--allow-unselected-real-frames` 时，未被用户确认的 PNG 关键帧不会被 probe 自动使用。
- 阶段 6B1 下一步从“缺少 PNG/JPEG 关键帧”变为“等待视频专用 API 配置后做一次真实 4 秒探针”。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
$env:VIDEO_PROBE_DREAM_ID="05cf967a-ac4b-4008-9cf6-95d4bf065b5e"; npm exec --yes pnpm@10.33.2 -- video:probe -- --dry-run --allow-unselected-real-frames
```

下一步建议：

1. 填入 `VIDEO_BASE_URL`、`VIDEO_API_KEY`、`VIDEO_MODEL=veo-3.1-fast-generate-001`。
2. 用户确认允许产生费用后，设置 `RUN_REAL_VIDEO_PROBE=1` 和 `ENABLE_REAL_VIDEO_GENERATION=true` 跑一次真实探针。
3. 若真实探针拿到 `operationName` 和最终 `videoUrl`，进入 6B2，把真实视频结果接回 `POST /api/dreams/:id/videos`。

## 2026-05-10 阶段 6B1.2：真实探针已到供应商余额门槛

- 已确认正确视频 API 路径：`VIDEO_BASE_URL="https://api.openai-proxy.org/google/v1/models/{model}"`。
- 已确认 `veo-3.1-fast-generate-001` 在供应商 Google `/v1/models` 列表中存在，`predictLongRunning` 路由可达。
- 已用最低成本组合尝试真实探针：4 秒、720p、16:9、已有 PNG 首尾帧，不重新出图。
- 真实生成当前被供应商余额预冻结拦住：请求需要可用余额大于 60 元，当前账户余额不足。
- 当前阶段判断：代码链路、关键帧选择、请求体和 endpoint 模板已准备好；真实生成的下一阻塞是供应商账户余额。

下一步建议：

1. 若接受 60 元级别预冻结门槛，充值后只运行一次真实 `video:probe`。
2. 若不接受该门槛，暂停真实视频接入，继续把主 demo 保持为 mock video。
3. 真实探针成功前，不把 `POST /api/dreams/:id/videos` 改成真实生成，避免网页 demo 被慢、贵、不稳定的外部接口阻塞。

## 2026-05-10 阶段 6B1.3：真实 Veo 探针成功

- 真实 Veo 请求已成功提交并轮询完成，证明当前供应商支持 `predictLongRunning` / `fetchPredictOperation` 路线。
- 返回结果不是 `videoUrl`，而是 inline `video/mp4` base64；probe 已修复为保存本地 mp4 文件。
- 已保存真实视频：`storage/local/video-probes/2026-05-10T04-45-45-915Z.mp4`。
- 新增 `--poll-operation`，后续如果提交成功但解析失败，可以复用 operation 拉取结果，避免重复扣费。

下一步建议：

1. 阶段 6B2：把真实 Veo provider 接入主 API 的 `POST /api/dreams/:id/videos`。
2. 本地文件存储应把真实 mp4 保存到 dream 目录，并让 `videoUrl` 指向可被前端展示/下载的本地资源路径。
3. 保持 `VIDEO_PROVIDER=mock` 为默认；只有显式设置 `VIDEO_PROVIDER=veo`、`ENABLE_REAL_VIDEO_GENERATION=true` 时，网页按钮才走真实视频。
4. 前端详情页需要能展示真实视频结果：若有 `videoUrl` 或本地 mp4 路径，显示可播放/打开的视频区域；否则继续显示占位卡片。

该命令已覆盖：

- `@dream/api` 类型检查。
- `@dream/mobile` 类型检查。
- 启动 API 并验证 `GET /api/health`。
- 调用 `POST /api/dreams` 创建文本梦境。
- 调用 `GET /api/dreams/:id` 查询详情。
- 调用 `GET /api/dreams/:id/status` 查询状态。
- 验证 Mock 文字生成字段：标题、摘要、叙事、分析、三类标签。
- 验证默认 smoke 强制走 Mock，避免有真实 key 时产生意外 API 成本。
- 历史上已验证接口错误会回退 Mock；当前 `SMOKE_USE_REAL_LLM=1` 用于验证真实成功路径，若 LLM 失败应让 smoke 失败并通过页面 `AI status` 排查。
- 调用 `POST /api/dreams/:id/keyframes` 生成 Mock 关键帧。
- 调用 `GET /api/dreams/:id/keyframes` 查询首/中/尾三组关键帧。
- 调用 `POST /api/dreams/:id/keyframes/:keyframeId/select` 确认三张关键帧。
- 验证三帧确认前 `canGenerateVideo=false`，三帧确认后 `canGenerateVideo=true`。
- 重启 API 后再次查询关键帧，确认关键帧持久化有效。
- 重启 API 后再次 `GET /api/dreams`，确认 JSON 文件持久化有效。
- 调用 `DELETE /api/dreams/:id` 验证软删除。
- 已短暂启动 Expo Web，并确认 `http://localhost:8081` 可响应。

本次验证成功输出：

```text
File demo smoke test passed.
```

命令末尾出现的 npm `node-linker` warning 不影响 demo，它来自当前用 `npm exec pnpm@10.33.2` 间接调用 pnpm 的方式。

## 2026-05-10 阶段 6B2：真实 Veo 视频接回主 Demo

当前状态更新：

- `POST /api/dreams/:dreamId/videos` 已接入真实 Veo provider；只有 `VIDEO_PROVIDER=veo` 且 `ENABLE_REAL_VIDEO_GENERATION=true` 时才会真实提交，默认和 smoke 仍保持 mock。
- 文件版存储已支持把供应商 inline `video/mp4` base64 落盘到 `storage/local/dreams/<dreamId>/videos/<videoId>.mp4`，并把 `videoUrl` 存成 `/api/assets/dreams/<dreamId>/videos/<videoId>.mp4` 可访问地址。
- 前端详情页和三幕分镜页已支持在 `latestVideo.videoUrl` 存在时展示可播放视频；无 `videoUrl` 时继续显示占位缩略图和状态。
- `AI status` 继续显示视频生成来源：真实成功为 `real_video_generated`，未开启/失败回退为 `real_video_generation_skipped_or_failed_fallback_mock`。
- README 和 `.env.example` 已更新真实视频 demo 的安全开关、轮询参数和本地资产 URL 配置。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

阶段判断：

- 阶段 6B 从“未开始”推进为“真实 provider 已接入主 demo，默认安全关闭”。
- 当前还不是最终生产级视频系统，因为生成仍是同步等待；下一阶段应做 job 化、轮询、取消/重试和成本确认。

下一步建议：

1. 在网页中用已有真图关键帧手动触发一次真实 Veo，确认新生成 mp4 可播放。
2. 阶段 6C：把真实视频生成改成异步 job，页面显示排队、生成中、成功、失败和重试。
3. 阶段 7：补成本保护和演示体验 polish，例如真实生成前确认弹窗、每日次数限制、样例梦境入口。

## 2026-05-10 系统性审查与 API 配置入口

当前状态更新：

- 已新增 `docs/系统性项目审查_2026-05-10.md`，用于后续接手时快速了解项目结构、能力边界和风险。
- 已新增一键 API 配置窗口：`配置API密钥和地址.cmd` -> `scripts/configure-api.ps1`。
- 配置窗口覆盖三类供应商：文本 API、图片 API、视频 API；保存目标是本地 `.env`，不会写入文档或仓库。
- 当前有两个常用双击入口：`启动文件版WebDemo.cmd` 用于启动网页 demo，`配置API密钥和地址.cmd` 用于填写/修改 API。

下一步建议：

1. 修复前端中文乱码，避免后续演示和维护成本继续增加。
2. 做阶段 6C：真实视频生成异步化和进度轮询。
3. 给真实图片/视频生成增加用户确认弹窗和次数限制。

## 5. 如何启动当前 Web Demo

先启动 API：

```powershell
npm exec --yes pnpm@10.33.2 -- dev:api
```

再启动 Expo Web：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile web
```

网页端默认 API 地址：

```text
http://localhost:3000/api
```

演示路径：

```text
Home -> Record -> 输入梦境文本 -> 提交 -> Detail -> Library
```

更推荐使用一键启动：

```powershell
npm exec --yes pnpm@10.33.2 -- demo:file:web
```

如果 PowerShell 当前不在项目根目录，也可以双击：

```text
启动文件版WebDemo.cmd
```

如果网页提交时出现 `Failed to fetch` 或 `Cannot reach API`，说明网页没有连上 API。优先确认 `http://localhost:3000/api/health` 是否能打开，或者直接改用上面的一键启动命令。

如果要快速自检，不打开网页也可以运行：

```powershell
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 6. 阶段计划总表

| 阶段 | 名称 | 状态 | 目标 |
|---|---|---|---|
| 阶段 0 | 产品与工程设计 | 已完成 | 把产品、数据、状态、接口和开发计划定清楚 |
| 阶段 1 | 项目骨架搭建 | 已完成 | 建立 monorepo、API、Worker、Mobile 基础结构 |
| 阶段 2A | 文件版基础闭环 Demo | 已完成 | 不依赖数据库，跑通文本记录与网页演示 |
| 阶段 2B | PostgreSQL / Supabase 落库 | 暂缓 | 等 demo 稳定后再接真实数据库 |
| 阶段 3A | Mock 文字生成闭环 | 已完成 | 文本输入后生成标题、摘要、描述、非医疗化分析和标签 |
| 阶段 3B | 真实 LLM 文字生成 | 已完成 | OpenAI-compatible 文本生成，失败回退 Mock |
| 阶段 4A | 真实关键帧图片 Provider | 已完成 | 关键帧生成可调用真实图片接口，失败回退 Mock |
| 阶段 4B | 封面图生成闭环 | 未开始 | 为梦境生成代表图并展示 |
| 阶段 5A | Mock 三关键帧闭环 | 已完成 | 生成并展示首中尾三张本地占位关键帧 |
| 阶段 5B | Mock 关键帧确认闭环 | 已完成 | 逐张确认首中尾关键帧，并解锁 canGenerateVideo |
| 阶段 5C | 单帧重生成 Mock 版本 | 已完成 | 重新生成某一帧的新版本，不覆盖旧版本 |
| 阶段 6A | Mock 视频生成入口 | 已完成 | 三帧确认后生成一个本地占位视频结果 |
| 阶段 6B0 | Veo 视频 Provider 框架 | 已完成 | 先接入视频 provider 配置、prompt、状态诊断和安全 fallback |
| 阶段 6B | 真实视频生成闭环 | 未开始 | 用户确认关键帧后调用真实视频模型 |
| 阶段 7 | 稳定性与体验优化 | 未开始 | 重试、错误提示、成本控制、体验 polish |

## 7. 下一步计划

当前最高优先级是提升演示完整度和真实生成可控性：

1. 加入 2-3 条样例梦境数据或一键填入按钮，便于无输入时演示。
2. 真实视频方向：先确认供应商 Veo 请求格式，再做一次受控单条生成测试。
3. 真实图片方向：保持单帧优先，避免一次三张图导致等待时间和费用过高。
4. 继续使用 `storage/local/demo-db.json`，等网页 demo 稳定后再恢复 PostgreSQL / Supabase。

建议下一轮给 Codex 的指令：

```text
请继续在 E:\NJU\Course\ai lessons\Nan Ke 内开发。阶段 5C 单帧重生成和阶段 6B0 Veo 视频 Provider 框架已完成，默认仍不触发真实视频费用。下一步建议增加样例梦境/一键填入能力，或在拿到供应商请求格式后做一次受控真实 Veo 视频测试。继续运行 demo:file:smoke、API typecheck 和 mobile build，并更新 docs/项目工作记录.md 与 docs/MVP开发推进计划.md。
```

## 8. 暂缓事项

以下事项暂时不阻塞当前 demo：

- Supabase、Docker、本地 PostgreSQL。
- Redis / BullMQ 真实队列。
- 真实 LLM、图片生成、视频生成。
- 登录注册和正式账号体系。
- 录音上传和语音转写。
- 支付、社区分享、多语言、复杂搜索。

## 9. 当前落地风险

- 本地 JSON 文件只适合 demo，不适合多人并发或正式上线。
- 现在的 Job 只是入库占位，还没有真实 worker 消费。
- 当前文字分析是 demo 文案，不代表真实 AI 输出质量。
- 真实 LLM 输出依赖外部接口质量；当前会做 Zod 校验并失败回退 Mock。
- `demo:file:smoke` 默认不调用真实 LLM，避免验证时产生意外费用；如需测试真实路径需显式设置 `SMOKE_USE_REAL_LLM=1`。
- 当前关键帧是本地 SVG 占位图，不代表真实图片生成质量。
- 单帧重生成还没完成。
- 视频生成仍是下一步 Mock 占位，不应直接接真实高成本模型。
- Expo Web 能演示主要流程，但手机真机需要配置局域网 API 地址。
- Supabase / Docker 之前在本机环境里阻塞过，后续恢复数据库时要单独安排，不要影响 demo 节奏。

## 10. 每次推进后的记录规则

每次完成明确任务后，必须更新：

```text
docs/MVP开发推进计划.md
docs/项目工作记录.md
```

如果新增代码，还应记录：

- 新增或修改了哪些关键模块。
- 如何启动。
- 已验证的命令。
- 未解决问题和下一步。

## 11. 最近一次更新

更新时间：`2026-04-26`

本次更新：

- 将当前方向从“等待 Supabase / Docker / PostgreSQL”改为“文件版 Web Demo 先跑起来”。
- 确认 `DATA_STORE=file` 是第一版 demo 默认路线。
- 记录 `scripts/smoke-file-demo.mjs` 和 `demo:file:smoke`。
- 记录文件版 smoke test 已通过。
- 补齐 `react-native-web`，并验证 Expo Web 能在 `http://localhost:8081` 响应。
- 修复文件存储路径解析，清理修复前误写入的 `apps/api/storage/local/demo-db.json`。
- 新增 `scripts/start-file-demo.mjs` 和根命令 `demo:file:web`，减少只启动网页导致 API 连接失败的问题。
- 增强前端 API 连接失败提示，便于定位 `Failed to fetch`。
- 新增 `启动文件版WebDemo.cmd`，避免从 `C:\Users\hjx` 等非项目目录运行命令时找不到 `package.json`。
- 完成阶段 3A：Mock 文字生成闭环。
- 完成阶段 3B：真实 LLM 文字生成接入，成功写入 `real_text_generated`，失败写入 `real_text_generation_failed_fallback_mock` 并回退 Mock。
- 完成阶段 5A：Mock 首/中/尾关键帧生成与审阅页。
- 完成阶段 5B：Mock 关键帧确认闭环，三帧确认后 `canGenerateVideo=true`。
- `demo:file:smoke` 已扩展为同时验证文字生成、关键帧生成、逐帧确认和确认状态持久化；默认强制 Mock，避免真实 API 成本。
- 已验证错误真实 LLM 配置会自动回退 Mock。
- 将 PostgreSQL / Supabase 移到后续增强，不再作为当前 demo 阻塞项。
- 下一步切到阶段 4：真实/Mock 封面图生成或真实关键帧图片 Provider。

## 2026-04-27 补充：真实 LLM 文字生成配置已验证

当前状态更新：

- 本地 `.env` 已用于保存真实 LLM 配置；真实 API key 不进入文档、不进入提交。
- `demo:file:smoke` 已修复为自动读取根目录 `.env`，设置 `SMOKE_USE_REAL_LLM=1` 时可以直接验证真实 LLM 路径。
- 已增强梦境结构化提示词，要求模型输出完整 JSON 骨架，并在请求中加入 `response_format: { type: "json_object" }`。
- 已用真实接口验证成功，事件记录出现 `real_text_generated`，说明文本生成链路已从“可回退”推进到“真实可用”。
- 阶段 3B 状态保持为已完成，并且验证等级提升：不仅验证了错误配置 fallback，也验证了真实成功路径。

下一步仍建议：

1. 优先做阶段 4：接真实图片生成或先做封面图生成入口。
2. 如果更想增强审阅交互，可以做阶段 5C：单帧重生成 Mock 版本。
3. 在真实图片/视频前继续保持 fallback 机制，避免外部接口失败时 demo 断掉。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
$env:SMOKE_USE_REAL_LLM="1"; npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-04-27 补充：阶段 6A Mock 视频生成入口已完成

当前状态更新：

- 文件版 Web Demo 已从“三帧确认”推进到“生成 Mock 视频结果占位”。
- `POST /api/dreams/:dreamId/videos` 会在三帧未确认时返回 400；三帧确认后同步创建本地 Mock 视频记录。
- `GET /api/dreams/:dreamId/videos/latest`、梦境详情接口和关键帧页都可以读取最新 Mock 视频结果。
- Mock 视频结果包含 SVG 缩略图、`status=succeeded`、`provider=mock`、`durationSeconds=6` 和选中关键帧 ID；`videoUrl` 暂时为 `null`。
- `demo:file:smoke` 已覆盖视频锁定、视频生成、latest 查询、重启持久化和详情页数据。

当前可演示链路：

```text
Home -> Record text dream -> Real/Mock text generation -> Detail -> Library -> Generate keyframes -> Confirm start/middle/end -> Generate mock video -> Detail shows latest video
```

下一步建议：

1. 阶段 4：接入真实/Mock 封面图生成或真实关键帧图片 Provider，让“生成的东西”更像最终产品。
2. 阶段 5C：支持单帧重生成 Mock 版本，提高关键帧审阅页的交互完整度。
3. 阶段 6B：真实视频 Provider 暂缓到图片链路稳定后再做，避免成本和失败率过早拖慢 demo。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-09 补充：阶段 6B0 Veo 视频 Provider 框架已完成

当前状态更新：

- 阶段 6B0 已完成：视频生成不再是固定 `createMockVideo`，而是通过 provider 框架生成视频 draft，再由文件存储或 Prisma 存储统一落库。
- 默认路线仍是 `VIDEO_PROVIDER=mock`，确保课堂/演示环境不触发真实视频费用。
- `VIDEO_PROVIDER=veo` 当前只做配置解析、Veo prompt 构建、事件记录和安全 fallback；真实请求格式尚未确认前不会默认调用外部视频接口。
- `DreamAiStatus` 已扩展 `video`，网页“模型状态”卡片可显示视频生成来源、provider、model、fallback reason 和事件类型。
- smoke 已新增坏 Veo 配置验证：缺少真实 endpoint/key 时仍能生成本地占位视频，并在状态中记录 `real_video_generation_skipped_or_failed_fallback_mock`。

当前可演示链路：

```text
Home -> Record text dream -> Detail -> Generate keyframes -> Confirm start/middle/end -> Generate video -> AI status shows video provider/fallback
```

下一步建议：

1. 如果要继续真实视频方向，先拿到供应商对 Veo 的具体请求格式，再做一次受控单条生成测试。
2. 如果要提高当前 demo 体验，优先做阶段 5C 单帧重生成，降低真实图片或视频不满意时的重跑成本。
3. 真实视频仍保持显式开关，不作为默认演示链路，避免慢、贵、不稳定影响基础 demo。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-09 补充：阶段 5C 单帧重生成已完成

当前状态更新：

- 已新增 `POST /api/dreams/:dreamId/keyframes/:frameType/regenerate`，支持单独重生成开场、转折或结尾关键帧。
- 重生成会创建新版本，不覆盖旧版本；同一组里保留所有版本，用户可重新选择任意版本。
- 首次三帧生成仍保持原逻辑；单帧重生成只处理指定帧，避免重复调用三张图片。
- 关键帧审阅页现在按版本展示关键帧，并提供“重生成这一帧”按钮。
- smoke 已验证 start 帧重生成后保留 V1/V2，后续确认、视频占位、坏 Veo 回退和重启持久化仍通过。

当前可演示链路：

```text
Home -> Record text dream -> Detail -> Generate keyframes -> Regenerate one frame -> Compare versions -> Confirm selected versions -> Generate video
```

下一步建议：

1. 加 2-3 条样例梦境或“一键填入示例”按钮，减少课堂演示时手动输入成本。
2. 如果要继续真实视频，先确认供应商 Veo 请求格式，再做一次受控真实生成。
3. 如果要继续真实图片，优先使用单帧重生成入口做低成本测试，不要默认一次生成三张真图。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-08 补充：文本 LLM 重新配置通过

当前状态更新：

- 本地文本 LLM 已切回 `TEXT_PROVIDER=openai`，`TEXT_BASE_URL=https://right.codes/codex/v1`，`TEXT_MODEL=gpt-5.4-medium`。
- 极短 chat completion 探测返回 200，说明文本 API 连通；随后 `SMOKE_USE_REAL_LLM=1 demo:file:smoke` 也已通过。
- 这意味着文本生成已恢复到可用状态，后续网页 demo 可以把 `AI status -> Text LLM` 作为真实/Mock 识别依据。

当前建议：

1. 如果下一步继续调优，优先看文本生成时延和 prompt 质量，不要再改 provider 结构。
2. 真实图片仍然建议保留 `size=auto` + `quality=low`，避免回到慢或不兼容的尺寸。
3. 当前 demo 主线已经同时具备可用文本生成和可用旧图片 API，只需控制真实图片调用频率即可。

已验证命令：

```powershell
$env:SMOKE_USE_REAL_LLM='1'; npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-08 补充：旧图片 API 恢复可用参数

当前状态更新：

- 旧图片 API `https://api.openai-proxy.org/v1` + `gpt-image-2` 仍然可用。
- `IMAGE_SIZE=512x512` 在这条线路上会报最小像素预算错误；`IMAGE_SIZE=1024x1024` 则能进入真实生成，但等待时间过长，不适合当前 demo 节奏。
- 实测 `size=auto` + `quality=low` 后，单张图片请求可在约 32 秒内返回 200 和 `b64_json`，是当前更适合 demo 的参数组合。
- 后端已经补了 `IMAGE_QUALITY` 支持，本地 `.env` 也已切到 `IMAGE_SIZE=auto`、`IMAGE_QUALITY=low`。

当前建议：

1. 继续把 `gpt-image-2` 作为可选真实图片路径，但默认 demo 仍保留 mock，避免连续三帧出图拖慢演示。
2. 如果未来要做“真实图片三帧连续生成”演示，建议继续沿用 `size=auto` + `quality=low`，不要回退到 `512x512`。
3. 如果要进一步压缩等待时间，可以再做单帧重生成按钮，而不是默认一次出三帧。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-08 补充：Provider 连通性复检与状态可诊断性增强

当前状态更新：

- 文本接口当前可用：`https://right.codes/codex/v1` 的 `/models` 可访问，`gpt-5.5` 极短 chat completion 已返回成功，真实文本 smoke 已通过。
- 图片接口当前至少模型层可用：`https://api.openai-proxy.org/v1` 的 `/models` 可访问，`gemini-2.5-flash-image-preview` 存在于模型列表。本轮没有触发真实出图，避免额外图片费用。
- 已增强文本和图片 provider 的错误信息：后续如果失败，`AI status` 中的 fallback reason 会比 `fetch failed` 更具体，能看到安全的 host、model、timeout 或 HTTP 状态，不会显示密钥。
- 验证注意：`demo:file:smoke` 和 `$env:SMOKE_USE_REAL_LLM='1'; ... demo:file:smoke` 不应并行跑同一默认端口，否则会互相抢 `3105` 端口并造成误报。

当前建议：

1. 如果网页仍显示旧的 `fetch failed`，先重启 `demo:file:web` 或 API 进程，让它重新读取 `.env` 和新代码。
2. 真实图片下一步可以做一次受控单轮出图测试，但需要明确接受图片 API 费用和等待时间。
3. 阶段 5C 仍建议作为产品体验优先项：支持单帧重生成，避免真实图不满意时必须重走全流程。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
$env:SMOKE_USE_REAL_LLM='1'; npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-08 补充：Gemini 图片模型直连结论

当前状态更新：

- 已把图片 provider 切到 `https://right.codes/gemini/v1`，并确认 `gemini-3.1-flash-image-preview` 在 `/models` 列表里。
- 但实测 `POST /images/generations` 和 Gemini 原生 `generateContent` 都返回 `端点/gemini未开启模型gemini-3.1-flash-image-preview`，说明当前端点并没有真正开放这个图片模型。
- 这不是代码层 bug，所以不建议继续在这条线路上投入排查时间。

当前建议：

1. 先维持 demo 的 mock 图片路线，保证网页可演示和成本可控。
2. 如果一定要接真实图片，下一步应换一个已经确认对当前端点开放的模型，再做一次单轮验证。
3. 在模型未确认可用之前，不要把这条图片 API 作为 demo 默认路径。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-05-08 补充：文本 provider 切到 OpenAI 路线

- 本地 demo 的文本生成默认值已切到 `TEXT_PROVIDER="openai"`，并把 `TEXT_MODEL` 调整为 `gpt-4o-mini`，后续只需填写新的 OpenAI-compatible `base url` 和 `key`。
- 代码层已支持在 Anthropic / OpenAI-compatible 之间切换，不需要再为 provider 改逻辑。
- 下一步如果要继续推进，优先验证新 GPT API 的文本生成结果，再决定是否把它作为默认 demo 线路。

## 2026-05-08 真实 GPT 文本接口已验证

- 本地 `.env` 已接入新的 OpenAI-compatible 文本接口，实际验证时 `TEXT_PROVIDER="openai"`、`TEXT_BASE_URL=https://right.codes/codex/v1`、`TEXT_MODEL=gpt-5.5` 可正常工作。
- `SMOKE_USE_REAL_LLM=1` 的文件版 smoke 已通过，说明文本生成链路、分镜生成、视频占位与文件持久化仍然闭环。
- 下一步如果继续优化，优先方向是减少真实文本接口等待时间，或把 UI 上的 provider 状态展示得更清楚。

## 2026-05-08 真实梦境输入验证

- 已用真实梦境文本验证当前提示词和拆分逻辑，结果显示 LLM 能把“乡村道路 / 树 / 叶子变小鸟 / 飞走”拆成连续三幕，而不是随机三张图。
- 当前仍建议图片保持 Mock，先把“故事理解正确”作为文本链路的稳定目标，再决定是否切真图。

## 2026-05-08 手动网页走查完成

- 已用 Chrome 真实走通网页 demo 的完整闭环，确认网页端不是只有 API 可用，而是真的能从首页开始一路走到库页。
- 目前 demo 的可演示主线是稳定的：录入文本 -> 真实文本生成 -> 三幕关键帧 -> 确认关键帧 -> Mock 视频 -> 回到梦境库。
- 下一步如果继续优化，优先可做的是减少真实文本等待时间，或者把库页加载态提示得更清楚一些。

## 2026-05-08 LLM 状态展示完成

- 当前详情页和分镜页已显示 `AI status`，包括 Text LLM 与 Keyframe images 的来源、provider、model、fallback reason 和事件类型。
- 这能直接帮助判断问题来自真实 LLM、图片 provider、mock fallback，还是尚未开始生成。
- 下一步建议：如果仍觉得等待时间不可控，可以把同步生成改成后台 Job + 轮询状态，做到真正的 `running / succeeded / failed` 实时进度。

## 2026-05-08 图片模型连通性检查

- 图片供应商网络、鉴权和 `/images/generations` 路径都可达，不是完全连不上。
- 当前 `.env` 的 `IMAGE_MODEL=gpt-image-2` 不在供应商 `/models` 列表中，图片失败更可能是模型不支持。
- 下一步应优先更换到供应商列表里实际存在的图片模型，再做一次真实出图测试。

## 2026-05-08 图片模型名已更换

- 本地 `.env` 已把 `IMAGE_MODEL` 改为 `gemini-2.5-flash-image-preview`。
- 已确认该模型存在于供应商 `/models` 列表；下一步可以在用户确认后做一次真实出图测试。

## 2026-05-08 补充：分镜 fallback 修复与图片成本控制

当前状态更新：

- 已修复 fallback 分镜质量问题：当真实文字 LLM 超时或失败时，本地 fallback 不再只生成泛化的中段/结尾，而是从用户梦境原文中切分开场、转折、结尾三个片段。
- 已增加 storyboard-only LLM 补救路径：完整结构化生成失败后，会先尝试只让 LLM 生成三段关键帧分镜，再回退本地拆分。
- 真实图片默认尺寸从 `1024x1024` 降为 `512x512`，本地 `.env` 也已同步，当前 demo 出图成本和等待时间应降低。
- smoke test 已增加故事片段保真检查，避免后续重新出现“只有第一帧像梦境，后两帧是模板”的回归。
- 已新增文字 LLM Provider 切换：`TEXT_PROVIDER=anthropic` 或 `TEXT_PROVIDER=openai`，GPT 类接口使用 `TEXT_BASE_URL` / `TEXT_API_KEY`。

当前建议：

1. 后续新建梦境后再生成关键帧，才能看到新分镜逻辑；旧记录已有关键帧不会自动刷新。
2. 若要修复旧记录，需要做“单帧/整组重生成”能力，建议作为阶段 5C 优先推进。
3. 真实图片接口仍建议保持小图优先，等分镜质量稳定后再考虑更高分辨率。
4. 如果要切到新的 GPT API，只改 `.env`，不再需要改代码。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-04-27 补充：文本阶段分镜先行 + 关键帧按分镜生成

当前状态更新：

- 已把“故事拆解成 start/middle/end”前移到文本生成阶段：`dreamStructureSchema` 新增 `keyframeStoryboard` 并要求三帧时序递进。
- 真实与 Mock 文本链路都会产出三段分镜，关键帧生成会优先读取落库分镜，不再只靠同一份摘要拼接三帧提示词。
- 文件存储新增 `keyframeStoryboardJson`；Prisma 存储当前暂复用 `coverImagePrompt` 保存分镜 JSON，避免额外迁移阻塞。
- 已保留并增强真实图片 fallback：返回 `mixed` 时表示部分帧真实成功、部分帧回退 mock。
- 重新验证文件版 demo 全链路通过，包含文本生成、关键帧生成、确认、视频占位与重启持久化。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-04-27 补充：阶段 4A 真实关键帧图片 Provider 已接入

当前状态更新：

- 关键帧生成已支持 Provider 模式：默认 `IMAGE_PROVIDER=mock` 生成本地 SVG；设置 `IMAGE_PROVIDER=openai` 或 `openai-compatible` 后会尝试调用 OpenAI-compatible `/images/generations`。
- 真实图片生成复用 `OPENAI_BASE_URL` 和 `OPENAI_API_KEY`，并使用 `IMAGE_MODEL`、`IMAGE_SIZE` 控制模型与尺寸。
- 调用失败、未配置或未启用时自动回退 Mock SVG，避免 demo 中断。
- 文件存储和 Prisma 存储都已保存关键帧 `provider` / `modelName`，前端关键帧页也会显示来源。
- `demo:file:smoke` 默认强制 Mock 图片；只有 `SMOKE_USE_REAL_IMAGE=1` 时才允许测试真实图片路径，避免误产生图片费用。
- 已验证坏图片接口会回退 Mock，并记录 `real_keyframes_generation_failed_fallback_mock` 事件。
- 已补充图片 API 独立配置：关键帧图片生成优先读取 `IMAGE_BASE_URL` / `IMAGE_API_KEY`，避免覆盖文字 LLM 的 `OPENAI_BASE_URL` / `OPENAI_API_KEY`。

当前可演示链路：

```text
Home -> Record text dream -> Real/Mock text generation -> Detail -> Generate keyframes -> Real image if configured, otherwise Mock fallback -> Confirm 3 frames -> Generate mock video
```

下一步建议：

1. 如果要立刻看到真实关键帧，需要在本地 `.env` 填写 `IMAGE_PROVIDER=openai` 和可用 `IMAGE_MODEL`。
2. 阶段 4B：实现封面图生成闭环，让梦境库卡片更有视觉吸引力。
3. 阶段 5C：支持单帧重生成，方便用户替换不满意的关键帧。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
$env:SMOKE_USE_REAL_IMAGE="1"; $env:IMAGE_PROVIDER="openai"; $env:IMAGE_MODEL="bad-image-model"; $env:OPENAI_BASE_URL="http://127.0.0.1:9/v1"; $env:OPENAI_API_KEY="fake-key"; npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```

## 2026-04-27 补充：三关键帧故事拆分展示补全

当前状态更新：

- 已确认“故事拆分”不是完全缺失，而是生成链路已有 `keyframeStoryboard`，但 API 与前端只暴露 `caption`，导致用户看不到完整开场 / 转折 / 结尾描述。
- 关键帧返回类型已补齐 `visualNotes` 和 `prompt`，文件存储与 Prisma 存储都返回完整分镜摘要。
- 关键帧审阅页已改为“梦境三幕分镜”：每帧展示故事角色、简短说明、画面说明和图片生成提示词。
- LLM 分镜提示词已增强：要求 start / middle / end 是同一梦境故事的连续节点，避免三张图过于相似。
- `demo:file:smoke` 已新增三帧分镜字段和去同质化校验。

当前可演示链路：

```text
Home -> Record text dream -> Detail -> Generate keyframes -> 查看开场/转折/结尾完整分镜 -> Confirm 3 frames -> Generate mock video
```

下一步建议：

1. 优先做阶段 5C：单帧重生成，让用户可以替换不满意的一帧。
2. 真实图片 Provider 继续保留为可选能力，等模型名和供应商接口稳定后再作为 demo 默认路线。
3. 视频 Provider 仍建议等关键帧图像质量稳定后再接，避免高成本模型拖慢当前演示节奏。

已验证命令：

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/api typecheck
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
npm exec --yes pnpm@10.33.2 -- demo:file:smoke
```
