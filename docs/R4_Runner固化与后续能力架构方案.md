# R4 Runner 固化与后续能力架构方案

## 1. 目标

把当前已经跑通的线上链路固化成一个可管理、可恢复、可扩展的最小架构，并为后续两个能力预留清晰位置：

- 绘画输入：用户可以用画面而不是文字开始一个梦。
- 银色飘字：玩家在游戏中交互时，看到与梦境解析对应的漂浮文字。

本方案的核心原则是：不因为新增能力而新增一套完整系统。Cloudflare 和 Supabase 仍是主系统，R4 runner 只做后台执行。

## 2. 当前已验证链路

```text
用户文本输入
-> Cloudflare Pages / Functions
-> DreamBrief LLM
-> Supabase dreams.status = queued
-> R4 runner 读取 queued
-> R4 生成 spec_json / extension_source
-> Supabase dreams.status = ready
-> Cloudflare play 页面读取并播放
```

已经通过 preview 验证：

- Cloudflare preview 可登录。
- `POST /api/dreams` 可调用真实 DreamBrief。
- Supabase 可保存 `raw_dream`、`normalized_dream`、`brief_json`。
- 外部 runner 可处理 `queued` dream。
- `play.html` 可读取 `spec_json` / `extension_source` 并试玩。

当前已知风险：

- R4 生成是 170s-355s 级长任务。
- 长请求偶发 socket closed，需要重试。
- Cloudflare Pages Function 不适合承载同步长时间 R4 生成。

## 3. 系统边界

### Cloudflare Pages / Functions

负责短请求和用户入口：

- 登录、注册、会话检查。
- 梦境输入页面。
- DreamBrief 调用。
- 写入 `dreams` 和 `dream_jobs` 的 brief 阶段状态。
- 梦境列表和播放页面。
- 读取 ready bundle 并启动 runtime。

不负责：

- 不直接运行 R4 长时间生成。
- 不持久轮询 queued dream。
- 不执行本地文件生成流程。
- 不承担复杂任务队列。

### Supabase

负责账号、状态和产物存储：

- `profiles` 保存用户展示信息。
- `dreams` 保存用户梦、DreamBrief、R4 bundle、后续 insights。
- `dream_jobs` 保存 brief / game / insights 三段任务日志。
- RLS 负责用户隔离。

不负责：

- 不运行 LLM。
- 不执行 R4 生成。
- 不保存浏览器不该直接写入的 `extension_source`。

### R4 Runner

负责后台生成执行：

- 读取 `queued` dream。
- 锁定一条 dream。
- 调用当前稳定 R4 生成器。
- 写入 `spec_json` / `extension_source`。
- 更新 `dream_jobs` 和 `dreams.status`。
- 失败时写入错误原因和可重试状态。

不负责：

- 不处理用户登录。
- 不做前端页面。
- 不绕过 Supabase 权限模型。
- 不修改 R4 prompt / validation / repair / runtime。
- 不接管 DreamBrief 逻辑。

一句话定义：runner 是后台工人，不是第三套产品后端。

## 4. 状态流转

第一版状态保持简单：

```text
draft/input
-> queued
-> game_running
-> ready
```

失败状态：

```text
queued/game_running
-> failed
```

建议补充的任务字段语义：

- `dreams.status`：给前端显示当前大状态。
- `dream_jobs.stage`：`brief` / `game` / `insights`。
- `dream_jobs.status`：`queued` / `running` / `succeeded` / `failed`。
- `dream_jobs.progress`：0-100 的粗粒度进度。
- `dream_jobs.input_json`：本次任务输入摘要，不含密钥。
- `dream_jobs.output_json`：耗时、slug、产物摘要、验证摘要。
- `dream_jobs.error_message`：失败原因短文本。

当前可先沿用已有表结构，不急着新增表。

## 5. Runner 固化的最小能力

第一阶段不做复杂平台，只把现有脚本变成可运维执行器。

### 5.1 单次执行

保留当前能力：

```text
node apps/r4-web/scripts/run-r4-online-flow.mjs --once --execute
```

用途：

- 手动处理一条 queued dream。
- 适合 preview 验收。
- 适合排查具体失败。

### 5.2 指定 dream 执行

保留当前能力：

```text
node apps/r4-web/scripts/run-r4-online-flow.mjs --dream-id <id> --execute
```

用途：

- 重试指定失败样本。
- 验证某个用户提交的梦。

### 5.3 循环执行

新增时应非常克制：

```text
node apps/r4-web/scripts/run-r4-online-flow.mjs --loop --interval-ms 10000 --execute
```

只做：

- 每隔固定时间找一条 `queued` dream。
- 成功处理后继续下一条。
- 没有任务时等待。
- 收到退出信号时停止。

不做：

- 不引入复杂调度系统。
- 不并发处理多条，除非后续确实需要。
- 不做多 runner 抢占，第一版先假设只有一个 runner。

## 6. 锁定与重试

为了避免系统变乱，runner 必须有明确的任务占用规则。

### 第一版锁定策略

读取一条 `queued` dream 后，立即写：

```text
dreams.status = game_running
dream_jobs.stage = game
dream_jobs.status = running
```

并记录：

- `started_at`
- `runner_id`
- `attempt`
- `slug`

如果当前表没有 `runner_id` / `attempt` 字段，第一版可先写入 `dream_jobs.input_json`，不急着改 schema。

### 失败策略

失败后写：

```text
dreams.status = failed
dream_jobs.status = failed
dream_jobs.error_message = <safe error summary>
```

对 socket closed / fetch failed 这类供应商或网络错误，允许手动指定 dream 重试。

自动重试第一版建议保守：

- 最多 1 次。
- 只针对明确的网络/供应商中断。
- validation 失败不自动重试，必须回报主窗口判断。

原因：validation 失败可能代表生成质量或协议问题，自动重试容易掩盖真实问题。

## 7. 绘画输入的位置

绘画输入不属于 R4 runner。它属于 DreamBrief 输入层。

目标链路：

```text
用户绘画 + 可选文字说明
-> Cloudflare 输入页面
-> 视觉/文本理解 LLM
-> 生成 r4-dream-brief-v2
-> dreams.status = queued
-> R4 runner
```

第一版建议：

- 输入页增加绘画 tab。
- 保存 `input_type = drawing`。
- `input_json` 保存绘画元数据、用户补充文字、视觉描述摘要。
- 不把原图塞进 Postgres。
- 如需保存原图，使用 Supabase Storage，字段只保存 storage path。

绘画输入产物必须和文本输入对齐到同一个下游契约：

```text
brief_json.schemaVersion = r4-dream-brief-v2
normalized_dream = 可喂给 R4 的自然段梦境描述
```

这样 R4 runner 不需要知道用户最初是文字还是绘画。

边界：

- 绘画输入不改 R4。
- 绘画输入不直接生成 `spec_json`。
- 绘画输入不直接生成漂浮文字。
- 绘画输入只负责把用户意图变成 R4-ready dream brief。

## 8. 银色飘字的位置

银色飘字不属于 DreamBrief，也不属于 R4 游戏生成本体。它是 R4 bundle ready 后的可选第三段生成。

目标链路：

```text
ready dream
-> insights runner 读取 raw_dream / normalized_dream / brief_json / spec_json 摘要
-> 生成 insights_json
-> runtime 播放时按交互锚点显示银色飘字
```

为什么放在 R4 后面：

- 飘字需要知道实际游戏里有哪些 entity、trigger、timeline。
- 如果只看用户原文，LLM 很难知道文字该挂在哪个物体上。
- R4 生成后的 `spec_json` 能提供真实可交互锚点。

第一版输入：

- `raw_dream`
- `normalized_dream`
- `brief_json`
- R4 game summary
- 可交互 entity 列表
- timeline / beat 摘要

第一版输出：

```text
insights_json = {
  schemaVersion: "dream-insights-v1",
  entries: [
    {
      anchorEntityId: "...",
      triggerBeatId: "...",
      text: "简短、直接、带一点梦的解释",
      tone: "silver"
    }
  ]
}
```

边界：

- 飘字不改 `spec_json`。
- 飘字不改 `extension_source`。
- 没有 `insights_json` 时游戏仍可正常玩。
- 飘字 runtime 是可选渲染层，不影响碰撞和交互。

## 9. 三段任务统一模型

未来完整链路可以统一成三段 job：

```text
brief    用户输入 -> DreamBrief
game     DreamBrief -> R4 bundle
insights R4 bundle -> 游戏内解析文字
```

前端进度条显示也按这三段走：

- 正在理解梦境。
- 正在生成梦境游戏。
- 正在生成梦境解析。

但执行上不要求三段都在 Cloudflare 内完成：

- `brief` 是短任务，可在 Cloudflare Function 中执行。
- `game` 是长任务，由 runner 执行。
- `insights` 预计中等任务，可先由 runner 执行，后续再评估是否放回 Cloudflare。

这样用户看到的是一条统一流程，工程上仍保持清晰分工。

## 10. 部署策略

### 当前阶段

```text
Cloudflare Pages preview
+ Supabase
+ 本地/指定机器 runner
```

适合：

- 课程展示前验证。
- 小规模测试。
- 质量迭代。

不适合：

- 多用户高并发。
- 无人值守生产。
- 大量长任务积压。

### 下一阶段

把 runner 固化成一个可启动、可停止、可观察的后台进程。

最低要求：

- 有固定启动命令。
- 有 `.env` / secrets 读取规则。
- 日志不打印 key。
- 单任务锁定。
- 失败写回 Supabase。
- 可以手动重试指定 dream。
- 进程退出不会破坏已有 ready bundle。

### 再下一阶段

如果需要无人值守，再考虑：

- Cloudflare Queue 只做任务通知。
- runner 仍可在更适合长任务的环境中执行。
- 或选择一个长期运行环境承载 runner。

不建议现在马上做：

- 不马上引入复杂消息队列。
- 不马上引入独立完整后端。
- 不马上做多 runner 分布式调度。

## 11. 风险与控制

### 系统数量变多

风险：Cloudflare、Supabase、runner 三者分散，难以管理。

控制：

- Cloudflare 只负责入口和播放。
- Supabase 是唯一状态源。
- runner 只通过 Supabase 取任务和写结果。
- 不让 runner 拥有额外业务数据库。

### 长任务不稳定

风险：供应商中断、socket closed、超时。

控制：

- 失败写回 `failed`。
- 网络类错误允许有限重试。
- validation 错误不自动重试。
- 每次记录耗时和错误摘要。

### 产物覆盖

风险：重试时覆盖已有 ready bundle。

控制：

- 如果 dream 已有 `spec_json` 或 `extension_source`，runner 默认拒绝生成。
- 重试只能针对无 bundle 的 failed dream。
- 强制覆盖必须另做人工命令，不作为常规路径。

### 绘画输入污染游戏生成

风险：画面理解不稳定，给 R4 的文本不够清晰。

控制：

- 绘画输入必须先归一化成 `r4-dream-brief-v2`。
- R4 runner 只认 `normalized_dream`。
- 绘画原图不直接进入 R4 prompt。

### 飘字影响游戏稳定

风险：解析文字生成失败导致游戏不能玩。

控制：

- `insights_json` 可选。
- ready bundle 不依赖 insights。
- insights 失败只影响飘字，不影响 `ready` 游戏播放。

## 12. 推荐实施顺序

### A. 先固化 runner

目标：让当前 preview 链路可重复运行。

验收：

- `--once` 可处理 queued。
- `--dream-id` 可处理指定 dream。
- 失败写回清楚。
- 不覆盖 ready bundle。
- 日志不含 key。

### B. 加 runner loop

目标：让小规模测试不需要手动一条条处理。

验收：

- 没任务时等待。
- 有任务时处理。
- 单任务执行，不并发。
- Ctrl+C 可退出。

### C. 接绘画输入

目标：绘画和文本最终都产出同一种 DreamBrief。

验收：

- `input_type = drawing`。
- `brief_json.schemaVersion = r4-dream-brief-v2`。
- `normalized_dream` 可直接喂 R4。
- R4 runner 无需改动即可处理。

### D. 接银色飘字

目标：ready 游戏可选生成 `insights_json`。

验收：

- insights 生成失败不影响游戏 ready。
- 成功后 runtime 显示银色飘字。
- 飘字绑定到真实 entity / beat。

## 13. 当前结论

现在不应该增加一套复杂新系统。

下一步最稳的是：

```text
保持 Cloudflare + Supabase 主架构
把 R4 runner 固化成一个小而专一的后台执行器
绘画输入继续归入 DreamBrief 输入层
银色飘字继续归入 ready 后的 insights 阶段
```

这能让后续功能增加，但系统边界不散。
