# 梦境互动游戏 README

状态：当前入口文档
最后更新：2026-05-18

本文是“梦境文本 -> 像素横板互动游戏”这条产品线的阅读入口。现有梦境视频/Veo流程不归本文管理。

## 1. 先读顺序

1. `docs/梦境互动游戏文件结构规范.md`
   - 决定文件放哪里、哪些地方不能放、正式 playable draft 和草稿记录怎么区分。
2. `docs/梦境互动游戏生成流程.md`
   - 决定 LLM 和程序怎么协作，主链路是 `generate_bundle_once -> assemble_validate_preview -> optional_patch_once`。
3. `docs/梦境互动游戏PRD.md`
   - 决定产品目标、验收标准、非目标和风险。
4. `docs/梦境互动游戏经验库.md`
   - 沉淀 accepted/candidate 的经验，但不是模板库。
5. `docs/梦境互动游戏渲染配方.md`
   - 提供构图、图层和画面变化参考，不决定主协议。
6. `docs/梦境互动游戏工作日志.md`
   - 记录推进过程和关键决策，避免忘记历史。

早期文档 `docs/像素梦境游戏制作流程.md` 和 `docs/像素横板梦境游戏原型.md` 只作历史参考，不作为当前主协议。

## 2. 当前运行结构

```text
docs/generated/dream-game-drafts/[slug]/
  -> apps/mobile/src/game/generated/[slug]/
  -> apps/mobile/src/game/dream-game-registry.ts
  -> apps/mobile/app/pixel-dream.tsx
  -> apps/mobile/src/components/pixel-dream-renderer-v2.tsx
```

含义：

- `docs/generated/dream-game-drafts/[slug]/` 保存 LLM 草稿、评审和验证记录。
- `apps/mobile/src/game/generated/[slug]/` 保存正式可试玩模块。
- `apps/mobile/src/game/dream-game-registry.ts` 是试玩入口注册表，新梦接入 `/pixel-dream` 时只改这里。
- `apps/mobile/app/pixel-dream.tsx` 是页面壳，不承载单个梦的业务逻辑。
- `PixelDreamRendererV2` 是稳定引擎和 Base Renderer，不随单个梦改。

## 3. LLM 允许生成什么

LLM 可以生成：

```text
docs/generated/dream-game-drafts/[slug]/
apps/mobile/src/game/generated/[slug]/manifest.ts
apps/mobile/src/game/generated/[slug]/game-spec.ts
apps/mobile/src/game/generated/[slug]/dream-renderer-extension.tsx
```

LLM 不应该修改：

```text
apps/mobile/src/components/pixel-dream-renderer-v2.tsx
apps/mobile/app/pixel-dream.tsx
apps/api/**
视频/Veo流程文件
README.md
.tmp/**
```

接入新梦时，如果需要让页面可选中，应由程序或人工把 manifest 加到 `dream-game-registry.ts`，而不是让 LLM 修改页面壳。

## 4. 当前迁移状态

已按 generated module 接入：

- `midnight-photo-studio`：accepted 质量标杆。
- `lost-property-station`：candidate，验证 Dream Extension 接入层。

仍在历史大 spec/fallback 中：

- `deepsea-mall`
- `paper-orchard`
- `rain-bus-stop`
- `saturn-highway`
- v1/legacy 原型

这些历史样例可以试玩，但新梦不应照着它们继续往 `pixel-dream-v2-spec.ts` 或 renderer 主文件里塞代码。
