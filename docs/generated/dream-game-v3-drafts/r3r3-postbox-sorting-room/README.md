# R3.3 邮筒分拣室

Status: candidate
Renderer: `v3`
Dream id: `r3r3-postbox-sorting-room-lab`
Slug: `r3r3-postbox-sorting-room`
Preview: `/pixel-dream?dream=r3r3-postbox-sorting-room`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/r3r3-postbox-sorting-room/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: walkableZone hall-ground-zone has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone sorting-ground-zone has no anchorId; visible surface and collision may drift apart
- v3 contract: quality gate: motion-law candidate creates non-ground walkableZones; keep them only when they are narrative-causal routes that help the player reach, enter, observe, escape, or trigger a dream subject, not default stair/platform filler
