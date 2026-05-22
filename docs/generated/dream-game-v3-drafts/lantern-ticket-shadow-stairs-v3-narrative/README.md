# V3 灯笼车票影阶叙事

Status: candidate
Renderer: `v3`
Dream id: `lantern-ticket-shadow-stairs-v3-narrative-lab`
Slug: `lantern-ticket-shadow-stairs-v3-narrative`
Preview: `/pixel-dream?dream=lantern-ticket-shadow-stairs-v3-narrative`

This draft was assembled by `scripts/assemble-dream-game-v3-bundle.mjs`.
It is a V3 generated-path smoke artifact, not an accepted visual-quality lesson by itself.

Generated app module:

```text
apps/mobile/src/game/generated-v3/lantern-ticket-shadow-stairs-v3-narrative/
  manifest.ts
  game-spec.ts
  dream-renderer-extension.tsx
```

## Warnings

- v3 contract: effect lantern_shadow_quiver_floor is far from geometryAnchor lantern_anchor; visible, interaction, effect, or collision geometry may be detached
- v3 contract: quality gate: motion-law candidate creates non-ground walkableZones; keep them only when they are narrative-causal routes that help the player reach, enter, observe, escape, or trigger a dream subject, not default stair/platform filler
- v3 contract: quality gate: occludingFrames exist but extension does not read occludingFrames or mention frame ids; verify frame-bounded motion is actually clipped
- v3 contract: quality gate: extension looks visually sparse (lines:1157, views:12, colors:123); verify readability and detail before scoring
