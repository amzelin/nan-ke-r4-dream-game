# R4 DreamBrief Version Archive

This folder keeps explicit snapshots of DreamBrief prompt/code variants used for R4 quality comparison.

These files are archives, not active runtime entry points. The active implementation remains:

`apps/r4-web/functions/_shared/dream-brief-llm.js`

## Snapshots

- `dream-brief-llm.head-baseline-20260621.js`
  - Source: `HEAD:apps/r4-web/functions/_shared/dream-brief-llm.js`
  - Meaning: the committed baseline before the current local DreamBrief tuning.
  - Use: restore or compare the previous behavior.

- `dream-brief-llm.optimized-interaction-density-20260621.js`
  - Source: current worktree copy captured before restoring the active file.
  - Meaning: the prompt-only tuning that increased normalized dream length, visual anchors, and interaction seeds.
  - Observed result: interaction density improved, but recent `@nanke` samples skewed toward one-scene outputs.

## Boundary

- Do not edit R4 generator, runtime, repair, validation, or runner from this folder.
- Do not import these archive files from production code.
- Future DreamBrief A/B work should copy a snapshot into a test harness or compare it against the active file.
