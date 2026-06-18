# R4 Cloudflare 原生 Runner 可行性 Spike

## 1. 目的

验证 R4 生成是否可以收敛到 Cloudflare 内部执行，从而减少长期维护的系统数量。

目标不是马上替换已经跑通的本地 runner，而是判断是否能把最终架构收敛为：

```text
Cloudflare：前台 + API + DreamBrief + Queue runner
Supabase：账号 + 状态 + dream bundle 存储
```

如果成功，系统只保留 Cloudflare 和 Supabase 两个主要外部依赖。

## 2. 当前判断

Cloudflare 方向值得试，但不能把当前命令行 runner 原样部署上去。

原因：

- 当前 R4 runner 调用 `node apps/r4-web/scripts/run-r4-online-flow.mjs`。
- 该脚本再调用 `run-r4-generation-from-dream.mjs`。
- `run-r4-generation-from-dream.mjs` 使用 `spawnSync` 执行 `generate-r4-bundle.mjs`。
- `generate-r4-bundle.mjs` 使用 `node:fs`、`node:path`、`node:child_process`、`process.argv`、本地 `generated/` 和 `.tmp/` 目录。

这些都是 Cloudflare Worker / Queue consumer 不应依赖的本地 Node 能力。

正确方向是：

```text
把 R4 生成器拆成一个无文件系统、无 spawn、无 process.env 的纯 JS core
CLI runner 调这个 core
Cloudflare Queue runner 也调这个 core
```

这样不会出现两套 R4 生成逻辑，也不会让 Cloudflare 方案和本地方案分叉。

## 3. Cloudflare 可承载性

R4 生成目前实测约 170s-355s，偶发 socket closed 后需要重试。

Cloudflare Queue consumer 的时间窗口理论上适合做这个 spike，但仍需真实验证：

- Queue consumer 可以承载长于普通 HTTP 请求的后台任务。
- LLM 调用必须使用 `fetch`。
- 所有中间产物必须在内存里处理，或只把最终产物写回 Supabase。
- 不能依赖本地文件输出。

参考官方文档：

- Cloudflare Queues limits: https://developers.cloudflare.com/queues/platform/limits/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/

## 4. 不能直接搬迁的点

### 4.1 文件系统

当前 CLI 会写：

```text
experiments/pixel-dream-runtime-r4/generated/[slug]/
.tmp/r4-bundle-generation/[slug]/
```

Cloudflare runner 不能依赖这些目录。

Cloudflare runner 应只返回：

```text
{
  specJson,
  extensionSource,
  validation,
  authoringBlockers,
  generationReport
}
```

然后直接写入 Supabase。

### 4.2 子进程

当前 bridge 用 `spawnSync` 启动 R4 CLI。

Cloudflare runner 不能使用 `spawnSync`。

Cloudflare runner 必须直接调用 JS 函数：

```text
generateR4BundleCore({ normalizedDream, slug, llmConfig })
```

### 4.3 环境变量

当前 CLI 从 `process.env` 读：

```text
TEXT_BASE_URL
TEXT_API_KEY
TEXT_MODEL
TEXT_API_MODE
```

Cloudflare runner 应由 handler 显式传入：

```text
{
  baseUrl: env.R4_LLM_BASE_URL,
  apiKey: env.R4_LLM_API_KEY,
  model: env.R4_LLM_MODEL,
  apiMode: env.R4_LLM_API_MODE
}
```

core 不直接读 env。

### 4.4 语法检查

当前 CLI 用：

```text
node --check extension.js
```

Cloudflare runner 不能启动 Node 做 `--check`。

第一版替代方案：

- 继续使用 `validateR4ExtensionSource` 做安全检查。
- 对 extensionSource 做 `new Function` 语法检查不可用，因为 validation 禁止 Function，并且 Worker 内使用它会带来安全语义混乱。
- 第一版 Cloudflare runner 可以先不做 Node `--check`，但必须保留 extension validation。

这点需要单独验收：如果线上发现 extension 语法错误漏过，需要设计 Worker-safe parser，而不是恢复 `eval` / `Function`。

## 5. 推荐拆分

### 5.0 生成质量一致性红线

Cloudflare-native runner 的前提是生成质量完全可追踪、可复现、可调试。任何实现都必须满足：

- 只能存在一个 R4 bundle generation core。
- 本地 CLI runner 和 Cloudflare runner 必须调用同一个 core。
- 不允许复制一份 prompt 给 Cloudflare 单独维护。
- 不允许复制一份 validation / repair / authoring blocker 规则给 Cloudflare 单独维护。
- 不允许为了 Worker 兼容削弱 validation。
- 不允许改变 `normalized_dream` 喂给 R4 的方式。
- 不允许改变当前稳定线路：`https://right.codes/codex/v1` + `gpt-5.5` + `responses`，除非主窗口另行确认。

抽 core 后必须验证：

- 同一输入生成的 initial prompt 字符串一致。
- repair prompt 生成逻辑一致。
- Dream Script validation 一致。
- R4 spec validation 一致。
- extensionSource validation 一致。
- authoring blockers 规则一致。
- CLI 本地生成行为不被破坏。

如果无法证明这些一致性，本 spike 必须停止，继续使用当前外部 runner。

### 5.1 新增 R4 core 模块

建议从 `generate-r4-bundle.mjs` 抽出：

```text
experiments/pixel-dream-runtime-r4/core/r4-bundle-core.js
```

导出：

```js
export async function generateR4BundleCore(options) {}
export function buildR4BundlePrompt(options) {}
export function evaluateR4BundleText(text, options) {}
export function buildR4RepairPrompt(options) {}
```

core 允许：

- 调用 `fetch`。
- 调用 schema validation。
- 调用 Dream Script compiler。
- 返回结构化结果。

core 禁止：

- `node:fs`
- `node:path`
- `node:child_process`
- `dotenv`
- `process.env`
- `process.argv`
- 写 generated 文件。

### 5.2 保留 CLI runner

`generate-r4-bundle.mjs` 不再承载所有逻辑，而是变成适配器：

```text
读取 argv/env
调用 generateR4BundleCore
把结果写入 generated/.tmp
打印现有日志
保持现有命令行为
```

这样本地 R4 测试流程不丢。

### 5.3 新增 Cloudflare Queue runner

建议放在 R4 Web 范围内，但不要混入 Pages Function：

```text
apps/r4-cloudflare-runner/
```

职责：

```text
接收 dreamId queue message
读取 Supabase dream
检查 status/spec_json/extension_source
调用 generateR4BundleCore
写回 ready/failed
写 dream_jobs
```

它不提供用户 API，不负责登录，不做播放页。

## 6. 最小 Spike 步骤

### Step 1：只抽 core，不接 Cloudflare

目标：

- `generate-r4-bundle.mjs` 仍能跑。
- 本地 runner 仍能跑。
- R4 prompt / validation / repair 文本不改变。

验收：

- `node experiments\pixel-dream-runtime-r4\tests\smoke.mjs` 通过。
- `node experiments\pixel-dream-runtime-r4\tests\system-contract.mjs` 通过。
- `npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build` 通过。
- 用一条小 dream 跑本地 R4 生成，产物字段仍一致。

### Step 2：Cloudflare worker 只做 dry-run

目标：

- Worker 能读取 Supabase queued dream。
- Worker 能调用 core 的 prompt/evaluation 模块。
- 不真实调用 LLM。
- 不写 ready。

验收：

- Worker build 通过。
- Queue handler 能收到 dreamId。
- 返回 dry-run 记录。

### Step 3：Cloudflare worker 真实生成一条

目标：

- Queue handler 调 RightCode。
- 内存中完成 parse/validate/repair。
- 写回 Supabase ready/failed。

验收：

- 一条 300-400 字 dream 从 queued 到 ready。
- preview play 页面能读取并试玩。
- Supabase job 记录耗时、provider、model、错误摘要。

## 7. 成功标准

Cloudflare-native runner 只有在下面条件都满足时，才可以替代外部 runner：

- 不改变 R4 生成质量。
- 不改变 R4 prompt / validation / repair 语义。
- 不破坏现有 CLI 本地测试流程。
- 不依赖本地文件系统。
- 单条真实生成在 Cloudflare 时间窗口内完成。
- 失败能写回 Supabase。
- ready 产物能被现有 play 页面读取。

## 8. 失败标准

如果出现下面任一情况，应停止 Cloudflare-native runner，继续使用外部 runner：

- Worker 构建必须引入大量 Node polyfill。
- 生成耗时频繁超过 Cloudflare consumer 限制。
- extension 语法检查无法可靠替代。
- 为兼容 Worker 必须削弱 R4 validation。
- 必须复制一份独立 prompt，造成 R4 prompt 双轨。
- Supabase 写回和任务锁定变得更复杂。

## 9. 与后续能力的关系

### 绘画输入

绘画输入仍然在 DreamBrief 前面，不影响 runner：

```text
drawing -> r4-dream-brief-v2 -> queued -> runner
```

无论 runner 在本地还是 Cloudflare，绘画输入都不直接进入 R4。

### 银色飘字

银色飘字仍然在 ready 后面：

```text
ready bundle -> insights generation -> insights_json
```

如果 Cloudflare-native game runner 成功，后续 insights runner 可以复用同一 Worker 结构，但仍作为独立 stage，不混入 game 生成。

## 10. 当前建议

可以做 Cloudflare-native runner，但必须分两步：

```text
先抽 R4 core
再接 Cloudflare Queue
```

不要直接把当前 CLI runner 放进 Cloudflare。

下一轮最小开发任务应是 Step 1：抽出 R4 bundle core，并证明本地 CLI 和本地 runner 行为不变。
