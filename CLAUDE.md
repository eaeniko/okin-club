@AGENTS.md

Fixed principles (constitution):

@docs/architecture.md

## Claude only
- Skills: `trail` before any task (it reads `docs/trail.md`); `tutor` before explaining a concept (it reads `docs/learning.md`).
- The rules in `AGENTS.md`, "Specs and plans", override the superpowers defaults: specs in `specs/NNN-<slug>/`, never `docs/superpowers/`.
- PR that touches the back end: remind the owner to run `/security-review` before it.
- Playwright plans go in `tests/e2e/plans/`, never in `specs/`.
