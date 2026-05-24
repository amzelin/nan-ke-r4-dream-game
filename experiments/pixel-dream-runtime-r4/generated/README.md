# R4 Generated Draft Archive

This folder stores real LLM drafts and failed diagnostics for R4. These files are evidence and regression material, not the main playable sample list.

Rules:

- Keep generated drafts here unless they are promoted into `samples/`.
- Do not register failed or historical drafts in `samples/index.js`.
- A generated draft may be imported by tests if it proves a validator warning or regression case.
- Promotion path: `generated/[slug]` -> reviewed sample -> optional reference -> optional reusable `effect-packs/`.

Current draft status:

| Slug | Status |
|---|---|
| `r4-dream-script-bookstore-bridge-smoke` | Dream Script clean; compiled R4 has warnings |
| `r4-dream-script-bookstore-bridge-smoke-v2` | Compiled R4 has errors; keep as failed diagnostic |
| `r4-dream-script-midnight-photo-studio` | Now fails stricter R4 validation; superseded by local reference |
| `r4-dream-script-midnight-photo-studio-v2` | Now fails stricter R4 validation; superseded by local reference |
| `r4-dream-script-midnight-photo-studio-v3` | Compiled R4 clean; kept as generated comparison draft |
| `r4-dream-script-ticket-bell-courtyard` | Compiled R4 clean; user rejected as quality direction |
| `r4-dream-script-ticket-bell-courtyard-v2` | Compiled R4 clean; user rejected as quality direction |
| `authoring-proof-school-giant-snow-tree` | Authoring Proof run; Dream Script and compiled R4 are valid, but Dream Script has a reachability warning on `undo-key`, so it is not a full pass |
| `authoring-proof-death-elevator-return` | Authoring Proof run; valid but target warm-room has no closure interaction/timeline, so it is not a full pass |
| `authoring-proof-midnight-photo-studio` | Authoring Proof run; valid but key triggers `old-camera` and `blank-paper` have reachability warnings, so it is not a full pass |
| `authoring-proof-midnight-photo-studio-repair1` | Repair experiment; critical reachability fixed but model invented unsupported visual types, so it is not a pass |
| `authoring-proof-midnight-photo-studio-repair2` | Repair experiment; no authoring blockers after one repair, but small/weak trigger warnings remain |
| `r4-llm-corridor-window-smoke` | Fails validation; keep as early protocol diagnostic |
| `r4-llm-corridor-window-smoke-v2` | Compiled R4 has warning; keep as early protocol diagnostic |
| `r4-protocol-bridge-mirror-hall` | Fails stricter validation; keep as field-boundary regression |
| `r4-protocol-bridge-mirror-hall-v2` | Compiled R4 has warnings; keep as protocol diagnostic |
| `r4-protocol-bridge-mirror-hall-v5` | Compiled R4 has warning; keep as protocol diagnostic |
| `r4q1-giant-broom-courtyard` | Validation clean but failed visual-quality bar |
| `r4q1-library-folding-shelves` | Historical draft; not registered because it is not part of the current R4 direction |
| `r4q1-rain-bus-umbrella-platform` | Fails validation; keep as failed multi-scene diagnostic |
| `r4q1-rain-bus-umbrella-platform-retry1` | Compiled R4 has warnings; imported by smoke test as failed-quality diagnostic |
