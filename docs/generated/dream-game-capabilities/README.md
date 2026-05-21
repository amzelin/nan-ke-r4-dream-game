# Dream Game Capability Library

版本：`v3-capability-min-2026-05-21`  
状态：Phase 5 最小版，保留为研发参考库；不作为 V3 主生成流程默认输入

这个目录记录 PixelDream Renderer V3 已经验证过的实现能力。它不是剧情模板库，也不是 prompt 全量上下文。

## 使用边界

当前 V3 主流程默认不再动态选择能力卡。主流程只注入短版 V3 工程契约：

```text
可见/碰撞一致
frame 内动画不穿帮
主变化有过程
特效绑定主体或空间边界
比例由梦境决定
场景和阶段要区分
```

这个目录用于人类维护 renderer 能力、debug、复盘失败样本和未来可选实验。它不应该变成每次生成都显式选择卡片的节点。

## 历史使用顺序

1. `director` 先只读梦境文本，自由提出表达方案。
2. 系统根据已经成立的表达方案检索 2-4 张相关能力卡。
3. `implementation` 阶段读取这些能力卡，把表达方案落成 spec / extension。
4. review 阶段检查能力卡的工程契约是否满足。

这套顺序仍可用于隔离实验，但不是当前主线。禁止把整个目录提前塞给 `director`。能力卡不能告诉 LLM 梦应该怎么想，只能告诉它已经想好的表达怎么落地。

## 当前能力卡

| id | 解决的问题 | 验证样本 |
|---|---|---|
| `walkable_surface_v3` | 可见物体变成可走空间时，碰撞和视觉对齐 | `v3-key-stair-lab`, `v3-paper-bridge-lab` |
| `occluding_frame` | 门、窗、车厢、电梯等边界内动画不穿帮 | `v3-elevator-frame-lab`, `v3-bus-window-frame-lab` |
| `continuous_motion_timeline` | 互动后有持续动作过程，而不是瞬间显隐 | `v3-leaf-birds-timeline-lab`, `v3-flower-unfold-effects-lab` |
| `attached_effects` | 特效绑定主体或空间语义，不套全局滤镜 | `v3-leaf-birds-timeline-lab`, `v3-flower-unfold-effects-lab` |

## 不包含

- 不包含还没通过 V3 验证的 `scale_anchor` 独立能力卡。
- 不包含还没独立建模的 `explicit_interaction_zone` 能力卡。
- 不包含任何固定剧情套路，例如“窗户一定涨海”“门缝一定透光”“物体变化一定变平台”。

## 维护规则

- 新能力必须先有 runtime 或样本验证，再写能力卡。
- 能力卡必须有“不适用场景”和“反例/注意事项”。
- 如果用户评分显示某张能力卡诱导模板化，应优先修改能力卡，而不是继续补 prompt 规则。
