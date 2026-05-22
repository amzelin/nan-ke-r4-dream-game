# Dream Game Evaluations

状态：梦境互动游戏评分数据库
最后更新：2026-05-22

这个目录保存“梦境文本 -> 可试玩小游戏”实验的评分数据。它不是 app 运行入口，也不是 prompt 本体。

当前已完成一次基础入库：

- `dreams.json` 已记录 50 个样本，其中包含当前页面可见样本、优秀参考、回归反例、broken 样本和隐藏候选。
- `prompt-runs.json` 已记录 13 个生成/参考批次，并把 active baseline、实验归档、回归批次、流程 smoke run、V3 诊断 run 和历史手工参考分开。
- 当前页面 15 个默认可见样本已由用户评分。当前趋势是：互动回应和动作过程相对更强，画面可读性、视觉精细度和场景编排仍是主要短板。
- 2026-05-20 新增 3 个 v6.0 flow smoke 页面候选，已完成试玩评分；该 run 的短板集中在场景编排和梦核表达。
- 2026-05-22 新增 V3 scale-anchor 样本评分，支持 0.5 分。
- 缺失来源已经补齐：可从 draft 恢复的使用原始 `sourceDreamText`，历史样本使用 `【重建摘要，不是原始输入】` 前缀，损坏样本使用 `【不可恢复】` 前缀。
- 未评分样本继续保持 `null`，不伪造平均分。

## 文件结构

```text
docs/generated/dream-game-evaluations/
  README.md
  scoring-rubric.md
  dreams.json
  prompt-runs.json
```

## 校验脚本

只读一致性检查：

```bash
node scripts/check-dream-game-evaluations.mjs
```

它只回答“数据库、prompt run、页面白名单和 generated 文件是否对得上”，不生成新梦、不修改评分、不改 prompt、不改 renderer。

检查范围：

- `dreams.json` 的 slug、分类、可见性、评分格式、文件路径。
- `prompt-runs.json` 的 runId、slug 引用、决策字段和已评分样本平均分。
- `apps/mobile/src/game/dream-game-registry.ts` 的页面可见列表和优秀标记。
- `apps/mobile/src/game/generated/**` 的 manifest/spec 基础关系。

脚本可能提示历史样本缺少 `userInput`，这是 warning，不会让检查失败。真正失败的是引用断裂、页面白名单和数据库不一致、平均分错误、文件路径不存在、优秀标记不一致等结构问题。

## 文件职责

- `scoring-rubric.md`
  - 评分项、1-5 分标准、分类规则。
- `dreams.json`
  - 每个梦境产物一条记录。
  - 记录用户原始输入、使用的 prompt 版本、生成文件、页面状态、用户评分和分类。
  - 如果原始输入已经丢失，`userInput` 必须用 `【重建摘要，不是原始输入】` 或 `【不可恢复】` 明确标记，不能冒充原始梦境文本。
- `prompt-runs.json`
  - 每个 prompt 版本或一次生成批次一条记录。
  - 记录它产出了哪些梦、平均评分、是否归档、是否提升为 baseline。

## 关系

```text
用户输入
-> rendererVersion / promptVersion / promptRunId
-> dream slug / generated files
-> user scores
-> classification
```

```text
promptVersion
-> generatedDreamSlugs
-> average scores
-> decision
```

## 版本命名

从 2026-05-22 开始，数据库解释版本时使用四层边界：

```text
R = Renderer，例如 PixelDreamRendererV2 / PixelDreamRendererV3。
P = Prompt Pack / 生成策略，例如 P6.0、P6.1、P3-scale-anchor。
C = Capability Contract，例如 C3-scale-anchor、C3-walkable-top-edge。
S = Sample，也就是 dreams.json 里的 slug。
```

字段对应：

- `rendererVersion` 对应 `R`，只记录运行时 renderer。
- `promptVersion` 对应 `P`。历史值如 `2026-05-19-runtime-v6.0-baseline` 保持不改，但应理解为 `P6.0` 的历史别名。
- `promptRunId` 对应一次生成批次，用来把多个 `S` 样本和一个 `P` 版本关联起来。
- `generatedFiles` 对应 `S` 的实际文件位置。
- `classification` 和 `scores` 只评价 `S` 的质量，不直接等同于 `P` 或 `R` 的质量。

新记录尽量不要把版本都塞进 slug。slug 只负责让页面和文件可定位；真正的 renderer、prompt、capability 信息放在字段和 notes 里。

## 更新规则

1. 每次生成新梦后，先在 `dreams.json` 增加记录，评分可先留空。
2. 用户试玩并打分后，补齐 `scores`、`classification`、`strengths`、`issues`。
3. 如果一批梦都来自同一个 prompt 版本，在 `prompt-runs.json` 更新该 prompt 的产出列表和评分汇总。
4. 只有多个样本稳定达到高分，才把 prompt 归档或提升为 baseline。
5. 不把失败样本删掉；失败样本用于分析退化原因。
6. 每次新增样本、修改页面白名单、修改分类或更新评分后，运行：

   ```bash
   node scripts/check-dream-game-evaluations.mjs
   ```

## 不存放

这里不存：

- app 可运行源码。
- prompt 源码。
- 截图和临时测试结果。
- 视频/Veo 链路数据。

可运行源码仍在：

```text
apps/mobile/src/game/generated/[slug]/
```

prompt 源码仍在：

```text
scripts/dream-game-prompt-pack.mjs
scripts/dream-game-prompt-packs/
```
