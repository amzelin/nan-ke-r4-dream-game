# R4 detemplate pre-judgment prompt archive

This archive preserves the exact prompts used by the 2026-05-25 early-morning R4 detemplate generation round, before the later "judgment/director-choice" wording changes.

Why this exists:

- The later judgment wording did not break the runtime, but comparison showed it could soften or dilute output quality in some cases.
- `r4-judgment-post-office-drawers` lost the stronger visual density and arrived at a kitchen scene with no follow-up trigger/timeline.
- `r4-judgment-hanging-theater` kept more structure, but moved core interaction away from the birdcage/key dream object and reduced direct feedback.
- The three detemplate samples are therefore kept as a prompt baseline for regression and recovery.

Archived source files:

- `prompts/r4-detemplate-rain-schoolyard.prompt.txt`
- `prompts/r4-detemplate-hanging-theater.prompt.txt`
- `prompts/r4-detemplate-post-office-drawers.prompt.txt`

Each prompt file is copied from the generated sample's real `prompt.txt`, so it contains the actual full prompt sent to the text model for that run. The paired `.dream.txt` and `.generated-readme.md` files preserve the user dream and run metadata.

Use this archive when:

- Comparing future R4 prompt changes against the pre-judgment baseline.
- Restoring the lighter detemplate-style prompt direction.
- Checking whether a new prompt revision accidentally reduces dream-specific expression, visual density, or direct dream-object interaction.

Do not treat this archive as a new template. It is a preserved baseline, not a new generation protocol.
