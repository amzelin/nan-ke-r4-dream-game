# PixelDream Runtime R4 Lab

This is an isolated R4 runtime experiment. It does not modify the app shell, V2, V3, generated dreams, or prompt pipeline.

Run locally:

```bash
python -m http.server 4184 -d experiments/pixel-dream-runtime-r4
```

Open:

```text
http://localhost:4184/
```

Samples:

```text
http://localhost:4184/?sample=music
http://localhost:4184/?sample=protocol
http://localhost:4184/?sample=rain-bus-expression-reference
http://localhost:4184/?sample=night-bus-window-one-pass-reference
http://localhost:4184/?sample=corridor-window
http://localhost:4184/?sample=r4-protocol-bridge-mirror-hall-v5
http://localhost:4184/?sample=r4q1-rain-bus-umbrella-platform
http://localhost:4184/?sample=r4q1-giant-broom-courtyard
```

The lab page shows each sample's stage, source, role, and validator status. This keeps R4 engineering samples separate from quality references.

Controls:

- `A/D` or arrow keys: move
- `W` / up / space: jump
- `S` / down: drop through a one-way platform
- `E`: interact
- `C` or `G`: debug overlay

R4.1 target:

- One world coordinate system.
- One physics/collision system.
- One game loop / timeline clock.
- One render graph / layer order.
- Visual, collider, trigger, and debug data derived from the same entity transform.

R4.2 protocol smoke target:

- `?sample=protocol` uses only declarative entities and timelines.
- It does not use React Views, CSS layout, Phaser scenes, or free-form helper code.
- `?sample=corridor-window` is a real LLM-generated engineering smoke. It validates the R4 authoring path, but it is not a visual-quality reference.
- `?sample=r4-protocol-bridge-mirror-hall-v5` is a real LLM protocol-bridge smoke after timeline track-field validation, phase-rich scene split guidance, and per-scene player validation were tightened. It is not a scoring sample.

R4.4A expression-layer development:

- `?sample=rain-bus-expression-reference` is a handmade reference for semantic visual primitives, sustained atmosphere, and multi-scene scene completeness. It is not a scoring sample.
- `?sample=night-bus-window-one-pass-reference` is a clean one-pass expression reference. It tests whole-scene composition and interaction continuity without continuing to patch the older rain bus reference.

R4.4 round 1 failed diagnostics:

- `?sample=r4q1-rain-bus-umbrella-platform` tests multi-scene flow.
- `?sample=r4q1-giant-broom-courtyard` tests strong subject action and object-to-platform transformation.

These samples are engineering diagnostics. They failed the visual richness/readability bar and should not be used for scoring or as R4 baseline candidates.

The old generated `r4q1-library-folding-shelves` is kept in `generated/` as archived evidence, but it is no longer registered in the lab because stricter R4.4A track-field validation correctly flags its `to.alpha` timeline fields as invalid.
