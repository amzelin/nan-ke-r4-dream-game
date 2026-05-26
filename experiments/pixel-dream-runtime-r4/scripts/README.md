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
- This is recorded as a diagnostic interface setting, not yet the default `.env` setting.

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
