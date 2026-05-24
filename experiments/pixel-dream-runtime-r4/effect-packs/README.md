# R4 Effect Packs

This folder is for promoted reusable dream-expression packs only.

Do not put a one-off dream's first custom idea here. Keep it beside the dream sample as `custom-effects.js` until it has been validated across samples.

Boundary:

- `runtime/` stays dream-agnostic.
- `capabilities/` contains reusable mechanisms, such as proximity-driven visual reactions.
- `samples/[dream]/custom-effects.js` contains one dream's local expression choices.
- `effect-packs/` contains custom effects that have proved reusable enough to become shared vocabulary.

An effect pack should return declarative Dream Script fragments, not mutate runtime state, create timers, touch DOM/canvas, or bypass schema validation.
Effect packs should also stay deterministic: no clocks, randomness, network calls, storage, browser globals, or direct capability/runtime imports.
