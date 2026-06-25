# 研究与提升

这个文件夹用于沉淀南柯一梦核心生成体验的研究记录。这里不放运行代码，不放密钥，不放临时生成物，只记录判断、边界、问题和后续提升方向。

当前游戏体验主要由三层共同决定：

1. `DreamBrief`
   - 位置：`apps/r4-web/functions/_shared/dream-brief-llm.js`
   - 作用：把用户原始梦境整理成后续 R4 可以理解的自然梦稿、解梦信息、标签和生成提示。
   - 风险：如果这里把梦压薄、写成说明书、写入过多物理解释，后面的 R4 会从源头变差。

2. `R4 Bundle`
   - 位置：`experiments/pixel-dream-runtime-r4/scripts/r4-bundle-engine.mjs`
   - 作用：把整理后的梦稿生成 `dreamScript + extensionSource`，再编译成可运行的 `spec_json + extension_source`。
   - 风险：如果约束不够硬，可能出现单场景挤压、装饰物误写成碰撞体、画面像形状拼接、交互锚点不可读。

3. `R4 Runtime`
   - 位置：`experiments/pixel-dream-runtime-r4/runtime/` 和 `experiments/pixel-dream-runtime-r4/backends/canvas/`
   - 作用：固定游戏引擎，负责输入、物理、场景、时间线、镜头、渲染、角色形态和银色飘字显示。
   - 风险：它是轻量 2D 引擎，不会自动把弱生成结果变高级；画面质量主要来自 bundle 的 `extensionSource`。

## 文档目录

- `01_R4_Runtime_研究.md`
  - 记录当前 R4 runtime 的结构、能力、限制和验证结果。

- `02_R4_Bundle_研究.md`
  - 记录 R4 bundle 生成器如何把梦稿变成游戏，以及目前质量瓶颈。

- `03_DreamBrief_研究.md`
  - 记录 DreamBrief 当前版本、归档版本和它对游戏体验的影响。

## 当前总体判断

R4 runtime 本身是健康的，当前体验质量的主要波动来自 `DreamBrief -> Bundle` 之间的信息组织方式。后续提升不应该优先大改 runtime，而应优先让 DreamBrief 输出更像优秀旧梦稿，同时让 Bundle 层更强地保证：

- 多阶段梦不要被压成单场景。
- 可走平台、装饰物、背景、倒影、遮挡层必须分清。
- 每个场景有明确主视觉，而不是物件堆叠。
- 每个交互都有可见来源、可见变化和可感知后果。
- `extensionSource` 要承担完整画面构图，而不是只画一堆独立形状。

