# R3.2 书店快递柜邮轮厨房

Status: candidate
Renderer: `v3`
Dream id: `r3lite-bookstore-parcel-three-scenes-lab`
Slug: `r3lite-bookstore-parcel-three-scenes`
Preview: `/pixel-dream?dream=r3lite-bookstore-parcel-three-scenes`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/r3lite-bookstore-parcel-three-scenes/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: walkableZone bookstore-floor-zone has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone kitchen-floor-zone has no anchorId; visible surface and collision may drift apart
- v3 contract: occludingFrame corridor-mouth-frame has no anchorId; clipped motion may not align with its visible frame
- v3 contract: quality gate: motion-law candidate creates non-ground walkableZones; keep them only when they are narrative-causal routes that help the player reach, enter, observe, escape, or trigger a dream subject, not default stair/platform filler
- v3 contract: quality gate: non-ground walkableZones exist but extension never reads walkableZones; visible surfaces may not match collision surfaces
- v3 contract: quality gate: non-ground walkableZones are not referenced by id or by walkableZones in extension; verify they are visibly drawn: locker-threshold-zone
