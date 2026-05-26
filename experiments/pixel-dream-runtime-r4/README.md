# PixelDream Runtime R4 Lab

This is an isolated R4 runtime experiment. It does not modify the app shell, V2, V3, generated dreams, or prompt pipeline.

Current phase: R4 System Gate complete. The lab remains system-focused; the next step is a small Authoring Proof using the main Dream Script generation path, not repeated reference polishing.

Run locally:

```bash
python -m http.server 4184 -d experiments/pixel-dream-runtime-r4
```

Open:

```text
http://localhost:4184/
```

Open the generated-draft-only lab:

```text
http://localhost:4185/draft-lab.html
http://localhost:4185/draft-lab.html?sample=proof-night-bus-sea-window-r4
```

`draft-lab.html` is the R4 generated draft entry going forward. It does not import `samples/index.js` and never falls back to the music classroom system smoke. If a generated slug is missing, it shows a load error instead.

R4 generated drafts may include a dream-local canvas extension:

```text
generated/[slug]/spec.js
generated/[slug]/extension.js
```

`spec.js` owns structure: scenes, entities, transforms, bodies, triggers, timelines, flags, and scene switching. `extension.js` owns dream-specific drawing and visual motion. This is the R4 version of the V2/V3 Dream Extension pattern: the runtime stays fixed, while each dream can draw whatever it needs.

Layer/camera rule:

- Runtime owns world-to-screen conversion. `background`, `far`, `world`, `actor`, `effect`, `foreground`, and `ui` have stable draw order plus default parallax.
- `foreground` is for local masks and near edges, not a full-screen shell that hides the player.
- Generated `extension.js` drawers must draw from the provided entity `rect`; otherwise the result behaves like screen UI instead of a game-world object.
- `entity.parallax` is optional and should only be used when the dream needs visible depth.

Draft Lab loads `extension.js` when present and passes it to the canvas backend. If it is missing, the spec still runs through base renderer visuals.

Samples:

```text
http://localhost:4184/?sample=music
http://localhost:4184/?sample=protocol
http://localhost:4184/?sample=dream-script-compiler-smoke
```

The lab page shows only system smoke fixtures. Historical references, LLM drafts, and failed diagnostics stay directly addressable for regression, but they are hidden from the active page unless they become a deliberate proof target.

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
- Old real-LLM protocol smokes are archived under `generated/`; keep them for diagnosis, not for the main playable list.

R4.4A Dream Script compiler target:

- `?sample=dream-script-compiler-smoke` is the first high-level script-to-runtime compiler smoke.
- The script describes spaces, dream objects, interaction beats, and visible changes.
- The compiler owns R4 entity/body/trigger/timeline wiring so the LLM does not have to write low-level runtime fields directly.
- Direct LLM-to-`R4GameSpec` generation remains useful as a diagnostic path, but it is no longer the preferred product-facing authoring boundary.

R4 capability/effect boundary:

- `runtime/` owns core game structure: world, physics, timeline, camera, input, render graph, and scene switching.
- `capabilities/` owns reusable runtime capabilities that are not tied to one dream, such as player-distance-driven visual reactions.
- `samples/[dream]/custom-effects.js` owns one dream's local expression helpers. It may emit capability descriptors, but it should not import capability/runtime modules; it must return declarative Dream Script fragments and still pass schema validation.
- `effect-packs/` owns promoted reusable expression helpers only after they have proved useful across multiple dreams.
- A dream sample can use local custom effects or a promoted effect pack, but R4 core should not know about photo studios, moons, cameras, pianos, or any other story-specific object.
- `runtime/loop.js` accepts optional systems from the caller; it does not import concrete capability modules directly.

Generate a real LLM Dream Script draft without registering it in the lab page:

```bash
node experiments/pixel-dream-runtime-r4/scripts/generate-r4-dream-script.mjs --slug r4-test --dream "dream text"
```

The command writes `dream-script.json`, compiled `spec.json`, validation reports, and `spec.js` under `experiments/pixel-dream-runtime-r4/generated/[slug]/`.

Generated drafts can be opened without editing `samples/index.js`:

```text
http://localhost:4184/?sample=[slug]
```

The lab first checks registered system/reference samples. If no registered sample matches, it dynamically imports `generated/[slug]/spec.js`. Generated drafts should stay out of the static sample registry unless they become a deliberate reference or smoke fixture.

To make a generated draft visible in the lab link list during testing, add its slug to:

```text
generated/active-drafts.json
```

This file only controls navigation links. It does not import specs and does not make the draft a stable sample.
It may use either the old flat list format or the grouped directory format:

```json
[
  {
    "group": "R4 test batch 01",
    "description": "Six controlled drafts for one analysis round.",
    "items": [
      { "key": "r4-test-slug", "label": "short label" }
    ]
  }
]
```

Use one group per test batch so feedback, scores, and regressions stay easy to compare.

Hidden regression references:

- `midnight-photo-studio-reference`, `rain-bus-expression-reference`, `night-bus-window-one-pass-reference`, and `night-bus-sea-window-hybrid-reference` remain directly addressable for regression and diagnosis.
- They are hidden from the active link list while R4 System Gate is in progress.
- Do not keep polishing one hidden reference as a substitute for completing the runtime/compiler system.

Current Authoring Proof archive:

- `authoring-proof-school-giant-snow-tree`
- `authoring-proof-death-elevator-return`
- `authoring-proof-midnight-photo-studio`
- `authoring-proof-midnight-photo-studio-repair2`

These were generated through the main Dream Script route, then compiled to R4. They are directly addressable through the dynamic generated loader, but they are no longer statically imported by `samples/index.js`. They are not considered quality passes yet. The current repeated issues are critical interaction reachability, weak interaction anchors, and empty switched-to closures.

Generated draft policy:

- `generated/` is an archive of real LLM drafts and failed diagnostics.
- Do not register a generated draft in `samples/index.js` unless it is an active reference or the current smoke target.
- Failed drafts can still be imported directly by tests when they prove a validator warning or regression case.
- The old generated `r4q1-library-folding-shelves` is kept in `generated/` as archived evidence, but it is not registered in the lab because stricter R4.4A track-field validation correctly flags its `to.alpha` timeline fields as invalid.
