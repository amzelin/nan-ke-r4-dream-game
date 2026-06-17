# R4 DreamBrief 输入层接入推进计划

更新日期：2026-06-17

## 1. 定位

R4 DreamBrief 输入层位于用户输入和游戏生成之间。

它负责把用户的原始梦境材料整理成稳定的中间产物：

```text
用户文本 / 用户绘画
-> DreamBrief 输入层
-> R4 游戏生成
-> 漂浮文字解析生成
-> R4 runtime 播放
```

本层不生成游戏，不运行 R4 runtime，不负责角色形态系统，也不生成游戏内漂浮文字。

## 2. 合并原则

外部参考仓库：

```text
E:\ai programs\_external_repos\dream-recorder
```

只借鉴能力，不整体合并仓库。

可借鉴：

- 绘画输入的 canvas 交互思路。
- 绘画输入的关键词和补充说明。
- 视觉模型先把绘画转成文字描述的流程。
- `dreamBrief` 的 R4-ready dream paragraph 思路。
- `visualAnchors`、`interactionSeeds`、`capabilityHints`、`doNotInvent`、tags、mood、symbols 等字段。

不直接并入：

- 不搬 Express server。
- 不搬 localStorage 档案系统。
- 不接语音输入。
- 不把 MiniMax、Qwen、Baidu 等 provider 分散进 R4 Web。
- 不把 dream-recorder 的整套页面照搬进 `apps/r4-web`。

## 3. DreamBrief v2 契约

第一版统一中间产物：

```json
{
  "schemaVersion": "r4-dream-brief-v2",
  "inputType": "text",
  "rawInput": {
    "text": "",
    "drawing": null,
    "mode": "expanded"
  },
  "normalizedDream": "",
  "reading": {
    "summary": "",
    "interpretationText": "",
    "emotionalTone": [],
    "symbols": [
      {
        "name": "",
        "possibleMeaning": "",
        "sourceAnchor": ""
      }
    ]
  },
  "tags": {
    "mood": [],
    "scene": [],
    "symbols": [],
    "themes": []
  },
  "generationHints": {
    "visualAnchors": [],
    "interactionSeeds": [],
    "capabilityHints": [],
    "doNotInvent": []
  },
  "confidence": {
    "overall": 0.5,
    "inputClarity": 0.5,
    "generationReadiness": 0.5
  },
  "provenance": {
    "mode": "mock",
    "model": "mock-dream-brief-v2",
    "generatedAt": ""
  }
}
```

字段边界：

- `normalizedDream`：后续游戏生成 LLM 的直接输入。
- `reading`：用户页面展示的梦境解析。
- `tags`：归档、检索、列表展示。
- `generationHints`：后续游戏生成的轻量提示，不能变成模板规则。
- `provenance`：记录来源和模型，不参与游戏生成。

`reading` 不直接喂给游戏生成。后续漂浮文字生成也不复用 `reading` 原文，而应基于 DreamBrief 和游戏锚点单独生成。

## 4. 数据库存储

在现有 `dreams` 表上做最小扩展：

```text
input_type text
input_json jsonb
brief_json jsonb
```

继续使用现有字段：

```text
raw_dream          原始或合成后的用户梦境文本
normalized_dream   游戏生成 LLM 的直接输入
spec_json          R4 游戏 spec
extension_source   R4 dream-local extension
insights_json      后续游戏内漂浮文字解析
```

不把所有内容塞进 `normalized_dream`，因为它只应是游戏生成输入。`brief_json` 保存完整 DreamBrief，便于页面展示、标签、追踪模型来源。

不占用 `insights_json`，因为它属于后续“游戏内解析文字”产物。

绘画原图第一版不保存到 Postgres。第一版只保存绘画输入的元数据、关键词、补充说明和 mock/视觉描述。未来若需要保存原图，应使用 Supabase Storage。

## 5. API 分阶段

### 阶段 1-2：mock 文本闭环

实现：

```text
POST /api/dreams
```

行为：

```text
检查登录 JWT
-> 读取 text / mode
-> 生成 mock DreamBrief v2
-> 使用后端 service role 写入 dreams
-> status = queued
-> 返回 dream
```

本阶段不接真实 LLM，不生成游戏。

### 阶段 3：mock 绘画闭环

扩展 `POST /api/dreams` 支持：

```text
inputType = drawing
drawing = { keywords, userNote, imageMeta, mockVisionText }
```

仍然 mock，不接真实视觉模型。

### 阶段 4：真实 LLM 前边界检查

统一 provider/env：

```text
TEXT_API_KEY
TEXT_BASE_URL
DREAM_BRIEF_MODEL
VISION_API_KEY
VISION_BASE_URL
VISION_MODEL
```

所有 key 只存在 Cloudflare Functions 环境，不进入浏览器。

## 6. 前端第一版

`new.html` 第一版先支持文本输入：

- 默认扩充模式。
- 用户输入梦境文本。
- 提交后调用 `POST /api/dreams`。
- 成功后进入 `play.html?dreamId=...` 或返回列表。

`play.html` 在没有游戏 bundle 时显示：

- 状态。
- `normalizedDream`。
- `reading.summary`。
- `reading.interpretationText`。
- tags。
- 当前游戏生成状态。

绘画 tab 在后续阶段加入，不在本轮实现。

## 7. 验收

阶段 1-2 验收标准：

- 未登录不能提交。
- 登录后文本输入能创建 dream。
- 新 dream 属于当前用户。
- `dreams.html` 能看到记录。
- `play.html` 能显示 DreamBrief。
- `/api/dreams` 返回 200。
- `/api/dreams/:dreamId` 返回 `input_type`、`input_json`、`brief_json`、`normalized_dream`。
- 浏览器代码不包含 service role 或 provider key 名称。
- 不修改 R4 runtime、角色形态系统、V2/V3、游戏生成 prompt、生成脚本、generated 样本。

## 8. 当前实施范围

本轮只做：

1. 本计划文档。
2. DreamBrief v2 mock 生成。
3. Supabase 字段扩展 migration。
4. 文本输入 -> `POST /api/dreams` -> Supabase 保存。
5. 详情页展示 DreamBrief。

本轮不做：

- 绘画输入。
- 真实 LLM。
- 游戏生成。
- 漂浮文字生成。
- Supabase Storage。
- 语音输入。
- 公开分享或游客模式。

## 9. 当前执行确认

2026-06-17 本轮确认：

- 输入层默认使用 `expanded` 模式。用户只输入普通梦境文本时，第一层文本处理应先按更适合 R4 后续生成的方向整理，而不是默认忠实压缩。
- 本轮只开始第 1-2 步：计划文档、DreamBrief v2 契约、数据库字段、mock 文本整理、保存和展示闭环。
- 真实文本 LLM、绘画输入、游戏生成、漂浮文字生成都保持为后续阶段，不在这一轮混入。
- `insights_json` 继续保留给游戏内漂浮解析文字，不复用为 DreamBrief。
- 如果没有 `SUPABASE_SERVICE_ROLE_KEY`，本轮代码可以完成静态验证，但真实 `POST /api/dreams` 写入需要后端环境补齐该 key。

## 10. GPT-5.5 接入原则

2026-06-18 确认 DreamBrief 输入层进入真实 LLM 接入阶段。

第一版统一模型路线：

```text
R4_LLM_BASE_URL=https://right.codes/codex/v1
R4_LLM_API_KEY=<server-only secret>
R4_LLM_MODEL=gpt-5.5
R4_LLM_API_MODE=responses
```

原则：

- DreamBrief、后续 R4 游戏生成、后续漂浮文字解析都优先使用同一条 GPT-5.5 主路线；当前稳定路径以 `codex/v1` 为准，不使用旧的 `codex-pro/v1`。
- 不把 `dream-recorder` 里的 MiniMax、Qwen、Baidu 等多 provider 直接合入 `r4-web`。
- 浏览器只知道 Supabase publishable key，不知道 `R4_LLM_API_KEY`。
- `POST /api/dreams` 默认调用真实 DreamBrief LLM；如果 `R4_LLM_API_KEY` 或 `R4_LLM_BASE_URL` 缺失，应明确失败，不静默伪装成真实成功。
- mock DreamBrief 只保留给本地单元测试和开发诊断，不作为产品主路径。
- 本阶段仍不接 R4 游戏生成，不写 `spec_json`、`extension_source`、`insights_json`。
