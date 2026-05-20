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
