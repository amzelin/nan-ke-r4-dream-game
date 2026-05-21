# Scripts

## Dream Game

Script naming boundary:

```text
check-*     read-only validation, never writes project files
generate-*  calls the text model and creates a draft bundle
assemble-*  converts an existing bundle into playable generated modules
```

`generate-dream-game-bundle.mjs` runs the current high-quality text-API workflow:

```bash
node scripts/generate-dream-game-bundle.mjs --slug mirror-market --label "镜子夜市" --dream "梦境文本"
```

User-facing flow is one generation job. Internally it runs a few locked stages to avoid provider timeouts:

```text
director -> gameSpec -> extension -> assemble -> mobile build
```

`director` is the source of truth; later stages implement that plan rather than redesigning the dream. Use `--resume` after a provider timeout to reuse `.tmp/dream-game-generation/[slug]/director.json` and `game-spec.ts`, so retries do not change the director plan:

```bash
node scripts/generate-dream-game-bundle.mjs --slug mirror-market --label "镜子夜市" --dream "梦境文本" --force --resume
```

`dream-game-prompt-pack.mjs` is the active runtime prompt pack for this generator. It is the part the text-generation LLM actually receives; docs and Codex skills only affect the generator after their rules are compressed into this file.

Prompt versions are archived in:

```text
scripts/dream-game-prompt-packs/
```

Current quality baseline:

```text
2026-05-19-runtime-v6.0-baseline
```

`v6.2.3` is archived as experimental and should not be treated as the active baseline unless it beats v6.0 in visual readability and playable dream response.

`assemble-dream-game-bundle.mjs` assembles a dream interactive game bundle into the stable generated module layout:

```bash
node scripts/assemble-dream-game-bundle.mjs docs/generated/dream-game-drafts/[slug]/input-bundle.json
```

Renderer V3 uses an isolated draft/generated path. It must not reuse the v2 stable generator or generated directory:

```bash
node scripts/build-dream-game-v3-prompts.mjs --director docs/generated/dream-game-v3-drafts/_smoke/mock-director.json --slug glass-library-v3-llm-smoke --id glass-library-v3-llm-smoke-lab --label "V3 LLM 烟测：玻璃图书馆"
node scripts/generate-dream-game-v3-bundle.mjs --prompt-dir .tmp/dream-game-v3-prompt-smoke/glass-library-v3-llm-smoke --resume
node scripts/assemble-dream-game-v3-bundle.mjs docs/generated/dream-game-v3-drafts/glass-library-v3-llm-smoke/input-bundle.json
```

V3 output goes to:

```text
docs/generated/dream-game-v3-drafts/**
apps/mobile/src/game/generated-v3/**
```

V3 automatic director entry:

```bash
node scripts/generate-dream-game-v3-director.mjs --slug mirror-waiting-room-v3 --id mirror-waiting-room-v3-lab --label "V3 Mirror Waiting Room" --dream "dream text"
```

The V3 director entry writes only `docs/generated/dream-game-v3-drafts/[slug]/director.json` plus `.tmp` diagnostics. The full V3 flow is:

```text
dream text -> generate-dream-game-v3-director -> build-dream-game-v3-prompts -> generate-dream-game-v3-bundle -> assemble-dream-game-v3-bundle -> mobile build
```

Current V3 generation status: V3 can produce assembled buildable candidates and has geometry anchors, occluding frames, debug overlay, and improved walkable-surface support. It is not yet a stable quality baseline because the V3 generation path still needs to inherit the V2 director discipline: director lock, heroCompositor, and flagAge-driven animation.

V3 prompt generation now uses a short base engineering contract by default. The contract must be understood as `V2 successful workflow + Phaser-inspired engine abilities rebuilt inside PixelDream`, not as a separate V3-only template or a direct Phaser runtime replacement. The capability-card library remains a research/reference directory and is not part of the default generation flow.

`check-dream-game-evaluations.mjs` is a read-only consistency check for the evaluation database and page registry:

```bash
node scripts/check-dream-game-evaluations.mjs
```

It checks:

```text
docs/generated/dream-game-evaluations/dreams.json
docs/generated/dream-game-evaluations/prompt-runs.json
apps/mobile/src/game/dream-game-registry.ts
apps/mobile/src/game/generated/**
```

It verifies that page-visible dreams are recorded in `dreams.json`, prompt run references are valid, excellent page badges match excellent classifications, generated paths exist, and average scores match the rated samples. It may print warnings for missing historical `userInput`, but warnings do not fail the check.

`check-utf8.mjs` is a read-only encoding check:

```bash
node scripts/check-utf8.mjs
```

These scripts only target the pixel dream game flow. They must not be used to edit the existing API/video/Veo pipeline.
