# R4 Scripts

Current generated-dream path:

```bash
node experiments/pixel-dream-runtime-r4/scripts/generate-r4-bundle.mjs --slug r4-test --dream "..."
```

This asks the text model for one bundle:

```text
dreamScript     -> spaces, entities, bodies, triggers, beat timelines, scene switches
extensionSource -> dream-local canvas drawing/effects for generated/[slug]/extension.js
```

Use this path when testing whether R4 can recover the V2/V3-style boundary:
fixed runtime plus dream-specific expression.

## R4 Flow Runner

`run-r4-flow.mjs` is the named R4 test-flow orchestrator. It is a testing helper, not a runtime/generator dependency.

Use it when one test round needs to run multiple dreams through the full chain:

```text
raw dream -> normalize-dream-brief -> generate-r4-bundle -> build-r4-game-summary -> generate-r4-insights
```

Example:

```powershell
node experiments\pixel-dream-runtime-r4\scripts\run-r4-flow.mjs `
  --manifest .tmp\r4-flow08-manifest.json
```

Dry run without calling LLMs:

```powershell
node experiments\pixel-dream-runtime-r4\scripts\run-r4-flow.mjs `
  --manifest .tmp\r4-flow08-manifest.json `
  --dry-run
```

Boundary:

- It only reads a manifest, calls existing scripts, writes run logs, optionally mounts successful generated samples, and optionally runs validation tests.
- It must not modify runtime, renderer, compiler, generation prompts, or generated game logic.
- Existing scripts remain directly runnable without this runner.
- Current design notes: `docs/梦境互动游戏R4 Flow Runner测试流程.md`.

## User Dream Entry Server

`serve-dream-entry.mjs` is a local user-facing wrapper around the existing R4 Flow Runner:

```powershell
node experiments\pixel-dream-runtime-r4\scripts\serve-dream-entry.mjs 4186
```

Open:

```text
http://localhost:4186/dream-entry.html
```

Boundary:

- It serves the new `dream-entry.html` page and exposes `POST /api/user-dreams/generate`.
- The API writes a temporary manifest under `.tmp/r4-user-dreams/`, then calls `run-r4-flow.mjs`.
- It uses the current stable `https://www.right.codes/codex-pro/v1` + `gpt-5.5` + `responses` route.
- It does not edit runtime, renderer, compiler, prompts, V2/V3, or generated game logic.

## Dream brief normalization

`normalize-dream-brief.mjs` is a separate text-only preprocessing path:

```powershell
$env:TEXT_BASE_URL = "https://www.right.codes/codex-pro/v1"
$env:TEXT_MODEL = "gpt-5.5"
node experiments\pixel-dream-runtime-r4\scripts\normalize-dream-brief.mjs `
  --api-mode responses `
  --model gpt-5.5 `
  --mode faithful `
  --slug brief-test `
  --dream "用户原始梦境描述"
```

It writes only:

```text
experiments/pixel-dream-runtime-r4/briefs/[slug]/
  raw-dream.txt
  normalized-dream.txt
  brief.json
  prompt.txt
  response.txt
  response.meta.json
  brief-validation.json
  README.md
```

Boundary:

- This script does not call `generate-r4-bundle.mjs`.
- It does not generate `spec.js`, `extension.js`, `bundle.json`, or active drafts.
- It is used to test whether raw user dreams can be normalized to stable information density before R4 generation.
- If the brief is approved, pass `normalized-dream.txt` manually to `generate-r4-bundle.mjs` in a separate step.

Modes:

- `--mode faithful` is the default. It clarifies and densifies the raw dream while avoiding major new plot beats.
- `--mode expanded` is opt-in. It must produce at least 300 Chinese characters and can add source-grown spaces, consequences, transitions, or 1-3 dream-compatible playable beats so short user dreams can better use R4's interactive capacity.
- Expanded mode must write additions into `addedMajorBeats` and report `sourceFidelityRisk` in `brief.json`.
- Expanded mode may use `capabilityHints` for R4 affordances such as body/object transformation, environment level changes, bounded-view reveals, material motion, or object-becomes-path. These are optional affordances, not templates; each hint must cite a dream source anchor, and tempting unsupported affordances should be listed in `rejectedCapabilities`.
- Expanded mode uses a private playable-progression self-check, but it must still output a natural one-paragraph `normalizedDream` for downstream R4 generation, not a visible plan or checklist.
- Expanded mode also privately checks scene readability for a drawable side-scroller space: dreamer position, main source object, route/boundary, spatial change, and place-identifying objects. This reasoning should be folded into the paragraph, not output as a structure.

## 2026-05-25 interface note: gpt-5.5 pro route

The previous default route is:

```text
TEXT_BASE_URL=https://right.codes/codex/v1
TEXT_MODEL=gpt-5.4-medium
api-mode=responses
repair=critical
```

On 2026-05-25 this route repeatedly failed before JSON output with:

```text
[data:stream_interrupted TypeError terminated]
```

The successful diagnostic long-generation route was:

```powershell
$env:TEXT_BASE_URL = "https://www.right.codes/codex-pro/v1"
$env:TEXT_MODEL = "gpt-5.5"
node experiments\pixel-dream-runtime-r4\scripts\generate-r4-bundle.mjs `
  --api-mode responses `
  --model gpt-5.5 `
  --max-tokens 22000 `
  --slug r4-test `
  --dream "..."
```

Verified sample:

```text
r4-detemplate-rain-schoolyard-gpt55-pro-responses-retry2
```

Notes:

- `codex-pro/v1` + `chat/completions` can answer a tiny ping, but long R4 bundle generation returned an upstream provider error.
- `codex-pro/v1` + `responses` + `gpt-5.5` worked for the old rain schoolyard dream when `--max-tokens 22000` was used.
- For current R4 real generation, explicitly override `TEXT_BASE_URL=https://www.right.codes/codex-pro/v1` in the command environment. The checked-in local `.env` may still contain the older `https://right.codes/codex/v1`; using it makes the supplier page show `codex` instead of `codexpro` and can reintroduce stream interruption / JSON truncation.

## 2026-06-01 interface note: DeepSeek secondary route

R4 bundle generation now has an explicit provider switch. The old text route remains the default:

```powershell
node experiments\pixel-dream-runtime-r4\scripts\generate-r4-bundle.mjs `
  --provider auto `
  --api-mode responses `
  --model gpt-5.5 `
  --max-tokens 22000 `
  --slug r4-test `
  --dream "..."
```

DeepSeek is a separate diagnostic route, not a replacement for the GPT/right.codes path:

```powershell
$env:DEEPSEEK_API_KEY = "..."
node experiments\pixel-dream-runtime-r4\scripts\generate-r4-bundle.mjs `
  --provider deepseek `
  --api-mode chat `
  --model deepseek-v4-pro `
  --max-tokens 22000 `
  --timeout-ms 480000 `
  --slug r4-test-deepseek `
  --dream "..."
```

DeepSeek settings:

- Base URL defaults to `https://api.deepseek.com`; override with `DEEPSEEK_BASE_URL` only if needed.
- Default model is `deepseek-v4-pro`; override with `DEEPSEEK_MODEL` or `--model`.
- The generator uses non-streaming `chat/completions` plus JSON mode for DeepSeek.
- DeepSeek requests include `thinking: { type: "disabled" }` by default; override with `DEEPSEEK_THINKING` only for isolated experiments.
- When `DEEPSEEK_THINKING=enabled`, set `DEEPSEEK_REASONING_EFFORT=high` for the first quality A/B test; reserve `max` for one-off complex dreams because it may be slower.
- Do not write real API keys into tracked files. Keep them in the shell environment or local `.env`.

Verified diagnostic sample:

```text
r4-deepseek-provider-smoke
```

Result: non-streaming chat returned complete JSON without interruption. One critical repair pass was used because the initial draft referenced a renderer-only visual type. Final authoring blockers were zero.

## 2026-05-26 batch 01 failure notes

Route used:

```text
TEXT_BASE_URL=https://www.right.codes/codex-pro/v1
api-mode=responses
model=gpt-5.5
max-tokens=22000
```

Successful drafts currently visible in `R4 test batch 01 - next 6`:

```text
r4-batch01-hotel-mirror-rain-gpt55-pro
r4-batch01-canteen-moon-ladle-gpt55-pro
r4-batch01-library-fish-lift-gpt55-pro
```

Failed or hidden drafts:

```text
r4-batch01-rooftop-bell-train-gpt55-pro
```

Generated complete files, but failed authoring blockers:

- The copper bell and train clothesline rail were above ordinary standing reach.
- Large foreground entities risked covering the player or midground.
- Diagnosis: the dream image uses elevated objects, but the generated route did not create a natural reachable interaction relation.

```text
r4-batch01-greenhouse-swimming-shadows-gpt55-pro
```

Generated complete files, but failed authoring blockers:

- The blue-corridor shadow fish trigger was above ordinary standing reach.
- Diagnosis: scene transition worked, but the arrival-space interaction anchor was not reachable.

```text
r4-batch01-stadium-roommate-goal-gpt55-pro
```

Failed before usable artifacts:

- JSON was truncated inside `extensionSource`.
- Diagnosis: long dream-local drawing code exceeded the practical response budget even at `--max-tokens 22000`.

Keep these hidden from Draft Lab navigation unless used as explicit diagnostics.

Older Dream Script-only path:

```bash
node experiments/pixel-dream-runtime-r4/scripts/generate-r4-dream-script.mjs --slug r4-test --dream "..."
```

This asks the text model for high-level Dream Script, then compiles it to R4GameSpec. Keep it for compiler/protocol diagnosis, but it is not enough for quality tests that need dream-local custom drawing.

`--dream` is required. Do not keep a built-in sample dream in the script; otherwise the authoring route quietly drifts toward old reference dreams.

Diagnostic / legacy path:

```bash
node experiments/pixel-dream-runtime-r4/scripts/generate-r4-spec.mjs --diagnostic --slug r4-test --dream "..."
```

This asks the text model for low-level R4GameSpec directly. Keep it only for protocol diagnosis. It is not the product-facing route while R4 System Gate is active.

The `--diagnostic` flag is required so this path is not run accidentally.
