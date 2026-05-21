# walkable_surface_v3

状态：已通过 Phase 2 能力验收  
用途：当梦中某个可见物体变成可站立、可穿过、可进入或可通行的空间时，让视觉表面和碰撞表面一致。

## 解决的工程问题

- 玩家从下方跳起时不应撞到平台底部。
- 玩家从上方落下时应能站在可见表面上。
- 玩家按下 / `S` 时可以从可穿表面下落。
- 碰撞启用不能早于视觉变化，否则会出现隐形平台。

## 适用的表达需求

- 梦中物体变成临时道路、桥、台阶、书页、琴键、树枝、纸桥、裂开的地面等。
- 玩家需要通过身体移动验证“这个物体真的变成空间了”。
- 变化后的路径仍然属于原物体，而不是旁边凭空生成的新路。

## 不适用场景

- 物体只是发光、显影、开门或变形，但不需要玩家站上去。
- 真实地点切换更合适，例如走进门后进入另一个房间。
- 梦核不是“可走空间变化”，强行加平台会让表达跑偏。

## 需要的 spec / extension 字段

在 `PixelDreamV3LevelSpec.walkableZones` 中使用：

```ts
{
  id: "surface-id",
  x: 420,
  y: 360,
  width: 240,
  height: 14,
  endY: 320,
  oneWay: true,
  dropThrough: true,
  visibleWhenFlag: "surface_formed",
  enableDelayMs: 700,
  debugLabel: "visible surface"
}
```

建议：

- `visibleWhenFlag` 对应触发视觉变化的真实 flag。
- `enableDelayMs` 应晚于或接近视觉表面到位时间。
- 如果表面是斜面，用 `endY` 表达终点高度。
- extension 中的可见物体应和 walkable zone 的位置、斜率、启用时间一致。

## Renderer 支持边界

- 当前支持线性单段表面，不支持曲线碰撞。
- 当前碰撞是轻量 runtime，不等价于完整物理引擎。
- 复杂多段路径应拆成多个 walkable zone。

## Debug / validation 检查点

- 开启 `G` debug，绿色 walkable zone 必须贴近可见表面。
- 从下方跳起不能撞到平台底部。
- 从上方落下能站住。
- 按下 / `S` 能掉下去。
- 触发前不能踩到隐形平台。

## 正例样本

- `v3-key-stair-lab`：琴键表面成为可走路径。
- `v3-paper-bridge-lab`：非音乐物体也可以成为可走表面，防止能力固化为琴键模板。

## 反例 / 注意事项

- 不要写成“只要物体变化就变平台”。
- 不要让碰撞区独立摆放到和可见物体不一致的位置。
- 不要用这个能力替代真实场景切换。
