# PixelDream Runtime R4 Lab

This is an isolated R4 runtime experiment. It does not modify the app shell, V2, V3, generated dreams, or prompt pipeline.

Run locally:

```bash
python -m http.server 4184 -d experiments/pixel-dream-runtime-r4
```

Open:

```text
http://localhost:4184/
```

Controls:

- `A/D` or arrow keys: move
- `W` / up / space: jump
- `S` / down: drop through a one-way platform
- `E`: interact
- `C` or `G`: debug overlay

R4.1 target:

- One world coordinate system.
- One physics/collision system.
- One game loop / timeline clock.
- One render graph / layer order.
- Visual, collider, trigger, and debug data derived from the same entity transform.

