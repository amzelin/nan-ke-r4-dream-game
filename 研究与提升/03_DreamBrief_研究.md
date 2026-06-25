# DreamBrief 研究

## 研究对象

DreamBrief 是用户输入进入 R4 前的输入整理层。它决定后续 R4 看到的是一段梦，还是一段噪声、摘要或游戏说明。

核心文件：

- `apps/r4-web/functions/_shared/dream-brief-llm.js`
- `apps/r4-web/functions/_shared/dream-brief.js`

版本归档：

- `docs/r4-dreambrief-versions/dream-brief-llm.head-baseline-20260621.js`
- `docs/r4-dreambrief-versions/dream-brief-llm.optimized-interaction-density-20260621.js`

当前文件夹中已删除第三版 `playable-expansion` 候选，只保留前两版 brief。

## 当前 active 状态

当前线上 active DreamBrief：

```text
apps/r4-web/functions/_shared/dream-brief-llm.js
```

与归档基线：

```text
docs/r4-dreambrief-versions/dream-brief-llm.head-baseline-20260621.js
```

当前内容一致。也就是说，当前 active 没有使用刚刚失败的 V3 brief。

归档第二版：

```text
docs/r4-dreambrief-versions/dream-brief-llm.optimized-interaction-density-20260621.js
```

当前是候选归档，不是 active runtime entry point。

## DreamBrief 输出结构

DreamBrief 最终通过 `normalizeDreamBriefResult()` 归一化为：

- `schemaVersion: r4-dream-brief-v2`
- `inputType`
- `rawInput`
- `normalizedDream`
- `reading`
- `tags`
- `generationHints`
- `confidence`
- `provenance`

其中对游戏生成最关键的是：

1. `normalizedDream`
   - 后续 R4 bundle 主要使用的梦境正文。

2. `generationHints.visualAnchors`
   - 可见锚点，最多保留 8 个。

3. `generationHints.interactionSeeds`
   - 可互动种子，最多保留 5 个。

4. `generationHints.doNotInvent`
   - 后续不应发明的东西。

5. `tags.scene / tags.symbols`
   - 影响展示和解读，也可作为后续分析线索。

## active baseline 的方向

当前 active prompt 的核心要求：

- `normalizedDream` 像早期高分 R4 梦稿。
- 第一人称。
- 自然中文。
- 连续镜头。
- 梦里逻辑清楚但不解释过度。
- 不是摘要。
- 不是关卡设计说明。
- 不写 spec、extension、renderer、canvas。
- 不把心理解读混进 normalizedDream。
- 不强行添加钥匙、门、台阶、出口、怪物、任务、传送门、右边出口。
- 如果扩充，只从原梦的物件、空间、情绪和因果自然生长。

active baseline 的 expanded 长度目标：

```text
短梦通常扩展到 520-760 个中文字。
已有多场景梦可整理到 560-820 个中文字。
```

active baseline 的 R4 适配目标：

- 自然得到 2-3 个可区分空间或阶段。
- 写清近景、中景、远景和主角起点。
- 写清 5-8 个画面锚点。
- 写清 2-4 个适合互动的可见物件或边界。
- 避免把栏杆、鱼线、光带、倒影、雾、远处装饰、悬浮碎片写成可站立地面。

## 第二版 brief 的变化

第二版 `optimized-interaction-density` 相比 active baseline 主要改了：

- expanded 长度提高到：
  - 短梦 620-860 个中文字。
  - 多场景梦 680-920 个中文字。

- 画面锚点从 5-8 个提高到 6-9 个。

- 互动对象从 2-4 个提高到 4-5 个。

- 要求正文里明确出现几处：

```text
我靠近一个具体物件或边界 -> 它发生可见变化 -> 路径、光线、空间层次或远处景象随之改变
```

- 要求每个可互动对象有视觉身份和位置。

- 增加上下层、前后层、遮挡层说明，避免装饰线、灯带、栏杆、影子、倒影承担行走路径。

## 第二版的价值和风险

价值：

- 更适合提高互动密度。
- 更容易让 R4 生成多个 beat。
- 更能减少“空洞氛围描写”。
- 对可见物件、位置、变化后果要求更清楚。

风险：

- 容易把梦稿写得更长。
- 容易让模型为了满足 4-5 个互动源而增加说明感。
- 如果表达太工程化，R4 会继承这种工程说明，画面会像规则图。
- 如果 Bundle 层没有强制拆场景，更多互动内容反而会被压进一个大场景。

所以第二版不是坏方向，但不能只靠加密度。它需要和 Bundle 层的“拆场景、主视觉、构图”约束一起使用。

## 刚刚删除的 V3 给出的教训

V3 的方向是强化 playable expansion，要求更多 action/object/change/consequence。但本地完整 R4 试跑后出现了典型问题：

- DreamBrief 文本本身更功能化。
- R4 生成出了更多实体和 beat。
- 但其中一条成功产物被压成单场景。
- 画面意图不清楚，用户第一眼看不懂。
- 失败的多场景样本出现 missing entity 引用。

这个结果说明：

```text
只增加可玩信息密度，不等于提高游戏体验。
```

更准确的方向应该是：

- `normalizedDream` 保持自然梦稿。
- 结构化字段表达可互动线索。
- Bundle 层负责把梦稿翻译成场景、实体、碰撞、交互和绘制。
- 不要把太多“能踩/不能踩/这是背景/这是交互源”的说明塞进正文。

## DreamBrief 对最终体验的影响

### 1. 影响画面可读性

如果 DreamBrief 写成：

```text
一个空间里有很多物件。
```

R4 容易生成物件堆叠。

如果 DreamBrief 写成：

```text
我从一个明确起点出发，靠近一个异常物，它改变了空间边界，远处出现新的景象。
```

R4 更容易生成可读路径。

### 2. 影响场景数量

DreamBrief 如果只是堆意象，Bundle 层可能把所有意象塞进一个 scene。

DreamBrief 如果自然写出阶段：

- 起点。
- 靠近异常物。
- 空间变化。
- 新空间或新视角。
- 变化留下后果。

Bundle 更容易拆成 2-3 个 playable scenes。

### 3. 影响碰撞误判

DreamBrief 如果反复强调：

- 光带。
- 线。
- 影子。
- 栏杆。
- 倒影。
- 远处台阶。

但没有说明它们是视觉而非地面，Bundle 可能误把它们变成平台或 solid。

但如果正文太多“不要把它当平台”的说明，也会损害梦感。所以更好的做法是：

- 正文自然描述。
- `generationHints` 或后续结构字段承担物理提示。

### 4. 影响梦感

优秀的 DreamBrief 应该像用户醒来后认真复述梦，而不是像关卡策划文档。

好的句子应该自然包含：

- 物的位置。
- 材质。
- 光线。
- 主角动作。
- 变化。
- 后果。

但不应该直接写：

- 玩家。
- 触发。
- 平台。
- 任务。
- 机制。
- 碰撞。
- 关卡。

## 后续提升建议

### 建议 1：保留 active baseline 作为安全基线

active baseline 当前等于归档 baseline，质量更稳。不要直接用 V3。

### 建议 2：把第二版作为候选继续研究，但不直接上线

第二版的互动密度方向有价值，但需要重新平衡：

- 保持自然梦稿。
- 降低“硬凑 4-5 个互动”的压力。
- 让互动散落在叙事中，而不是清单化。
- 避免把物理说明写进正文。

### 建议 3：增加结构化“给 R4 的提示”，但不污染 normalizedDream

可以考虑让 DreamBrief 继续输出：

- `visualAnchors`
- `interactionSeeds`
- `doNotInvent`

并在后续扩展中增加更明确的结构字段，比如：

- `spatialStages`
- `primaryAnchor`
- `nonWalkableVisuals`
- `possibleWalkableSurfaces`
- `sceneTransitionHints`

这些字段可以给 Bundle 使用，但不进入用户可读梦稿。

### 建议 4：DreamBrief 和 Bundle 联动测试

以后评估 brief 不应只看 DreamBrief 文本长度或 action 数量。

建议固定测试：

1. 同一用户原梦。
2. baseline brief。
3. 候选 brief。
4. 同一 R4 bundle 生成器。
5. 对比：
   - `normalizedDream`
   - `prompt.txt`
   - `dreamScript`
   - `spec`
   - `extension`
   - 截图
   - 可玩性
   - 场景数量
   - collision/body 风险

## 当前判断

DreamBrief 是体验的第一层，不应该过度工程化。它最重要的任务是把用户输入整理成一段“有画面、有顺序、有梦感、有变化”的自然文本。

可玩性提示应该存在，但最好通过结构化字段和 Bundle 层约束表达，而不是把正文写成游戏设计说明。

