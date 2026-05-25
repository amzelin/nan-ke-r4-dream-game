# R4 detemplate recovered protocol archive

This archive preserves the recovered R4 generation protocol after comparing the
2026-05-25 early-morning `r4-detemplate-*` drafts against later
`judgment` / `detemplate-plus` experiments.

Why this exists:

- The early-morning detemplate drafts around 00:18-00:28 were judged stronger
  than the later judgment-style experiments.
- The exact `.mjs` source file used at that moment was not separately archived.
- The current recovered `generate-r4-bundle.mjs` has been verified to reproduce
  the three early detemplate `prompt.txt` files byte-for-byte for the same
  dream text and slug.
- This archive prevents the recovered protocol from depending only on the dirty
  working tree.

Archived source files:

- `generate-r4-bundle.mjs`
- `generate-r4-dream-script.mjs`
- `generate-r4-spec.mjs`
- `authoring-contract.md`
- `active-drafts.json`

Archived baseline prompts:

- `prompts/r4-detemplate-rain-schoolyard.prompt.txt`
- `prompts/r4-detemplate-hanging-theater.prompt.txt`
- `prompts/r4-detemplate-post-office-drawers.prompt.txt`

Each prompt is paired with its `.dream.txt` and `.generated-readme.md`.

Verification performed before archive:

- `generate-r4-bundle.mjs` `buildPrompt({ dream, slug })` output matched all
  three archived detemplate prompts byte-for-byte.
- `node --check` passed for the three generation scripts.
- The current Draft Lab active list starts from the three detemplate baseline
  drafts and does not expose `judgment` / `detemplate-plus` as the main entry.

Use this archive when:

- Restoring the detemplate baseline after an experimental prompt change.
- Comparing future R4 protocol changes against the currently strongest R4
  generation baseline.
- Checking whether a new prompt revision accidentally reduces dream-specific
  expression, source-object interaction, or visual density.

Do not treat this archive as a story template. It is a protocol recovery point,
not a fixed dream structure.
