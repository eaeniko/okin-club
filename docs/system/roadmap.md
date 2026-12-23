# Roadmap
Last updated: 2026-12-22 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity,
specs/009-landing-flow (the preview on the landing has no boxes)

- One file, `content/roadmap.json`: an app (or `okin`), a state (`doing`, `planned`, `done`), a title and a longer text
  (`detail`), both in the two languages.
- `/roadmap` and `/pt/roadmap` show everything, by state. The landing shows only what is being done now, with a link.
- No date, on purpose (`DESIGN.md`, "Voice and tone"): an unknown field, a date included, fails the build.
- A state with no item does not show. The file is public: never an open flaw or a detail of a defense.
- Code: `src/features/roadmap/` and `src/app/[lang]/roadmap/`. Tests: next to it and in `tests/e2e/content.spec.ts`.
