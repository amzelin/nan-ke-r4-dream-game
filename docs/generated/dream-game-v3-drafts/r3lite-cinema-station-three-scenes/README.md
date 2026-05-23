# R3.2 影院银幕后车站

Status: candidate
Renderer: `v3`
Dream id: `r3lite-cinema-station-three-scenes-lab`
Slug: `r3lite-cinema-station-three-scenes`
Preview: `/pixel-dream?dream=r3lite-cinema-station-three-scenes`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/r3lite-cinema-station-three-scenes/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: walkableZone lobby-main-floor has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone hall-aisle-walk has no anchorId; visible surface and collision may drift apart
- v3 contract: sloped walkableZone fog-corridor-walk references anchor beam-path, but the anchor has no endY direction
- v3 contract: walkableZone platform-main-walk has no anchorId; visible surface and collision may drift apart
- v3 contract: occludingFrame platform-entry-frame has no anchorId; clipped motion may not align with its visible frame
- v3 contract: quality gate: motion-law candidate creates non-ground walkableZones; keep them only when they are narrative-causal routes that help the player reach, enter, observe, escape, or trigger a dream subject, not default stair/platform filler
- v3 contract: quality gate: particle-like effects should use anchorId so motes/dust/snow/ashes stay attached to their source: lobby-rain, platform-fog
- v3 contract: quality gate: particle-like effect names should identify their source material or subject, not only "motes/glow/effect": platform-fog
- v3 contract: quality gate: broad non-ground walkableZones need explicit visible top edges, otherwise players may stand in air: fog-corridor-walk, platform-main-walk
