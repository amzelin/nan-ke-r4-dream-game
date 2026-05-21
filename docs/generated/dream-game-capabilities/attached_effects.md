# attached_effects

状态：已通过 Phase 4 能力验收  
用途：让特效服务梦境主体和空间语义，而不是套统一滤镜或通用粒子。

## 解决的工程问题

- 通用全屏雾、glow、粒子会让不同梦看起来一样。
- 特效如果不绑定主体，会漂移、抢戏或降低画面可理解度。
- 粒子方向如果和梦境语义不一致，会显得模板化。

## 适用的表达需求

- 某个主体正在发光、展开、散落、吸引、释放、燃烧、结霜、滴落、溶解。
- 某个空间边界在渗光、下雨、飘雪、冒烟、落灰、进水。
- 特效是交互回应的一部分，而不是背景装饰。

## 不适用场景

- 梦境主变化已经足够清楚，额外特效会遮挡主体。
- 只是为了让画面“高级”而加粒子。
- 所有梦都使用同一套上浮粒子、雾和 glow。

## 可用 primitives

```tsx
<V3AttachedGlow color="#f9a8d4" left={x} top={y} width={w} height={h} pulse={loop} scale={scale} />
<V3LightBeam color="#fde68a" left={x} top={y} width={w} height={h} rotate="-12deg" scale={scale} />
<V3RisingMotes color="#fde68a" left={x} top={y} width={w} height={h} progress={progress} scale={scale} />
<V3DriftingMotes color="#b9d986" left={x} top={y} width={w} height={h} travelY={120} progress={progress} scale={scale} />
```

语义建议：

- `V3RisingMotes`：魔法、吸引、能量、琴键唤醒、光点浮起。
- `V3DriftingMotes`：落叶、纸屑、灰尘、花瓣、雪、烟、碎片，可通过 `travelX` / `travelY` 改方向。
- `V3LightBeam`：门缝光、窗光、投影、探照。
- `V3AttachedGlow`：主体光晕、微弱呼吸、能量核心。

## Renderer 支持边界

- 当前 primitives 基于 React Native View，数量过多会卡顿。
- 粒子应少量、低透明度、贴近主体。
- 复杂粒子系统暂时不要在正式 runtime 中扩张。

## Debug / validation 检查点

- 特效起点应贴近主体或空间边界。
- 运动方向应符合梦境语义。
- 特效不能遮挡主要物体识别。
- 同一梦中不同主体可以有不同特效，不要复制同一组参数。
- 流畅度不够时先减粒子数量，不要扩全屏滤镜。

## 正例样本

- `v3-flower-unfold-effects-lab`：花瓣展开时光和粒子绑定花床。
- `v3-leaf-birds-timeline-lab`：树叶使用下落/漂移，而不是默认上浮。
- Phaser 钢琴实验：钢琴上小粒子上浮成立，因为语义是魔法感和交互吸引。

## 反例 / 注意事项

- 不要把“粒子上浮”当作高级感默认值。
- 不要把特效当成场景变化的替代品；如果梦中世界结构改变，仍应改物体、空间或路径。
- 不要让特效位置脱离主体，形成漂移色块。
