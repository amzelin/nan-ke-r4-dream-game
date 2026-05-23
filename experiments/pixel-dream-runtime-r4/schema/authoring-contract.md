# R4 LLM Authoring Contract

The LLM writes a declarative `R4GameSpec`.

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

Every scene must include:

- exactly one player entity with id matching `spec.player.entityId`
- `kind: "player"`
- `visual.type: "player"`
- `body.type: "dynamic"`

This applies to scenes reached by `switchScene`; otherwise the runtime has no controllable player after transition.

Minimum stable entity pattern:

```json
{
  "id": "white-key-0",
  "kind": "platform",
  "transform": { "x": 348, "y": 362, "width": 19, "height": 24 },
  "visual": { "type": "whiteKey", "color": "#f0ead8" },
  "body": { "type": "one_way_platform", "enabled": false },
  "layer": "world"
}
```

Forbidden pattern:

```json
{
  "id": "white-key-0",
  "transform": { "x": 348, "y": 362, "width": 19, "height": 24 },
  "visual": { "type": "whiteKey" },
  "body": { "type": "one_way_platform", "x": 508, "y": 405, "width": 48, "height": 11 }
}
```

Reason: body geometry must derive from `entity.transform`, otherwise visual and collider can drift apart.

Timeline field boundary:

- `track.to` only mutates transform fields: `x`, `y`, `width`, `height`, `rotation`.
- `track.visualTo` only mutates numeric visual fields such as `alpha`, `glowAlpha`, `openAmount`, `density`, `driftX`, `driftY`, `speed`, `size`, `length`, `slant`, `floorRatio`, `panels`, `segments`.
- Do not put visual fields inside `to`. They will not affect runtime rendering.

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
- A timeline that only changes messages is allowed as a quiet ending, but it should be treated as weak for normal dream play. Prefer visible motion, spatial change, light, body enablement, or object transformation.
- A non-ground walkable body should be visible as a surface or source object. Use the same entity for the visible object and the body, and prefer semantic visuals such as `walkableSurface`, `whiteKey`, or a source object visual instead of a hidden or plain rectangle platform.

Scene switching:

- Use multiple scenes only when the dream changes place, not for small state changes inside one room.
- Trigger a scene change from a visible object through a transition timeline, then use a `switchScene` event near the end of that timeline.
- The target scene must include its own player entity and playable floor/body setup.
- The target scene should not feel empty after arrival. It needs either another visible interaction, a visible closure response, or a readable loop/stasis signal.
- If the dream text has phase cues such as "then", "after", "behind", "inside", "through", "climb", "reach", "return", or "suddenly", split the playable progression into at least 2 scenes unless the dream is explicitly about being trapped in one fixed room.
- Do not output a single scene with 3+ sequential interaction timelines for a phase-rich dream. That feels like one screen with state toggles, not a playable dream progression.

R4.4A composition rule:

- Compact does not mean thin. A scene should have one dominant readable dream object, supporting reference objects, ground/space, and atmosphere/material motion when the dream supports it.
- Scale is part of dream meaning. A giant, moon, elevator, machine, tree, room, field, or corridor should be sized around the dream's emotional logic, with reference objects that make the scale readable.
- Use semantic visuals as drawing vocabulary, not as story templates. Do not default to buses, rain, windows, umbrellas, pianos, stairs, or platforms unless the dream calls for them.
- Interactions should come from dream objects. Avoid generic right-edge exits and debug-only trigger zones.
- Later interaction anchors must become obvious after the previous world change. A tiny line, small circle, hidden object, or decorative stroke is usually too weak as the only next trigger.
- If an object becomes walkable, climbable, blocked, opened, or entered, the visible object and runtime body/trigger must stay same-entity or clearly attached. No invisible platform workaround.
- Particle, rain, water, and light primitives should express the dream material. Their direction and behavior should change with the dream object instead of becoming a universal sparkle layer.

R4.2 first version only allows declarative specs. Dream-specific code helpers are intentionally closed until the LLM proves it can write stable entity/timeline specs.

R4.4A expression-layer visual types:

```text
rect, circle, line, none
classroomBackground, moteField, staffLines, sceneBackdrop, buildingRow, rainField, particleField, waterSurface, waterGround, lightBeam, roomInterior
window, framedOpening, walkableSurface, streetLamp, personCluster, player, piano, whiteKey, blackKey, yard
busShelter, busBody, busInterior, umbrellaCanopy, umbrellaCluster, signPost, ticket, hangingBell
```

Use semantic visual types only when they fit the dream object. They are drawing vocabulary, not story templates.

The generator and validator share this list through `schema/r4-game-schema.js`. If the renderer gains a new reusable visual primitive, add it there first; otherwise the LLM may invent an unsupported type and the canvas backend will fall back to a rectangle.
