# Scripts

## Dream Game

`assemble-dream-game-bundle.mjs` assembles a dream interactive game bundle into the stable generated module layout:

```bash
node scripts/assemble-dream-game-bundle.mjs docs/generated/dream-game-drafts/[slug]/input-bundle.json
```

It only targets the pixel dream game flow. It must not be used to edit the existing API/video/Veo pipeline.
