# Paper Orchard

状态：历史候选输出 / transform 对照材料。
注意：本 draft 生成于 Special-first 路线收束之前，不代表当前主协议。当前主协议以 `docs/梦境互动游戏生成流程.md` 的 Special-first 版本为准。

本轮模拟身份：App 内 dream game LLM。

## 全新短梦境输入

我梦见自己回到一间空教室，所有课桌都长出卷曲的纸芽。黑板上画着一扇歪斜的粉笔窗，我一碰窗台，窗外的树影就流进来，课桌依次开成白色纸花，最后整间教室变成一座安静果园。

## 生成流程摘要

1. Design Node：生成 `DreamGamePlan`，结构选择为 `transform`，闭合为 `terminal`。
2. Compile + Normalize：只模拟关键展开，不输出完整 `GameSpec`。
3. Validate：无 fatal errors，仅有轻度 warnings；因此不调用 LLM repair。
4. Auto Enhance：只做局部增强，增加靠近粉笔窗时的 silhouette reveal 和 nearby-only hint。
5. Final Package：输出 playable draft 包装信息。
6. Review Card：仅保存为 candidate，不写入正式经验库。

## 文件

- `dream-game-plan.json`
- `compile-normalize-summary.json`
- `validate-report.json`
- `auto-enhance.json`
- `final-package.json`
- `review-card.json`

## 自评

- 是否像 playable draft，而不是梦境说明书：是。玩家可以移动、触摸粉笔窗、观察教室变形并进入闭合。
- 是否有清楚的主视觉：是。黑板上的粉笔窗是最大形状和主焦点。
- 是否有足够的画面变化：是。粉笔窗打开、树影入场、纸芽变纸花、前景纸条飘动、靠近时出现剪影。
- loop/endless progression 是否足够：不适用。本轮为 terminal closure，不是 loop/endless。
