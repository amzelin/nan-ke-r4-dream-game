# continuous_motion_timeline

状态：已通过 Phase 4 能力验收  
用途：让互动后的主要变化有 start / middle / result，而不是瞬间显隐或只换背景。

## 解决的工程问题

- 互动后只切换 `visibleWhenFlag` 会显得生硬。
- 复杂动作容易把时间戳当 elapsed 写错。
- 同一核心空间的不同阶段不应被误拆成多个静态 level。

## 适用的表达需求

- 物体连续变形：树叶变鸟、花瓣展开、琴键伸出、门缝打开。
- 人物经过：巨人转头、外卖员走过门缝、护士影子靠近。
- 空间推进：海面上升、光线铺进来、烟雾钻入楼缝、雪坑被压实。
- 循环/停滞：梦核本身是重复、回退、无法完成。

## 不适用场景

- 梦境描述本身就是突然跳切或断片。
- 玩家进入了真实的新地点，应切换 level，而不是把所有变化塞进同一空间。
- 只有一次微小反馈，不需要持续动画。

## 需要的 helpers / 字段

使用 `activeFlags` 触发时间，通过 helpers 计算进度：

```ts
const open = v3EaseInOut(v3Progress(context, "door_opened", { durationMs: 1600 }));
const shimmer = v3Yoyo(v3Loop({ now }, 2200));
const secondPhase = v3Phase(context, "door_opened", 900, 1500);
```

建议：

- 一个主变化至少有开始状态、中间状态和结果状态。
- 使用 `v3Progress` 表达一次性动作。
- 使用 `v3Loop` / `v3Yoyo` 表达持续环境运动。
- 使用 `v3Phase` 表达延迟出现的第二阶段。
- 不要手写 `Date.now() - flag` 逻辑散落在多个地方。

## Renderer 支持边界

- 当前是轻量时间线 helper，不是完整 timeline 编辑器。
- 复杂多角色编舞仍需要 extension 手写。
- 时间线只能保证计算方式稳定，不能自动保证画面可读。

## Debug / validation 检查点

- 触发后 0 秒、1 秒、结束时画面应能看出动作过程。
- 同一核心空间的阶段变化优先用 flag/effect，而不是拆多个静态 level。
- 如果动作解锁后续通路，后续通路应等视觉动作接近完成再启用。
- 循环动作不应遮挡主视觉。

## 正例样本

- `v3-leaf-birds-timeline-lab`：树叶从树冠连续离开并变成鸟。
- `v3-flower-unfold-effects-lab`：花瓣逐层展开。
- `death-elevator-return-cabin-readable`：轿厢视角中的门缝、人物经过和暖光推进，是此能力的内容目标参考。

## 反例 / 注意事项

- 不要固定成“点击 A -> 动作 -> 新路径出现”。有些梦是循环、等待、失败、窥视或退回。
- 不要把所有梦都压成单场景；真实地点变化仍应切换场景。
- 不要用动画掩盖主体比例和物体可读性问题。
