# Dream Game Prompt Packs

This directory stores archived runtime prompt packs for the pixel dream game generator.

Current rule:

```text
scripts/dream-game-prompt-pack.mjs = active pointer
scripts/dream-game-prompt-packs/*.mjs = frozen archives
```

Do not keep editing a good version in place without archiving it first.

## Archives

- `2026-05-20-runtime-v6.2-playable-space.mjs`
  - Current active candidate for the next test run.
  - Built on saved v6.1 composition-core.
  - Adds one targeted capability direction: transformed carriers may become playable space when the dream benefits from movement, route change, or a new vantage point.
  - Does not force platforming; fixed-view, loop, threshold, and visual-only dreams remain valid.
- `2026-05-20-runtime-v6.1-composition-core.mjs`
  - Saved composition-core candidate.
  - Built on the saved v6.0 baseline.
  - Targeted at the latest scored weakness: scene composition and dream-core readability.
  - Scene composition means matching the dream's spatial structure, not forcing one scene or more scenes.
  - Did not change renderer, transport, generation stages, or engine boundary.
- `2026-05-19-runtime-v6.0-baseline.mjs`
  - Saved quality baseline and rollback point.
  - Reconstructed from v6 work logs and saved candidates, not a byte-for-byte original.
  - Best aligned with `library-tide-drawer-v6`, `night-bus-sea-window-runtime-v6`, `mirror-barbershop-runtime-v6`, and `death-elevator-return-runtime-v6-compositor`.
- `2026-05-19-runtime-v6.2.3-experimental.mjs`
  - Experimental prompt with reading-order, density, threshold, and non-regression rules.
  - Kept for analysis, not the active quality baseline.

## Promotion Rule

Only promote an archived/experimental prompt to active when it beats the current baseline in both:

```text
visual readability + playable dream response
```

Structure correctness alone is not enough if the scene becomes sparse, less readable, or less stable.
