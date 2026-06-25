# R4 Bundle 研究

## 研究对象

R4 Bundle 是把一段整理后的梦境文本转成可运行游戏包的核心生成层。

关键文件：

- `experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs`
- `experiments/pixel-dream-runtime-r4/scripts/r4-bundle-core.mjs`
- `experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs`
- `experiments/pixel-dream-runtime-r4/compiler/compile-dream-script-to-r4.js`
- `experiments/pixel-dream-runtime-r4/schema/dream-script-schema.js`
- `experiments/pixel-dream-runtime-r4/schema/validate-r4.js`
- `experiments/pixel-dream-runtime-r4/schema/validate-r4-extension-source.js`

## 当前职责划分

### `generate-r4-bundle.mjs`

这是薄 CLI wrapper。

职责：

- 加载 dotenv。
- 解析 CLI 参数。
- 读取 provider、model、timeout、maxTokens、repairMode。
- 调用 `runR4BundleGeneration()`。
- 设置退出码。

它不再直接包含完整 prompt 和生成逻辑。

### `r4-bundle-core.mjs`

这是 Node adapter。

职责：

- 调用 worker-safe engine。
- 写入本地 artifact。
- 写 `prompt.txt`, `dream.txt`, `response.*.txt`, `bundle.json`, `dream-script.json`, `spec.json`, `extension.js`。
- 使用 Node 的 `node --check extension.js` 做本地 extension 语法检查。
- 生成 README 和 validation 报告。

这层依赖 Node 文件系统，不能直接放进 Cloudflare Worker。

### `r4-bundle-engine.mjs`

这是核心生成 engine。

职责：

- 构建 R4 bundle prompt。
- 调用 Responses 或 Chat API。
- 解析 JSON。
- 校验 Dream Script。
- 编译 Dream Script 到 R4 spec。
- 校验 R4 spec。
- 校验 extensionSource。
- 判断 authoring blockers。
- 必要时发起一次 repair。
- 返回最终 evaluation。

这是当前最关键的质量控制层。

## 输出结构

模型必须返回一个 JSON object：

```json
{
  "dreamScript": {},
  "extensionSource": "export const dreamCanvasExtension = { ... }; export default dreamCanvasExtension;"
}
```

`dreamScript` 负责：

- spaces。
- entities。
- transforms。
- physics bodies。
- trigger ids。
- beat timelines。
- flags。
- scene switches。

`extensionSource` 负责：

- 梦境局部绘制。
- 材质细节。
- 局部动画。
- 自定义 visual type。
- 梦中特有的画面表达。

这个划分是正确的，因为它避免 runtime 被每个梦污染。

## 生成链路

```text
normalizedDream
-> buildPrompt()
-> LLM initial response
-> parse JSON
-> validateR4DreamScript()
-> compileDreamScriptToR4Spec()
-> validateR4Spec()
-> validateR4ExtensionSource()
-> getBundleAuthoringBlockers()
-> if blockers: buildRepairPrompt()
-> LLM repair response
-> repeat validation
-> output bundle/spec/extension
```

## 当前 prompt 的强项

当前 bundle prompt 已经包含不少正确边界：

- 不允许 React、DOM、CSS、Phaser、计时器、网络、随机数、全局状态。
- 要求所有 dream-local drawing 锚定 entity rect。
- 明确 `dreamScript` 和 `extensionSource` 的职责。
- 明确 layer 和 parallax 如何表现。
- 明确 body 和 layer 分离。
- 明确 `solid` 与 `one_way_platform` 的语义区别。
- 明确 foreground 不能做大面积遮挡。
- 明确不要使用 renderer-only reference visual types 作为捷径。
- 明确自定义 visual type 必须由 extensionSource 绘制。
- 明确不要添加普通游戏任务、传送门、右侧出口。
- 明确每个 beat 要有可见、空间或物理响应。

这说明当前问题不是“完全没有约束”，而是部分约束还没有被足够硬地落实成失败条件，或者模型遵守了字面规则但仍然产生弱构图。

## 当前 blocker 机制

`getBundleAuthoringBlockers()` 会把部分错误或严重 warning 变成 repair 触发条件。

已覆盖的风险包括：

- Dream Script error。
- R4 spec error。
- Extension error。
- 小而弱的 trigger。
- 隐藏/debug-like trigger。
- beat 没有可见、空间或物理响应。
- enableBody 前没有对应可见对齐。
- 大 foreground/UI 遮挡边界内容。
- renderer-only visual type 被新 draft 直接使用。
- custom drawer 不按 rect anchoring。

这是目前稳定性的核心。

## 仍然薄弱的地方

### 1. 多阶段梦被压成单场景

当前 validator 会给 warning：

```text
spec has one scene with N timelines; if the dream changes place or viewpoint, prefer 2-3 playable scenes instead of compressing every phase into one scene
```

但这个 warning 不一定成为 blocker。结果是：技术上可运行，体验上看不明白。

典型表现：

- 一个画面里同时出现泳池、图书馆、车站通道、夜海、小孩。
- 玩家第一眼找不到主视觉。
- 画面像物件堆叠，而不是梦境推进。

后续建议：当单场景 timelines 较多，并且 dreamText 中存在明显阶段或地点变化时，应提升为更强的 authoring blocker。

### 2. extensionSource 容易逐物体绘制，而不是整体构图

当前 extensionSource 虽然被要求画自定义视觉，但模型常见做法是：

- 每个实体一个 drawer。
- 每个 drawer 画一个局部形状。
- 没有统一光线、材质、透视、遮挡和色彩系统。

结果就是“形状拼接感”。

后续建议：

- prompt 中应更明确区分两类 drawer：
  - `scene compositor drawer`：负责一个空间的整体构图。
  - `object detail drawer`：负责局部对象。
- 对复杂场景要求至少一个主 compositor，统一背景、光源、主要空间边界和主视觉。
- 将“相关实体共享 palette、scale、depth、material behavior”从软要求升级为更具体的自检。

### 3. 碰撞语义仍然容易被模型误读

虽然 prompt 已明确：

- 装饰物不要 body。
- 上层薄平台用 `one_way_platform`。
- true bottom ground / wall / sealed obstacle 才用 `solid`。

但模型仍可能把：

- 栏杆。
- 灯带。
- 影子。
- 书架影。
- 倒影。
- 台阶状装饰。

写成可碰撞实体。

后续建议：

- 在 Dream Script validator 中加强 body 风险检测。
- 对窄长、细线、低 alpha、effect/far/foreground 层的 body 给更强 warning 或 blocker。
- 对“非 ground 的 large solid 横跨可探索上下空间”给 blocker。

### 4. 可读性目前主要靠人工判断

现有 validator 能检测：

- low-level visual 比例过高。
- semantic visual type 太少。
- layer spread 弱。
- trigger 太小。
- foreground 太大。

但它不能真正理解画面是否美、是否高级、是否主次清楚。

后续建议：

- 增加生成后结构评分，不调用视觉模型也能先做静态检查：
  - 每个 scene 是否有 dominant anchor。
  - 每个 scene 是否有不超过 1-2 个主色系和 1 个强调色。
  - 每个 scene 是否至少有 background/world/actor/effect 的合理分布。
  - 每个 beat 是否修改主视觉对象或主空间关系，而不是只改小装饰。

### 5. repair 只能修结构，不一定修审美

repair 当前主要被 authoring blockers 触发，适合修：

- JSON 错。
- 引用 missing entity。
- extensionSource 不安全。
- trigger 不可读。
- body 没对齐。

但如果初稿“能跑但不好看”，repair 不一定触发。

后续建议：

- 增加“quality repair”模式，只在本地测试或人工确认时使用，不直接影响线上稳定流程。
- quality repair 不改梦意，只要求重排场景、主视觉、extension 构图。

## 重要边界

不建议在 Bundle 层做的事：

- 不把 runtime 代码塞进 extension。
- 不让 extension 使用 DOM、fetch、timer、random。
- 不让模型输出 Phaser 或 React。
- 不让模型直接改 runtime。
- 不让模型通过 generic platform 修复所有 reachability。
- 不让 repair 重写成普通游戏剧情。

建议在 Bundle 层强化的事：

- 场景拆分。
- 主视觉。
- extension 构图。
- 碰撞语义。
- 交互锚点。
- 可读性评分。
- blocker 分级。

## 当前判断

R4 Bundle 是当前体验质量最关键的一层。Runtime 保证能跑，DreamBrief 提供梦稿，但 Bundle 决定它最后像“梦境游戏”还是“物件拼图”。

后续如果要提升画面精致程度、可读性、剧情丰富度和配色美观度，应优先改 Bundle prompt 和 validators，而不是直接改 runtime。

