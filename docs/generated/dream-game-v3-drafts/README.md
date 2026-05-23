# Dream Game V3 Drafts

This directory stores Renderer V3 draft bundles and diagnostics. These files are development artifacts, not accepted production samples by default.

## Boundary

- V3 drafts belong to the isolated V3 path.
- V2 stable drafts remain under `docs/generated/dream-game-drafts/`.
- Generated app modules for these drafts live under `apps/mobile/src/game/generated-v3/`.
- A draft may be accessible by direct URL without being visible in the page switcher.
- Do not treat `candidate` status as a quality endorsement.
- Renderer, prompt, capability, and sample names are separate: `R3` is the renderer line, `P3-*` is the prompt strategy, `C3-*` is a capability contract, and the draft slug is only the concrete sample id.

## Current Samples

| Slug | Role | Page switcher | Current judgment |
|---|---|---:|---|
| `_smoke` | Prompt/director fixtures | No | Internal fixtures only. |
| `v3-assembled-smoke` | Assemble path smoke | Yes | Confirms generated-v3 assembly path only. |
| `glass-library-v3-llm-smoke` | Early LLM smoke | Yes | Buildable smoke, not quality baseline. |
| `paint-corridor-playground-v3` | Early three-space test | No | Failed visual/interaction quality. |
| `paint-corridor-playground-v3-responses-test` | Responses/524 technical test | No | Proved streaming path; visual quality failed. |
| `paint-corridor-playground-v3-anchored` | Anchor alignment test | No | Diagnostic only. |
| `paint-corridor-playground-v3-anchored-readable` | Readability/anchor test | No | Failed expression closure. |
| `paint-corridor-playground-v3-expression-closure` | Expression-closure test | No | Diagnostic only. |
| `paint-corridor-playground-v3-skybrush` | Improved expression test | Yes | Candidate, not accepted. |
| `mirror-waiting-room-v3-director-smoke` | Automatic director smoke | No | Flow smoke; content compact. |
| `night-dining-car-aquarium-v3` | Capability confirmation | No | Useful V3 capability reference, not scored. |
| `giant-umbrella-stairwell-v3` | Capability confirmation | No | Useful V3 capability reference, not scored. |
| `fish-clock-market-v3-quality-gate` | Quality-gate diagnostic | No | Creative atmosphere/expression; quality still average. |
| `school-moon-swing-v3-scale` | Scale-anchor diagnostic | Yes | User scored 4/4/4/4/3.5/3.5; keep, close to excellent but detail/alignment still need work. |
| `suspended-lantern-platform-v3-motion-law` | Motion-law validation | Yes | User scored 4/3/4/3/3/4; keep, but lantern rope swing direction is wrong and content is short. |
| `clock-hall-rotating-hands-v3-motion-law` | Motion-law validation | No | Regression; clock-hand rotation failed and an unnecessary stair/path appeared as a template-like artifact. |
| `detached-bell-corridor-v3-motion-law` | Motion-law validation | Yes | User scored 3/3/4/4/3/3; keep, inverted classroom reveal works but the scene is flat and cannot be entered. |
| `lantern-ticket-shadow-stairs-v3-narrative` | P3-motion-law narrative validation | Yes | Excellent; user scored 3.5/3.5/4/3.5/4/3.5. Strong light puzzle chain, but hotspot offset and split lantern swing remain. |
| `clock-theater-rotating-seats-v3-narrative` | P3-motion-law narrative validation | Yes | Excellent; user scored 3.5/3.5/4/4/4/3.5. Good rotation/no-template-stair result, but story clarity and projection light can improve. |
| `moon-drip-ward-elevator-v3-narrative` | P3-motion-law narrative validation | No | Regression; user judged it hard to understand, with unclear animation/transform meaning. |
| `r3r1-paper-moth-library` | R3.1 convergence round 1 | Yes | Unrated candidate. Limited screenshot looked readable; paper moths and paper steps are source-bound, but collision and final window meaning still need playtest. |
| `r3r1-rain-elevator-window` | R3.1 convergence round 1 | Yes | Unrated candidate. Good elevator/window spatial read in screenshot; rain stair, red umbrella, and photo need playtest confirmation. |
| `r3r1-soup-bridge-canteen` | R3.1 convergence round 1 | Yes | Unrated candidate. Bowl/window/noodle bridge structure is readable but simpler; generation exposed and fixed a V3OccludingFrame API contract issue. |
| `r3r2-mask-parade-mirror` | R3.1 convergence round 2 | Yes | Unrated candidate. Backstage/masks/mirror read well, but frame closure warning shows declared occludingFrames must be actually used. |
| `r3r2-ferry-window-aquarium` | R3.1 convergence round 2 | Yes | Unrated candidate. Strongest round-2 first read; round portholes, cabin, water and ticket clip are clear, no quality-gate warnings. |
| `r3r2-ash-hair-courtyard` | R3.1 convergence round 2 | Yes | Unrated candidate. Good non-rising ash/wet-line direction, but the gray courtyard read is weaker and needs playtest confirmation. |
| `r3r3-postbox-sorting-room` | R3.1 convergence round 3 | Yes | Unrated candidate. Strong first read and true two-level space; non-ground walkables need playtest review. |
| `r3r3-giant-hand-thread-classroom` | R3.1 convergence round 3 | Yes | Unrated candidate. Clean quality gate and readable classroom/thread setup; giant hand visibility needs interaction check. |
| `r3r3-greenhouse-map-rain` | R3.1 convergence round 3 | Yes | Unrated candidate. Greenhouse/map/pot read well; fixed generated React key warning and recorded broad rain-effect risk. |

## Current V3 Stage

V3 has completed a development checkpoint:

```text
dream text
-> generate-dream-game-v3-director
-> build-dream-game-v3-prompts
-> generate-dream-game-v3-bundle
-> assemble-dream-game-v3-bundle
-> mobile build / direct preview
-> quality-gate report
```

This proves the V3 loop can run and produce creative diagnostic candidates. It does not yet prove product-level visual quality.
