# R3.2 面具游行镜

Status: candidate
Renderer: `v3`
Dream id: `r3r2-mask-parade-mirror-lab`
Slug: `r3r2-mask-parade-mirror`
Preview: `/pixel-dream?dream=r3r2-mask-parade-mirror`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/r3r2-mask-parade-mirror/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: walkableZone backstage-ground has no anchorId; visible surface and collision may drift apart
- v3 contract: sloped walkableZone backstage-ground has endY but no anchorId; slope direction cannot be checked
- v3 contract: quality gate: occludingFrames exist but extension does not read occludingFrames or mention frame ids; verify frame-bounded motion is actually clipped
