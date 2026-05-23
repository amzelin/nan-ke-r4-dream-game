# 梦境互动游戏 Renderer V3 开发计划

状态：R3.2 收束完成前；下一阶段转入 Runtime R4
最后更新：2026-05-23

本文只规划 PixelDream Renderer V3 / PixelDream Runtime Core。它不修改旧视频/Veo 链路，不替换当前 `PixelDream Renderer v2` 主线，不直接改变 prompt baseline，也不把 Phaser 接入产品主线。

当前架构目标补充：

```text
PixelDream 的目标不是把画面做得“像 Phaser”，
而是拥有 Phaser 级别的游戏世界结构：
统一坐标、统一物理、统一动画时钟、统一渲染层级。

PixelDream 的产品特点不是让 LLM 随意写网页组件，
而是让 LLM 在受 runtime 约束的游戏结构里，
写出能稳定运行、可理解、可交互、可评分迭代的梦境小游戏。
```

命名约定：

- `R2 / R3` 只表示 Renderer 版本，例如 `PixelDreamRendererV2`、`PixelDreamRendererV3`。
- `P6.0 / P6.1 / P3-*` 表示 Prompt Pack / 生成策略版本。历史上的 `runtime-v6.0` 应按 `P6.0` 理解，不是 renderer 版本。
- `C3-*` 表示 V3 capability contract，例如尺度锚点、悬挂运动、可走表面顶边等工程能力边界。
- `S [slug]` 表示一次具体梦境样本。样本 slug 可以带 `v3` 线索，但不承担 prompt 或 renderer 的版本语义。

当前命名边界：

- `v2 stable`：已经跑通的旧小游戏生成链路，包括 `scripts/generate-dream-game-bundle.mjs`、`scripts/assemble-dream-game-bundle.mjs`、现有 `apps/mobile/src/game/generated/**` v2 manifest。除非明确修 bug，否则 V3 开发不改这里。
- `v2-compatible experiment`：未来可以存在，但必须是独立脚本、独立输出目录、显式命名，不能改写或复用 `v2 stable` 脚本作为实验入口。
- `V3 runtime / V3 generated`：当前主线目标。先在隔离 renderer lab 和 capability library 中推进，再补 V3 专用 generated / assemble 路径。

路线阶段：

- `R3`：当前正在研发的 Renderer V3。目标是把 v2 的生成纪律和 Phaser 启发的底层能力合并起来。
- `R4`：下一阶段主线，转向 Phaser 级 PixelDream Runtime Core，而不是继续给 View renderer 打补丁。详见 `docs/梦境互动游戏RuntimeR4开发计划.md`。
- `R5`：更远阶段候选方向，研究“通用运动事件 / 轻物理表达”。它不是足球系统，而是让梦里出现射门、投掷、坠落、滚动、撞击、飞过、被吸入、被推出等动作事件时，可以有更可信的互动和反馈。

`R4 / R5` 目前只是路线标记，不代表已经新建正式产品 runtime。当前顺序是：先提交当前 R3/R3.2 成果作为 checkpoint，再在隔离目录启动 R4 runtime lab。R5 不提前实现，避免把系统复杂度推得太高。

## 1. 目标

Renderer V3 的目标可以简化为：

```text
V3 = V2 生成纪律 + Phaser 级游戏世界 runtime 能力
```

更完整地说：

```text
继承 PixelDream v2 的稳定结构
+ 吸收 Phaser 实验中验证过的底层结构
+ 建立统一坐标、统一物理、统一动画时钟、统一渲染层级的 PixelDream Runtime Core
+ 建立 V3 基础工程契约和研发用 renderer capability library
-> 让 LLM 在不模板化的前提下，产出能被 runtime 稳定执行的梦境小游戏
```

这里的 Phaser 吸收不是把 Phaser 作为正式 runtime 接入 App，也不是让 LLM 直接写 Phaser 工程。它的含义是：把 Phaser 实验里证明有效的 game loop、scene graph、physics/collision、camera、timeline、粒子、depth 和 debug 思路，重写成 PixelDream Runtime Core / Renderer V3 的稳定能力。

这也意味着：像素边缘、锯齿感、颗粒感都只是表现层结果，不是目标本身。真正目标是游戏世界内部不再像一组 UI View 临时拼装，而是所有场景物体、玩家、碰撞、热点、特效和转场都服从同一套 runtime 规则。

成功标准：

- V3 兼容 v2 已有优秀样本，不能破坏 `midnight-photo-studio`、`saturn-highway-v2`、`night-bus-sea-window-runtime-v6` 等参考样本。
- V3 至少跑通 2-3 个能力切片：可走表面、遮挡框架、持续动画/特效。
- V3 必须逐步具备 Phaser 级结构能力：统一 world coordinate、统一 collision/physics、统一 game clock、统一 render graph/layer。
- LLM 不能绕过 runtime 随意拼 UI；它生成的 spec / extension 必须能挂在统一游戏世界里运行，并且失败时能从 runtime/debug/quality gate 找到原因。
- V3 的特效和动画能力来自梦境表达，不是所有梦套同一组雾、粒子和 glow。
- 主流程只给 LLM 一份短版 V3 工程契约；capability library 只作为研发参考和后续能力维护资料，不作为默认生成节点。
- V3 跑通后，再回到评分数据集工作流，用用户评分持续优化 prompt / renderer / 能力卡。

R3 收束标准：

- 工程隔离成立：V3 新梦、V3 draft、V3 prompt/generate/assemble 脚本都在独立路径，不改写 V2 stable。
- 能力不是单梦手工现象，而是同时具备 runtime 支持、spec 表达、LLM 工程契约、debug 检查和回归样本。
- 可走表面、遮挡 frame、持续动画、主体绑定特效、尺度锚点、motion law 至少各有一个可解释的正向样本，也有失败样本记录边界。
- LLM 生成的 V3 样本不能频繁出现空气站立、遮挡穿帮、热点偏移、主体漂移、关键物体读不懂这类基础问题。
- Phaser 吸收达到“稳定工程能力”层面，而不是只在某个手写实验里看起来流畅。
- R3 收束不要求画面已经达到最终产品级；画面质感和材质密度可以进入 R4，但 R3 必须先保证空间、动作、交互和遮挡不乱。

早期样本与 R3 的关系：

- `saturn-highway-v2`、`trees`、树叶变鸟、公路土星车窗遮挡等早期样本，证明这些表达现象很早就能被手工做出来。
- 它们不等于 R3 已完成。R3 的任务是把这些现象沉淀成可复用、可检查、可让 LLM 稳定调用的工程能力。
- 判断口径应从“这个效果有没有出现过”改为“这个效果能不能在新梦里稳定生成，并且失败时能从 spec/debug/quality gate 找到问题”。

R3 收束测试推进：

- 收束必须伴随测试推进，不能只写标准。每次修正都要对应一个既有样本问题或一个新生成验证样本。
- 测试先使用当前样本矩阵，不急着大量生成新梦：
  - V2 回归参照：`midnight-photo-studio`、`saturn-highway-v2`、`night-bus-sea-window-runtime-v6`、`trees`。
  - V3 正向候选：`school-moon-swing-v3-scale`、`lantern-ticket-shadow-stairs-v3-narrative`、`clock-theater-rotating-seats-v3-narrative`、`suspended-lantern-platform-v3-motion-law`、`detached-bell-corridor-v3-motion-law`。
  - V3 回归参照：`clock-hall-rotating-hands-v3-motion-law`、`moon-drip-ward-elevator-v3-narrative`、`paint-corridor-playground-v3-*`。
- 每轮只盯少量问题桶：可走表面、遮挡 frame、热点对齐、主体漂移、动作同源、关键物体可读性。
- 问题归因必须明确：
  - runtime 问题：基础能力实现不稳，例如碰撞/遮挡/时间线本身错误。
  - prompt/contract 问题：LLM 不知道如何表达或过度模板化。
  - quality gate 问题：能静态发现但当前没提醒。
  - sample 边界问题：单个样本质量不好，保留为 regression，不反向污染规则。
- 每次改 runtime 或 prompt 后，只生成 1-2 个确认样本；如果确认样本引入新漂移，先回滚或收窄，不继续堆补丁。
- R3 进入 R4 的门槛：保留样本不再频繁出现基础穿帮；至少一个新样本能同时稳定使用两类以上 V3 能力；用户评分不再因为空间/交互错位而明显低于优秀 v2 参照。

2026-05-22 第一轮收束改动：

- Debug overlay 增加 `effects` 边界显示，用于测试粒子、光束、尘埃、雪、烟等是否贴合源物体或 frame。
- Prompt/contract 切到 `P3-r3-convergence-2026-05-22a` / `C3-r3-convergence-2026-05-22a`，重点补充粒子语义绑定。
- Quality gate 增加粒子语义 warning：粒子类 effect 应有 `anchorId`，不应无源头地铺满全屏，命名要能看出来源材料或主体。
- 本轮不生成大量新梦；先用现有样本矩阵和少量后续确认样本验证这些检查是否有用。

## 2. 不做什么

本阶段不做：

- 不抛弃 `PixelDream Renderer v2`。
- 不让 LLM 直接写 Phaser 工程代码。
- 不把 Phaser 作为正式 runtime 接入 app。
- 不先做复杂 LangGraph。
- 不把 capability library 提前塞给 director。
- 不用 V3 开发顺手改视频/API/App 壳。
- 不在 V3 未跑通前继续大规模改 prompt baseline。

## 3. V2 继承点

V3 应继承 v2 的这些结构和边界判断，但不复用 v2 的 generated 输出目录：

```text
apps/mobile/app/pixel-dream.tsx
apps/mobile/src/game/generated-v3/[slug]/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
DreamGameManifest
PixelDreamV3GameSpec
DreamRendererExtension
registry 白名单
评分数据库
```

原则：

- V3 新梦落在 `apps/mobile/src/game/generated-v3/[slug]/`；旧 `apps/mobile/src/game/generated/[slug]/` 只属于 v2 stable。
- `DreamRendererExtension` 的“每个梦可定制表达”继续保留。
- Base Renderer 只沉淀跨多个 accepted 梦反复有效的能力。
- 已有 v2 样本作为回归集，不因为 V3 实验被重写。

必须继承的 v2 生成纪律：

- `director lock`：director 是唯一创作源头，gameSpec 和 extension 只实现它，不重新设计梦。
- `heroCompositor`：空间系统梦优先由一个主视觉 compositor 承担完整空间，少量 hotspot 只负责触发。
- `flagAge animation`：互动 flag 是触发时间戳，extension 用 `context.now - activeFlags[flag]` 推进 start / middle / result 动画。
- `needsContinuousClock`：只要主视觉或特效需要触发后持续变化，就必须开启连续时钟。
- `hotspot restraint`：热点不应该画成一堆调试框或可见按钮，主视觉要由场景物体承担。

当前 V3 的核心问题不是 runtime 完全缺能力，而是生成链路没有完整继承上述纪律。V3 已经有 `activeFlags`、`needsContinuousClock`、extension 接口、debug overlay、walkable surface 和 frame 能力；但 LLM 产物容易把主视觉拆成很多 sprite/effect/hotspot，导致画面像能力拼装，不像一个完整梦境空间。

## 4. Phaser 吸收点

Phaser 不作为替换方案，但它提供了三类值得吸收的工程经验。

当前吸收状态：

| Phaser 启发能力 | V3 当前状态 | 对应位置 |
|---|---|---|
| 可见表面和碰撞体对齐 | 已部分吸收 | `walkableZones`、`geometryAnchors`、debug overlay |
| 单向平台 / 从下跳穿 / 按下落下 | 已吸收为 V3 runtime 能力 | `PixelDreamRendererV3`、`pixel-dream-v3-walkable-test.tsx` |
| 调试框显示碰撞/交互/出口/frame | 已吸收 | V3 debug overlay，按 `G` 查看 |
| 门窗/车厢/电梯遮挡系统 | 已吸收基础能力 | `occludingFrames`、`V3OccludingFrame` |
| timeline / tween 式动作组织 | 已部分吸收 | `v3Progress`、`v3Phase`、`v3Loop`、`v3Yoyo`、`v3EaseInOut` |
| 运动规律 / motion law | 已开始吸收 | `v3PendulumAngle`、`v3RotationAngle`、`v3PointOnRotatedSegment`、`v3OrbitPoint` |
| 粒子/光晕/光束绑定主体 | 已部分吸收 | `V3AttachedGlow`、`V3LightBeam`、`V3RisingMotes`、`V3DriftingMotes` |
| scene graph / depth discipline | 概念已吸收，生成质量不稳定 | 需要结合 v2 `heroCompositor` 纪律 |
| Phaser 那种整体流畅度和特效质感 | 尚未完全达到 | 需要继续优化 RN View 渲染和生成约束 |
| 直接使用 Phaser runtime | 暂不做 | 保留在 `experiments/` 学习，不进产品主线 |

当前最关键的缺口不是“是否已经把 Phaser 装进来”，而是：

```text
Phaser 式能力已经有一部分 V3 切片，
但这些能力还没有被 v2 的 heroCompositor / director lock 稳定组织起来。
```

所以后续推进顺序应是：

```text
先把 v2 生成纪律回迁到 V3
再让 V3 使用已经吸收的 Phaser 式能力
最后用评分数据判断哪些能力真正提升质量
```

### 4.1 手感与空间

- 更明确的碰撞体和可见表面对齐。
- 单向平台：从下方跳穿，从上方站住，按下落下。
- 调试框：显示碰撞、交互区、出口范围。
- 摄像机和世界坐标分离。

### 4.2 动画与特效

- tween / timeline 组织动作过程。
- 粒子、光晕、脉冲、拖影、雨线、雾层等作为能力，而不是通用滤镜。
- 持续刷新时钟应由 runtime 稳定提供，不让每个 extension 自己乱写。
- 特效绑定主体或空间边界，而不是全屏套效果。

### 4.3 场景组织

- scene graph / depth / layer discipline。
- 门框、窗框、车窗、电梯门等遮挡系统要稳定。
- 大型 compositor 可以管理内部主体，避免很多独立 sprite 漂移。
- UI、世界、前景、后景分层清楚。

## 5. Capability Library 原则

Capability library 不是模板库，也不再作为 V3 主生成流程的默认输入。

核心原则：

```text
Director 先不看能力库，只根据梦境文本自由提出表达方案。
主流程默认只注入短版 V3 工程契约。
Capability library 保留给研发、debug、经验维护和未来可选实验。
能力库不能告诉 LLM 梦应该怎么想，也不应成为主流程中的显式“选择卡片”节点。
```

允许固化：

- 可见表面和碰撞一致。
- 遮挡关系正确。
- 巨物有尺度参照。
- 交互区域可达且不过大。
- 持续动作要有 start / middle / result。

禁止固化：

- 物体变化一定变平台。
- 窗户一定涨海。
- 门缝一定透光。
- 巨物一定放背景。
- 梦一定三幕或一定结尾。

能力卡格式建议：

```text
id
解决的工程问题
适用的表达需求
不适用场景
需要的 spec / extension 字段
renderer 支持边界
debug / validation 检查点
正例样本
反例风险
```

当前主流程短版 V3 工程契约：

```text
1. 可见可走表面必须和碰撞一致。
2. 门/窗/车厢/电梯/镜面等边界内动画不能穿帮。
3. 互动后的主变化要有过程；如果梦本身是跳切，才允许突然切换。
4. 特效必须绑定主体或空间边界，方向和节奏由梦境语义决定。
5. 比例由梦境叙事决定，重要物体要有尺度参照。
6. 场景和阶段要区分：真实地点变化才切 level，同一空间状态变化用 flag。
```

## 6. 第一批 V3 能力

### 6.1 `walkable_surface_v3`

目标：解决“看得见的路”和“实际能踩的区域”不一致。

能力：

- 支持普通平台、斜面、分段台阶。
- 支持 one-way platform。
- 支持按下落下。
- 支持 visibleWhenFlag / hiddenWhenFlag。
- 支持 debug overlay。
- 支持“动画完成前不启用碰撞”或“碰撞随视觉逐段启用”。

测试样本：

- 音乐教室：琴键本体变成可走空间。
- 任意非音乐梦：避免能力变成“琴键模板”。

验收：

- 从下方跳不会撞隐形底部。
- 从上方落下能站住。
- 按下可以落下。
- debug overlay 与可见表面重合。

### 6.2 `explicit_interaction_zone`

目标：解决交互范围过大、热点不可达、热点漂移。

能力：

- object 可声明独立交互区域。
- 交互区域可随 flag 显隐。
- 支持 debug overlay。
- 不再依赖 sprite 名称写大量范围特判。

验收：

- 玩家必须靠近合理位置才能交互。
- 不需要给所有互动点画可见标记。
- 调试模式能显示交互区域。

### 6.3 `occluding_frame`

目标：稳定门、窗、车厢、电梯、镜子等边界内外关系。

能力：

- frame / mask / occluder 的通用表达。
- 内部主体被边框遮挡。
- 外部动态只在边界内可见。
- foreground frame 能压住内部动画。

测试样本：

- 电梯门缝。
- 夜车车窗。
- 照相馆门/相片框。

验收：

- 人物、光线、背景不会跑到框前。
- 变化发生在空间边界内，而不是全屏漂移。

### 6.4 `continuous_motion_timeline`

目标：减少瞬间切换，让动作过程更流畅。

能力：

- 提供 progress helpers，封装 `activeFlags` 时间戳。
- 支持 start / middle / result。
- 支持延迟、循环、yoyo、阶段化进度。
- 支持 runtime 统一时钟。

验收：

- LLM 不再容易把 `activeFlags[flag]` 当 elapsed 使用。
- 主要变化至少有可见过程。
- 构建和运行不因持续动画卡顿。

### 6.5 `attached_effects`

目标：让特效绑定梦境主体，不套统一滤镜。

能力：

- attached glow。
- bounded atmosphere。
- object particles。
- light beam。
- rain / dust / mote / ripple 等基础 effect primitive。

验收：

- 不同梦的特效机制不同。
- 特效服务梦核，不遮挡主视觉。
- 低性能设备上仍可接受。

### 6.6 `scale_anchor`

目标：提升巨物、微物、距离和比例的可理解度。

当前状态：已先以短契约和 warning 级质量门落地，不新增生成节点，不作为玩法模板。

能力：

- 提供尺度参照建议字段或 helper。
- 支持 foreground / midground / background 尺度对比。
- 支持巨物只露出一部分。
- 对巨人、星球、大眼、月亮等尺度关键主体检查是否有建筑、门窗、人、地面、前景物等可读参照。

验收：

- 巨人、土星、巨眼等一眼能读出“大”。
- 人物比例根据梦境需要调整，不使用单一默认比例。
- 质量门只提示尺度关系缺失，不把“巨物必须怎么画”固化成模板。

### 6.7 `motion_law`

目标：让动作像物体自己的运动，而不是把零件独立平移、漂移或瞬间换位置。它是反漂移的工程边界，不是真实物理模板。

当前状态：先以 motion helper 和短契约落地，不新增生成节点，不作为剧情模板。

能力：

- 悬挂/摆动：稳定挂点、绳长和摆角，座板/吊灯/吊瓶/钟摆等从同一 pivot 推导。
- 旋转：钟表指针、轮盘、门轴、转盘等绕稳定中心或铰链运动。
- 环绕：碎片、光点、鱼群、月亮碎片等围绕可读中心或椭圆轨迹运动。
- 轨道/滑动：门、抽屉、车窗、机器推杆等沿边框、轨道、缝隙或源物体边缘运动。
- 轨迹：画笔、烟、雨线、滴落、树叶等应让观众看出来源和运动方向。
- 反规律梦核：如果梦境明确描述断裂、错位、反物理、漂浮、不同步等不可能运动，应允许违背正常运动规律，但必须作为可读事件呈现，而不是像坐标错误。

验收：

- 连接件默认不漂移：绳子挂在挂点上，座板挂在绳子上，钟针钉在表盘中心。
- 同一个动作系统里的零件共享 pivot / center / rail / source edge。
- LLM 不能用同一种漂浮 wobble 表达所有梦。
- 运动规律只约束几何关系，不规定梦境题材。
- 如果梦核就是违背规律，违背本身要有触发、过程、视觉原因或后果。

2026-05-22 三梦验证结论：

- `motion_law` 方向有价值，但 `P3-motion-law` 不能升为 baseline。
- 悬挂灯笼样本保留，但绳子摆动方向反了，说明悬挂系统还需要更明确的 pivot / rope / body 几何关系。
- 钟表样本回归，指针旋转失败，并出现不必要的台阶。后续必须把 motion law 和 playable-space 解耦：动作规律不等于生成台阶，也不等于必须创造可走路线。
- 脱线铃铛样本保留，说明反规律梦核可以被表达，但完整梦境仍需要更丰富的后续空间或余波。

2026-05-22 叙事导向修正：

- 解耦不等于禁用台阶/平台。可走表面如果来自梦境主体，并且承担“够到、进入、观察、逃离、触发下一步”的叙事任务，就是好设计。
- 灯影台阶之所以成立，是因为它从灯笼的影子落下，形成通向高处/远处灯笼的可玩路径；问题不在“台阶”，而在台阶是否有源头、目的和可见因果。
- `P3-motion-law-narrative-2026-05-22` 将这条写进 prompt：motion law 只管运动同源，walkable surface 只在叙事需要时出现。
- quality gate 只加 review warning：motion-law 场景中出现非地面 `walkableZones` 时提醒人工检查是否为叙事因果路线，不作为 hard fail。

2026-05-22 丰富验证结论：

- `lantern-ticket-shadow-stairs-v3-narrative` 和 `clock-theater-rotating-seats-v3-narrative` 被用户标记为优秀，说明 P3-motion-law-narrative 的方向有效。
- 灯笼样本证明：叙事台阶可以成立，尤其当它承接“够到高处灯笼 -> 进入灯笼候车室 -> 拿车票打孔”的可玩链路。
- 钟表样本证明：旋转运动可以通过座椅转向、走道露出、门把手绕轴和放映室推进完成，不必默认生成无意义台阶。
- `moon-drip-ward-elevator-v3-narrative` 被隐藏为 regression。失败点不是多空间本身，而是画面读不懂、变形意义不明；后续多空间梦必须先让每个空间的核心物体和变化因果更清楚。

当前固定边界：

- 叙事因果优先：玩法结构必须从梦境物体、空间边界或动作结果中长出来。
- 视觉主语优先：每个空间或阶段都要让玩家先认出“是谁/什么在发生变化”。
- 多场景不是问题，但每个场景都必须有清楚的核心物体、入口/出口因果和变化后果。
- 可走表面不作为默认机制；但如果它承担够到、进入、观察、逃离或触发下一步，就是允许且鼓励的强设计。
- 运动规律是 anti-drift 工程约束，不是现实物理模板；梦可以反规律，但反规律要被读成梦核，不是坐标错误。
- 当前主要未解问题从“能不能生成互动结构”转向“画面质感和可读表达是否稳定”。

### 6.8 `visual_texture_readability`

目标：在不增加复杂流程节点的前提下，提高画面质感，让关键物体、空间和梦核变化更接近优秀样本，而不是停留在结构正确但画面一般。

关注点：

- 关键物体识别：灯笼、车票、钟、放映机、病床、窗、电梯门等必须一眼可读。
- 材质层次：纸、金属、玻璃、木地板、水面、胶片、床单、月光等要有不同边缘、阴影、纹理和高光。
- 空间厚度：门框、窗框、银幕、车厢/电梯/房间不能只是平面矩形，需要厚度、内外关系和遮挡。
- 光影氛围：放映机光束、吊瓶月光、灯笼纸光、黑水反光等应该承担叙事，不只是装饰。
- 细节密度：用少量意味明确的细节增强识别，不堆无意义小块。

验收：

- 首屏不读文字也能知道自己在哪里、主要物体是什么、可能要接近哪里。
- 交互后能看懂“哪个物体导致了什么变化”。
- 多场景梦的下一场景不能只是换背景，必须保留来源空间的视觉证据或清楚的新空间主语。
- 画面精细度目标先稳定到用户评分 3.5+，再追求 4+。

### 6.9 `generic_motion_event_r5_candidate`

目标：为 R5 预留一个通用方向，用来处理“梦里需要玩家触发一次运动事件”的题材，而不是把某个具体题材做成固定模板。

典型例子：

- 世界杯决赛前的射门，守门员突然变成大学舍友。
- 把钥匙丢进井里，井底传来教室铃声。
- 推开病床，吊瓶像月亮一样被拖出窗外。
- 石头滚下楼梯后，楼梯变成河面。
- 纸飞机飞过人群，落地后变成回家的门票。

候选通用能力：

- scripted trajectory：预设轨迹的射出、投掷、坠落、滚动、弹回、飞过。
- simple gesture：按住蓄力、释放、推、拉、短暂瞄准或时机选择。
- impact response：命中门、窗、灯、玻璃、人物、巨物或空间边界后触发梦境反应。
- identity reveal：守门员变成舍友、陌生人转过脸、物体露出内部、影子显示真实身份。
- pressure field：人群、比分、倒计时、警报、灯光、风声、噪声随事件推进而变化。

原则：

- 不做通用体育游戏、动作游戏或完整物理引擎。
- 默认先用确定性脚本轨迹，只有梦境确实需要时才加入轻量碰撞和命中判定。
- 运动事件必须服务梦核，不为了“可玩”而把梦改造成小游戏关卡。
- 能力描述必须是工程 affordance，不是故事模板；足球只是一个样例，不能让后续梦都长成射门梦。

世界杯梦的当前判断：

- 可以做，但核心不是足球模拟，而是“决赛压力 -> 射门动作 -> 球的轨迹 -> 守门员身份揭示为大学舍友”。
- 在 R3/R4 阶段可以用预设射门轨迹和身份揭示表达，不必先上完整物理。
- R5 如果实现，应让这类“动作事件梦”更通用，也能覆盖投掷、坠落、滚动、撞击、飞过等梦境表达。

## 7. 开发步骤

### Phase 0：冻结基线

目标：确保 V3 开发不会污染 v2。

任务：

- 确认 v2 优秀样本页面可运行。
- 列出 V3 回归样本白名单。
- 保留 Phaser 实验在 `experiments/`，不接入主线。
- 新建 V3 文档和测试计划。

测试：

```bash
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

完成标准：

- v2 build 通过。
- 当前工作树里 V3 改动边界清楚。

### Phase 1：V3 隔离运行壳

目标：先建立 V3 入口，但不替换 v2。

可能落点：

```text
apps/mobile/src/components/pixel-dream-renderer-v3.tsx
apps/mobile/src/game/pixel-dream-v3-capabilities.ts
apps/mobile/src/game/pixel-dream-v3-runtime-types.ts
```

原则：

- 可以复制 v2 后小步改，但必须保留 v2 文件不动。
- `/pixel-dream` 默认仍走 v2。
- V3 入口只用于实验 dream 或 URL 参数。

测试：

- v2 样本仍可打开。
- v3 空壳能渲染一个最小样本。
- 构建通过。

### Phase 2：实现空间与 debug 最小切片

目标：先做 `walkable_surface_v3` + debug overlay。

任务：

- 支持 one-way platform。
- 支持 drop-through。
- 显示 walkable / interaction / exit debug。
- 保证视觉和碰撞对齐检查可见。

测试梦：

- 音乐教室琴键变路。
- 一个非琴键的可走空间梦，防止模板化。

验收：

- 用户能从下方跳上去。
- 用户能站住。
- 用户能按下落下。
- debug overlay 与画面一致。

### Phase 3：实现遮挡与层级切片

目标：吸收 Phaser 的 depth / frame 思路。

任务：

- 支持 frame / occluder primitive。
- 支持 bounded dynamic background。
- 支持 foreground frame 压住内部动画。

测试梦：

- 电梯门缝。
- 夜车海窗。

验收：

- 动画主体不穿帮。
- 背景变化被限制在空间边界内。
- 不同梦不能共享同一种特效套路。

### Phase 4：实现 timeline / effects 切片

目标：提升流畅度和动作表达。

任务：

- 提供 progress / timeline helpers。
- 提供 attached effects primitives。
- 统一 continuous clock。
- 限制全局滤镜滥用。

测试梦：

- 树叶变鸟。
- 花瓣展开。
- 医院窗外巨眼或类似边界内变化梦。

验收：

- 主变化有连续动作过程。
- 特效绑定主体或空间边界。
- 页面不卡顿。

### Phase 5：Capability Library 最小版

目标：让 LLM 知道 V3 能力怎么用，但不模板化。

任务：

- 建立第一批 4 张已验证能力卡。
- 生成脚本先不自动接入，人工模拟一次 progressive disclosure。
- 确认 director 输出先于能力卡检索。
- `explicit_interaction_zone` 和 `scale_anchor` 先只保留为后续候选，不在本轮写成正式能力卡。

候选目录：

```text
docs/generated/dream-game-capabilities/
  walkable_surface_v3.md
  occluding_frame.md
  continuous_motion_timeline.md
  attached_effects.md
```

验收：

- 能力卡不包含剧情模板。
- 能力卡包含实现边界和反例。
- 读完能力卡不会诱导所有梦都走同一种玩法。

### Phase 6：LLM 生成链路接入

目标：V3 能力稳定后，再让 LLM 使用。

任务：

- 新建 V3 专用 prompt / generated / assemble 路径，不改 v2 stable。
- 默认注入短版 V3 工程契约，不把能力卡选择做成主流程节点。
- 生成 V3 样本。
- assemble / validate / build。

验收：

- LLM 能产出至少 3 个 V3 候选。
- 候选能进入 `/pixel-dream` 试玩。
- 不影响 v2 旧样本。

### Phase 7：回到数据集优化路径

目标：V3 跑通后，恢复我们已经建立的评分工作流。

任务：

- 新 V3 样本写入 `dreams.json`。
- 记录使用的 promptVersion / capabilityVersion / rendererVersion。
- 用户按六项评分。
- 更新 `prompt-runs.json`。
- 判断能力卡是否有效、是否需要改 renderer、是否需要改 prompt。

验收：

- 每个 V3 样本都有用户输入、产物路径、版本、评分和问题记录。
- 不凭一次主观感觉改 prompt。
- 不把失败样本写成正向经验。

## 8. 测试矩阵

### 构建测试

```bash
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

### 回归样本

- `midnight-photo-studio`
- `saturn-highway-v2`
- `night-bus-sea-window-runtime-v6`
- `death-elevator-return-cabin-readable`
- `music-classroom-stair-keys-v61`

### 能力测试

| 能力 | 测试重点 |
|---|---|
| walkable_surface_v3 | 跳穿、站立、下落、视觉碰撞对齐 |
| explicit_interaction_zone | 范围不过大、热点可达、不漂移 |
| occluding_frame | 门窗遮挡、内部动画不穿帮 |
| continuous_motion_timeline | 动作过程流畅，flagAge 不写错 |
| attached_effects | 特效绑定主体，不套统一滤镜 |
| scale_anchor | 巨物比例清楚，有参照物 |
| motion_law | 悬挂、旋转、环绕、滑动、轨迹等运动符合物体约束，零件不漂移 |

### 人工试玩测试

每个候选至少检查：

- 能不能看懂主要物体。
- 互动是否引发世界回应。
- 动画是否有过程。
- 操作是否顺。
- 场景比例是否符合梦境。
- 有没有隐形平台、漂移、图层穿帮。

## 9. 文件边界

允许改：

```text
apps/mobile/src/components/pixel-dream-renderer-v3.tsx
apps/mobile/src/game/pixel-dream-v3-*.ts
apps/mobile/src/game/generated-v3/[new-v3-slug]/
docs/梦境互动游戏RendererV3开发计划.md
docs/梦境互动游戏V3Bundle结构.md
docs/generated/dream-game-capabilities/
docs/generated/dream-game-v3-drafts/
scripts/*dream-game* 仅在 Phase 6 后
```

谨慎改：

```text
apps/mobile/app/pixel-dream.tsx
apps/mobile/src/game/dream-game-registry.ts
```

旧 v2 stable 文件默认不改；只有明确修 v2 bug 时才单独处理：

```text
scripts/generate-dream-game-bundle.mjs
scripts/assemble-dream-game-bundle.mjs
```

禁止顺手改：

```text
apps/api/**
视频/Veo 链路
旧梦境记录 app 主流程
PixelDream Renderer v2 核心行为
```

## 10. 下一步建议

当前 Phase 0-6.4 已经完成最小链路。

下一步进入：

```text
Phase 6.5：轻量 V3 契约检查 / 机械修复
```

目标：

1. 不增加 LangGraph 节点，不做多轮审美修复。
2. 只补一层很薄的工程契约检查，集中处理 TypeScript/API 明显错误。
3. 机械修复只允许修 import、helper 参数、缺失必填 props、effect context 访问等，不改创意和场景。
4. 修完后仍回到用户试玩和评分，不让系统自己判断审美质量。

边界：

- 仍不改 `scripts/generate-dream-game-bundle.mjs`。
- 仍不改 `scripts/assemble-dream-game-bundle.mjs`。
- 真实 V3 候选只落在 `docs/generated/dream-game-v3-drafts/` 和 `apps/mobile/src/game/generated-v3/`。
- 能力卡选择脚本保留为研发工具，不进入默认生成链路。

## 11. 当前开发进度

2026-05-21 已开始 Phase 0-2：

- Phase 0：v2 基线构建通过。
- Phase 1：新增隔离 `PixelDreamRendererV3`，不替换 v2。
- Phase 2：新增 `walkable_surface_v3` 最小切片，包含 one-way landing、按下落下、延迟启用碰撞、walkable / interaction / exit debug overlay。
- 新增两个手写测试样本：
  - `v3-key-stair-lab`：音乐教室琴键表面实验。
  - `v3-paper-bridge-lab`：非音乐纸桥表面实验，防止能力固化成琴键模板。

当前还未做：

- LLM 生成链路接入。
- 数据集评分流程接入。

2026-05-21 用户试玩验收：

- `walkable_surface_v3` 手感成立。
- debug overlay 成立。
- 可以进入 Phase 3：`occluding_frame` 遮挡框架。

Phase 3 开始前仍需保持边界：

- 不改 prompt。
- 不接 LLM。
- 不替换 v2。
- 继续使用手写 lab 样本验证 runtime 能力。

2026-05-21 Phase 3 实现进度：

- 新增 `occluding_frame` 最小切片：
  - `PixelDreamV3LevelSpec.occludingFrames`
  - `V3OccludingFrame` primitive
  - debug overlay 显示 occluding frame 边界
- 新增两个手写测试样本：
  - `v3-elevator-frame-lab`：电梯门框遮挡实验。
  - `v3-bus-window-frame-lab`：夜车车窗边界内动态背景实验。
- 移动端 TypeScript 构建通过。

待用户试玩确认：

- 电梯门外人物、门板、暖光是否被稳定限制在门框内。已确认：没有穿帮。
- 夜车窗外海面、雨线、月亮是否只在窗框内运动。已确认：没有穿帮。
- debug overlay 是否能帮助检查 frame 边界。已确认：frame 边界可见。

Phase 3 验收结论：

- `occluding_frame` 成立。
- 可以进入 Phase 4：`continuous_motion_timeline` / `attached_effects`。

2026-05-21 Phase 4 实现进度：

- 新增 `continuous_motion_timeline` / `attached_effects` 最小切片：
  - `v3FlagAge`
  - `v3Progress`
  - `v3Phase`
  - `v3Loop`
  - `v3Yoyo`
  - `v3EaseInOut`
  - `V3AttachedGlow`
  - `V3LightBeam`
  - `V3ParticleField`
- 新增两个手写测试样本：
  - `v3-leaf-birds-timeline-lab`：树叶从树冠连续飞成鸟。
  - `v3-flower-unfold-effects-lab`：花瓣逐层展开，光晕和粒子绑定花床。
- 移动端 TypeScript 构建通过。

首次试玩反馈：

- 触发区域和 `G` 调试框不完全重合。
- 第二个样本存在色块位置不对或特效过硬的问题。
- 流畅度和特效质量仍弱于 Phaser 手写实验，尤其缺少钢琴样本里那种小粒子上升的细腻感。

本轮修正只处理 Phase 4 必要问题：

- 让实际触发区域和 debug overlay 共用同一套边界计算。
- 将硬色块式粒子场替换为主体绑定的小颗粒上升效果。
- 提高 V3 lab 动画时钟频率，先验证 React Native View runtime 的上限。

二次试玩补充：

- 粒子上浮不能成为默认高级感。上浮只适合魔法、吸引、能量等语义；树、纸、灰、雪、花瓣等应使用下落、漂移、散开、卷入等更贴合主体的运动。
- 触发框和 debug 框已经对齐，但 V3 空热点的范围偏大，会削弱探索感。应缩小空热点默认 margin，必要时由样本自己扩大可交互实体，而不是 renderer 默认放很大。
- 流畅度略有提升，后续继续观察 React Native View runtime 的性能上限。

Phase 4 验收结论：

- 用户确认：触发 frame 和 `G` debug frame 已对齐。
- 用户确认：特效语义问题已厘清，粒子上浮不是通用模板；树叶、纸屑、灰尘、花瓣等应根据梦境主体使用下落、漂移、散开、卷入等运动。
- 用户确认：流畅度略有提升，达到本阶段继续推进的最低要求。
- 重要边界：当前两个 Phase 4 lab 的梦境质量和画面可理解度一般，这是能力切片样本自身简化造成的，不作为最终梦境质量验收。
- Phase 4 通过的是 runtime 能力：timeline helpers、主体绑定特效、语义化粒子运动、debug/trigger 一致性、基础流畅度。

Phase 4 后续目标（已执行）：

- 进入 Phase 5：Capability Library 最小版。
- 先从已经验证过的能力写少量能力卡：`walkable_surface_v3`、`occluding_frame`、`continuous_motion_timeline`、`attached_effects`。
- 能力卡只作为实现手册，不进入 director 创意阶段，不把上浮粒子、窗户海面、琴键楼梯等变成固定模板。

2026-05-21 Phase 5 实现进度：

- 新建最小 capability library：

  ```text
  docs/generated/dream-game-capabilities/
    README.md
    walkable_surface_v3.md
    occluding_frame.md
    continuous_motion_timeline.md
    attached_effects.md
    progressive_disclosure_smoke_test.md
  ```

- 只写已通过 runtime 验证的 4 张能力卡。
- 暂不写 `scale_anchor` 独立能力卡，避免把还没在 V3 中验证的内容提前固化。
- 暂不写 `explicit_interaction_zone` 独立能力卡；当前只把 debug/trigger 一致和空热点范围收窄作为 renderer 经验记录。
- 完成一次人工 progressive disclosure smoke test，确认 director 先输出表达方案，之后才检索能力卡。

Phase 5 验收结论：

- 能力卡不包含剧情模板。
- 能力卡包含实现边界和反例。
- smoke test 未把梦境诱导成固定平台、固定窗海或固定上浮粒子。
- 当前能力库仍未接入生成脚本；进入 Phase 6 前应先决定检索输入、注入格式和最大卡片数量。

2026-05-21 Phase 6.1 实现进度：

- 新增能力卡选择 helper：

  ```text
  scripts/dream-game-capability-library.mjs
  ```

- 新增隔离 CLI：

  ```text
  scripts/select-dream-game-capabilities.mjs
  ```

- helper 可以根据 director 表达方案最多选择 4 张能力卡。
- helper 当前没有接入 `scripts/generate-dream-game-bundle.mjs`。
- CLI 只读取已有 director JSON，写入 `.tmp/dream-game-capability-selection/[slug]/`，不写 app/generated，不改 registry，不改任何 v2 draft。
- 已取消方案 A：不在旧 v2-compatible 生成链路里测试能力卡，避免污染或破坏已经稳定的 v2 系列文件。
- 后续 Phase 6 必须走隔离路线：新建 V3 专用生成/装配路径，或先在独立实验脚本中验证能力卡选择。

Phase 6.1 验证：

```bash
node --check scripts/dream-game-capability-library.mjs
node --check scripts/select-dream-game-capabilities.mjs
node --check scripts/generate-dream-game-bundle.mjs
```

结果：通过。

Phase 6 仍未完成：

- 还没有 V3 manifest / assemble 路径。
- 还没有生成 3 个 V3 候选。
- 下一步应新增正式 V3 generated manifest / assemble 支持，或先写完全独立的 V3 generation smoke script。不得改动旧 v2 生成脚本作为过渡测试。

2026-05-21 Phase 6.2 计划：

目标：建立 V3 专用 generated / assemble 最小路径，让 V3 产物能隔离进入 `/pixel-dream` 试玩，同时不改旧 v2 stable 生成/装配脚本。

允许改：

```text
apps/mobile/src/game/dream-game-manifest.ts
apps/mobile/src/game/dream-game-registry.ts
scripts/assemble-dream-game-v3-bundle.mjs
docs/generated/dream-game-v3-drafts/[slug]/
apps/mobile/src/game/generated-v3/[slug]/
```

不允许改：

```text
scripts/generate-dream-game-bundle.mjs
scripts/assemble-dream-game-bundle.mjs
docs/generated/dream-game-drafts/** 旧 v2 draft
apps/mobile/src/game/generated/** 旧 v2 generated
```

任务：

1. 扩展 `DreamGameManifest` 支持 `renderer: "v3"` 和 `PixelDreamV3GameSpec`，但保持 v2 manifest 兼容。
2. 新增 V3 专用 generated 根目录 `apps/mobile/src/game/generated-v3/`。
3. 新增 V3 专用 assemble 脚本 `scripts/assemble-dream-game-v3-bundle.mjs`。
4. 创建一个手写 V3 bundle smoke sample，装配到 `generated-v3`。
5. 让 registry 合并 `generated-v3` manifests，并把 smoke sample 加入页面白名单。
6. 跑 TypeScript build，确认 v2 stable 样本和 V3 smoke sample 共存。

验收：

- `/pixel-dream?dream=[v3-smoke-slug]` 可访问。
- `npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build` 通过。
- `scripts/generate-dream-game-bundle.mjs` 和 `scripts/assemble-dream-game-bundle.mjs` 无 diff。

2026-05-21 Phase 6.2 实现进度：

- 扩展 `DreamGameManifest` 为 v2/v3 union，并新增 `DreamGameV3Manifest` 类型。
- 新增 V3 generated 根目录：

  ```text
  apps/mobile/src/game/generated-v3/
  ```

- 新增 V3 专用 assemble 脚本：

  ```text
  scripts/assemble-dream-game-v3-bundle.mjs
  ```

- 新增并装配手写 smoke sample：

  ```text
  docs/generated/dream-game-v3-drafts/v3-assembled-smoke/
  apps/mobile/src/game/generated-v3/v3-assembled-smoke/
  ```

- Registry 已合并 `generatedV3Manifests`，页面白名单加入 `v3-assembled-smoke-lab`。

验证：

```bash
node scripts/assemble-dream-game-v3-bundle.mjs docs/generated/dream-game-v3-drafts/v3-assembled-smoke/input-bundle.json
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

结果：通过。

预览：

```text
/pixel-dream?dream=v3-assembled-smoke
```

边界：

- `scripts/generate-dream-game-bundle.mjs` 无 diff。
- `scripts/assemble-dream-game-bundle.mjs` 无 diff。
- 旧 `apps/mobile/src/game/generated/**` v2 generated 路径未作为 V3 输出目标。

用户验收：通过。

验收内容：

- `/pixel-dream?dream=v3-assembled-smoke` 可打开。
- 页面确实走 Renderer V3。
- 基本移动、跳跃、互动可用。
- 纸桥、可站立/下落、debug frame 等 V3 能力仍成立。
- 旧 v2 样本未受影响。

2026-05-21 Phase 6.3 计划：

目标：在不碰旧 v2 stable 的前提下，建立 V3 专用生成 bundle 结构和 prompt 输入草案，让 LLM 下一步可以输出 V3 bundle。

任务：

1. 定义 `DreamGameV3Bundle` 输入结构，只服务 `scripts/assemble-dream-game-v3-bundle.mjs`。
2. 定义 V3 gameSpec / extension 的生成约束：必须导入 `PixelDreamV3GameSpec`，manifest 走 `generated-v3`，能力卡只在 implementation 阶段使用。
3. 新增 V3 专用 prompt 草案文件或脚本，不修改 `scripts/dream-game-prompt-pack.mjs` 和旧 v2 prompt packs。
4. 用一个 mock director JSON 做 prompt assembly smoke test，不调用真实 LLM。
5. 验证输出 prompt 中不包含旧 v2 generated 路径，不要求 LLM 导入 v2 renderer，不引导改旧脚本。

验收：

- Phase 6.3 只产生 V3 专用 prompt/bundle 文档或隔离脚本。
- 旧 v2 stable 脚本继续无 diff。
- 还不要求生成 3 个 LLM 候选；那是 Phase 6.4。

2026-05-21 Phase 6.3 实现进度：

- 新增 V3 bundle 结构说明：

  ```text
  docs/梦境互动游戏V3Bundle结构.md
  ```

- 新增隔离 prompt 组装脚本：

  ```text
  scripts/build-dream-game-v3-prompts.mjs
  ```

- 新增 mock director：

  ```text
  docs/generated/dream-game-v3-drafts/_smoke/mock-director.json
  ```

- 已运行 prompt assembly smoke test，输出：

  ```text
  .tmp/dream-game-v3-prompt-smoke/v3-prompt-smoke-glass-library/
    bundle-skeleton.json
    capability-selection.json
    game-spec.prompt.md
    extension.prompt.md
    prompt-smoke-report.json
  ```

验证：

```bash
node --check scripts/build-dream-game-v3-prompts.mjs
node --check scripts/dream-game-capability-library.mjs
node --check scripts/assemble-dream-game-v3-bundle.mjs
node scripts/build-dream-game-v3-prompts.mjs --director docs/generated/dream-game-v3-drafts/_smoke/mock-director.json
```

结果：通过。

边界确认：

- 该脚本不调用真实 LLM。
- 该脚本不写 `apps/mobile/src/game/generated-v3/**`。
- 该脚本不注册页面。
- prompt smoke report 确认未引用旧 v2 generated 输出路径、旧 v2 generator / assembler 脚本或 v2 renderer import。
- `scripts/generate-dream-game-bundle.mjs` 和 `scripts/assemble-dream-game-bundle.mjs` 继续无 diff。

2026-05-21 Phase 6.3 补充修正：

- 能力卡完整文档继续保留给人类维护。
- `scripts/build-dream-game-v3-prompts.mjs` 注入给 LLM 的内容改为 contract 压缩版，不再默认注入正例样本名和具体过往梦境例子。
- prompt smoke report 增加检查：LLM 注入内容不能出现 `v3-key-stair-lab`、`v3-paper-bridge-lab`、`v3-elevator-frame-lab`、`v3-bus-window-frame-lab`、`v3-leaf-birds-timeline-lab`、`v3-flower-unfold-effects-lab`、`death-elevator-return-cabin-readable` 等正例名。
- 目的：让能力卡保持“工程契约”，避免变成剧情模板或参考作文。

2026-05-21 Phase 6.4 首个真实 LLM V3 候选：

- 新增 V3 真实生成脚本：

  ```text
  scripts/generate-dream-game-v3-bundle.mjs
  ```

- 生成并装配候选：

  ```text
  docs/generated/dream-game-v3-drafts/glass-library-v3-llm-smoke/
  apps/mobile/src/game/generated-v3/glass-library-v3-llm-smoke/
  ```

- 已加入页面白名单：

  ```text
  /pixel-dream?dream=glass-library-v3-llm-smoke
  ```

验证：

```bash
node scripts/assemble-dream-game-v3-bundle.mjs docs/generated/dream-game-v3-drafts/glass-library-v3-llm-smoke/input-bundle.json
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

结果：

- build 通过。
- 本地页面返回 200。
- 旧 v2 stable 生成/装配脚本继续无 diff。

重要结论：

- 非 streaming 的 `gpt-5.5` / `gpt-5.4-medium` 长请求仍可能在约 126 秒触发供应商 Cloudflare 524。
- `gameSpec` 用 `gpt-5.4-medium` 成功生成；extension 用 `gpt-5.4-mini` 才稳定返回。
- extension 阶段必须读取已生成的 `game-spec.ts`，否则会发明不一致的 sprite / flag 名称。
- LLM 仍会漏掉局部 TypeScript 契约，例如 `V3DriftingMotes.count`、`DreamEffectRenderContext.effect`、`v3Loop` 参数。因此当前 Phase 6.4 证明“能跑通”，但还没有证明“无需修复的一次生成稳定成立”。
- 后续应补轻量自动 repair 或更强 extension contract validator，而不是继续手工补。

2026-05-21 Phase 6.4 流程收束修正：

- 用户担心“能力卡选择”既复杂又可能模板化。
- 决定把能力卡从默认主流程中移除，只保留为研发参考库。
- `scripts/build-dream-game-v3-prompts.mjs` 默认不再执行 capability selection，也不再输出 `capability-selection.json`。
- V3 主流程改为注入一份固定短版工程契约：可见/碰撞一致、frame 不穿帮、动作有过程、特效绑定主体、比例由梦境决定、场景/阶段区分。
- 目标是让最终 V3 回到类似 v2 的外部形态：

  ```text
  dream/director
    -> generate-dream-game-v3-bundle
    -> assemble-dream-game-v3-bundle
    -> build / preview
    -> user review
  ```

- capability library 仍保留，但不作为每次生成都要显式选择的节点。

2026-05-21 Phase 6.4 三空间短契约测试：

- 新增三空间候选：

  ```text
  docs/generated/dream-game-v3-drafts/paint-corridor-playground-v3/
  apps/mobile/src/game/generated-v3/paint-corridor-playground-v3/
  ```

- 试玩：

  ```text
  /pixel-dream?dream=paint-corridor-playground-v3
  ```

- 验证结果：
  - prompt smoke 只输出 `v3-contract.json`，没有 `capability-selection.json`。
  - assemble 通过。
  - mobile build 通过。
  - 页面 HTTP 200。
  - 旧 v2 stable 脚本无 diff。

- 经验：
  - 短契约足以让 LLM 输出三空间结构。
  - 但 extension 仍会产生可机械修复的 TypeScript/API 契约错误。
  - 下一步应补轻量契约检查/机械修复，保持流程简单，不增加创作节点。
## 2026-05-21 Phase 6.5 修正：V3 可读产物契约检查

三空间样本 `paint-corridor-playground-v3` 试玩失败，根因不是单一画面审美问题，而是 GameSpec 与 extension 的工程契约没有闭合：

- GameSpec 发明了大量梦境专用 sprite，但 extension 只实现了极少数，而且有 3 个 `objectSprites` key 根本没有出现在 `objects[].sprite` 中，导致主要物体不可见。
- 有一个关键 effect type 没有实现，互动后的主变化缺失。
- 三个 level 的 `width` 都小于 800，而 V3 视口是 960x540，导致世界被压在画面一角，整体比例失衡。
- extension 里存在“对象坐标”和“世界坐标”混用风险，容易出现漂移/双重偏移。

处理方式：

- V3 prompt 版本升级为 `2026-05-21-v3-readable-contract`，继续保持短契约，不恢复能力卡默认注入。
- `scripts/generate-dream-game-v3-bundle.mjs` 与 `scripts/assemble-dream-game-v3-bundle.mjs` 增加轻量契约检查：
  - `objectSprites` 不能声明 GameSpec 中不存在的 sprite key。
  - GameSpec 中的梦境专用可见 sprite 必须由 V3 base renderer 或 extension 渲染；否则报错。
  - GameSpec 中的 effect type 必须由 base renderer 或 extension 渲染；否则报错。
  - 小于 800 的 level width 给 warning，提醒 960x540 坐标画布问题。
- `paint-corridor-playground-v3` 暂时从主页面白名单移除，但保留为失败诊断样本，可用直达 URL 检查。

这一步不是新增创作节点，也不是让流程变复杂；它只拦截“能 build 但主体不可见”的工程错误。

## 2026-05-21 Phase 6.6：Right Code responses streaming

供应商客服提示旧接口/URL 可能导致 524。已验证 Right Code 的 Codex responses streaming 路径可以解决长请求断连问题：

- 当前 `.env` 使用 `TEXT_BASE_URL=https://right.codes/codex/v1` 时，V3 生成脚本默认走 `responses` 模式，请求 `/responses` 并开启 `stream: true`。
- 非 Codex base URL 仍默认走旧 `chat/completions`；也可以用 `--api-mode responses|chat|auto` 显式切换。
- responses 请求必须带一段严格的 `instructions`，否则 Codex 默认系统提示容易把源码生成任务当作普通编码对话。
- 真实长请求测试 `paint-corridor-playground-v3-responses-test` 成功：game-spec 约 115 秒，extension 约 144 秒，没有 524。
- responses 产物通过 V3 契约检查、assemble 和 mobile build。
- 但用户试玩确认该产物质量不合格：画面过白不可读、交互位置漂移、frame/色块不对齐、可走碰撞方向错误。因此它只作为“524 绕开成功”的技术样本，不进入正向数据集。
- 这次只改 V3 专用脚本，不改 `scripts/generate-dream-game-bundle.mjs` 和 `scripts/assemble-dream-game-bundle.mjs`。

后续默认策略：

```text
V3 真实生成：优先 responses streaming
V2 stable：继续保持旧链路不动
如果 responses 出现供应商兼容问题：用 --api-mode chat 临时回退
```

## 2026-05-21 Phase 6.7：V3 锚点与可读质量回归

目标：V3 生成质量至少回到 V2 优秀样本的水准，同时保留 V3 的新能力（可行走表面、遮挡 frame、动作时间线、debug overlay）。

本轮修正：
- 新增 `geometryAnchors` 到 V3 runtime type。它不是剧情模板，而是工程对齐层，用来让 visible object / hotspot / exit / walkableZone / occludingFrame / effect 引用同一个空间对象。
- `PixelDreamRendererV3` debug 模式增加 anchor overlay。按 `G` 时可同时检查 anchor、walkable、frame、interaction、exit 是否对齐。
- V3 prompt contract 升级到 `v3-base-engineering-contract-2026-05-21f`，强调：
  - 主体不能是空白大色块，关键空间需要可读结构。
  - 高处墙面物体必须有可触达的互动接触点。
  - `context.helpers.rect(...)` 不包含 `position: "absolute"`，extension wrapper 必须显式补上。
- `generate-dream-game-v3-bundle.mjs` 和 `assemble-dream-game-v3-bundle.mjs` 增加薄校验：
  - anchorId 引用必须存在。
  - walkable / frame / hotspot / exit / effect 的锚定错位给 warning。
  - sprite / effect contract 继续硬卡。
  - `helpers.rect` wrapper 缺少 absolute 定位直接报错。
- V3 renderer 的 `v3_empty_hotspot` 增加高处墙面热点触达逻辑：垂直触达放宽，但水平范围保持窄，避免墙面画框/窗户无法从地面互动。

真实样本：
```text
docs/generated/dream-game-v3-drafts/paint-corridor-playground-v3-anchored-readable/
apps/mobile/src/game/generated-v3/paint-corridor-playground-v3-anchored-readable/
/pixel-dream?dream=paint-corridor-playground-v3-anchored-readable
```

验证：
```bash
node --check scripts/build-dream-game-v3-prompts.mjs
node --check scripts/generate-dream-game-v3-bundle.mjs
node --check scripts/assemble-dream-game-v3-bundle.mjs
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

结果：
- 构建通过。
- 新样本通过 V3 contract report，无 fatal / warning。
- 自动试玩确认：第一幕画框可触发，路径出现；第一幕可进第二幕；第二幕可进第三幕；第三幕巨型画笔可见。
- 画面比失败版明显更可读，但是否进入正向数据集仍需用户试玩评分。

## Phase 6.8：表达闭合修正

状态：进行中。

触发原因：

- `paint-corridor-playground-v3-anchored-readable` 通过了 V3 工程检查，但用户试玩后仍判定失败。
- 失败不是单个 TypeScript 或坐标 bug，而是表达链没有闭合：平台不像源物体变成的，第二幕没有清楚表达任务，第三幕画笔没有形成可交互的绘画动作。

本阶段目标：

- 保持 V3 主流程简单，不恢复能力卡默认节点，不引入 LangGraph。
- 不修改稳定 V2 路径。
- 在 V3 prompt/契约中补上非模板化的表达闭合要求，让 LLM 生成时主动处理：
  - 源物体转化为可走/可进/可互动空间。
  - 视觉物体、walkableZones、hotspot、exit、effect 共享同一空间来源。
  - 每个真实场景有明确表达任务；没有表达任务的“中间幕”应并回同一空间阶段。
  - 重要行动主体必须有动作过程，例如画笔绘画、巨人移动、门缝打开、机器推动，而不是只存在于画面里。

验收方式：

- 先跑静态检查和 build，保证工程不退化。
- 再生成新的 V3 候选，并只在质量接近优秀 V2 样本时加入主页面。
- 失败候选只保留在 `docs/generated/dream-game-v3-drafts/` 和 `apps/mobile/src/game/generated-v3/` 作为诊断，不进入主页面白名单和正向数据集。

进展：

- `v3-base-engineering-contract-2026-05-21h` 增强了“多段 transformed walkable zone 必须画成多段可见源物体”的要求。
- 新增 `paint-corridor-three-spaces-expression-director.json`，把第三幕画笔动作从“滴落”修正为“可触达低垂颜料滴，画笔在天空拖出色带”。
- 新候选 `paint-corridor-playground-v3-skybrush` 已生成、装配、构建通过，并临时进入主页面候选等待试玩。

## Phase 6.9：V2 导演纪律回迁

状态：当前纠偏方向。

用户确认：V3 目前看起来没有完整继承 v2 的关键成功能力，尤其是 `heroCompositor` 和 flag 动画。

本阶段判断：

- V3 runtime 可以支持这些能力，但 V3 生成流程目前主要围绕 `geometryAnchors`、`walkableZones`、`occludingFrames` 做工程实验。
- 这会让 LLM 关注“每个能力是否存在”，而不是先建立一个 v2 式的完整主视觉空间。
- 所以下一步不是继续叠 V3 能力，而是把 v2 的生成纪律回迁到 V3 prompt 和 V3 director 链路。

修正目标：

```text
V3 = v2 director lock / heroCompositor / flagAge animation
   + V3 geometryAnchors / occludingFrames / improved walkable surfaces / debug overlay
```

## 2026-05-21 Phase 6.8：V3 自动 director 入口

目标：把 V3 从“手写 director 测试”推进到真实主流程：

```text
用户梦境文本
  -> scripts/generate-dream-game-v3-director.mjs
  -> scripts/build-dream-game-v3-prompts.mjs
  -> scripts/generate-dream-game-v3-bundle.mjs
  -> scripts/assemble-dream-game-v3-bundle.mjs
  -> /pixel-dream?dream=[slug]
```

本阶段边界：

- 不修改 v2 stable 生成链路。
- 不把 capability library 做成默认节点。
- director 阶段只做表达判断：场景/阶段、heroCompositor、spatialSystemRecipe、motionPlan、playableSpacePlan。
- gameSpec / extension 阶段继续只实现 director，不重新设计梦。

已验证 smoke：

```text
mirror-waiting-room-v3-director-smoke
```

结果：

- 自动 director 生成通过，且正确保留为同一候车室核心空间。
- V3 prompt smoke 通过。
- V3 bundle 生成、assemble、mobile build 通过。
- 暴露并修正一个机械校验误杀：`helpers.rect` 的 absolute 检查不能只看 320 字符短窗口。
- 暴露并修正一个 prompt 类型要求：extension 读取 `level.walkableZones` 时必须先做 `?? []` 归一化，读取 `enableDelayMs` 等 V3 字段时用本地窄类型。

补充修正：

- 能力确认样本不能只证明“能动”，也不能过薄。V3 director / contract 增加温和内容密度要求：当源梦有多个具体锚点时，需要保留建立、主变化和余波/后果；这些内容必须依附在源梦物体和空间锚点上，不允许通用扩写或固定三幕模板。
- `mirror-waiting-room-v3-director-smoke` 修正纸票台阶可达性。
- `giant-umbrella-stairwell-v3` 增加顶窗后的第二场景，用于验证 V3 多场景推进能力。

质量反馈后的修正：

- 用户确认当前 V3 样本仍存在碰撞不准、画面可理解度一般、精细程度一般、剧情丰富度一般的问题。
- 因此 V3 还不能进入评分优化流程；下一步应先建立质量门槛。
- 运行时先把 grounded 平台吸附容差从 `28` 降到 `12`，减少“空气站住”的手感。
- prompt / contract 明确：非普通地面的 `walkableZone` 必须有同坐标、同时间出现的可见顶边；空气站立视为失败。
- 下一阶段目标不是继续生成更多候选，而是把碰撞可见一致、首屏可读性、主体精细度和内容密度做成 V3 的基础质量线。

具体要求：

- 空间系统梦必须优先判断是否需要 `heroCompositor`。
- 如果有 `heroCompositor`，GameSpec 只放一个主视觉 object，其他主体优先在 compositor 内部画。
- `geometryAnchors` 只服务对齐，不替代主视觉组织。
- 主动作必须由 compositor 或绑定主体读取 `activeFlags` 连续演出。
- V3 后续测试应从“用户梦境文本 -> LLM director -> V3 gameSpec/extension”跑通，而不是继续手写 director。

## Phase 6.10：V3 基线质量门

状态：进行中。先建立 warning 级质量门，不进入评分优化流程。

触发原因：

- 用户确认 V3 当前仍有空气站立、画面可理解度一般、精细度一般、剧情丰富度一般的问题。
- 这些问题如果直接进入评分数据库，会污染 prompt 版本比较，因为评分会主要反映 renderer / 生成底线不足。

本阶段目标：

- 不生成更多新梦，不扩大流程节点。
- 不修改 V2 stable。
- 在现有 `v3ContractReport` 里增加轻量 `qualityGate`，先 warning，不硬卡。
- 质量门只负责提醒工程和表达风险，不把梦境写成固定模板。

当前检查项：

- 非普通地面的 `walkableZones` 是否可能宽/高过大，导致空气站立。
- 多段台阶是否存在过高或过远的可达性风险。
- 非地面可走表面是否在 extension 中读取 `walkableZones` 或明确引用对应 id。
- 带 `visibleWhenFlag` 的可走表面是否被 extension 同步使用，避免碰撞先于视觉出现。
- `occludingFrames` 是否有 frame clipping 迹象。
- 有 trigger/effect 时是否使用 `activeFlags` + V3 motion helpers，并打开 `needsContinuousClock`。
- 单空间候选是否过紧凑，避免变成“一次互动加短特效”。
- extension 的行数、View 数、颜色数是否过低，提示画面可能过薄。

回跑样本：

```text
mirror-waiting-room-v3-director-smoke
night-dining-car-aquarium-v3
giant-umbrella-stairwell-v3
```

当前结果：

- 三个样本均可重新 assemble。
- `night-dining-car-aquarium-v3` 和 `giant-umbrella-stairwell-v3` 无质量门 warning。
- `mirror-waiting-room-v3-director-smoke` 只提示单空间偏紧凑，需要人工确认是否“内容太短”。

下一步：

- 跑完整 mobile build。
- 若 build 通过，先用这层质量门守住 V3 基线，再决定是否继续修 renderer 手感或重新生成更高质量样本。
## 2026-05-22 R3.1 九梦收束测试规则

当前 R3 不是继续堆能力，而是用测试收束能力边界。执行规则：

1. 每轮生成 3 个梦，总计 9 个梦；每轮结束后先观察问题，再做小范围工程修正。
2. 修正必须归因到 runtime、prompt/contract、quality gate 或单个样本边界，避免“这个改好了那个坏了”。
3. 不把某个成功机制写成固定剧情模板。能力规则只描述工程边界，例如来源对齐、frame 裁剪、动作同源、粒子来源和方向，不规定梦必须长成某种题材。
4. 每轮样本先入库为 `unrated`，用户试玩后再决定是否保留、优秀、隐藏或回归。
5. 本轮暂不进入 R4 画质大改；只做 R3 收束必须的稳定性、对齐、可读性和粒子/动作边界修正。

Round 1 已完成生成与初步检查：

```text
r3r1-paper-moth-library
r3r1-rain-elevator-window
r3r1-soup-bridge-canteen
```

Round 1 的主要工程修正是 `V3OccludingFrame` API 契约检查和 flag 使用识别修正。下一步进入 Round 2。

Round 2 已完成生成与初步检查：

```text
r3r2-mask-parade-mirror
r3r2-ferry-window-aquarium
r3r2-ash-hair-courtyard
```

Round 2 的主要工程修正是 frame 闭合契约：声明 `occludingFrames` 后必须实际用于裁剪或被 extension 明确引用，避免“有 frame 数据但没有 frame 行为”。该规则只约束工程闭合，不限制梦境内容。

Round 3 测试重点：
- 验证 frame 闭合规则是否减少未使用 frame。
- 补一个真实多空间/阈值转换样本，避免 R3 退化成只会单场景。
- 补一个强主体动作样本，观察动作同源是否比 Round2 更清楚。

Round 3 已完成生成与初步检查：

```text
r3r3-postbox-sorting-room
r3r3-giant-hand-thread-classroom
r3r3-greenhouse-map-rain
```

Round 3 的工程修正：
- V3 director/code 生成脚本增加瞬时 `fetch failed` 重试，减少人工补跑。
- prompt 增加 React node array key 约束，避免 warning overlay 遮挡试玩。
- `r3r3-greenhouse-map-rain` 已做对应 key 修复，draft source 和 generated module 同步。

当前 R3.1 判断：
- 九梦测试已覆盖粒子来源、frame 闭合、可走表面、多空间转换、强主体动作、材质/尺度变化。
- R3.1 仍应停留在收束阶段，下一步不是直接进入 R4 大改，而是让用户试玩九个候选并评分，决定哪些保留为正向样本、哪些作为回归或诊断。

## 2026-05-23 R3.2 纠偏规则

R3.1 九梦测试暴露了一个方向问题：能力约束和质量门已经有用，但如果继续一次性大量生成并堆叠规则，LLM 会开始像完成清单，而不是先做一个完整、明确、精致的梦境场景。

后续测试规则调整为：

1. 每次只跑一轮，一轮 3 个梦。
2. 一轮结束后先试玩、截图少量观察、记录问题，再决定是否修改 prompt / contract / quality gate / runtime。
3. 不再为了覆盖能力而强行生成楼梯、平台、桥、多场景、粒子或 frame。
4. 平台/楼梯/桥只有在梦境叙事需要“够到、进入、观察、逃离、触发下一步”时才出现；否则它们是失败倾向。
5. 新规则必须少而准，避免继续把 prompt 变成补丁清单。

R3.2 评估优先级：

1. 场景一眼可读。
2. 核心物体明确。
3. 画面整体完成度。
4. 互动从核心物体自然发生。
5. 只有梦境需要时才生成平台/楼梯/多场景。
6. 粒子、特效和 frame 只服务表达，不作为装饰或能力展示。

其中“画面整体完成度”不是单纯元素数量，而是像照相馆样本那样：空间有明确边界，主物体有细节，前中后景关系清楚，色彩和光影统一，玩家不读文字也能理解这个画面在表达什么。

## 2026-05-23 R3.2 脚本落地记录

本次修正只处理 V3 生成链路，不改 V2 stable、不改视频/API/App 壳。

已落地：
- `scripts/build-dream-game-v3-prompts.mjs` 切到 `P3-r3-lite-scene-first-2026-05-23a` / `C3-r3-lite-scene-first-2026-05-23a`。
- `scripts/generate-dream-game-v3-director.mjs` 切到 `2026-05-23-v3-lite-scene-first-director`。
- director 输出回到 scene-first：先判断真实场景、阶段、核心物体、可读空间和主动作，再给 `engineNeeds` 做短工程提示。
- `engineNeeds` 保留 Phaser 启发能力，但明确不是 checklist：walkableZones、occludingFrames、timelineMotion、connectedMotion、attachedEffects、debugOverlay 只在梦境表达需要时出现。
- gameSpec / extension prompt 保留 V2 discipline：heroCompositor、flag-age animation、主体绑定特效、frame clipping、可走表面与视觉同源。
- quality gate 的部分提示从“强制补能力”改为 `review:`，避免因为警告而把单空间梦补成平台/楼梯/能力演示。

当前原则：
- Phaser 吸收仍然是 R3 的工程目标，尤其是流畅运动、局部粒子、遮挡 frame、debug overlay、碰撞手感和连接运动。
- Prompt 默认只给短工程契约，不把能力卡、样例库或检查项全部塞给 LLM。
- 下一轮只跑 3 个梦，先看是否恢复“照相馆式”的明确场景和整体完成度，再决定是否进入新的小修正。

## 2026-05-23 R3.2 物体承载换场与源文本细节边界

用户反馈指出：很多新样本的换场仍像右侧固定出口，缺少“和画面里的东西交互后进入下一场”的梦境感；同时画面细节不够生动，音乐教室里钢琴琴键跳动那种主物体细节更接近目标。

本次边界修正：
- 换场优先由可见梦境物体、空间边界或变形后的路线承载，例如银幕、快递柜、帘子、照片、门缝、镜面、包裹、窗框、身体、钥匙等。
- `object.interaction.nextLevelId` 应优先用于“触碰某物后进入下一真实地点”；`level.exit` 只用于梦里确实存在可走入的门、路、缝、框或边界。
- 不再接受无动机的固定右侧出口作为默认推进。quality gate 只给 review warning，不硬卡。
- 画面生动细节不是硬性配额。只有当源梦文本出现主动对象、异常材质、反复声音、小动作、环境响应或不稳定空间时，才应实现为绑定源物体的视觉细节。
- 这些细节不能变成统一粒子、统一 glow 或统一 idle 动画；它们必须来自梦里的物、材质、声音或空间状态。

对应版本：
- `P3-r3-lite-scene-object-transition-2026-05-23b`
- `C3-r3-lite-scene-object-transition-2026-05-23b`
- `2026-05-23-v3-lite-scene-object-transition-director`
