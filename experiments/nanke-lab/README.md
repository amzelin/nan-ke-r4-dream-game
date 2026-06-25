# 南柯实验室

这个目录是本地实验入口。以后本地只保留两个主要实验页面：一个运行游戏，一个查看角色形象。

它不参与 Cloudflare Pages 部署，也不替代线上产品页面。

## 入口

从仓库根目录启动静态服务：

```powershell
python -m http.server 4191 --bind 127.0.0.1
```

然后打开：

```text
http://127.0.0.1:4191/experiments/nanke-lab/index.html
```

## 页面结构

```text
experiments/nanke-lab/
├─ index.html       实验室总入口，只保留两个主入口
├─ play-lab.html    游戏运行实验：打开 generated bundle 并试玩
├─ play-lab.js
├─ avatar-lab.html  角色形象实验：查看皮肤、动作、形态
├─ avatar-lab.js
├─ lab.css
└─ README.md
```

## 游戏运行实验

```text
http://127.0.0.1:4191/experiments/nanke-lab/play-lab.html
```

这个页面只负责运行游戏。它内部承载：

```text
experiments/pixel-dream-runtime-r4/draft-lab.html
```

可以输入 `generated slug` 打开指定本地产物；不输入则打开默认 draft 页面。

## 角色形象实验

```text
http://127.0.0.1:4191/experiments/nanke-lab/avatar-lab.html
```

这个页面只负责查看角色形象。它内部承载：

```text
experiments/pixel-dream-runtime-r4/player-skin-lab.html
```

后续如果角色系统继续扩展，优先放进这个入口，而不是再散落出新的临时页面。

## 保留的旧来源页

旧页面暂时不删除，但不再作为日常入口。需要时作为内部来源或历史参考：

```text
experiments/pixel-dream-runtime-r4/draft-lab.html
experiments/pixel-dream-runtime-r4/index.html
experiments/pixel-dream-runtime-r4/player-skin-lab.html
```

## 边界

这个 Lab 只做入口整理。

不要在这里改：

- R4 generator
- R4 bundle engine
- DreamBrief
- runtime / physics / renderer
- Cloudflare Pages 产品页面
- Supabase schema

如果要改生成质量、游戏引擎或线上产品页面，应回到对应模块单独处理，并继续用 golden compare / build / 本地试玩做验证。
