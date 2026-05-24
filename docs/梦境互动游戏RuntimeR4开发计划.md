# 梦境互动游戏 Runtime R4 开发计划

## 2026-05-23 更新：R4 System Gate 完成

当前阶段的 R4 体系收束已完成。后续不再继续为了“收束”而加规则；只有发现破坏 runtime/compiler 边界的真实 bug 时，才回到 System Gate 修复。

本阶段已验收：

```text
runtime core 固定
Dream Script -> R4GameSpec 编译链路稳定
capabilities / custom-effects / effect-packs 边界清楚
R4 Lab 只展示系统烟测
system-contract / smoke / UTF-8 / mobile build 通过
```

当前不进入质量评分轮，不把夜车海窗、照相馆或其他 reference 当作主线继续修。它们只作为隐藏的回归诊断材料。

详见：`docs/梦境互动游戏R4体系状态图.md`

状态：R4 System Gate 完成；下一步进入小规模 Authoring Proof，用 1 个强梦核验证“LLM 生成 Dream Script -> compiler -> R4 Lab 试玩”的完整产品路径
最后更新：2026-05-23

R4 是一次较大的架构升级，不是继续给 R3 View renderer 打补丁。

R4 的目标：

```text
PixelDream Runtime R4 = Phaser 级游戏世界结构 + LLM 可生成的梦境游戏协议
```

核心判断：

- 我们的目标不是让画面表面“像 Phaser”，而是让底层达到 Phaser 级结构：统一坐标、统一物理、统一动画时钟、统一渲染层级。
- 我们的产品特点是让 LLM 写出稳定运行的梦境小游戏；因此 R4 必须同时解决“游戏 runtime 是否像游戏”和“LLM 是否能写对”。
- R4 可以选择性继承 R2/R3 的数据、样本、评分、prompt 经验和 spec 思路，但不能为了继承而继续困在 React Native View 拼装式游戏里。
- 开发先隔离，不破坏 V2 stable、现有 V3 generated、评分数据集和主试玩页。

## 1. R4 架构视角

Phaser 给我们的启发不是 API，而是游戏世界组织方式：

```text
Game Loop
-> Input
-> Physics / Collision
-> Timeline / Tween
-> Scene / Entity State
-> Camera
-> Render Graph / Depth
-> Debug Overlay
```

R4 应拆成三层：

```text
Dream Authoring Layer
  LLM 优先生成 Dream Script：空间、物体、交互节拍、梦境变化

PixelDream Runtime Core
  world coordinate / entity / collider / trigger / timeline / camera / render layer / debug

Renderer Backend
  先做隔离实验；可选择 canvas / Phaser-like / RN adapter
```

R4 的关键不是先决定最终用不用 Phaser，而是先确保我们有自己的 runtime core 语义。Renderer backend 可以变，但 LLM 面向的游戏协议不能乱。

R4.4A 的当前修正判断：

```text
用户梦境
-> LLM Dream Script / Director
-> Dream Script Compiler
-> R4GameSpec
-> Runtime Core
-> Canvas/未来 backend
```

原因：
- 之前直接让 LLM 写 `R4GameSpec`，会让模型同时处理实体、碰撞、触发、timeline 字段和场景切换，结果容易变成工程表格，画面空、抽象、模板化。
- V2/V3 早期效果较好，是因为它们让模型更接近“梦境表达”，底层交互和渲染稳定性由已有系统承担。
- R4 仍然保留 Phaser 级 runtime 目标，但产品主路径不应要求 LLM 直接写底层 runtime 字段。
- `R4GameSpec` 仍然存在，作为 compiler 输出和工程诊断格式；但 LLM 面向的第一层应该是更高层的 Dream Script。

### 1.1 命名边界

为避免把 runtime、renderer、prompt 策略和样本混在一起，R4 阶段采用以下命名：

| 名称 | 含义 | 示例 |
|---|---|---|
| `R4.x` | Runtime 开发阶段/里程碑，只描述引擎和流程阶段 | `R4.3 app integration gate`、`R4.4 quality round` |
| `V2/V3` | 历史 renderer/generated 路线，不再用来命名 R4 runtime | `generated-v3`、`Renderer V3` |
| `v6.x` | 历史 prompt 策略版本，只用于旧 V2/V3 生成链路 | `runtime-v6.0-baseline` |
| `r4qN-*` | R4 quality round 的试玩样本 slug，不代表 prompt 或 runtime 版本 | `r4q1-station-umbrella` |
| `r4-protocol-YYYY-MM-DD` | R4 LLM authoring prompt/协议快照名 | `r4-protocol-2026-05-23` |

执行原则：
- 不把 `R4.4` 写进梦境 slug，除非它是阶段记录；样本 slug 用 `r4q1-*` 这类 round 标记。
- 不再用 `v6.0/v6.1` 指代 R4 prompt；`v` 保留给历史 prompt pack。
- 若未来 R4 prompt 需要版本化，使用 `r4-protocol-*` 或 `P4-*`，不要和 runtime 阶段号混用。

## 2. R4 具体结构草图

R4 的结构要具体到“开发时不会误回 View 拼装”，但不要提前锁死最终 backend。建议先按下面的中层结构实现。

### 2.1 最小目录边界

```text
experiments/pixel-dream-runtime-r4/
  runtime/
    world.ts          # world state, fixed coordinate, entity store
    loop.ts           # game loop, fixed/update/render tick
    input.ts          # keyboard/touch input -> action state
    physics.ts        # gravity, body integration, collision, one-way platform
    timeline.ts       # tween/timeline/flag age, all time-based changes
    render-graph.ts   # layer/depth/display list abstraction
    camera.ts         # camera follow, viewport, world-to-screen
    debug.ts          # entity/collider/trigger/layer/timeline overlay data
  schema/
    r4-game-schema.js # runtime-facing game protocol
    validate-r4.js    # static checks before runtime
    dream-script-schema.js # LLM-facing high-level dream script contract
  compiler/
    compile-dream-script-to-r4.js # Dream Script -> R4GameSpec
  scripts/
    generate-r4-dream-script.mjs # text API -> Dream Script -> compiled R4 spec draft
  backends/
    canvas/           # first likely lab backend
    phaser-lab/       # optional comparison backend, not product default
  samples/
    music-classroom-handmade/
```

这先放在 `experiments/`，目的是保护 V2/V3，不让 R4 早期实验污染主线。

### 2.2 Runtime Core 对象

LLM 不直接写 View，也不直接写 Phaser object。它描述的是 runtime entity。

```ts
World {
  width: number
  height: number
  gravity: number
  scenes: Scene[]
  activeSceneId: string
}

Scene {
  id: string
  entities: Entity[]
  timelines: Timeline[]
  camera: CameraHint
}

Entity {
  id: string
  kind: "player" | "solid" | "platform" | "trigger" | "prop" | "effect" | "frame"
  transform: { x: number; y: number; width: number; height: number; rotation?: number }
  visual?: VisualSpec
  body?: ColliderSpec
  trigger?: TriggerSpec
  layer: RenderLayer
  children?: Entity[]
}
```

最重要的原则：

```text
visual、collider、trigger、debug 都从同一个 entity / transform 派生。
```

如果一个琴键变成台阶，不能有一个“画面琴键”和另一个“隐形平台”各自独立摆放。正确结构是：

```text
white-key-03 entity
  transform: 当前琴键位置
  visual: 白键像素块
  body: one_way_platform
  timeline: key_stair_raise 同时更新 transform 和 collider
```

### 2.3 每帧数据流

R4 每帧只走一条主流程：

```text
read input
-> update timelines / flags
-> update physics bodies
-> resolve collisions and triggers
-> update camera
-> build render graph
-> draw backend
-> draw debug overlay when enabled
```

这条链路必须由 runtime 拥有。单个梦的 custom code 可以提供视觉样式和 dream-specific timeline，但不能自己另起一套坐标、碰撞或时钟。

### 2.4 LLM 生成物边界

R4 的产品主路径期望 LLM 输出的是：

```text
Dream Script
  spaces
  dream objects
  interaction beats
  visible changes
  scene/space switches
```

而不是：

```text
React View tree
Phaser project
CSS layout
任意 setInterval 动画
底层 R4 body/trigger/timeline 字段表
```

Dream Script Compiler 负责把 Dream Script 转成 `R4GameSpec`，并保证 visual/body/trigger/timeline 能落到统一 runtime 结构。直接 LLM 写 `R4GameSpec` 暂时保留为诊断路径，用来测试协议边界，不作为主要产品路线。

LLM 可以表达特殊梦境，例如巨物、门缝、窗外世界、物体变形、循环空间、非现实运动；但这些表达先写成高层梦境动作，再由 compiler 落到 R4 的 entity / timeline / collider / layer 结构里。

### 2.5 Backend 关系

Renderer backend 只负责把 runtime 结果画出来：

```text
Runtime Core 计算世界
Renderer Backend 画 display list
UI/App 壳管理页面、选择梦、评分、描述
```

R4 可以先用 canvas backend，因为它更接近游戏画布，也更容易控制像素、camera 和 draw order。Phaser backend 可以作为对照实验，但不要让产品协议依赖 Phaser 私有 API。

### 2.6 Body / Display 一体化策略

最终目标是接近成熟引擎里的 body/display object 一体化：一个游戏对象同时拥有显示状态、物理状态、触发状态和调试信息。

但 R4 必须考虑 LLM 是否能稳定写出来。因此分三层推进：

| 层级 | 描述 | 何时使用 |
|---|---|---|
| R4.1 single-entity binding | 一个 `Entity` 只有一个 `transform`，`visual`、`body`、`trigger`、`debug` 都从这个 transform 派生。 | 默认层级，LLM 最容易稳定生成。 |
| R4.x attached-part binding | 一个主体 entity 可以有少量 child / attachment，例如琴键属于钢琴、门缝属于电梯门，但每个可碰撞 part 仍有自己的 entity transform。 | 当梦境需要对象内部部件参与碰撞或触发。 |
| future backend-native binding | backend display object 和 physics body 进一步合并，接近 Phaser/引擎内部对象。 | 等 LLM 协议稳定后再考虑，不作为 R4.1/R4.2 前提。 |

当前执行原则：

```text
先让 LLM 写稳 single-entity binding，
再逐步开放 attached parts，
不要一开始要求它理解完整引擎对象模型。
```

Validator 必须禁止 LLM 在 `body` 或 `trigger` 里再写一套独立坐标。只允许：

```text
entity.transform = 唯一位置和尺寸来源
entity.visual = 如何画
entity.body = 如何碰撞
entity.trigger = 如何触发
```

## 3. 选择性继承

继承：

| 内容 | 原因 |
|---|---|
| V2/V3 优秀样本 | 作为质量参照，不让新 runtime 只会技术演示 |
| 评分数据库 | 后续仍用用户评分判断版本质量 |
| dream description / generated draft 记录 | 保留梦境输入、产物和版本关系 |
| director lock / heroCompositor / flagAge 经验 | 这些是生成纪律，不绑定 View renderer |
| debug overlay 思路 | R4 更需要可视化坐标、碰撞、触发和层级 |

不强制继承：

| 内容 | 原因 |
|---|---|
| React Native View 作为主游戏世界 | 容易回到 UI 拼装结构 |
| extension 自由写任意 View/CSS 位置 | 会破坏统一坐标、统一物理和统一层级 |
| 旧 V3 的能力清单式 prompt | 容易模板化，导致梦境变成能力展示 |
| 固定右侧出口、无源平台、通用粒子 | 已被用户反馈为偏离目标 |

## 4. LLM 写作边界

R4 不能要求 LLM 直接写完整 Phaser 工程，也不能让 LLM 随便写网页组件。

R4 期望 LLM 生成的是受 runtime 约束、但不贴近底层实现的 Dream Script：

```text
Space
DreamObject
InteractionBeat
VisibleChange
Movement / visual change / body enable / switch space
```

例如音乐教室不是让 LLM 写一堆 `View`：

```text
钢琴是主要物体
交互后白键从钢琴里伸出
白键变成可以站立的路
玩家走上白键靠近高窗
高窗打开并切到下一个空间
```

Compiler 再把这段脚本翻译成具体 `Entity / Transform / Collider / Trigger / Timeline / RenderLayer`。LLM 可以决定梦境表达，但 runtime 和 compiler 决定这些表达如何稳定运行。

### 4.1 局部定制效果边界

R4 允许保留 V2/V3 里“遇到特殊梦境就做天然表达”的优点，但不允许把单梦逻辑混进 core。

当前边界：

```text
runtime/        固定 core：物理、碰撞、相机、timeline、输入、渲染顺序
capabilities/  通用机制：例如玩家距离驱动视觉变化
samples/[dream]/custom-effects.js
                单梦局部定制：例如照相馆的照片显影和快门闪光
effect-packs/  被多个梦验证后才提升的共享表达包
```

`custom-effects.js` 是天然感的保留口，但必须满足：

- 只返回声明式 Dream Script 片段，例如 visual change、setFlag、reaction descriptor。
- 不直接访问 DOM、canvas、timer、physics、camera、input 或 runtime 内部状态。
- 不绕过 schema / compiler / validator。
- 不因为一个梦做得好就立刻放进 `effect-packs/`，避免把经验变成模板。

提升规则：

```text
单梦 custom effect
-> 在该梦中验证体验有效
-> 至少再被其他梦自然复用
-> 才整理成 effect-pack
```

## 5. 开发计划表

| 步骤 | 目标 | 产物 | 验证方式 | 是否进入下一步 |
|---|---|---|---|---|
| R4.0 checkpoint | 保存 R3/R3.2 当前成果，避免大改后回不去 | 本计划、工作日志、一次干净 commit/push | `git status`、UTF-8 检查、mobile build、push 成功 | 通过后才写 R4 代码 |
| R4.1 runtime lab | 在隔离目录做 Phaser 级 runtime core 最小闭环 | world/entity/collider/timeline/layer/debug/camera 的最小实现；默认 canvas backend；手写音乐教室参考样本 | 能看到统一 debug overlay；琴键视觉与 collider 同源；动作走统一 clock | 手感和结构明显优于 View 拼装才继续 |
| R4.2 LLM authoring protocol | 证明 LLM 能按 R4 协议写游戏，而不是写散乱 UI | R4 schema、短 prompt、validator、1-2 个 LLM 生成样本；第一版先不开放任意 code helper | 生成内容不直接写 DOM/View；能通过 schema/运行检查；可试玩 | LLM 写不稳则先收窄协议，不扩功能 |
| R4.3 app integration gate | 决定如何接回产品试玩页 | `/pixel-dream-r4` 或独立 R4 lab 页面；不破坏 V2/V3 | V2/V3 旧样本仍可打开；R4 样本可打开；构建通过 | 通过后再进入评分数据集流程 |
| R4.4A expression/compiler layer | 修复空洞单薄和 LLM 过度承担底层 spec 的问题 | 语义化 visual primitives、Dream Script schema/compiler、一个编译烟测样本、作品级 reference 与诊断 gate | compiler 保证视觉/碰撞/触发同源；reference 明显可读；R4 smoke/UTF-8/mobile build 通过 | 通过后才用 Dream Script 路径尝试质量轮 |
| R4.4B quality round retry | 用用户评分判断 R4 是否成为新主线 | 一轮 3 个梦，包含多场景、强主体动作、空间变形各一类 | 用户六项评分 + 问题归因；对比音乐教室、照相馆、夜车海窗 | 只有达到或接近优秀样本，才存档为 R4 baseline |

每一步只做当前目标，不提前塞复杂能力。若验证失败，先修当前层，不继续堆 prompt 补丁。

## 6. R4 第一轮验收标准

R4.1 的第一轮只看底层，不看大规模生成：

- 坐标统一：视觉、碰撞、触发、debug 框来自同一 world coordinate。
- 物理统一：玩家、平台、单向平台、下落、触发都由同一套 collision 系统判断。
- 时钟统一：门、琴键、粒子、光线、相机变化都由一个 game loop/timeline 推进。
- 层级统一：背景、中景、主体、玩家、特效、遮挡、UI 的显示顺序可解释。
- 可调试：按键能显示 entity/collider/trigger/layer/timeline 状态。
- 手感可信：移动、跳跃、站上平台、从下穿过、按下落下不能像 UI 拼出来的临时效果。

R4.2 的第一轮只看 LLM 能不能写对：

- LLM 生成结构化梦境游戏协议，不生成任意 UI 组件。
- LLM 可以表达特殊梦境，不被固定模板锁死。
- validator 能发现缺 collider、trigger 不可达、layer 缺失、timeline 没绑定 entity 等问题。
- 失败时能定位是协议、runtime、prompt 还是单个样本问题。

## 7. 当前不做

- 不立刻把 Phaser 接进正式 app。
- 不直接替换 V2/V3 旧样本。
- 不把 R4 prompt 写成大量能力卡清单。
- 不一次跑很多梦。
- 不为了继承旧文件而保留 View 拼装式游戏结构。
- 不让 LLM 直接写完整 Phaser 项目作为产品主路径。

## 8. 执行风险与修正

这份计划执行时最大的风险不是方向错误，而是自由度太大后又滑回旧问题。开工前按以下修正执行。

| 风险 | 修正 |
|---|---|
| backend 选择太早发散 | R4.1 默认 canvas backend。Phaser 只作为对照实验，不作为产品协议依赖。 |
| R4 schema 一开始过大，LLM 写不稳 | 第一版只开放 `World / Scene / Entity / Transform / Collider / Trigger / Timeline / RenderLayer / VisualSpec`。新能力必须等一个样本跑稳后再加。 |
| “可选 helper”变成 LLM 自由写代码 | R4.2 第一版不开放任意 code helper。先让 LLM 写声明式 spec；确实需要特殊视觉时，再设计受限 helper 接口。 |
| “明显优于 View 拼装”太主观 | R4.1 先用硬指标验收：同源 visual/collider、统一 clock、debug overlay、one-way platform 手感、camera/layer 可解释。 |
| 为了不继承旧结构而丢掉有效经验 | 继承经验和样本，不继承 View renderer 作为游戏世界底层。照相馆、音乐教室、夜车海窗继续作为质量参照。 |
| 代码一大改就难回退 | R4 每完成一个小阶段先检查并提交；不要把 R4.1、R4.2、接入页面混在一次改动里。 |

## 9. 下一步

当前已经完成 R4.1 runtime lab、R4.2 LLM authoring protocol 初验，并进入 R4.3 app integration gate。

R4.3 当前决策：

```text
暂不接正式 /pixel-dream，也不新增 /pixel-dream-r4。
继续使用 experiments/pixel-dream-runtime-r4 独立 lab 作为 R4 验证入口。
```

原因：
- R4 仍处于 runtime/protocol 验证阶段，画质和可理解度尚未达到可替换主线的水平。
- 独立 lab 能保护 V2/V3 和正式试玩页，避免实验代码污染主线。
- R4 lab 已能显示样本来源、阶段、用途和 validator 状态，足够支撑下一轮验证。

R4.3 收口验收：
- R4 lab 样本可打开。
- R4 smoke 覆盖所有 lab 样本。
- UTF-8 检查通过。
- mobile build 通过，确认 V2/V3/App 壳没有被 R4 实验破坏。

R4Q1 已证明 R4 还不能进入正式评分。下一步进入 R4.4A expression layer：

```text
先做一个作品级 R4 reference，
验证语义化 visual primitives、持续氛围、组合物体和互动过程，
再决定是否重跑 R4.4B quality round。
```

R4.4A reference 的验收不能只看“能跑通”。手作 reference 必须至少证明：

- 每个核心物体一眼可读，位置关系不靠 debug 才能理解。
- 场景有足够停留内容和空间层次，不只是能力演示色块。
- 可走/可交互区域和视觉对象保持同源。
- 互动后有可见动作过程和场景后果。
- 代码层 validator clean，smoke 覆盖 reference 主链路。

R4.4A 的 scene completeness gate 只作为开发期诊断，不作为评分，也不作为硬模板。它只提醒以下风险：

- 场景虽然实体很多，但主要由 `rect/circle/line` 低级图元堆砌，缺少可命名的梦中物体。
- 场景缺少氛围/材质层、前中后景层级或可见交互锚点。
- 多场景切换后的目标场景没有触发、动作或结尾反馈，容易变成“到达后空掉”。
- 触发 timeline 只有文字事件，没有可见/物理运动过程。

这个 gate 的边界是：指出“为什么薄”，不决定“梦必须怎么写”。如果梦本身需要极简、静止、循环或反常运动，可以保留 warning，由人类判断是否符合梦核。

R4.4A 还需要让 renderer 能力和 LLM authoring 协议保持同源：

```text
schema/r4-game-schema.js
  -> R4_SUPPORTED_VISUAL_TYPES
  -> generator prompt
  -> validator warning
  -> authoring contract
```

原则：
- 新增可复用 visual primitive 时，先加到 schema 的支持列表，再让 backend 绘制，再让 prompt 暴露给 LLM。
- semantic visual type 是绘画词汇，不是梦境模板；例如 `piano/whiteKey` 只在梦里需要钢琴或键盘空间时使用。
- 如果 LLM 生成了 backend 不支持的 visual type，validator 只给 warning，不硬卡；但该 warning 表示画面可能会退化成矩形，不能作为高质量样本。
- 粒子类表达使用可参数化 primitive，例如 `particleField`；方向、颜色、速度和形态必须服务于梦境物体本身，不能变成统一的“通用闪光特效”。
- 空间类表达优先使用 `framedOpening`、`roomInterior`、`walkableSurface` 这类组合 primitive，让门、窗、房间、画框、可站立表面成为空间系统，而不是单个图标或隐形碰撞块。
- 非地面可走 body 若只用 `none/rect/circle/line` 弱视觉承载，validator 应给 warning；这用于防止隐形平台和空气站立，不用于禁止梦境里的特殊支撑设定。

R4.4A 当前修正：

```text
rain-bus-expression-reference 作为工程诊断 reference 保留；
但它经过多轮补丁，不能继续当作品级 baseline。
R4.4A 需要新增 clean one-pass expression reference，
用一次完整构图验证表达层，而不是继续在旧样本上叠补丁。
```

这个 one-pass reference 的验收仍属于 R4.4A：
- 只验证作品级表达层是否可能成立。
- 不进入 R4.4B 生成评分。
- 不替换 V2/V3 主线页面。
- 不把其中的公交、雨夜、伞棚当模板；它只是检验“整体构图、同源交互、持续氛围、场景后果”能否同时成立。

## 10. 当前下一轮计划：R4.4B-hybrid

目标不是继续堆能力，而是验证新的混合边界是否真正能提升“天然感”：

```text
固定 runtime
-> 通用 capabilities
-> 单梦 custom-effects
-> Dream Script 编译
-> R4 Lab 试玩
```

本轮只做一个参考样本，不连续跑多梦，避免文件继续膨胀。

验收重点：

- 单梦 `custom-effects.js` 能表达梦境独有变化，而不是把梦强行套进公共模板。
- `custom-effects.js` 只返回声明式 Dream Script 片段，不直接碰 runtime、canvas、DOM、timer、physics。
- 页面注册表保持干净，只挂当前参考和烟测样本。
- 如果新样本失败，先记录原因，不立刻把失败补丁沉淀进 `capabilities/` 或 `effect-packs/`。
- 不碰 V2/V3，不接正式 app 页面。

本轮推荐样本方向：

```text
选择一个有明确空间、明确主物体、明确“靠近/触发后自然变化”的梦。
避免平台测试、右侧出口、通用粒子、固定楼梯。
优先做物体本身的变化：门缝、窗、镜面、照片、灯、纸、影子、水位、文字、人物动作。
```

样本修正记录：

- `mirror-letter-room-reference` 工程结构成立，但梦核太淡，只能作为结构烟测。
- R4.4B-hybrid 的质量验证不能使用弱题材；否则即使结构正确，也看不出天然感。
- 下一轮应使用强梦核样本，至少满足：
  - 一个一眼可读的主物体或主体，例如巨人、巨型星球、旧照相馆、公交车窗海面、电梯轿厢。
  - 一个明确动作过程，例如走近、转头、显影、海面上升、门缝打开、车辆驶来、烟进入楼缝。
  - 一个互动后改变场景关系的结果，例如进入暗房、窗外世界变近、车厢切到荒野、镜面变成通道。
## 2026-05-24 补充：R4 layer / camera / extension 锚定契约

R4 的目标不是只“画出横板画面”，而是要有接近 Phaser 的游戏世界组织方式。层级现在明确为：

```text
background  固定或近似固定背景，默认 parallax 0
far         远景，默认 parallax 0.28
world       可游玩中景，地面、墙、主物体、主要交互锚点默认在这里
actor       玩家尺度主体
effect      局部材质/光/天气/梦境运动
foreground 近景遮挡、框架边缘、玻璃、柱子、帘子、枝条、局部遮挡
ui          屏幕固定界面，不放梦境场景
```

关键边界：
- `foreground` 不是全屏壳层。它可以遮挡玩家，但必须是梦境需要的局部遮挡，而不是无意盖住人物和中景。
- 远景如果需要横板游戏式空间感，可以用 `far` 或显式 `entity.parallax < 1`。这不是强制模板，只在梦境有远近关系时使用。
- `extension.js` 必须从传入的实体 `rect` 推导绘制范围。不能直接用屏幕绝对坐标画梦境场景，否则会退回 UI 游戏：debug 框、相机、视差、触发区和可见图形会分离。
- 每个梦仍然可以有自己的 custom visual / effect；本次修正限制的是坐标和层级契约，不限制梦境内容。

新增验证：
- runtime/debug/backend 共用 `screenRectOf`，保证相机和 debug overlay 一致。
- validator 会提示大面积 foreground 和未使用 `rect` 的 custom drawer。
- generator prompt 现在要求 layer 语义、rect 锚定和前/中/远景关系，但不列具体梦境物体模板。
