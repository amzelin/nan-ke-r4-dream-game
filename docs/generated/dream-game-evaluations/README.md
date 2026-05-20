# Dream Game Evaluations

状态：梦境互动游戏评分数据库
最后更新：2026-05-20

这个目录保存“梦境文本 -> 可试玩小游戏”实验的评分数据。它不是 app 运行入口，也不是 prompt 本体。

当前已完成一次基础入库：

- `dreams.json` 已记录 25 个样本，其中包含当前页面 17 个可见样本、优秀参考、回归反例、broken 样本和隐藏候选。
- `prompt-runs.json` 已记录 9 个生成/参考批次，并把 active baseline、实验归档、回归批次和历史手工参考分开。
- 第一批 6 个优秀参考样本已由用户评分。当前趋势是：互动回应和动作过程相对更强，画面可读性、视觉精细度和部分场景编排仍是主要短板。
- 未评分样本继续保持 `null`，不伪造平均分。

## 文件结构

```text
docs/generated/dream-game-evaluations/
  README.md
  scoring-rubric.md
  dreams.json
  prompt-runs.json
```

## 文件职责

- `scoring-rubric.md`
  - 评分项、1-5 分标准、分类规则。
- `dreams.json`
  - 每个梦境产物一条记录。
  - 记录用户原始输入、使用的 prompt 版本、生成文件、页面状态、用户评分和分类。
- `prompt-runs.json`
  - 每个 prompt 版本或一次生成批次一条记录。
  - 记录它产出了哪些梦、平均评分、是否归档、是否提升为 baseline。

## 关系

```text
用户输入
-> promptVersion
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

## 更新规则

1. 每次生成新梦后，先在 `dreams.json` 增加记录，评分可先留空。
2. 用户试玩并打分后，补齐 `scores`、`classification`、`strengths`、`issues`。
3. 如果一批梦都来自同一个 prompt 版本，在 `prompt-runs.json` 更新该 prompt 的产出列表和评分汇总。
4. 只有多个样本稳定达到高分，才把 prompt 归档或提升为 baseline。
5. 不把失败样本删掉；失败样本用于分析退化原因。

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
