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
  - Repair note: the prompt text was reconstructed as clean UTF-8 after encoding damage was found. It remains an archive candidate and should be tested before promotion.

- `dream-brief-llm.story-continuation-20260623.js`
  - Source: `dream-brief-llm.head-baseline-20260621.js`.
  - Meaning: a candidate that changes the first-layer behavior from decorative expansion to story continuation.
  - Intent: treat the user dream as the first act, then grow 2-4 dream events from existing objects, spaces, actions, or emotions.
  - Risk to test: continuation may improve playable richness, but it can also invent too much if the traceability rule is not strong enough.
  - Status: archive candidate only; not imported by production code.

## Boundary

- Do not edit R4 generator, runtime, repair, validation, or runner from this folder.
- Do not import these archive files from production code.
- Future DreamBrief A/B work should copy a snapshot into a test harness or compare it against the active file.
