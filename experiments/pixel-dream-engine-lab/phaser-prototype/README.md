# Phaser Prototype: Piano Key Stair

这是一个隔离的 Phaser 原型，用来验证成熟 2D 引擎是否能改善 PixelDream 的底层问题。

## 不接入主线

- 不依赖 `apps/mobile`。
- 不修改 PixelDream Renderer v2。
- 不写入样本数据库。
- 不改变 LLM 生成流程。

## 这次只验证

- 可见琴键和可踩碰撞体是否能稳定对齐。
- 白键是否能从原钢琴键盘位置连续伸成楼梯。
- Phaser 的 physics / camera / input / tween 是否比当前手写 renderer 更适合做底层。
- 车窗、电梯门缝这类空间边界是否能更稳定地做遮挡和连续变化。
- 在保留 Phaser 清晰碰撞的同时，是否还能叠加 PixelDream 式的柔光、暗角、雾层和漂浮颗粒。
- 不同梦境能否使用不同的视觉机制，而不是套同一组通用特效。

## 运行

从仓库根目录启动一个静态服务器：

```bash
python -m http.server 4175 -d experiments/pixel-dream-engine-lab/phaser-prototype
```

然后打开：

```text
http://localhost:4175/
```

## 操作

- `1/2/3`：切换钢琴、夜车、电梯三个隔离实验
- 页面右上角按钮：也可以直接切换三个实验，避免键盘焦点没生效
- `A/D` 或方向键：左右移动
- `W` / 上方向键 / 空格：跳跃
- `S` / 下方向键：站在琴键平台上时向下落下
- `E`：靠近钢琴或窗口时交互
- `C`：显示/隐藏碰撞调试框

## 注意

当前版本通过 CDN 加载 Phaser 3.88.1。它是实验，不作为产品依赖决策。

这个原型不是 app 里的 LLM 自动生成结果，而是 Codex 手写的引擎学习样例，用来观察第三方引擎能解决哪些底层问题、不能解决哪些梦境语义问题。
