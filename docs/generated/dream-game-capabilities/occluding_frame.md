# occluding_frame

状态：已通过 Phase 3 能力验收  
用途：当梦境需要门框、窗框、车窗、电梯门、镜面、屏幕等空间边界时，把内部动画限制在边界内，避免图层穿帮。

## 解决的工程问题

- 门外人物、窗外海面、月亮、雨线、暖光等不应跑到框外。
- 动态背景应被空间边界裁剪，而不是盖在整个场景前面。
- debug overlay 需要能显示 frame 边界，方便检查穿帮。

## 适用的表达需求

- 电梯门缝、公交车窗、病房窗、镜子、电视屏幕、照片框、门口窥视等。
- 玩家看到的是“边界内的世界”，而不是整个场景都改变。
- 空间边界本身是梦核的一部分，例如窥探、隔离、进入、被困、外部世界逼近。

## 不适用场景

- 梦境已经切换到另一个真实地点，不需要用窗口承载。
- 变化没有明确边界，例如整片天空变色、整个操场变形。
- 为了好看硬套一个窗框，会削弱梦境本身的空间逻辑。

## 需要的 spec / extension 字段

在 `PixelDreamV3LevelSpec.occludingFrames` 中记录 debug 边界：

```ts
{
  id: "bus-window-frame",
  x: 360,
  y: 120,
  width: 520,
  height: 180,
  debugLabel: "bus window"
}
```

在 extension 中用 `V3OccludingFrame` 包裹内部动画：

```tsx
<V3OccludingFrame frame={frame} scale={scale} borderColor="#64748b">
  {/* only frame-internal moving objects */}
</V3OccludingFrame>
```

建议：

- frame 内部动画作为 children 放进 `V3OccludingFrame`。
- frame 的边框、门板或窗框应压在内部动画前景上。
- frame debug 边界应和可见窗框/门框一致。

## Renderer 支持边界

- 当前提供矩形边界裁剪。
- 复杂异形洞口需要先拆成矩形组合或在 extension 手写遮挡层。
- `occludingFrames` 主要用于 debug 和语义记录，实际裁剪由 extension primitive 完成。

## Debug / validation 检查点

- 开启 `G` debug，紫色 frame 应贴合可见边框。
- 内部动画不能跑出 frame。
- frame 边框应压住内部内容边缘。
- 玩家和场景主体不应被错误裁剪。

## 正例样本

- `v3-elevator-frame-lab`：门板、外卖员、老奶奶、暖光限制在电梯门框内。
- `v3-bus-window-frame-lab`：海面、雨线、月亮限制在公交车窗内。

## 反例 / 注意事项

- 不要把“有窗户”自动写成“窗外涨海”。
- 不要把门缝固定写成透光；门缝也可以是黑暗、风、烟、人物经过或完全静止。
- 如果梦境真正发生地点切换，优先使用 level / scene transition，而不是强行塞进 frame。
