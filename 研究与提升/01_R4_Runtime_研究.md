# R4 Runtime 研究

## 研究对象

R4 runtime 是南柯一梦的固定游戏引擎。它不是每次由模型重新生成的代码，而是稳定承载所有梦境游戏的基础系统。

核心源头：

- `experiments/pixel-dream-runtime-r4/runtime/`
- `experiments/pixel-dream-runtime-r4/backends/canvas/`
- `experiments/pixel-dream-runtime-r4/capabilities/`
- `experiments/pixel-dream-runtime-r4/schema/`
- `experiments/pixel-dream-runtime-r4/compiler/`

线上页面使用镜像副本：

- `apps/r4-web/public/vendor/r4-runtime/`

镜像脚本：

- `apps/r4-web/scripts/sync-r4-runtime.mjs`

结论：不要直接修改 `public/vendor/r4-runtime`。如果要改 runtime，应改 `experiments/pixel-dream-runtime-r4` 的源头，再通过 web build 或 sync 脚本同步。

## 运行链路

线上 `play.html` 从 Supabase 读取梦境数据：

- `spec_json`
- `extension_source`
- `insights_json`

然后浏览器启动：

```text
spec_json + extension_source
-> createWorld()
-> createInput()
-> createGameLoop()
-> updateTimelines()
-> updatePlayerFormState()
-> updatePhysics()
-> updateDreamInsights()
-> updateVisualReactions()
-> updateCamera()
-> CanvasBackend.render()
```

本地 Draft Lab 也是同一套结构，只是从 `generated/[slug]` 读取 `spec.js` 和 `extension.js`。

## 核心模块

### `world.js`

职责：

- 创建当前世界。
- 管理 active scene。
- 管理实体表。
- 管理 flags。
- 管理 scene switch。
- 提供 layer order 和 parallax 默认值。

核心设计：

- `background`, `far`, `world`, `actor`, `effect`, `foreground`, `ui` 是固定绘制层级。
- layer 只影响视觉顺序，不影响碰撞。
- body 才决定碰撞。

### `loop.js`

职责：

- 每帧推进时间。
- 读取输入。
- 选择当前可交互对象。
- 触发 timeline。
- 更新 timeline、角色形态、物理、银色飘字、额外 capability、镜头、渲染。

交互选择逻辑比较关键：

- 玩家有一个扩大的 reach rectangle。
- 可见实体如果带 trigger 且与 reach 相交，就进入候选。
- 候选按距离、面积、中心距离、实体顺序排序。
- 更小、更近的可交互对象优先。

这说明后续生成时，交互锚点必须是画面上能被看见、能被接近的真实对象。隐藏触发区虽然技术上能跑，但体验会变差。

### `physics.js`

职责：

- 玩家左右移动。
- 跳跃。
- 重力。
- swim-zone 竖向控制。
- 垂直碰撞。
- one-way platform。
- 薄 solid 下穿兜底。

当前物理是轻量 2D 平台系统：

- 没有复杂刚体。
- 没有斜坡。
- 没有完整侧向碰撞。
- 碰撞主要是玩家从上方落到 solid 或 one-way platform 上。
- R4 collision surfaces 是 axis-aligned rectangle。

这套设计对 LLM 生成很友好，但它也意味着：

- 装饰物如果被写成 `solid`，会严重阻挡玩家。
- 旋转后的可走物体视觉上斜了，碰撞仍然是矩形。
- 上下层空间如果用 `solid` 封死，玩家就下不去。
- `one_way_platform` 应该用于薄平台、上层地面、可从上方站立但下方仍有意义的表面。

### `timeline.js`

职责：

- 启动 timeline。
- 按时间执行 tracks 和 events。
- tracks 支持 transform 和 visual 数值插值。
- events 支持 `enableBody`, `disableBody`, `setFlag`, `message`, `switchScene`。

关键限制：

- `move.to` 只能改 `x`, `y`, `width`, `height`, `rotation`。
- `visualTo` 只能改数值字段。
- 复杂状态需要通过 flag 和 extension drawer 表达。

### `canvas-backend.js`

职责：

- 按 render graph 绘制所有实体。
- 先尝试调用梦境自己的 `extensionSource` drawer。
- 如果 extension 没覆盖，再用基础 visual type 绘制。
- 绘制 HUD、debug、银色飘字。

画面质量的关键在这里：

- 基础 visual type 多是矩形、圆、线和少量语义图形。
- 真正高级、梦感、材质统一的画面主要靠每个梦自己的 `extensionSource`。
- 如果 extension 只是逐个对象画简单形状，画面就会像形状拼接。
- 如果 extension 有统一构图器，把一个场景作为整体来画，画面会明显更完整。

## 角色形态系统

当前 runtime 已经接入角色形态和运动配置：

- `human-default`
- `cat-small`
- `dog-small`
- `fish-small`
- `shadow-flat`
- `paper-thin`

运动配置：

- `platform-default`
- `platform-light`
- `platform-low`
- `float-dream`
- `swim-zone`

形态可以通过：

- 全局 playerForm。
- scene scope。
- flag scope。
- beat scope。
- temporary scope。

这说明角色系统不是孤立功能，而是已经进入 runtime 主链路。后续如果要让梦里身体变化更自然，应该从 DreamBrief 和 Bundle 层明确“何时身体变化、为什么变化、持续多久”，而不是在 runtime 里硬加随机变形。

## 移动端控制

线上播放页的触摸按钮不是另一套游戏逻辑。它们把触摸操作翻译成同一套键盘事件：

- 左：`A`
- 右：`D`
- 下：`S`
- 跳：`Space`
- 互动：`E`

这条设计是对的，因为后续维护只需要维护一套 input contract。

## 当前验证

已运行：

```text
node experiments\pixel-dream-runtime-r4\tests\smoke.mjs
```

结果通过，覆盖：

- runtime 基础 spec 校验。
- 样例世界物理落地。
- repeated trigger 顺序。
- 交互优先级。
- scene switch。
- one-way platform 下穿。
- player form 和 movement profile。
- 旧参考梦的表达流。
- Dream Script compiler 输出稳定性。

另一个检查：

```text
node experiments\pixel-dream-runtime-r4\tests\system-contract.mjs
```

当前失败点不是 runtime 行为，而是测试仍在检查薄 CLI wrapper `generate-r4-bundle.mjs` 是否直接包含 `extensionSource`。拆分后，相关内容已经在 `r4-bundle-engine.mjs`。这个断言需要后续更新，但不代表游戏引擎坏了。

## 当前判断

R4 runtime 当前是健康的。它的问题不是“不能运行”，而是它不会自动修复弱生成结果。

体验问题大多来自上游：

- DreamBrief 把梦整理得太薄或太说明化。
- Bundle 把多阶段梦压成一个场景。
- Bundle 把装饰物误写成 body。
- Bundle 的 extension 画法没有整体构图，只是逐对象绘制。

后续提升优先级：

1. 不优先大改 runtime。
2. 优先提高 DreamBrief 的自然梦稿质量。
3. 优先提高 Bundle 层对场景拆分、碰撞语义、extension 构图的约束。
4. runtime 只做少量兜底，比如继续增强错误物理体的保守处理，而不是扩大成复杂游戏引擎。

