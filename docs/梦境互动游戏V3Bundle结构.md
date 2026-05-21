# 梦境互动游戏 V3 Bundle 结构

状态：Phase 6.4 主流程收束版  
最后更新：2026-05-21

本文只说明 PixelDream Renderer V3 的生成产物结构。它不替代旧 v2 stable 的 `DreamGameBundle`，也不修改视频/API/App 壳。

## 1. 位置边界

V3 生成链路使用独立目录：

```text
docs/generated/dream-game-v3-drafts/[slug]/
  input-bundle.json
  source/
    game-spec.ts
    dream-renderer-extension.tsx

apps/mobile/src/game/generated-v3/[slug]/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

旧 v2 stable 继续使用：

```text
docs/generated/dream-game-drafts/[slug]/
apps/mobile/src/game/generated/[slug]/
```

两条路径不能混用。V3 实验不改 `scripts/generate-dream-game-bundle.mjs` 和 `scripts/assemble-dream-game-bundle.mjs`。

## 2. DreamGameV3Bundle 输入

`scripts/assemble-dream-game-v3-bundle.mjs` 接收的最小输入结构：

```json
{
  "slug": "example-v3-dream",
  "id": "example-v3-dream-lab",
  "label": "示例 V3 梦境",
  "status": "candidate",
  "aliases": ["example-v3-dream"],
  "sourceFiles": {
    "gameSpec": "source/game-spec.ts",
    "extension": "source/dream-renderer-extension.tsx"
  },
  "notes": {
    "promptVersion": "2026-05-21-v3-prompt-skeleton",
    "capabilityVersion": "v3-capability-min-2026-05-21"
  }
}
```

也可以使用内联字段：

```json
{
  "gameSpecSource": "import type ...",
  "extensionSource": "import type ..."
}
```

但常规流程优先使用 `sourceFiles`，因为更容易审查、修复和归档。

## 3. game-spec.ts 约束

`game-spec.ts` 必须：

- 导入 `PixelDreamV3GameSpec`。
- 导出 `export const gameSpec: PixelDreamV3GameSpec = ...`。
- 设置 `rendererVersion: "v3"`。
- `id` 必须等于 bundle 的 `id`。
- 同一核心空间中的阶段变化优先用 flag、对象状态和可走/遮挡几何表达。
- 只有真实地点变化才使用 `exit.nextLevelId`。

V3 关键字段：

- `walkableZones`：可见物体变成可走空间时使用，碰撞区域必须和视觉表面一致。
- `occludingFrames`：门、窗、车厢、电梯、镜面、屏幕等边界内外关系使用。
- `objects[].interaction.triggerFlag`：让 extension 可以通过 `activeFlags` 和时间 helper 做动作过程。

## 4. dream-renderer-extension.tsx 约束

`dream-renderer-extension.tsx` 必须：

- 导入并导出 `DreamRendererExtension`。
- 设置 `gameId` 等于 bundle 的 `id`。
- 只实现当前梦境的 scoped object sprite、effect 或 action label。
- 可以使用 V3 helper：`v3Progress`、`v3Phase`、`v3Loop`、`V3OccludingFrame`、`V3DriftingMotes` 等。
- 不修改 App 壳、registry、Base Renderer、视频/API链路。

extension 的核心职责不是堆特效，而是把 director 已经确定的表达落成可读画面：

- 主体动作有过程。
- 特效绑定主体或空间边界。
- 可走表面和画出来的物体对齐。
- 门窗/车厢/电梯内部动画不穿帮。

## 5. Prompt 组装顺序

V3 使用渐进披露：

```text
梦境文本
  -> director 自由理解，不读能力卡
  -> gameSpec prompt / extension prompt 注入短版 V3 工程契约
  -> LLM 输出 source/game-spec.ts 和 source/dream-renderer-extension.tsx
  -> assemble-dream-game-v3-bundle.mjs 装配到 generated-v3
```

注意：完整能力卡文档只给人类维护和研发使用；LLM 默认不再接收动态选择出来的能力卡。这样减少流程复杂度，也降低“看了样本就照着做”的模板化风险。

当前短版 V3 工程契约：

```text
V3 继承 v2 的 director lock、heroCompositor 和 flagAge 动画纪律。
V3 吸收 Phaser 式底层能力：更明确的碰撞/可见表面对齐、单向平台、drop-through、frame 遮挡、timeline 动作、主体绑定特效和 debug overlay。
可见可走表面和碰撞一致。
门/窗/车厢/电梯/镜面等边界内动画不能穿帮。
互动后的主变化要有过程，除非梦本身就是跳切。
特效绑定主体或空间边界，不套统一滤镜。
比例由梦境叙事决定，重要物体要有尺度参照。
真实地点变化才切 level，同一空间状态变化用 flag。
```

重要纠偏：

- `geometryAnchors` 不是 `heroCompositor` 的替代品。它只负责对齐 visible / hotspot / exit / walkable / frame / effect。
- `occludingFrames` 不是主视觉。门、窗、车厢、电梯、照片、画框等仍然需要一个可读的空间系统，通常由 compositor 负责。
- `walkableZones` 不是剧情。源物体变成可走空间时，必须先让源物体本身在 compositor/extension 中变形，再让 walkable 区域贴合它。
- `activeFlags` 是 v2 已验证的动作基础。V3 extension 不能只用 visibleWhenFlag 显示结果态，必须在主动作中用时间进度画出过程。
- Phaser 只作为能力来源和实验参照，不是 V3 bundle 的运行时依赖。V3 bundle 仍然输出 `PixelDreamV3GameSpec` 和 `DreamRendererExtension`。

Phase 6.3 当前只做到 prompt 组装烟测：

```bash
node scripts/build-dream-game-v3-prompts.mjs --director docs/generated/dream-game-v3-drafts/_smoke/mock-director.json
```

该命令只写：

```text
.tmp/dream-game-v3-prompt-smoke/[slug]/
  bundle-skeleton.json
  v3-contract.json
  game-spec.prompt.md
  extension.prompt.md
  prompt-smoke-report.json
```

它不调用 LLM，不写 `generated-v3`，不注册页面。

## 6. 后续使用

当前 V3 主流程已经补齐自动 director 入口：

```text
用户梦境文本
  -> scripts/generate-dream-game-v3-director.mjs
  -> scripts/build-dream-game-v3-prompts.mjs
  -> scripts/generate-dream-game-v3-bundle.mjs
  -> scripts/assemble-dream-game-v3-bundle.mjs
```

`generate-dream-game-v3-director.mjs` 只写：

```text
docs/generated/dream-game-v3-drafts/[slug]/director.json
.tmp/dream-game-v3-director/[slug]/
```

`generate-dream-game-v3-bundle.mjs` 仍然只写 draft source 和 generation report；`assemble-dream-game-v3-bundle.mjs` 才把 draft 转成 `apps/mobile/src/game/generated-v3/[slug]/`。

V3 候选通过试玩和评分后，再写入样本数据库；失败样本只进入问题分析，不写成正向经验。

如果某个 V3 产物通过试玩和评分，再写入样本数据库；失败样本只进入问题分析，不写成正向经验。

## 7. geometryAnchors 与 V3 对齐边界

V3 bundle 允许 `PixelDreamV3LevelSpec.geometryAnchors`。它不是剧情模板，也不规定梦必须怎么变化，只负责工程对齐。

使用原则：
- 一个关键空间对象可以有一个 anchor：门、窗、画框、电梯轿厢、车窗、巨物、可走路径、出口、主 compositor。
- 如果可视物体、互动热点、出口、可走区域、遮挡 frame、effect 表达的是同一个对象或同一条路径，它们应该引用同一个 `anchorId`。
- anchor 只表达坐标和语义角色，不替代 extension 绘制。画面仍由 LLM 根据梦境内容自由实现。

必须避免：
- 可见楼梯在一边，`walkableZones` 在另一边。
- frame 画在窗户上，effect 跑到窗户外。
- exit 的触发点偏离可见门框/路径。
- 高处墙面物体没有可触达的接触点，导致玩家站在地面无法交互。

extension 定位规则：
- `context.helpers.rect(...)` 只返回 `top/left/width/height`，不包含 `position`。
- 使用它定位 wrapper 时，必须同一 style 数组/对象中包含 `{ position: "absolute" }`。
- 子元素在 wrapper 内通常使用 object-local 坐标，避免再套一次 world x/y。

当前校验：
- 缺失 `anchorId` 引用会 fatal。
- 明显错位会 warning。
- dream-specific sprite/effect 没有 renderer/base handler 会 fatal。
- `helpers.rect` wrapper 没有 absolute 定位会 fatal。
