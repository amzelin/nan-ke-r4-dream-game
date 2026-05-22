# V3 钟表剧场旋转座椅

Status: candidate
Renderer: `v3`
Dream id: `clock-theater-rotating-seats-v3-narrative-lab`
Slug: `clock-theater-rotating-seats-v3-narrative`
Preview: `/pixel-dream?dream=clock-theater-rotating-seats-v3-narrative`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/clock-theater-rotating-seats-v3-narrative/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: walkableZone rear_floor has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone front_floor_left has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone front_floor_right has no anchorId; visible surface and collision may drift apart
- v3 contract: walkableZone booth_floor_full has no anchorId; visible surface and collision may drift apart
- v3 contract: occludingFrame near_seat_occluder has no anchorId; clipped motion may not align with its visible frame
- v3 contract: quality gate: scale-critical records look small or average-sized; verify the dream's size relationship is readable: clock_face
