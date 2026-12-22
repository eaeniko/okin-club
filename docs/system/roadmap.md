# Roadmap
Last updated: 2026-12-22 · Specs that changed this area: specs/002-landing

- One file, `content/roadmap.json`: an app (or `okin`), a state (`doing`, `planned`, `done`) and a title in both languages.
- No date, on purpose (`DESIGN.md`, "Voice and tone"): an unknown field, a date included, fails the build.
- A state with no item does not show. The file is public: never an open flaw or a detail of a defense.
- Code: `src/features/roadmap/`. Tests: next to it and in `tests/e2e/content.spec.ts`.
