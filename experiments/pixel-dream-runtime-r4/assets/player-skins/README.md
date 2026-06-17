# R4 Player Skins

This folder contains host-layer player skin definitions for the R4 runtime.

Skin files do not belong to generated dream content. They must not change physics, collision, camera behavior, interaction reach, scoring, or the R4 generation pipeline.

## Current Format

Each registered skin lives in:

```text
assets/player-skins/<skin-id>/skin.js
```

Each file exports `playerSkinDefinition`:

```js
export const playerSkinDefinition = {
  id: "skin-id",
  name: "Skin Name",
  skeleton: "r4-dreamer-baseline-v1",
  bodyClass: "standard",
  compatibleBodyFamilies: ["biped-standard"],
  portableTraits: ["skinTone", "hairTone", "primaryColor", "accent", "neck", "badge"],
  parts: {},
  palette: {},
  flags: {},
};

export default playerSkinDefinition;
```

`skin-id` must match `^[a-z0-9][a-z0-9-_]*$`.

The `_template` folder is intentionally not a valid skin id because it starts with `_`.

## Registering A Skin

1. Add `assets/player-skins/<skin-id>/skin.js`.
2. Add `{ id: "<skin-id>", label: "Label" }` to `PLAYER_SKIN_OPTIONS` in `runtime/player-skin-host.js`.
3. Check the skin in `player-skin-lab.html?playerSkinId=<skin-id>`.

## Boundaries

Allowed for a skin definition:

- `id`
- `name`
- `skeleton: "r4-dreamer-baseline-v1"`
- `bodyClass: "standard"`
- `compatibleBodyFamilies`
- `portableTraits`
- `parts`
- `palette`
- `flags`

Not allowed for a first-batch skin:

- Changing player collision size.
- Changing jump, movement, camera, or interaction reach.
- Adding dream-specific skin logic.
- Editing generated dream specs.
- Using unlicensed external sprite assets.

## Parts

Composable part metadata lives in:

```text
assets/player-skins/parts.js
```

Current slots:

- `skinTone`
- `hair`
- `outfit`
- `neck`
- `headwear`

Skin Lab can override individual slots. Draft Lab and Runtime Lab reuse the resolved host-layer part selection through URL query params and localStorage.

Small appearance flags such as `hairClip` and `chestGlow` are allowed only as visual accents. They must not imply a new collision size or a new body class.

## Forms And Portable Traits

`compatibleBodyFamilies` declares where a skin can be fully applied. The first-batch skins are only fully compatible with `biped-standard`.

`portableTraits` declares which identity hints can migrate onto non-human preview forms. Current allowed trait names are:

- `skinTone`
- `hairTone`
- `primaryColor`
- `accent`
- `neck`
- `badge`

Portable traits are visual only. They may recolor a cat, fish, shadow, or paper form, but they must not change movement, collision, camera, or interaction reach.
