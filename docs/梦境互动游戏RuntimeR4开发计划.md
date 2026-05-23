# 梦境互动游戏 Runtime R4 开发计划

状态：准备开发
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
  LLM 生成梦境结构、实体、动作、交互和场景推进

PixelDream Runtime Core
  world coordinate / entity / collider / trigger / timeline / camera / render layer / debug

Renderer Backend
  先做隔离实验；可选择 canvas / Phaser-like / RN adapter
```

R4 的关键不是先决定最终用不用 Phaser，而是先确保我们有自己的 runtime core 语义。Renderer backend 可以变，但 LLM 面向的游戏协议不能乱。

## 2. 选择性继承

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

## 3. LLM 写作边界

R4 不能要求 LLM 直接写完整 Phaser 工程，也不能让 LLM 随便写网页组件。

R4 期望 LLM 生成的是受 runtime 约束的游戏内容：

```text
Scene
Entity
Transform
Collider
Trigger
Timeline
RenderLayer
CameraHint
DreamAction
```

例如音乐教室不是让 LLM 写一堆 `View`：

```text
钢琴 entity
-> 键盘子 entity
-> 交互触发 key_stair_timeline
-> 白键 visual transform 和 collider 共同运动
-> 变形完成后成为 one_way_platform
-> 玩家站上去靠近窗户触发下一段
```

LLM 可以决定梦境表达，但 runtime 决定这些表达如何稳定运行。

## 4. 开发计划表

| 步骤 | 目标 | 产物 | 验证方式 | 是否进入下一步 |
|---|---|---|---|---|
| R4.0 checkpoint | 保存 R3/R3.2 当前成果，避免大改后回不去 | 本计划、工作日志、一次干净 commit/push | `git status`、UTF-8 检查、mobile build、push 成功 | 通过后才写 R4 代码 |
| R4.1 runtime lab | 在隔离目录做 Phaser 级 runtime core 最小闭环 | world/entity/collider/timeline/layer/debug/camera 的最小实现；手写音乐教室参考样本 | 能看到统一 debug overlay；琴键视觉与 collider 同源；动作走统一 clock | 手感和结构明显优于 View 拼装才继续 |
| R4.2 LLM authoring protocol | 证明 LLM 能按 R4 协议写游戏，而不是写散乱 UI | R4 schema、短 prompt、validator、1-2 个 LLM 生成样本 | 生成内容不直接写 DOM/View；能通过 schema/运行检查；可试玩 | LLM 写不稳则先收窄协议，不扩功能 |
| R4.3 app integration gate | 决定如何接回产品试玩页 | `/pixel-dream-r4` 或独立 R4 lab 页面；不破坏 V2/V3 | V2/V3 旧样本仍可打开；R4 样本可打开；构建通过 | 通过后再进入评分数据集流程 |
| R4.4 quality round | 用用户评分判断 R4 是否成为新主线 | 一轮 3 个梦，包含多场景、强主体动作、空间变形各一类 | 用户六项评分 + 问题归因；对比音乐教室、照相馆、夜车海窗 | 只有达到或接近优秀样本，才存档为 R4 baseline |

每一步只做当前目标，不提前塞复杂能力。若验证失败，先修当前层，不继续堆 prompt 补丁。

## 5. R4 第一轮验收标准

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

## 6. 当前不做

- 不立刻把 Phaser 接进正式 app。
- 不直接替换 V2/V3 旧样本。
- 不把 R4 prompt 写成大量能力卡清单。
- 不一次跑很多梦。
- 不为了继承旧文件而保留 View 拼装式游戏结构。
- 不让 LLM 直接写完整 Phaser 项目作为产品主路径。

## 7. 下一步

完成本计划后，先提交并 push 当前状态。

push 之后再开始 R4.1：建立隔离 runtime lab，并用手写音乐教室作为第一参照样本，验证 R4 的底层结构是否真的更接近 Phaser。
