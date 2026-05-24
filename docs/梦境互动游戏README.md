# 梦境互动游戏 README

## 2026-05-23 R4 当前主线

当前小游戏研发主线先切到 R4 System Gate：先完成稳定体系，再重新进入质量评分。

R4 相关入口优先读：

1. `docs/梦境互动游戏R4体系状态图.md`
2. `docs/梦境互动游戏RuntimeR4开发计划.md`
3. `experiments/pixel-dream-runtime-r4/README.md`

此阶段不继续堆样本，也不反复打磨单个梦。R4 Lab 主页面只保留系统烟测；照相馆、夜车海窗等 reference 只作为隐藏回归材料。

状态：当前入口文档
最后更新：2026-05-20

本文是“梦境文本 -> 像素横板互动游戏”这条产品线的阅读入口。现有梦境视频/Veo流程不归本文管理。

当前统一原则：

```text
自由表达 + 体验底线。
结构、场景数、结尾方式和世界回应形式都由梦决定；
但玩家触发后必须能看见、读懂并继续体验梦的回应。
```

“世界回应”可以是物体移动、物体变形、空间改写、背景动态、角色/群体行为、光影变化、控制体验变化、循环或明确的无法改变。它不是“物件按钮 -> 背景变化”的固定模板。

当前质量基线：

```text
active prompt: scripts/dream-game-prompt-pack.mjs
active candidate: 2026-05-20-runtime-v6.1-composition-core
saved baseline: 2026-05-19-runtime-v6.0-baseline
archive: scripts/dream-game-prompt-packs/
```

v6.0 baseline 已保存为可回退版本。v6.1 composition-core 是下一轮测试候选，只针对场景编排和梦核表达做轻量修正；v6.2.x 仍只作为实验归档。

v6.1 的“场景编排”不是要求更多场景，也不是把所有梦压成单场景。判断口径是：

```text
同一空间连续变化 -> 一个厚实主场景，用状态和动作推进。
真实地点变化/明确闪回 -> 保留多场景或多 level。
门、窗、镜、照片、水面等边界变成环境 -> 可以做短阈限视角，但必须保留来源空间证据。
循环/停滞梦 -> 可以没有传统结尾，但最终循环状态要能看懂。
```

## 0. 当前固定状态地图

```text
V = prompt 源文件 / 配方
run = 用某个 V 做的一次实验批次
dream = 某次 run 产出的具体 playable 样本
score = 用户试玩后的六项质量反馈
renderer = Base Renderer + 每梦 dream-renderer-extension
```

当前文件对应关系：

```text
V:
  scripts/dream-game-prompt-pack.mjs
  scripts/dream-game-prompt-packs/*.mjs

run:
  docs/generated/dream-game-evaluations/prompt-runs.json

dream + score:
  docs/generated/dream-game-evaluations/dreams.json

draft:
  docs/generated/dream-game-drafts/[slug]/

playable module:
  apps/mobile/src/game/generated/[slug]/

base renderer:
  apps/mobile/src/components/pixel-dream-renderer-v2.tsx

dream-specific renderer:
  apps/mobile/src/game/generated/[slug]/dream-renderer-extension.tsx
```

2026-05-20 已用当前 v6.0 baseline 真实跑过一次 3 梦 flow smoke：

```text
music-classroom-stair-keys-v60
freezer-snow-house-v60
hospital-drip-moon-v60
```

结论：

```text
主流程可以跑通：director -> game spec -> extension -> assemble -> build。
这 3 个样本已加入默认页面白名单并完成评分；本轮短板集中在场景编排和梦核表达。
直接 URL 可用于试玩 hidden/generated 候选。
一次 extension 请求出现 HTTP 524，使用 --resume 重跑失败阶段后成功；主流程仍保持 non-stream。
一次 generated spec 出现 object-level requiresFlag，已补 generator schema 校验，后续应在生成阶段提前拦截。
```

## 1. 先读顺序

1. `docs/梦境互动游戏文件结构规范.md`
   - 决定文件放哪里、哪些地方不能放、正式 playable draft 和草稿记录怎么区分。
2. `docs/梦境互动游戏当前阶段推进计划.md`
   - 决定当前开发阶段怎么把经验压缩进 runtime prompt pack，以及为什么采用“一次任务、少阶段、导演蓝图锁定”。
3. `docs/梦境互动游戏生成流程.md`
   - 决定 LLM 和程序怎么协作，主链路是 `generate_dream_game_job -> assemble_validate_build`；只在 fatal 或最高优先级问题时有限修一次。
4. `docs/梦境互动游戏PRD.md`
   - 决定产品目标、验收标准、非目标和风险。
5. `docs/梦境互动游戏经验库.md`
   - 沉淀 accepted/candidate 的判断经验，但不是模板库。
6. `docs/梦境互动游戏样本数据集.md`
   - 记录优秀参考、页面候选、回归反例、传输 fallback 和待修复样本，用于后续质量分析。
7. `docs/梦境互动游戏评测工作流.md`
   - 规定每次生成后如何记录、评分、更新 prompt 汇总、决定页面白名单和经验沉淀。
8. `docs/generated/dream-game-evaluations/`
   - 保存每个梦的用户输入、prompt 版本、评分、分类，以及 prompt 版本的产出汇总。
9. `docs/梦境互动游戏渲染配方.md`
   - 提供构图、图层和画面变化参考，不决定主协议。
10. `docs/梦境互动游戏工作日志.md`
   - 记录推进过程和关键决策，避免忘记历史。

早期文档 `docs/像素梦境游戏制作流程.md` 和 `docs/像素横板梦境游戏原型.md` 只作历史参考，不作为当前主协议。

## 2. 当前运行结构

```text
docs/generated/dream-game-drafts/[slug]/
  -> docs/generated/dream-game-evaluations/dreams.json
  -> scripts/assemble-dream-game-bundle.mjs
  -> apps/mobile/src/game/generated/[slug]/
  -> apps/mobile/src/game/generated/validate-generated-manifests.ts
  -> apps/mobile/src/game/dream-game-registry.ts
  -> apps/mobile/app/pixel-dream.tsx
  -> apps/mobile/src/components/pixel-dream-renderer-v2.tsx
```

含义：

- `docs/generated/dream-game-drafts/[slug]/` 保存 LLM 草稿、评审和验证记录。
- `scripts/assemble-dream-game-bundle.mjs` 把 DreamGameBundle 装配成固定 generated 模块，并刷新 generated manifest 列表。
- `apps/mobile/src/game/generated/[slug]/` 保存正式可试玩模块。
- `apps/mobile/src/game/generated/validate-generated-manifests.ts` 汇总并校验 generated manifest。
- `apps/mobile/src/game/dream-game-registry.ts` 读取 generated manifest 和历史手写样例，再按当前白名单输出试玩页面入口；未入白名单的候选稿保留文件，不挂在默认页面上，但直接 URL 可以解析。
- `apps/mobile/app/pixel-dream.tsx` 是页面壳，不承载单个梦的业务逻辑。
- `PixelDreamRendererV2` 是稳定引擎和 Base Renderer，不随单个梦改。
- 每个梦自己的视觉细节、世界回应和 action label 进入 generated dream extension。

当前最小命令：

```bash
node scripts/assemble-dream-game-bundle.mjs docs/generated/dream-game-drafts/[slug]/input-bundle.json
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

## 3. LLM 允许生成什么

LLM 可以生成：

```text
docs/generated/dream-game-drafts/[slug]/
apps/mobile/src/game/generated/[slug]/manifest.ts
apps/mobile/src/game/generated/[slug]/game-spec.ts
apps/mobile/src/game/generated/[slug]/dream-renderer-extension.tsx
```

LLM 不应该修改：

```text
apps/mobile/src/components/pixel-dream-renderer-v2.tsx
apps/mobile/app/pixel-dream.tsx
apps/api/**
视频/Veo流程文件
README.md
.tmp/**
```

接入新梦时，优先使用 `scripts/assemble-dream-game-bundle.mjs`。装配器会写入 generated 模块、刷新 `generated/index.ts` 和 `validate-generated-manifests.ts`；`dream-game-registry.ts` 只读取 generated manifest，不再按单个梦手写注册项。

## 4. 当前迁移状态

当前 generated module 已成为新梦和测试候选的标准落点：

```text
apps/mobile/src/game/generated/[slug]/
docs/generated/dream-game-drafts/[slug]/
```

其中：

- `midnight-photo-studio`：accepted 质量标杆。
- `death-elevator-return-cabin-readable`、`school-giant-snow-tree-motion`、`night-bus-sea-window-runtime-v6` 等是当前页面优秀样本或重要对照样本。
- `assembler-smoke`、v6.1/v6.2.x/v6.2.3 系列等主要用于装配、prompt 或质量回归对照，不等于 accepted。
- `/pixel-dream` 页面不展示全部候选稿，只展示 `dream-game-registry.ts` 当前白名单。

仍在历史大 spec/fallback 中：

- `deepsea-mall`
- `paper-orchard`
- `rain-bus-stop`
- `saturn-highway`
- v1/legacy 原型

这些历史样例可以试玩，但新梦不应照着它们继续往 `pixel-dream-v2-spec.ts` 或 renderer 主文件里塞代码。
