# r4-protocol-2026-05-24-aperture-composition

Purpose: preserve the R4 authoring protocol state after aperture composition proved useful in live tests.

Archived files:

- `generate-r4-bundle.mjs`
- `generate-r4-dream-script.mjs`
- `generate-r4-spec.mjs`
- `authoring-contract.md`

Validated sample outputs from this protocol:

- `generated/r4-bundle-night-bus-sea-window-aperturetest/`
- `generated/r4-bundle-death-elevator-aperturetest/`

What this version improved:

- Window, door, mirror, frame, screen, vehicle cabin, corridor gap, and picture-surface scenes should be treated as bounded aperture systems.
- The outside/inside content must remain visible inside the aperture after shell, frame, and foreground layers draw.
- The shell can be split around the opening, or one dream-specific compositor can draw shell, content, masks, and frame in order.

Known limitations:

- Full bundle generation is slow and often needs one repair pass.
- Long `dreamScript + extensionSource` responses can still produce invalid JSON.
- The model may write unsupported visual numeric fields such as `activeGlow`, `rippleAlpha`, `scene`, or `warmth`.
- The model often puts disabled bodies on decorative objects that never need collision.

Status: useful protocol snapshot, not a final R4 baseline.
