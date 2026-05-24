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
