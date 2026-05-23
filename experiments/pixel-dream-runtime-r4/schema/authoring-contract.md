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

Interaction readability:

- A trigger should be a visible dream object, or it should clearly overlap a visible object.
- Do not create interaction zones that only become understandable through the debug overlay.
- A timeline that only changes messages is allowed as a quiet ending, but it should be treated as weak for normal dream play. Prefer visible motion, spatial change, light, body enablement, or object transformation.
- A non-ground walkable body should be visible as a surface or source object. Use the same entity for the visible object and the body, and prefer semantic visuals such as `walkableSurface`, `whiteKey`, or a source object visual instead of a hidden or plain rectangle platform.

Scene switching:

- Use multiple scenes only when the dream changes place, not for small state changes inside one room.
- Trigger a scene change from a visible object through a transition timeline, then use a `switchScene` event near the end of that timeline.
- The target scene must include its own player entity and playable floor/body setup.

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
