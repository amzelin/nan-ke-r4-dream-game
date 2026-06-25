# 梦境互动游戏 PRD

状态：Draft
最后更新：2026-05-17
范围：梦境文本生成像素横板互动小游戏
当前路线：Special-first，目标接近“午夜照相馆 v2”级别
明确边界：本 PRD 不覆盖现有梦境视频/Veo生成流程，不要求修改视频架构。

## 1. Executive Summary

### Problem Statement

仅把梦境生成文字、图片或视频，用户仍然是被动观看者。早期像素横板测试证明，梦境可以被转成可探索、可触发画面变化的互动短篇；但如果只让 LLM 填固定 GameSpec 或通用 renderer，结果容易单薄、同质化，难以达到“午夜照相馆 v2”的效果。

### Product Direction

建立独立的 Dream Game 生成能力：

```text
dream text
  -> Dream Game Director
  -> Stable Engine + Dream-specific Extension
  -> playable pixel side-scroller draft
```

产品目标不是批量生成普通小游戏，而是让每个梦都拥有自己的核心视觉机制和场景级互动变化。

核心原则：

```text
每个梦都按特殊梦境处理。
稳定的是引擎和流程。
变化的是梦专属表现。
```

### Success Criteria

MVP 阶段：

1. 80% 测试梦境能生成可运行 playable draft，无 fatal error。
2. 每个 playable draft 至少有 1 个梦专属核心机制。
3. 每个关键互动至少触发 1 个可感知的世界回应，而不是只有文字或通用粒子。回应可以是持久改写、运动过程、背景动态、空间变化、群体行为、玩法状态改变或明确的循环/停滞。
4. 生成代码只落在 dream-specific extension 范围内，不污染 Stable Engine。
5. 用户侧是一次生成任务；内部可少量分阶段，但必须共享同一导演蓝图。有限修正只用于 fatal 或最高优先级阻断问题。
6. 人工评审中，>= 60% 样例被认为“像一个可玩的梦境短篇”，而不是“梦境说明书”。
7. 经验库中至少有 3 个 accepted Review Cards 后，才把重复能力沉淀到 Base Renderer。

待定：

- 生成耗时目标。
- 端上性能帧率目标。
- 高质量像素素材接入策略。

## 2. User Experience & Functionality

### User Personas

Primary：

- 梦境记录 App 用户：希望把梦变成可进入、可探索、可分享的体验。
- 内容创作者/产品测试者：希望快速验证一个梦是否适合互动化表达。

Secondary：

- App 内 LLM/Agent：按 Special-first 协议生成 `DreamGameBundle`。
- 产品/设计/开发人员：评审生成质量，维护经验库、renderer recipe、extension 能力。

### User Stories

1. As a dream app user, I want to walk inside a dream scene so that I can experience it instead of only watching it.
2. As a user, I want interactions to visibly change the world so that the dream feels alive.
3. As a user, I want each dream game to feel specific to my dream, not like a reskinned template.
4. As a product operator, I want every generation to produce a candidate Review Card so that good and bad attempts can improve future quality.
5. As an engineer, I want dream-specific code isolated from the stable engine so that custom generation does not break the app.

### Acceptance Criteria

For each generated playable draft:

1. It loads in `/pixel-dream` without TypeScript or runtime blocking errors.
2. It includes a playable closure: `terminal`, `loop`, `endless`, or `sandbox`.
3. It includes a `dreamMechanism`: a player action, approach, wait, or observation that produces a visible dream-world response.
4. It has clear layer design: background, midground, ground, world, foreground, effects, UI.
5. It avoids full-screen triggers; default interaction radius is 40-48px unless justified.
6. It uses nearby-only hints and avoids marking every interactable object.
7. It outputs a `review-card.json` with status `candidate`.
8. Candidate Review Cards are not added to accepted experience until human or automated validation passes.
9. It uses the shared Stable Engine for movement, camera, interaction detection, dialogue/UI, scene state, and scene switching.
10. Dream-specific code may improve visuals, dream responses, and scene mutations, but must not replace the shared control scheme or create a separate playable runtime.

Playable draft hard rule:

```text
Visual preview is not playable draft.
Playable draft must enter /pixel-dream through Stable Engine + Dream-specific Extension.
```

独立 canvas/HTML 样张可以用于验证美术方向，但只能标记为 preview-only。它不能替代正式试玩产物，也不能改变 accepted v2 样例已经形成的操作手感。

For multi-scene drafts:

1. Each scene has a distinct spatial read.
2. Scene transitions come from scene objects, not generic portals.
3. A corridor, passage, transfer room, vehicle, or other liminal scene is valid when it has a clear dream function, movement texture, atmosphere, or viewpoint shift.
4. Scene count is adaptive; 2-4 scenes are acceptable when justified by the dream.
5. Core scenes must have a main interaction that produces a readable response unit and playable consequence. The response may be persistent, temporary, looping, spatial, behavioral, atmospheric, or an explicit no-change state.
6. Transition scenes are allowed, including corridors, passages, vehicles, liminal rooms, or transfer spaces.
7. Transition scenes must declare their purpose and provide readable motion, atmosphere, obstruction, or viewpoint change; they cannot be empty loading rooms.
8. The final scene must deliver a closure image that is stronger than a small prop change, generic white flash, or text reveal.

For loop/endless drafts:

1. `progressionContract` includes at least three perceptible steps.
2. Repetition changes state, visual presentation, or intentionally reinforces no-change as the theme.
3. One-layer loops are flagged as `progression_too_shallow`.

For transform drafts:

1. The before/after states are readable.
2. The after-state persists beyond the transition effect.
3. The transformation affects at least two layers.

### Non-Goals

MVP 不做：

- 不接入或改造现有视频/Veo生成。
- 不让 LLM 重写整个 React/React Native app。
- 不在单个梦里修改 Stable Engine。
- 不把独立 canvas/HTML 视觉样张当作正式 playable draft。
- 不做复杂战斗、NPC AI、真实物理或自由迷宫。
- 不做完整商业游戏关卡编辑器。
- 不自动把 candidate 经验写入 accepted 经验库。
- 不要求所有梦都有传统结尾；loop/endless/sandbox 都允许。
- 不把互动形式锁死为“物件按钮 -> 背景变化”；背景、空间、光影、角色群体和控制体验都可以成为梦的主回应。

## 3. AI System Requirements

### Model/Tool Responsibilities

LLM 负责：

- 理解梦境核心体验。
- 判断结构：`single`、`multi`、`transform`、`loop`、`endless_loop`、`sandbox`。
- 找到每个梦自己的 `dreamMechanism`。
- 输出 `DreamGameBundle`。
- 生成梦专属 extension 的实现计划或 scoped module。
- 完成 Art Director Self-Check。

程序负责：

- Scaffold 生成目录和模板。
- Normalize `DreamGameBundle`。
- 注册 `GameSpec` 与 `DreamRendererExtension`。
- 校验 schema、构建、基础可达性。
- 生成试玩入口、validate report 和 candidate Review Card。

Validator 负责：

- 阻塞 fatal errors。
- 记录 quality warnings。
- 不因审美 warning 让流程卡死。

有限修正负责：

- 仅在 fatal 或最高优先级问题阻断试玩时调用。
- 最多调用 1 次。
- 只改 dream-specific extension 或 GameSpec。
- 不改 Stable Engine。
- 如果问题是整体导演方向、主视觉或世界回应不成立，应调整 prompt pack 或重新跑 director，而不是继续补稿。

### Input/Output Contract

Input：

```json
{
  "dreamText": "string",
  "targetFormat": "pixel_side_scroller",
  "route": "special_first",
  "stableEngineVersion": "pixel-dream-engine-v2",
  "acceptedExperienceRefs": ["optional"],
  "rendererRecipeRefs": ["optional"]
}
```

LLM Output：`DreamGameBundle`

必须包含：

- `plan.title`
- `plan.coreEmotion`
- `plan.playerRole`
- `plan.structure`
- `plan.playableClosure`
- `plan.progressionContract`
- `plan.scenes[].sceneRole`
- `plan.scenes[].visualBeatSheet`
- `plan.scenes[].mainInteraction.focus`
- `plan.scenes[].mainInteraction.worldResponse`
- `plan.scenes[].mainInteraction.readabilityAnchors`
- `plan.scenes[].mainInteraction.playableConsequence`
- `extensionSpec.dreamMechanism`
- `extensionSpec.heroMomentSpec`
- `extensionSpec.customSprites`
- `extensionSpec.customLayers`
- `extensionSpec.customEffects`
- `extensionSpec.dreamResponseUnits`
- `extensionSpec.sceneMutations` only when the response is a persistent scene rewrite
- `artDirectorSelfCheck`
- `reviewCardDraft`

Generated files for draft runs:

```text
docs/generated/dream-game-drafts/[slug]/
  README.md
  dream-game-plan.json
  dream-extension-spec.json
  validate-report.json
  review-card.json

apps/mobile/src/game/generated/[slug]/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

### Evaluation Strategy

Offline evaluation:

- Maintain a benchmark set covering:
  - multi-scene journey
  - single-scene transform
  - loop/endless
  - sandbox exploration
  - object ritual
  - scene-scale metamorphosis

Benchmark balance:

```text
Do not over-sample loop/endless dreams.
For every 5 benchmark dreams, include at least 2 multi-scene journeys and at most 1 loop/endless case unless specifically testing loop quality.
```

For each benchmark, compare:

- fatal error count
- warning count
- number and depth of readable dream response units
- progression depth
- dream-specific extension count
- generic particle reliance
- layer readability

Human review:

- Review playable drafts in browser.
- Rate:
  - scene readability
  - interaction clarity
  - dream faithfulness
  - visual mechanism originality
  - whether it feels close to `午夜照相馆 v2`

Regression checks:

- Existing accepted examples must continue to build.
- Candidate examples must not be used as accepted references unless approved.

### Safety & Failure Handling

- If `GameSpec` schema is unreadable, return failure reason or fallback minimal draft.
- If extension fails to register, block and report fatal.
- If output only has text interaction, validator warns. If this reflects a weak director plan, regenerate from director or improve the prompt pack instead of patching a response into a weak draft.
- If extension needs Stable Engine support, write `engineNeeds` instead of modifying core directly.
- Candidate Review Cards require explicit acceptance before entering formal retrieval.

## 4. Technical Specifications

### Architecture Overview

```text
Dream Text
  -> generate_dream_game_job
  -> assemble_validate_build
  -> playable draft
```

Default product path should feel like one generation task. Internally it may use `director -> gameSpec -> extension` to avoid API timeouts, but later stages must implement the locked director plan rather than redesigning it. Limited repair is reserved for fatal errors or top-priority blocking failures. `validate-report`, `final-package`, and `review-card` are produced as assembly outputs, not separate orchestration nodes.

Current implementation surface:

- Route: `apps/mobile/app/pixel-dream.tsx`
- Renderer: `apps/mobile/src/components/pixel-dream-renderer-v2.tsx`
- Specs: `apps/mobile/src/game/pixel-dream-v2-spec.ts`
- Extension API: `apps/mobile/src/game/dream-renderer-extension.ts`
- Manifest/validator: `apps/mobile/src/game/dream-game-manifest.ts`
- Draft outputs: `docs/generated/dream-game-drafts/`

Generated module surface:

- `apps/mobile/src/game/generated/[slug]/manifest.ts`
- `apps/mobile/src/game/generated/[slug]/game-spec.ts`
- `apps/mobile/src/game/generated/[slug]/dream-renderer-extension.tsx`

### Integration Points

Current:

- Expo web/mobile UI.
- Local TypeScript GameSpec.
- Documentation-based draft workflow.

Future:

- App dream record detail page may link to generated dream game drafts.
- API may store `DreamGameBundle`, `GameSpec`, `DreamRendererExtension` metadata, validation report, and Review Card.
- Experience retrieval may read only accepted Review Cards and renderer recipes.

Explicit non-integration for MVP:

- No dependency on existing video generation jobs.
- No dependency on Veo provider.
- No changes required to video task states.

### Data Requirements

Potential future entities:

- `dream_game_bundles`
- `dream_game_specs`
- `dream_game_extensions`
- `dream_game_reviews`
- `dream_game_assets`
- `stable_engine_versions`

MVP can remain file/spec based until product direction is validated.

### Security & Privacy

- Dream text may contain sensitive personal content.
- Do not send dream data to extra providers beyond selected LLM/provider without explicit product decision.
- Do not expose private dream games publicly by default.
- Logs should avoid storing API keys or provider secrets.
- Generated extension code must be scoped and reviewed by build validation before running in app.

### Observability & Testing

Required checks:

```powershell
npm exec --yes pnpm@10.33.2 -- --filter @dream/mobile build
```

Browser checks:

```powershell
Invoke-WebRequest -Uri http://localhost:8081/pixel-dream?dream=photo -UseBasicParsing
Invoke-WebRequest -Uri http://localhost:8081/pixel-dream?dream=rain-bus-stop -UseBasicParsing
Invoke-WebRequest -Uri http://localhost:8081/pixel-dream?dream=paper-orchard -UseBasicParsing
```

Future automated checks:

- Schema validation for `DreamGameBundle`.
- Schema validation for `GameSpec`.
- Extension registration validation.
- Reachability check from spawn to playable closure.
- Visual capability check: at least one readable dream response unit exists.
- Screenshot review for accepted examples.

## 5. Risks & Roadmap

### Phased Rollout

MVP:

- Keep `/pixel-dream` as prototype route.
- Maintain `午夜照相馆 v2` as quality reference.
- Generate drafts into docs/generated and generated game module folders.
- Continue manual review.

v1.1:

- Add automated `DreamGameBundle` schema validation.
- Add Stable Engine extension API.
- Add accepted experience retrieval.
- Add asset mapping for repeated visual changes.

v2.0:

- Integrate into dream record UI.
- Store generated game artifacts in backend.
- Support user regeneration and variant comparison.
- Support higher-quality sprite/tileset assets.

### Technical Risks

1. LLM produces plausible but unplayable extensions.
2. Dream-specific code may grow messy if extension API is too loose.
3. Visual changes become repetitive if art director pass is skipped.
4. Loop/endless dreams need richer state progression than current renderer supports.
5. High-quality visuals require asset pipeline, not only code sprite.
6. Too many LangGraph nodes may slow generation and increase context drift; the default MVP path should stay at one generation task plus one assembly/validation/build step. Limited repair is not a normal creative node.

### Product Risks

1. Some dreams may not have enough action or tension to become strong games.
2. Users may compare pixel games against polished commercial games.
3. If generated games feel generic, the feature may reduce trust in personalization.
4. If interaction is too hidden, users may get stuck.
5. If interaction hints are too explicit, exploration feeling is lost.

### Open Questions

1. Should dream games become a separate output type next to video, or an experimental mode?
2. What quality threshold is required before showing this to normal users?
3. What is the target generation time?
4. How strict should generated extension code review be before execution?
5. What asset quality level is acceptable for MVP?

## Current References

Accepted reference:

- `午夜照相馆 v2`

Candidate references:

- `雨站牌 loop v2`
- `Paper Orchard v2`

Core docs:

- `docs/梦境互动游戏生成流程.md`
- `docs/梦境互动游戏经验库.md`
- `docs/梦境互动游戏渲染配方.md`
- `docs/梦境互动游戏工作日志.md`
