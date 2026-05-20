# Scripts

## Dream Game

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

These scripts only target the pixel dream game flow. They must not be used to edit the existing API/video/Veo pipeline.
