# R4 LLM Authoring Contract

Layer/camera contract:

- `background` is fixed or almost fixed backdrop. Default parallax: `0`.
- `far` is distant scenery. Default parallax: `0.28`.
- `world` is the playable midground for floors, walls, source objects, and most interaction anchors. Default parallax: `1`.
- `actor` is player-scale moving subjects. Default parallax: `1`.
- `effect` is local light/weather/material motion. Default parallax: `1`, unless explicitly authored as distant.
- `foreground` is near masks, frame edges, glass, posts, curtains, branches, and deliberate local occluders. It must not be used as a blanket layer over the player path.
- `ui` is screen-fixed interface only. Do not put dream scenery in `ui`.
- `entity.parallax` may be used when depth matters. Smaller values feel farther away; this is a spatial cue, not a required template.

Dream-local canvas extension contract:

- Custom drawers must derive their drawing coordinates from the provided entity `rect`.
- Do not draw dream scenery with hard-coded full screen or world coordinates unless those coordinates are derived from `rect`.
- If a drawer ignores `rect`, camera, parallax, trigger boxes, and debug overlays can drift apart. Treat that as an authoring bug, not a style choice.
- A custom extension may draw whatever this dream needs, but it still lives inside the fixed R4 world/camera/layer system.

Current boundary:

- Product-facing authoring should prefer `Dream Script -> compiler -> R4GameSpec`.
- Direct LLM-written `R4GameSpec` remains useful for protocol diagnostics, but it is not the preferred product path.
- The rules below still define the low-level runtime contract that compiler output and diagnostic specs must obey.

For low-level diagnostics, the LLM writes a declarative `R4GameSpec`.

It must not write:

- React components
- CSS layout
- Phaser scenes
- DOM nodes
- free-form `setInterval` or custom game loops
- body-local or trigger-local geometry

The runtime owns:

- input
- physics
- collision
- timeline clock
- camera
- render graph
- debug overlay

The LLM owns:

- dream scenes
- entities
- transforms
- visual intent using supported `VisualSpec`
- body type attached to an entity transform
- trigger action attached to an entity transform
- timelines that mutate entity transforms or flags
- scene switches through timeline `switchScene` events when the dream truly changes place

Hybrid custom-effect boundary:

- A generated dream may include `samples/[dream]/custom-effects.js` when the dream needs a one-off expression that would otherwise feel too generic.
- Local custom effects must return declarative Dream Script fragments only: visual changes, flags, scene switches, or capability descriptors such as `playerProximityVisual`.
- Local custom effects may emit capability descriptors, but they should not import capability/runtime modules. The product/runtime layer decides which capability systems are installed.
- Local custom effects must not touch DOM, canvas, timers, input, camera, physics, runtime entities, or global mutable state.
- Local custom effects must stay deterministic: no random numbers, clocks, network calls, storage, or browser/media globals.
- Local custom effects are not shared vocabulary. Promote them into `effect-packs/` only after multiple dreams naturally reuse the same expression.

Every scene must include:

- exactly one player entity with id matching `spec.player.entityId`
- `kind: "player"`
- `visual.type: "player"`
- `body.type: "dynamic"`

This applies to scenes reached by `switchScene`; otherwise the runtime has no controllable player after transition.

Minimum stable entity pattern:

```json
{
  "id": "source-surface-0",
  "kind": "platform",
  "transform": { "x": 348, "y": 362, "width": 19, "height": 24 },
  "visual": { "type": "walkableSurface", "color": "#f0ead8" },
  "body": { "type": "one_way_platform", "enabled": false },
  "layer": "world"
}
```

Forbidden pattern:

```json
{
  "id": "source-surface-0",
  "transform": { "x": 348, "y": 362, "width": 19, "height": 24 },
  "visual": { "type": "walkableSurface" },
  "body": { "type": "one_way_platform", "x": 508, "y": 405, "width": 48, "height": 11 }
}
```

Reason: body geometry must derive from `entity.transform`, otherwise visual and collider can drift apart.

Timeline field boundary:

- `track.to` only mutates transform fields: `x`, `y`, `width`, `height`, `rotation`.
- `track.visualTo` mutates finite numeric visual fields. Common shared fields include `alpha`, `glowAlpha`, `openAmount`, `density`, `driftX`, `driftY`, `speed`, `size`, `length`, `slant`, `floorRatio`, `panels`, `segments`.
- Dream-specific numeric visual fields are allowed when a dream-local extension drawer reads them.
- Do not put visual fields inside `to`. They will not affect runtime rendering.
- Do not put transform fields inside `visualTo`. Use `to` for `x`, `y`, `width`, `height`, and `rotation`.
- Do not put strings or enum labels inside `visualTo`. Use flags, separate visible entities, or numeric progress fields for state variants.

Correct fade:

```json
{
  "entityId": "chalk-dust",
  "duration": 1,
  "visualTo": { "alpha": 0.8 }
}
```

Correct move and fade:

```json
{
  "entityId": "paper-moon",
  "duration": 1.2,
  "to": { "x": 900, "y": 120, "width": 64, "height": 48 },
  "visualTo": { "alpha": 1 }
}
```

Interaction readability:

- A trigger should be a visible dream object, or it should clearly overlap a visible object.
- Do not create interaction zones that only become understandable through the debug overlay.
- Important progression should usually trigger from the dominant dream object itself, or from a broad readable area of it. Do not hide a major beat in an invented small control part or decorative stroke.
- Do not invent generic control devices just to make an interaction. Use them only when the user's dream explicitly mentions that object as meaningful. The interaction surface should be part of the source object already present in the dream image.
- Reveal timing is a director choice. When a beat depends on the player discovering that something opens, appears, develops, or becomes enterable, keep the pre-beat image latent enough that the reveal still has meaning. Hints such as pressure, warmth, glow, seam, breath, or tension are fine; premature final-state exposure weakens the beat.
- A timeline that only changes messages is allowed as a quiet ending, but it should be treated as weak for normal dream play. Prefer visible motion, spatial change, light, body enablement, or object transformation.
- A non-ground walkable body should be visible as a surface or source object. Use the same entity for the visible object and the body; do not use hidden or plain rectangle platforms as stand-ins for dream objects.
- A non-ground walkable body is a narrative consequence, not a default reachability fix. It should come from a source object or material already present in the dream: a key, ticket, shadow, branch, page, rail, light strip, water edge, or another dream-specific surface. Do not add a stair/step/platform just because a trigger is high.
- If something visually reads as a step, door, button, path, or standing surface, it must either be usable/interactable in that role or clearly drawn as non-playable decoration. Avoid ambiguous small ledges that invite the player to try them for no reason.
- When a beat creates a route-like change, decide whether the dream experience is about traversing/entering/approaching it or about an abrupt jump cut. Preserve player participation when traversal is part of the feeling; use an immediate transition only when the dream itself cuts abruptly.

Bounded aperture composition:

- A window, door, mirror, frame, screen, vehicle cabin, corridor gap, or picture surface is not just another foreground decoration. It is an inside/outside spatial system.
- Before authoring such a system, decide which object owns the aperture: either one dream-specific compositor drawer draws shell, outside/inside content, local masks, and frame in order, or separate entities are split into aperture content plus shell pieces around the opening plus narrow foreground edges.
- Do not place an opaque full-rect room, vehicle, wall, or shell drawer above content that should be visible through the opening. This is still wrong when the shell is on `world`, not only when it is on `foreground`.
- If the main beat changes something through the aperture, the changing material must remain visible inside the aperture after all later layers draw.
- This is a spatial composition rule, not a bus/window template. The aperture object, motion, material, and meaning still come from the user's dream.

Perspective and scene legibility:

- First decide whether visible objects share one coherent space or whether the dream is deliberately breaking space. Shared space benefits from coherent horizon, contact points, scale falloff, and vanishing direction; broken space should read as an intentional dream event, not accidental drift.
- When a mutation depends on a source object, give enough source cues for the player to understand the relationship. The cue can be literal, partial, symbolic, or functional, but the changed state should still feel connected to what came before.

Scene switching:

- Use multiple scenes only when the dream changes place, not for small state changes inside one room.
- Trigger a scene change from a visible object through a transition timeline, then use a `switchScene` event near the end of that timeline.
- The target scene must include its own player entity and playable floor/body setup.
- The target scene should not feel empty after arrival. It needs either another visible interaction, a visible closure response, or a readable loop/stasis signal.
- If the dream text has phase cues such as "then", "after", "behind", "inside", "through", "climb", "reach", "return", or "suddenly", split the playable progression into at least 2 scenes unless the dream is explicitly about being trapped in one fixed room.
- Do not output a single scene with 3+ sequential interaction timelines for a phase-rich dream. That feels like one screen with state toggles, not a playable dream progression.

R4.4A composition rule:

- Compact does not mean thin. A scene should have one dominant readable dream object, supporting reference objects, ground/space, and atmosphere/material motion when the dream supports it.
- Richness is sourced, not filled. Start by mining the user's described anchors, material traces, scale references, and implied offscreen space; when the text is thin, add only details that strengthen the dream's place or action instead of generic clutter.
- Scale is part of dream meaning. A giant, moon, elevator, machine, tree, room, field, or corridor should be sized around the dream's emotional logic, with reference objects that make the scale readable.
- Use authoring visuals as raw drawing, space, and material primitives. Do not default to any story object, scene genre, transition device, or stock atmosphere.
- Interactions should come from dream objects. Avoid generic right-edge exits and debug-only trigger zones.
- Later interaction anchors must become obvious after the previous world change. A tiny line, small circle, hidden object, or decorative stroke is usually too weak as the only next trigger.
- If an object becomes walkable, climbable, blocked, opened, or entered, the visible object and runtime body/trigger must stay same-entity or clearly attached. No invisible platform workaround.
- Particle, water, and light primitives should express the dream material. Their direction and behavior should be authored from the dream instead of becoming a universal effect layer.
- Repeated motion must have a dream-specific signature. Rain, smoke, snow, hanging objects, curtains, hair, leaves, clock hands, and water can all move, but their direction, pivot, weight, rhythm, density, and role should come from the source object and scene. Do not reuse the same vertical rain or same sine-wave sway as a stock solution.

R4.2 first version only allows declarative specs. Dream-specific code helpers are intentionally closed until the LLM proves it can write stable entity/timeline specs.

R4.4A opens a narrower path: dream-local `custom-effects.js` is allowed for curated/reference samples, but it is still compiled and validated through Dream Script. It is not permission to write runtime code.

R4 authoring visual types exposed to generated Dream Script:

```text
rect, circle, line, none
sceneBackdrop, particleField, waterSurface, waterGround, lightBeam, roomInterior
window, framedOpening, walkableSurface, personCluster
```

Generated Dream Script should compose source objects from these generic primitives. A sign, rain curtain, vehicle, lamp, instrument, machine, photo wall, or any other dream object should be authored by the LLM as a composition of primitives, not selected from a story-object preset.

Renderer-supported reference visual types:

```text
R4_SUPPORTED_VISUAL_TYPES
```

The renderer may keep story-specific semantic visual types for old references and curated samples, but the generated authoring prompt must use `R4_AUTHORING_VISUAL_TYPES`. This is the boundary between engine capability and LLM-facing freedom.
